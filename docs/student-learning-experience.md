# Student learning experience — EduIntern Voyage

How the student journey is wired today: navigation, materials, access rules and
the known limitations of the current V1 viewers.

## 1. Routes

| Route | Purpose |
| --- | --- |
| `/academics` | Start page: all published universities |
| `/academics/:universitySlug` | University → published programs |
| `/academics/:universitySlug/:programSlug` | Program → published semesters |
| `/academics/:universitySlug/:programSlug/semester/:semesterSlug` | Semester → published subjects |
| `/academics/:universitySlug/:programSlug/semester/:semesterSlug/subject/:subjectSlug` | Subject → published units |
| `/academics/:universitySlug/:programSlug/semester/:semesterSlug/subject/:subjectSlug/unit/:unitSlug` | Unit → published learning materials |
| `/academics/:universitySlug/:programSlug/semester/:semesterSlug/subject/:subjectSlug/unit/:unitSlug/material/:materialSlug` | **Material viewer** (video, PDF, external resource) |
| `/login` | Email and password sign in, with a forgot-password link |
| `/register` | Create an account, then confirm the email |
| `/forgot-password` | Request a password-reset email |
| `/reset-password` | Choose a new password from a recovery link |
| `/auth/confirm` | Email confirmation landing page and resend form |
| `/dashboard` | Signed-in student home: profile summary, name editing, real semester entry points, sign out, admin link for admins |
| `/admin…` | Admin console (unchanged this milestone) |

Every academic path starts with the university slug, because a program slug is
only unique inside one university. Two universities may both publish
`b-com-general`. Breadcrumbs show Academic Learning → University → Program →
Semester → Subject → Unit, and every level except the current page is a link.

Links written before the university slug was part of the URL (for example
`/academics/b-com-general/semester/semester-1`) still work: the app resolves the
program slug across published universities and redirects to the canonical path.
If two universities publish the same program slug, the page asks the visitor to
choose a university instead of guessing.

Every level renders a breadcrumb trail, loading skeleton, error state with
retry, and an honest empty state. Page titles follow the current entity.
An invalid program, semester, subject, unit or material slug shows a
“not found” message with a back link, while a valid entity with no published
children shows an empty state (for example “Units coming soon”).

Cards on the semester page show each subject's published unit count, cards on
the subject page show each unit's published material count, and the unit page
header shows its own material count. Counts come from the database rows, never
from hard-coded values.

Unit pages end with Previous/Next unit links inside the same subject. The first
unit has no Previous link, the last has no Next link, and a subject with one
unit shows no navigation section.

## 2. Account access and recovery

Authentication uses Supabase email/password only. Roles stay in the `profiles`
table; nothing in the signup form can set a role.

**Password recovery.** `/forgot-password` sends the address to
`resetPasswordForEmail`, with the redirect set to `/reset-password`. The page
shows one neutral message whether or not an account exists for the address.

`/reset-password` shows the form only when Supabase verified a recovery link in
this tab. The app records a `PASSWORD_RECOVERY` auth event and the `type=recovery`
link parameter, which it reads once before the SDK clears the URL. A normal
signed-in session therefore sees “This reset link is not valid”, not the form.
The form requires at least 8 characters and a matching confirmation. After
`updateUser`, the page signs the recovery session out on this device and links
to sign in. Expired or reused links show the same invalid state with a link to
request a new one.

**Email confirmation.** Registration passes `emailRedirectTo=/auth/confirm`.
When the link signs the user in, `/auth/confirm` shows the success state and
links to the dashboard. A link error such as `otp_expired` shows the failure
state, and a visit without link parameters shows the pending state. Both states
include a resend form that calls `auth.resend({ type: 'signup' })`. The resend
message is neutral and never says whether an address is registered.

**Signed-in visitors.** `/login` and `/register` redirect an active session to
the validated return path, or to `/dashboard`.

**Profile name.** The dashboard account summary has separate loading, error
(with retry), missing-profile and loaded states, so an admin is never labelled a
student while the profile loads. A loaded profile can change only the display
name. `updateCurrentProfileName` updates `profiles.name` for the signed-in user
id; the database RLS policy allows a user to change only their own name. Email
and role are read-only. Names are trimmed, and the form accepts 1–80 characters.

**Sign out.** The navbar offers sign out on desktop and inside the mobile menu,
with a busy state and a readable failure message. A successful sign-out returns
to the home page.

### Supabase Auth redirect URLs

Add these to **Authentication → URL Configuration → Redirect URLs**:

- `http://localhost:5173/reset-password`
- `http://localhost:5173/auth/confirm`
- `http://127.0.0.1:5173/reset-password`
- `http://127.0.0.1:5173/auth/confirm`
- `http://localhost:5199/reset-password` and `http://localhost:5199/auth/confirm`
  (the Vite port used for manual checks in this repository)
- The production pairs `<site>/reset-password` and `<site>/auth/confirm`. The
  production domain is not in the repository, so it must be confirmed before
  the release.

Set **Site URL** to the deployed origin. Email confirmation and recovery use the
implicit flow by default, so these routes receive the session in the URL hash.

## 3. Material access model

Authorization is decided by the database, not by these pages:

- **`access_level = 'public'`** — visible and openable by anyone, signed in or not.
- **`access_level = 'registered'`** — the card is listed for signed-out visitors
  with a “Sign in to open” badge. Opening it sends the visitor to `/login` and
  returns them to the exact material after sign-in (`returnPathFromState`).
  Signed-in students reach the viewer; the database still decides whether the
  file path is released.
- **`access_level = 'premium'`** — listed as “Planned for a future version”.
  There are no payments, no premium unlocks and no bypass.

Frontend gating is presentation only. A student cannot gain access by editing
the page or calling the viewer directly:

- `learning_materials.url` is **not readable by client roles at all** once
  migration 0005 is applied. Catalogue responses carry metadata only.
- A link destination is resolved with `public.material_link_url(id)`, which
  re-checks the published hierarchy and the access level for the caller. An
  anonymous visitor gets `null` for a registered-only material, even when
  querying the API directly. This function is the **only** route the app uses
  to read a link destination: no page selects `url` from the table.
- Uploaded files resolve through `public.material_storage_path()` and
  short-lived signed URLs issued under Storage RLS.
- Premium material resolves to `null` for students (admins keep a preview so
  they can manage it).

Link resolution fails closed. If `material_link_url` is missing (migration 0005
not applied) or returns an error, `getMaterialLinkUrl` throws; the viewer then
shows its “Material unavailable” state with a retry action. The app never falls
back to reading `learning_materials.url` directly, for public links or any other
access level.

## 4. YouTube strategy

`src/features/materials/youtube.ts` parses stored URLs:

- Accepted hosts: `youtube.com`, `m.youtube.com`, `music.youtube.com`,
  `youtube-nocookie.com`, `youtu.be` (http/https only).
- Accepted forms: `youtu.be/<id>`, `/watch?v=<id>`, `/shorts/<id>`,
  `/embed/<id>`, `/live/<id>`, `/v/<id>`, and `/playlist?list=<id>`.
- Ids are validated (`11` characters for videos, `10–64` for playlists) and the
  embed URL is rebuilt from the validated id — the stored string is never used
  as markup.
- Embeds use the privacy-enhanced `www.youtube-nocookie.com` domain with
  `rel=0`, and the player is a responsive 16:9 iframe with a loading state, a
  title for assistive technology and fullscreen support.
- Playlists embed through `videoseries?list=<id>`.
- A non-YouTube video URL is never iframed: it renders a short explanation and
  an explicit “Watch video” action that opens the source site. Only `http(s)`
  URLs are ever offered as links.
- An “Open on YouTube” action is available for every embedded video, which also
  covers region/embedding restrictions.

## 5. PDF and uploaded-file strategy

No PDF library is installed; the browser's native PDF renderer is used.

- The material id is resolved with `public.material_storage_path(id)`, which
  enforces published hierarchy + access level.
- The returned object path is exchanged for a signed URL valid for **five
  minutes**. The URL lives only in component state — never in `localStorage`,
  logs or the address bar.
- The signed URL is not re-signed on a timer while the reader stays on the page,
  because replacing it would reload the document or video and lose the reading
  position or playback. A link that is about to expire (within one minute) is
  renewed when the tab becomes visible again, and the viewer's **Reload**
  control re-requests both the path and the URL at any time. A session that
  stays visible for more than five minutes keeps the original link until the
  reload action or visibility check renews it.
- “Open in new tab” uses the same temporary signed URL. It exists because some
  mobile browsers (notably iOS Safari) refuse to render PDFs inline; it is not a
  permanent public link and is not a download feature.
- The Download control shows the existing planned-feature message. The reader is
  explicitly described as view-only, not as DRM.
- Uploaded videos play through a signed URL in a native `<video>` element with
  loading, error and retry states.

### Storage read policy — fixed by migration 0005

`public.can_access_protected_material(p_bucket, p_name)` used to compare
`lm.storage_path = p_bucket || '/' || p_name`, but the app stores the object name
only (`units/<unit-id>/<slug>/<file>`), which is exactly what Storage passes as
`name`. Verified against PostgreSQL: the old function returned **false** for a
correctly uploaded file, so Storage RLS denied signed-URL creation for
non-admin users.

Migration `0005_material_access_security_fixes.sql` replaces the function so the
comparison accepts the object name the app actually stores (and still accepts a
bucket-prefixed path written by other tooling). Every access rule is unchanged:
published material, published unit/subject/semester/program/university, and
`public` for everyone / `registered` for signed-in users / never premium.

**The fix only takes effect once the owner applies 0005.** Until then, uploading
a PDF works and admin preview works, but a student opening it sees the viewer's
friendly “file not available” state.

### Other known limitations

- Before 0005 is applied, link materials cannot be opened: the resolver RPC
  does not exist, so each link material shows the viewer's “Material unavailable”
  state. There is no fallback to the table. Applying 0005 restores playback.
- `youtube-nocookie.com` still loads Google resources; it reduces, not removes,
  tracking.
- Very large uploaded videos may buffer slowly; signed URLs support range
  requests, so seeking works in modern browsers.

## 6. Catalogue reads

Every academic listing selects published rows only. `src/services/catalogService.ts`
validates the route ancestry with one request per step, not one per level:

- **Program page** — one read returns the published program with its university
  embedded (`universities!inner`), then one read returns its published
  semesters. The university is no longer read twice.
- **Semester, subject, unit and viewer pages** — one read returns the published
  semester with its published program and university embedded, filtered by all
  three slugs. The page then reads the subjects of that semester.
- **Semester page** — one extra batched read counts published units per subject
  for the badges.
- **Subject page** — the page reads its units, and one extra batched read counts
  published materials per unit for the badges.
- **Unit and viewer pages** — these do not read the per-unit material counts.
  The unit page uses the material list it already loads, and the viewer shows
  one material. Both still read the subject's published units, which the unit
  page reuses for its Previous/Next links.

Counts stay batched: one filtered read per listing returns only the foreign key
of the published rows, so a badge never costs one request per card.

Previous/Next unit links reuse the ordered published unit list that the subject
read already loaded, so navigation sends no extra request.

Each page ignores data whose slugs do not match the URL, so a slow route change
can never render or navigate from the previous page's data. No catalogue read
selects `url` or `storage_path`; those values are released only by the
access-checked functions described in section 3.

## 7. Environment variables

Names only — values belong in `.env`, never in the repository:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## 8. Manual testing checklist

Signed out, fresh browser:

1. `/academics` → every published university from the database. Open
   University of Madras → B.Com General.
2. Program → six semesters; count line matches the list.
3. Semester 1 → six subjects; `Financial Accounting 1` and `Basic Communication`
   show “No units yet” badges, and opening either shows “Units coming soon”
   (real empty state, not an error).
4. `English 1` → two units → Unit 1 → five materials, including a playlist.
5. Open a video material → it plays **inside** the viewer (no new tab), with
   breadcrumbs and “Back to Unit 1”.
6. `Principles of Management` Unit 1 → “10 mark Part 1” embeds; the 2-mark video
   embeds too.
7. `Principles of Management` units 1–5 → Previous/Next links move through the
   ordered units; Unit 1 has no Previous link and Unit 5 has no Next link.
8. Invalid academic URL (program, semester, subject, unit or material) → “not
   found” message with a back link, not a blank page.
9. Browser console: no errors, no signed URLs printed.

Account flows (signed out):

- `/forgot-password` → any address shows the neutral “Check your email” message.
- Open the recovery link → the new-password form appears only for that link; a
  plain `/reset-password` visit shows “This reset link is not valid”.
- Expired or reused confirmation link → failure state with the resend form.
- `/login` and `/register` while signed in → redirect to the dashboard or the
  original protected page.

Signed in (student): repeat 5–7; registered-only materials (when any exist) open
without a redirect. Change the display name and reload the page; the new name is
still shown. Sign out from the navbar on desktop and from the mobile menu.

Admin: `/admin` works, publishing a material makes it appear on the unit page on
the next visit.

## 9. Verification status

Automated and browser checks performed for this milestone are listed in the
milestone report. Anything requiring a real student or admin session was **not**
claimed as tested.
