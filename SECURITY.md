# Secret safety

`TELNYX_API_KEY` is a private server credential. It must exist only in a local
`.env` file or in the hosting provider's protected environment-variable
settings.

## Before pushing to GitHub

1. Copy `.env.example` to `.env` and add the real values only to `.env`.
2. Confirm Git ignores it:

   ```bash
   git check-ignore .env
   ```

3. If `.env` was ever tracked, stop tracking it before the next commit:

   ```bash
   git rm --cached .env
   ```

4. Search tracked source before committing:

   ```bash
   git grep -n "TELNYX_API_KEY="
   ```

   Only placeholder/documentation lines should appear. A real value must not.

## Important

- Never use `VITE_TELNYX_API_KEY`. Every `VITE_` variable becomes readable in
  the browser bundle.
- Supabase publishable/anon keys are browser credentials and must be protected
  by Row Level Security. Never expose a Supabase `service_role` key.
- If a real key was committed, uploaded, or pasted into a message, revoke it in
  Telnyx and create a replacement. Removing it from the newest commit does not
  invalidate the exposed credential.
