-- EduIntern Voyage — academic platform schema
-- Run as project owner in the Supabase SQL editor (supabase → SQL editor) or via supabase CLI.
-- Safe to re-run: every statement is idempotent.

create extension if not exists pgcrypto;

-- ============================================================================
-- Profiles (one row per authenticated user; role drives authorization)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  role text not null default 'student' constraint profiles_role_check check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- New users always get the student role. The role is NEVER taken from
-- user-editable signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = 'public', 'pg_temp'
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Academic hierarchy
-- ============================================================================
create table if not exists public.universities (
  id uuid primary key default gen_random_uuid(),
  slug text not null constraint universities_slug_check check (slug <> ''),
  name text not null,
  status text not null default 'draft' constraint content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint universities_slug_key unique (slug)
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  university_id uuid not null references public.universities (id) on delete cascade,
  slug text not null constraint programs_slug_check check (slug <> ''),
  name text not null,
  status text not null default 'draft' constraint content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint programs_university_slug_key unique (university_id, slug)
);

create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete cascade,
  slug text not null constraint semesters_slug_check check (slug <> ''),
  title text not null,
  position integer not null default 0,
  status text not null default 'draft' constraint content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint semesters_program_slug_key unique (program_id, slug)
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters (id) on delete cascade,
  slug text not null constraint subjects_slug_check check (slug <> ''),
  title text not null,
  description text,
  position integer not null default 0,
  status text not null default 'draft' constraint content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subjects_semester_slug_key unique (semester_id, slug)
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  slug text not null constraint units_slug_check check (slug <> ''),
  title text not null,
  position integer not null default 0,
  status text not null default 'draft' constraint content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint units_subject_slug_key unique (subject_id, slug)
);

create table if not exists public.learning_materials (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units (id) on delete cascade,
  slug text not null constraint learning_materials_slug_check check (slug <> ''),
  title text not null,
  description text,
  label text,
  kind text not null default 'other' constraint learning_materials_kind_check check (kind in ('pdf', 'video', 'other')),
  source_type text not null default 'link' constraint learning_materials_source_check check (source_type in ('link', 'file')),
  url text,
  access_level text not null default 'registered' constraint learning_materials_access_check check (access_level in ('public', 'registered', 'premium')),
  storage_path text,
  position integer not null default 0,
  status text not null default 'draft' constraint content_status_check check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint learning_materials_unit_slug_key unique (unit_id, slug),
  -- link materials must carry a URL; file materials must map to Storage
  constraint learning_materials_source_shape_check check (
    (source_type = 'link' and url is not null and url <> '')
    or (source_type = 'file' and storage_path is not null)
  )
);

-- ============================================================================
-- Indexes for the public read paths
-- ============================================================================
create index if not exists programs_university_id_idx on public.programs (university_id);
create index if not exists semesters_program_id_idx on public.semesters (program_id);
create index if not exists subjects_semester_id_idx on public.subjects (semester_id);
create index if not exists units_subject_id_idx on public.units (subject_id);
create index if not exists learning_materials_unit_id_idx on public.learning_materials (unit_id);
create index if not exists learning_materials_storage_path_idx on public.learning_materials (storage_path);

-- ============================================================================
-- updated_at maintenance
-- ============================================================================
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = 'public', 'pg_temp'
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists universities_touch on public.universities;
create trigger universities_touch before update on public.universities
  for each row execute function public.touch_updated_at();

drop trigger if exists programs_touch on public.programs;
create trigger programs_touch before update on public.programs
  for each row execute function public.touch_updated_at();

drop trigger if exists semesters_touch on public.semesters;
create trigger semesters_touch before update on public.semesters
  for each row execute function public.touch_updated_at();

drop trigger if exists subjects_touch on public.subjects;
create trigger subjects_touch before update on public.subjects
  for each row execute function public.touch_updated_at();

drop trigger if exists units_touch on public.units;
create trigger units_touch before update on public.units
  for each row execute function public.touch_updated_at();

drop trigger if exists learning_materials_touch on public.learning_materials;
create trigger learning_materials_touch before update on public.learning_materials
  for each row execute function public.touch_updated_at();
