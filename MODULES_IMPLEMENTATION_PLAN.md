# WMS Modules Implementation & Architecture Plan
**Target Modules:** Warehouse (Fix Dispatched Card), Shops, Good-Return, Expenses, Clients, Reports (Main Focus)  
**Author:** Senior Full-Stack Software Engineer  
**Date:** 2026-09-27  
**Status:** Approved for Implementation  

---

## 1. Executive Summary & Objective

This plan outlines the end-to-end full-stack engineering strategy to complete the 5 primary operational modules of the Warehouse Management System (WMS), plus the final missing element in the Warehouse module:
1. **Warehouse (`Warehouse.png`)**: Complete the top section by adding the missing **"Dispatched"** KPI card next to "Available" sets.
2. **Shops / Dispatch (`Shops.png`)**: Dispatched & In-Inventory metrics, unified search & date filter, multi-product order dispatch form, payment methods (Cash/Online), payment status (Fully Paid/Pending with auto-calculated pending amounts), View/Edit/Delete modes.
3. **Good Return (`Good-return.png`)**: Returned products management (Damage vs Leftovers), destination routing (Retail vs Inventory), stock replenishment, multi-item selector, View/Edit/Delete modes.
4. **Expenses / Kharchi (`Expenses.png`)**: Operational expense tracking, quick tags (`Fabric`, `Food`, `Travel`, `Parcel`), receipt capture & upload, approval status, View/Edit/Delete modes.
5. **Clients (`Clients.png`)**: Shop owner & vendor directory, phone with +91 prefix, Aadhar verification indicator, quick ledger access, View/Edit/Delete modes.
6. **Reports (`Report.png`) — Main Focus**: Executive business intelligence dashboard with Total Sales & Total Expense KPIs, date filtering (Today, Week, Month, Year, Custom), CSV export, PDF report generation, Sales vs Expense line chart, Most Sold Products ranking bar chart, and detailed project data breakdowns.

---

## 2. Visual Reference Analysis (From Reference Images)

| Module | Reference Image | Key Layout Elements | Modal / Action Requirements |
|---|---|---|---|
| **Warehouse** | `Warehouse.png` | Dual KPI Cards: **Available [38]** & **Dispatched [15]**; unified search with product selector dropdown; sorting (Price/Sets); table: Id, Product, Type, Price, Sets, Edit. | 3-mode modal (Add/View/Edit): Name, Type (1pes/2pes/3pes/Custom), Price/set, Karkhana dropdown, Quantity Sets. View mode has `[Delete] [Edit] [Close]`. |
| **Shops** | `Shops.png` | Dual KPI Cards: **Dispatched [15]** (tied to D/W/M/Y/C date filter chips) & **In Inventory [38]**; controls row: unified search, `[Select date v]` dropdown, `[Add Entry]`; table: Name, Phone, Pieces, Payment, Mode, Bill, Edit. | Add Entry Modal: Select Client, Select Products/Designs multi-item picker with quantity, Total Price `Rs: (Auto cal)`, Payment mode (`Paying with Cash` / `Paying Online`), Payment status (`Fully Paid` / `Pending [Amount Paid]`), Pending Amount `Rs: (Auto Cal)`, View mode has `[Delete] [Edit] [Close]`. |
| **Good Return** | `Good-return.png` | Dual KPI Cards: **Dispatched [15]** & **In Inventory [38]**; controls: `[All \| Search]`, `[All (Sort)]`, `[Add Return]`; table: Name, Product, Returned, Reason, Stored, Edit. | Add Return Modal: Select Client, Select Products/Designs with quantity and `[-]` delete row, Returned pieces/sets + `[Confirm]`, Reason toggle (`Damage` / `Leftovers`), Add to toggle (`Retail` / `Inventory`), Note text, View mode has `[Delete] [Edit] [Close]`. |
| **Expenses** | `Expenses.png` | Controls: `[All \| Search]`, `[Select date v]`, `[Add Expense]`; table: `Rs.`, `Reason/Kharchi`, `Tags`, `receipt`, `Edit`. | Add Expense Modal: Person or Shop's name (string or dropdown), Reason/Kharchi note, Quick tags (`Fabric`, `Food`, `Travel`, `Parcel`), How much `Rs: [___]`, Upload picture of receipt (`[Upload]`, `[Open Camera]`), View mode has `[Delete] [Edit] [Close]`. |
| **Clients** | `Clients.png` | Controls: `[All \| Search]`, `[Add Client]`; table: `Id`, `Name`, `Phone no.`, `Address`, `Aadhar`, `Edit`. | Add Client Modal: Person or Shop's name, Phone no (`+91` prefix), Address, Upload Aadhar Photo trust, View mode has `[Delete] [Edit] [Close]` and direct link to Client Ledger. |
| **Report** *(Main Focus)* | `Report.png` | Dual Top KPI Cards: **Total Sales [3550]** & **Total Expense [460]**; controls: `[Today \| Search]`, `[Select date v]`, `[CSV]` export, `[Pdf report]` export; **Business Graph**: Sales vs Expense over time; **Product Graph**: Most sold Product horizontal ranking bars; **Data Detail**: deep tables below. | Rich analytics engine: Interactive date ranges, live CSV builder with `xlsx`, high-fidelity printable PDF generator, Sales vs Expense trendline, product ranking breakdown, net margin calculations, and inventory valuation. |

---

## 3. Reusable Global Component Architecture

To eliminate duplicated CSS and inconsistent UX, we will extract the patterns pioneered in the Warehouse layout into modular, shared components in `components/shared/`:

```
wms_frontend/components/shared/
├── ModuleHeader.tsx         # Page Title, Subtitle, Dual Top-Right KPI Cards, Optional Notice Callout
├── ModuleControls.tsx       # Unified Search Box with Left Dropdown Filter + Sort/Date Picker + Primary Action Buttons
├── ModuleTable.tsx          # Card Container, Responsive Table, Header Styles, Hover Rows, Empty States, View Pill Button
├── ModuleModal.tsx          # Pinned Header, 3-Mode Badges (Add/View/Edit), Scrollable Body (Slim Scrollbar), Pinned Footer
└── charts/
    ├── SalesExpenseChart.tsx # SVG/Canvas Line & Area Chart for Sales vs Expense over time
    └── ProductRankingChart.tsx # Horizontal Ranked Bar Chart for top selling products
```

### Shared Global CSS Tokens (`app/globals.css`)
- `.module-page-container`: Max-width layout, standard responsive padding (`1.5rem`), gap spacing.
- `.kpi-card-dual`: Reusable dual KPI card container (gold/amber accent border, monospace numbers, uppercase label).
- `.search-box-unified`: Left dropdown category/item selector + center input + right clear icon.
- `.btn-view-pill`: Standard rounded pill button for table action cells.
- `.toggle-pill-group`: Pill toggles for multi-state selections (Cash/Online, Paid/Pending, Damage/Leftovers, Retail/Inventory).
- `.wh-modal-overlay`, `.wh-modal-card`, `.wh-modal-body`: Pinned header/footer layout with internal 6px slim themed scrollbar.

---

## 4. Module-by-Module Technical Specification

### 4.1. Warehouse Module Update (`app/admin/warehouse/page.tsx`)
- **Problem:** Missing "Dispatched" KPI card next to "Available" sets.
- **Implementation:**
  - Query `useGetStock` and `useGetDispatches`.
  - Calculate `totalDispatchedSets = stockList.reduce((sum, s) => sum + (s.totalSetsDispatched || 0), 0)` (or fallback to dispatched items sum).
  - Place `<div className="available-kpi-card dispatched-kpi-card">` adjacent to the "Available" card.
  - Structure:
    ```tsx
    <div className="wh-header-actions">
      <div className="available-kpi-card" id="kpi-available-sets">
        <div className="available-kpi-header">Available</div>
        <div className="available-kpi-number">{totalAvailableSets}</div>
        <div className="available-kpi-footer">Total Sets in Stock</div>
      </div>
      <div className="available-kpi-card dispatched-card" id="kpi-dispatched-sets">
        <div className="available-kpi-header">Dispatched</div>
        <div className="available-kpi-number">{totalDispatchedSets}</div>
        <div className="available-kpi-footer">Total Sets Dispatched</div>
      </div>
      <button className="btn btn-primary btn-add-product" onClick={handleOpenAdd}>
        <Plus size={16} /> Add Product
      </button>
    </div>
    ```

### 4.2. Shops Module (`app/admin/shops/page.tsx`)
- **Key Features:**
  - Top KPI cards: `Dispatched` (with D, W, M, Y, C filter chips) & `In Inventory` (total available sets in stock).
  - Unified search box with client/product selector.
  - Date filter dropdown: Today, This Week, This Month, This Year, Custom date input.
  - Add/View/Edit 3-Mode Modal:
    - Client selection (dropdown/search).
    - Multi-product picker with sets quantity input and real-time inventory guard (cannot exceed current stock).
    - Auto-calculation: `totalPrice = sum(items.quantitySets * items.pricePerSet)`.
    - Payment Method: Toggle between `Paying with Cash` and `Paying Online`.
    - Payment Status: Toggle between `Fully Paid` and `Pending (Amount Paid)`.
    - If Pending: Amount Paid input and auto-calculated `Pending Amount = totalPrice - amountPaid`.
    - View Mode: Shows full details, with `[Delete]`, `[Edit]`, and `[Close]` buttons.

### 4.3. Good Return Module (`app/admin/goodsReturn/page.tsx`)
- **Backend & State:**
  - Create backend module `wms_backend/src/modules/goodsReturn/` with schema:
    - `returnNumber` (e.g. `WMS-RET-0001`)
    - `client` (ref Client)
    - `items`: `[{ product: ref Product, quantitySets: Number, piecesCount: Number }]`
    - `reason`: `'Damage' | 'Leftovers'`
    - `storedIn`: `'Retail' | 'Inventory'`
    - `notes`: `String`
    - `returnedBy`: `ref User`
    - `returnDate`: `Date`
  - When `storedIn === 'Inventory'`, automatically increment `WarehouseStock.totalSetsReturned` and update `currentStock = totalSetsReceived - totalSetsDispatched + totalSetsReturned`.
  - Provide corresponding hook: `hooks/useGoodsReturn.ts`.
- **Frontend UI:**
  - Header: Dual KPI cards: `Dispatched` & `In Inventory`.
  - Controls: Unified search `[All | Search]`, Sort dropdown `[All (Sort)]`, `[+ Add Return]` button.
  - Table: `Name` | `Product` | `Returned` | `Reason` (`Damage`/`Leftovers` badge) | `Stored` (`Retail`/`Inventory` badge) | `Edit` (`View` button).
  - 3-Mode Modal: Add, View, and Edit modes with `[Delete] [Edit] [Close]`.

### 4.4. Expenses Module (`app/admin/expenses/page.tsx`)
- **Key Features:**
  - Connect to existing backend `/api/v1/expenses` and `hooks/useExpenses.ts`.
  - Add Expense 3-Mode Modal matching `Expenses.png`:
    - Person or Shop's name (string input or client selector).
    - Reason / Kharchi: textarea note.
    - Quick tags selector pills: `[ Fabric ]`, `[ Food ]`, `[ Travel ]`, `[ Parcel ]` (clicking auto-applies tag to the expense).
    - Amount: `Rs: [ ___ ]`.
    - Receipt upload: `[Upload]` button (file input) and `[Open Camera]` button (camera capture / media input).
  - Table: `Rs.` | `Reason/Kharchi` | `Tags` | `receipt` (Thumbnail / Preview modal / `NA`) | `Edit` (`View` button).
  - View Mode: Full expense details with `[Delete]`, `[Edit]`, `[Close]` actions.

### 4.5. Clients Module (`app/admin/client/page.tsx`)
- **Key Features:**
  - Align with `Clients.png` and standard warehouse design system.
  - Controls: Unified search `[All | Search]` + `[+ Add Client]` button.
  - Table: `Id` (e.g. `C57` / `WMS-CLI-0001`) | `Name` | `Phone no.` (`+91 ...`) | `Address` | `Aadhar` (`Yes`/`No` status pill) | `Edit` (`View` button).
  - 3-Mode Modal:
    - Person or Shop's name.
    - Phone number with locked `+91` prefix badge.
    - Address string.
    - Aadhar Photo upload with file status, preview, and verification flag.
    - View Mode: Includes `[Delete]`, `[Edit]`, `[Close]`, and direct link to `/admin/client/[id]` (Ledger).

### 4.6. Reports Module (`app/admin/reports/page.tsx`) — MAIN FOCUS
- **Header & KPIs:**
  - Page Title: "Report", Subtitle: "Executive business analytics, inventory velocity, and financial breakdown..."
  - Dual Top KPI Cards:
    - **Total Sales**: `Rs. 3,550` (Dynamic INR calculation from dispatches)
    - **Total Expense**: `Rs. 460` (Dynamic INR calculation from approved expenses)
    - **Net Profit**: `Total Sales - Total Expense`
- **Controls & Export Row:**
  - Unified search & scope selector: `[Today | Search]` with quick scope (Today, 7 Days, 30 Days, Year).
  - Date Filter: `[Select date v]` dropdown with custom range datepicker.
  - Action Buttons:
    - `[ CSV ]` button: Generates real-time Excel/CSV spreadsheet export with summary tabs (Sales, Expenses, Inventory, Client ledger).
    - `[ Pdf report ]` button: Generates clean, high-resolution PDF report ready for print/download.
- **Visual Analytics Section:**
  1. **Business Graph ("Sales vs Expense")**:
     - Interactive SVG/Canvas multi-series area/line chart.
     - X-axis: Time (Days/Weeks/Months).
     - Y-axis: Rs (INR currency formatted).
     - Green/Indigo line for Sales, Amber/Red line for Expenses.
     - Hover tooltips showing exact date, sales, expenses, and net profit.
  2. **Product Graph ("Most sold Product")**:
     - Horizontal ranking bar chart.
     - Top products sorted by total sets sold all time.
     - Shows rank badges (`#1`, `#2`, `#3`), product code/name, bar visual representation, and sold sets count.
- **Detailed Project Data Breakdowns ("Other Detail below according to this project Data"):**
  1. **Inventory Valuation & Health Table**:
     - Total sets in stock, wholesale valuation, retail valuation, low stock warning alerts.
  2. **Sales & Dispatches Breakdown Table**:
     - Date, Dispatch ID, Client Name, Sets Count, Payment Mode, Status, Bill Amount.
  3. **Expense Distribution Breakdown Table**:
     - Category (Fabric, Travel, Food, Parcel, Utilities), Count, Total Spent, % of Total Expenses.
  4. **Client Receivables & Credit Risk Table**:
     - Client Name, Outstanding Balance, Credit Limit, Utilization %, Risk Level.

---

## 5. Implementation Roadmap & Execution Order

```mermaid
graph TD
    Step1[1. Shared Global Components & Design System] --> Step2[2. Warehouse Fix: Dispatched KPI Card]
    Step2 --> Step3[3. Good Return Module: Backend & UI]
    Step3 --> Step4[4. Shops Module: Full Modal & Alignment]
    Step4 --> Step5[5. Expenses Module: Full 3-Mode Form & Quick Tags]
    Step5 --> Step6[6. Clients Module: Table & 3-Mode Modal Alignment]
    Step6 --> Step7[7. Reports Module: Charts, KPIs, CSV, PDF & Analytics]
    Step7 --> Step8[8. Verification, Build Validation & User Testing]
```

1. **Phase 1: Foundation & Shared Primitives**
   - Create `components/shared/ModuleHeader.tsx`, `ModuleControls.tsx`, `ModuleTable.tsx`, `ModuleModal.tsx`.
   - Update `app/globals.css` with consistent utility classes.
2. **Phase 2: Warehouse Completion**
   - Add the missing `Dispatched` KPI card to `app/admin/warehouse/page.tsx`.
3. **Phase 3: Good Return Module Implementation**
   - Add backend `goodsReturn` module & routes (or mock fallback if backend is offline).
   - Create `hooks/useGoodsReturn.ts`.
   - Build `app/admin/goodsReturn/page.tsx` with dual KPIs, table, and 3-mode modal.
4. **Phase 4: Shops Module Polish**
   - Standardize `app/admin/shops/page.tsx` with shared controls, dual KPIs, and 3-mode View/Edit modal.
5. **Phase 5: Expenses Module Implementation**
   - Build full `app/admin/expenses/page.tsx` with quick tags (`Fabric`, `Food`, `Travel`, `Parcel`), receipt upload, dual KPIs, and 3-mode modal.
6. **Phase 6: Clients Module Polish**
   - Refactor `app/admin/client/page.tsx` into the clean layout from `Clients.png`, with phone prefix `+91`, Aadhar badge, and 3-mode modal.
7. **Phase 7: Reports Module Implementation (Main Focus)**
   - Build `app/admin/reports/page.tsx` with dual KPI cards (`Total Sales: 3550`, `Total Expense: 460`).
   - Implement `Sales vs Expense` interactive SVG line chart.
   - Implement `Most sold Product` ranked horizontal bar chart.
   - Implement live CSV export with `xlsx`.
   - Implement formatted PDF report export.
   - Implement detailed breakdown tables.
8. **Phase 8: Validation & QA**
   - Test build with `npm run build` to verify 0 TypeScript or Next.js errors.
   - Test responsive design on desktop, tablet, and mobile.

---

## 6. Verification Plan

### Automated Build & Type Checks
- Run `npm run lint` and `npm run build` in `wms_frontend/`.
- Ensure all 14+ admin routes compile with zero TypeScript errors.

### Manual & Interactive Validation
1. **Warehouse:** Verify both "Available" and "Dispatched" KPI cards appear side-by-side with accurate values.
2. **Shops:** Test adding a dispatch with multi-products, cash/online toggle, and verify pending amount auto-calculation.
3. **Good Return:** Add a return with "Damage" or "Leftovers", assign to "Inventory" or "Retail", and verify inventory update.
4. **Expenses:** Add an expense using quick tags (`Fabric`, `Travel`, etc.), upload receipt test file, verify table entry.
5. **Clients:** Add a client, test phone formatting, verify Aadhar indicator, test View modal delete/edit.
6. **Reports:** Verify Sales vs Expense chart renders properly across date filters (Today, 7D, 30D), verify product ranking chart, test CSV export download, test PDF report generation.
