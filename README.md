# HayaOrbit

HayaOrbit is a monochrome personal command center for managing digital interests, check-ins, research links, publishing portals, email, and workflow shortcuts in one place.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS + custom shadcn-style UI primitives
- Lucide icons + Framer Motion
- Local-first persistence:
  - Primary: SQLite (`better-sqlite3`) via API routes
  - Fallback: browser `localStorage` when API is unavailable

## Features

- `Home`: due-in-24h dashboard, stats, and quick shortcuts
- `Check-in`: checked/unchecked/overdue segments + batch check-in
- `Manage`: CRUD groups and cards with filters
- `Settings`: theme, density, columns, reset demo data
- Shared header: search, add card, quick check-in, theme toggle, navigation

## Data Model

Card fields:

- `title`
- `url`
- `description`
- `groupId`
- `priority` (`low|medium|high`)
- `frequencyHours` (default `24`)
- `tags` (`string[]`)
- `enabled` (`boolean`)
- `lastCheckedAt` (`string | null`)

## Demo Data

Auto-seeded on first run if database is empty:

ScienceDirect, Google Scholar, Sci-Hub, Scopus, Outlook, Gmail, Editorial Manager, ScholarOne, GitHub, Vercel, Cursor, IELTS, Japanese.

## Run

```bash
npm install
npm run dev
```

Local URL: `http://localhost:3000`

## Notes

To keep MVP implementation fast and reliable, I used custom Tailwind UI primitives instead of full `shadcn/ui` CLI scaffolding. This preserves the requested visual direction and behavior while reducing setup friction.
