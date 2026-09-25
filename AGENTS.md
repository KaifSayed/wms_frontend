<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version (Next.js 16) has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# AGENTS.md — Frontend Agent Protocol
# WMS Frontend (wms_frontend)

**Stack:** Next.js 16 App Router · TypeScript · Vanilla CSS (custom design system) · Zustand · TanStack Query
**Last Updated:** 2026-09-25

---

## Mandatory Reading (Do This First)

Before touching any frontend file:

1. **Read `wms_backend/PLAN.md`** — canonical source of truth for all modules, schemas, and APIs.
2. **Read `TASKS.md`** (this directory) — what is done vs. what needs doing.
3. **Read `HISTORY.md`** (this directory) — past decisions, routing history, known gotchas.
4. **Read this file fully** — rules below are non-negotiable.

---

## Project Structure

```
wms_frontend/
├── README.md                ← Project setup guide (this repo)
├── AGENTS.md                ← This file
├── TASKS.md                 ← Frontend sprint task tracker
├── HISTORY.md               ← Frontend decision log
├── app/                     ← Next.js App Router pages
│   ├── layout.tsx           ← Root layout (Providers, QueryClient)
│   ├── page.tsx             ← Root redirect based on role
│   ├── globals.css          ← Full design system (CSS custom properties)
│   ├── providers.tsx        ← QueryClientProvider + Toaster
│   ├── (auth)/login/        ← Login page (unauthenticated)
│   ├── admin/               ← ALL Phase 1 module pages live here
│   │   ├── layout.tsx       ← Admin layout (AdminSidebar + TopNav)
│   │   ├── dashboard/       ← Dashboard with module quick-links
│   │   ├── warehouse/       ← Product catalogue + inventory
│   │   ├── shops/           ← Dispatch management
│   │   ├── client/          ← Client directory
│   │   │   └── [id]/        ← Client profile & ledger
│   │   ├── credit/          ← Credit records & eligibility
│   │   ├── expenses/        ← Petty cash & expense approval
│   │   ├── goodsReturn/     ← Goods Return (Phase 2 stub — keep it)
│   │   ├── reports/         ← Reports & exports
│   │   └── settings/        ← System settings
│   └── manager/             ← Phase 2 workspace placeholder (empty)
├── components/
│   ├── admin/
│   │   └── AdminSidebar.tsx ← Single sidebar for all admin modules
│   ├── shared/
│   │   ├── TopNav.tsx       ← Language toggle, user menu, theme button
│   │   └── SidebarBase.tsx  ← Reusable sidebar primitives
│   └── guards/
│       └── RoleGuard.tsx    ← Auth + role protection wrapper
├── hooks/                   ← TanStack Query data hooks (one per module)
├── store/                   ← Zustand global state stores
├── lib/
│   └── axiosInstance.ts     ← Axios with auth interceptors (ONLY http client)
├── locales/
│   ├── en.json              ← English translation strings
│   └── hi.json              ← Hindi translation strings
├── utils/                   ← Pure helper functions (formatters, etc.)
└── validators/              ← Yup/Zod validation schemas
```

---

## CANONICAL Routing (Never Deviate)

> **All Phase 1 module pages live under `/admin/*`.**
> Do NOT create top-level `/warehouse/`, `/shop/`, `/accounts/`, `/clients/` routes.
> The manager workspace `/manager/*` is Phase 2 — keep it empty.

| Route | Module | Status |
|-------|--------|--------|
| `/admin/dashboard` | Overview dashboard | ✅ Done |
| `/admin/warehouse` | Warehouse / Inventory | ✅ Done |
| `/admin/shops` | Shops & Dispatch | ✅ Done |
| `/admin/client` | Client directory | ✅ Done |
| `/admin/client/[id]` | Client profile / ledger | Stub |
| `/admin/credit` | Credit records | Stub |
| `/admin/expenses` | Expense approval | Stub |
| `/admin/goodsReturn` | Goods Return | Phase 2 stub |
| `/admin/reports` | Reports | Stub |
| `/admin/settings` | Settings | Stub |

---

## Non-Negotiable Rules

### Data Fetching
- All server data via **TanStack Query** hooks in `hooks/`
- All HTTP via **`lib/axiosInstance.ts`** only — never raw `fetch()` or direct `axios`
- Hook naming: `useGetXxx`, `useCreateXxx`, `useUpdateXxx`, `useDeleteXxx`

### Global State
- All client-side state in **Zustand** stores in `store/`
- Stores: `useAuthStore`, `usePermissionStore`, `useLanguageStore`, `useUIStore`
- Avoid `useState` for anything shared across components

### UI Strings
- All user-visible text via `useTranslation()` hook — **never hardcode English/Hindi strings**
- Keys are namespaced: `t('warehouse.addProduct')`, `t('dispatch.status.paid')`

### Styling
- Only `app/globals.css` CSS custom properties — no inline Tailwind, no arbitrary values
- Design tokens: `--clr-*`, `--radius-*`, `--shadow-*`, `--transition-*`
- CSS class conventions: `.btn`, `.btn-primary`, `.input`, `.card`, `.table-wrap`, `.badge`, `.kpi-card`

### TypeScript
- All `interface` types exported from their respective hook file (e.g., `export interface Product { ... }` in `hooks/useProducts.ts`)
- Avoid `any` — use proper types or `unknown`

### Component Patterns
- Client components: `'use client';` at top
- Server components: no directive (default)
- All interactive modals: rendered as siblings at page bottom, not nested in rows
- Inline row expansion panels: `<tr><td colSpan={N}>` pattern

---

## API Configuration

```typescript
// lib/axiosInstance.ts
baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1'
// Interceptors: auto-attach Authorization header + redirect to /login on 401
```

---

## Design System Quick Reference

| Token | Value |
|-------|-------|
| `--clr-accent` | Indigo (`#6366f1`) |
| `--clr-bg-base` | Dark (`#0f1117`) |
| `--clr-bg-card` | Slightly elevated |
| `--clr-text-primary` | High contrast |
| `--clr-success` | Green |
| `--clr-warning` | Amber |
| `--clr-danger` | Red |

Badges: `.badge-success`, `.badge-warning`, `.badge-danger`, `.badge-info`, `.badge-accent`, `.badge-neutral`

---

*Last Modified: 2026-09-25*
