# Phase 5: Search / Filter / Export & Import Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]` checkboxes.

**Goal:** Richer customer list (search incl. policy number, filter by policy status, sort), CSV **export** for backup, CSV **import** from a template (paper-record migration), and a print-friendly single-customer **policy card** (Save-as-PDF).

**Architecture:** Extend the customers list query with `status` filter (EXISTS a policy of that status) and `sort`. Add a reports module: `GET /api/reports/customers.csv` streams a CSV of customers+policies; `POST /api/reports/import` parses an uploaded CSV and bulk-creates customers (+ optional first policy). CSV parsing/serialising via a small tested helper (no new dependency). Frontend adds filter/sort controls, export + import buttons (with template download), and a print view using `window.print()`.

**Tech Stack:** Express + multer (memory storage for CSV); Angular Material; CSS `@media print`.

## Global Constraints

- All scoped to `owner_user_id`; import assigns `owner_user_id = req.user.id`.
- CSV helper must handle quoted fields, embedded commas, and quotes ("") — unit-tested.
- Import validates each row; returns `{ created, skipped, errors:[{row, message}] }`; never partial-crashes on one bad row.
- Export/print never expose another agent's data.
- Bilingual UI strings.

---

### Task 1: CSV helper (backend, tested)

**Files:**
- Create: `lic-backend/src/utils/csv.js`
- Test: `lic-backend/tests/csv.test.js`

**Interfaces:**
- `toCsv(rows: object[], columns: string[]) → string`
- `parseCsv(text: string) → { headers: string[], rows: string[][] }`

- [ ] Step 1: Failing test — round-trip a row with a comma and a quote; parse a 2-row CSV.
- [ ] Step 2: Run — FAIL.
- [ ] Step 3: Implement `csv.js` (RFC-4180-ish: quote fields containing `",\n`; double embedded quotes; parser handles quoted newlines).
- [ ] Step 4: Run — PASS.
- [ ] Step 5: Commit `feat(backend): tested CSV serialise/parse helper`.

---

### Task 2: Reports module — export + import (backend)

**Files:**
- Create: `lic-backend/src/modules/reports/reports.service.js`
- Create: `lic-backend/src/modules/reports/reports.controller.js`
- Create: `lic-backend/src/modules/reports/reports.routes.js`
- Modify: `lic-backend/src/app.js`

**Interfaces:**
- `GET /api/reports/customers.csv` → `text/csv` attachment: one row per policy (or per customer if none), columns per spec.
- `GET /api/reports/template.csv` → empty CSV with the import header row.
- `POST /api/reports/import` (multipart `file`) → `{ created, skipped, errors }`.
- Service: `exportCsv(ownerId)`, `importCsv(ownerId, text)`.

- [ ] Step 1: `reports.service.js` — `exportCsv` joins customers+policies, builds CSV via helper. `importCsv` parses, maps known headers, validates `full_name` required + PAN/mobile formats, inserts customer (+ policy if policy_number present), collects per-row errors.
- [ ] Step 2: Controller: export sets `Content-Disposition`; import uses multer memory storage, reads `req.file.buffer.toString('utf8')`, audits a bulk import.
- [ ] Step 3: Routes + mount `/api/reports` (authenticate).
- [ ] Step 4: Manual curl: download export CSV; import a small CSV → verify created count + new rows; import a bad row → verify it's reported, not fatal.
- [ ] Step 5: Commit `feat(backend): CSV export, template, and bulk import`.

---

### Task 3: List filters/sort + export/import UI (frontend)

**Files:**
- Modify: `customer-list.component.{ts,html,scss}`
- Create: `lic-frontend/src/app/core/services/reports.service.ts`
- Create: `lic-frontend/src/app/features/customers/import-dialog/import-dialog.component.ts`
- Modify: `customer.service.ts` (list accepts `status`, `sort`), backend customers list (add `status`, `sort`)
- Modify: en/ta i18n (LIST filter/sort + IMPORT keys)

- [ ] Step 1: Backend: extend `customers.service.list` with `status` (EXISTS policy of status) and `sort` (`name`|`recent`); pass through controller.
- [ ] Step 2: Frontend list: add status filter dropdown + sort dropdown; Export button (downloads CSV blob); Import button (opens dialog).
- [ ] Step 3: Import dialog: template download link, file picker, POST import, show `{created, skipped, errors}` summary, refresh list on close.
- [ ] Step 4: `ng build`; manual: filter by Overdue, sort, export, import the template.
- [ ] Step 5: Commit `feat(frontend): list filter/sort + CSV export/import`.

---

### Task 4: Print-friendly policy card (frontend)

**Files:**
- Create: `lic-frontend/src/app/features/customers/policy-card/policy-card.component.{ts,html,scss}`
- Modify: `app.routes.ts` (`customers/:id/print`), `customer-detail` (Print button)
- Modify: en/ta i18n (PRINT keys)

- [ ] Step 1: Route `/customers/:id/print` renders a clean A4 card: agent/business header, customer details, each policy (number, plan, sum, premium, mode, dates, nominee, status), payment summary.
- [ ] Step 2: `@media print` CSS hides app chrome; a "Print / Save PDF" button calls `window.print()`.
- [ ] Step 3: Add a Print button on customer detail linking to the print route.
- [ ] Step 4: `ng build`; manual: open print view, Ctrl-P shows clean one-customer card.
- [ ] Step 5: Commit `feat(frontend): print-friendly policy card (save as PDF)`.

---

## Self-Review

**Spec coverage:** search name/policy/mobile (T3 + existing), filter by status (T3) + due-range covered by dashboard, sort (T3), Excel/CSV export (T2), CSV import template (T2/T3), print PDF policy card (T4). Plan-type/due-range filters simplified to status filter + dashboard due view (noted; full filter matrix deferred to polish if needed).

**Placeholder scan:** none.

**Type consistency:** `exportCsv`/`importCsv`, `toCsv`/`parseCsv` consistent; reports.service methods mirror endpoints.
