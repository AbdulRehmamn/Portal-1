# Deploying the Technovate SMS portal on Vercel

This version includes a Vercel Function for the Express backend. Portal sign-in
is handled by Supabase, and the resulting access token is verified by the
backend before it calls Telnyx.

## Deploy

1. Upload this project to a private GitHub repository. Do not upload `node_modules`
   or your local `.env` file.
2. Import the repository in Vercel. Keep the project root set to the folder that
   contains `package.json` and `vercel.json`.
3. In **Vercel → Project → Settings → Environment Variables**, add:

   - `TELNYX_API_KEY`: your Telnyx API key
   - `TELNYX_DEFAULT_FROM_NUMBER`: your Telnyx number in `+1...` format
   - `TELNYX_WEBHOOK_TOKEN`: another long random value
   - You do not need to add Supabase variables unless changing to a different
     Supabase project. If changing projects, set both `VITE_SUPABASE_URL` and
     `VITE_SUPABASE_PUBLIC_KEY` to real values—never placeholders.

4. Redeploy the project after saving the variables.
5. Test `https://YOUR-DOMAIN.vercel.app/api/health`. It should return JSON, not
   a 404 page.
6. Sign in with a valid Supabase Auth user that has a matching row in the
   `public.profiles` table.

The Telnyx API key must be configured in Vercel, not placed in GitHub. After
changing an environment variable, redeploy so the server function receives it.

## Telnyx webhook

Set the Telnyx Messaging Profile webhook URL to:

```text
https://YOUR-DOMAIN.vercel.app/api/webhooks/telnyx?token=YOUR_TELNYX_WEBHOOK_TOKEN
```

## Important storage limitation

The JSON files in `server_data` are suitable for local testing. On Vercel they
are copied to temporary function storage, so new users and message history can
reset after a cold start or deployment. Use Supabase/PostgreSQL before using
this portal as a permanent multi-user production system. The 404/login routing
fix itself works without a database.
