# DayGlow — Fullstack Productivity App

Next.js 15 (App Router) + TypeScript + Tailwind CSS + Supabase (Auth, PostgreSQL, Row Level Security).

## Pages

/ (landing), /login, /register, /forgot-password, /reset-password, /dashboard, /tasks, /calendar,
/notes, /goals, /habits, /analytics, /activity, /settings

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon (publishable) key.
   Never add the service-role key.
3. Create a Supabase project (or run locally with `npx supabase start`), then apply the schema:
   `npx supabase link --project-ref <your-project-ref>` and `npx supabase db push`
   (migrations are in `supabase/migrations/`).
4. In Supabase > Authentication > Providers, enable Google and configure its OAuth credentials.
   In URL Configuration set Site URL `http://localhost:3000` and Redirect URL
   `http://localhost:3000/auth/callback`.
5. `npm run dev` and open http://localhost:3000

## Scripts

`npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`

## Notes

This archive was assembled without network access, so `npm install`, `npm run typecheck`,
`npm run lint` and `npm run build` have NOT been run on it yet. Run them after installing;
no lockfile is included (npm generates `package-lock.json` on first install).
