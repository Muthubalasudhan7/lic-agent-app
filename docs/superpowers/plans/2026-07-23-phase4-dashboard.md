# Phase 4: Dashboard & Due-Date Reminders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use `- [ ]` checkboxes.

**Goal:** A landing dashboard showing summary cards (Total Customers, Premiums Due This Month, Overdue, Maturing Soon) and a colour-coded due-date list, so no premium can be missed. Includes a compact upcoming-due timeline.

**Architecture:** A `dashboard` backend module aggregates over the owner's active customers/policies with SQL, deriving live status via the existing `policyStatus.derive`. Frontend replaces the dashboard placeholder with stat cards + a due-date list grouped by urgency (Overdue / Due Soon / Later), each row a colored `status-pill` linking to the customer.

**Tech Stack:** Express + mysql2; Angular Material cards/list.

## Global Constraints

- All queries scoped to `owner_user_id = req.user.id`, `is_delete = 0`.
- Status/urgency computed with the SAME thresholds as `policyStatus` (Overdue < today; Due Soon ≤ 7 days). "This month" = due date within the current calendar month. "Maturing soon" = maturity within 60 days.
- Bilingual; ₹ + DD-MM-YYYY formatting.

---

### Task 1: Dashboard aggregation module (backend)

**Files:**
- Create: `lic-backend/src/modules/dashboard/dashboard.service.js`
- Create: `lic-backend/src/modules/dashboard/dashboard.controller.js`
- Create: `lic-backend/src/modules/dashboard/dashboard.routes.js`
- Modify: `lic-backend/src/app.js`
- Test: `lic-backend/tests/dashboardBuckets.test.js` (pure bucketing helper)

**Interfaces:**
- `GET /api/dashboard/summary` → `{ total_customers, due_this_month, overdue, maturing_soon }`.
- `GET /api/dashboard/due?days=30` → `{ overdue:[], due_soon:[], upcoming:[] }`, each item `{ policy_id, customer_id, customer_name, policy_number, premium_amount, next_due_date, status }`.
- Helper `bucketByUrgency(policies, now)` → `{ overdue, due_soon, upcoming }` (pure, tested).

- [ ] Step 1: Write failing test for `bucketByUrgency` (an overdue, a due-in-3-days, a due-in-20-days policy sort into the right buckets).
- [ ] Step 2: Run — FAIL.
- [ ] Step 3: Implement `dashboard.service.js`: `summary(ownerId)` via COUNTs; `dueList(ownerId, days)` selects owner's non-terminal policies with a due date ≤ now+days OR overdue, joins customer name, derives status, buckets via helper.
- [ ] Step 4: Controller + routes; mount `/api/dashboard` (authenticate).
- [ ] Step 5: Run test — PASS; manual curl `summary` + `due` with seeded data.
- [ ] Step 6: Commit `feat(backend): dashboard summary + due-date buckets`.

---

### Task 2: Dashboard UI — cards + due list (frontend)

**Files:**
- Create: `lic-frontend/src/app/core/services/dashboard.service.ts`
- Rewrite: `lic-frontend/src/app/features/dashboard/dashboard.component.ts` (+ html, scss)
- Modify: en/ta i18n (DASH.* keys)

**Interfaces:**
- `DashboardService.summary()`, `.due(days?)` typed observables.
- Cards: Total Customers, Due This Month, Overdue, Maturing Soon (icon + number + label, colored).
- Due list: three sections (Overdue red / Due Soon amber / Upcoming) with rows → link to `/customers/:id`; empty state when nothing due.

- [ ] Step 1: Add DASH.* i18n keys (card labels, section titles, empty).
- [ ] Step 2: `dashboard.service.ts`.
- [ ] Step 3: Build cards grid + due-list sections with `status-pill`, loading skeletons, friendly empty state.
- [ ] Step 4: `ng build`; manual: dashboard shows counts and colour-coded due rows; clicking a row opens the customer.
- [ ] Step 5: Commit `feat(frontend): dashboard with summary cards + colour-coded due list`.

---

## Self-Review

**Spec coverage:** summary cards (T1/T2), colour-coded due list green/amber/red (T2 via status-pill), overdue + maturing detection (T1), timeline/upcoming grouping (T2). Calendar view simplified to an urgency-grouped list (clearer for a non-technical user than a full calendar; noted as an intentional simplification).

**Placeholder scan:** dashboard placeholder replaced.

**Type consistency:** `summary`/`due` naming consistent backend↔frontend; reuses `policyStatus.derive` and `StatusPillComponent`.
