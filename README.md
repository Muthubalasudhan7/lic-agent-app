# LIC Agent — Customer & Policy Management

A secure, bilingual (Tamil + English) web app for an individual LIC agent to digitize
customer and policy records, store scanned proof documents, and never miss a premium
due date.

- **Frontend:** `lic-frontend` — Angular 17 + Material + ngx-translate
- **Backend:** `lic-backend` — Express 4 + MySQL (mysql2) + JWT + bcrypt
- **Docs:** design spec and phase plans in `docs/superpowers/`

> Status: **Phase 1 (Foundation)** — auth, bilingual shell, and database schema.
> See `docs/superpowers/specs/` for the full roadmap (phases 1–6).

## Prerequisites

- Node.js 20+ (22 recommended)
- MySQL 8 running locally

## Setup

### 1. Backend

```bash
cd lic-backend
npm install
cp .env.example .env          # then edit .env (see below)
npm run migrate               # creates the `lic_agent` DB + all tables
npm run seed                  # creates the default agent login
npm run dev                   # starts API on http://localhost:8095
```

Edit `lic-backend/.env` and set at least:

| Variable        | Example                     | Notes                                   |
|-----------------|-----------------------------|-----------------------------------------|
| `DB_PASSWORD`   | *(your MySQL root password)*| Required for migrate/seed/run           |
| `JWT_SECRET`    | a long random string        | Signs auth tokens                       |
| `MAIL_*`        | your SMTP creds             | Optional — password-reset emails        |

If SMTP isn't configured, the password-reset link is written to the backend log
(`lic-backend/logs/combined.log`) as a dev fallback, so reset still works locally.

Default seeded login (change in `.env` before seeding):
- **mobile:** `9999999999` · **email:** `agent@example.com` · **password:** `agent@123`

### 2. Frontend

```bash
cd lic-frontend
npm install
npm start                     # http://localhost:4200 (proxies /api → :8095)
```

## Verify

1. Start the backend (`npm run dev`) then the frontend (`npm start`).
2. Open http://localhost:4200 → sign in with the seeded login.
3. You land on the Dashboard placeholder.
4. Use the top-right toggle to switch Tamil ↔ English; the choice persists on reload.

## Tests

```bash
cd lic-backend && npm test    # unit tests (no DB required)
```

## Security notes

- Passwords are bcrypt-hashed; JWTs expire after 6 hours; helmet + rate-limiting on.
- Uploaded documents (later phases) are stored **outside** the web root and served
  only through an authenticated endpoint.
- Aadhar/PAN and financial fields are never written to logs.
