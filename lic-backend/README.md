# Moi Backend v2

Node.js + Express REST API for Moi App.
Connects to your **existing** MariaDB — zero schema changes for Phase 1.

## Setup

```bash
cd moi-backend
npm install

# Copy env template and fill in your DB credentials
cp .env.example .env
# Edit .env with your actual values

# Run in dev (auto-restarts on file change)
npm run dev

# Run in production via PM2
pm2 start ecosystem.config.js --env production
```

## API Endpoints — Phase 1 (Auth)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | Public | Login with phone_no + password → JWT (6h) |
| GET | `/api/auth/me` | JWT | Get current user profile |
| POST | `/api/auth/logout` | JWT | Logout (client clears token) |
| PUT | `/api/auth/change-password` | JWT | Change password |
| POST | `/api/auth/forgot-password` | Public | Send OTP to email |
| POST | `/api/auth/reset-password` | Public | Reset password with OTP |
| GET | `/health` | Public | Health check |

## Login Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expires_in": "6h",
    "user": {
      "user_id": 1,
      "name": "Sudhan",
      "phone_no": "9876543210",
      "user_type": 1,
      "role_label": "Admin",
      "home_route": "/admin/dashboard"
    }
  }
}
```

## Role Types (from existing DB)

| user_type | Role | Home Route |
|-----------|------|------------|
| 1 | Admin | /admin/dashboard |
| 2 | SubAdmin | /sub-admin/dashboard |
| 3 | Writer | /writer/home |
| 4 | Customer | /customer/home |

## Bcrypt Migration (when ready)

Set `BCRYPT_ENABLED = true` in `src/modules/auth/auth.service.js`
after running the password migration script on your DB.
