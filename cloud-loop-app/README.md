# GSF RADAR — Student Opportunity Discovery Platform

**GSF RADAR** is the single place students go to discover every opportunity — programs, events, internships, jobs, and certifications — instead of checking a dozen different websites.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript & React 19
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Auth:** Firebase Authentication (Google Sign-In + Admin SDK session verification)
- **Database:** Supabase
- **Design System:** Unified Cream (`#F3EEE3`), Ink (`#111111`), and Burnt Orange (`#D9541E`) palette with 20 native visual styles

## Getting Started

```bash
cd cloud-loop-app
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Firebase Analytics measurement ID |
| `FIREBASE_PROJECT_ID` | Firebase Admin project ID |
| `FIREBASE_CLIENT_EMAIL` | Firebase Admin service account email |
| `FIREBASE_PRIVATE_KEY` | Firebase Admin private key (server-only) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `GOOGLE_SHEETS_WEBHOOK_URL` | Google Apps Script webhook for subscriber sync |
| `NEXT_PUBLIC_APP_URL` | App URL |

## Deploy on Vercel

1. Push to GitHub
2. Root Directory is set to `cloud-loop-app`
3. Add environment variables in Vercel dashboard
4. Deploy

## Pages

| Route | Description |
|---|---|
| `/` | Homepage with hero, featured opportunities, all sections |
| `/programs` | Filterable programs grid (Google, MLSA, GSoC, etc.) |
| `/programs/[slug]` | Program detail page |
| `/events` | Hackathons, bootcamps, conferences |
| `/internships` | Internship listings with filters |
| `/jobs` | Entry-level jobs with category tabs |
| `/gsf-insider` | 48 Student ID Benefits 2027 checklist (GSF Insider) |
| `/community` | WhatsApp & LinkedIn community channels and leaderboard |
| `/dashboard` | User dashboard (Firebase-protected) |
