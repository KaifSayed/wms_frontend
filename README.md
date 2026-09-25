# WMS Frontend — Setup Guide

Women's Clothing Warehouse Management System — Next.js 16 Frontend

> **For architecture, API, and module details → see `wms_backend/PLAN.md`**

---

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Default dev credentials (created by backend seed script):
- Email: `admin@wms.com`
- Password: `Admin@12345`

The backend must be running on `http://localhost:5001` before the frontend will work.

---

## Environment Variables

Create `.env.local` in this directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1
```

---

## Backend Setup

The backend runs independently in `../wms_backend/`:

```bash
cd ../wms_backend
npm install
npm run dev        # starts on port 5001
# Optional: seed the database
node src/scripts/seed.js
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Vanilla CSS (`app/globals.css` design system) |
| State | Zustand (global) + TanStack Query (server state) |
| HTTP | Axios via `lib/axiosInstance.ts` |
| Icons | Lucide React |
| i18n | Custom JSON hooks (`locales/en.json`, `locales/hi.json`) |

---

## Key Commands

```bash
npm run dev       # Development server (localhost:3000)
npm run build     # Production build (use to verify TypeScript/errors)
npm run lint      # ESLint
```

---

## Agent & Developer Docs

| File | Purpose |
|------|---------|
| [`AGENTS.md`](./AGENTS.md) | AI agent rules, routing map, coding conventions |
| [`TASKS.md`](./TASKS.md) | Sprint task tracker (what's done, what's next) |
| [`HISTORY.md`](./HISTORY.md) | Decision log (why things are the way they are) |
| [`wms_backend/PLAN.md`](../wms_backend/PLAN.md) | Master architecture plan (source of truth) |

---

*Last Modified: 2026-09-25*
