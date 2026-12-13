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
   Set `NEXT_PUBLIC_SITE_URL` to your production site's origin in the deployment build environment
   for password-recovery links and as a fallback for auth redirects.
5. `npm run dev` and open http://localhost:3000

## Scripts

`npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run typecheck`,
`npm run preview`, `npm run deploy`, `npm run cf-typegen`

## Cloudflare Workers

This project uses the OpenNext Cloudflare adapter. Run `npm run preview` to build and preview
the app in the Workers runtime, or `npm run deploy` to deploy it. Run `npm run cf-typegen` to
generate Cloudflare binding types.

Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL`
as build-time environment variables in your Cloudflare build environment. The `NEXT_PUBLIC_`
values are embedded in the browser bundle by Next.js; keep Supabase values out of the repository
and do not put keys in `wrangler.jsonc`. For the current deployment, set `NEXT_PUBLIC_SITE_URL` to
`https://dayglow1.dawnn.workers.dev` and add
`https://dayglow1.dawnn.workers.dev/auth/callback` to the Supabase redirect URL allow list.
For local preview, create the ignored `.dev.vars` file with `NEXTJS_ENV=development` and the
environment values needed by the app. OpenNext has limited Windows support; use WSL if local
Workers runtime commands fail on Windows.

## Validation

Run `npm run typecheck`, `npm run lint`, and `npm run build` before publishing changes.
