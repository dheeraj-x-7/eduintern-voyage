-- EduIntern Voyage — initial seed of the real academic content
-- Source of truth: the application data that existed before this migration
-- (src/data/academic/universityOfMadras.ts).
--
-- Nothing here is invented: subjects/units/materials that did not exist in the
-- app are NOT created. Subjects with no confirmed content stay empty.
-- Safe to re-run: every insert uses ON CONFLICT DO NOTHING.
--
-- Known data note (kept as-is, do not silently "fix"): YouTube ID 3BKbuKHbsQQ
-- appears for both "Principles of Management Unit 2, 10 mark Part 2" and
-- "Unit 3, 10 mark Part 2". Same ID as in the previous app data.

-- Fixed, deterministic UUIDs (gen_random_uuid() would break re-runnability).
-- Block 00000000-0000-4000-8000-0000000000XX is reserved for seed data.

-- ---------------------------------------------------------------------------
-- University + program
-- ---------------------------------------------------------------------------
insert into public.universities (id, slug, name, status)
values ('00000000-0000-4000-8000-000000000001', 'university-of-madras', 'University of Madras', 'published')
on conflict (slug) do nothing;

insert into public.programs (id, university_id, slug, name, status)
select '00000000-0000-4000-8000-000000000002', id, 'b-com-general', 'B.Com General', 'published'
from public.universities where slug = 'university-of-madras'
on conflict (university_id, slug) do nothing;

-- ---------------------------------------------------------------------------
-- Semesters 1–6 (subject content only exists for Semester 1)
-- ---------------------------------------------------------------------------
insert into public.semesters (id, program_id, slug, title, position, status)
select
  ('00000000-0000-4000-8000-0000000001' || lpad((n)::text, 2, '0'))::uuid,
  p.id,
  'semester-' || n,
  'Semester ' || n,
  n,
  'published'
from public.programs p
cross join generate_series(1, 6) as n
where p.slug = 'b-com-general'
on conflict (program_id, slug) do nothing;

-- ---------------------------------------------------------------------------
-- Semester 1 subjects (all six as they exist today; two have no content yet)
-- ---------------------------------------------------------------------------
insert into public.subjects (id, semester_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000201', s.id, 'tamil-1', 'Tamil 1', 1, 'published'
from public.semesters s where s.slug = 'semester-1'
on conflict (semester_id, slug) do nothing;

insert into public.subjects (id, semester_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000202', s.id, 'english-1', 'English 1', 2, 'published'
from public.semesters s where s.slug = 'semester-1'
on conflict (semester_id, slug) do nothing;

insert into public.subjects (id, semester_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000203', s.id, 'principles-of-management', 'Principles of Management', 3, 'published'
from public.semesters s where s.slug = 'semester-1'
on conflict (semester_id, slug) do nothing;

-- No units/materials exist yet for Financial Accounting (kept empty on purpose)
insert into public.subjects (id, semester_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000204', s.id, 'financial-accounting-1', 'Financial Accounting 1', 4, 'published'
from public.semesters s where s.slug = 'semester-1'
on conflict (semester_id, slug) do nothing;

insert into public.subjects (id, semester_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000205', s.id, 'business-economics', 'Business Economics', 5, 'published'
from public.semesters s where s.slug = 'semester-1'
on conflict (semester_id, slug) do nothing;

-- No units/materials exist yet for Basic Communication (kept empty on purpose)
insert into public.subjects (id, semester_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000206', s.id, 'basic-communication', 'Basic Communication', 6, 'published'
from public.semesters s where s.slug = 'semester-1'
on conflict (semester_id, slug) do nothing;

-- ---------------------------------------------------------------------------
-- Units
-- ---------------------------------------------------------------------------
-- Tamil 1: unit 1
insert into public.units (id, subject_id, slug, title, position, status)
select '00000000-0000-4000-8000-000000000310', sub.id, 'unit-1', 'Unit 1', 1, 'published'
from public.subjects sub where sub.slug = 'tamil-1'
on conflict (subject_id, slug) do nothing;

-- English 1: units 1–2
insert into public.units (id, subject_id, slug, title, position, status)
select ('00000000-0000-4000-8000-00000000031' || n::text)::uuid, sub.id, 'unit-' || n::text, 'Unit ' || n::text, n, 'published'
from public.subjects sub
cross join generate_series(1, 2) as n
where sub.slug = 'english-1'
on conflict (subject_id, slug) do nothing;

-- Principles of Management: units 1–5
insert into public.units (id, subject_id, slug, title, position, status)
select ('00000000-0000-4000-8000-00000000032' || n::text)::uuid, sub.id, 'unit-' || n::text, 'Unit ' || n::text, n, 'published'
from public.subjects sub
cross join generate_series(1, 5) as n
where sub.slug = 'principles-of-management'
on conflict (subject_id, slug) do nothing;

-- Business Economics: units 1–4
insert into public.units (id, subject_id, slug, title, position, status)
select ('00000000-0000-4000-8000-00000000033' || n::text)::uuid, sub.id, 'unit-' || n::text, 'Unit ' || n::text, n, 'published'
from public.subjects sub
cross join generate_series(1, 4) as n
where sub.slug = 'business-economics'
on conflict (subject_id, slug) do nothing;

-- ---------------------------------------------------------------------------
-- Learning materials (all public YouTube content as before; access 'public')
-- Prefixes: 41=tamil 42=english 43=management 45=economics
-- ---------------------------------------------------------------------------
-- Tamil 1 / Unit 1
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
select '00000000-0000-4000-8000-000000000411', u.id, 'tamil-1-playlist-part-1', 'Part 1', 'Part 1', 'video', 'link',
       'https://youtu.be/MhZPo3UopTk', 'public', 1, 'published'
from public.units u
where u.subject_id = (select id from public.subjects where slug = 'tamil-1') and u.slug = 'unit-1'
on conflict (unit_id, slug) do nothing;

-- English 1 / Unit 1 (playlist + 4 parts)
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000421', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'english-1') and u.slug = 'unit-1'), 'english-1-playlist', 'Playlist', 'playlist', 'video', 'link', 'https://www.youtube.com/playlist?list=PL6wGELjlOXH-nmOydQsUQ6nxnJ0FgCVYH', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000422', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'english-1') and u.slug = 'unit-1'), 'english-1-unit-1-part-1', 'Part 1', 'Part 1', 'video', 'link', 'https://youtu.be/3SzraYiov9c', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000423', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'english-1') and u.slug = 'unit-1'), 'english-1-unit-1-part-2', 'Part 2', 'Part 2', 'video', 'link', 'https://youtu.be/S9D_cjLHAS8', 'public', 3, 'published'),
  ('00000000-0000-4000-8000-000000000424', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'english-1') and u.slug = 'unit-1'), 'english-1-unit-1-part-3', 'Part 3', 'Part 3', 'video', 'link', 'https://youtu.be/feVi9J-Tzy0', 'public', 4, 'published'),
  ('00000000-0000-4000-8000-000000000425', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'english-1') and u.slug = 'unit-1'), 'english-1-unit-1-part-4', 'Part 4', 'Part 4', 'video', 'link', 'https://youtu.be/44U2CaZXgg0', 'public', 5, 'published')
on conflict (unit_id, slug) do nothing;

-- English 1 / Unit 2
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000431', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'english-1') and u.slug = 'unit-2'), 'english-1-unit-2-part-1', 'Part 1', 'Part 1', 'video', 'link', 'https://youtu.be/dXvbL5AH2gA', 'public', 1, 'published')
on conflict (unit_id, slug) do nothing;

-- Principles of Management / Unit 1
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000441', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-1'), 'principles-management-playlist', 'Playlist', 'playlist', 'video', 'link', 'https://www.youtube.com/playlist?list=PLFlnfTyz0S0g', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000442', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-1'), 'principles-management-unit-1-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/fkvexF5uK_E', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000443', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-1'), 'principles-management-unit-1-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/RClIpbRQIic', 'public', 3, 'published'),
  ('00000000-0000-4000-8000-000000000444', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-1'), 'principles-management-unit-1-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/OC0btmzUDtI', 'public', 4, 'published')
on conflict (unit_id, slug) do nothing;

-- Principles of Management / Unit 2
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000451', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-2'), 'principles-management-unit-2-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/IHzl-ftLNpM', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000452', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-2'), 'principles-management-unit-2-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/kFzBT9OEyK0', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000453', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-2'), 'principles-management-unit-2-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/3BKbuKHbsQQ', 'public', 3, 'published')
on conflict (unit_id, slug) do nothing;

-- Principles of Management / Unit 3
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000455', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-3'), 'principles-management-unit-3-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/KUej1aIaAmU', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000456', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-3'), 'principles-management-unit-3-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/a8cHenJrNJQ', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000457', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-3'), 'principles-management-unit-3-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/3BKbuKHbsQQ', 'public', 3, 'published')
on conflict (unit_id, slug) do nothing;

-- Principles of Management / Unit 4
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000458', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-4'), 'principles-management-unit-4-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/zrRYKKxuAdQ', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000459', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-4'), 'principles-management-unit-4-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/HZhQYa2_ZrY', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000460', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-4'), 'principles-management-unit-4-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/6AMnyRprdRc', 'public', 3, 'published')
on conflict (unit_id, slug) do nothing;

-- Principles of Management / Unit 5
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000461', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-5'), 'principles-management-unit-5-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/11BvJ8i0GFo', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000462', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-5'), 'principles-management-unit-5-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/GpEZ8XKEk2M', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000463', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'principles-of-management') and u.slug = 'unit-5'), 'principles-management-unit-5-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/0RJIYGBRVCk', 'public', 3, 'published')
on conflict (unit_id, slug) do nothing;

-- Business Economics / Unit 1
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000471', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-1'), 'business-economics-playlist', 'Playlist', 'playlist', 'video', 'link', 'https://www.youtube.com/playlist?list=PLK11Pa-3bz5E', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000472', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-1'), 'business-economics-unit-1-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/R8zGKVMHONA', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000473', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-1'), 'business-economics-unit-1-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/HhTHEVAq5eA', 'public', 3, 'published'),
  ('00000000-0000-4000-8000-000000000474', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-1'), 'business-economics-unit-1-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/UKfJrGC_Ie8', 'public', 4, 'published')
on conflict (unit_id, slug) do nothing;

-- Business Economics / Unit 2
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000481', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-2'), 'business-economics-unit-2-2-marks', '2 marks', '2 marks', 'video', 'link', 'https://youtu.be/11nh0hLsOEg', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000482', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-2'), 'business-economics-unit-2-10-marks-part-1', '10 marks Part 1', '10 marks Part 1', 'video', 'link', 'https://youtu.be/-gwv22M6th0', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000483', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-2'), 'business-economics-unit-2-10-marks-part-2', '10 marks Part 2', '10 marks Part 2', 'video', 'link', 'https://youtu.be/yDy-MDfGW-g', 'public', 3, 'published')
on conflict (unit_id, slug) do nothing;

-- Business Economics / Unit 3
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000484', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-3'), 'business-economics-unit-3-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/iDr5oyGANEA', 'public', 1, 'published'),
  ('00000000-0000-4000-8000-000000000485', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-3'), 'business-economics-unit-3-10-mark-part-1', '10 mark Part 1', '10 mark Part 1', 'video', 'link', 'https://youtu.be/b7CWyjc4HdE', 'public', 2, 'published'),
  ('00000000-0000-4000-8000-000000000486', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-3'), 'business-economics-unit-3-10-mark-part-2', '10 mark Part 2', '10 mark Part 2', 'video', 'link', 'https://youtu.be/B_9JW3x6tvs', 'public', 3, 'published')
on conflict (unit_id, slug) do nothing;

-- Business Economics / Unit 4
insert into public.learning_materials
  (id, unit_id, slug, title, label, kind, source_type, url, access_level, position, status)
values
  ('00000000-0000-4000-8000-000000000487', (select u.id from public.units u where u.subject_id = (select id from public.subjects where slug = 'business-economics') and u.slug = 'unit-4'), 'business-economics-unit-4-2-mark', '2 mark', '2 mark', 'video', 'link', 'https://youtu.be/EiAnGakh0bw', 'public', 1, 'published')
on conflict (unit_id, slug) do nothing;
