# Real-time Telnyx setup

This project uses Supabase Auth for portal users and a Node.js backend for real
Telnyx messaging.

## 1. Create `.env`
On Windows, double-click `CONFIGURE_TELNYX.bat`. It securely asks for your API
key and creates `.env` in the correct project folder. Alternatively, copy
`.env.example` to `.env` and add:

```env
PORT=5000
TELNYX_API_KEY=your_rotated_telnyx_api_key_here
TELNYX_DEFAULT_FROM_NUMBER=+1XXXXXXXXXX
TELNYX_WEBHOOK_TOKEN=use-a-long-random-token
```

Never prefix the Telnyx key with `VITE_` and never put it in React code. Vite
variables are delivered to the browser. The backend reads `TELNYX_API_KEY`
server-side only.

The frontend and backend now use the same Supabase session. This fixes the
`Please sign in` error that previously occurred because the frontend used
Supabase while the backend expected a separate local token.

## 2. Start frontend + backend

```bash
npm install
npm run dev
```

Vite runs on the usual local URL and the Node backend runs on port 5000.

## 3. Live phone numbers
Open **Phone Numbers**. The page calls Telnyx `GET /v2/phone_numbers` through your backend and refreshes every 15 seconds.

## 4. Sending SMS
**New Message** sends through backend `POST /api/messages/send`, which calls Telnyx `POST /v2/messages`. The sent message is saved and appears in Inbox immediately.

## 5. Receiving SMS in Inbox in real time
Telnyx needs a PUBLIC webhook URL. Localhost cannot receive internet webhooks by itself.

Set your Messaging Profile webhook to:

```text
https://YOUR-PUBLIC-BACKEND/api/webhooks/telnyx?token=YOUR_TELNYX_WEBHOOK_TOKEN
```

For local development you can expose port 5000 with a tunnel such as Cloudflare Tunnel or ngrok, then use that HTTPS URL as the Telnyx webhook.

The backend accepts `message.received`, `message.sent`, and `message.finalized` events and pushes updates to the React inbox through Server-Sent Events (`/api/events`).

## Important
For production, also add Telnyx Ed25519 webhook-signature verification in addition to the optional query token included in this starter.
