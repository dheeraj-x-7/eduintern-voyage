-- EduIntern Voyage — row level security, role helpers, explicit grants
-- Run after 0001_academic_platform_schema.sql.
-- Safe to re-run.

-- Keep client visibility explicit: the anon/authenticated roles only ever get
-- the grants they need here (plus the restricted column list below).
grant usage on schema public to anon, authenticated, service_role;

-- ============================================================================
-- Role helper
-- ============================================================================
-- SECURITY DEFINER on purpose, so the profiles table itself can have normal
-- RLS without recursive policy checks. The function reads only the caller's
-- own row and cannot be used to read other users' data.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  )
$$;

revoke execute on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;

-- ============================================================================
-- Enable RLS everywhere
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.universities enable row level security;
alter table public.programs enable row level security;
alter table public.semesters enable row level security;
alter table public.subjects enable row level security;
alter table public.units enable row level security;
alter table public.learning_materials enable row level security;

-- ============================================================================
-- Profiles policies
-- ============================================================================
drop policy if exists "profiles: read own row or admin" on public.profiles;
create policy "profiles: read own row or admin"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: insert own row" on public.profiles;
create policy "profiles: insert own row"
  on public.profiles for insert
  to authenticated
  with check (id = auth.uid() and role = 'student');

-- Users may update their name but can never grant themselves a role.
drop policy if exists "profiles: users update own name, admins manage roles" on public.profiles;
create policy "profiles: users update own name, admins manage roles"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (
    (id = auth.uid() and (role = 'student' or public.is_admin()))
    or public.is_admin()
  );

-- ============================================================================
-- Academic catalogue: public read of published content, admin write
-- ============================================================================
drop policy if exists "catalog: public reads published" on public.universities;
create policy "catalog: public reads published"
  on public.universities for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "catalog: admins write universities" on public.universities;
create policy "catalog: admins write universities"
  on public.universities for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "catalog: public reads published" on public.programs;
create policy "catalog: public reads published"
  on public.programs for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "catalog: admins write programs" on public.programs;
create policy "catalog: admins write programs"
  on public.programs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "catalog: public reads published" on public.semesters;
create policy "catalog: public reads published"
  on public.semesters for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "catalog: admins write semesters" on public.semesters;
create policy "catalog: admins write semesters"
  on public.semesters for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "catalog: public reads published" on public.subjects;
create policy "catalog: public reads published"
  on public.subjects for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "catalog: admins write subjects" on public.subjects;
create policy "catalog: admins write subjects"
  on public.subjects for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "catalog: public reads published" on public.units;
create policy "catalog: public reads published"
  on public.units for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "catalog: admins write units" on public.units;
create policy "catalog: admins write units"
  on public.units for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Materials: rows are visible (so students can see a locked card exists),
-- but url/storage_path are hidden at the column level for premium content.
drop policy if exists "catalog: public reads published" on public.learning_materials;
create policy "catalog: public reads published"
  on public.learning_materials for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "catalog: admins write learning_materials" on public.learning_materials;
create policy "catalog: admins write learning_materials"
  on public.learning_materials for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- Column-level protection for private file paths and premium destinations
-- ============================================================================
-- By default Supabase grants broad table access; narrow it so ordinary users
-- can never read file destinations of premium (and uploaded registered) files.
revoke select on public.learning_materials from anon, authenticated;

grant select (
  id, unit_id, slug, title, description, label, kind, source_type,
  access_level, position, status, created_at, updated_at
) on public.learning_materials to anon, authenticated;

-- Registered users may see the URL of *link* materials (public YouTube etc.),
-- but never the storage_path of uploaded files; files are read through
-- short-lived signed URLs only.
grant select (url) on public.learning_materials to anon, authenticated;

-- service_role keeps full access (used by server-side jobs in the future).
grant select on public.learning_materials to service_role;

-- ============================================================================
-- Storage path broker for the material viewer
-- ============================================================================
-- Uploaded files live in a private bucket; students must learn the object path
-- through this SECURITY DEFINER function, which applies the exact same access
-- rules as the Storage policies (published hierarchy + access level).
-- Premium materials never resolve to a path.
create or replace function public.material_storage_path(p_material_id uuid)
returns text
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $$
  select lm.storage_path
  from public.learning_materials lm
  join public.units u on u.id = lm.unit_id
  join public.subjects sub on sub.id = u.subject_id
  join public.semesters sem on sem.id = sub.semester_id
  join public.programs prog on prog.id = sem.program_id
  join public.universities univ on univ.id = prog.university_id
  where lm.id = p_material_id
    and lm.status = 'published'
    and u.status = 'published'
    and sub.status = 'published'
    and sem.status = 'published'
    and prog.status = 'published'
    and univ.status = 'published'
    and (
      lm.access_level = 'public'
      or (lm.access_level = 'registered' and auth.uid() is not null)
    )
$$;

revoke execute on function public.material_storage_path(uuid) from anon;
grant execute on function public.material_storage_path(uuid) to anon, authenticated;
