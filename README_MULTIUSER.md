# Multi-user authentication

The portal uses Supabase Auth for sign-in and the `public.profiles` table for
authorization.

- `profiles.role = 'admin'` enables admin-only pages and API actions.
- `profiles.role = 'user'` provides standard portal access.
- `profiles.status = 'banned'` blocks the account.
- The backend verifies the same Supabase access token used by the frontend.

The older local JSON login is no longer used. Create users in Supabase Auth and
ensure every user has a matching `public.profiles` row with the same UUID.

Contacts and templates remain browser-local in this version. Conversation JSON
storage is suitable for local testing only; use persistent database storage for
production deployments.
