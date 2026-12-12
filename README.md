# EduIntern Voyage

A focused learning platform for B.Com General students at the University of
Madras, built as a database-backed academic catalogue with an in-app learning
experience.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 with shadcn/ui-style components (`src/components/ui`)
- React Router
- Lucide icons
- Supabase (PostgreSQL, Auth, private Storage)

## Scripts

```bash
npm install
npm run dev      # local development server
npm run build    # tsc -b && vite build
npm run lint     # eslint .
```

## Deploy (Vercel)

Vercel runs `npm run build` and serves `dist/`. The app uses `BrowserRouter`, so
a nested address has no file of its own. `vercel.json` rewrites unknown
addresses to `/index.html`, and the router then shows the right page on a
refresh or a direct link. Real files in `dist/` are still served as they are.

Set the two `VITE_SUPABASE_*` values in the Vercel project environment. Do not
commit `.env`.

## Environment

Create `.env` from `.env.example` and set the two public Supabase values:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Never place the service-role key, database password or any secret in a `VITE_*`
variable — those are shipped to the browser.

## Supabase setup

1. [docs/supabase-content-setup.md](docs/supabase-content-setup.md) — migrations,
   Storage bucket, promoting the first admin, verification checklist.
2. [docs/student-learning-experience.md](docs/student-learning-experience.md) —
   student routes, material access rules, PDF/YouTube strategy, known
   limitations and manual test plan.

## Structure

| Path | Contents |
| --- | --- |
| `src/pages` | Route-level screens (academic hierarchy, viewer, dashboard, admin) |
| `src/components` | Reusable UI, academic chrome, material viewers |
| `src/features` | Auth context, material access helpers (YouTube parsing, signed URLs) |
| `src/services` | Supabase data access (catalogue, admin, profile, auth) |
| `src/routes` | Router, guards, material card routing |
| `supabase/migrations` | Schema, RLS, seed and Storage policies |
