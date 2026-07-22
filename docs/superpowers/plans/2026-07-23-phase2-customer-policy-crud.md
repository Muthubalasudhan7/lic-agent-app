# Phase 2: Customer + Policy CRUD Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Full CRUD for customers, their policies (one-to-many), and payment history — backend REST modules plus an Angular customer list, a multi-step add/edit form, and a tabbed customer-detail view. Every write is audit-logged; delete is soft (agent-only).

**Architecture:** Mirror the existing `modules/auth` pattern (routes → controller → service → mysql2 pool). Each entity gets its own module. Frontend adds a `customers` feature area with list/form/detail, plus shared API services and typed models. Reuse `authenticate`/`requireRole(['agent'])` and `utils/response`.

**Tech Stack:** Express 4, mysql2, Angular 17 + Material (table, stepper, tabs, form-field, select, datepicker).

## Global Constraints

- All routes behind `authenticate`; destructive routes behind `requireRole(['agent'])`.
- Soft delete only (`is_delete = 1`); never hard-delete customer/policy rows.
- Audit-log every create/update/delete via a shared `audit(userId, action, entity, id)` helper.
- API response shape `{ success, message, data }`; validation returns 400 with `errors`.
- Money as `DECIMAL` strings from DB → format ₹ in UI; dates ISO `YYYY-MM-DD` over the wire, DD-MM-YYYY in UI.
- Customers scoped to `owner_user_id = req.user.id`.
- Bilingual: all new UI strings via en/ta keys.

---

### Task 1: Audit helper + shared validation util (backend)

**Files:**
- Create: `lic-backend/src/utils/audit.js`
- Create: `lic-backend/src/utils/validate.js`
- Test: `lic-backend/tests/validate.test.js`

**Interfaces:**
- Produces: `audit(pool, userId, action, entityType, entityId)`; `validate.required(obj, fields) → string[]`, `validate.isMobile(v)`, `validate.isPan(v)`, `validate.isAadhar(v)`, `validate.isEmail(v)`.

- [ ] Step 1: Write failing test for `validate.required({a:1},['a','b']) === ['b']` and PAN/Aadhar/mobile regexes.
- [ ] Step 2: Run — FAIL.
- [ ] Step 3: Implement `validate.js` (pure functions) and `audit.js` (`INSERT INTO audit_log ...`, best-effort, never throws).
- [ ] Step 4: Run — PASS.
- [ ] Step 5: Commit `feat(backend): audit + validation utils`.

---

### Task 2: Customers module — CRUD (backend)

**Files:**
- Create: `lic-backend/src/modules/customers/customers.service.js`
- Create: `lic-backend/src/modules/customers/customers.controller.js`
- Create: `lic-backend/src/modules/customers/customers.routes.js`
- Modify: `lic-backend/src/app.js` (mount `/api/customers`)
- Test: `lic-backend/tests/customers.smoke.test.js` (pure validation-path test; DB paths tested via manual curl)

**Interfaces:**
- Produces REST: `GET /api/customers` (list, paginated, search `q`), `GET /api/customers/:id` (with policies), `POST /api/customers`, `PUT /api/customers/:id`, `DELETE /api/customers/:id` (soft, agent-only).
- Service: `list({ownerId, q, page, limit})`, `getById(ownerId, id)`, `create(ownerId, dto)`, `update(ownerId, id, dto)`, `softDelete(ownerId, id)`.

- [ ] Step 1: Write `customers.service.js` — parameterized queries; `list` filters `owner_user_id` + `is_delete=0` + optional `q` LIKE on name/mobile; `getById` joins policies.
- [ ] Step 2: Write `customers.controller.js` — validate required (`full_name`), optional PAN/Aadhar/mobile format checks → 400 with `errors`; call service; `audit` on writes.
- [ ] Step 3: Write `customers.routes.js`; mount in `app.js` with `authenticate`, DELETE with `requireRole(['agent'])`.
- [ ] Step 4: Manual curl (token from login): create → list → get → update → soft-delete; verify audit_log rows.
- [ ] Step 5: Commit `feat(backend): customers CRUD with audit + soft delete`.

---

### Task 3: Policies + Payments modules (backend)

**Files:**
- Create: `lic-backend/src/modules/policies/{policies.service.js,policies.controller.js,policies.routes.js}`
- Create: `lic-backend/src/modules/payments/{payments.service.js,payments.controller.js,payments.routes.js}`
- Modify: `lic-backend/src/app.js`
- Create: `lic-backend/src/utils/policyStatus.js` (+ test `tests/policyStatus.test.js`)

**Interfaces:**
- `GET /api/customers/:customerId/policies`, `POST /api/policies`, `PUT /api/policies/:id`, `DELETE /api/policies/:id`.
- `GET /api/policies/:policyId/payments`, `POST /api/payments`, `DELETE /api/payments/:id`.
- `policyStatus.derive({ next_due_date, maturity_date, status })` → one of the 7 statuses; "Due Soon" if due ≤7 days, "Overdue" if past due.

- [ ] Step 1: Write failing test for `policyStatus.derive` (overdue, due-soon, active, matured cases).
- [ ] Step 2: Run — FAIL.
- [ ] Step 3: Implement `policyStatus.js`; policies service validates `policy_number` + `customer_id` ownership; recompute status on write.
- [ ] Step 4: Payments service inserts payment, updates policy `next_due_date` if provided.
- [ ] Step 5: Run test — PASS; manual curl create policy + payment under a customer.
- [ ] Step 6: Commit `feat(backend): policies + payments CRUD with derived status`.

---

### Task 4: Frontend models + API services

**Files:**
- Create: `lic-frontend/src/app/core/models/{customer.model.ts,policy.model.ts,payment.model.ts}`
- Create: `lic-frontend/src/app/core/services/{customer.service.ts,policy.service.ts,payment.service.ts}`

**Interfaces:**
- `CustomerService.list(params)`, `.get(id)`, `.create(dto)`, `.update(id,dto)`, `.remove(id)`; analogous policy/payment services returning typed observables.

- [ ] Step 1: Define TS interfaces mirroring DB columns (camelCase mapping optional; keep snake_case to match API).
- [ ] Step 2: Implement services using `HttpClient` + `environment.apiUrl`.
- [ ] Step 3: `ng build` — success.
- [ ] Step 4: Commit `feat(frontend): customer/policy/payment models + services`.

---

### Task 5: Customer list view (frontend)

**Files:**
- Create: `lic-frontend/src/app/features/customers/customer-list/customer-list.component.{ts,html,scss}`
- Modify: `lic-frontend/src/app/app.routes.ts` (add `customers` children), `shell.component.ts` (enable Customers nav)
- Modify: en/ta i18n (CUSTOMERS.* keys)

- [ ] Step 1: Add i18n keys (title, search, add, empty-state, columns).
- [ ] Step 2: Build list — Material table (name, mobile, village, #policies, actions), search box (debounced → `list({q})`), pagination, friendly empty state, "Add customer" primary button.
- [ ] Step 3: Wire routes; enable Customers in sidenav.
- [ ] Step 4: `ng build`; manual: list shows seeded/created customers, search filters.
- [ ] Step 5: Commit `feat(frontend): customer list with search + empty state`.

---

### Task 6: Add/Edit customer multi-step form (frontend)

**Files:**
- Create: `lic-frontend/src/app/features/customers/customer-form/customer-form.component.{ts,html,scss}`
- Modify: en/ta i18n (FORM.* keys)

**Interfaces:**
- Reads `:id` param for edit mode; steps: Personal → Policy (optional first policy) → Nominee → Review. Submits customer then optional policy.

- [ ] Step 1: Add i18n keys for all fields/steps/validation.
- [ ] Step 2: Build `mat-stepper` reactive form; Personal (name req, dob, gender, aadhar/pan/mobile with format validators), Policy (plan select w/ custom entry, sum assured, premium, mode, dates), Nominee (name, relationship, dob), Review.
- [ ] Step 3: On submit: create/update customer; if policy fields filled, create policy. Success → navigate to detail.
- [ ] Step 4: `ng build`; manual: add a customer with a policy end-to-end.
- [ ] Step 5: Commit `feat(frontend): multi-step add/edit customer form`.

---

### Task 7: Customer detail — tabbed view (frontend)

**Files:**
- Create: `lic-frontend/src/app/features/customers/customer-detail/customer-detail.component.{ts,html,scss}`
- Modify: en/ta i18n (DETAIL.* keys)

**Interfaces:**
- Tabs: Personal Info · Policies (list + add/edit/delete, status pills) · Payment History (per policy) · Documents (placeholder for Phase 3).

- [ ] Step 1: Add i18n keys.
- [ ] Step 2: Build `mat-tab-group`; Personal tab shows fields + Edit button; Policies tab lists policies with colored status pills and add/edit/delete; Payments tab shows payments per selected policy with "Add payment".
- [ ] Step 3: Documents tab = "coming soon" placeholder.
- [ ] Step 4: `ng build`; manual: view a customer, add a policy + payment, see status pill.
- [ ] Step 5: Commit `feat(frontend): tabbed customer detail with policies + payments`.

---

## Self-Review

**Spec coverage:** customer personal fields (T2/T6), policies one-to-many (T3/T7), payment history (T3/T7), status coloring (T3/T7), search (T5), audit trail (T1/T2/T3), soft delete + RBAC (T2/T3). Documents deferred to Phase 3 (placeholder tab).

**Placeholder scan:** Documents tab is an intentional Phase-3 placeholder. No TBD steps.

**Type consistency:** service method names (`list/get/create/update/remove`) consistent across entities; `policyStatus.derive` signature consistent T3↔T7.
