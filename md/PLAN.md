# Warehouse Management System (WMS) — Phase 1 Master Implementation Plan

**Project:** Women's Clothing Warehouse & Sales Management Platform
**Developed By:** Nexcore Alliance
**Document Status:** 🟡 Initial Planning — Awaiting Development Kick-Off
**Date Created:** 2026-09-20
**Architecture Reference:** Mirrors BHB (`bhb_backend` + `bhb_frontend`) conventions
**Phase 1 Scope:** Warehouse · Shops · Credit · Expenses · Clients · Reports · Dashboard

---

## 0. Business Context & Workflow Summary

The client operates **karkhanas** (garment factories) where workers (karigar) manufacture dresses.
Dresses are stored in a **central warehouse** and distributed to third-party shops on a
**credit/wholesale basis** — shops sell the dresses and pay after selling, or sometimes in advance.

### Core Business Model
- **Warehouse → Shops**: Dresses dispatched in bundles on credit/consignment.
- **Payment Tracking**: Shops pay partially or fully; unpaid balances tracked per client.
- **Expenses**: Daily petty cash requests by workers/shop staff (transport, tea, misc.).
- **Credit Eligibility**: System evaluates financial track record before approving credit.
- **Retail Side**: Leftover stock occasionally sold from warehouse (B2C), but primary model is B2B.

### Dress Inventory Logic
- Sets/bundles: 1-piece, 2-piece (top + bottom), 3-piece (top + bottom + dupatta).
- Each bundle has a **wholesale price per set** and a **piece count**.
- Stock tracked by bundle count, not individual pieces.
- Each dress style is uniquely named and catalogued.

---

## 1. Executive Summary

### Phase 1 Core Modules (IN SCOPE)

| # | Module | Priority | Description |
|---|--------|----------|-------------|
| 1 | **Warehouse** | P0 | Catalogue, bundle inventory, stock management |
| 2 | **Shops** | P0 | Dispatches, payment recording, outstanding tracking |
| 3 | **Credit** | P0 | Credit eligibility scoring, borrowing records |
| 4 | **Expenses** | P1 | Petty cash requests, daily operational costs |
| 5 | **Clients** | P1 | Shop owner profiles, financial history |
| 6 | **Reports** | P1 | Daily/weekly/monthly reports |
| 7 | **Dashboard** | P1 | Financial overview, pending payments, metrics |

### Phase 2 Modules (Architecture kept open — NOT in scope)

| # | Module | Notes |
|---|--------|-------|
| 8 | **Master** | Cloth cutting master management |
| 9 | **Karigar** | Worker/tailor productivity and payment tracking |
| 10 | **GR (Goods Return)** | Returns from shops back to warehouse |
| 11 | **Fabric** | Raw cloth/fabric inventory management |
| 12 | **Employee Mgmt** | Shop sellers, factory workers, HR records |

---

## 2. Technology Stack

### 2.1 Frontend (wms_frontend)

| Concern | Technology | Version | Notes |
|---------|-----------|---------|-------|
| Framework | Next.js | 16.x | App Router, TypeScript |
| Language | TypeScript | 5.x | Strict mode |
| UI Library | React | 19.x | |
| Styling | Tailwind CSS v4 | 4.x | Dark-mode first palette |
| State Management | Zustand | 5.x | Auth, UI, language stores |
| Server State | TanStack Query | 5.x | Caching, mutations, optimistic updates |
| HTTP Client | Axios | 1.x | Interceptors for auth + error handling |
| Forms | React Hook Form + Yup | 7.x / 1.x | Validation schemas |
| Icons | Lucide React | Latest | Consistent icon set |
| Animations | Motion (Framer) | 13.x | Micro-animations, page transitions |
| PDF Client | @react-pdf/renderer | Latest | Client-side PDF receipts + reports |
| Excel Export | xlsx | 0.18.x | CSV/XLSX report exports |
| i18n | Custom JSON-based | — | locales/en.json + locales/hi.json |
| Auth | JWT + Firebase optional | — | JWT for API; Firebase for Google OAuth |

### 2.2 Backend (wms_backend)

| Concern | Technology | Version | Notes |
|---------|-----------|---------|-------|
| Runtime | Node.js | 20+ | ESM modules ("type": "module") |
| Framework | Express.js | 5.x | |
| Database | MongoDB + Mongoose | 9.x | |
| Auth | JWT + bcryptjs | — | Role-based access |
| PDF | Puppeteer | 25.x | Server-side PDF generation |
| Email | Nodemailer / Resend | — | Notification emails |
| Security | Helmet, cors, mongo-sanitize | — | |
| Validation | Joi | 18.x | Request schema validation |
| Scheduler | node-cron | 4.x | Scheduled report generation |
| Logging | Morgan | — | HTTP request logging |

### 2.3 Project Structure

```
wms/
├── wms_frontend/
│   ├── app/
│   │   ├── (auth)/        # Login
│   │   ├── admin/         # System Admin workspace
│   │   ├── warehouse/     # Warehouse Manager workspace
│   │   ├── shop/          # Shop Manager workspace
│   │   └── accounts/      # Accountant workspace
│   ├── components/        # Shared + role-specific components
│   ├── hooks/             # TanStack Query data hooks
│   ├── store/             # Zustand stores
│   ├── lib/               # Axios instance, utilities
│   ├── locales/           # en.json + hi.json
│   ├── utils/             # Formatters, helpers
│   └── validators/        # Yup schemas
└── wms_backend/
    ├── src/
    │   ├── modules/       # Feature modules (model/service/controller/route)
    │   ├── config/        # DB, env config
    │   ├── utils/         # JWT helpers, error handlers
    │   ├── templates/     # PDF/email HTML templates
    │   └── scripts/       # Seed scripts
    ├── server.js
    └── app.js
```

---

## 3. Database Schema Design (Phase 1)

### 3.1 User Model (users)

```javascript
{
  _id: ObjectId,
  name: String, nameHi: String,
  employeeCode: String,     // WMS-EMP-XXXX
  email: String, phone: String, passwordHash: String,
  role: { enum: ['System Admin','Warehouse Manager','Shop Manager','Accountant','Viewer'] },
  isActive: Boolean,
  createdAt, updatedAt
}
```

### 3.2 Product/Dress Model (products)

```javascript
{
  _id: ObjectId,
  productCode: String,      // WMS-PROD-XXXX
  name: String, nameHi: String, description: String,
  category: String,         // Suit, Saree, Kurti, Lehenga, etc.
  pieceType: { enum: ['1-piece','2-piece','3-piece'], default: '3-piece' },
  piecesPerSet: Number,
  pieceBreakdown: [String], // ['Top','Bottom','Dupatta']
  wholesalePrice: Number,   // Price per set in INR
  retailPrice: Number,
  color: String, size: String,
  season: String,           // Summer, Winter, All-season, Festive
  batchNumber: String, images: [String],
  isActive: Boolean, createdBy: ObjectId,
  createdAt, updatedAt
}
```

### 3.3 Warehouse Stock Model (warehouseStock)

```javascript
{
  product: ObjectId,
  totalSetsReceived: Number,
  totalSetsDispatched: Number,
  totalSetsReturned: Number,  // Phase 2: GR
  currentStock: Number,       // received - dispatched + returned
  reservedStock: Number,
  lastUpdated: Date, updatedBy: ObjectId
}
```

### 3.4 Client Model (clients)

```javascript
{
  clientCode: String,       // WMS-CLT-XXXX
  name: String, nameHi: String, shopName: String,
  phone: String, whatsapp: String, address: String, city: String,
  creditLimit: Number,      // Max credit (INR)
  creditPeriod: Number,     // Days before payment expected
  currentOutstanding: Number, totalPurchased: Number, totalPaid: Number,
  creditScore: { enum: ['Excellent','Good','Average','Poor','Blocked'], default: 'Good' },
  isActive: Boolean, notes: String, createdBy: ObjectId,
  createdAt, updatedAt
}
```

### 3.5 Dispatch Model (dispatches)

```javascript
{
  dispatchNumber: String,   // WMS-DSP-XXXX
  client: ObjectId, dispatchedBy: ObjectId, dispatchDate: Date,
  items: [{ product: ObjectId, quantitySets: Number, pricePerSet: Number, totalAmount: Number }],
  totalAmount: Number,
  paymentType: { enum: ['Credit','Advance','Partial','Cash'] },
  amountPaid: Number, amountOutstanding: Number,
  status: { enum: ['Pending','Partial','Paid','Overdue'], default: 'Pending' },
  notes: String, receiptUrl: String,
  createdAt, updatedAt
}
```

### 3.6 Payment Model (payments)

```javascript
{
  paymentNumber: String,    // WMS-PAY-XXXX
  client: ObjectId, dispatch: ObjectId, amount: Number,
  paymentMethod: { enum: ['Cash','Bank Transfer','UPI','Cheque'] },
  referenceNumber: String, paymentDate: Date,
  receivedBy: ObjectId, notes: String,
  createdAt, updatedAt
}
```

### 3.7 Credit Record Model (creditRecords)

```javascript
{
  creditCode: String,       // WMS-CRD-XXXX
  entity: { enum: ['Client','Worker','Employee'] },
  entityRef: ObjectId, entityName: String,
  creditType: { enum: ['Goods Credit','Cash Advance','Payment Deferral'] },
  amountOrValueApproved: Number, amountOrValueUsed: Number,
  amountRepaid: Number, balance: Number,
  status: { enum: ['Active','Closed','Overdue','Defaulted'] },
  approvedBy: ObjectId, dueDate: Date, notes: String,
  createdAt, updatedAt
}
```

### 3.8 Expense Model (expenses)

```javascript
{
  expenseCode: String,      // WMS-EXP-XXXX
  requestedBy: ObjectId, requestedByName: String,
  category: { enum: ['Transport','Tea & Refreshments','Misc Work','Utilities','Repairs','Other'] },
  description: String, amount: Number, expenseDate: Date,
  status: { enum: ['Pending','Approved','Rejected','Paid'], default: 'Pending' },
  approvedBy: ObjectId, approvedAt: Date,
  paidBy: ObjectId, paidAt: Date,
  receiptImage: String, notes: String,
  createdAt, updatedAt
}
```

### 3.9 Counter Model (counters)

```javascript
// Mirrors BHB counter pattern for auto-incrementing codes
{ _id: String, seq: Number }
// _id values: 'dispatch' | 'payment' | 'credit' | 'expense' | 'product' | 'client' | 'user'
```

---

## 4. User Roles & Access Control

### Phase 1 Roles

| Role | Workspace | Primary Access |
|------|-----------|----------------|
| System Admin | /admin/* | Full access — users, roles, settings, audit |
| Warehouse Manager | /warehouse/* | Products, stock, dispatch management |
| Shop Manager | /shop/* | View dispatches, record payments |
| Accountant | /accounts/* | Payments, credit, expenses approval, reports |
| Viewer | /dashboard | Read-only dashboard |

### Dynamic RBAC (mirrors BHB rolePermission module)

- Backend: `src/modules/rolePermission/rolePermission.model.js`
- API: `GET /api/v1/roles/my-permissions` on login → hydrates `usePermissionStore`
- Frontend: Sidebars + `RoleGuard.tsx` filter by permissions (binary `hasAccess`)
- Admin UI: `/admin/roles` — toggle matrix per module per role
- Custom roles: Admin can create and clone from existing templates

### Phase 2 Roles (Reserved)
Karigar Supervisor | Master | Fabric Manager | HR Manager

---

## 5. API Endpoints

### Auth (/api/v1/auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/login | Email + password login, returns JWT |
| POST | /auth/logout | Invalidate session |
| POST | /auth/change-password | Change own password |
| POST | /auth/reset-password | Admin-initiated reset |

### Users (/api/v1/users)
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /users | Admin |
| GET/PUT/DELETE | /users/:id | Admin |

### Products + Warehouse
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /products | All / Warehouse Mgr + Admin |
| GET/PUT/DELETE | /products/:id | All / Warehouse Mgr + Admin |
| GET | /warehouse/stock | All |
| POST | /warehouse/stock/receive | Warehouse Mgr |

### Clients (/api/v1/clients)
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /clients | All / Admin + Accountant |
| GET/PUT | /clients/:id | All / Admin + Accountant |
| GET | /clients/:id/ledger | Accountant, Admin |
| GET | /clients/:id/outstanding | All |

### Dispatches (/api/v1/dispatches)
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /dispatches | All / Warehouse Mgr + Admin |
| GET/PUT | /dispatches/:id | All / Warehouse Mgr + Admin |
| GET | /dispatches/:id/receipt | All (PDF) |

### Payments (/api/v1/payments)
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /payments | All / Shop Mgr + Accountant + Admin |
| GET | /payments/:id | All |
| GET | /payments/receipt/:id | All (PDF) |

### Credit (/api/v1/credit)
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /credit | Accountant, Admin |
| GET/PUT | /credit/:id | Accountant, Admin |
| GET | /credit/eligibility/:entityId | Accountant, Admin |

### Expenses (/api/v1/expenses)
| Method | Endpoint | Role |
|--------|----------|------|
| GET/POST | /expenses | Admin + Accountant / All |
| PUT | /expenses/:id/approve | Admin, Accountant |
| PUT | /expenses/:id/reject | Admin, Accountant |
| PUT | /expenses/:id/mark-paid | Admin, Accountant |

### Reports (/api/v1/reports)
| Endpoint | Description |
|----------|-------------|
| GET /reports/daily | Daily summary (dispatches, payments, expenses) |
| GET /reports/weekly | Weekly aggregation |
| GET /reports/monthly | Monthly report |
| GET /reports/inventory | Current stock snapshot |
| GET /reports/outstanding | All outstanding balances |
| GET /reports/expense-summary | Expense breakdown by category |
| GET /reports/client-performance | Client payment track record |
| GET /reports/dashboard-metrics | Dashboard KPI aggregation |

---

## 6. Frontend Route Architecture

```
app/
├── (auth)/login/page.tsx
├── admin/
│   ├── dashboard/ users/ roles/ settings/ audit-log/
├── warehouse/
│   ├── dashboard/
│   ├── products/          # listing, new, [id]
│   ├── stock/             # overview + receive goods
│   └── dispatches/        # listing, new, [id]
├── shop/
│   ├── dashboard/ dispatches/
│   └── payments/          # listing, new
├── accounts/
│   ├── dashboard/ credit/ expenses/
│   └── reports/           # daily, weekly, monthly
├── clients/               # listing, [id]
└── dashboard/             # global role-aware dashboard
```

Navigation components:
- `components/admin/AdminSidebar.tsx`
- `components/warehouse/WarehouseSidebar.tsx`
- `components/shop/ShopSidebar.tsx`
- `components/accounts/AccountsSidebar.tsx`
- `components/shared/TopNav.tsx` — Language toggle, user menu

---

## 7. Authentication Architecture

Following BHB JWT dual-layer pattern:

```
User submits login form
  → POST /api/v1/auth/login
  → Backend: verify email/password → sign JWT (24h)
  → return { token, user: { _id, name, role, employeeCode } }
  → Frontend: store in useAuthStore (Zustand persist)
  → Frontend: GET /api/v1/roles/my-permissions → usePermissionStore
  → Frontend: redirect to /:role/dashboard
```

Backend middleware per route:
1. `verifyToken(req)` — validates JWT, attaches `req.user`
2. `requireRole(['Admin'])` — checks role against allowed list
3. `auditLog(req)` — writes to audit collection for sensitive ops

`RoleGuard.tsx`:
- No token → redirect to `/login`
- No permission → redirect to `/:role/dashboard`

---

## 8. PDF Receipt Generation

### Two-Tier Strategy (mirrors BHB Puppeteer approach)

**Server-Side (Puppeteer):**
- WMS-DSP-XXXX: Full A4 dispatch receipt with product table
- WMS-PAY-XXXX: Payment receipt (A5 or thermal)
- Monthly client statements
- Report PDFs

**Client-Side (Print CSS):**
- `@media print` on dispatch + payment detail pages
- `window.print()` with CSS hiding navigation

### Dispatch Receipt Format

```
+-------------------------------------------+
|    WAREHOUSE MANAGEMENT SYSTEM            |
|       [Business Name / Logo]              |
+-------------------------------------------+
| Dispatch: WMS-DSP-0001   Date: DD/MM/YY  |
| Client: [Name]   Shop: [Shop Name]        |
+-------------------------------------------+
| # | Product         | Type  | Sets | Total |
| 1 | Anarkali Floral | 3-pce |  50  |42,500 |
+-------------------------------------------+
| Total Dispatch Value:      Rs. XX,XXX     |
| Amount Paid:               Rs. XX,XXX     |
| Outstanding:               Rs. XX,XXX     |
| Payment Type: Credit / Cash / Advance     |
| Dispatched By: ______  Signature: _______ |
+-------------------------------------------+
```

### Payment Receipt Format

```
+-------------------------------+
|       PAYMENT RECEIPT         |
| No: WMS-PAY-XXXX  DD/MM/YYYY |
| Client: [Name]                |
| Amount: Rs. XX,XXX            |
| Method: UPI / Cash / Cheque   |
| Ref: [UTR/Cheque No]          |
| Against: WMS-DSP-XXXX         |
| Balance: Rs. XX,XXX           |
| Received By: [Name]           |
+-------------------------------+
```

### Backend PDF Implementation

```javascript
// src/utils/pdfHelper.js
import puppeteer from 'puppeteer';
import { renderDispatchReceiptHTML } from '../templates/dispatch.template.js';

export const generateDispatchPDF = async (data) => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(renderDispatchReceiptHTML(data), { waitUntil: 'networkidle0' });
  const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
  await browser.close();
  return pdfBuffer;
};
```

---

## 9. Internationalization — English & Hindi

### Architecture

Custom lightweight i18n — Zustand `useLanguageStore` + `useTranslation` hook.
No external i18n library dependency. Aligns with BHB convention.

```typescript
// store/useLanguageStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export const useLanguageStore = create(
  persist(
    (set) => ({ language: 'en', setLanguage: (language) => set({ language }) }),
    { name: 'wms-language' }
  )
);
```

```typescript
// hooks/useTranslation.ts
import en from '@/locales/en.json';
import hi from '@/locales/hi.json';
const translations = { en, hi };
export const useTranslation = () => {
  const { language } = useLanguageStore();
  const t = (key) => {
    const keys = key.split('.');
    let value = translations[language];
    for (const k of keys) value = value?.[k];
    return value ?? key;
  };
  return { t, language };
};
```

### i18n Key Namespaces

```
common.*    save | cancel | delete | search | approve | reject | status | outstanding | balance
nav.*       dashboard | warehouse | products | dispatches | clients | credit | expenses | payments
auth.*      login | password | welcomeBack | loginSubtitle
warehouse.* addProduct | productCatalogue | pieceType | wholesalePrice | currentStock
            onePiece | twoPiece | threePiece | category | color | season
dispatch.*  newDispatch | dispatchNumber | quantitySets | paymentType | outstanding | status
            credit | advance | partial | cash | pending | paid | overdue
clients.*   clientCode | shopName | creditLimit | creditPeriod | creditScore
            currentOutstanding | totalPurchased | totalPaid | ledger | history
credit.*    creditType | approvedAmount | eligibility | eligible | notEligible
            goodsCredit | cashAdvance | paymentDeferral | active | closed | defaulted
expenses.*  category | requestedBy | transport | tea | miscWork | utilities | repairs
            pending | approved | rejected | paid
payments.*  recordPayment | paymentMethod | referenceNumber | upi | cheque | against
reports.*   daily | weekly | monthly | inventory | outstanding | exportCSV | exportPDF
            totalSales | totalPayments | totalExpenses | netRevenue
dashboard.* totalOutstanding | todayDispatches | todayPayments | pendingExpenses | lowStock | topClients
```

### Hindi Translations (Key Examples)

| English Key | English Value | Hindi Value |
|-------------|---------------|-------------|
| common.save | Save | सहेजें |
| common.outstanding | Outstanding | बकाया |
| common.balance | Balance | शेष |
| nav.warehouse | Warehouse | गोदाम |
| nav.dispatches | Dispatches | प्रेषण |
| nav.clients | Clients | ग्राहक |
| nav.credit | Credit | उधार |
| nav.expenses | Expenses | खर्चे |
| warehouse.title | Warehouse | गोदाम |
| warehouse.threePiece | 3-Piece (Top+Bottom+Dupatta) | 3-पीस (टॉप + बॉटम + दुपट्टा) |
| dispatch.title | Dispatches | प्रेषण |
| dispatch.pending | Pending | लंबित |
| dispatch.overdue | Overdue | अतिदेय |
| clients.title | Clients | ग्राहक |
| clients.ledger | Client Ledger | ग्राहक बहीखाता |
| credit.blocked | Blocked | अवरुद्ध |
| expenses.transport | Transport | परिवहन |
| dashboard.totalOutstanding | Total Outstanding | कुल बकाया |

Language toggle in TopNav: **EN | हिन्दी** button → updates `useLanguageStore` → all strings re-render.

---

## 10. Module Specifications

### Module 1: Warehouse
**Key Screens:** Product Catalogue, Add/Edit Product, Product Detail, Stock Overview, Receive Goods Modal.
**Business Rules:**
- `currentStock = totalSetsReceived - totalSetsDispatched + totalSetsReturned`
- Dispatch blocked if `quantityRequested > currentStock`
- Low-stock alert when `currentStock < 10 sets` (configurable)
- Products archived, not deleted, if dispatch history exists

### Module 2: Shops (Dispatches & Payments)
**Key Screens:** Dispatch Listing, New Dispatch (multi-item), Dispatch Detail + PDF, Record Payment, Payment History.
**Business Rules:**
- Dispatch → client debit: `currentOutstanding += totalAmount`
- Payment → client credit: `currentOutstanding -= amount`
- Status auto-updates: Pending → Partial → Paid
- Overdue via cron: `dispatchDate + creditPeriod < today AND status !== 'Paid'`
- WMS-DSP-XXXX dispatch PDF, WMS-PAY-XXXX payment PDF

### Module 3: Credit — Eligibility Scoring
```
Components (0-100 total):
  Payment History   (40 pts) — % dispatches paid on time
  Outstanding Ratio (30 pts) — inverse of (outstanding / creditLimit)
  Client Tenure     (15 pts) — months as active client
  Overdue Count     (15 pts) — penalty per overdue dispatch

Bands:
  80-100 EXCELLENT — Full credit limit
  60-79  GOOD      — Up to 75% of limit
  40-59  AVERAGE   — Up to 50% of limit
  20-39  POOR      — Up to 25% (Admin approval required)
  0-19   BLOCKED   — Credit denied; outstanding must be cleared first
```

### Module 4: Expenses
Workflow: Submit (any user) → Approve/Reject (Accountant/Admin) → Mark Paid (Admin) → Daily totals feed Dashboard/Reports

### Module 5: Clients
Profile page sections: info, financial summary, credit score gauge, eligibility panel,
dispatch history, payment history, running ledger.

### Module 6: Reports
| Report | Contents |
|--------|----------|
| Daily Summary | Dispatches, payments, expenses, net balance |
| Weekly Report | Aggregated daily summaries with trend |
| Monthly Report | Top clients, top products, expense categories |
| Inventory Report | Stock levels, inventory value, low-stock |
| Outstanding Report | Clients with outstanding > 0, aged |
| Expense Summary | By category and requester |
| Client Performance | By purchase volume + payment reliability |

Export: PDF (Puppeteer server-side) | CSV/XLSX (xlsx client-side)

### Module 7: Dashboard
**KPI Cards:** Total Outstanding | Today Dispatches | Today Payments | Pending Expenses | Low Stock | Net Revenue
**Charts:** SVG Line (revenue trend) | SVG Bar (dispatch vs payment) | SVG Donut (expense breakdown)
**Lists:** Recent dispatches/payments | Overdue dispatches (most critical first) | Top clients by balance

---

## 11. Graphify Setup Commands

```bash
# Install globally
npm install -g graphify-codebase

# Navigate to project root
cd path/to/wms/

# Initialize
graphify init .

# Build knowledge graph (first time)
graphify build .

# Verify
graphify query "what are the main modules of this project"

# Update after code changes (AST-only, no API cost)
graphify update .

# Explore
graphify path "Dispatch" "Client"
graphify path "User" "RolePermission"
graphify explain "credit eligibility scoring"
graphify explain "dispatch receipt generation"

# Output files:
# graphify-out/GRAPH_REPORT.md  — broad architecture overview
# graphify-out/wiki/index.md    — navigable wiki
```

**Add to `.agents/rules/graphify.md`:**
```markdown
## graphify
This project has a graphify knowledge graph at graphify-out/.
- Run graphify query "<question>" for codebase questions
- Use graphify path "<A>" "<B>" for entity relationships
- Use graphify explain "<concept>" for focused concepts
- Run graphify update . after modifying code files
```

---

## 12. Phase 2 Reserved Schemas (Not Implemented in Phase 1)

```javascript
// Karigar (Tailor)
{ karigarCode: 'WMS-KRG-XXXX', name, phone, skill, ratePerDress, weeklyStipend, totalEarned, totalPaid, balance }

// Master (Cutting Master)
{ masterCode: 'WMS-MST-XXXX', name, assignedKarigars: [ObjectId], monthlyRate }

// Goods Return
{ grNumber: 'WMS-GR-XXXX', originalDispatch: ObjectId, client: ObjectId, returnDate,
  items: [{ product, quantitySets, reason }], totalReturnValue, creditNoteIssued, creditNoteAmount }

// Fabric (Raw Material)
{ fabricCode: 'WMS-FAB-XXXX', name, supplier, type, color,
  metersReceived, metersUsed, currentMeters, pricePerMeter }

// Employee
{ employeeCode: 'WMS-EMP-XXXX', name, role, shopAssigned: ObjectId, salary, joinDate, isActive }
```

---

## 13. Development Sprint Plan

### Sprint 1 — Foundation (Week 1-2)
- [ ] Project scaffolding: wms_frontend (Next.js 16 + TypeScript) + wms_backend (Express.js)
- [ ] MongoDB connection, .env setup, Counter model
- [ ] User model + Auth module (login, JWT, middleware)
- [ ] Role Permission model + seed (5 Phase 1 roles)
- [ ] Frontend: Login page, useAuthStore, Axios with interceptors, RoleGuard, TopNav

### Sprint 2 — Warehouse Module (Week 3-4)
- [ ] Backend: Product model, service, controller, routes
- [ ] Backend: warehouseStock model + aggregation logic
- [ ] Frontend: Product Catalogue (search + filter), Add/Edit form, Stock Overview, Receive Goods modal

### Sprint 3 — Clients & Dispatches (Week 5-6)
- [ ] Backend: Client model/service/controller/routes
- [ ] Backend: Dispatch model + service (stock deduction + client balance update)
- [ ] Backend: Dispatch receipt PDF (Puppeteer)
- [ ] Frontend: Client Directory + Profile with ledger, Dispatch Listing + multi-item form + PDF receipt

### Sprint 4 — Payments, Credit & Expenses (Week 7-8)
- [ ] Backend: Payment model + service + receipt PDF
- [ ] Backend: Credit Record model + eligibility scoring service
- [ ] Backend: Expense model + approval workflow
- [ ] Frontend: Record Payment, Credit Records + Eligibility, Expense form + Approval queue

### Sprint 5 — Reports & Dashboard (Week 9-10)
- [ ] Backend: Reports module (MongoDB aggregation pipelines) + PDF exports
- [ ] Frontend: Dashboard KPI cards + SVG charts, Reports with filters + CSV/PDF export

### Sprint 6 — i18n, Admin & Polish (Week 11-12)
- [ ] Complete locales/en.json and locales/hi.json
- [ ] Language toggle in TopNav wired to useLanguageStore
- [ ] Print CSS @media print for receipts
- [ ] Admin: Roles page + User Management page
- [ ] Audit log, end-to-end testing, seed scripts
- [ ] graphify build . + GRAPH_REPORT verification

---

## 14. Naming Conventions (mirrors BHB)

| Item | Format | Example |
|------|--------|---------|
| Dispatch Number | WMS-DSP-XXXX | WMS-DSP-0001 |
| Payment Receipt | WMS-PAY-XXXX | WMS-PAY-0042 |
| Credit Code | WMS-CRD-XXXX | WMS-CRD-0012 |
| Expense Code | WMS-EXP-XXXX | WMS-EXP-0007 |
| Product Code | WMS-PROD-XXXX | WMS-PROD-0050 |
| Client Code | WMS-CLT-XXXX | WMS-CLT-0003 |
| Employee Code | WMS-EMP-XXXX | WMS-EMP-0001 |
| Backend module | camelCase | rolePermission/, warehouseStock/ |
| Frontend component | PascalCase.tsx | DispatchForm.tsx |
| Zustand store | useXxxStore | useAuthStore, useLanguageStore |
| TanStack hook | useGetXxx / useCreateXxx | useGetClients, useCreateDispatch |
| API route | /api/v1/resource | /api/v1/dispatches |

---

## 15. Environment Variables

**wms_backend/.env**
```
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://localhost:27017/wms_db
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:3001
```

**wms_frontend/.env.local**
```
NEXT_PUBLIC_API_URL=http://localhost:5001/api/v1
NEXT_PUBLIC_APP_NAME=WMS - Warehouse Management System
NEXT_PUBLIC_DEFAULT_LANGUAGE=en
```

---

*Document Version: 1.0.0 — 2026-09-20*
*Next Review: After Sprint 1 Completion*
*Maintained By: AI Agents + Lead Developer*
