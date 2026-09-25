# HISTORY.md — Development Decision Log
# WMS: Women's Clothing Warehouse Management System

**Document Type:** Chronological log of decisions, completions, and learnings
**Purpose:** Prevent agents from repeating work or undoing past decisions
**Format:** Newest entries at the TOP

---

## How to Use This File

Every time an agent completes significant work or makes an important decision:

1. Add a new entry at the TOP of the Completed Work section.
2. Format: `### [DATE] [AGENT/PERSON] — [WHAT WAS DONE]`
3. Include: what was done, why, and any lessons/gotchas.
4. If a decision was made that future agents must respect, add it to Key Decisions.

---

## Key Decisions (Immutable — Do Not Change Without Discussion)

| # | Decision | Reason | Date |
|---|----------|--------|------|
| 1 | Next.js 16 App Router (TypeScript) for frontend | Mirrors BHB bhb_frontend conventions | 2026-09-20 |
| 2 | Express.js 5.x + MongoDB + Mongoose 9.x for backend | Mirrors BHB bhb_backend stack | 2026-09-20 |
| 3 | Custom JSON i18n (no external library) | Bundle size and BHB convention alignment | 2026-09-20 |
| 4 | English + Hindi (hi) only for Phase 1 | Business operates in India (Hindi-speaking region) | 2026-09-20 |
| 5 | INR (Indian Rupees) as currency | India-based business | 2026-09-20 |
| 6 | Stock tracked in BUNDLE/SET units, not individual pieces | Business workflow uses bundle dispatch model | 2026-09-20 |
| 7 | Phase 2 schemas reserved but NOT implemented | Future-proofing without bloating Phase 1 | 2026-09-20 |
| 8 | Puppeteer for server-side PDF; @media print for client-side | Mirrors BHB PDF generation pattern | 2026-09-20 |
| 9 | Credit eligibility = 4-component weighted score (0-100) | Simpler than ML model; auditable by business owner | 2026-09-20 |
| 10 | Counters collection for auto-incrementing codes (WMS-DSP-XXXX) | Mirrors BHB counter pattern exactly | 2026-09-20 |

---

## Open Questions (Needs Clarification from Client/Developer)

| # | Question | Status | Raised By |
|---|----------|--------|-----------|
| 1 | What is the business name for the PDF receipt header? | Open | AI Agent (2026-09-20) |
| 2 | What is the default credit period (days) for new clients? | Open | AI Agent (2026-09-20) |
| 3 | Should retail sales from warehouse be tracked separately as a "Store" module? | Open | AI Agent (2026-09-20) |
| 4 | Are worker salaries managed per dress only, or also fixed monthly? | Open | AI Agent (2026-09-20) |
| 5 | Should the expense approval require two levels (Accountant + Admin)? | Open | AI Agent (2026-09-20) |
| 6 | What is the low-stock threshold for alerts (default suggestion: 10 sets)? | Open | AI Agent (2026-09-20) |
| 7 | Will there be multiple warehouses in Phase 1 or just one central one? | Open | AI Agent (2026-09-20) |

---

## Completed Work Log

### 2026-09-25 — AI Agent (Antigravity) — Fixed Admin Hub Sidebar Navigation Rendering & Cache Flush

**What was changed:**
- Traced the exact rendered component hierarchy for `/admin/dashboard`:
  - `app/admin/layout.tsx` wraps `/admin/dashboard` with `<AdminSidebar />`.
  - Added `'use client';` directive to [AdminSidebar.tsx](file:///c:/Users/Shoieb%20khan/Projects/warehouse/wms_frontend/components/admin/AdminSidebar.tsx) and [app/admin/layout.tsx](file:///c:/Users/Shoieb%20khan/Projects/warehouse/wms_frontend/app/admin/layout.tsx), as well as [WarehouseSidebar.tsx](file:///c:/Users/Shoieb%20khan/Projects/warehouse/wms_frontend/components/warehouse/WarehouseSidebar.tsx), [ShopSidebar.tsx](file:///c:/Users/Shoieb%20khan/Projects/warehouse/wms_frontend/components/shop/ShopSidebar.tsx), and [AccountsSidebar.tsx](file:///c:/Users/Shoieb%20khan/Projects/warehouse/wms_frontend/components/accounts/AccountsSidebar.tsx).
  - Explicitly confirmed `ADMIN_NAV` contains:
    1. `Dashboard` → `/admin/dashboard` (`id="nav-admin-dashboard"`)
    2. `Warehouse` → `/warehouse/dashboard` (`id="nav-admin-warehouse"`)
    3. `Shops` → `/shop/dashboard` (`id="nav-admin-shops"`)
    4. `Clients` → `/clients` (`id="nav-admin-clients"`)
    5. `Settings` → `/admin/settings` (`id="nav-admin-settings"`)
  - No permission/role filtering existed in `SidebarBase.tsx`, but Next.js Turbopack dev server was running an old background instance (started hours earlier) holding stale layout chunks in memory and in `.next/cache`.
- Flushed the Next.js cache by terminating stale dev processes, deleting `.next` directory completely, and restarting Next.js 16 (Turbopack) freshly on port 3000.
- Verified that HTTP requests to `http://localhost:3000/admin/dashboard` return SSR HTML containing all 5 navigation links in `<nav class="sidebar-nav">`:
  - `#nav-admin-dashboard`
  - `#nav-admin-warehouse`
  - `#nav-admin-shops`
  - `#nav-admin-clients`
  - `#nav-admin-settings`
- Verified all 5 route destinations respond with HTTP 200 OK.
- Verified TypeScript compilation (`tsc --noEmit`) passes with 0 errors.

**Why:**
- When `app/admin/layout.tsx` was a Server Component importing `AdminSidebar.tsx` without `'use client'`, Turbopack was caching the pre-compiled server layout chunk and did not invalidate the layout across client-side router cache hits.
- Marking `AdminSidebar` as a client component and doing a clean dev server restart ensures the browser receives the fresh navigation items.

**Lessons / Gotchas:**
- Next.js App Router layouts do not re-mount during client navigation between sibling pages. When modifying layout navigation or sidebars, ensuring the component has `'use client'` allows Turbopack HMR and React Fast Refresh to update the client DOM immediately.
- If stale UI persists in Next.js Turbopack development, killing the Node process and removing `.next` guarantees a clean rebuild.

### 2026-09-25 — AI Agent (Antigravity) — Full Design System Overhaul: Shops, Clients, and Accounts Workspaces

**What was changed:**
- Refactored **Clients** workspace (`/clients/*`) to use CSS design system tokens throughout, replacing hard-coded `bg-slate-950`/`text-white` Tailwind classes:
  - `app/clients/layout.tsx` — NEW: Created clients layout wrapping pages with TopNav and proper page container using CSS tokens.
  - `app/clients/page.tsx` — Complete rewrite: KPI cards (.kpi-card), search bar (.input), client card grid (.card), Add Client modal (.btn, .form-group, .form-label, .input, .badge) all using var(--clr-*) tokens.
  - `app/clients/[id]/page.tsx` — Complete rewrite: Breadcrumb, profile card, financial metrics strip, unified ledger table (.card, .badge, .table-row-hover) using design system tokens. Removed standalone TopNav/min-h-screen wrapper (layout handles it).
- Refactored **Shop** workspace (`/shop/*`) to use CSS design system:
  - `app/shop/dispatches/page.tsx` — Status tab filter, search bar, professional data table with .card and .badge classes.
  - `app/shop/payments/page.tsx` — Method filter tabs, collection KPI, payments table with design system classes.
  - `app/shop/payments/new/page.tsx` — Record Payment form with .form-group, .form-label, .input, .btn, .card classes.
  - `app/shop/dashboard/page.tsx` — UPGRADED: Now shows real live data KPIs (total outstanding, pending/overdue/paid dispatch counts, recent payments list) computed from actual API data.
- Refactored **Accounts** workspace (`/accounts/*`) to use CSS design system:
  - `app/accounts/credit/page.tsx` — Credit records table with design system tokens, .badge-info/danger/success status chips, eligibility calculator modal.
  - `app/accounts/credit/[id]/page.tsx` — Credit detail with breadcrumb, financials strip, EligibilityScoreDisplay.
  - `app/accounts/expenses/page.tsx` — KPI cards, category filter tabs, expenses table with approve/reject/mark-paid action buttons, submit modal.
  - `app/accounts/dashboard/page.tsx` — UPGRADED: Real live data KPIs (total collected, outstanding, pending expenses, blocked clients), quick action cards, credit band reference.
  - `app/accounts/reports/page.tsx` — Professional report link cards with Lucide icons replacing raw Tailwind button links.
- Added two new CSS utility classes to `app/globals.css`:
  - `.table-row-hover` — Theme-aware table row hover using `var(--clr-bg-elevated)` instead of hard-coded dark colors.
  - `.btn-link` — Inline text link button utility.

**Why:**
- All these pages used hard-coded dark Tailwind classes (`bg-slate-950`, `text-white`, `border-slate-800` etc.) that only worked in dark mode and broke the light/dark theme toggle.
- Needed to match the quality and consistency of the already-overhauled Warehouse workspace.
- Dashboards were static placeholder pages; upgraded to show real business data.

**Implementation notes:**
- All pages use `style={{ ... }}` inline React styles with `var(--clr-*)` CSS tokens rather than ad-hoc Tailwind utilities, following the warehouse workspace pattern.
- `.card`, `.badge`, `.btn`, `.kpi-card`, `.form-group`, `.form-label`, `.input` utility classes from `globals.css` are used throughout.
- The clients layout wraps children in max-w-7xl container with TopNav; previously these pages had standalone TopNav + min-h-screen wrappers that mixed layout concerns.
- Shop and Accounts pages are inside their respective workspace layouts (ShopSidebar, AccountsSidebar) via `app/shop/layout.tsx` and `app/accounts/layout.tsx`.
- TypeScript: `tsc --noEmit` exits with code 0, zero errors across all new and refactored files.

**Lessons / Gotchas:**
- The `app/clients/` pages previously had no layout.tsx — they rendered standalone with their own TopNav. Adding layout.tsx means the inner pages must NOT include their own TopNav or bg-base wrapper, or they will double-render the nav.
- When refactoring table rows, use `className="table-row-hover"` + `style={{ borderBottom: '1px solid var(--clr-border)' }}` rather than Tailwind dividers, for proper theme support.
- Shop dashboard real data: `useGetDispatches({})` fetches all dispatches; then filter by status in JS for KPI counts. This avoids multiple API calls.

---

### 2026-09-25 — AI Agent (Antigravity) — Removed User Management, Roles & Permissions, and Audit Log from Backend

**What was changed:**
- Removed User Management, Roles & Permissions management, and Audit Log features from `wms_backend` without breaking authentication or authorization flows.
- **User Management Cleanup:**
  - Removed admin CRUD endpoints (`GET /api/v1/users`, `GET /api/v1/users/:id`, `POST /api/v1/users`, `PUT /api/v1/users/:id`) from `src/modules/user/user.route.js`.
  - Removed unused admin controller handlers (`getUsers`, `getUserById`, `createUser`, `updateUser`) from `src/modules/user/user.controller.js`.
  - Removed unused admin service functions (`getUsers`, `createUser`, `updateUser`) from `src/modules/user/user.service.js`.
  - **Preserved for Auth/Profile:** `User` mongoose model (`user.model.js`), `auth.service.js` (login, password change, bcrypt/JWT generation), and user personal profile endpoints (`GET /api/v1/users/me` and `PUT /api/v1/users/me` via `getUserById` and `updateProfile`).
- **Roles & Permissions Management Cleanup:**
  - Removed role management CRUD endpoints (`GET /api/v1/roles` and `PUT /api/v1/roles`) from `src/modules/rolePermission/rolePermission.route.js`.
  - Removed `getAllRoles` and `updateRole` handlers from `src/modules/rolePermission/rolePermission.controller.js`.
  - Removed `getAllRolePermissions` and `updateRolePermissions` functions from `src/modules/rolePermission/rolePermission.service.js`.
  - **Preserved for Auth Flow:** `RolePermission` mongoose model (`rolePermission.model.js`) and `GET /api/v1/roles/my-permissions` endpoint (via `getMyPermissions` and `getPermissionsForRole`) because the frontend login flow (`useAuth.ts` and `login/page.tsx`) queries this endpoint to hydrate the user's permission matrix.
- **Audit Log Feature Removal:**
  - Removed `src/modules/auditLog/` directory completely (`auditLog.model.js`, `auditLog.service.js`, `auditLog.controller.js`, `auditLog.route.js`).
  - Removed `auditRoutes` import and `/api/v1/audit-logs` route mount from `app.js`.
  - Removed unused `src/utils/auditLog.js` middleware.
  - Inspected all destructive and non-destructive operations across the backend to confirm zero dependencies on audit logging before deletion.
- **Seed Script Update:**
  - Updated `src/scripts/seed.js` role permission definitions to remove obsolete `user-management` permission flag.

**Why:**
- To complete the feature removal across both frontend and backend as instructed, eliminating dead management endpoints and unused code while strictly preserving required authentication and authorization mechanisms.

**Verification Performed:**
- Verified backend operational status on port 5001.
- Verified login flow: `POST /api/v1/auth/login` returns HTTP 200 with JWT and user role (`System Admin`).
- Verified permission hydration: `GET /api/v1/roles/my-permissions` returns HTTP 200 with active role and permissions.
- Verified user profile: `GET /api/v1/users/me` returns HTTP 200 with profile information.
- Verified protected business routes: `GET /api/v1/products` (200), `GET /api/v1/warehouse/stock` (200), `GET /api/v1/clients` (200), `GET /api/v1/dispatches` (200), `GET /api/v1/payments` (200), `GET /api/v1/credit` (200), `GET /api/v1/settings` (200).
- Verified removed endpoints return HTTP 404: `GET /api/v1/users` (404), `GET /api/v1/roles` (404), `GET /api/v1/audit-logs` (404).
- Verified frontend TypeScript check: `tsc --noEmit` exited code 0 with 0 errors.

**Lessons / Gotchas:**
- `RolePermission` model and `GET /roles/my-permissions` must remain active so that authenticated users can successfully log in and have their permissions loaded by `useAuthStore` and `usePermissionStore`.
- `User` model and `/users/me` must remain active for user session authentication and self-service profile editing.



### 2026-09-25 — AI Agent (Antigravity) — Removed User Management, Roles & Permissions, and Audit Log from Admin

**What was changed:**
- Removed User Management, Roles & Permissions, and Audit Log features from the Admin workspace as explicitly instructed by the user.
- **Navigation:** Updated `components/admin/AdminSidebar.tsx` to remove `User Management` (`/admin/users`), `Roles & Permissions` (`/admin/roles`), and `Audit Log` (`/admin/audit-log`). The Admin Hub Management menu now cleanly consists only of `Dashboard` and `Settings`.
- **Admin Dashboard:** Updated `app/admin/dashboard/page.tsx` quick links to remove the cards for Manage Users, Roles & Permissions, and Audit Log, keeping only `System Settings`.
- **Main Dashboard Link:** Updated `app/dashboard/page.tsx` Admin quick card to link directly to `/admin/settings` (label: "Settings & System") instead of the removed `/admin/users` route.
- **Route Removal:** Completely deleted unused Admin route directories:
  - `app/admin/users`
  - `app/admin/roles`
  - `app/admin/audit-log`
- **Hooks Cleanup:** Cleaned `hooks/useAdmin.ts` to remove unused user, role, and audit log API hooks, keeping only `SystemSettings`, `useGetSettings`, and `useUpdateSettings`.
- Verified remaining Admin functionality (`/admin/dashboard`, `/admin/settings`, `AdminLayout`, `AdminSidebar`) works as expected in both light and dark modes with responsive drawer support.
- TypeScript compiler verification passed with 0 errors (`tsc --noEmit`).

**Why:**
- Explicit user requirement to streamline the Admin module by removing User Management, Roles & Permissions, and Audit Log from navigation, UI, and routes while preserving Dashboard and Settings.

**Lessons / Gotchas:**
- Whenever removing routes from Next.js App Router, ensure all dashboard shortcut links (e.g. from `/dashboard`) are redirected to active routes to prevent broken link navigation.



### 2026-09-25 — AI Agent (Antigravity) — Complete Warehouse Workspace Design System Overhaul

**What was changed:**
- Refactored and modernized the entire Warehouse Management workspace to strictly adhere to the WMS CSS design system variables (`var(--clr-*)`), ensuring seamless compatibility across both Light and Dark themes.
- **`app/warehouse/stock/page.tsx`:** Replaced hardcoded dark classes with CSS variables; added 4 key KPI metric cards (Total Sets, Total Dispatched, Low Stock Alerts, Inventory Valuation) with Lucide icons; added interactive filter tabs (All Stock, In Stock, Low Stock); converted stock chips to theme-aware styling.
- **`app/warehouse/dispatches/page.tsx`:** Upgraded Dispatches list with status filter tabs (All, Pending, Partial, Paid, Overdue); enhanced search bar with clear button; converted table rows and action links to design tokens; styled status badges with theme-aware palettes.
- **`app/warehouse/dispatches/new/page.tsx`:** Overhauled New Dispatch creation workflow into structured card sections; replaced native browser alerts with inline accessible error banners; added real-time stock-insufficient inline warnings; built a sticky grand total summary footer bar.
- **`app/warehouse/dispatches/[id]/page.tsx`:** Updated non-print UI (breadcrumbs, status select dropdown, print button) to use CSS design variables; maintained 100% print fidelity for the A4 Delivery Challan card (crisp black ink on pure white background); added branded company header ("Khushi NX - Vastra WMS").
- **`app/warehouse/products/[id]/page.tsx`:** Completely redesigned Product Detail page with breadcrumb navigation, KPI tiles (Wholesale Rate, Retail MRP with markup %, Available Sets, Pieces Per Set), piece breakdown check tags, specification attributes, and loading/not-found states.
- **`components/warehouse/ReceiveGoodsModal.tsx`:** Refactored into a sleek modal dialog using CSS design tokens (`var(--clr-bg-card)`, `var(--clr-border)`, `var(--shadow-card-hover)`), form input classes, validation banner, and loading states.
- **`components/warehouse/StockBadge.tsx`:** Enhanced with accessible high-contrast color tokens for both light and dark themes.

**Why:**
- To unify the entire Warehouse workspace under the WMS design system, eliminating hardcoded Tailwind dark classes (`bg-slate-900`, `text-white`), ensuring flawless readability and contrast in both Light and Dark modes, and aligning layout, spacing, and hierarchy with the provided workspace references.

**Implementation details:**
- Scoped `<style jsx>` blocks used for custom layout and theme overrides without polluting global styles.
- Preserved all existing TanStack Query hooks (`useGetProducts`, `useGetStock`, `useGetDispatches`, `useGetDispatch`, `useCreateDispatch`, `useUpdateDispatchStatus`, `useReceiveGoods`, `useClients`).
- Strictly respected PLAN.md schema constraints (no unauthorized workshop/karkhana fields added).
- Preserved client-side print styling (`@media print` and `print:hidden`).
- TypeScript verification passed with 0 errors (`tsc --noEmit` exit code 0).

**Gotchas / Lessons:**
- Printable delivery slips (like in `/warehouse/dispatches/[id]`) must maintain fixed `#ffffff` background and dark ink text regardless of whether the user is viewing in dark mode on screen, because desktop print engines faithfully print what is rendered; altering the slip to dark colors causes printer waste or unreadable printed pages.
- Status and stock chips require explicit tone adjustments between light mode (higher saturation/darker text) and dark mode (pastel text with translucent background) to maintain WCAG contrast.



### 2026-09-24 — AI Agent (Antigravity) — Warehouse Products Page Redesign

**What was changed:**
- Rebuilt `app/warehouse/products/page.tsx` from scratch.
- Replaced the card-grid layout with a clean, professional **data table** matching the reference sketch.
- Added a prominent **inventory count badge** (product count) in the page header, aligned top-right.
- Replaced the old multi-pill category bar with a **compact pill tab group** + a **season dropdown** with a floating panel.
- Added an animated **search bar** with a clear (×) button.
- Table columns: Product ID (monospace badge), Product Name + Hindi name, Category tag, Piece-type badge (1pc/2pc/3pc), Wholesale Price, Sets (stock chip), View button.
- Stock chips (green/amber/red) are theme-aware via CSS class overrides (`.dark .wh-stock-ok` etc.) — no hardcoded dark colours.
- **Add Product modal** redesigned: piece-type toggle buttons (1pc/2pc/3pc), ₹ prefix on price inputs, auto-fills `pieceBreakdown` when type changes, fade+slide animation.
- All scoped styles live in a `<style jsx>` block — no globals modified.

**Why:**
- User provided a reference wireframe showing a table layout, count badge, and a structured add-product form. The previous card-grid did not match this direction.

**Implementation details:**
- All data hooks (`useGetProducts`, `useGetStock`, `useCreateProduct`) reused unchanged.
- All translation keys come from existing `eng.json` / `hin.json`.
- `formatCurrencyINR` from `utils/formatters` used for price display.
- Product detail route (`/warehouse/products/[id]`) untouched.
- TypeScript: 0 compilation errors.
- `ProductCard.tsx` and `StockBadge.tsx` components are NOT used by this page anymore (table row replaces them) but they are preserved for any other page that may reference them in the future.

**Gotchas / Lessons:**
- The reference image shows a "Workshop/Karkhana" dropdown in the Add Product form. This field does NOT exist in the PLAN.md product schema or the existing backend model. It was NOT added to avoid scope creep. Future agents must NOT add this field unless PLAN.md is updated or the user explicitly requests it.
- `<style jsx>` scoped styles in Next.js App Router require the `styled-jsx` package which is bundled with Next.js — works without any extra install.
- Stock chips use CSS dark-mode class overrides (`.dark .wh-stock-*`) instead of CSS variables because the semantic colours needed differ in tone between light and dark (e.g., forest green vs neon green).

### 2026-09-23 — AI Agent (Antigravity) — Full Phase 1 Completion (Sprints 1 through 6)

**What was done:**
- **Completed Backend Architecture (`wms_backend`):**
  - Built all core backend modules: `counter`, `user`, `auth`, `rolePermission`, `product`, `warehouseStock`, `client`, `dispatch`, `payment`, `credit`, `expense`, `report`, `auditLog`, and `setting`.
  - Implemented auto-incrementing sequential codes: `WMS-EMP-XXXX`, `WMS-PROD-XXXX`, `WMS-CLT-XXXX`, `WMS-DSP-XXXX`, `WMS-PAY-XXXX`, `WMS-CRD-XXXX`, `WMS-EXP-XXXX`.
  - Implemented 4-component credit eligibility scoring engine: Payment History (40 pts) + Outstanding Ratio (30 pts) + Client Tenure (15 pts) + Overdue Penalty (15 pts).
  - Built comprehensive aggregation pipelines for daily, weekly (7-day), monthly (30-day), inventory valuation, outstanding receivables, and dashboard KPIs.
  - Implemented full database seed script (`src/scripts/seed.js`): seeded 1 System Admin (`admin@wms.com` / `Admin@12345`), 5 default role templates, 5 catalogued dress lines with 100 sets each, 3 client boutiques, 5 dispatches across all statuses (Paid, Partial, Pending, Overdue), 4 payments (UPI, Cash, Cheque, RTGS), 5 expenses (Transport, Tea, Utilities, Misc, Repairs), and 3 credit records.
  - Started and verified backend listening on `http://localhost:5001`.

- **Completed Frontend Architecture (`wms_frontend`):**
  - **Zustand State Stores:** `useAuthStore` (persisted user/token), `usePermissionStore` (binary module permissions), `useLanguageStore` (English/Hindi).
  - **I18n Localization:** Comprehensive `locales/en.json` and `locales/hi.json` matching PLAN.md Section 9 with UTF-8 Devanagari script.
  - **TanStack Query Hooks:** `useProducts`, `useWarehouseStock`, `useClients`, `useDispatches`, `usePayments`, `useCredit`, `useExpenses`, `useReports`, `useAdmin`.
  - **Interactive Visual Components:**
    - `SVGLineChart`: Smooth gradient area chart with hover tooltips and INR formatting.
    - `SVGBarChart`: Dual-bar comparison (Dispatched sales vs Cash collections).
    - `SVGDonutChart`: Operating expense breakdown with interactive hover slices and legends.
    - `CreditScoreGauge`: Semi-circular speedometer gauge with color-coded risk bands.
    - `EligibilityScoreDisplay`: 4-component weighted score breakdown with recommendation cards.
    - `StockBadge`: Inventory health pills (In Stock, Low Stock, Out of Stock).
    - `ProductCard`: Dress catalog card with piece count breakdown, wholesale/retail pricing, and gross margin markup.
    - `ReceiveGoodsModal`: Inward stock receipt for inventory intake.
    - `DispatchReceiptModal`: Printable delivery slip / challan with `@media print` styling.
  - **Built All Application Pages & Workspaces:**
    - `/dashboard`: Global executive dashboard with 4 KPI cards, sales trend line chart, collection bar chart, expense donut chart, recent transactions, and workspace quick links.
    - `/warehouse/products`: Searchable dress catalogue with category and season filters, piece breakdown tags, and Add Product modal.
    - `/warehouse/products/[id]`: Detailed product specification, pricing, markup, and rack stock levels.
    - `/warehouse/stock`: Physical stock overview, holding valuation, low-stock warnings, and receive goods modal.
    - `/warehouse/dispatches`: Dispatch listing with status filter tabs (All, Pending, Partial, Paid, Overdue) and print slip modal.
    - `/warehouse/dispatches/new`: Multi-item delivery challan entry with real-time stock checks and price auto-calculations.
    - `/warehouse/dispatches/[id]`: Dispatch detail with printable delivery slip.
    - `/clients`: Boutique directory with credit utilization bars, risk score badges, and Add Client modal.
    - `/clients/[id]`: Consignee profile with credit health gauge and unified chronological statement of account (ledger).
    - `/shop/dispatches`: Shop view of delivered dispatches.
    - `/shop/payments`: Settlement payment history with payment mode filters (UPI, Cash, Bank Transfer, Cheque).
    - `/shop/payments/new`: Payment recording form with client lookup, linked invoice selection, and instant ledger update.
    - `/accounts/credit`: Credit records listing and interactive 4-component eligibility assessment modal.
    - `/accounts/credit/[id]`: Credit facility detail and algorithmic eligibility panel.
    - `/accounts/expenses`: Operating expense management with multi-tier approval queue (Approve, Reject, Mark Paid) and claim logger.
    - `/accounts/reports/daily`: Day-by-day reconciliation of sales, collections, and expenses with print capability.
    - `/accounts/reports/weekly`: 7-day sales vs collections comparative report.
    - `/accounts/reports/monthly`: 30-day performance review, expense allocation donut, and top client rankings.
    - `/admin/users`: User management with staff list, role assignment, active/deactivate toggle, and create user modal.
    - `/admin/roles`: Roles & permissions toggle matrix for granular module control.
    - `/admin/audit-log`: System security audit trail with action and entity filters.
    - `/admin/settings`: Enterprise settings for business name, address, credit period defaults, and low-stock thresholds.

- **Knowledge Graph Generation (Graphify):**
  - Executed `graphify` knowledge graph build across entire codebase (138 code files).
  - Generated `graphify-out/graph.json` (601 nodes, 1061 edges), `graphify-out/GRAPH_REPORT.md`, and interactive `graphify-out/graph.html`.
  - Added `.agents/rules/graphify.md` with guidelines for querying the knowledge graph.

- **Status & Verification:**
  - All 17 frontend routes verified compiling cleanly with Turbopack and returning HTTP 200.
  - All 77 tasks in TASKS.md across Sprints 1 to 6 marked complete (`[x]`).

### 2026-09-20 — AI Agent (Antigravity) — Folder Structure Scaffolding, Root Cleanup & MongoDB Connection Testing

**What was done:**
- Scaffolded complete folder and file architecture matching PLAN.md Section 2.3 and Section 6:
  - `wms_backend/`: Standalone ESM Node.js + Express project with `server.js`, `app.js`, `.env`, `src/config/`, `src/modules/` (counter, user, auth, rolePermission, product, warehouseStock, client, dispatch, payment, credit, expense, report), `src/utils/`, `src/templates/`, `src/scripts/`.
  - `wms_frontend/`: Standalone Next.js 16 App Router project with all role-based workspaces (`admin/`, `warehouse/`, `shop/`, `accounts/`, `clients/`, `dashboard/`), `components/`, `hooks/`, `store/`, `lib/`, `locales/` (en.json, hi.json), `utils/`, `validators/`.
- Cleaned root workspace to contain strictly:
  - Markdown files: `PLAN.md`, `AGENT.md`, `TASKS.md`, `HISTORY.md`, `QUESTIONS.md`, `README.md`
  - Subfolders: `wms_backend/` and `wms_frontend/`
  - Git tracking: `.git/` and root `.gitignore`
- Migrated all Next.js config files (`postcss.config.js`, `.eslintrc.json`, `public/`) into `wms_frontend/` and removed legacy root-level configs, root `package.json`, root `src/`, and the duplicate `backend` junction.
- Both `wms_backend` and `wms_frontend` run completely independently:
  - Backend: `cd wms_backend && npm run dev` (or `node server.js`)
  - Frontend: `cd wms_frontend && npm run dev`
- Configured `wms_backend/.env` with provided MongoDB Atlas connection string (`mongodb+srv://...`).
- Implemented startup and standalone database connection test with clear terminal logging ("connection was successful") and robust error handling.
- Configured Node DNS fallback (`dns.setServers(['8.8.8.8', '1.1.1.1'])`) to resolve MongoDB Atlas SRV query issues on Windows environments.

**Decisions & Notes:**
- All sprint tasks in TASKS.md remain open (`[ ]`) for future sprint-by-sprint execution.

### 2026-09-20 — AI Agent (Antigravity) — Initial Planning Documents Created

**What was done:**
- Analyzed BHB project (bhb_backend + bhb_frontend) for architecture conventions.
- Created PLAN.md: Full Phase 1 master implementation plan including:
  - Business context and workflow
  - Technology stack (mirrors BHB exactly)
  - MongoDB schema for all 7 Phase 1 modules
  - API endpoint specification
  - Frontend route architecture
  - Auth architecture (JWT + RoleGuard)
  - PDF receipt generation design (Puppeteer + print CSS)
  - Full i18n setup (en.json + hi.json key structure + Hindi translations)
  - Graphify setup commands
  - Phase 2 reserved schemas (Karigar, Master, GR, Fabric, Employee)
  - 6-sprint development plan
  - Naming conventions (WMS-DSP-XXXX etc.)
- Created AGENT.md: Inter-agent communication protocol.
- Created HISTORY.md: This file.
- Created TASKS.md: Sprint-level task tracker.

**Decisions made:**
- Hindi (hi) chosen over Urdu or other languages based on business context (India).
- `currentOutstanding` denormalized on Client model for fast dashboard queries.
- Credit eligibility scoring uses 4 weighted components to be easily explainable to client.
- Phase 2 modules listed but zero code stubs created — clean separation.

**Gotchas discovered:**
- BHB uses Next.js 16 with App Router — this is NOT the standard Next.js 13/14 you know.
  Always read node_modules/next/dist/docs/ before writing Next.js code.
- BHB uses ESM modules in backend (import, not require). WMS must follow same pattern.
- Hindi text rendering requires UTF-8 encoding in all output files and database connections.

**Files created:**
- warehouse-md-files/PLAN.md
- warehouse-md-files/AGENT.md
- warehouse-md-files/HISTORY.md
- warehouse-md-files/TASKS.md
- warehouse-md-files/QUESTIONS.md

---

*This log is append-only. Never delete past entries.*
*Last Modified: 2026-09-20*
