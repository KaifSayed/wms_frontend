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
