# OAuth + OpenID Connect + Keycloak Authentication Demo

Full-stack authentication demo with **OAuth 2.0**, **OpenID Connect**, and **Keycloak**.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, TypeScript, Tailwind CSS |
| Backend | Express.js, TypeScript |
| Auth Provider | Keycloak 26 |
| Database | PostgreSQL 16 |
| Infrastructure | Docker Compose, Dev Containers |

## Architecture

```
Browser → Next.js (NextAuth) → Keycloak (OIDC Authorization Code + PKCE)
                ↓
        Express API (JWT validation via JWKS)
                ↓
        Keycloak (Token Introspection RFC 7662)
```

**Key design**: Access tokens never reach the browser. Next.js server-side holds the session and forwards tokens to the Express API as Bearer tokens.

## Features

- **Authorization Code + PKCE** — Secure OIDC flow via Keycloak
- **Role-Based Access Control** — Keycloak realm roles (`user`, `admin`) enforced on backend
- **User Profile** — OIDC claims display (name, email, roles)
- **Token Refresh** — Silent access token refresh via refresh tokens
- **Token Introspection** — RFC 7662 introspection via Keycloak endpoint
- **Protected API** — Express resource server validates JWTs via Keycloak JWKS

## Quick Start

### Prerequisites

- Docker and Docker Compose

### Run

```bash
docker compose up --build
```

This starts 4 services:
- **PostgreSQL** on port 5432
- **Keycloak** on port 8080 (admin console: admin/admin)
- **Backend API** on port 4000
- **Frontend** on port 3000

### Identities & Credentials

All identities below are seeded automatically from [keycloak/realm-export.json](keycloak/realm-export.json) on first startup — no manual setup required.

**Application users** (realm `auth-demo`):

| Username / Email | Password | Name | Realm Roles |
|------------------|----------|------|-------------|
| `user@demo.com` | `password` | Demo User | `user` |
| `admin@demo.com` | `password` | Demo Admin | `admin`, `user` |

**Keycloak admin console** (http://localhost:8080):

| Username | Password | Purpose |
|----------|----------|---------|
| `admin` | `admin` | Master realm administrator (manage realms, users, clients) |

**OIDC client** (used by the frontend):

| Field | Value |
|-------|-------|
| Realm | `auth-demo` |
| Client ID | `auth-demo-frontend` |
| Client type | Confidential (`directAccessGrants` + `standardFlow` enabled) |
| Client secret | `super-secret-key-12345` |
| Redirect URI | `http://localhost:3000/*` |

> ⚠️ These are demo credentials checked into the repo for local use only. Never reuse them in any deployed environment.

## Endpoints

### Frontend (http://localhost:3000)

| Page | Description | Access |
|------|-------------|--------|
| `/` | Landing page | Public |
| `/dashboard` | Dashboard with API data | Authenticated |
| `/profile` | OIDC claims + token introspection | Authenticated |
| `/admin` | Admin dashboard | Admin role |

### Backend API (http://localhost:4000)

| Endpoint | Description | Auth |
|----------|-------------|------|
| `GET /api/health` | Health check | None |
| `GET /api/public/message` | Public message | None |
| `GET /api/profile` | User profile from JWT | Bearer token |
| `GET /api/admin/dashboard` | Admin stats | Bearer token + admin role |
| `GET /api/admin/settings` | System settings | Bearer token + admin role |
| `GET /api/introspect` | Token introspection demo | Bearer token |

### Keycloak (http://localhost:8080)

- Admin console: `admin` / `admin`
- Realm: `auth-demo`
- Client: `auth-demo-frontend`

## Verifying the Setup

Use these steps to confirm the project is working end-to-end after `docker compose up --build`.

### 1. Confirm services are healthy

```bash
docker compose ps                                  # all 4 services should be "running"/"healthy"
curl http://localhost:4000/api/health              # → { "status": "ok" }
curl http://localhost:4000/api/public/message      # public endpoint, no auth required
```

Open http://localhost:8080 and sign in to the Keycloak admin console with `admin` / `admin`, then switch to the **auth-demo** realm to inspect the seeded users, roles, and client.

### 2. Verify the login flow in the browser

1. Open http://localhost:3000 and click **Sign in** — you are redirected to Keycloak.
2. Log in as **`user@demo.com` / `password`**.
3. Visit `/dashboard` (loads data from the protected API) and `/profile` (shows your OIDC claims and a token introspection result).
4. Visit `/admin` — access should be **denied** for the `user` role.
5. Sign out, then sign back in as **`admin@demo.com` / `password`** and confirm `/admin` is now accessible.

### 3. Verify the protected API directly (curl)

Because the client has direct access grants enabled, you can request a token straight from Keycloak and exercise the backend without the browser.

```bash
# Request an access token for the regular user
TOKEN=$(curl -s http://localhost:8080/realms/auth-demo/protocol/openid-connect/token \
  -d grant_type=password \
  -d client_id=auth-demo-frontend \
  -d client_secret=super-secret-key-12345 \
  -d username=user@demo.com \
  -d password=password \
  | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')

# Authenticated profile endpoint — succeeds
curl -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/profile

# Admin-only endpoint with a non-admin token — returns 403 Forbidden
curl -i -H "Authorization: Bearer $TOKEN" http://localhost:4000/api/admin/dashboard
```

To verify RBAC from the other side, repeat the token request with `username=admin@demo.com` and confirm `/api/admin/dashboard` now returns `200 OK`.

> Tip: paste the value of `$TOKEN` into [jwt.io](https://jwt.io) to inspect the claims, or call `GET /api/introspect` with the bearer token to see the RFC 7662 introspection response from Keycloak.

## Project Structure

```
authentication/
├── docker-compose.yml          # All 4 services
├── .devcontainer/              # VS Code dev container
├── keycloak/
│   └── realm-export.json       # Auto-imported realm config
├── backend/
│   └── src/
│       ├── middleware/
│       │   ├── auth.middleware.ts   # JWT validation via JWKS
│       │   └── rbac.middleware.ts   # Role-based access control
│       └── routes/
│           ├── profile.routes.ts   # Protected profile endpoint
│           ├── admin.routes.ts     # Admin-only endpoints
│           └── introspect.routes.ts # Token introspection
└── frontend/
    ├── lib/
    │   ├── auth.ts             # NextAuth config (Keycloak provider)
    │   └── api.ts              # Authenticated fetch helper
    ├── middleware.ts            # Route protection
    └── app/
        ├── dashboard/          # Protected dashboard
        ├── profile/            # OIDC claims display
        └── admin/              # Admin-only page
```
