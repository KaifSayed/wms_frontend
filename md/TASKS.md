# TASKS.md — Sprint Task Tracker
# WMS: Women's Clothing Warehouse Management System

**Document Type:** Living task list — updated by AI agents and developers
**Status Legend:** [ ] Not started | [/] In Progress | [x] Complete | [-] Blocked | [~] Deferred
**Last Updated:** 2026-09-20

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
| Sprint 1 | Foundation | Week 1-2 | ⬜ Not Started |
| Sprint 2 | Warehouse Module | Week 3-4 | ⬜ Not Started |
| Sprint 3 | Clients + Dispatches | Week 5-6 | ⬜ Not Started |
| Sprint 4 | Payments + Credit + Expenses | Week 7-8 | ⬜ Not Started |
| Sprint 5 | Reports + Dashboard | Week 9-10 | ⬜ Not Started |
| Sprint 6 | i18n + Admin + Polish | Week 11-12 | ⬜ Not Started |

---

## Sprint 1 — Foundation (Week 1-2)

### Backend (wms_backend)
- [ ] Init Node.js ESM project, install dependencies (express, mongoose, dotenv, bcryptjs, jsonwebtoken, joi, helmet, cors, express-mongo-sanitize, morgan, puppeteer, nodemailer, node-cron)
- [ ] Configure .env and config/db.js (MongoDB connection)
- [ ] Create Counter model (src/modules/counter/counter.model.js)
- [ ] Create User model (src/modules/user/user.model.js) with roles enum
- [ ] Create auth module:
  - [ ] auth.service.js (login, JWT sign, bcrypt compare)
  - [ ] auth.controller.js (login, logout, changePassword, resetPassword)
  - [ ] auth.route.js (POST /auth/login, /auth/logout, /auth/change-password, /auth/reset-password)
  - [ ] verifyToken middleware (src/utils/verifyToken.js)
  - [ ] requireRole middleware (src/utils/requireRole.js)
  - [ ] auditLog middleware (src/utils/auditLog.js)
- [ ] Create rolePermission module (mirrors BHB pattern):
  - [ ] rolePermission.model.js
  - [ ] rolePermission.service.js (seed 5 Phase 1 roles, getMyPermissions)
  - [ ] rolePermission.controller.js
  - [ ] rolePermission.route.js (GET /roles/my-permissions, CRUD /roles)
- [ ] Seed script (src/scripts/seed.js) with admin user + 5 roles
- [ ] app.js with middleware stack, route mounting, error handler
- [ ] server.js with port listener

### Frontend (wms_frontend)
- [ ] Init Next.js 16 TypeScript project
- [ ] Install dependencies (zustand, @tanstack/react-query, axios, react-hook-form, yup, lucide-react, motion, xlsx, @react-pdf/renderer)
- [ ] Tailwind CSS v4 setup
- [ ] Create lib/axiosInstance.ts (base URL, interceptors for auth token + 401 redirect)
- [ ] Create store/useAuthStore.ts (user, token, login, logout, Zustand persist)
- [ ] Create store/usePermissionStore.ts (permissions, hasAccess function)
- [ ] Create store/useLanguageStore.ts (language: 'en'|'hi', setLanguage)
- [ ] Create hooks/useTranslation.ts
- [ ] Create locales/en.json (all keys — see PLAN.md Section 9)
- [ ] Create locales/hi.json (all Hindi translations)
- [ ] Create app/(auth)/login/page.tsx (login form)
- [ ] Create components/guards/RoleGuard.tsx
- [ ] Create components/shared/TopNav.tsx (language toggle, user menu)
- [ ] Create layout.tsx files for each role workspace (admin, warehouse, shop, accounts)
- [ ] Create AdminSidebar, WarehouseSidebar, ShopSidebar, AccountsSidebar components
- [ ] app/providers.tsx (QueryClientProvider, Toaster)
- [ ] Configure TanStack Query (QueryClient, defaultOptions)

---

## Sprint 2 — Warehouse Module (Week 3-4)

### Backend
- [ ] Create Product model (src/modules/product/product.model.js)
  - Fields: productCode, name, nameHi, description, category, pieceType, piecesPerSet, pieceBreakdown, wholesalePrice, retailPrice, color, size, season, batchNumber, images, isActive
- [ ] product.service.js (CRUD, auto-generate WMS-PROD-XXXX)
- [ ] product.controller.js
- [ ] product.route.js (GET/POST /products, GET/PUT/DELETE /products/:id)
- [ ] Create WarehouseStock model (src/modules/warehouse/warehouseStock.model.js)
  - Fields: product (ref), totalSetsReceived, totalSetsDispatched, totalSetsReturned, currentStock, reservedStock
- [ ] warehouseStock.service.js (receiveGoods, updateStock, getStockSummary)
- [ ] warehouseStock.controller.js
- [ ] warehouse.route.js (GET /warehouse/stock, POST /warehouse/stock/receive, GET /warehouse/stock/:productId)

### Frontend
- [ ] Create hooks/useProducts.ts (useGetProducts, useGetProduct, useCreateProduct, useUpdateProduct)
- [ ] Create hooks/useWarehouseStock.ts (useGetStock, useReceiveGoods)
- [ ] app/warehouse/products/page.tsx — Product Catalogue (searchable, filterable grid)
- [ ] app/warehouse/products/new/page.tsx — Add/Edit Product form
- [ ] app/warehouse/products/[id]/page.tsx — Product Detail + stock history
- [ ] app/warehouse/stock/page.tsx — Stock Overview + low-stock alerts
- [ ] components/warehouse/ReceiveGoodsModal.tsx
- [ ] components/warehouse/ProductCard.tsx
- [ ] components/warehouse/StockBadge.tsx (in-stock, low-stock, out-of-stock)
- [ ] app/warehouse/dashboard/page.tsx — Warehouse dashboard

---

## Sprint 3 — Clients & Dispatches (Week 5-6)

### Backend
- [ ] Create Client model (src/modules/client/client.model.js)
- [ ] client.service.js (CRUD, auto-generate WMS-CLT-XXXX, getLedger, getOutstanding)
- [ ] client.controller.js
- [ ] client.route.js (GET/POST /clients, GET/PUT /clients/:id, GET /clients/:id/ledger, GET /clients/:id/outstanding)
- [ ] Create Dispatch model (src/modules/dispatch/dispatch.model.js)
- [ ] dispatch.service.js:
  - [ ] createDispatch (validate stock, deduct warehouseStock, increment client.currentOutstanding)
  - [ ] getDispatch, getDispatches (with role-scoping)
  - [ ] generateDispatchNumber (WMS-DSP-XXXX via Counter)
  - [ ] updateDispatchStatus (Pending → Partial → Paid → Overdue)
- [ ] dispatch.controller.js
- [ ] dispatch.route.js (GET/POST /dispatches, GET/PUT /dispatches/:id, GET /dispatches/:id/receipt)
- [ ] PDF template: src/templates/dispatch.template.js (HTML for Puppeteer)
- [ ] src/utils/pdfHelper.js (generateDispatchPDF function)
- [ ] node-cron job for overdue status updates (daily at midnight)

### Frontend
- [ ] Create hooks/useClients.ts (useGetClients, useGetClient, useCreateClient, useUpdateClient)
- [ ] Create hooks/useDispatches.ts (useGetDispatches, useGetDispatch, useCreateDispatch)
- [ ] app/clients/page.tsx — Client Directory (search, credit score badges)
- [ ] app/clients/[id]/page.tsx — Client Profile (info, financial summary, credit gauge, ledger)
- [ ] app/warehouse/dispatches/page.tsx — Dispatch Listing (status filter tabs)
- [ ] app/warehouse/dispatches/new/page.tsx — New Dispatch (multi-item form)
- [ ] app/warehouse/dispatches/[id]/page.tsx — Dispatch Detail + PDF button
- [ ] components/dispatch/DispatchItemRow.tsx (add/remove product rows)
- [ ] components/dispatch/DispatchReceiptModal.tsx (PDF preview + print)
- [ ] components/clients/CreditScoreGauge.tsx

---

## Sprint 4 — Payments, Credit & Expenses (Week 7-8)

### Backend
- [ ] Create Payment model (src/modules/payment/payment.model.js)
- [ ] payment.service.js:
  - [ ] createPayment (decrement client.currentOutstanding, update dispatch.amountPaid + status)
  - [ ] generatePaymentNumber (WMS-PAY-XXXX via Counter)
  - [ ] getPayments, getPayment
- [ ] payment.controller.js
- [ ] payment.route.js (GET/POST /payments, GET /payments/:id, GET /payments/receipt/:id)
- [ ] PDF template: src/templates/payment.template.js
- [ ] Create CreditRecord model (src/modules/credit/creditRecord.model.js)
- [ ] credit.service.js (CRUD, WMS-CRD-XXXX, computeEligibilityScore)
  - [ ] Implement 4-component scoring: paymentHistory(40) + outstandingRatio(30) + tenure(15) + overdueCount(15)
- [ ] credit.controller.js
- [ ] credit.route.js (GET/POST /credit, GET/PUT /credit/:id, GET /credit/eligibility/:entityId)
- [ ] Create Expense model (src/modules/expense/expense.model.js)
- [ ] expense.service.js (CRUD, WMS-EXP-XXXX, approve, reject, markPaid)
- [ ] expense.controller.js
- [ ] expense.route.js (GET/POST /expenses, approve/reject/mark-paid endpoints)

### Frontend
- [ ] Create hooks/usePayments.ts
- [ ] Create hooks/useCredit.ts (useGetCreditRecords, useComputeEligibility)
- [ ] Create hooks/useExpenses.ts (useGetExpenses, useApproveExpense, useSubmitExpense)
- [ ] app/shop/payments/page.tsx — Payment History
- [ ] app/shop/payments/new/page.tsx — Record Payment form
- [ ] components/payment/PaymentReceiptModal.tsx
- [ ] app/accounts/credit/page.tsx — Credit Records listing
- [ ] app/accounts/credit/[id]/page.tsx — Credit Detail + Eligibility panel
- [ ] components/credit/EligibilityScoreDisplay.tsx (band visualization)
- [ ] app/accounts/expenses/page.tsx — Expense listing + approval queue
- [ ] components/expense/ExpenseRequestForm.tsx

---

## Sprint 5 — Reports & Dashboard (Week 9-10)

### Backend
- [ ] Create Report module (src/modules/report/report.controller.js + service)
- [ ] Implement MongoDB aggregation pipelines:
  - [ ] dailySales (dispatches + payments + expenses for a date)
  - [ ] weeklySales (7-day grouping)
  - [ ] monthlySales (30-day grouping with category breakdown)
  - [ ] inventoryReport (current stock levels + values)
  - [ ] outstandingReport (clients with outstanding > 0, aged by days)
  - [ ] expenseSummary (grouped by category + requester)
  - [ ] clientPerformance (ranked by purchase volume + payment on-time %)
  - [ ] dashboardMetrics (KPI aggregation for home dashboard)
- [ ] report.route.js (all GET /reports/* endpoints)
- [ ] PDF report generation (Puppeteer templates for daily/weekly/monthly)

### Frontend
- [ ] Create hooks/useReports.ts (useGetDailyReport, useGetMonthlyReport, etc.)
- [ ] Create hooks/useDashboard.ts (useGetDashboardMetrics)
- [ ] app/dashboard/page.tsx — Global Dashboard
  - [ ] KPI cards (outstanding, dispatches, payments, expenses, low-stock, revenue)
  - [ ] SVG Line Chart (revenue trend 30 days)
  - [ ] SVG Bar Chart (dispatch vs payment daily)
  - [ ] SVG Donut Chart (expense breakdown)
  - [ ] Recent dispatches/payments lists
  - [ ] Overdue dispatches list
- [ ] app/accounts/reports/daily/page.tsx — Daily Report
- [ ] app/accounts/reports/weekly/page.tsx — Weekly Report
- [ ] app/accounts/reports/monthly/page.tsx — Monthly Report
- [ ] components/reports/ReportDateFilter.tsx (Today/This Week/This Month/Custom)
- [ ] components/reports/ExportButtons.tsx (CSV + PDF export)
- [ ] components/charts/SVGLineChart.tsx
- [ ] components/charts/SVGBarChart.tsx
- [ ] components/charts/SVGDonutChart.tsx

---

## Sprint 6 — i18n, Admin & Polish (Week 11-12)

### i18n
- [ ] Audit all UI strings — ensure every string uses t('namespace.key')
- [ ] Complete locales/en.json with all keys discovered during Sprints 1-5
- [ ] Complete locales/hi.json with all Hindi translations
- [ ] Test language switch in TopNav — verify all pages re-render correctly
- [ ] Verify Hindi characters render correctly in PDF receipts

### Admin Module
- [ ] app/admin/users/page.tsx — User Management (list, create, edit, deactivate)
- [ ] app/admin/roles/page.tsx — Roles System (binary toggle matrix, custom role creation)
- [ ] app/admin/audit-log/page.tsx — System Audit Log
- [ ] app/admin/settings/page.tsx — System Settings (business name, credit period defaults, low-stock threshold)

### Print CSS
- [ ] Add @media print CSS to dispatch detail page
- [ ] Add @media print CSS to payment detail page
- [ ] Test window.print() output for both receipt types

### Testing + QA
- [ ] Test all P0 flows end-to-end:
  - [ ] Login as each role → verify correct workspace loads
  - [ ] Add product → verify stock created
  - [ ] Create dispatch → verify stock decremented, client outstanding incremented
  - [ ] Record payment → verify client outstanding decremented, dispatch status updated
  - [ ] Submit expense → approve → mark paid
  - [ ] Check credit eligibility for client with overdue dispatches (should be Blocked)
- [ ] Test RoleGuard blocks (unauthorized URL access)
- [ ] Test PDF generation (dispatch + payment receipts render correctly)
- [ ] Test Hindi rendering in UI and PDFs

### Seed Script
- [ ] Create src/scripts/seed.js:
  - 1 System Admin user
  - 5 sample products (1-piece, 2-piece, 3-piece varieties)
  - 3 sample clients with varying credit scores
  - Sample dispatches in all statuses (Pending, Partial, Paid, Overdue)
  - Sample payments
  - Sample expenses in all statuses

### Graphify
- [ ] Run graphify build . to generate knowledge graph
- [ ] Verify graphify-out/GRAPH_REPORT.md reflects all modules
- [ ] Add .agents/rules/graphify.md to project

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
| Completed [x] | 0 |
| In Progress [/] | 0 |
| Not Started [ ] | 77 |
| Blocked [-] | 0 |
| Deferred [~] | 0 |

*Update this table after each sprint.*

---

*Maintained By: AI Agents + Lead Developer*
*Last Modified: 2026-09-20*
