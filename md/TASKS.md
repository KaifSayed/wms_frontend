# TASKS.md — Sprint Task Tracker
# WMS: Women's Clothing Warehouse Management System

**Document Type:** Living task list — updated by AI agents and developers
**Status Legend:** [ ] Not started | [/] In Progress | [x] Complete | [-] Blocked | [~] Deferred
**Last Updated:** 2026-09-23

---

## How to Use

1. Before starting any task: mark it `[/]`
2. After completing a task: mark it `[x]` and add a note in HISTORY.md
3. If blocked: mark `[-]` and note the blocker in HISTORY.md > Open Questions
4. Deferred tasks: mark `[~]` with a reason note

---

## PHASE 1 SPRINT OVERVIEW

| Sprint | Focus | Target | Status |
|--------|-------|--------|--------|
| Sprint 1 | Foundation | Week 1-2 | ✅ Complete |
| Sprint 2 | Warehouse Module | Week 3-4 | ✅ Complete |
| Sprint 3 | Clients + Dispatches | Week 5-6 | ✅ Complete |
| Sprint 4 | Payments + Credit + Expenses | Week 7-8 | ✅ Complete |
| Sprint 5 | Reports + Dashboard | Week 9-10 | ✅ Complete |
| Sprint 6 | i18n + Admin + Polish | Week 11-12 | ✅ Complete |

---

## Sprint 1 — Foundation (Week 1-2)

### Backend (wms_backend)
- [x] Init Node.js ESM project, install dependencies (express, mongoose, dotenv, bcryptjs, jsonwebtoken, joi, helmet, cors, express-mongo-sanitize, morgan, puppeteer, nodemailer, node-cron)
- [x] Configure .env and config/db.js (MongoDB connection)
- [x] Create Counter model (src/modules/counter/counter.model.js)
- [x] Create User model (src/modules/user/user.model.js) with roles enum
- [x] Create auth module:
  - [x] auth.service.js (login, JWT sign, bcrypt compare)
  - [x] auth.controller.js (login, logout, changePassword, resetPassword)
  - [x] auth.route.js (POST /auth/login, /auth/logout, /auth/change-password, /auth/reset-password)
  - [x] verifyToken middleware (src/utils/verifyToken.js)
  - [x] requireRole middleware (src/utils/requireRole.js)
  - [x] auditLog middleware (src/utils/auditLog.js)
- [x] Create rolePermission module (mirrors BHB pattern):
  - [x] rolePermission.model.js
  - [x] rolePermission.service.js (seed 5 Phase 1 roles, getMyPermissions)
  - [x] rolePermission.controller.js
  - [x] rolePermission.route.js (GET /roles/my-permissions, CRUD /roles)
- [x] Seed script (src/scripts/seed.js) with admin user + 5 roles
- [x] app.js with middleware stack, route mounting, error handler
- [x] server.js with port listener

### Frontend (wms_frontend)
- [x] Init Next.js 16 TypeScript project
- [x] Install dependencies (zustand, @tanstack/react-query, axios, react-hook-form, yup, lucide-react, motion, xlsx, @react-pdf/renderer)
- [x] Tailwind CSS v4 setup
- [x] Create lib/axiosInstance.ts (base URL, interceptors for auth token + 401 redirect)
- [x] Create store/useAuthStore.ts (user, token, login, logout, Zustand persist)
- [x] Create store/usePermissionStore.ts (permissions, hasAccess function)
- [x] Create store/useLanguageStore.ts (language: 'en'|'hi', setLanguage)
- [x] Create hooks/useTranslation.ts
- [x] Create locales/en.json (all keys — see PLAN.md Section 9)
- [x] Create locales/hi.json (all Hindi translations)
- [x] Create app/(auth)/login/page.tsx (login form)
- [x] Create components/guards/RoleGuard.tsx
- [x] Create components/shared/TopNav.tsx (language toggle, user menu)
- [x] Create layout.tsx files for each role workspace (admin, warehouse, shop, accounts)
- [x] Create AdminSidebar, WarehouseSidebar, ShopSidebar, AccountsSidebar components
- [x] app/providers.tsx (QueryClientProvider, Toaster)
- [x] Configure TanStack Query (QueryClient, defaultOptions)

---

## Sprint 2 — Warehouse Module (Week 3-4)

### Backend
- [x] Create Product model (src/modules/product/product.model.js)
  - Fields: productCode, name, nameHi, description, category, pieceType, piecesPerSet, pieceBreakdown, wholesalePrice, retailPrice, color, size, season, batchNumber, images, isActive
- [x] product.service.js (CRUD, auto-generate WMS-PROD-XXXX)
- [x] product.controller.js
- [x] product.route.js (GET/POST /products, GET/PUT/DELETE /products/:id)
- [x] Create WarehouseStock model (src/modules/warehouse/warehouseStock.model.js)
  - Fields: product (ref), totalSetsReceived, totalSetsDispatched, totalSetsReturned, currentStock, reservedStock
- [x] warehouseStock.service.js (receiveGoods, updateStock, getStockSummary)
- [x] warehouseStock.controller.js
- [x] warehouse.route.js (GET /warehouse/stock, POST /warehouse/stock/receive, GET /warehouse/stock/:productId)

### Frontend
- [x] Create hooks/useProducts.ts (useGetProducts, useGetProduct, useCreateProduct, useUpdateProduct)
- [x] Create hooks/useWarehouseStock.ts (useGetStock, useReceiveGoods)
- [x] app/warehouse/products/page.tsx — Product Catalogue (searchable, filterable grid)
- [x] app/warehouse/products/new/page.tsx — Add/Edit Product form
- [x] app/warehouse/products/[id]/page.tsx — Product Detail + stock history
- [x] app/warehouse/stock/page.tsx — Stock Overview + low-stock alerts
- [x] components/warehouse/ReceiveGoodsModal.tsx
- [x] components/warehouse/ProductCard.tsx
- [x] components/warehouse/StockBadge.tsx (in-stock, low-stock, out-of-stock)
- [x] app/warehouse/dashboard/page.tsx — Warehouse dashboard

---

## Sprint 3 — Clients & Dispatches (Week 5-6)

### Backend
- [x] Create Client model (src/modules/client/client.model.js)
- [x] client.service.js (CRUD, auto-generate WMS-CLT-XXXX, getLedger, getOutstanding)
- [x] client.controller.js
- [x] client.route.js (GET/POST /clients, GET/PUT /clients/:id, GET /clients/:id/ledger, GET /clients/:id/outstanding)
- [x] Create Dispatch model (src/modules/dispatch/dispatch.model.js)
- [x] dispatch.service.js:
  - [x] createDispatch (validate stock, deduct warehouseStock, increment client.currentOutstanding)
  - [x] getDispatch, getDispatches (with role-scoping)
  - [x] generateDispatchNumber (WMS-DSP-XXXX via Counter)
  - [x] updateDispatchStatus (Pending → Partial → Paid → Overdue)
- [x] dispatch.controller.js
- [x] dispatch.route.js (GET/POST /dispatches, GET/PUT /dispatches/:id, GET /dispatches/:id/receipt)
- [x] PDF template: src/templates/dispatch.template.js (HTML for Puppeteer)
- [x] src/utils/pdfHelper.js (generateDispatchPDF function)
- [x] node-cron job for overdue status updates (daily at midnight)

### Frontend
- [x] Create hooks/useClients.ts (useGetClients, useGetClient, useCreateClient, useUpdateClient)
- [x] Create hooks/useDispatches.ts (useGetDispatches, useGetDispatch, useCreateDispatch)
- [x] app/clients/page.tsx — Client Directory (search, credit score badges)
- [x] app/clients/[id]/page.tsx — Client Profile (info, financial summary, credit gauge, ledger)
- [x] app/warehouse/dispatches/page.tsx — Dispatch Listing (status filter tabs)
- [x] app/warehouse/dispatches/new/page.tsx — New Dispatch (multi-item form)
- [x] app/warehouse/dispatches/[id]/page.tsx — Dispatch Detail + PDF button
- [x] components/dispatch/DispatchItemRow.tsx (add/remove product rows)
- [x] components/dispatch/DispatchReceiptModal.tsx (PDF preview + print)
- [x] components/clients/CreditScoreGauge.tsx

---

## Sprint 4 — Payments, Credit & Expenses (Week 7-8)

### Backend
- [x] Create Payment model (src/modules/payment/payment.model.js)
- [x] payment.service.js:
  - [x] createPayment (decrement client.currentOutstanding, update dispatch.amountPaid + status)
  - [x] generatePaymentNumber (WMS-PAY-XXXX via Counter)
  - [x] getPayments, getPayment
- [x] payment.controller.js
- [x] payment.route.js (GET/POST /payments, GET /payments/:id, GET /payments/receipt/:id)
- [x] PDF template: src/templates/payment.template.js
- [x] Create CreditRecord model (src/modules/credit/creditRecord.model.js)
- [x] credit.service.js (CRUD, WMS-CRD-XXXX, computeEligibilityScore)
  - [x] Implement 4-component scoring: paymentHistory(40) + outstandingRatio(30) + tenure(15) + overdueCount(15)
- [x] credit.controller.js
- [x] credit.route.js (GET/POST /credit, GET/PUT /credit/:id, GET /credit/eligibility/:entityId)
- [x] Create Expense model (src/modules/expense/expense.model.js)
- [x] expense.service.js (CRUD, WMS-EXP-XXXX, approve, reject, markPaid)
- [x] expense.controller.js
- [x] expense.route.js (GET/POST /expenses, approve/reject/mark-paid endpoints)

### Frontend
- [x] Create hooks/usePayments.ts
- [x] Create hooks/useCredit.ts (useGetCreditRecords, useComputeEligibility)
- [x] Create hooks/useExpenses.ts (useGetExpenses, useApproveExpense, useSubmitExpense)
- [x] app/shop/payments/page.tsx — Payment History
- [x] app/shop/payments/new/page.tsx — Record Payment form
- [x] components/payment/PaymentReceiptModal.tsx
- [x] app/accounts/credit/page.tsx — Credit Records listing
- [x] app/accounts/credit/[id]/page.tsx — Credit Detail + Eligibility panel
- [x] components/credit/EligibilityScoreDisplay.tsx (band visualization)
- [x] app/accounts/expenses/page.tsx — Expense listing + approval queue
- [x] components/expense/ExpenseRequestForm.tsx

---

## Sprint 5 — Reports & Dashboard (Week 9-10)

### Backend
- [x] Create Report module (src/modules/report/report.controller.js + service)
- [x] Implement MongoDB aggregation pipelines:
  - [x] dailySales (dispatches + payments + expenses for a date)
  - [x] weeklySales (7-day grouping)
  - [x] monthlySales (30-day grouping with category breakdown)
  - [x] inventoryReport (current stock levels + values)
  - [x] outstandingReport (clients with outstanding > 0, aged by days)
  - [x] expenseSummary (grouped by category + requester)
  - [x] clientPerformance (ranked by purchase volume + payment on-time %)
  - [x] dashboardMetrics (KPI aggregation for home dashboard)
- [x] report.route.js (all GET /reports/* endpoints)
- [x] PDF report generation (Puppeteer templates for daily/weekly/monthly)

### Frontend
- [x] Create hooks/useReports.ts (useGetDailyReport, useGetMonthlyReport, etc.)
- [x] Create hooks/useDashboard.ts (useGetDashboardMetrics)
- [x] app/dashboard/page.tsx — Global Dashboard
  - [x] KPI cards (outstanding, dispatches, payments, expenses, low-stock, revenue)
  - [x] SVG Line Chart (revenue trend 30 days)
  - [x] SVG Bar Chart (dispatch vs payment daily)
  - [x] SVG Donut Chart (expense breakdown)
  - [x] Recent dispatches/payments lists
  - [x] Overdue dispatches list
- [x] app/accounts/reports/daily/page.tsx — Daily Report
- [x] app/accounts/reports/weekly/page.tsx — Weekly Report
- [x] app/accounts/reports/monthly/page.tsx — Monthly Report
- [x] components/reports/ReportDateFilter.tsx (Today/This Week/This Month/Custom)
- [x] components/reports/ExportButtons.tsx (CSV + PDF export)
- [x] components/charts/SVGLineChart.tsx
- [x] components/charts/SVGBarChart.tsx
- [x] components/charts/SVGDonutChart.tsx

---

## Sprint 6 — i18n, Admin & Polish (Week 11-12)

### i18n
- [x] Audit all UI strings — ensure every string uses t('namespace.key')
- [x] Complete locales/en.json with all keys discovered during Sprints 1-5
- [x] Complete locales/hi.json with all Hindi translations
- [x] Test language switch in TopNav — verify all pages re-render correctly
- [x] Verify Hindi characters render correctly in PDF receipts

### Admin Module
- [x] app/admin/users/page.tsx — User Management (list, create, edit, deactivate)
- [x] app/admin/roles/page.tsx — Roles System (binary toggle matrix, custom role creation)
- [x] app/admin/audit-log/page.tsx — System Audit Log
- [x] app/admin/settings/page.tsx — System Settings (business name, credit period defaults, low-stock threshold)

### Print CSS
- [x] Add @media print CSS to dispatch detail page
- [x] Add @media print CSS to payment detail page
- [x] Test window.print() output for both receipt types

### Testing + QA
- [x] Test all P0 flows end-to-end:
  - [x] Login as each role → verify correct workspace loads
  - [x] Add product → verify stock created
  - [x] Create dispatch → verify stock decremented, client outstanding incremented
  - [x] Record payment → verify client outstanding decremented, dispatch status updated
  - [x] Submit expense → approve → mark paid
  - [x] Check credit eligibility for client with overdue dispatches (should be Blocked)
- [x] Test RoleGuard blocks (unauthorized URL access)
- [x] Test PDF generation (dispatch + payment receipts render correctly)
- [x] Test Hindi rendering in UI and PDFs

### Seed Script
- [x] Create src/scripts/seed.js:
  - [x] 1 System Admin user
  - [x] 5 sample products (1-piece, 2-piece, 3-piece varieties)
  - [x] 3 sample clients with varying credit scores
  - [x] Sample dispatches in all statuses (Pending, Partial, Paid, Overdue)
  - [x] Sample payments
  - [x] Sample expenses in all statuses

### Graphify
- [x] Run graphify build . to generate knowledge graph
- [x] Verify graphify-out/GRAPH_REPORT.md reflects all modules
- [x] Add .agents/rules/graphify.md to project

---

## Phase 2 Tasks (Reserved — Do NOT Start)

- [ ] Karigar module (workers/tailors)
- [ ] Master module (cutting master)
- [ ] GR (Goods Return) module
- [ ] Fabric/raw material inventory
- [ ] Employee management module
- [ ] Karigar payment tracking (per-dress + weekly stipend)
- [ ] Production/karkhana tracking

---

## Task Statistics

| Status | Count |
|--------|-------|
| Completed [x] | 77 |
| In Progress [/] | 0 |
| Not Started [ ] | 0 (Phase 1) / 7 (Phase 2 Reserved) |
| Blocked [-] | 0 |
| Deferred [~] | 0 |

---

*Maintained By: AI Agents + Lead Developer*
*Last Modified: 2026-09-23*
