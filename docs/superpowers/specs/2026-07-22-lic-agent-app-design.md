# LIC Agent Customer & Policy Management — Design Spec

**Date:** 2026-07-22
**Status:** Approved for planning

## 1. Purpose

A secure, bilingual (Tamil + English) web application that lets a single LIC agent
digitize the paper register of customers and policies. It stores scanned proof
documents per customer, surfaces every upcoming premium due date so none is missed,
and is usable by a non-technical, possibly older user on phone or laptop. Clarity and
simplicity outrank feature density everywhere.

**Primary user:** one LIC agent (`role = 'agent'`).
**Deferred second role:** `'assistant'` (view + data entry, no delete) — schema
reserves it; not built in MVP.

## 2. Scope

Full MVP, build phases 1–6 (see §8). Explicitly **deferred** (not in MVP):

- PIN-based quick unlock (schema reserves `pin_hash`; no UI yet).
- SMS / WhatsApp premium reminders (dashboard surfaces due dates in-app instead).
- Mobile-OTP password reset (email reset link used instead).
- Assistant role UI.

## 3. Key Decisions

| Decision | Choice |
|---|---|
| Foundation | Fork the Moi revamp scaffold (`Downloads/MOI Project Revamp`) |
| Frontend | Angular 17.3 + Material + CDK + ngrx/signals + ngx-translate |
| Backend | Express 4 + mysql2 + JWT + bcryptjs + helmet + winston + nodemailer |
| Database | MySQL (local dev installed; also deploy target) |
| Password reset | Email reset link via nodemailer; SMS OTP deferred |
| File storage | Local disk **outside web root**, served via authenticated endpoint |
| Project location | `C:\Users\muthu\lic-agent-app\` (git repo) |

## 4. Architecture & Project Layout

Two apps forked from the Moi scaffold:

```
lic-agent-app/
├── lic-backend/     Express 4 REST API (JWT auth, mysql2, helmet, winston)
│   └── src/
│       ├── config/         db pool, env
│       ├── middleware/     auth, error handler, rate limit, audit
│       ├── modules/
│       │   ├── auth/       login, email reset, refresh
│       │   ├── customers/  CRUD (personal details)
│       │   ├── policies/   CRUD (one customer → many policies)
│       │   ├── payments/   payment history per policy
│       │   ├── documents/  upload + authenticated serve/delete
│       │   ├── dashboard/  summary stats + due-date lists
│       │   └── reports/    Excel export, CSV import, PDF policy card
│       └── utils/          hashing, tokens, date/status helpers
│       └── uploads/        OUTSIDE web root; never statically served
└── lic-frontend/    Angular 17 + Material + ngx-translate (en.json / ta.json)
    └── src/app/
        ├── core/           auth guard, interceptors, api services
        ├── shared/         ui components, language toggle, status pills
        └── features/       auth, dashboard, customers, documents, reports
```

**Data flow:** Angular services → JWT-authenticated REST calls → Express controllers →
MySQL. Documents flow only through `GET /api/documents/:id`, which verifies the JWT and
owner before streaming the file. No static file serving of uploads.

## 5. Data Model (MySQL)

Six related tables. Designed so the `'assistant'` role and PIN unlock drop in later
without a rewrite.

- **users** — `id, name, mobile, email, password_hash, role` (default `'agent'`,
  `'assistant'` reserved), `pin_hash` (nullable), `created_at, updated_at`.
- **customers** — `id, full_name, dob, gender, aadhar, pan, mobile, alt_mobile, email,
  address, village_town, occupation, owner_user_id (FK users), created_at, updated_at`.
- **policies** — `id, customer_id (FK), policy_number, plan_name, sum_assured,
  premium_amount, payment_mode, start_date, policy_term, premium_paying_term,
  next_due_date, maturity_date, nominee_name, nominee_relationship, nominee_dob,
  branch_code, agent_code, status, created_at, updated_at`.
- **payments** — `id, policy_id (FK), date_paid, amount, receipt_number, mode, late_fee,
  created_at`.
- **documents** — `id, customer_id (FK), doc_type, original_name, stored_path,
  mime_type, size_bytes, uploaded_by (FK users), created_at`. `stored_path` points
  outside web root.
- **audit_log** — `id, user_id (FK), action, entity_type, entity_id, created_at`.

**Relationships:** customer 1→N policies; policy 1→N payments; customer 1→N documents.

**Plan name:** dropdown (Endowment, Money Back, Term, ULIP, Pension, Jeevan Anand,
Jeevan Labh, …) with free-text custom entry allowed.

**Payment mode:** Monthly / Quarterly / Half-Yearly / Yearly / Single.

**Status** (Active / Due Soon / Overdue / Lapsed / Matured / Surrendered / Claim
Settled): derived from `next_due_date` and maturity, refreshed on read and on
dashboard load. "Due Soon" = due within 7 days; "Overdue" = past due and unpaid.

**PII handling:** Aadhar/PAN and financial fields are treated as sensitive; never
written to Winston logs.

## 6. Security

- bcrypt password hashing; JWT auth with short-lived access token + refresh token.
- helmet, CORS, `express-rate-limit` (already in scaffold).
- Input validation and sanitization on every endpoint.
- File upload validation: allow jpg/png/pdf only; enforce max size before write.
- Documents served only via authenticated, owner-checked endpoint; stored outside
  web root with non-guessable stored filenames.
- Inactivity auto-logout (client session timeout + token expiry).
- Audit log written on create/update/delete.
- Role-based access control middleware (agent now; assistant later — no delete).
- Backups: periodic MySQL dump + separate uploads backup (documented; scripts
  provided).

## 7. Bilingual & UX

**Bilingual:** `ngx-translate` with `en.json` / `ta.json`; toggle top-right persisted
to user preference; Noto Sans Tamil for Tamil, Inter/Poppins for English; ₹ currency
and locale date formatting; every label, button, and validation message translated.

**Visual direction:** deep navy primary + warm gold accent, off-white background,
green/amber/red status pills. Body text ≥16px, large tap targets, generous spacing.
Multi-step Add/Edit Customer form (Personal → Policy → Nominee → Documents). Loading
skeletons instead of blank screens; friendly empty states. Fully responsive
(mobile + desktop); no pinch-zoom required. `frontend-design` skill applied during
the polish pass.

**Screens:** Login · Dashboard · Customer List · Add/Edit Customer (stepper) ·
Customer Detail (tabs: Personal / Policy / Documents / Payment History) ·
Document Upload/View (thumbnail gallery) · Reports/Export.

## 8. Build Phasing

1. Fork scaffold, DB schema/migrations, auth (login + email reset + refresh), base
   layout, language toggle.
2. Customer + Policy CRUD: multi-step form, list view, detail tabs, payment history.
3. Document upload + authenticated storage / serve / delete with confirm step.
4. Dashboard: summary cards (Total Customers, Premiums Due This Month, Overdue,
   Maturing Soon), due-date list with color coding, calendar/timeline view.
5. Search (name / policy no / mobile), filters (status, plan, due-date range), sort;
   Excel export; CSV import template; print-friendly PDF policy card.
6. UI/UX polish: spacing, empty states, responsive check, accessibility, focus states.

Each phase ends with working, testable software.

## 9. Success Criteria

- A non-technical user can log in, add a customer with a policy, upload a document,
  and find that customer again in under a minute, without instructions.
- No premium due date can be missed without the dashboard surfacing it.
- Every screen works correctly in both Tamil and English.
- No customer document is accessible without authentication.
