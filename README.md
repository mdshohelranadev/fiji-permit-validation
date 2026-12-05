# Permit / Exemption / PIUplift Validation — Fiji

A same-to-same UI replica of the Fiji Ministry of Immigration validation
page, built as **one Next.js project — frontend and backend together**.
No separate backend server.

- Public page `/FIDPortal/view-permit-letter` — Passport No + Permit / Exemption / Application No,
  Verify calls the server API. Permit details are returned **only** on an
  exact match of both numbers. Wrong numbers show “No record found”,
  empty fields show “Mandatory”. The bare root `/` redirects to
  `/FIDPortal/view-permit-letter`.
- Admin login `/admin/login` — first visit creates the first admin
  username/password (hashed with bcrypt, no default credentials in code).
  The public page does not link to it — go to `/admin/login` directly.
- Admin dashboard `/admin/dashboard` — stats, permit add/edit/delete
  with search, recent verification attempts, change password, logout.

## Tech stack

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4
- Prisma + SQLite for local/dev
  (change `provider` in `prisma/schema.prisma` to `mysql` / `postgresql`
  and set `DATABASE_URL` for production)
- Admin sessions in the database, `httpOnly` session cookie
- Verify endpoint is rate-limited (10 attempts / minute / IP)

## Setup (local)

```bash
cp .env.example .env
npm install
npx prisma db push
npm run seed
npm run dev
```

Open http://localhost:3000/FIDPortal/view-permit-letter
(the root http://localhost:3000 redirects there)

Seeded sample record (the only record in the database after seeding):

| Field | Value |
|---|---|
| Applicant | MD ARIFUL ISLAM |
| Passport No | EK0743829 |
| Permit No | PWDS2604173 |
| Permit Type | Work Permit |
| Validity | 02 Mar 2026 – 31 Dec 2028 |

Verify with those two numbers to see the VALID result. Any other
numbers show “No record found”.

## Admin

1. Go to `/admin/login` (not linked from the public page).
2. First run: create your admin username and password (min 8 characters).
3. Log in and use `/admin/dashboard` to add real permits.
   Real permit data must be added from the dashboard — it is **never**
   written into the page source or into this repo.

## Build

```bash
npm run build
npm start
```

## Deploy

**GitHub Pages cannot host this site** — it needs a Node server for the
API routes and the database.

Deploy on Vercel:

1. Push this folder to a GitHub repository.
2. In Vercel: New Project → import the repository.
3. Set environment variables:
   - `DATABASE_URL` — your production database connection string.
     For Vercel, use a hosted database (e.g. Neon / Supabase Postgres,
     or PlanetScale / hosted MySQL) and change the Prisma provider
     to match — SQLite does not work on Vercel.
   - `ADMIN_SESSION_SECRET` — a long random secret.
4. Deploy, then run the seed once against the production database
   (or add the sample permit from the admin dashboard instead).

For a cPanel / shared-hosting Node.js App, the same project works:
upload the project, set the same env vars, run
`npx prisma db push && npm run seed && npm run build && npm start`.
