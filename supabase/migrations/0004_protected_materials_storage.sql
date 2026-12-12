-- EduIntern Voyage — private storage bucket + policies for learning materials
-- Run after 0002_academic_rls_and_profiles.sql.
-- Safe to re-run.

-- Private bucket: files are never publicly readable; access happens through
-- short-lived signed URLs that RLS-style policies authorize.
insert into storage.buckets (id, name, public)
values ('protected-materials', 'protected-materials', false)
on conflict (id) do update set public = false;

-- ---------------------------------------------------------------------------
-- Access check used by storage policies. SECURITY DEFINER so it can safely
-- look up the material row without column-permission errors; limited to a
-- single decision (boolean). Limited search_path keeps it safe.
-- ---------------------------------------------------------------------------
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
    where lm.storage_path = p_bucket || '/' || p_name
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

-- Anonymous and authenticated users may read objects ONLY through the access
-- function above (public materials for everyone; registered for signed-in).
drop policy if exists "materials: read via access function" on storage.objects;
create policy "materials: read via access function"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'protected-materials' and public.can_access_protected_material('protected-materials', name));

-- Admins manage every object in the bucket (upload, replace, delete).
drop policy if exists "materials: admins manage objects" on storage.objects;
create policy "materials: admins manage objects"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'protected-materials' and public.is_admin())
  with check (bucket_id = 'protected-materials' and public.is_admin());
