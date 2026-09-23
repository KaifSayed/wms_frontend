# AGENT.md — AI Agent Communication Protocol
# WMS: Women's Clothing Warehouse Management System

**Document Type:** AI Agent Operating Rules + Inter-Agent Communication Protocol
**Project:** WMS (Warehouse Management System)
**Last Updated:** 2026-09-20
**Status:** Active

---

## 1. Purpose

This file governs how AI agents (Antigravity, Claude, GPT, Gemini, or any future agent)
must read, write, and communicate when working on the WMS project. It mirrors the BHB
project's AGENTS.md convention but is tailored for the WMS warehouse domain.

---

## 2. Mandatory Reading Order (Every Agent Must Do This First)

Before touching ANY code or files:

1. **Read PLAN.md** — Master implementation plan. Architecture, schemas, APIs, modules.
2. **Read TASKS.md** — Current sprint tasks and status. Update after completing work.
3. **Read HISTORY.md** — Past decisions, completed work, known issues. Don't repeat work.
4. **Run graphify query** — If graphify-out/ exists, query the knowledge graph first.
5. **Check DEVELOPER.md** (if exists) — Deep audit notes and known bugs.

```bash
# If graphify-out/ exists, run these before exploring codebase:
graphify query "what modules are implemented"
graphify query "what is the current state of the dispatch module"
graphify update .   # after ANY code changes
```

---

## 3. Codebase Rules

### Backend (wms_backend)
- ESM modules only ("type": "module" in package.json). Use `import`, NOT `require`.
- Each module folder: `model.js`, `service.js`, `controller.js`, `route.js`
- All Mongoose schemas use `Counter.findByIdAndUpdate` for auto-incrementing codes.
- Code format: `WMS-[TYPE]-XXXX` (WMS-DSP-0001, WMS-PAY-0001, etc.)
- Middleware order on every route: verifyToken → requireRole → controller
- All destructive operations go through `auditLog(req)` middleware.
- Environment variables ONLY via `process.env.*` — never hardcoded.

### Frontend (wms_frontend)
- This is Next.js 16 with App Router. File-system routing only.
- Read `node_modules/next/dist/docs/` before writing Next.js code.
- All data fetching through TanStack Query hooks in `hooks/`.
- All state in Zustand stores in `store/`.
- HTTP calls ONLY through `lib/axiosInstance.ts` (never raw fetch).
- Translations ONLY through `useTranslation()` hook. Never hardcode UI strings.
- Components are PascalCase.tsx. Hooks are `useXxx.ts`. Stores are `useXxxStore.ts`.
- Role-specific sidebars: Admin, Warehouse, Shop, Accounts. Do not mix logic.

---

## 4. The Golden Rules

1. **PLAN.md is the source of truth** — If something is not in PLAN.md, discuss before implementing.
2. **Always update TASKS.md** — Mark tasks `[/]` when starting, `[x]` when done.
3. **Always update HISTORY.md** — Log every significant decision or change.
4. **Never break Phase 1** — Phase 2 schemas are reserved but not implemented.
5. **No mock data in production routes** — Seed scripts only, never in controllers.
6. **India-first currency** — All monetary values in INR (₹). Format: `₹ X,XX,XXX`.
7. **Devanagari support** — All Hindi strings must use proper Unicode. Test rendering.
8. **PDF consistency** — Dispatch receipts: WMS-DSP-XXXX A4 format. Payment: WMS-PAY-XXXX compact.
9. **Stock integrity** — Never allow dispatch if currentStock < quantityRequested.
10. **Credit eligibility** — Never approve credit for Blocked score (0-19) without explicit Admin override.

---

## 5. Communication Between Agents

When Agent A completes a task and Agent B continues:

**Agent A must:**
1. Update TASKS.md — Mark completed tasks `[x]`.
2. Update HISTORY.md — Add a dated log entry describing what was done.
3. Note any blockers or open questions in HISTORY.md under `## Open Questions`.
4. Run `graphify update .` if code was modified.

**Agent B must:**
1. Read TASKS.md to see current status.
2. Read HISTORY.md for context on what was done.
3. Query graphify if available.
4. NOT re-implement what is already done.

---

## 6. Module Ownership & Agent Specialization

When assigning agents to modules, prefer this split:

| Module | Primary Concern | Key Files |
|--------|----------------|-----------|
| Auth + RBAC | Security | auth/, rolePermission/, useAuthStore.ts |
| Warehouse | Stock logic | products/, warehouseStock/, warehouse/ routes |
| Shops + Payments | Financial flow | dispatches/, payments/, clients/ |
| Credit | Scoring logic | creditRecords/, eligibility service |
| Expenses | Approval workflow | expenses/ module |
| Reports + Dashboard | Aggregation | report/ module, dashboard page |
| i18n | Translations | locales/en.json, locales/hi.json |
| PDF | Templates | templates/, pdfHelper.js |

---

## 7. Error Handling Standards

Backend:
```javascript
// Always use this pattern in controllers:
try {
  const result = await service.doSomething(data);
  res.status(200).json({ success: true, data: result });
} catch (error) {
  console.error('[MODULE_NAME]', error);
  res.status(500).json({ success: false, message: error.message });
}
```

Frontend:
```typescript
// Always handle TanStack Query errors in UI:
if (isError) return <ErrorState message={error.message} />;
if (isLoading) return <LoadingSpinner />;
```

---

## 8. Naming Quick Reference

| Type | Convention | Example |
|------|-----------|---------|
| Dispatch | WMS-DSP-XXXX | WMS-DSP-0001 |
| Payment | WMS-PAY-XXXX | WMS-PAY-0001 |
| Credit | WMS-CRD-XXXX | WMS-CRD-0001 |
| Expense | WMS-EXP-XXXX | WMS-EXP-0001 |
| Product | WMS-PROD-XXXX | WMS-PROD-0001 |
| Client | WMS-CLT-XXXX | WMS-CLT-0001 |
| Employee | WMS-EMP-XXXX | WMS-EMP-0001 |
| API route | /api/v1/resource | /api/v1/dispatches |
| Zustand store | useXxxStore | useAuthStore |
| Query hook | useGetXxx | useGetDispatches |
| Mutation hook | useCreateXxx | useCreateDispatch |

---

## 9. Testing Before Handoff

Before handing off a feature to the next agent or developer:

- [ ] Backend routes return correct status codes (200, 201, 400, 401, 403, 404, 500)
- [ ] Role guards work (test with different roles)
- [ ] PDF generation does not crash server
- [ ] Hindi translations render without broken characters
- [ ] Stock logic doesn't allow negative inventory
- [ ] Credit eligibility scoring returns correct band

---

*Maintained By: All AI Agents working on WMS*
*Last Modified: 2026-09-20*
