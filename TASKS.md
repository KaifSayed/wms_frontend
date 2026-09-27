# TASKS.md — Frontend Sprint Tracker
# WMS Frontend (wms_frontend)

**Status Legend:** `[ ]` Not started · `[/]` In Progress · `[x]` Complete · `[-]` Blocked · `[~]` Deferred
**Last Updated:** 2026-09-25

> Always update this file when starting or finishing work. Log decisions in `HISTORY.md`.

---

## Sprint Overview

| Sprint | Focus | Status |
|--------|-------|--------|
| Sprint 1 | Auth + Foundation | ✅ Complete |
| Sprint 2 | Warehouse Module UI | ✅ Restructured & Complete |
| Sprint 3 | Clients + Shops UI | ✅ Restructured & Complete |
| Sprint 4 | Credit + Expenses UI | [ ] Stubs only — needs full implementation |
| Sprint 5 | Reports + Dashboard | [ ] Not Started |
| Sprint 6 | i18n + Polish + Admin | [ ] Not Started |

---

## Sprint 1 — Auth & Foundation

- [x] Next.js 16 TypeScript project initialized
- [x] Dependencies installed: zustand, @tanstack/react-query, axios, lucide-react, react-hot-toast
- [x] `app/globals.css` — full design system: CSS custom properties, component classes (.btn, .card, .input, .badge, .table-wrap, .kpi-card, .nav-link, sidebar classes)
- [x] `lib/axiosInstance.ts` — base URL, auth token interceptor, 401 redirect
- [x] `store/useAuthStore.ts` — persisted user/token with Zustand
- [x] `store/usePermissionStore.ts` — binary module permission map
- [x] `store/useLanguageStore.ts` — 'en' | 'hi' language toggle
- [x] `store/useUIStore.ts` — mobile sidebar open/close state
- [x] `hooks/useTranslation.ts` — t(key) i18n hook
- [x] `locales/en.json` — English strings
- [x] `locales/hi.json` — Hindi translations
- [x] `app/(auth)/login/page.tsx` — login form with auth API integration & forgot password navigation
- [x] `app/(auth)/forgot-password/page.tsx` — multi-step OTP forgot password page:
  - [x] Email entry & OTP request
  - [x] 6-digit split OTP input boxes with paste support & auto-focus
  - [x] 1-minute (60s) countdown timer with resend button
  - [x] Dual password input fields ("New Password" & "Confirm New Password") with eye visibility toggle
  - [x] Password update in database with JWT auth and direct dashboard redirect
- [x] `components/guards/RoleGuard.tsx` — auth guard wrapper
- [x] `components/shared/TopNav.tsx` — language toggle, user menu, mobile hamburger
- [x] `components/shared/SidebarBase.tsx` — sidebar primitive
- [x] `app/providers.tsx` — QueryClientProvider + Toaster
- [x] `app/layout.tsx` — root layout
- [x] `app/page.tsx` — root redirect (all roles → /admin/dashboard)

---

## Sprint 2 — Warehouse Module UI

- [x] `hooks/useProducts.ts` — useGetProducts, useGetProduct, useCreateProduct, useUpdateProduct, **useDeleteProduct**
- [x] `hooks/useWarehouseStock.ts` — useGetStock, useReceiveGoods
- [x] `utils/formatters.ts` — formatCurrencyINR, formatDate
- [x] `components/admin/AdminSidebar.tsx` — single sidebar for all admin modules
- [x] `app/admin/layout.tsx` — admin layout (AdminSidebar + TopNav)
- [x] `app/admin/dashboard/page.tsx` — quick-links to all modules
- [x] `app/admin/warehouse/page.tsx` — product catalogue & inventory management:
  - [x] Product table with From (Karkhana/Workshop), Type, Price per set, Sets available, and View actions
  - [x] Single unified "Product available in Inventory:" search bar with left product designs dropdown selector
  - [x] Sorting controls right of search bar for Price (Low/High) and Sets (High/Low)
  - [x] Full Product Form modal with Add, View, and Edit modes:
    - [x] Fixed Edit bug: forms smoothly transition from View to Edit mode without closing
    - [x] Color & Description available in Add, View, and Edit modes
    - [x] Internal slim custom scrollbar inside the card (header & footer pinned, no scrollbar overflow)
    - [x] Single dynamic arrow for workshop dropdown
    - [x] Automatic audit metadata (Added & Last Edited with timestamps and user email)
- [ ] `app/admin/warehouse/[productId]/page.tsx` — product detail + stock history
- [ ] Stock receive modal (inward goods from karkhana)

---

## Sprint 3 — Shops & Clients UI

- [x] `hooks/useClients.ts` — useGetClients, useCreateClient, useUpdateClient
- [x] `hooks/useDispatches.ts` — useGetDispatches, useCreateDispatch, useUpdateDispatchStatus
- [x] `app/admin/shops/page.tsx` — dispatch management:
  - [x] Dispatch table: Name, Phone, Pieces, Payment status, Mode, Bill amount
  - [x] Date filter chips (D / W / M / Y / C)
  - [x] Status filter tabs (All, Pending, Partial, Paid, Overdue)
  - [x] "Add Entry" modal: select client, multi-product selector + qty, payment mode buttons (Cash/Credit/Partial/Advance), auto-calculated totals, partial amount input, notes
  - [x] Inline detail panel per dispatch row
- [x] `app/admin/client/page.tsx` — client directory:
  - [x] KPI cards (Active Clients, Total Receivables, Cumulative Volume)
  - [x] Client table: ID, Name, Phone, Address, Aadhar, View
  - [x] "Add Client" modal: person name, +91 phone, address, Aadhar upload, credit limit & period
  - [x] Inline detail panel: all client fields + credit utilisation bar + Edit/Delete/Ledger
- [x] `app/admin/client/[id]/page.tsx` — client detail stub (ledger TBD)
- [ ] Full client ledger page — dispatch history, payment history, balance timeline
- [ ] `app/admin/shops/[id]/page.tsx` — dispatch detail + print receipt

---

## Sprint 4 — Credit & Expenses UI

- [x] `hooks/useCredit.ts` — useGetCreditRecords, useComputeEligibility
- [x] `hooks/useExpenses.ts` — useGetExpenses, useApproveExpense, useSubmitExpense
- [x] `app/admin/credit/page.tsx` — **stub** (KPI cards + "Coming soon")
- [x] `app/admin/expenses/page.tsx` — **stub** ("Coming soon")
- [ ] `hooks/usePayments.ts` — useGetPayments, useCreatePayment
- [ ] Full Credit listing page — records table, eligibility score gauge, filter by score band
- [ ] Full Expense listing page — approval queue (Approve/Reject/Mark Paid), submit form, filter by status
- [ ] Payment history page — record payment modal against dispatch

---

## Sprint 5 — Reports & Dashboard

- [ ] `hooks/useReports.ts` — useGetDailyReport, useGetWeeklyReport, useGetMonthlyReport
- [ ] `hooks/useDashboard.ts` — useGetDashboardMetrics
- [ ] `app/admin/dashboard/page.tsx` — upgrade from quick-links to:
  - [ ] KPI cards (total outstanding, today's dispatches, pending payments, low-stock count)
  - [ ] SVG line chart (revenue trend — 30 days)
  - [ ] SVG bar chart (dispatched vs collected — daily)
  - [ ] Recent dispatches + overdue list
- [ ] `app/admin/reports/page.tsx` — full reports page:
  - [ ] Date range tabs (Today, This Week, This Month, Custom)
  - [ ] Downloadable table (CSV + PDF export buttons)
  - [ ] Client performance rankings
- [ ] SVG chart components (line, bar, donut)

---

## Sprint 6 — i18n, Polish & Admin

- [ ] Audit all pages — ensure every UI string uses `t()` hook
- [ ] Admin user management page (`/admin/settings/users`)
- [ ] Admin roles toggle matrix (`/admin/settings/roles`)
- [ ] `@media print` CSS for dispatch and payment receipt pages
- [ ] Mobile responsiveness audit (sidebar overlay, table scroll, modal fit)
- [ ] End-to-end test: Login → Add product → Dispatch → Payment → Credit check

---

## Today's Sprint — Reference Images Alignment (Shops, Good-Return, Expenses, Clients, Reports + Warehouse Dispatched Card)

- [ ] **Shared Component Infrastructure:**
  - [ ] `components/shared/ModuleHeader.tsx` (Title, Subtitle, Dual Top-Right KPI Cards)
  - [ ] `components/shared/ModuleControls.tsx` (Unified search box with left dropdown, Date/Sort selector, Action buttons)
  - [ ] `components/shared/ModuleTable.tsx` (Standard table card, headers, hover rows, view pill)
  - [ ] `components/shared/ModuleModal.tsx` (3-mode modal: Add/View/Edit, pinned header & footer, slim custom internal scrollbar)
- [ ] **Warehouse Module (`app/admin/warehouse/page.tsx`):**
  - [ ] Add missing "Dispatched" KPI card next to "Available" card (matching `Warehouse.png`)
- [ ] **Shops Module (`app/admin/shops/page.tsx`):**
  - [ ] Aligned with `Shops.png`: Top dual KPIs (Dispatched + In Inventory), Date filter dropdown (D/W/M/Y/C)
  - [ ] Unified search box, multi-product order dispatch form, payment methods (Cash/Online), payment status (Fully Paid/Pending with auto-calculated pending amount)
  - [ ] 3-mode modal (Add/View/Edit) with `[Delete] [Edit] [Close]` in View mode
- [ ] **Good Return Module (`app/admin/goodsReturn/page.tsx`):**
  - [ ] Backend route & hook (`hooks/useGoodsReturn.ts`) with inventory replenishment
  - [ ] Aligned with `Good-return.png`: Top dual KPIs (Dispatched + In Inventory)
  - [ ] Search, sort dropdown, table with Reason (`Damage`/`Leftovers`) & Stored in (`Retail`/`Inventory`)
  - [ ] 3-mode modal with client selector, multi-product picker, quantity confirmation, reason & storage pills
- [ ] **Expenses Module (`app/admin/expenses/page.tsx`):**
  - [ ] Aligned with `Expenses.png`: Top KPIs, search, date filter, table (Rs, Reason/Kharchi, Tags, receipt, Edit)
  - [ ] 3-mode modal with person/shop name, quick tags (`Fabric`, `Food`, `Travel`, `Parcel`), amount, receipt photo upload/camera simulation
- [ ] **Clients Module (`app/admin/client/page.tsx`):**
  - [ ] Aligned with `Clients.png`: Unified search box, table (Id, Name, Phone no with +91, Address, Aadhar badge, Edit)
  - [ ] 3-mode modal with Aadhar upload indicator, edit/delete actions, and quick link to Client Ledger
- [ ] **Reports Module (`app/admin/reports/page.tsx`) — Main Focus:**
  - [ ] Aligned with `Report.png`: Top dual KPIs (Total Sales [3550] & Total Expense [460])
  - [ ] Search & date range selector (Today, Week, Month, Year, Custom)
  - [ ] Export buttons: CSV export (via `xlsx`) + Printable PDF report generator
  - [ ] Business Graph: Sales vs Expense interactive SVG line chart over time
  - [ ] Product Graph: Most sold Product horizontal ranking bar chart
  - [ ] Detailed project data breakdowns: inventory valuation, sales breakdown, expense categories, receivables

---

## Phase 2 (Reserved)

- [ ] `/manager/*` workspace full implementation
- [ ] Karigar module UI
- [ ] Fabric/raw material UI

---

*Maintained by all agents and developers working on wms_frontend*
*Last Modified: 2026-09-27*

