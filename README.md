# SMS/Text Messaging Admin Portal (PWA)

A production-quality, modern, and responsive React frontend application for a US Business SMS Administration Portal. Built with **React**, **Vite**, **Tailwind CSS**, **Lucide Icons**, and **Vite PWA Plugin**.

---

## Key Features

1. **SMS Inbox & Live Conversations**:
   - 3-column Intercom & WhatsApp Web style layout.
   - Filter tabs: *All*, *Unread*, *Read*, *Sent*, *Archived*.
   - Unread badges, deterministic colored avatars, and real-time delivery status indicators.
   - Real-time message status simulation: **Sending...** &rarr; **Sent** &rarr; **Delivered**.
   - Outgoing message retry for failed messages.
   - Multi-line message composer with Enter-to-send, Shift+Enter for new line, character counter (`0/160` and segment count), emoji picker, and quick template insertion.
   - Sliding right-side contact panel with tags, notes, first/last contact timestamps, and direct dialer.
   - **Opt-out Compliance UI**: If a contact replies with `STOP`, the portal marks them as *Opted Out*, shows a red alert banner, and disables the composer with *"This contact has opted out of messaging."*

2. **Send SMS (New Message)**:
   - Matches standard US enterprise portal patterns.
   - Outbound sender number selector (+1 732, +1 305, +1 713, +1 212).
   - Recipient phone number with auto-formatting and optional searchable contact picker.
   - 160-character limiter with template quick insertion.
   - **Send Now** vs **Schedule Later** dispatch options with date/time pickers.
   - **Live interactive smartphone preview** on the right side simulating the recipient's handset.

3. **Contacts CRM Management**:
   - Comprehensive contact table across multiple US states (NY, TX, FL, CA, NJ, IL, AZ).
   - Real-time search, status filters (Active, Lead, Customer, Blocked, Opted Out), and state filters.
   - Add/Edit contact modal, block/unblock number, and CSV Import/Export.

4. **Business Phone Numbers**:
   - 10DLC registered business phone numbers dashboard.
   - State indicators, SMS/MMS capability badges, message sent/received counts, and "Make Default" action.
   - "Provision New Number" modal.

5. **Message Templates**:
   - Reusable SMS templates with dynamic placeholder tags (`{{firstName}}`, `{{lastName}}`, `{{company}}`, `{{phone}}`).
   - Character count tracking, search, edit, delete, and copy actions.

6. **Messaging Analytics**:
   - KPI metrics: Messages Sent Today (1,248), Messages Received (684), Delivery Rate (98.4%), Failed (1.6%), and Active Threads.
   - 7-Day Sent vs Received interactive volume graph.
   - Carrier delivery status breakdown and hourly traffic distribution.

7. **Admin Users & Settings**:
   - Operator team directory with role badges (*Super Admin*, *Admin*, *Agent*).
   - Profile settings, default sending routes, delivery alerts, dark/light theme toggle, and PWA install management.

8. **Progressive Web App (PWA)**:
   - Full service worker caching with `vite-plugin-pwa`.
   - Standalone display mode, web manifest, and custom "Install App" triggers.

---

## Quick Start Instructions

### Prerequisites
- Node.js (v18 or later recommended)
- npm

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

### 3. Build for Production
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

---

## Authentication and Telnyx setup

- Sign in with a valid Supabase Auth user that has a matching
  `public.profiles` row.
- Copy `.env.example` to `.env` and enter a **rotated** Telnyx API key and your
  Telnyx sending number.
- Keep `TELNYX_API_KEY` server-side. Never rename it to a `VITE_` variable.
- See `README_REALTIME_TELNYX.md` for local setup and `VERCEL_DEPLOYMENT.md`
  for production deployment.

---

## Project Structure

```
├── public/
│   ├── favicon.svg
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   └── apple-touch-icon.png
├── src/
│   ├── assets/
│   │   └── logo.svg
│   ├── components/
│   │   ├── common/
│   │   │   ├── Badge.jsx
│   │   │   ├── InstallPWAButton.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── SkeletonLoader.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── Toast.jsx
│   │   ├── inbox/
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── ContactDetailsPanel.jsx
│   │   │   ├── ConversationItem.jsx
│   │   │   ├── ConversationList.jsx
│   │   │   ├── EmojiPickerModal.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   ├── MessageComposer.jsx
│   │   │   └── TemplateSelectorModal.jsx
│   │   └── layout/
│   │       ├── AppLayout.jsx
│   │       ├── MobileHeader.jsx
│   │       └── Sidebar.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── ContactsContext.jsx
│   │   ├── MessagesContext.jsx
│   │   ├── PWAContext.jsx
│   │   ├── TemplatesContext.jsx
│   │   ├── ThemeContext.jsx
│   │   └── ToastContext.jsx
│   ├── data/
│   │   └── mockData.js
│   ├── pages/
│   │   ├── Analytics.jsx
│   │   ├── Contacts.jsx
│   │   ├── Inbox.jsx
│   │   ├── Login.jsx
│   │   ├── NewMessage.jsx
│   │   ├── PhoneNumbers.jsx
│   │   ├── Settings.jsx
│   │   ├── Templates.jsx
│   │   └── Users.jsx
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   ├── formatters.js
│   │   └── helpers.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```
