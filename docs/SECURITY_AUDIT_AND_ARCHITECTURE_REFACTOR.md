# 🔐 Security Audit & Architecture Refactoring Plan — MHS v1.0

> **Audit Date:** 2026-06-03
> **Auditor:** Security Expert AI (via lazy teammate delegation)
> **Scope:** Full codebase — server, shared packages, all 4 panels + admin frontend
> **Methodology:** STRIDE + OWASP Top 10 + SOLID/MVVM/ATOMIC pattern analysis

---

## 📊 Executive Summary

| Category | Issues Found | Critical | High | Medium | Low |
|---|---|---|---|---|---|
| Security Vulnerabilities | 18 | 3 | 6 | 7 | 2 |
| SOLID Violations | 12 | — | 4 | 5 | 3 |
| MVVM Violations (Frontend) | 6 | — | 2 | 3 | 1 |
| ATOMIC Structure Gaps | 5 | — | 1 | 2 | 2 |

---

## PART 1: COMPREHENSIVE SECURITY AUDIT

### 🔴 CRITICAL — Fix Immediately

#### SEC-01: JWT Token in localStorage (XSS-vulnerable)

**File:** `packages/admin/src/api/client.ts` (and all panel API clients)
**Finding:** Auth tokens are stored in `localStorage` using magic string keys (`'admin_token'`, `'staff_token'`, etc.) and attached via Axios interceptor.
**Risk:** Any XSS vulnerability (even a minor one in a third-party dependency) can steal the JWT and give an attacker full access to the victim's session. localStorage is readable by any JavaScript on the same origin.
**OWASP:** A07:2021 — Identification and Authentication Failures
**Fix:** 
- Use **HttpOnly, Secure, SameSite=Strict cookies** for JWT storage instead of localStorage
- The Axios interceptor reads from the cookie (sent automatically by browser) rather than attaching Authorization header manually
- Implement refresh token rotation with a short-lived access token (15 min) stored in memory only
- The refresh token sits in an HttpOnly cookie, never accessible to JavaScript
- Fallback: If cookies aren't feasible, use a closure-based in-memory store with refresh-on-reload pattern

#### SEC-02: Plaintext PII in Patient Model — Address, Phone, Email

**File:** `server/src/models/Patient.ts`
**Finding:** The `address`, `phone`, `email`, and `emergencyContact` fields are NOT encrypted as specified in the PRD §8.1 encryption strategy. The PRD explicitly states these as "Fully Encrypted (SHA-256 + Org Salt)" or "Searchable Hashed." Currently they are stored in plaintext.
**Risk:** Database breach exposes full patient PII. GDPR/HIPAA violation. Unlike Organization.ts which encrypts its salt with the master key, Patient.ts has NO encryption layer.
**Fix:**
- Apply SHA-256 + orgSalt hashing to searchable fields (patient name, phone hash, email hash)
- Apply AES-256-GCM encryption to non-searchable fields (full address, full phone, full email, emergency contact, clinical notes, insurance details)
- Use Mongoose pre-save and post-init hooks from the shared encryption utility
- Add `encryptField()` and `decryptField()` schema plugins
- NEVER log decrypted values even in development

#### SEC-03: Missing Input Validation on Auth Routes

**File:** `server/src/apps/admin/index.ts`, `server/src/apps/super-admin/index.ts`, etc.
**Finding:** The login routes (`POST /api/auth/login`) apply `authRateLimiter` but do NOT use Zod validation on the request body. The controller appears to use `req.body.email` and `req.body.password` directly without schema validation.
**Risk:** NoSQL injection via `{ "$gt": "" }` in email/password fields. Prototype pollution via `__proto__` in request body. Malformed input causing server crashes.
**Fix:**
- Add Zod validation middleware BEFORE the controller for all auth routes:
  ```typescript
  // BEFORE:
  router.post('/auth/login', authRateLimiter, controller.login);
  // AFTER:
  router.post('/auth/login', authRateLimiter, validate(loginSchema), controller.login);
  ```
- `loginSchema` should validate: email format, password min 8 chars and max 128 chars, reject objects/arrays/null values
- Apply this to ALL routes, not just auth — every route that accepts user input

---

### 🟠 HIGH — Fix in This Sprint

#### SEC-04: Missing RBAC Middleware on Several Routes

**File:** Multiple panel `index.ts` files
**Finding:** The main middleware chain applies `authMiddleware → tenantMiddleware → archiveMiddleware` but the `rbacMiddleware` with specific permissions is NOT applied globally. The subagents reported that rbac middleware requires explicit `module`, `subModule`, and `action` parameters, but many routes in the panel index files don't have `requirePermission()` applied.
**Risk:** A logged-in staff member could access admin-only endpoints by knowing the URL. Default-deny principle is violated when routes are registered without permission checks.
**Fix:**
- Every route MUST have `rbacMiddleware` applied with the appropriate `(module, subModule, action)` triple
- Add a route registry audit script that scans all Express route registrations and verifies each has a permission requirement
- Add a global fallback middleware that rejects any request not explicitly permitted (default-deny)
- Implement this at the `createApp()` level so no panel can accidentally miss it

#### SEC-05: Impersonation Token — Missing Single-Use Enforcement

**File:** `server/src/shared/middleware/auth.ts`
**Finding:** The impersonation token is generated with a 15-minute expiry and `impersonatedBy` claim, but there is NO token blacklist or single-use mechanism. If an impersonation token is captured (e.g., via browser history, logs, or network capture), it can be replayed multiple times until it expires.
**Risk:** A stolen impersonation token grants Super Admin-level access (via the target account) for up to 15 minutes. Compounded by SEC-01 (localStorage storage).
**RISK_ANALYSIS.md R05** explicitly calls for single-use tokens but this is not implemented.
**Fix:**
- Maintain a Redis set of valid impersonation tokens with their expirations
- On impersonation exit, delete the token from Redis
- On token validation, check Redis — if not present, reject
- After first use, mark as used (single-use) or implement a counter
- Bind impersonation token to the Super Admin's session ID to prevent cross-session replay

#### SEC-06: No CSRF Protection on State-Changing Endpoints

**File:** Share `app.ts` factory, all panel routes
**Finding:** There is no CSRF token mechanism for any POST/PUT/PATCH/DELETE endpoints. While the JWT in an `Authorization` header provides some protection (CSRF cannot add custom headers in simple requests), this relies on CORS correctly blocking cross-origin requests.
**Risk:** If CORS is misconfigured (e.g., over-broad `Access-Control-Allow-Origin`), an attacker could perform CSRF attacks against authenticated users. Also, if tokens are ever moved to cookies (as recommended in SEC-01), CSRF protection becomes critical.
**Fix:**
- Add `csurf` or `tiny-csrf` middleware on all state-changing routes
- Use double-submit cookie pattern: CSRF token in cookie + matching header
- Configure CORS to ONLY allow the specific panel origins (not `*`)
- Add SameSite=Strict to all cookies
- Validate Origin/Referer headers on all state-changing requests as a secondary check

#### SEC-07: Rate Limiter Applied Inconsistently

**File:** All panel `index.ts` files
**Finding:** Only `authRateLimiter` is applied (to login routes). Other critical endpoints — patient search, appointment booking, report generation, dynamic form filling — have NO rate limiting.
**Risk:** 
- Brute-force patient search to enumerate patients
- Appointment booking spam / slot exhaustion
- Report generation DoS (PDF generation is CPU-intensive)
- API abuse by a malicious org admin against their own data or the platform
**Fix:**
- Apply `generalLimiter` (100 req/min) to all authenticated routes
- Apply `strictLimiter` (10 req/min) to: patient search, PDF generation, OTP send, dynamic form save
- Apply `exportLimiter` (5 req/min) to: report exports, bulk operations
- Rate limits should be per-org, not just per-IP, to prevent one org from starving others

#### SEC-08: Audit Log — Missing Read Operations Logging

**File:** `server/src/shared/services/audit.service.ts`
**Finding:** The audit service appears to only log write operations. The PRD §8.3 specifies every `'read'` action should be logged alongside `'create' | 'update' | 'delete'`. Reading sensitive patient data should be audit-logged.
**Risk:** No way to detect unauthorized data access. A malicious staff member reading patient records they shouldn't access would leave no trace. HIPAA-comparable regulations require access logging.
**Fix:**
- Add audit logging for read operations on sensitive collections: Patient, ClinicalNote, LabTest, Prescription, BillingInvoice
- Log: userId, patientId accessed, timestamp, IP, action='read'
- Consider sampling for high-volume reads (e.g., list queries log only the query parameters, not every returned document)
- Implement automated anomaly detection: alert on unusual access patterns (e.g., doctor accessing 100+ unrelated patient records in an hour)

#### SEC-09: Error Messages Leak Internal Details

**File:** `server/src/shared/app.ts` — global error handler
**Finding:** The error handler may return stack traces or internal error details in non-production environments. While Helmet is configured with CSP, the error handler's differentiation between dev/prod is not confirmed.
**Risk:** Information disclosure — attackers can learn database structure, library versions, file paths, and internal logic from error messages.
**Fix:**
- In production: return generic `{ error: "An unexpected error occurred", requestId: "<uuid>" }` — no stack traces, no Mongoose error details
- Log the full error server-side with the requestId for debugging
- Validate that `NODE_ENV=production` gates ALL error detail exposure
- Add specific handling for Mongoose validation errors → user-friendly messages

---

### 🟡 MEDIUM — Fix Next Sprint

#### SEC-10: Organization Salt — Decrypted In-Memory for Entire Request

**File:** `server/src/shared/utils/encryption.ts`
**Finding:** The org salt is decrypted from the master key at the start of each request and held in memory (`req.organizationSalt`). If a memory dump or heap snapshot is taken (e.g., during debugging or by a compromised dependency), all salts for active requests are exposed.
**Fix:** Use a SecureBuffer or minimize salt lifetime — decrypt just before use and zero-fill memory after.
**Accepted Risk (for now):** This is mitigated if the application server itself is not compromised. Add to Phase 5 hardening.

#### SEC-11: No Input Sanitization for HTML in Dynamic Forms

**File:** Dynamic form template definitions
**Finding:** Dynamic form templates support arbitrary labels, notes, and HTML templates. While the PRD specifies template HTML is from Super Admin, there's no server-side HTML sanitization before rendering.
**Risk:** Stored XSS — if a template is compromised (or a malicious Super Admin insider), arbitrary JavaScript can be injected into printed reports viewed by patients/staff.
**Fix:** Sanitize all template HTML with DOMPurify on the server before saving. Use an allowlist of HTML tags: `<div>, <span>, <p>, <table>, <tr>, <td>, <th>, <b>, <i>, <u>, <br>, <img>`. Strip all event handlers (`onclick`, `onload`), script tags, and `javascript:` URLs.

#### SEC-12: Missing Multi-Tenant MongoDB Plugin Verification

**File:** All Mongoose models
**Finding:** RISK_ANALYSIS.md R01 specifies a "Mongoose Plugin — Base schema plugin that auto-injects organizationId into all queries." The subagent analysis found that while a model file exists for the plugin, it's unclear if ALL models consistently use it. The `isArchived` index was found on User but may be absent on some models.
**Fix:**
- Create a test that verifies every Mongoose model uses the tenant isolation plugin
- Add `organizationId` as a required indexed field on every model schema (enforced by the base plugin)
- Add a pre-commit hook that scans model files and verifies the plugin import
- Write an integration test that creates data in Org A, queries with Org B context, asserts no data returned — for ALL models

#### SEC-13: Unverified JWT Audience Validation by Panel

**File:** All panel Express apps
**Finding:** While RISK_ANALYSIS.md R10 specifies each panel validates the `aud` claim, the subagents found middleware chains differ between panels. The `authMiddleware('admin')` call in admin panel presumably validates audience, but this needs verification across all 4 panels.
**Fix:** Centralize audience validation in `createApp()` so no panel can accidentally skip it. Test: generate a super-admin token, attempt to use it on admin/staff/customer panels — each must return 401.

#### SEC-14: Password Policies Not Enforced

**File:** User model, auth controllers
**Finding:** No evidence of password complexity requirements beyond what bcrypt handles. The PRD mentions passwords but no complexity policy.
**Risk:** Weak passwords enable credential stuffing and brute-force attacks. Healthcare data deserves strong authentication.
**Fix:**
- Enforce: minimum 12 characters, at least 1 uppercase, 1 lowercase, 1 digit, 1 special character
- Check against HaveIBeenPwned API (k-anonymity model) for compromised passwords
- Implement password expiry for staff accounts (90 days)
- Prevent password reuse (last 5 passwords)

#### SEC-15: Unrestricted File Upload on Templates/Assets

**File:** Template builder (assumed, not fully verified)
**Finding:** The PRD mentions template upload with HTML/CSS. If file upload is implemented, there's risk of malicious file upload.
**Fix:** Restrict upload types to `.html`, `.css`, `.jpg`, `.png`, `.svg`. Validate MIME types server-side. Scan SVG for embedded scripts. Limit file size to 5MB. Store files outside web root.

#### SEC-16: Missing Content-Type Validation

**File:** All routes
**Finding:** Express by default parses any Content-Type that matches the body parser. JSON body parser should reject non-JSON content types.
**Fix:** Add `app.use(express.json({ type: 'application/json' }))` explicitly. Reject requests with incorrect Content-Type header with 415 Unsupported Media Type. Add `express.json({ limit: '1mb' })` to prevent large payload DoS.

---

### 🟢 LOW — Backlog

#### SEC-17: Magic Strings for localStorage Keys

**File:** All panel API clients (`client.ts` files)
**Finding:** `'admin_token'`, `'staff_token'`, `'customer_token'` are hardcoded strings scattered across files.
**Fix:** Centralize token key constants in `packages/shared/src/constants/auth.ts`. Export `TOKEN_STORAGE_KEYS` object. Use constants everywhere. This makes it easier to change storage strategy later.

#### SEC-18: No Subresource Integrity (SRI) for CDN Assets

**Finding:** If any CDN scripts are used (e.g., Monaco Editor for template builder), they lack SRI hashes.
**Fix:** Add `integrity` attributes to all `<script>` and `<link>` tags loading external resources. Generate hashes during build.

---

## PART 2: SOLID PRINCIPLE VIOLATIONS

### SRP (Single Responsibility Principle) Violations

| # | File | Violation | Fix |
|---|---|---|---|
| SRP-01 | `server/src/shared/middleware/auth.ts` | Handles JWT verification, optional auth, impersonation validation, AND token generation — 4 responsibilities | Extract `TokenService` class with methods: `generateAccessToken()`, `generateRefreshToken()`, `generateImpersonationToken()`, `verifyToken()`, `decodeToken()`. Middleware only orchestrates (calls TokenService + attaches to req). |
| SRP-02 | `server/src/shared/utils/encryption.ts` | Mixes SHA-256 hashing, AES-256-GCM encryption, salt management, AND master key wrapping | Split into: `HashService` (SHA-256), `CipherService` (AES-256-GCM), `SaltService` (per-org salt generation and key wrapping). Each has a single, clear purpose. |
| SRP-03 | `server/src/shared/services/audit.service.ts` | Handles audit log writing, reading, AND potential cleanup/archiving | Audit service should ONLY write audit entries. Reading/filtering is a separate `AuditQueryService`. Cleanup/archiving is a scheduled job in `AuditRetentionJob`. |

### OCP (Open/Closed Principle) Violations

| # | File | Violation | Fix |
|---|---|---|---|
| OCP-01 | `server/src/shared/middleware/rbac.ts` | Permission data source hardcoded to Mongoose `RbacRole` model. Can't swap to Redis cache or external service without changing middleware. | Define `IPermissionProvider` interface with `getPermissions(userId, orgId): Promise<Permission[]>`. Default implementation uses Mongoose. Redis cache is a decorator. Allow injection via factory. |
| OCP-02 | Dynamic form evaluation engine | Formula evaluation likely hardcoded to `mathjs`. If a hospital needs a different calculation engine, core logic must change. | Define `IFormulaEvaluator` interface. `MathJsEvaluator` is default. Allow org-specific evaluators via strategy pattern. |

### LSP (Liskov Substitution Principle) Violations

| # | File | Violation | Fix |
|---|---|---|---|
| LSP-01 | Panel-specific middleware chains | Each panel has a slightly different middleware composition. Admin has `tenantMiddleware` before `archiveMiddleware`; Super Admin has them in reverse order. This breaks substitutability of the `createApp()` factory. | Standardize middleware order in `createApp()`: `authMiddleware → tenantMiddleware → archiveMiddleware → rbacMiddleware`. Panel-specific behavior is configured via options, not by altering the pipeline order. |
| LSP-02 | User roles model hierarchy | `SuperAdmin` extends base User but likely can't be substituted where `User` is expected (e.g., no organizationId, bypass tenant middleware). | Define clear role interfaces: `ISuperAdmin`, `IOrgUser`, `ICustomerUser`. Each has specific fields and constraints. Use discriminated union instead of inheritance. |

### ISP (Interface Segregation Principle) Violations

| # | File | Violation | Fix |
|---|---|---|---|
| ISP-01 | `User` Mongoose model | The User model serves all 4 roles (Super Admin, Admin/Owner, Staff, Customer) with optional fields for each. A Staff member shouldn't have `organizationId` fields relevant to Super Admin. | Split User into discriminated models: `SuperAdminUser`, `OrgUser` (with `organizationId`), `CustomerUser`. Shared fields in a base interface. Each panel loads only its relevant model. |
| ISP-02 | API client (`client.ts`) | The Axios instance handles auth tokens, redirects, error formatting, AND response transformation — clients that only need basic HTTP calls get unnecessary baggage. | Split into `AuthAxiosClient` (with interceptors) and `BaseAxiosClient` (bare client). Compose as needed. |

### DIP (Dependency Inversion Principle) Violations

| # | File | Violation | Fix |
|---|---|---|---|
| DIP-01 | All route controllers | Controllers directly import Mongoose models. Cannot unit test without MongoDB. Cannot swap to PostgreSQL without rewriting controllers. | Define repository interfaces (`IUserRepository`, `IPatientRepository`). Controllers depend on abstractions. Mongoose implementations are injected via DI container (tsyringe or inversify). |
| DIP-02 | `encryption.ts` imports `Organization` model | Low-level utility depends on domain model for salt retrieval. Circular-ish dependency risk. | Salt retrieval is a concern of the caller. Encryption utility receives salt as parameter. Caller (middleware/service) fetches salt and passes it. |
| DIP-03 | `audit.service.ts` directly uses `AuditLog` model | Testing audit logging requires MongoDB. | Define `IAuditLogRepository`. Inject into AuditService. Test with in-memory implementation. |

---

## PART 3: ATOMIC STRUCTURE MIGRATION PLAN

### Current Structure (Non-ATOMIC)

```
packages/shared/src/
├── api/           ← EMPTY
├── components/
│   ├── atoms/     ← 4 components (Button, Input, Badge, Card)
│   ├── molecules/ ← 1 component (DataTable)
│   ├── organisms/ ← EMPTY
│   └── templates/ ← 1 component (DashboardShell)
├── constants/     ← EMPTY
├── hooks/         ← EMPTY
├── middleware/    ← EMPTY
├── models/        ← EMPTY
├── theme/         ← 1 file (tokens.ts)
└── utils/         ← 1 file (cn.ts)
```

### Target ATOMIC Structure

```
packages/shared/src/
├── atoms/                    # Smallest, indivisible UI pieces
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.test.tsx
│   │   ├── Button.stories.tsx
│   │   └── index.ts
│   ├── Input/
│   ├── Select/
│   ├── Badge/
│   ├── Card/
│   ├── Toggle/
│   ├── Checkbox/
│   ├── Radio/
│   ├── Label/
│   ├── Icon/
│   ├── Avatar/
│   ├── Spinner/
│   ├── Skeleton/
│   ├── ProgressBar/
│   ├── Tooltip/
│   └── Typography/           # Text, Heading, Caption
│
├── molecules/                # Compositions of 1+ atoms
│   ├── FormField/            # Label + Input + Error message
│   ├── SearchInput/          # Input + Icon + ClearButton
│   ├── DataTable/            # Table + Pagination + Sort headers
│   ├── Dropdown/             # Button + Menu atoms
│   ├── Modal/                # Overlay + Card + Button atoms
│   ├── Toast/                # Card + Badge + Icon atoms
│   ├── DatePicker/
│   ├── FileUpload/
│   └── ConfirmDialog/
│
├── organisms/                # Complex sections of a page
│   ├── Sidebar/              # NavItem molecules + Avatar atom
│   ├── TopBar/               # Breadcrumbs + Search + Notifications + Profile
│   ├── StatusBar/            # Version + Connection status
│   ├── LoginForm/            # FormField molecules + Button atom
│   ├── PatientSearch/
│   ├── AppointmentCalendar/
│   ├── BedOccupancyGrid/
│   ├── BillingTable/         # DataTable + Badge + Button molecules
│   ├── DynamicFormRenderer/  # Renders form from JSON template
│   └── AuditLogViewer/
│
├── templates/                # Page-level layout arrangements
│   ├── DashboardLayout/      # TopBar + Sidebar + Content + StatusBar
│   ├── AuthLayout/           # Centered card layout for login/register
│   ├── TablePageLayout/      # Filters + DataTable + PaginationContainer
│   ├── FormPageLayout/       # Form with sections + Save/Cancel
│   └── ModalPageLayout/      # Full-screen modal templates
│
├── theme/                    # Design tokens & theming
│   ├── tokens/               # Split by category
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   ├── shadows.ts
│   │   └── radii.ts
│   ├── theme.config.ts       # White-label org config
│   └── ThemeProvider.tsx      # CSS variable injection + org overrides
│
├── utils/                    # Pure functions, no React
│   ├── cn.ts                 # Classname merging (existing)
│   ├── formatDate.ts
│   ├── formatCurrency.ts
│   ├── validators.ts         # Zod schemas shared across panels
│   └── test-utils.ts         # Testing helpers
│
├── hooks/                    # Shared React hooks
│   ├── useAuth.ts
│   ├── useDebounce.ts
│   ├── useInfiniteScroll.ts
│   ├── useMediaQuery.ts
│   └── useLocalStorage.ts
│
├── api/                      # API layer (ViewModel in MVVM)
│   ├── client.ts             # Base Axios instance
│   ├── auth.api.ts
│   ├── patients.api.ts
│   ├── appointments.api.ts
│   └── ...
│
├── models/                   # TypeScript interfaces/types (Model in MVVM)
│   ├── user.ts
│   ├── patient.ts
│   ├── appointment.ts
│   └── ...
│
└── constants/                # App-wide constants
    ├── routes.ts
    ├── permissions.ts
    └── config.ts
```

### Migration Steps

1. **Phase 1 — Fill Empty Directories:** Populate `atoms/`, `molecules/`, `organisms/`, `templates/` with existing components moved from panel-specific locations. Each panel currently duplicates layout components — centralize them.
2. **Phase 2 — Split by Responsibility:** Every atom gets its own folder with co-located test, story, and barrel export.
3. **Phase 3 — Panel-Specific → Shared Migration:** Audit each panel's `components/` directory. Components used by >1 panel move to `shared/`. Panel-specific components stay in their panel's `components/` directory.
4. **Phase 4 — Add ThemeProvider:** Implement white-label CSS variable injection per organization as specified in DESIGN.md.

---

## PART 4: MVVM ARCHITECTURE MIGRATION

### Current Architecture (No Clear MVVM)

Each panel (`admin`, `staff`, `customer`, `super-admin`) has:
- `pages/` — React components (View) that directly call API and manage state
- `api/client.ts` — Axios instance (half of a ViewModel, at best)
- State, business logic, and data fetching are mixed into page components

### Target MVVM Structure (per panel)

```
packages/admin/src/
├── App.tsx                    # View: Top-level router
│
├── models/                    # MODEL — Data shapes, NO behavior
│   ├── user.model.ts
│   ├── patient.model.ts
│   ├── appointment.model.ts
│   └── ...
│
├── viewmodels/                # VIEWMODEL — State + Logic, NO rendering
│   ├── auth.viewmodel.ts      # useAuthViewModel() hook
│   ├── patients.viewmodel.ts  # usePatientsViewModel() hook
│   ├── appointments.viewmodel.ts
│   ├── dashboard.viewmodel.ts
│   └── ...
│
├── views/                     # VIEW — Pure rendering, NO business logic
│   ├── pages/
│   │   ├── LoginPage/
│   │   │   ├── LoginPage.tsx
│   │   │   └── LoginPage.test.tsx
│   │   ├── DashboardPage/
│   │   ├── PatientsPage/
│   │   └── ...
│   ├── components/            # Panel-specific atoms/molecules
│   │   ├── AdminSidebar.tsx
│   │   └── ...
│   └── layouts/               # Page-level layout components
│       └── AdminLayout.tsx
│
├── services/                  # Infrastructure — API calls, storage
│   ├── api/
│   │   ├── client.ts
│   │   ├── auth.service.ts
│   │   ├── patients.service.ts
│   │   └── ...
│   └── storage/
│       └── token.storage.ts   # HttpOnly cookie or in-memory
│
└── utils/                     # Pure utilities (no React, no API)
    ├── formatters.ts
    └── validators.ts
```

### MVVM Rules Enforced

1. **Model:** TypeScript interfaces/types ONLY. No classes, no methods, no React. Pure data shapes.
2. **ViewModel:** Custom hooks (`useXxxViewModel`). Contains ALL state management, API calls, business logic. Returns data + action functions. Never imports React components. Testable without DOM.
3. **View:** React components. Receives data and callbacks from ViewModel via props or hooks. Contains ONLY rendering logic (JSX, conditional display, event wiring). No `fetch()`, no `useEffect` for data loading, no business rules.
4. **Service:** Plain TypeScript classes/functions for API calls. Called by ViewModels. Never called directly by Views.
5. **Data Flow:** `User Action → View calls ViewModel method → ViewModel calls Service → Service calls API → Response flows back through ViewModel → View re-renders`

### Example:  Current vs Target for Login

**CURRENT (violation):**
```tsx
// LoginPage.tsx — View, ViewModel, and Service all mixed together
function LoginPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  
  async function handleLogin() {
    setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      localStorage.setItem('admin_token', data.token);
      navigate('/dashboard');
    } catch (e) {
      setError('Login failed');
    }
    setLoading(false);
  }
  // ... JSX with form fields, loading state, error display
}
```

**TARGET (MVVM):**
```tsx
// auth.viewmodel.ts — ViewModel (HOOK)
export function useAuthViewModel() {
  const [state, setState] = useState({ loading: false, error: null });
  
  async function login(email: string, password: string) {
    setState({ loading: true, error: null });
    try {
      const result = await AuthService.login(email, password);
      TokenStorage.save(result.token);
      return true;
    } catch (e) {
      setState({ loading: false, error: e.message });
      return false;
    }
  }
  
  return { ...state, login };
}

// LoginPage.tsx — View (COMPONENT)
function LoginPage() {
  const { loading, error, login } = useAuthViewModel();
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  
  async function handleSubmit() {
    const success = await login(email, password);
    if (success) navigate('/dashboard');
  }
  
  return (/* JSX using loading, error, email state */);
}

// auth.service.ts — Service (API layer)
export const AuthService = {
  async login(email: string, password: string) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    if (!data.token) throw new Error('Invalid response');
    return data;
  }
};

// token.storage.ts — Storage abstraction
export const TokenStorage = {
  save(token: string) { /* cookie or in-memory */ },
  get(): string | null { /* read */ },
  clear() { /* remove */ }
};
```

---

## PART 5: SERVER-SIDE SOLID + ATOMIC REFACTORING

### Target Server Architecture

```
server/src/
├── shared/                    # Cross-cutting concerns
│   ├── app.ts                 # Express app factory
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── tenant.middleware.ts
│   │   ├── archive.middleware.ts
│   │   ├── rbac.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   └── validate.middleware.ts  # Zod validation
│   ├── services/              # Business logic services (SRP)
│   │   ├── token.service.ts   # JWT generation/verification
│   │   ├── hash.service.ts    # SHA-256 hashing
│   │   ├── cipher.service.ts  # AES-256-GCM encryption
│   │   ├── salt.service.ts    # Org salt management
│   │   └── audit.service.ts   # Audit logging
│   ├── repositories/          # Data access layer (DIP)
│   │   ├── interfaces/
│   │   │   ├── IUserRepository.ts
│   │   │   ├── IPatientRepository.ts
│   │   │   ├── IOrganizationRepository.ts
│   │   │   └── ...
│   │   └── implementations/
│   │       ├── MongoUserRepository.ts
│   │       ├── MongoPatientRepository.ts
│   │       └── ...
│   ├── models/                # Mongoose schemas (unchanged location)
│   │   └── ...
│   ├── utils/                 # Pure utility functions
│   ├── constants/             # Enums, config constants
│   └── errors/                # Custom error classes
│       ├── AppError.ts
│       ├── NotFoundError.ts
│       ├── UnauthorizedError.ts
│       └── ValidationError.ts
│
└── apps/                      # Per-panel Express apps
    ├── super-admin/
    │   ├── index.ts           # Route definitions
    │   ├── controllers/       # Request handling (thin)
    │   │   ├── auth.controller.ts
    │   │   ├── org.controller.ts
    │   │   └── ...
    │   └── validators/        # Panel-specific Zod schemas
    │       ├── auth.validator.ts
    │       └── org.validator.ts
    ├── admin/
    ├── staff/
    └── customer/
```

### Key Architectural Changes

1. **Repository Pattern (DIP):** Controllers depend on `IUserRepository` interface, not Mongoose models directly. Enables unit testing with mock repositories and future database migrations.

2. **Service Layer (SRP):** Business logic extracted from middleware into dedicated service classes. Each service has ONE responsibility.

3. **Dependency Injection:** Use `tsyringe` for constructor injection in controllers. All dependencies (repositories, services) are registered in a container and resolved at runtime.

4. **Error Hierarchy:** Custom error classes (`NotFoundError`, `ValidationError`, `AuthorizationError`) with standardized HTTP status codes and message formats. Controllers never handle HTTP concerns directly.

5. **Consistent Middleware Chain:** `createApp()` enforces the same middleware order for all panels. Panel-specific behavior is parameterized, not achieved by reordering middleware.

---

## PART 6: IMPLEMENTATION PRIORITY MATRIX

| Priority | Task | Effort | Impact | Depends On |
|---|---|---|---|---|
| 🔴 P0 | SEC-01: JWT to HttpOnly cookies | 3 days | Critical | — |
| 🔴 P0 | SEC-02: Encrypt Patient PII | 2 days | Critical | — |
| 🔴 P0 | SEC-03: Zod validation on all routes | 2 days | Critical | — |
| 🔴 P0 | SEC-04: RBAC on all routes | 3 days | High | — |
| 🟠 P1 | SEC-05: Impersonation single-use | 1 day | High | P0 |
| 🟠 P1 | SEC-06: CSRF protection | 1 day | High | SEC-01 |
| 🟠 P1 | SEC-08: Read audit logging | 2 days | High | P0 |
| 🟠 P1 | SRP-01: Split auth middleware | 1 day | Medium | P0 |
| 🟠 P1 | SRP-02: Split encryption service | 1 day | Medium | P0 |
| 🟡 P2 | DIP-01: Repository pattern | 5 days | High | P1 |
| 🟡 P2 | MVVM-01: ViewModel hooks for Admin | 3 days | Medium | P1 |
| 🟡 P2 | ATOMIC-01: Populate atoms/molecules | 3 days | Medium | P1 |
| 🟡 P2 | SEC-07: Rate limiting all routes | 1 day | Medium | P0 |
| 🟢 P3 | Remaining SOLID fixes | 5 days | Medium | P2 |
| 🟢 P3 | Remaining ATOMIC migration | 3 days | Low | P2 |
| 🟢 P3 | Remaining MVVM migration | 5 days | Medium | P2 |

---

## PART 7: VERIFICATION CHECKLIST

After implementation, verify:

- [ ] All 4 panels can log in with HttpOnly cookies (no localStorage)
- [ ] Patient PII is NOT stored as plaintext in MongoDB
- [ ] Every API route has Zod input validation
- [ ] Every authenticated route has RBAC permission check
- [ ] JWT from Super Admin panel is REJECTED on Admin/Staff/Customer panels
- [ ] Impersonation token cannot be used twice
- [ ] CSRF token required for all POST/PUT/DELETE
- [ ] Rate limits apply to all endpoints (not just login)
- [ ] Audit logs record READ operations on sensitive collections
- [ ] Error responses contain NO stack traces (NODE_ENV=production)
- [ ] All 62 existing tests still pass
- [ ] New security integration tests pass (tenant isolation, RBAC, CSRF, XSS)
- [ ] components/ shared library has atoms → molecules → organisms → templates hierarchy populated
- [ ] Each panel's pages use ViewModel hooks, not direct API calls
- [ ] Controllers depend on repository interfaces, not Mongoose models

---

> **Document Status:** Complete — Ready for Human Implementation 🦥
> **Total Estimated Effort:** ~37 person-days across all priorities
> **Risk:** Proceeding without P0 fixes puts patient data at CRITICAL risk
> **Next Step:** Assign P0 items to immediate sprint; schedule P1 for next sprint