# HISTORY.md — Frontend Decision Log

# WMS Frontend (wms_frontend)

**Purpose:** Chronological record of decisions, completed work, and lessons for agents and developers.
**Format:** Newest entries at the TOP. Never delete past entries.

---

## Key Decisions (Immutable)

| #   | Decision                                               | Reason                                                                   | Date       |
| --- | ------------------------------------------------------ | ------------------------------------------------------------------------ | ---------- |
| 1   | Next.js 16 App Router + TypeScript                     | Chosen stack for all WMS frontend                                        | 2026-09-20 |
| 2   | Vanilla CSS (globals.css) — no Tailwind                | Full design system control; custom dark theme                            | 2026-09-20 |
| 3   | Zustand for global state (NOT Redux/Context)           | Lightweight; mirrors BHB convention                                      | 2026-09-20 |
| 4   | TanStack Query for server state                        | Caching, invalidation, loading states                                    | 2026-09-20 |
| 5   | Custom JSON i18n (en.json + hi.json) — no library      | Bundle size; BHB convention                                              | 2026-09-20 |
| 6   | All admin pages under `/admin/*` — single workspace    | PLAN.md Section 2.3; no separate role workspaces in Phase 1              | 2026-09-25 |
| 7   | Single `AdminSidebar` component — no per-role sidebars | One admin role in Phase 1; simplicity                                    | 2026-09-25 |
| 8   | `README.md` lives in `wms_frontend/`                   | Developer moved it here; it is the frontend setup guide                  | 2026-09-25 |
| 9   | No `.md` files in the `warehouse/` root                | Developer decision; all docs belong inside wms_backend/ or wms_frontend/ | 2026-09-25 |
| 10  | No "Nexcore Alliance" branding anywhere                | Project is independent; developer removed this affiliation               | 2026-09-25 |

---

## Open Questions

| #   | Question                                               | Status                                   |
| --- | ------------------------------------------------------ | ---------------------------------------- |
| 1   | Business name to display in sidebar logo-sub?          | **Open** — currently shows "WMS System"  |
| 2   | Which font family to use? (current: system sans-serif) | **Open**                                 |
| 3   | Should Hindi be the default language or English?       | **Open** — currently defaults to English |
| 4   | Mobile app planned (React Native)? Or only web?        | **Open**                                 |

---

## Work Log

### 2026-09-25 — Warehouse Bug Fixes, Add Form Fields, Internal Scrollbar & Sorting

**What was done:**

1. **Fixed Edit Button Bug:** Resolved DOM reconciliation and form submission glitch where clicking 'Edit' in view mode closed the modal. Decoupled modal footer from `<form>`, assigned distinct React keys, and bound `onClick` with event stopping to transition smoothly into edit mode with all fields editable.
2. **Color & Description in Add Form:** Made the optional Color and Description inputs visible and active in the "Add Product" form (in addition to View and Edit modes).
3. **Internal Custom Slim Scrollbar:** Restructured `.wh-modal-card` to use `display: flex; flex-direction: column; overflow: hidden;` with pinned header and footer. Only `.wh-modal-body` scrolls with an internal, slim, themed scrollbar (`width: 6px`) with rounded thumb, completely removing the ugly native scrollbar that stuck out of the form card.
4. **Sorting Option for Price & Sets:** Added a dedicated sort dropdown control right of the search bar supporting:
   - Default (Newest)
   - Price: Low → High (₹ ↑)
   - Price: High → Low (₹ ↓)
   - Sets: High → Low (Most Stock)
   - Sets: Low → High (Least Stock)

### 2026-09-25 — Warehouse Form & UI Refinement (8 Key Updates)

**What was done:**

1. Added 'From' (workshop) column to warehouse table with full search support.
2. Removed the 'Note:' section from the form; changed 'C' button text to 'Custom'.
3. Implemented automatic audit tracking: displays created date/time, createdBy email, last edited date/time, and updatedBy email.
4. Clicking 'View' opens the full product form in read-only mode with [Delete], [Edit], and [Close] buttons; clicking [Edit] enables fields and switches the button to [Save].
5. Replaced duplicate static downward arrows in 'From where:' selection with a custom dropdown featuring a single dynamic arrow (up/down).
6. Unified 'Product available in Inventory:' as the sole search bar on the page with a left-side arrow button that opens the product designs dropdown list.
7. Added optional input fields for Color and Description.
8. Enhanced overall UI aesthetics, top section responsiveness, and mobile layouts.

### 2026-09-25 — Warehouse & Shop Pages Rebuilt (Aligned with Warehouse.png & Shop.png)

**What was done:**

- Rebuilt `app/admin/warehouse/page.tsx` strictly following `Warehouse.png`:
  - Removed all hallucinated fields (Hindi product name, Category, Season, pieceBreakdown, etc.).
  - Add Product Form modal now has:
    - Product Name: text with existing designs dropdown/datalist.
    - Type: toggle buttons `[ 1pes ]` `[ 2pes ]` `[ 3pes ]` `[ C ]` (Custom number).
    - Price per set: `Rs: [ ___ ]`.
    - From where: `[ Select Workshop/Karkhana v ]`.
    - Quantity: `[ 20 ] Sets`.
  - Warehouse Table columns: `Id` (`PW46`, `PW94`), `Product`, `Type`, `Price(Rs)`, `Sets`, `Edit` (`View` button).
  - View modal includes `[ Delete ]`, `[ Edit ]`, and `[ Close ]`.
  - Top Available KPI card accurately reflects total available sets in stock.
- Rebuilt `app/admin/shops/page.tsx` strictly following `Shop.png`:
  - Implemented the critical Piece vs Set rule: 1 set can have any number of pieces (1pes, 2pes, 3pes, custom) and still counts as 1 set in inventory.
  - Strict inventory guard: client cannot take more sets than are available in stock.
  - Automatic bill calculation: `sets * pricePerSet` (e.g. `10 * 100 = 1000 Rs`).
  - Added payment method toggle (`Paying with Cash` or `Paying Online`) and payment status toggle (`Fully Paid` or `Pending`).
  - Added top KPI cards: `Available` and `Dispatched` with date filters (`D`, `W`, `M`, `Y`, `C`).
- Verified build: `next build` compiled with 14 routes and 0 errors.

### 2026-09-25 — Forgot Password Flow with OTP & 1-Minute Timer

**What was done:**

- Added `/forgot-password` route (`app/(auth)/forgot-password/page.tsx`) with 4 distinct steps: Email Input → 6-Digit OTP Verification → Set New Password (dual inputs) → Success confirmation.
- Implemented 60-second countdown timer for "Resend OTP" with real-time countdown badge.
- Added 6-digit individual OTP input boxes with paste support, auto-tabbing, and backspace navigation.
- Added dual password inputs ("New Password" & "Confirm New Password") with eye toggle buttons and password match validation.
- Connected the "Forgot Password?" button on `/login` to `/forgot-password`.
- Added complete English & Hindi i18n translations in `eng.json` and `hin.json`.
- Updated `lib/axiosInstance.ts` to prevent 401 redirect loops when validating OTP or credentials on auth pages.
- Verified build: `next build` compiled with 14 static/dynamic routes and 0 errors.

### 2026-09-25 — Docs Restructure

**What was done:**

- Removed "Nexcore Alliance" from `AdminSidebar.tsx` (sidebar subtitle) and `SidebarBase.tsx` (footer).
- Created `wms_frontend/AGENTS.md` (merged Next.js agent rules + WMS routing guide).
- Created `wms_frontend/TASKS.md` (frontend-only task tracker with accurate sprint status).
- Created `wms_frontend/HISTORY.md` (this file).
- Root-level `.md` files deleted from `warehouse/` root (developer request).
- `README.md` is confirmed in `wms_frontend/` — it will be rewritten as the proper project setup guide.

---

### 2026-09-25 — Frontend Routing Restructure

**Context:** The previous agent (2026-09-23) created a fragmented routing structure:
`/warehouse/*`, `/shop/*`, `/accounts/*`, `/clients/*` as separate top-level workspaces.
This contradicted PLAN.md Section 2.3 and caused confusion. Everything was rebuilt.

**What was done:**

1. Deleted old route groups: `/warehouse/`, `/shop/`, `/accounts/`, `/clients/`, `/profile/`, `/dashboard/`
2. Deleted old component dirs: `components/warehouse/`, `components/shop/`, `components/admin/` (old), `components/clients/`, etc.
3. Created new structure under `/admin/*`:
   - `app/admin/layout.tsx` — single admin layout with `AdminSidebar` + `TopNav`
   - `app/admin/dashboard/page.tsx` — module quick-links
   - `app/admin/warehouse/page.tsx` — Warehouse: product table, set-type selector, karkhana dropdown, stock chips, inline row expand, Add/Edit modal
   - `app/admin/shops/page.tsx` — Shops/Dispatch: table, D/W/M/Y/C date filters, Add dispatch modal (multi-product, payment modes, auto-total)
   - `app/admin/client/page.tsx` — Clients: table, KPI cards, Aadhar upload, credit utilisation bar
   - `app/admin/client/[id]/page.tsx` — Client detail stub
   - `app/admin/credit/page.tsx` — Stub
   - `app/admin/expenses/page.tsx` — Stub
   - `app/admin/goodsReturn/page.tsx` — Phase 2 stub
   - `app/admin/reports/page.tsx` — Stub
   - `app/admin/settings/page.tsx` — Stub
   - `app/manager/layout.tsx` — Empty Phase 2 placeholder
4. Created `components/admin/AdminSidebar.tsx` — sectioned nav (Overview / Operations / Finance / Analytics)
5. Added `useDeleteProduct` to `hooks/useProducts.ts`
6. Updated `app/page.tsx` root redirect → all roles go to `/admin/dashboard`
7. Added sidebar CSS classes to `globals.css` (sidebar-close-btn, sidebar-footer, sidebar-version, nav-badge)

**Build result:** `npm run build` → ✅ 13 routes, 0 TypeScript errors.

**Lessons:**

- Do not trust previous `TASKS.md` `[x]` marks without cross-referencing with `HISTORY.md`.
- Always verify route structure matches PLAN.md before adding new pages.

---

### 2026-09-23 — AI Agent — ⚠️ HALLUCINATED ENTRY

> **Warning:** The 2026-09-23 agent claimed Sprint 4-6 frontend was complete. This was false. Frontend pages in `/shop/`, `/accounts/`, `/clients/` etc. were stubs or did not follow PLAN.md routing. Preserved for reference only.
