# DayGlow Supabase Backend

This directory contains the local Supabase project and the complete PostgreSQL
schema for DayGlow.

## Local startup

After the complete project has been generated and dependencies are installed:

1. Start Docker Desktop.
2. Run 'npm run supabase:start'.
3. Copy '.env.example' to '.env.local'.
4. Get the local URL and anon key with 'pnpm supabase status'.
5. Add those values to '.env.local'.
6. Apply the clean database schema with 'npm run supabase:reset'.
7. Regenerate TypeScript types with 'npm run supabase:types'.

No seed file is included. Production screens read only authenticated user data
from PostgreSQL.

## Security

All application tables have Row Level Security enabled. Policies limit every
read and write to rows owned by 'auth.uid()'. The browser receives only the
public anon key. Never expose the Supabase service-role key to the browser.
