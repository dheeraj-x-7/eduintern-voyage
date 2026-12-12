-- EduIntern Voyage — material access security fixes
-- Run after 0004_protected_materials_storage.sql.
-- Safe to re-run. Append-only: it replaces function bodies, re-asserts grants
-- and never drops a table, a column, a row or an unrelated policy.

-- ============================================================================
-- 1. Storage: match the object name the application actually stores
-- ============================================================================
-- 0004 compared `lm.storage_path` with `p_bucket || '/' || p_name`, but the
-- upload service stores the object name without the bucket prefix
-- (`units/<unitId>/<slug>/<timestamp>-<file>`) and Storage passes that same
-- object name as `p_name`. The comparison therefore never matched and students
-- could not create signed URLs for uploaded materials.
--
-- Every authorization predicate from 0004 is preserved: published material,
-- published unit/subject/semester/program/university, and the access level
-- (public for everyone, registered for signed-in users, never premium).
-- Both stored shapes are accepted so rows written by earlier tooling and rows
-- written with a bucket prefix keep working.
create or replace function public.can_access_protected_material(p_bucket text, p_name text)
returns boolean
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $$
  select exists (
    select 1
    from public.learning_materials lm
    join public.units u on u.id = lm.unit_id
    join public.subjects sub on sub.id = u.subject_id
    join public.semesters sem on sem.id = sub.semester_id
    join public.programs prog on prog.id = sem.program_id
    join public.universities univ on univ.id = prog.university_id
    where lm.storage_path is not null
      and (
        lm.storage_path = p_name
        or lm.storage_path = p_bucket || '/' || p_name
      )
      and lm.status = 'published'
      and u.status = 'published'
      and sub.status = 'published'
      and sem.status = 'published'
      and prog.status = 'published'
      and univ.status = 'published'
      and (
        lm.access_level = 'public'
        or (lm.access_level = 'registered' and auth.role() = 'authenticated')
      )
  )
$$;

revoke execute on function public.can_access_protected_material(text, text) from public;
grant execute on function public.can_access_protected_material(text, text) to anon, authenticated;

-- ============================================================================
-- 2. External destinations are no longer readable from the table
-- ============================================================================
-- 0002 granted `select (url)` to anon and authenticated, which exposes the
-- destination of every visible material — including registered-only rows whose
-- metadata is public by design. Column grants cannot be row-aware, so the
-- column is withdrawn from client roles completely and resolved through the
-- access-checked function below.
--
-- Catalogue metadata stays readable exactly as before (public rows, plus the
-- row-level publication policy in 0002).
grant select (
  id, unit_id, slug, title, description, label, kind, source_type,
  access_level, position, status, created_at, updated_at
) on public.learning_materials to anon, authenticated;

revoke select (url) on public.learning_materials from anon, authenticated;

-- service_role keeps full access for future server-side jobs.
grant select on public.learning_materials to service_role;

-- ============================================================================
-- 3. Authorized resolver for external material destinations
-- ============================================================================
-- Returns the destination only when the caller may follow it:
--   * published material inside a fully published hierarchy,
--   * link materials only (uploaded files use material_storage_path),
--   * public for everyone, registered for signed-in users, premium for admins
--     only (premium stays locked in V1 for students),
--   * nothing for anonymous visitors on registered/premium rows.
-- The function never returns data for a material the caller cannot see, so it
-- cannot be used as a bulk-export of protected destinations.
create or replace function public.material_link_url(p_material_id uuid)
returns text
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $$
  select lm.url
  from public.learning_materials lm
  join public.units u on u.id = lm.unit_id
  join public.subjects sub on sub.id = u.subject_id
  join public.semesters sem on sem.id = sub.semester_id
  join public.programs prog on prog.id = sem.program_id
  join public.universities univ on univ.id = prog.university_id
  where lm.id = p_material_id
    and lm.source_type = 'link'
    and lm.status = 'published'
    and u.status = 'published'
    and sub.status = 'published'
    and sem.status = 'published'
    and prog.status = 'published'
    and univ.status = 'published'
    and (
      public.is_admin()
      or lm.access_level = 'public'
      or (lm.access_level = 'registered' and auth.uid() is not null)
    )
$$;

revoke execute on function public.material_link_url(uuid) from public;
grant execute on function public.material_link_url(uuid) to anon, authenticated;

-- Uploaded files keep using the 0002 broker; re-assert its grants so both
-- roles reach it and nobody else does.
revoke execute on function public.material_storage_path(uuid) from public;
grant execute on function public.material_storage_path(uuid) to anon, authenticated;

-- ============================================================================
-- 4. Administrator reads for the admin console
-- ============================================================================
-- Admin screens need `url` and `storage_path`, which are no longer selectable
-- by `authenticated`. These SECURITY DEFINER readers are gated on is_admin(),
-- so a student calling them gets an empty result instead of protected data.
-- Writes continue to go through the table: the admin RLS policy in 0002 still
-- governs insert/update/delete.
create or replace function public.admin_unit_materials(p_unit_id uuid)
returns table (
  id uuid,
  unit_id uuid,
  slug text,
  title text,
  description text,
  label text,
  kind text,
  source_type text,
  url text,
  access_level text,
  storage_path text,
  "position" integer,
  status text
)
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $$
  select lm.id, lm.unit_id, lm.slug, lm.title, lm.description, lm.label,
         lm.kind, lm.source_type, lm.url, lm.access_level, lm.storage_path,
         lm.position, lm.status
  from public.learning_materials lm
  where lm.unit_id = p_unit_id
    and public.is_admin()
  order by lm.position, lm.title
$$;

create or replace function public.admin_material_detail(p_material_id uuid)
returns table (
  id uuid,
  unit_id uuid,
  slug text,
  title text,
  description text,
  label text,
  kind text,
  source_type text,
  url text,
  access_level text,
  storage_path text,
  "position" integer,
  status text
)
language sql
stable
security definer
set search_path = 'public', 'pg_temp'
as $$
  select lm.id, lm.unit_id, lm.slug, lm.title, lm.description, lm.label,
         lm.kind, lm.source_type, lm.url, lm.access_level, lm.storage_path,
         lm.position, lm.status
  from public.learning_materials lm
  where lm.id = p_material_id
    and public.is_admin()
$$;

revoke execute on function public.admin_unit_materials(uuid) from public, anon;
revoke execute on function public.admin_material_detail(uuid) from public, anon;
grant execute on function public.admin_unit_materials(uuid) to authenticated;
grant execute on function public.admin_material_detail(uuid) to authenticated;
