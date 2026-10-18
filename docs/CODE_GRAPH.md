# MHS2 — Code & Feature Dependency Graph

> **Purpose:** A living map of every feature, method, its calling parameters, and where it is used — so that any future change can be made surgically (change one node, trace and update only its affected edges).
> **Generated from source scan:** `packages/*`, `server/src`, `docs/*`
> **Last updated:** 2026-10-17

---

## 1. System Architecture (Top Level)

```mermaid
flowchart TB
  subgraph FRONTEND["Frontend — 4 SPAs (Vite + React 18 + Tailwind)"]
    SA["Super Admin SPA<br/>:5173 / :3001"]
    AD["Admin SPA<br/>:5174 / :3002"]
    ST["Staff SPA<br/>:5176 / :3003"]
    CU["Customer SPA (public portal)<br/>:5177 / :3004"]
    SH["@mhs/shared<br/>Atomic UI library"]
    SA --- SH
    AD --- SH
    ST --- SH
    CU --- SH
  end

  subgraph BACKEND["Backend — Express (shared code, 4 panel apps)"]
    SAAPI["Super Admin API<br/>createApp('super-admin')"]
    ADAPI["Admin API<br/>createApp('admin')"]
    STAPI["Staff API<br/>createApp('staff')"]
    CUAPI["Customer API<br/>createApp('customer')"]
    MW["Shared Middleware Pipeline"]
    SVC["Shared Services (singletons)"]
    MODELS["42 Mongoose Models + tenantPlugin"]
  end

  DB[("MongoDB 7 — tenant isolation via orgId")]

  SA --> SAAPI
  AD --> ADAPI
  ST --> STAPI
  CU --> CUAPI
  SAAPI & ADAPI & STAPI & CUAPI --> MW
  MW --> SVC
  SVC & MW --> MODELS
  MODELS --> DB
```

---

## 2. Monorepo Package Map

| Package | Name | Role | Entry point |
|---|---|---|---|
| `packages/shared` | `@mhs/shared` | Reusable UI atoms/molecules/templates + theme + utils | `src/index.ts` |
| `packages/super-admin` | `@mhs/super-admin` | Platform owner panel | `src/main.tsx` → `src/App.tsx` |
| `packages/admin` | `@mhs/admin` | Hospital admin panel | `src/main.tsx` → `src/App.tsx` |
| `packages/staff` | `@mhs/staff` | Doctors/nurses/staff panel | `src/main.tsx` → `src/App.tsx` |
| `packages/customer` | `@mhs/customer` | Patient/public portal | `src/main.tsx` → `src/App.tsx` |
| `server` | `@mhs/server` | Express backend (4 apps) | `src/index.ts` |

**Build orchestration:** `turbo.json` (tasks: build/dev/lint/typecheck/test/clean) + `pnpm-workspace.yaml`.


---

## 3. Frontend Panels — Route → Page → Dependencies Graph

### 3.1 Customer Panel (`packages/customer`) — the public-facing website

```mermaid
flowchart LR
  main["main.tsx → <App/>"] --> app["App.tsx<br/>BrowserRouter"]
  app --> Login["/login → LoginPage"]
  app --> Dash["/dashboard → DashboardPage"]
  app --> Prof["/profile → ProfilePage"]
  app --> Rep["/reports → ReportsPage"]
  app --> Apt["/appointments → AppointmentsPage"]
  app --> Bills["/bills → BillsPage"]
  app --> Fam["/family → FamilyPage"]
  app --> Fac["/facilities → FacilitiesPage"]
  app --> Hist["/history → MedicalHistoryPage"]
  app --> Ref["/referrals → ReferralsPage"]
  app --> Root["/ → Navigate → /dashboard"]

  subgraph deps["Shared dependencies"]
    client["api/client.ts (axios /api)"]
    auth["store/auth.ts (zustand useAuthStore)"]
    shell["layout/CustomerShell.tsx"]
  end
  Login --> client
  Login --> auth
  Apt --> client
  Apt --> shell
  Dash & Prof & Rep & Bills & Fam & Fac & Hist & Ref --> client
  Dash & Prof & Rep & Bills & Fam & Fac & Hist & Ref --> shell
```

**Customer routes table:**

| Route | Page | Key methods | API calls (via `apiClient`) |
|---|---|---|---|
| `/login` | `LoginPage.tsx` | `handleSendOTP(e)`, `handleVerifyOTP(e)` | `POST /auth/send-otp`, `POST /auth/verify-otp` |
| `/dashboard` | `DashboardPage.tsx` | — | profile/appointment aggregates |
| `/profile` | `ProfilePage.tsx` | — | `GET/PUT /profile` |
| `/reports` | `ReportsPage.tsx` | — | `GET /reports`, `GET /prescriptions` |
| `/appointments` | `AppointmentsPage.tsx` | `fetchAppointments()`, `handleBook(e)`, `handleCancel(id)` | `GET/POST/DELETE /appointments` |
| `/bills` | `BillsPage.tsx` | — | `GET /bills` |
| `/family` | `FamilyPage.tsx` | — | `GET/POST /family` |
| `/facilities` | `FacilitiesPage.tsx` | — | `GET /facilities`, `GET /hospitals` |
| `/history` | `MedicalHistoryPage.tsx` | — | `GET /history`, `GET /prescriptions` |
| `/referrals` | `ReferralsPage.tsx` | — | `GET/POST /referrals` |

> ⚠️ **Note:** Customer SPA has **no public marketing/landing site and no contact form** today. "Send message", "contact form", "sitemap", "SEO meta", and "link-preview image" requirements imply **adding a public surface + contact flow** — see §10.

### 3.2 Shared per-panel boilerplate (identical across all 4 panels)

| File | Responsibility | Key exports/methods |
|---|---|---|
| `main.tsx` | Mounts `<App/>` under `#root` in StrictMode | `ReactDOM.createRoot(...)` |
| `App.tsx` | `<BrowserRouter>` + `<Routes>` | default `App()` |
| `index.css` | Tailwind layers + dark theme | — |
| `api/client.ts` | `axios.create({ baseURL:'/api' })`; request interceptor injects JWT from `localStorage`; 401 → redirect `/login` | default `apiClient` |
| `store/auth.ts` | Zustand: `token`, `user`, `login()`, `logout()`, `checkSession()` | `useAuthStore` |
| `components/ErrorBoundary.tsx` | React error boundary | `ErrorBoundary` |
| `index.html` | SPA shell; per-panel `<title>`, favicon | — |

### 3.3 Super Admin Panel (`packages/super-admin`) — routes

| Route | Page |
|---|---|
| `/login` | `LoginPage.tsx` (Firebase Remote Config) |
| `/dashboard` | `DashboardPage.tsx` |
| `/organisations` | `OrganisationsPage.tsx` |
| `/organisations/new` | `CreateOrgPage.tsx` |
| `/organisations/:id/edit` | `EditOrgPage.tsx` |
| `/feature-control` | `FeatureControlPage.tsx` |
| `/dynamic-forms` | `DynamicFormsPage.tsx` |
| `/form-designer` | `FormDesignerPage.tsx` |
| `/form-filler` | `FormFillerPage.tsx` |
| `/templates` | `TemplatesPage.tsx` |
| `/health` | `HealthPage.tsx` |
| `/interactions` | `InteractionsPage.tsx` |
| `/portal-selector` | `PortalSelector.tsx` |

### 3.4 Admin Panel (`packages/admin`) — page inventory

36 pages: Dashboard, Login, Admissions, Appointments, Attendance, Billing, BirthReports, Branches, Clinical, ConsultationPayments, DataSharing, DynamicFormDesigner/Filler/Page, Facilities, HospitalExpenses, Hr, Complaints, Policies, Inventory, Lab, Leaves, OperationReports, Patients, Payroll, Pharmacy, PurchaseOrders, Radiology, RBAC, Reports, Rooms, Settings, Suppliers, Vaccination, WardSupply. Layout: `components/layout/DashboardShell.tsx`.

### 3.5 Staff Panel (`packages/staff`) — page inventory

19 pages: Dashboard, Login, ApprovalQueue, Attendance, BedOccupancy, BirthReports, Comparison, ConsultationPayments, DynamicFormFiller, Leave, MedicalHistory, OperationReports, Patients, PharmacyInventory, Profile, Reimbursement, Visits. Layout: `components/layout/DashboardShell.tsx`.

---

## 4. Shared UI Library (`@mhs/shared`) — Component & Method Graph

Exports from `packages/shared/src/index.ts`:

```mermaid
flowchart TB
  idx["src/index.ts"] --> B["Button / buttonVariants"]
  idx --> I["Input"]
  idx --> G["GlassPanel"]
  idx --> Bg["Badge"]
  idx --> DT["DataTable"]
  idx --> SK["Skeleton / SkeletonTable / SkeletonCard"]
  idx --> ES["EmptyState"]
  idx --> ET["ErrorToast"]
  idx --> DS["DashboardShell"]
  idx --> CN["cn()"]
  idx --> TC["tailwindConfig"]
  idx --> CSV["exportToCSV()"]
  B --> CN
  I --> CN
  G --> CN
  Bg --> CN
  DT --> CN
  DS --> CN
```

### 4.1 Component method/prop signatures

| Component | Signature / Params | Used by |
|---|---|---|
| `Button` | `forwardRef<HTMLButtonElement, ButtonProps>`; `variant? (primary\|secondary\|ghost\|danger\|success\|icon)`, `size? (xs\|sm\|md\|lg\|xl)`, `fullWidth?`, `loading?`, `leftIcon?`, `rightIcon?` | all panels |
| `buttonVariants` | `cva(base, { variants, defaultVariants })` | `Button`, custom links |
| `Input` | `forwardRef<HTMLInputElement, InputProps>`; `label?`, `error?`, `helperText?`, `leftIcon?`, `rightIcon?`, `id?` + native attrs | all forms |
| `GlassPanel` | `children`, `variant? (light\|medium\|heavy)`, `interactive?`, `as? (div\|section\|article\|aside\|nav\|header\|footer)`, `onClick?` | cards/modals |
| `Badge` | `children`, `variant? (success\|error\|warning\|info\|neutral\|critical\|high\|medium\|low)`, `size? (sm\|md\|lg)`, `dot?` | status indicators |
| `DataTable<T>` | `columns: DataTableColumn<T>[]`, `data: T[]`, `keyField`, `isLoading?`, `emptyMessage?`, `onRowClick?`, `selectedId?`, `sortColumn?`, `sortDirection?`, `onSort?` | list pages |
| `DataTableColumn<T>` | `{ key, header, accessor(row)=>node, sortable?, className?, headerClassName? }` | `DataTable` |
| `Skeleton` | `{ lines?, width?, height? }` | loading states |
| `SkeletonTable` | `{ rows?, cols? }` | table loading |
| `SkeletonCard` | `{}` | card loading |
| `EmptyState` | `{ icon?, title, description?, actionLabel?, onAction? }` | empty lists |
| `ErrorToast` | `{ message, onRetry?, onDismiss?, autoDismiss? }` | error feedback |
| `DashboardShell` | `{ logo?, breadcrumbs?, topBarActions?, profileSection?, sidebar, children, impersonationBanner?, accentColor?, collapsible? }` | admin/staff shells |
| `cn(...inputs)` | `ClassValue[]` → `string` (clsx + tailwind-merge) | everything |
| `exportToCSV(filename, rows)` | `(string, Record<string,any>[])` | CSV export |

---

## 5. Server — Middleware Pipeline & Method Signatures

### 5.1 Request pipeline (order matters)

```mermaid
flowchart TB
  REQ["HTTP Request"] --> H["helmet (CSP, HSTS)"]
  H --> CORS["cors"]
  CORS --> JSON["express.json / urlencoded"]
  JSON --> MORG["morgan logging"]
  MORG --> STATIC["/public static"]
  STATIC --> HEALTH["GET /health"]
  HEALTH --> RATE["rate-limiters (per-route)"]
  RATE --> AUTH["authMiddleware(panel)"]
  AUTH --> MON["apiMonitorMiddleware(panel)"]
  MON --> ARCH["archiveMiddleware"]
  ARCH --> TEN["tenantMiddleware"]
  TEN --> RBAC["requirePermission(module,sub,action)"]
  RBAC --> THEME["themeMiddleware"]
  THEME --> HANDLER["Route handler"]
  HANDLER --> ERR["Global error handler"]
```

### 5.2 Middleware signatures & params

| Middleware | Signature | Params | Behavior |
|---|---|---|---|
| `createApp` | `createApp(panelName, routes)` | `panelName: string`, `routes: (app)=>void` | builds Express app + all middleware |
| `startApp` | `startApp(panelName, app, port)` | `panelName, app, port` | `app.listen(port)` |
| `authMiddleware` | `authMiddleware(panel)` → handler | `panel: string` | verifies Bearer JWT, checks `aud === panel`, sets `req.user` |
| `optionalAuthMiddleware` | `optionalAuthMiddleware(panel)` | `panel` | attaches user if token valid, never rejects |
| `generateToken` | `generateToken(payload)` | `{userId, organizationId, branchId?, userType, isSuperAdmin?, roles?, panel, impersonatedBy?, expiresIn?}` | signs JWT with `aud` claim |
| `tenantMiddleware` | `tenantMiddleware(req,res,next)` | — | rejects non-SA without `organizationId` |
| `branchScopingMiddleware` | `branchScopingMiddleware(req,res,next)` | — | validates branch access |
| `requirePermission` | `requirePermission(module, subModule, action)` | `module: string`, `subModule: string\|null`, `action: read\|write\|update\|delete` | async RBAC check |
| `archiveMiddleware` | `archiveMiddleware(req,res,next)` | — | converts DELETE → PATCH `isArchived:true` (non-SA) |
| `archivedAccessMiddleware` | `archivedAccessMiddleware(req,res,next)` | — | guards `?includeArchived=true` |
| `apiMonitorMiddleware` | `apiMonitorMiddleware(panel)` | `panel` | records hits to ring buffer |
| `themeMiddleware` | `themeMiddleware(req,res,next)` | — | injects org branding to `req.theme` |
| `authRateLimiter` | `rateLimit({...})` | — | auth brute-force limit |
| `apiRateLimiter` | `rateLimit({...})` | — | general API limit |
| `pdfRateLimiter` | `rateLimit({...})` | — | PDF limit |

### 5.3 `AuthRequest` user context (populated by `authMiddleware`)

```ts
req.user = {
  userId, organizationId, branchId,
  userType: 'super_admin'|'owner'|'admin'|'staff'|'customer',
  isSuperAdmin, roles, impersonatedBy?, isImpersonating?, panel
}
```


---

## 6. Server Services (singleton classes) — Method Signatures

| Service | Method | Params → Returns | Used by |
|---|---|---|---|
| `otpService` | `sendOtp(contact, contactType)` | `(string, 'phone'\|'email')` → `{success, expiresIn}` | customer auth |
| `otpService` | `verifyOtp(contact, otpAttempt)` | `(string, string)` → `boolean` | customer auth |
| `otpService` | `sendSms(phone, otp)` (private) | `(string, string)` | internal |
| `otpService` | `sendEmail(email, otp)` (private) | `(string, string)` | internal |
| `organizationService` | `createOrganization(input, createdBy)` | `(CreateOrganizationInput, string)` | SA org controller |
| `organizationService` | `listOrganizations(filters)` | `{status?, search?, page?, perPage?}` | SA org controller |
| `organizationService` | `getOrganization(orgId)` | `(string)` (decrypts owner email) | SA org controller |
| `organizationService` | `updateOrganization(orgId, input, updatedBy)` | `(string, UpdateOrganizationInput, string)` | SA org controller |
| `organizationService` | `changeStatus(orgId, input, changedBy)` | `(string, ChangeOrganizationStatusInput, string)` | SA org controller |
| `organizationService` | `computeNextBillingDate(mode, fromDate?)` (private) | `(string, Date?)` → `Date` | internal |
| `impersonationService` | `impersonateUser(targetUserId, superAdminId, targetPanel, ip?)` | `(string,string,'admin'\|'staff'\|'customer',string?)` → `{token, targetUser}` | SA controller |
| `impersonationService` | `exitImpersonation(targetUserId, superAdminId)` | `(string,string)` | SA controller |
| `auditService` | `logAuditEvent(event)` | `AuditEvent` | all mutations |
| `auditService` | `auditFromRequest(req, action, collection, documentId, changes?, metadata?)` | `(req, string, string, string, {before,after}?, Record?)` | controllers |
| `apiMonitor` | `record(hit)`, `getEndpointStats()`, `query({...})`, `getPanelSummary()`, `clear()` | ring-buffer monitor | middleware/SA |
| `pdfService` / `pdfQueueService` | (planned) PDF generation | — | reports |

**`AuditEvent` shape:** `{ action, collection, documentId, organizationId, userId, impersonatedBy?, changes?, metadata?, ipAddress?, userAgent? }`

---

## 7. Mongoose Models & Tenant Plugin

42 models under `server/src/shared/models/`. Common plugin:

```mermaid
classDiagram
  class tenantPlugin {
    +organizationId: ObjectId (indexed)
    +branchId: ObjectId
    +isArchived: boolean
    +archivedBy: ObjectId
    +archivedAt: Date
    +pre(/^find/) exclude isArchived=false
    +pre(countDocuments) exclude isArchived=false
    +index(organizationId,isArchived)
    +index(organizationId,branchId)
  }
  class Patient
  class User
  class Organization
  class Appointment
  class BillingInvoice
  class Observation
  class Prescription
  class Visit
  Patient --> tenantPlugin
  Appointment --> tenantPlugin
  BillingInvoice --> tenantPlugin
```

**Full model list:** `admission, appointment, attendance, audit-log, billing-invoice, birth-report, branch, clinical-note, consultation-payment, data-sharing-policy, dictionary, doctor, drug, dynamic-form-template, employee, facility, hospital-expense, hr-complaint, hr-policy, inventory-item, lab-test, leave, medical-history, notification, observation, operation-report, organization, otp, patient, payroll, prescription, purchase-order, radiology-order, rbac-role, reimbursement, report-template, room, supplier, user, vaccination, visit, ward-requisition`.

**Encryption utilities** (`utils/encryption.ts`): `generateOrgSalt()`, `encryptSaltWithMasterKey()`, `decryptSaltWithMasterKey()`, `hashField()`, `encryptField()`, `decryptField()`.


---

## 8. API Surface Map (per panel)

| Panel | Auth endpoint | Key resource endpoints |
|---|---|---|
| Super Admin | `POST /api/auth/login` | `/api/organizations` CRUD, `/api/upload/organization-image`, `/api/impersonate`, `/api/health/*` |
| Admin | `POST /api/auth/login` | 26 controllers (admission, appointment, billing, branch, clinical, dictionary, facility, hr, inventory, lab, notification, patient, pharmacy, prescription, radiology, rbac, report, supplier, vaccination, ward-supply, …) |
| Staff | `POST /api/auth/login` | observation, patient, visit |
| Customer | `POST /api/auth/request-otp`, `POST /api/auth/verify-otp` | `/api/profile`, `/api/appointments`, `/api/reports`, `/api/prescriptions`, `/api/bills`, `/api/family`, `/api/history`, `/api/facilities`, `/api/hospitals`, `/api/referrals` |

**Standard response envelope** (all endpoints):
```ts
{ success: boolean, data: any, error?: { code: string, message: string } }
```

---

## 9. Key Data Flows (examples)

### 9.1 Customer OTP login
```mermaid
sequenceDiagram
  participant UI as LoginPage
  participant AX as apiClient
  participant C as customerAuthController
  participant O as otpService
  participant DB as MongoDB
  UI->>AX: POST /auth/request-otp {contact}
  AX->>C: requestOtp(req,res)
  C->>O: sendOtp(contact, type)
  O->>DB: Otp.create(hash, TTL)
  O-->>UI: {success, expiresIn}
  UI->>AX: POST /auth/verify-otp {contact, otp}
  C->>O: verifyOtp(contact, otp)
  O-->>C: boolean
  C->>C: generateToken(payload)
  C-->>UI: {token, user}
  UI->>UI: useAuthStore.login(token,user)
```

### 9.2 Book appointment
```mermaid
sequenceDiagram
  participant UI as AppointmentsPage
  participant AX as apiClient
  participant API as customer/index.ts
  participant DB as MongoDB
  UI->>UI: handleBook(e)
  UI->>AX: POST /appointments {doctorId, date, time, reason}
  AX->>API: (authMiddleware → tenantMiddleware)
  API->>DB: Appointment.create
  DB-->>UI: {success:true}
  UI->>UI: fetchAppointments()
```

---

## 10. Gap Analysis — Where the 25 requirements land

| Requirement | Current state | Target layer |
|---|---|---|
| Privacy/Terms/Refund/Cookie policies | ❌ none | new public pages (customer panel) |
| Cookie consent banner | ❌ none | shared layout / customer shell |
| Form consents + age consent | ❌ none (no contact form exists) | new contact form + appointments |
| Offline caching / PWA / service worker | ❌ none | Vite PWA plugin per panel |
| Custom 404 | ❌ only `<Navigate to="/dashboard">` | per-panel App.tsx |
| Per-section page titles | ⚠️ static per `index.html` | router title hook |
| Meta description / OG preview image / sitemap | ❌ none | public surface + server static |
| Alt text / ARIA / keyboard nav / contrast | ⚠️ partial (some `aria-*`) | shared components + pages |
| SOLID / MVVM / pure atomic / HOFs | ⚠️ partial (atomic components exist; pages are monolithic) | refactor |
| Success/Error/Failure models + animations | ⚠️ `ErrorToast` exists; no unified result model | shared models |
| Local data file + offline DB + transactions | ❌ none | server + client data layer |
| Third-party SDK audit | ⚠️ firebase-admin (SA), Twilio/SendGrid (OTP) | document |

---

> **How to use this graph:** When changing a feature, find its node above, follow the edges to every method/component it depends on, and update only those. E.g., changing "appointment booking" touches `AppointmentsPage.handleBook` → `apiClient` → `customer/index.ts POST /appointments` → `Appointment` model (tenantPlugin). Nothing else.

