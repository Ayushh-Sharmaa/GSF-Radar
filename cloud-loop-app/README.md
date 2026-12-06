# GSF RADAR — Student Opportunity Discovery Platform

**GSF RADAR** is the single place students go to discover every opportunity — programs, events, internships, jobs, and certifications — instead of checking a dozen different websites.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript & React 19
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Auth:** Clerk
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
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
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
| `/certifications` | Industry certifications (Google, AWS, Microsoft…) |
| `/community` | WhatsApp & LinkedIn community channels and leaderboard |
| `/dashboard` | User dashboard (Clerk-protected) |
