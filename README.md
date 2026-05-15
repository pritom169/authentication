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

### Test Users (pre-configured)

| User | Password | Role |
|------|----------|------|
| user@demo.com | password | user |
| admin@demo.com | password | admin |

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
