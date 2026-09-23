# Women's Clothing Warehouse Management System (WMS) — Phase 1 Technical & Functional Question Bank (`QUESTIONS.md`)

**Project:** Women's Clothing Warehouse & Sales Management Platform  
**Developed By:** Nexcore Alliance  
**Document Status:** 🟡 Awaiting Stakeholder Clarification  
**Target Date:** 2026-09-20  
**Related Docs:** [PLAN.md](file:///c:/Users/Sayed%20Kaif/projects/React%20Native/BHB/warehouse-md-files/PLAN.md) · [TASKS.md](file:///c:/Users/Sayed%20Kaif/projects/React%20Native/BHB/warehouse-md-files/TASKS.md) · [AGENT.md](file:///c:/Users/Sayed%20Kaif/projects/React%20Native/BHB/warehouse-md-files/AGENT.md) · [HISTORY.md](file:///c:/Users/Sayed%20Kaif/projects/React%20Native/BHB/warehouse-md-files/HISTORY.md)

---

### 1. Module-to-Role Access Matrix

_Developer Question: Which user roles can view and operate which Phase 1 modules? Please confirm or adjust the default access matrix below (`Full`, `Read`, or `No Access`):_

| Module Identifier | Proposed Route | System Admin | Warehouse Manager | Shop Manager | Accountant | Viewer |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `products-catalogue` | `/:role/products` | [x] Full | [x] Full | [x] Read | [x] Read | [x] Read |
| `warehouse-stock` | `/:role/stock` | [x] Full | [x] Full | [ ] No Access | [x] Read | [x] Read |
| `dispatches-entry` | `/:role/dispatches/new` | [x] Full | [x] Full | [ ] No Access | [ ] No Access | [ ] No Access |
| `dispatches-history` | `/:role/dispatches` | [x] Full | [x] Full | [x] Read (Own) | [x] Read | [x] Read |
| `payments-recording` | `/:role/payments/new` | [x] Full | [ ] No Access | [x] Full | [x] Full | [ ] No Access |
| `payments-history` | `/:role/payments` | [x] Full | [x] Read | [x] Read (Own) | [x] Full | [x] Read |
| `client-directory` | `/:role/clients` | [x] Full | [x] Read | [x] Read | [x] Full | [x] Read |
| `credit-eligibility` | `/:role/credit` | [x] Full | [ ] No Access | [ ] No Access | [x] Full | [x] Read |
| `expense-requests` | `/:role/expenses/new` | [x] Full | [x] Create | [x] Create | [x] Full | [ ] No Access |
| `expense-approval` | `/:role/expenses` | [x] Full | [ ] No Access | [ ] No Access | [x] Full | [x] Read |
| `financial-reports` | `/:role/reports` | [x] Full | [ ] No Access | [ ] No Access | [x] Full | [x] Read |
| `executive-dashboard`| `/dashboard` | [x] Full | [x] Operational| [x] Shop Focus| [x] Financial | [x] Read |
| `user-management` | `/admin/users` | [x] Full | [ ] No Access | [ ] No Access | [ ] No Access | [ ] No Access |

- [ ] Check here to approve this default matrix as proposed.

---

### 2. Dress Bundle & Inventory Logic

1. **Bundle Counting & Variant Structure:**
   - Dresses are catalogued as bundles/sets (1-piece, 2-piece, 3-piece).
   - Are different sizes (e.g., M, L, XL, Free Size) or colors of the **same design** tracked as separate stock lines or under a single product entry with variant attributes?
     - [ ] **Option A (Separate SKU):** Each size/color combination is an independent product record with its own stock count.
     - [ ] **Option B (Master + Variants):** One Product Master with sub-rows for variants (Size/Color) and individual stock counters.
     - [ ] **Option C (Design Bundle Level):** Free Size / standard sizing; stock is tracked purely by `designName` + `pieceType` bundle count.

2. **Piece Breakdown Visibility:**
   - When a 3-piece bundle is received (Top + Bottom + Dupatta), does the warehouse ever break a bundle apart into individual pieces for sale, or is it strictly prohibited in Phase 1?
     - [ ] **Strict Bundles Only:** Always sold/dispatched as complete sets.
     - [ ] **Allow Bundle Breakdown:** Supervisor can deconstruct bundles into individual pieces if needed.

---

### 3. Negative Inventory Policy

_Developer Question: What happens if a dispatch order specifies 30 bundles of a dress, but the system records only 22 bundles in the warehouse?_

- [ ] **Strict Hard Block:** Reject dispatch creation with error: `"Insufficient stock in warehouse. Receive stock before dispatching."`
- [ ] **Allow Negative with Warning:** Allow dispatch creation so loading and transport are not stalled, but flag a critical negative inventory alert for the Warehouse Manager.

---

### 4. Shop Dispatch & Consignment Settlement

1. **Wholesale Model vs. Consignment:**
   - When dresses are dispatched to a shop:
     - [ ] **Immediate Sale on Credit:** The client's ledger is immediately debited with the full invoice value (`currentOutstanding += totalAmount`). Payments reduce this balance.
     - [ ] **Consignment Stock:** Stock remains warehouse property at the shop location until the shop confirms sold pieces.

2. **Wholesale Pricing Flexibility:**
   - Can the dispatch creator override the default wholesale price per set for a specific shop during dispatch entry?
     - [ ] **Yes:** Custom negotiated rates allowed per dispatch.
     - [ ] **No:** Price strictly pulled from Product Master wholesale price.

3. **Dispatch Cancellation & Adjustments:**
   - If a dispatch was created by mistake or goods were returned on the same day before delivery:
     - Can a dispatch in `Pending` status be cancelled with automatic stock restoration?
     - [ ] **Yes**, with supervisor role permission and audit reason logged.

---

### 5. Credit Scoring & Eligibility Rules

In `PLAN.md`, we proposed a 4-component eligibility score (0–100 points):
- **Payment History (40 pts):** On-time payment percentage over last 6 months.
- **Outstanding Ratio (30 pts):** `currentOutstanding / creditLimit` (lower is better).
- **Tenure & Volume (15 pts):** Months as an active customer + total purchase volume.
- **Overdue Penalty (-15 pts):** Deducted if any pending dispatch exceeds the credit period (e.g. > 30 days).

**Questions:**
1. Is this 4-tier algorithm acceptable, or should credit eligibility simply be a binary rule (`currentOutstanding + newOrder <= creditLimit`)?
   - [ ] **Use 4-tier Score + Rating Bands** (`Excellent`, `Good`, `Average`, `Poor`, `Blocked`).
   - [ ] **Simple Binary Check** (Strict limit check without scoring formula).

2. If a client is rated `Blocked` or exceeds their credit limit, can an Admin override and allow the dispatch anyway?
   - [ ] **Yes, with Admin OTP / PIN or Approval toggle**.
   - [ ] **No, hard block**.

---

### 6. Expense & Petty Cash Management

1. **Expense Categories:**
   - Current categories: `Transport`, `Tea & Refreshments`, `Misc Work`, `Utilities`, `Repairs`, `Other`.
   - Are there any specific categories needed for garment production/karkhana workers (e.g. `Thread/Needles`, `Emergency Karigar Advance`)?
     - [ ] Current categories are sufficient.
     - [ ] Add garment-specific operational categories: `____________________`

2. **Approval Thresholds:**
   - Should petty expenses below a certain amount (e.g. < ₹500 for tea/rickshaw) be auto-approved, or must every expense have an Accountant/Admin approval?
     - [ ] **All expenses require approval.**
     - [ ] **Auto-approve under ₹_______; require approval above.**

3. **Receipt Photos:**
   - Is uploading a photo of the paper receipt/bill mandatory or optional?
     - [ ] **Optional** (can submit text description and amount).
     - [ ] **Mandatory** for amounts above ₹_______.

---

### 7. PDF Receipts & Client Invoicing

1. **Receipt Design & Languages:**
   - Should dispatch receipts and payment vouchers support bilingual output (English + Hindi), or English-only with Hindi UI labels?
     - [ ] **Bilingual Receipts (English + Hindi labels)**.
     - [ ] **English Only Receipts**.

2. **Thermal Receipt Support:**
   - Do shops/warehouse use standard A4 laser printers, or small 80mm / 58mm thermal POS printers?
     - [ ] **Standard A4 size PDF**.
     - [ ] **80mm Thermal Receipt format**.
     - [ ] **Both formats supported**.

---

### 8. Currency & Financial Settings

- **Currency:** Indian Rupee (`₹` / `INR`) default.
- **Tax / GST:**
  - Are Phase 1 wholesale dispatches and receipts inclusive of GST (e.g. 5% / 12% on apparel), or purely net cash/credit bookkeeping without tax lines?
    - [ ] **Net bookkeeping (No tax lines in Phase 1)**.
    - [ ] **Include GST fields (CGST + SGST or IGST)**.

---

## Instructions for Stakeholder Review

Please review each section above and select or specify your preferred operational policies. Development of database schemas and API controllers in Sprint 1 & 2 will align with the confirmed options.
