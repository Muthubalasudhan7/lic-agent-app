# Moi Frontend v2

Angular 17 standalone SPA — colorful vibrant UI, Tamil + English i18n.

## Prerequisites

- Node.js 20+ and npm
- Angular CLI 17: `npm install -g @angular/cli@17`

## Setup

```bash
cd moi-frontend
npm install
npm start          # dev server on http://localhost:4200
                   # API requests proxied to http://localhost:8080
```

## Build for production

```bash
npm run build
# Output: dist/moi-frontend/browser/
# Copy this folder to your cPanel public_html or serve via Express static
```

## What's in Phase 1 (this scaffold)

- ✅ Angular 17 standalone component architecture
- ✅ Lazy-loaded routes per role (Admin / SubAdmin / Writer / Customer)
- ✅ JWT interceptor (auto-attaches Bearer token to every request)
- ✅ Auth guard + Role guard
- ✅ Login page — colorful violet brand, Tamil + English toggle
- ✅ AuthService — login, logout, token storage, expiry check
- ✅ ngx-translate — en.json + ta.json
- ✅ Stub home pages for each role (will be built out in Phases 4–5)

## Phase 2+ will add

- App shell with sidebar + topnav
- Admin: writers, customers, functions, leads management
- Writer: visitor entry form with denomination widget
- Customer: event view + visitor entry
- ag-Grid for data tables

## Folder Structure

```
src/app/
├── core/
│   ├── guards/         auth.guard.ts, role.guard.ts
│   ├── interceptors/   jwt.interceptor.ts
│   └── services/       auth.service.ts
├── features/
│   ├── auth/login/     Login page (Phase 1 ✅)
│   ├── admin/          Stub → Phase 4
│   ├── sub-admin/      Stub → Phase 4
│   ├── writer/         Stub → Phase 5
│   └── customer/       Stub → Phase 5
└── assets/i18n/        en.json, ta.json
```

## API base URL

- Development: `/api` → proxied to `http://localhost:8080` via proxy.config.json
- Production:  `/api` → Express backend on same domain
