# MHS — Medical Hospital System

> **White-Label Hospital ERP** built on the MERN stack (MongoDB, Express, React, Node.js) with TypeScript.

MHS is a multi-tenant SaaS platform enabling a Super Admin to onboard multiple independent hospital organizations, each with their own branches, staff, patients, billing, clinical workflows, and reporting — all from a single shared infrastructure with strict data isolation.

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│               MongoDB (Single Cluster)               │
│        Shared DB — Tenant Isolation via orgId        │
└──────────────────────┬──────────────────────────────┘
                       │
     ┌─────────────────┼─────────────────┬──────────────┐
     │                 │                 │              │
 Super Admin      Admin Panel      Staff Panel    Customer Panel
  (port 3001)      (port 3002)      (port 3003)     (port 3004)
 Full access      Org-scoped       Role-scoped     Self-scoped
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm 9+
- MongoDB 7.0+

### Development

```bash
# Clone and install
git clone <repo-url> mhs
cd mhs
pnpm install

# Copy environment config
cp .env.example .env

# Start all 4 panels
pnpm run dev

# Or start individual panels
pnpm run dev:sa       # Super Admin (port 3001)
pnpm run dev:admin    # Admin (port 3002)
pnpm run dev:staff    # Staff (port 3003)
pnpm run dev:customer # Customer (port 3004)
```

### Docker

```bash
docker compose up -d
```

### Running Tests

```bash
cd server && npx jest --verbose
cd server && npx jest --coverage
```

---

## Four Panels

| Panel | Port | Users | Key Features |
|---|---|---|---|
| **Super Admin** | 3001 | Platform Owner | Organization CRUD, subscription billing, impersonation, global templates, dynamic forms |
| **Admin** | 3002 | Hospital Owners & Admins | Branch management, RBAC, user management, analytics, HR, inventory |
| **Staff** | 3003 | Doctors, Nurses, Lab Techs, HR | Patient history, clinical observations, dynamic form filling, attendance, approvals |
| **Customer** | 3004 | Patients | OTP login, appointments, bills, documents, family linking, referrals |

---

## Key Features

- **Multi-Tenancy**: Single database with per-organization data isolation via `organizationId` + field-level encryption
- **Dynamic Clinical Forms**: Form builder with mathematical formulas, age/gender range sets, and conditional notes
- **Medical Dictionaries**: ICD-10/CCAM diagnosis and procedure coding
- **Impersonation**: Super Admin can log into any account for support
- **Archive-Only Delete**: Non-SA deletions are soft-deletes; only Super Admin can permanently delete
- **RBAC & Hierarchy**: Granular role-based permissions with organizational hierarchy and approval chains
- **Subscription Billing**: Monthly/Yearly/Lifetime/Per-User billing modes
- **Bed Occupancy**: Real-time Block→Room→Bed hierarchy with color-coded dashboard
- **Patient History Alerts**: Visual alert flags for allergies, chronic conditions, surgical history
- **OTP Authentication**: Customer login via SMS/Email OTP

---

## Project Structure

```
MHS/
├── server/                    # Express.js backend
│   └── src/
│       ├── apps/              # 4 panel apps (super-admin, admin, staff, customer)
│       ├── shared/            # Shared code
│       │   ├── middleware/    # Auth, tenant, archive, RBAC, rate-limiter
│       │   ├── models/        # Mongoose models (11 collections)
│       │   ├── services/      # Business logic (org, impersonation, audit, OTP, PDF)
│       │   ├── utils/         # Encryption, salt management
│       │   └── validators/    # Zod schemas
│       └── config/            # Environment, database
├── packages/
│   └── shared/                # @mhs/shared — Frontend library
│       └── src/
│           ├── components/    # Atomic design (atoms, molecules, templates)
│           └── theme/         # Tailwind config (dark glassmorphic)
├── docs/                      # Documentation (PRD, DESIGN, SCHEMA, etc.)
├── docker-compose.yml         # Local dev environment
└── Dockerfile                 # Multi-stage build
```

---

## Documentation

| Document | Description |
|---|---|
| [`docs/PRD.md`](docs/PRD.md) | Product Requirements Document — 47 features, 12 user stories |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Visual Design System — Dark glassmorphic, 38 design tokens |
| [`docs/SCHEMA.md`](docs/SCHEMA.md) | Database Schema — 37 collections, indexes, encryption |
| [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) | Implementation breakdown — 28 modules, 6 sprints |
| [`docs/RISK_ANALYSIS.md`](docs/RISK_ANALYSIS.md) | Risk assessment — 17 risks with mitigation |
| [`docs/QA_REPORT.md`](docs/QA_REPORT.md) | QA Report — 115 test cases |
| [`docs/TECH_LEAD_SIGN_OFF.md`](docs/TECH_LEAD_SIGN_OFF.md) | Security audit — 13 bugs found & fixed |
| [`.context/architecture-blueprint.md`](.context/architecture-blueprint.md) | Architecture — Data models, API contracts, FHIR |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Node.js, Express, TypeScript, Mongoose |
| **Database** | MongoDB 7.0+ |
| **Frontend** | React 18, Tailwind CSS (dark glassmorphic) |
| **Auth** | JWT + bcrypt + Firebase Remote Config (SA) |
| **Encryption** | SHA-256 + AES-256-GCM per-organization salt |
| **PDF** | Puppeteer (planned) |
| **OTP** | Twilio SMS + SendGrid Email |
| **CI/CD** | GitHub Actions → Docker |

---

## License

Proprietary — All rights reserved.
