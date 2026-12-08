# GSF RADAR

**GSF RADAR** is the single place students go to discover every opportunity — programs, events, internships, jobs, and certifications — instead of checking a dozen different websites.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript & React 19
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Auth:** Firebase Authentication (Google Sign-In + HTTP-only session cookies)
- **Database:** Supabase (tracked opportunities & bookmarks)
- **Design System:** Unified Cream (`#F3EEE3`), Ink (`#111111`), and Burnt Orange (`#D9541E`) palette with 20 native visual styles

## Getting Started

```bash
cd cloud-loop-app
npm install
npm run dev
```

Or run from the repository root:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Copy `cloud-loop-app/.env.example` to `cloud-loop-app/.env.local` and configure:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_SHEETS_WEBHOOK_URL`

## Pages

| Route | Description |
|---|---|
| `/` | Homepage with hero search, featured programs, and latest listings |
| `/programs` | Filterable student & campus ambassador programs |
| `/events` | Hackathons, bootcamps, and conferences |
| `/internships` | Paid internship openings with filters |
| `/jobs` | Fresher and entry-level jobs |
| `/gsf-insider` | GSF Insider — 48 Student ID Benefits 2027 |
| `/community` | Student community channels and FAQs |
| `/dashboard` | Firebase-protected personal tracker and upcoming deadlines |
