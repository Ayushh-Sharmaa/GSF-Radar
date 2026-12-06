# Cloud-Loop

**Cloud Loop** is the single place students go to discover every opportunity — programs, events, internships, jobs, and certifications — instead of checking a dozen different websites.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript & React 19
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Auth:** Clerk
- **Database:** Supabase (tracked opportunities & bookmarks)
- **Theme:** `next-themes` (dark/light mode)

## Getting Started

```bash
cd src/web
npm install
npm run dev
```

Or run from the repository root:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Copy `src/web/.env.example` to `src/web/.env.local` and configure:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Pages

| Route | Description |
|---|---|
| `/` | Homepage with hero search, featured programs, and latest listings |
| `/programs` | Filterable student & campus ambassador programs |
| `/events` | Hackathons, bootcamps, and conferences |
| `/internships` | Paid internship openings with filters |
| `/jobs` | Fresher and entry-level jobs |
| `/certifications` | Industry-recognized certifications |
| `/community` | Student community channels and FAQs |
| `/dashboard` | Clerk-protected personal tracker and upcoming deadlines |
