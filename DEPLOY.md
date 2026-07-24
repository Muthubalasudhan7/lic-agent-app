# Deploying to cPanel via GitHub Actions

This repo auto-deploys on every push to `main`, using the same proven pattern as the
Moi app: GitHub Actions builds on a Linux runner and uploads over **SFTP** with `lftp`.
No server-side `npm install` is needed (cPanel's process limit blocks it) — all backend
dependencies are pure-JS, so `node_modules` is built on the runner and shipped as-is.

- **Backend** (`lic-backend`) → runs as a **Node.js app** (Phusion Passenger) on cPanel.
- **Frontend** (`lic-frontend`) → static Angular build served from a docroot.
- Two workflows, each triggered only when its folder changes:
  `.github/workflows/deploy-backend.yml`, `.github/workflows/deploy-frontend.yml`.

---

## Prerequisites on cPanel (one time)

### 1. Database
- cPanel → **MySQL Databases** → create a database (e.g. `youracct_lic`) and a user
  (e.g. `youracct_licusr`), add the user to the database with **All Privileges**.
- Import the schema with **phpMyAdmin** → select the DB → *Import* → upload
  `lic-backend/db/schema.sql`, then `lic-backend/db/migrations/002_leads.sql`.
  (Or run `npm run migrate` locally against the remote DB if remote MySQL is allowed.)
- Seed your login: run `npm run seed` locally pointed at the remote DB, or add a user
  row via phpMyAdmin (password must be a **bcrypt** hash — use `npm run seed` to generate one).

### 2. Backend Node.js app
- cPanel → **Setup Node.js App** → Create Application:
  - **Node version:** 22 (or the closest available 20+)
  - **Application root:** the folder you'll deploy to, e.g. `apps/lic-backend`
  - **Application URL:** either a subdomain (`api.yourdomain.com`) or a path (`yourdomain.com/api`)
  - **Application startup file:** `src/app.js`
- Click **Create**, then in the app's **Environment variables** add (from `.env.example`):
  `NODE_ENV=production`, `DB_HOST=localhost`, `DB_PORT=3306`, `DB_USER`, `DB_PASSWORD`,
  `DB_NAME`, `JWT_SECRET` (long random), `JWT_EXPIRES_IN=6h`,
  `CORS_ORIGIN=https://yourdomain.com`, `FRONTEND_URL=https://yourdomain.com`,
  `PRODUCTION_URL=https://yourdomain.com`, and `MAIL_*` if you want reset emails.
- Note the **Application root** path — that's your `CPANEL_BACKEND_DIR` below.
- The app auto-creates `uploads/` (documents) outside the web root. Passenger reloads
  when `tmp/restart.txt` changes — the workflow touches it after each upload.

### 3. Frontend docroot
- Decide where the site lives:
  - **Subdomain split (like Moi):** site on `yourdomain.com` (docroot `public_html`),
    API on `api.yourdomain.com`. Set repo variable `API_URL=https://api.yourdomain.com/api`.
  - **Single domain:** site on `public_html`, API mounted at `yourdomain.com/api`
    (set the Node app's Application URL to `/api`). Leave `API_URL` unset — the app
    uses the committed default `/api` (same origin).
- The docroot folder path is your `CPANEL_FRONTEND_DIR` below (e.g. `public_html`).
- `.htaccess` (SPA routing + security headers) is built into the bundle automatically.

### 4. SSH access
- cPanel → **SSH Access** → generate/authorize a key pair. Download the **private** key.
- Confirm the SSH **port** (often 22, sometimes a custom port).

---

## GitHub setup (one time)

1. Create a GitHub repo and push this project:
   ```bash
   git remote add origin git@github.com:<you>/lic-agent-app.git
   git push -u origin main
   ```
2. Repo → **Settings → Secrets and variables → Actions**:

   **Secrets:**
   | Name | Value |
   |---|---|
   | `CPANEL_HOST` | your server host (e.g. `server123.web-hosting.com` or your domain) |
   | `CPANEL_USER` | your cPanel username |
   | `CPANEL_SSH_KEY` | the **private** SSH key (full text, including header/footer lines) |
   | `CPANEL_SSH_PORT` | SSH port (omit or set `22` if default) |

   **Variables:**
   | Name | Value |
   |---|---|
   | `CPANEL_BACKEND_DIR` | backend Application root, relative to your cPanel home (e.g. `apps/lic-backend`) |
   | `CPANEL_FRONTEND_DIR` | frontend docroot, relative to home (e.g. `public_html`) |
   | `API_URL` | *(optional)* absolute API URL if API is on a different host, e.g. `https://api.yourdomain.com/api` |

---

## Deploying

- **Automatic:** push to `main`. Backend changes deploy the backend; frontend changes
  deploy the frontend (path-filtered).
- **Manual:** repo → **Actions** → pick a workflow → **Run workflow**.

First deploy checklist: DB imported + seeded ✅, Node app created & env vars set ✅,
secrets/variables added ✅, then run **both** workflows once from the Actions tab.

---

## Safety notes

- The backend upload **never uses `--delete`** and **excludes `uploads/` and `.env`**, so
  live customer documents and server credentials are never wiped by a deploy.
- The frontend upload uses `--delete` — safe, because that docroot holds only static
  build assets (no uploads, no server code).
- Documents remain private: stored outside the web root, served only through the
  authenticated `/api/documents/:id/file` endpoint.

## Backups (recommended)

cPanel → **Cron Jobs**, e.g. nightly:
```bash
mysqldump -u <dbuser> -p'<dbpass>' <dbname> | gzip > ~/backups/lic_db_$(date +\%F).sql.gz
tar -czf ~/backups/lic_uploads_$(date +\%F).tar.gz -C ~/apps/lic-backend uploads
```
Keep backups outside `public_html` and prune old ones.
