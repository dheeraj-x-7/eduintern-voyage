# Supabase content setup — EduIntern Voyage

This walkthrough is for the project owner. Everything here happens in **your** Supabase dashboard; no credentials, keys or verification codes are ever shared with anyone else.

Environment variables referenced by name only:

| Name | Used for |
| --- | --- |
| `VITE_SUPABASE_URL` | Project URL (safe, public) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable/anon key (safe, public) |

Never put the service-role key, database password or any secret into a `VITE_*` variable — those are exposed to the browser by design.

---

## 1. What was created

Five SQL migration files, applied in order:

| File | Purpose |
| --- | --- |
| `supabase/migrations/0001_academic_platform_schema.sql` | Tables: `profiles`, `universities`, `programs`, `semesters`, `subjects`, `units`, `learning_materials`; UUID keys, foreign keys, ordering fields, publish/draft status, access levels, updated-at triggers, signup hook so every new user gets a `student` profile row. |
| `supabase/migrations/0002_academic_rls_and_profiles.sql` | Row Level Security everywhere: public reads only published catalog rows; admins write; users cannot self-assign `admin`; helpers `is_admin()` and `material_storage_path()` are `security definer` with `set search_path = 'public', 'pg_temp'` and explicit `revoke`/`grant`. |
| `supabase/migrations/0003_academic_seed.sql` | Seeds the real University of Madras → B.Com General content (6 Semester-1 subjects, units, material links), idempotent (re-runnable with `on conflict do nothing`). Subjects without confirmed content stay empty on purpose. |
| `supabase/migrations/0004_protected_materials_storage.sql` | Private `protected-materials` Storage bucket + policies: read allowed only when `can_access_protected_material()` finds a readable material row (public/registered rules), admin manages uploads/replace/delete. |
| `supabase/migrations/0005_material_access_security_fixes.sql` | Repairs the Storage path comparison, withdraws `learning_materials.url` from client roles, and adds the access-checked resolvers (`material_link_url`, `material_storage_path`) plus the admin-only readers (`admin_unit_materials`, `admin_material_detail`). See §6. |

---

## 2. Applying migrations safely

Use either the Supabase Dashboard → SQL Editor, or the CLI (`supabase db push`):

1. Open SQL Editor in the Supabase dashboard for your project.
2. Paste **one file at a time**, in file-name order (0001 → 0002 → 0003 → 0004 → 0005), and run it.
3. After 0002, verify no operation failed (green completion, no `permission denied`).
4. After 0003, check **Table Editor → learning_materials** shows the real Semester-1 subjects and units — plus some subjects with zero units/materials, which is expected: real content only was seeded.
5. After 0005, run the verification queries in §6.3. All five files are idempotent, so re-running any of them is safe and changes no data.

If your access model differs (e.g. you already created tables by hand), run 0001 first and let it report — it is written to be non-destructive.

---

## 3. Storage bucket & policies

Run 0004 and confirm in **Storage** that:

- Bucket `protected-materials` exists, **private** (uniform access off).
- Policies exist exactly as named: `materials: read via access function`, `materials: admins manage objects`.

Nothing in this bucket is ever reachable via a public URL — the app fetches files by asking the database (`material_storage_path()`) whether the signed-in user may read them, then requests a signed URL that expires after five minutes. Do not switch the bucket back to public.

Upload limits: Supabase Storage accepts up to 50 MB per file on free plans. The admin upload UI validates client-side and shows an error for oversized files; larger hosted videos are intentionally out of scope in V1.

The Storage access predicate (`can_access_protected_material`) had a path-matching
bug: it expected the bucket name to be part of `storage_path`, while the app
stores the object name only. Migration **0005** replaces that function so the
object name the app uploads is the one that matches. Until 0005 is applied,
students cannot open uploaded files (admins bypass it through the admin Storage
policy). Details: §6 and
[student-learning-experience.md](student-learning-experience.md#storage-read-policy--fixed-by-migration-0005).

---

## 4. Promote yourself to Admin (manual, secure)

There is no self-service admin signup. After registering once on the site:

1. In Supabase Dashboard → Authentication → Users, find your account and copy its **user UUID**.
2. Dashboard → SQL Editor, run:

   ```sql
   update public.profiles
      set role = 'admin'
    where id = '<paste-your-own-user-uuid-here>';
   ```

   `profiles.id` **is** the auth user's UUID — there is no `profiles.user_id` column, so a
   `where user_id = …` statement fails with `column "user_id" does not exist` and changes
   nothing. Check that exactly one row was updated (`UPDATE 1`); `UPDATE 0` means the UUID is
   wrong or the account has no profile row yet.

3. Sign out on the site and sign back in (admin status is read from the profile row, refreshed on load).
4. `/admin` should now render; other users see "Administrator access required".

Never grant admin this way to people who have not registered themselves — and the SQL only touches the `profiles` row of a UUID you personally choose. Any signed-in non-admin is treated as a student by the database, regardless of anything on their browser or signup form.

---

## 5. Verifying the access rules (10-minute checklist)

While signed out (fresh browser or private window):

1. `/academics` → published university cards visible from the database. Open University of Madras → B.Com General.
2. Open Semester 1 → all six seeded subjects listed (subjects without units show an honest empty state).
3. Try opening a **public** material without logging in — it must play/load.
4. Try a **registered-only** material while signed out — you must be sent to login with a message; no file content, no signed URL.
5. Draft-only material: must not appear anywhere for signed-out users.
6. Try `supabase.storage.from('protected-materials').list('')` from a browser console with the anon key — it must fail (RLS blocks it).
7. Direct API check: `learning_materials?select=url` with the anon key must return `42501 permission denied`, while `learning_materials?select=id,title,access_level` returns rows. A hidden button is not the protection — the column must be unreachable.

While signed in as a normal (student) user:

8. Registered-only materials work now, including their link destination.
9. Premium/`reserved` materials show a clear "planned for a future version" message and never load content.
10. `/admin` → blocked ("Administrator access required").

As promoted admin:

11. Create → edit → publish → reorder → delete across universities, programs, semesters, subjects, units, materials.
12. The overview shows real counts for every level that loads and marks a level "Could not load" instead of replacing the page with one generic error.
13. Upload a PDF to a unit and replace/delete it — the Storage object should be removed too.
14. Try editing another user's `profiles.role` — SQL should refuse (only admins managing roles through admin flows can change roles, and normal users cannot reach these).

Any mismatch → check the matching policy in 0002/0004; the policies are the only source of truth (frontend guards are convenience only, never enforcement).

---

## 6. Migration 0005 — material access security

### 6.1 What it changes

1. **Storage path authorization.** `can_access_protected_material(p_bucket, p_name)`
   now matches the object name the upload service actually stores
   (`units/<unitId>/<slug>/<timestamp>-<file>`), and still accepts a
   bucket-prefixed `storage_path` written by other tooling.
2. **External destinations are no longer table-readable.** `select (url)` is
   revoked from `anon` and `authenticated`; the metadata column list stays as it
   was. Destinations are returned only by `material_link_url(id)`, which re-checks
   the published hierarchy and the caller's access level.
3. **Admin readers.** `admin_unit_materials(unit_id)` and
   `admin_material_detail(material_id)` return `url`/`storage_path` for
   administrators only, because the console can no longer select those columns
   from the table.

### 6.2 What it does not change

- No table, column, row or Storage object is created, altered or deleted. Only
  function bodies, one column grant and function execute grants change, so all
  existing academic records, material mappings, YouTube URLs and files are
  preserved exactly.
- No RLS policy is dropped or weakened: the public/authenticated read policies,
  the admin write policies, the private bucket and both Storage policies from
  0004 stay in place.
- Premium material is still unavailable in V1; administrators merely keep read
  access for management.

Link destinations are resolved **only** through `material_link_url(id)`. The app
has no direct-table path: if the function is missing or returns an error, the
request fails and the viewer shows its “Material unavailable” state with a retry
action. It never reads `learning_materials.url` as a fallback, so applying 0005 is
required before link materials open.

Permissions summary:

| Object | anon | authenticated (student) | authenticated (admin) |
| --- | --- | --- | --- |
| `learning_materials` metadata columns | select | select | select |
| `learning_materials.url` / `.storage_path` | denied | denied | denied (read via admin readers) |
| `material_link_url(id)` | public rows → URL, registered/premium → `null` | public + registered → URL, premium → `null` | any published row → URL |
| `material_storage_path(id)` | public files only | public + registered files | any published file |
| `admin_unit_materials` / `admin_material_detail` | denied (no execute) | empty result | full rows |

### 6.3 Apply and verify

Paste the file into the SQL editor and run it. Then check the function bodies
and the column grant:

```sql
select proname
  from pg_proc
 where proname in ('material_link_url', 'admin_unit_materials',
                   'admin_material_detail', 'can_access_protected_material');

-- must return no rows for anon/authenticated on url/storage_path
select grantee, column_name, privilege_type
  from information_schema.column_privileges
 where table_name = 'learning_materials'
   and grantee in ('anon', 'authenticated')
   and column_name in ('url', 'storage_path');
```

If the new functions still return "Could not find the function … in the schema
cache" in the app, refresh the API schema cache once:

```sql
notify pgrst, 'reload schema';
```

Then, from a signed-out browser tab using the publishable key (the app's normal
request shape):

- `learning_materials?select=id,title,access_level` → **200** with metadata.
- `learning_materials?select=url` → **401 / 42501 permission denied** (expected).
- `rpc/material_link_url` with a public material id → the URL; with a
  registered-only id → `null`.

### 6.4 Reverting

0005 only replaces functions and grants, so reverting means re-running 0004 (to
restore the old predicate) and `grant select (url) on public.learning_materials
to anon, authenticated;`. That re-opens the URL exposure the migration closes, so
only do it if you are rolling back the whole release.

---

## 7. Manual steps required before the feature runs

1. Create a Supabase project if you have not yet.
2. Put `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` into your local `.env` (see `.env.example`). Do **not** commit or share the values.
3. Run the five migrations above, in order (0001 → 0005).
4. Promote yourself with the SQL in §4.
5. In **Authentication → URL Configuration**, set **Site URL** to the site origin and add the auth redirect URLs listed in
   [student-learning-experience.md](student-learning-experience.md#supabase-auth-redirect-urls):
   `/reset-password` and `/auth/confirm` for each local port and for the production domain.
   Without these entries Supabase refuses the `redirectTo` value and the recovery or confirmation link
   falls back to the Site URL.

---

## 8. Honesty note about the V1 view-only experience

The V1 PDF/material viewer is a view-only interface: no prominent download, and premium content is only ever stubbed out. This is **not DRM** — a viewer can always screenshot or save a file in other ways. The real protection for paid/premium material in a future version will be server-side gating (which we already do for registered-only, plus signed short-lived URLs); treat the current UI as a best-effort deterrent, not a guarantee.
