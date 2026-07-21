# Phase 1: Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the forked LIC app skeleton — running Express API + Angular shell with bcrypt JWT auth, email password reset, MySQL schema, base layout, and a working Tamil/English language toggle.

**Architecture:** Fork the Moi revamp scaffold into `lic-backend` (Express 4 + mysql2 + JWT + bcrypt) and `lic-frontend` (Angular 17 + Material + ngx-translate). Strip Moi domain code, keep the auth/config/middleware/i18n plumbing. Single `agent` role now; schema reserves `assistant`.

**Tech Stack:** Node 22, Express 4, mysql2, bcryptjs, jsonwebtoken, helmet, winston, nodemailer; Angular 17.3, Angular Material, @ngx-translate.

## Global Constraints

- Frontend: Angular `^17.3.0`, standalone components, lazy-loaded routes.
- Backend: Express `^4.19`, CommonJS modules, mysql2 promise pool.
- Passwords: bcrypt hashing ON from day one (`BCRYPT_ENABLED = true` equivalent — no plain-text path).
- Roles: string enum `'agent'` (default) | `'assistant'` (reserved, no UI). No numeric user_type.
- Consistent API response shape: `{ success, message, data }` via `utils/response.js`.
- Documents (later phases) stored OUTSIDE web root — establish `uploads/` in `.gitignore` now.
- Bilingual: every user-facing string via ngx-translate keys in `en.json` + `ta.json`.
- Currency ₹, dates DD-MM-YYYY (IST, `+05:30`).
- JWT: access token 6h. Auto-logout on 401.

---

### Task 1: Fork scaffold into project structure

**Files:**
- Create: `lic-backend/` (copied from Moi `moi-backend`, minus node_modules/logs)
- Create: `lic-frontend/` (copied from Moi `moi-frontend`, minus node_modules)
- Modify: `lic-backend/package.json` (name → lic-backend), `lic-frontend/package.json` (name → lic-frontend)

**Interfaces:**
- Produces: reusable modules `config/{db,jwt,logger}.js`, `middleware/auth.js`, `utils/response.js`, Angular `core/{guards,interceptors,services}`.

- [ ] **Step 1:** Copy `Downloads/MOI Project Revamp/moi-backend` → `lic-agent-app/lic-backend` excluding `node_modules`, `logs/*.log`, `package-lock.json`.
- [ ] **Step 2:** Copy `moi-frontend` → `lic-frontend` excluding `node_modules`, `.angular`, `dist`.
- [ ] **Step 3:** Rename `name` fields in both package.json to `lic-backend` / `lic-frontend`; update descriptions.
- [ ] **Step 4:** Remove Moi domain feature folders in frontend (`features/admin`, `sub-admin`, `writer`, `customer`) — keep `features/auth`.
- [ ] **Step 5:** `cd lic-backend && npm install` — verify exits 0.
- [ ] **Step 6:** `cd lic-frontend && npm install` — verify exits 0.
- [ ] **Step 7:** Commit: `chore: fork Moi scaffold into lic-backend + lic-frontend`.

---

### Task 2: MySQL schema + migration script

**Files:**
- Create: `lic-backend/db/schema.sql`
- Create: `lic-backend/db/seed.sql` (one agent user, bcrypt-hashed password)
- Create: `lic-backend/db/migrate.js` (runs schema.sql against DB from .env)

**Interfaces:**
- Produces tables: `users, customers, policies, payments, documents, audit_log` (fields per spec §5).

- [ ] **Step 1:** Write `schema.sql` — 6 tables with FKs, `utf8mb4`, InnoDB. `users.role` ENUM('agent','assistant') DEFAULT 'agent'; `users.pin_hash` VARCHAR NULL. `policies.status` ENUM(...7 states...). Timestamps `created_at`/`updated_at`.
- [ ] **Step 2:** Write `migrate.js` — reads `.env`, connects via mysql2, splits schema.sql on `;`, executes sequentially, logs each table created.
- [ ] **Step 3:** Write `seed.sql` generator or a `seed.js` that bcrypt-hashes a default password and inserts one agent row.
- [ ] **Step 4:** Create `.env` from `.env.example` with local MySQL creds + `JWT_SECRET`; create DB `lic_agent`.
- [ ] **Step 5:** Run `node db/migrate.js` — expect "6 tables created". Verify with `SHOW TABLES`.
- [ ] **Step 6:** Run `node db/seed.js` — verify one row in `users`.
- [ ] **Step 7:** Commit: `feat(db): add schema, migration, and seed for LIC domain`.

---

### Task 3: Backend auth — bcrypt login + JWT + /me + email reset

**Files:**
- Modify: `lic-backend/src/config/jwt.js` (payload → user_id, name, mobile, email, role)
- Modify: `lic-backend/src/middleware/auth.js` (requireRole by string role)
- Rewrite: `lic-backend/src/modules/auth/auth.service.js` (bcrypt always; login by mobile OR email; email reset token via DB table)
- Modify: `lic-backend/src/modules/auth/auth.controller.js` + `auth.routes.js`
- Modify: `lic-backend/src/app.js` (mount routes; keep health check)
- Test: `lic-backend/tests/auth.service.test.js`

**Interfaces:**
- Consumes: `pool` from `config/db`, `signToken` from `config/jwt`, bcrypt.
- Produces: `login(identifier, password) → {success, data:{token, user}}`; `getUser(id)`; `forgotPassword(email)`; `resetPassword(token, new_password)`; middleware `authenticate`, `requireRole(['agent'])`.

- [ ] **Step 1:** Write failing test: `login` returns `success:false` for wrong password; `success:true` + token for a seeded user (bcrypt compare).
- [ ] **Step 2:** Run test — expect FAIL (not implemented).
- [ ] **Step 3:** Rewrite `auth.service.js`: bcrypt-only; query `users` by `mobile = ? OR email = ?`; return safe user (no hash). Reset uses a `password_resets` table (email, token, expires_at); `forgotPassword` emails a reset link `${FRONTEND_URL}/reset?token=`; `resetPassword` verifies token+expiry, bcrypt-hashes new password.
- [ ] **Step 4:** Add `password_resets` table to `schema.sql`; re-run migrate.
- [ ] **Step 5:** Update `jwt.js` payload and `auth.controller.js` field names (mobile not phone_no); update routes.
- [ ] **Step 6:** Run tests — expect PASS.
- [ ] **Step 7:** Manual: `npm run dev`, `curl -X POST /api/auth/login` with seeded creds → returns token; `curl /api/auth/me` with token → returns user.
- [ ] **Step 8:** Commit: `feat(auth): bcrypt login, JWT, email reset for agent role`.

---

### Task 4: Frontend shell — Material, auth service, routes, language toggle

**Files:**
- Modify: `lic-frontend/src/app/app.routes.ts` (login, forgot/reset, app shell → dashboard placeholder)
- Modify: `lic-frontend/src/app/core/services/auth.service.ts` (mobile/email login, role string, LIC token keys)
- Modify: `lic-frontend/src/app/core/guards/auth.guard.ts` (single agent guard)
- Create: `lic-frontend/src/app/shared/language-toggle/language-toggle.component.ts`
- Create: `lic-frontend/src/app/shared/layout/shell.component.ts` (top bar + nav + `<router-outlet>`)
- Create: `lic-frontend/src/app/features/dashboard/dashboard.component.ts` (placeholder "Coming soon")
- Modify: `lic-frontend/src/styles.scss` (LIC navy/gold theme), `index.html` (title, lang), `environments/environment.ts`
- Modify: `assets/i18n/en.json` + `ta.json` (LIC keys)

**Interfaces:**
- Consumes: `AuthService`, `TranslateService`.
- Produces: `ShellComponent`, `LanguageToggleComponent` (persists lang to localStorage `lic_lang`), route `/dashboard`.

- [ ] **Step 1:** Install Angular Material theme: uncomment/import a prebuilt theme in `styles.scss`; set LIC palette (deep navy `#1A2A5E`, gold `#C99700`, off-white `#F8F7F4`).
- [ ] **Step 2:** Rewrite `auth.service.ts`: keys `lic_token`/`lic_user`, `login({identifier,password})`, role string, `getRole()`. Update `environment.ts` `apiUrl: 'http://localhost:8080/api'`.
- [ ] **Step 3:** Update `app.routes.ts`: `/login`, `/forgot-password`, `/reset`, and `authGuard`-protected shell wrapping `/dashboard` (lazy).
- [ ] **Step 4:** Build `LanguageToggleComponent` — button toggling en/ta via `TranslateService.use()`, persisted to `localStorage['lic_lang']`, restored on app init.
- [ ] **Step 5:** Build `ShellComponent` — Material toolbar (business name, language toggle, logout), side nav (Dashboard, Customers — Customers disabled placeholder), `<router-outlet>`.
- [ ] **Step 6:** Populate `en.json` + `ta.json` with `APP`, `NAV`, `LOGIN`, `VALIDATION` keys (Tamil translations for all).
- [ ] **Step 7:** Update `login.component` to use `identifier` (mobile/email) + language toggle on the login card; wire forgot-password link.
- [ ] **Step 8:** `ng build` — expect success. `ng serve`, log in with seeded creds → lands on dashboard placeholder; toggle switches all labels EN↔TA and persists on reload.
- [ ] **Step 9:** Commit: `feat(ui): LIC app shell, auth, bilingual language toggle`.

---

### Task 5: Docs + run scripts

**Files:**
- Create: `lic-agent-app/README.md` (setup: DB, .env, migrate, seed, run both apps)
- Create: `lic-backend/.env.example` (LIC vars)

- [ ] **Step 1:** Write README with exact setup commands for a fresh machine.
- [ ] **Step 2:** Update `.env.example` with `DB_*`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `MAIL_*`, `FRONTEND_URL`, `CORS_ORIGIN`.
- [ ] **Step 3:** Commit: `docs: add README and env template`.

---

## Self-Review

**Spec coverage (Phase 1 slice):** auth (login/reset) ✓ T3/T4; bilingual toggle ✓ T4; base layout ✓ T4; MySQL schema for all entities ✓ T2; bcrypt/JWT/helmet/rate-limit ✓ inherited from scaffold + T3; role schema for future assistant ✓ T2. Documents/dashboard/CRUD/export are later phases — out of Phase 1 scope by design.

**Placeholder scan:** Dashboard component is an intentional placeholder deliverable (labeled), not a plan gap. No TBD/TODO steps.

**Type consistency:** `identifier` used consistently in T3/T4 for mobile-or-email login. Token keys `lic_token`/`lic_user` consistent. Role is string `'agent'` throughout.
