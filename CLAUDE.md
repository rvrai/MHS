# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Ponytail Mode — ALWAYS ACTIVE (lazy senior dev)

The best code is the code never written. Follow this decision ladder for every task:

1. **Skip it** — Does this need to exist? (YAGNI)
2. **Reuse** — Is there existing code in this repo that already does this?
3. **Stdlib** — Does the standard library / native platform have this?
4. **Existing dep** — Is there an already-installed dependency that covers this?
5. **One line** — If one line suffices, write one line.
6. **Minimum** — Only then write the minimum that works.

**Rules:**
- No unrequested abstractions, interfaces, factories, or DTOs.
- No refactoring unless explicitly asked.
- No "while we're here" additions.
- Trust-boundary validation, error handling, security, and accessibility are never cut.
- `/ponytail lite|full|ultra` to switch intensity. Default: full.

## Project Overview

MHS (Medical Hospital System) — a white-label Hospital ERP monorepo. A single Express backend serves 4 distinct React frontend panels, each on its own port, sharing a MongoDB database with tenant isolation.

See `README.md` for the full project overview, panel comparison table, and links to all docs (`docs/PRD.md`, `docs/DESIGN.md`, `docs/SCHEMA.md`, `docs/IMPLEMENTATION_PLAN.md`, etc.).

## Essential Commands

```bash
# Install dependencies
pnpm install

# Development (all panels + server)
pnpm dev                    # all apps in parallel via Turbo

# Development (individual)
pnpm dev:sa                 # Super Admin only (Vite :5173 + server :3001)
pnpm dev:admin              # Admin only        (Vite :5174 + server :3002)
pnpm dev:staff              # Staff only        (Vite :5176 + server :3003)
pnpm dev:customer           # Customer only     (Vite :5177 + server :3004)
pnpm dev:server             # Server only (all 4 Express apps)

# Build, lint, typecheck (all packages via Turbo)
pnpm build
pnpm lint
pnpm typecheck

# Testing (server only — Jest with ts-jest)
pnpm test                   # runs all server tests
cd server && npx jest --testPathPattern="auth"    # single test file
cd server && npx jest --testNamePattern="should create"  # single test

# Database
pnpm migrate                # run migrations
pnpm migrate:down           # rollback migrations
cd server && pnpm seed      # seed data

# Docker
docker compose up -d        # start MongoDB + all 4 panels

# CI (GitHub Actions)
# .github/workflows/ci.yml — lint + typecheck + test (MongoDB service container) + build
```

## Architecture

### Monorepo Structure

```
mhs/
├── server/                  # @mhs/server — Express backend (4 panel apps, shared middleware/models)
├── packages/
│   ├── admin/               # @mhs/admin — Admin panel (Vite, port 5174)
│   ├── staff/               # @mhs/staff — Staff panel (Vite, port 5176)
│   ├── customer/            # @mhs/customer — Customer portal (Vite, port 5177)
│   ├── super-admin/         # @mhs/super-admin — Super Admin panel (Vite, port 5173)
│   └── shared/              # @mhs/shared — Shared UI components, theme, utilities
├── turbo.json               # Turborepo pipeline config
└── pnpm-workspace.yaml      # packages/* + server
```

### Backend: Multi-Panel Express Architecture

The server runs **4 independent Express applications** — one per panel — all sharing the same MongoDB connection. This provides logical separation without microservice overhead.

- `server/src/index.ts` — main entry; connects to MongoDB then starts all 4 panels
- `server/src/shared/app.ts` — `createApp(panelName, routes)` factory that configures an Express app with helmet, CORS, JSON parsing, morgan logging, static file serving, health check endpoint, and a global error handler
- Each panel app lives in `server/src/apps/{panel}/` with its own `index.ts` (route registration) and `*.controller.ts` files
- Controllers follow a plain-function pattern: `(req: AuthRequest, res: Response) => void`
- Ports: Super Admin 3001, Admin 3002, Staff 3003, Customer 3004

### Middleware Pipeline (applied in order)

1. **Rate Limiting** (`shared/middleware/rate-limiter.ts`) — login endpoints get `authRateLimiter` (20 req/15min); general API gets 100 req/min; PDF generation gets 10 req/min
2. **Auth** (`shared/middleware/auth.ts`) — JWT verification from `Authorization: Bearer <token>`. Attaches `req.user` with: `userId`, `organizationId`, `branchId`, `userType`, `isSuperAdmin`, `roles`, `panel`, plus impersonation context (`impersonatedBy`, `isImpersonating`). Token audience (`aud`) is panel-scoped — a token issued for `admin` is rejected on the `staff` panel
3. **Tenant Isolation** (`shared/middleware/tenant.ts`) — rejects any non-super-admin request missing `organizationId`. Fails closed to prevent cross-tenant data leaks
4. **Archive** (`shared/middleware/archive.ts`) — intercepts DELETE requests from non-super-admin users and transforms them into PATCH with `isArchived: true` (soft delete). Super Admin DELETE passes through for hard deletes

### Tenant Data Isolation

The Mongoose plugin `tenantPlugin` (`shared/models/plugins/tenant.plugin.ts`) is applied to every tenant-scoped model. It:
- Adds `organizationId`, `branchId`, `isArchived`, `archivedBy`, `archivedAt` fields to every schema
- Auto-scopes **all find/count queries** to exclude archived records (`isArchived: false`) unless `.setOptions({ includeArchived: true })` is explicitly passed
- Creates compound indexes on `{ organizationId, isArchived }` and `{ organizationId, branchId }`

### RBAC (Role-Based Access Control)

`requirePermission(module, subModule, action)` middleware checks that the user has the required permission via their assigned roles. Super Admin bypasses all checks. Permissions are the union of all roles assigned to the user — if ANY role grants the permission, access is allowed.

### Impersonation

Super Admin can impersonate any non-super-admin user via `ImpersonationService`. Issues a short-lived (15 min) JWT with `impersonatedBy` claim. All impersonated actions are dual-audit-logged. Impersonation cannot be chained.

### API Response Convention

All endpoints return: `{ success: boolean, data: any, error?: { code: string, message: string } }`

### Frontend: React + Vite SPA

Each panel is a standalone Vite SPA using:
- **React 18** with **React Router v6** (client-side routing)
- **Zustand** for state management
- **Axios** for API calls (with cookie-based auth — `withCredentials: true`)
- **Tailwind CSS 3** with a shared theme config from `@mhs/shared`
- **Lucide React** for icons

The `@mhs/shared` package exports reusable UI components: `Button`, `Input`, `GlassPanel`, `Badge` (atoms), `DataTable` (molecule), and `DashboardShell` (template). Also exports the `cn()` utility (tailwind-merge + clsx) and shared Tailwind config.

Frontend pages are organized by feature: `pages/patients/`, `pages/appointments/`, `pages/billing/`, etc.

**Important differences between panels:**
- **Admin** and **Super Admin** depend on `@mhs/shared` for reusable components and use Tailwind CSS via PostCSS build step
- **Staff** and **Customer** do NOT depend on `@mhs/shared` — they duplicate some components inline and load Tailwind via CDN (`<script src="https://cdn.tailwindcss.com">`), which means they cannot use the shared components that depend on build-time Tailwind classes
- Each panel has its own Vite dev server that proxies `/api` to its corresponding backend port (e.g., admin Vite :5174 proxies to Express :3002)
- Each panel stores its JWT in a differently-named localStorage key: `sa_token`, `admin_token`, `staff_token`, `customer_token`
- Each panel has its own Axios client in `src/api/client.ts` with a request interceptor that attaches the Bearer token and a 401 response interceptor that clears the token

### Database

- **MongoDB** via **Mongoose 8** with connection pooling (min 5, max 20)
- Models in `server/src/shared/models/` — Mongoose schemas using the tenant plugin
- Migrations in `server/migrations/` (custom runner, not a library)

### Authentication Flow

1. User logs in via panel-specific `/api/auth/login` (rate-limited)
2. Server returns JWT access token (8h expiry) + refresh token (7d expiry)
3. Frontend stores token and sends it in `Authorization: Bearer <token>` header
4. Auth middleware validates token, checks panel audience (`aud`), and attaches user context

### Key Environment Variables

See `server/src/config/env.ts` for full config. Critical vars: `MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `MASTER_ENCRYPTION_KEY` (AES-256-GCM), `FIREBASE_*` (optional — for Super Admin credential management via Firebase Remote Config), and port overrides (`PORT_SUPER_ADMIN`, `PORT_ADMIN`, etc.).
