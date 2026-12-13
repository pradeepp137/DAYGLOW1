# DayGlow — Fullstack Productivity App

Next.js 15 (App Router) + TypeScript + Tailwind CSS + Supabase (Auth, PostgreSQL, Row Level Security).

## Pages

/ (landing), /login, /register, /forgot-password, /reset-password, /complete-profile,
/dashboard, /tasks, /calendar, /notes, /goals, /habits, /analytics, /activity, /profile, /settings

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon (publishable) key.
   Never add the service-role key.
3. Create a Supabase project (or run locally with `npx supabase start`), then apply the schema.
   For a remote project, authenticate with `npx supabase login`, link it with
   `npx supabase link --project-ref <your-project-ref>`, then run `npm run supabase:push`.
   Migrations are in `supabase/migrations/`.
4. In Supabase > Authentication > Providers, enable Google and configure its OAuth credentials.
   Add `http://localhost:3000/auth/callback` and your production site's
   `https://<your-domain>/auth/callback` to the Supabase redirect URL allow list. For the Google
   OAuth client's authorized redirect URI, use the callback URL shown by Supabase.
   Set `NEXT_PUBLIC_SITE_URL` to your production site's origin in the Vercel environment settings
   for password-recovery links and as a fallback for auth redirects.
5. `npm run dev` and open http://localhost:3000

## Scripts

`npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`

## Validation

Run `npm run typecheck`, `npm run lint`, and `npm run build` before publishing changes.
