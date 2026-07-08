# Sprint Plan — QA Bug Fixes

> **Source:** [test-output/QA_REPORT.md](../test-output/QA_REPORT.md) — 93-test Playwright QA run (2026-07-05)
> **Baseline:** 57% pass rate (53/93) → **Target:** 90%+ pass rate (84+/93)
> **Duration:** 3 sprints × 2 days = **6 days**

---

## Current State

| Panel | Pass Rate | Gap |
|-------|-----------|-----|
| Super Admin | 75% (9/12) | 3 test selector fixes |
| Admin | 50% (20/40) | 2 crashes + 7 API mismatches + 12 pages need audit |
| Staff | 16% (3/19) | 1 critical missing endpoint blocks entire panel |
| Customer | 100% (12/12) | ✅ Done |
| Cross-Panel API | 90% (9/10) | 1 minor test issue |

**Total bugs to fix:** 12 confirmed + ~12 more to investigate

---

## Sprint H1: Critical Fixes (2 days)

> **Goal:** Fix the 3 critical bugs that crash pages or block entire panels. These must be fixed first — they cascade to block testing of other features.

### H1.1 — QA-14: Staff Panel Recovery 🔴

**Problem:** Staff SPA calls `GET /api/staff/dashboard` but no such route exists on the Staff backend. The 401 response triggers Axios interceptor which redirects to `/login`, blocking all 16 Staff pages.

**Files:**
- [packages/staff/src/pages/DashboardPage.tsx](packages/staff/src/pages/DashboardPage.tsx#L16) — calls `/staff/dashboard`
- [server/src/apps/staff/index.ts](server/src/apps/staff/index.ts) — needs new route

**Fix (Option A — Recommended):**
1. Add `GET /api/staff/dashboard` route to Staff server that returns aggregated dashboard stats:
   - Pending leaves count (from `Leave` model, status=pending, employeeId)
   - Pending reimbursements count (from `Reimbursement` model, status=pending, employeeId)
   - Today's attendance status (from `Attendance` model)
   - Upcoming shifts count
   - User profile info (firstName, lastName)
2. Route must be placed BEFORE `authMiddleware` if the page mounts before token is available, OR ensure the page handles loading state gracefully

**Fix (Option B — Quick Patch):**
1. In Staff DashboardPage, wrap the API call in try/catch that gracefully handles 404:
   ```typescript
   try {
     const res = await apiClient.get('/staff/dashboard');
     if (res.data.success) setStats(res.data.data || {});
   } catch {
     // Dashboard still renders with default/empty stats
   }
   ```
2. Also update the Axios 401 interceptor to NOT redirect when the error is 404 (only redirect on actual 401)

**Verification:** Run all 19 Staff panel Playwright tests → target 18+/19 passing

**Effort:** 0.5 day

---

### H1.2 — QA-05: BranchesPage React Crash 🔴

**Problem:** `Objects are not valid as a React child (found: object with keys {city, state, country})`

**File:** [packages/admin/src/pages/branches/BranchesPage.tsx](packages/admin/src/pages/branches/BranchesPage.tsx#L32)

**Root Cause:** Line 32 renders `{b.address||'—'}` but the API returns `address` as a nested object `{city, state, country}` instead of a string. React cannot render an object directly.

**Fix:**
```typescript
// Before (line 32, in the table body):
<td className="px-4 py-3 text-sm text-gray-300">{b.address||'—'}</td>

// After — handle object or string:
<td className="px-4 py-3 text-sm text-gray-300">
  {typeof b.address === 'object' && b.address
    ? [b.address.city, b.address.state, b.address.country].filter(Boolean).join(', ') || '—'
    : b.address || '—'}
</td>
```

**Verification:** Run ADM-33 Playwright test → page loads without crash, table rows render addresses correctly

**Effort:** 0.25 day

---

### H1.3 — QA-06: HR ComplaintsPage React Crash 🔴

**Problem:** `Cannot read properties of undefined (reading 'replace')`

**File:** [packages/admin/src/pages/hr-complaints/ComplaintsPage.tsx](packages/admin/src/pages/hr-complaints/ComplaintsPage.tsx#L130)

**Root Cause:** Lines 130 and 159 call `c.type.replace('_', ' ')` and `t.replace('_', ' ')` but the API may return complaint records where `type` is `undefined` or `null`.

**Fix:**
```typescript
// Before (line 130):
{t.replace('_', ' ')}

// After:
{t?.replace('_', ' ') || t}

// Before (line 159):
<td className="px-4 py-3 text-sm text-gray-300 capitalize">{c.type.replace('_', ' ')}</td>

// After:
<td className="px-4 py-3 text-sm text-gray-300 capitalize">{c.type?.replace('_', ' ') || '—'}</td>

// Also add a default for the STATUS_LABELS lookup in case status is undefined:
const statusLabel = STATUS_LABELS[c.status] || c.status || 'Unknown';
```

**Verification:** Run ADM-36 Playwright test → page loads without crash, complaint rows render correctly

**Effort:** 0.25 day

---

### H1.4 — Re-run Tests After H1

After fixing QA-14, QA-05, QA-06, re-run the full 93-test suite. Expected improvement:
- Staff: 16% → 90%+ (all pages load, minor 401 noise remains)
- Admin: 50% → 55% (2 crashes fixed, API mismatches remain)
- Overall: 57% → ~70%

**Effort:** 0.5 day (running tests + verifying)

---

## Sprint H2: API Path Corrections (2 days)

> **Goal:** Fix all API endpoint mismatches between frontend and backend. These cause 404 errors and data not loading, but the pages themselves render.

### H2.1 — 7 Confirmed API Path Mismatches 🟡

Each bug follows the same pattern: the frontend page calls an API path that doesn't match the route registered on the server. `apiClient` has `baseURL: '/api'`, so `apiClient.get('/drugs')` resolves to `GET /api/drugs`. All server routes are registered directly without namespace prefixes.

**Note on Investigation:** A full cross-reference audit was done. The 7 pages below have confirmed mismatches. Pages that timed out but have NO API mismatches are covered in H2.2.

#### QA-07: PharmacyPage — Missing `/pharmacy/` Path Segment

**File:** [packages/admin/src/pages/pharmacy/PharmacyPage.tsx](packages/admin/src/pages/pharmacy/PharmacyPage.tsx)

| Line | Frontend Calls | Server Route | Issue |
|------|---------------|-------------|-------|
| 45 | `apiClient.get('/drugs')` | `GET /api/pharmacy/drugs` | Missing `/pharmacy/` segment |
| 59 | `apiClient.get('/drugs/low-stock')` | **NO ROUTE EXISTS** | Server has `/api/inventory/low-stock` (different feature) |
| 70 | `apiClient.post('/drugs')` | `POST /api/pharmacy/drugs` | Missing `/pharmacy/` segment |

**Fix:** Change all `/drugs` to `/pharmacy/drugs`. For low-stock, either add a `/api/pharmacy/drugs/low-stock` route or remove the low-stock call if not needed.

---

#### QA-08: RadiologyPage — Hyphen Instead of Slash

**File:** [packages/admin/src/pages/radiology/RadiologyPage.tsx](packages/admin/src/pages/radiology/RadiologyPage.tsx)

| Line | Frontend Calls | Server Route | Issue |
|------|---------------|-------------|-------|
| 56 | `apiClient.get('/radiology-orders')` | `GET /api/radiology/orders` | Hyphen `-` instead of `/` |
| 74 | `apiClient.post('/radiology-orders')` | `POST /api/radiology/orders` | Hyphen `-` instead of `/` |

**Fix:** Change `/radiology-orders` → `/radiology/orders` on both lines.

---

#### QA-09: RoomsPage — Missing Server Endpoints

**File:** [packages/admin/src/pages/rooms/RoomsPage.tsx](packages/admin/src/pages/rooms/RoomsPage.tsx)

| Line | Frontend Calls | Server Route | Issue |
|------|---------------|-------------|-------|
| 54 | `apiClient.get('/rooms')` | `GET /api/rooms` | ✅ OK |
| 68 | `apiClient.get('/rooms/bed-occupancy')` | `GET /api/admissions/bed-occupancy` | Wrong path — bed occupancy lives under `/admissions` |
| 83 | `apiClient.get(\`/rooms/${roomId}/beds\`)` | **NO ROUTE EXISTS** | No per-room beds endpoint |
| 93 | `apiClient.post('/rooms')` | **NO ROUTE EXISTS** | Server only has `GET /api/rooms` |

**Fix:** Change bed-occupancy to `/api/admissions/bed-occupancy`. For missing routes, either add them to the server or stub them out on the frontend.

---

#### QA-10: InventoryPage — Missing `/items` Segment

**File:** [packages/admin/src/pages/inventory/InventoryPage.tsx](packages/admin/src/pages/inventory/InventoryPage.tsx)

| Line | Frontend Calls | Server Route | Issue |
|------|---------------|-------------|-------|
| 40 | `apiClient.get('/inventory')` | `GET /api/inventory/items` | Missing `/items` segment |
| 48 | `apiClient.get('/inventory/low-stock')` | `GET /api/inventory/low-stock` | ✅ OK |
| 58 | `apiClient.post('/inventory')` | `POST /api/inventory/items` | Missing `/items` segment |

**Fix:** Change `/inventory` to `/inventory/items` on the GET and POST calls (keep `/inventory/low-stock` as-is).

---

#### QA-11: AttendancePage — Missing `/hr/` Namespace

**File:** [packages/admin/src/pages/attendance/AttendancePage.tsx](packages/admin/src/pages/attendance/AttendancePage.tsx#L21)

**Frontend:** `apiClient.get('/attendance', { params: { page, limit, from, to, search } })` → resolves to `GET /api/attendance`
**Server:** `GET /api/hr/attendance` and `POST /api/hr/attendance`

**Fix:** Change `/attendance` → `/hr/attendance`.

---

#### QA-12: PayrollPage — Missing `/hr/` Namespace

**File:** [packages/admin/src/pages/payroll/PayrollPage.tsx](packages/admin/src/pages/payroll/PayrollPage.tsx)

**Frontend:** `apiClient.get('/payroll', { params: { page, limit, month, year } })` → resolves to `GET /api/payroll`
**Server:** `GET /api/hr/payroll`, `POST /api/hr/payroll`, `PATCH /api/hr/payroll/:id/pay`

**Fix:** Change all `/payroll` calls to `/hr/payroll`.

---

#### QA-13: SettingsPage — Wrong Path + Missing Endpoint

**File:** [packages/admin/src/pages/settings/SettingsPage.tsx](packages/admin/src/pages/settings/SettingsPage.tsx)

| Line | Frontend Calls | Server Route | Issue |
|------|---------------|-------------|-------|
| 29 | `apiClient.get('/organizations/me')` | `GET /api/organization` | Plural + `/me` suffix vs singular, no `/me` |
| 48 | `apiClient.put('/organizations/me')` | **NO ROUTE EXISTS** | No PUT route for organization settings |

**Fix:** Change `GET /organizations/me` → `GET /organization`. For the PUT, either add `PUT /api/organization` to the server or stub it.

**Effort:** 1 day (all 7 fixes are mechanical path corrections)

---

### H2.2 — HTTP Method + Missing Server Route Fixes 🟡

Two additional pages have issues beyond simple path mismatches:

#### QA-27: PurchaseOrdersPage — POST Where Server Expects PATCH

**File:** [packages/admin/src/pages/purchase-orders/PurchaseOrdersPage.tsx](packages/admin/src/pages/purchase-orders/PurchaseOrdersPage.tsx#L113)

The `handleStatusChange` function uses `apiClient.post()` for status transitions, but the server defines them as **PATCH** routes:

| Frontend Call | Resolves To | Server Route | Issue |
|--------------|-------------|-------------|-------|
| `apiClient.post(\`/purchase-orders/${id}/submit\`)` | `POST /api/purchase-orders/:id/submit` | `PATCH /api/purchase-orders/:id/submit` | Wrong method |
| `apiClient.post(\`/purchase-orders/${id}/approve\`)` | `POST /api/purchase-orders/:id/approve` | `PATCH /api/purchase-orders/:id/approve` | Wrong method |
| `apiClient.post(\`/purchase-orders/${id}/receive\`)` | `POST /api/purchase-orders/:id/receive` | `PATCH /api/purchase-orders/:id/receive` | Wrong method |

**Fix:** Change `apiClient.post()` to `apiClient.patch()` on line 113 of PurchaseOrdersPage.tsx.

---

#### QA-28: DynamicFormsPage — 5 Missing Server CRUD Endpoints

**Files:** [packages/admin/src/pages/dynamic-forms/DynamicFormsPage.tsx](packages/admin/src/pages/dynamic-forms/DynamicFormsPage.tsx), DynamicFormDesigner.tsx, DynamicFormFiller.tsx

The server only has `GET /api/dynamic-forms` (list). All other operations are missing:

| Frontend Call | Server Route | Action |
|--------------|-------------|--------|
| `apiClient.patch(\`/dynamic-forms/${id}/archive\`)` | **MISSING** | Archive form |
| `apiClient.get(\`/dynamic-forms/${id}\`)` | **MISSING** | Get single form |
| `apiClient.put(\`/dynamic-forms/${id}\`, data)` | **MISSING** | Update form |
| `apiClient.post('/dynamic-forms', data)` | **MISSING** | Create form |
| `apiClient.post('/dynamic-forms/submissions', data)` | **MISSING** | Submit form response |

**Fix:** Add the 5 missing routes to [server/src/apps/admin/index.ts](server/src/apps/admin/index.ts) (use the existing `DynamicFormTemplate` model). Or add them to a new `server/src/apps/admin/dynamic-form.controller.ts`.

**Effort:** 0.5 day

---

### H2.3 — Investigate 10 Pages With NO API Mismatches That Still Timed Out 🟡

The agent confirmed these 10 pages have **no API path mismatches** — their frontend calls match server routes exactly. Yet they still timed out in Playwright. The issue is likely:

**Hypothesis A — Loading state never resolves:** The API returns data but the component stays in `loading=true` (e.g., response shape doesn't match, or `finally` block doesn't set loading false on error).

**Hypothesis B — API returns 500:** The server route exists but throws an unhandled error, and the frontend catch block doesn't properly exit the loading state.

**Pages to investigate:**

| # | Page | APIs Called (all match server) |
|---|------|-------------------------------|
| ADM-08 | ClinicalPage | `GET/POST /api/clinical-notes` ✅ |
| ADM-10 | LabPage | `GET/POST /api/lab/tests`, `/pending`, status updates ✅ |
| ADM-12 | AdmissionsPage | `GET/POST /api/admissions`, bed-occupancy, transfer, discharge ✅ |
| ADM-15 | BillingPage | `GET/POST /api/billing/invoices`, outstanding, payment ✅ |
| ADM-19 | WardSupplyPage | `GET/POST /api/ward-supply/requisitions`, approve, dispatch ✅ |
| ADM-24 | ConsultationPaymentsPage | `GET/POST /api/consultation-payments`, summary ✅ |
| ADM-26 | HrPage | `GET/POST /api/hr/employees` ✅ |
| ADM-31 | ReportsPage | `GET /api/reports/revenue`, doctor-performance, referrals, appointment-trends ✅ |
| ADM-32 | RBACPage | `GET/POST /api/roles` ✅ |
| ADM-38 | DataSharingPage | `GET /api/branches`, `GET/PUT /api/data-sharing-policies` ✅ |

**Fix approach:** For each page, add a quick check:
1. Open the component file
2. Find the loading state management — ensure `setLoading(false)` is called in BOTH the `.then()` and `.catch()` paths
3. If the page uses `useEffect` with async IIFE, ensure there's a `finally { setLoading(false) }`
4. If API calls use `.then()/.catch()`, ensure `.catch()` also sets loading to false

**Effort:** 0.5 day

---

### H2.5 — Re-run Tests After H2

After fixing all API mismatches, re-run the full suite:
- Admin: 55% → 85%+ (all 19 investigated pages should pass)
- Overall: 70% → 88%+

---

## Sprint H3: Hardening & Final QA (2 days)

> **Goal:** Add resilience, fix remaining non-critical issues, achieve 90%+ pass rate.

### H3.1 — React Error Boundaries 🟢

Add Error Boundary components to prevent single-page crashes from taking down the entire SPA.

**Files to create/modify:**
- [packages/admin/src/components/ErrorBoundary.tsx] — New: class component with `componentDidCatch`, fallback UI with "Something went wrong" + retry button
- [packages/admin/src/App.tsx](packages/admin/src/App.tsx) — Wrap `<Routes>` in `<ErrorBoundary>`
- [packages/staff/src/App.tsx](packages/staff/src/App.tsx) — Same
- [packages/customer/src/App.tsx](packages/customer/src/App.tsx) — Same
- [packages/super-admin/src/App.tsx](packages/super-admin/src/App.tsx) — Same

**Implementation:**
```typescript
// ErrorBoundary.tsx
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error?: Error}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-screen bg-deep">
          <div className="text-center">
            <h1 className="text-xl font-bold text-white mb-2">Something went wrong</h1>
            <p className="text-gray-400 text-sm mb-4">{this.state.error?.message}</p>
            <button onClick={() => { this.setState({ hasError: false }); window.location.reload(); }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg">Retry</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
```

**Effort:** 0.5 day

---

### H3.2 — JWT Race Condition Fix 🟢

**Problem (QA-02):** 10-15 benign 401 console errors on every SPA page load because React fires API calls before the JWT token is loaded from localStorage.

**Files to modify:**
- [packages/admin/src/api/client.ts](packages/admin/src/api/client.ts)
- [packages/staff/src/api/client.ts](packages/staff/src/api/client.ts)
- [packages/customer/src/api/client.ts](packages/customer/src/api/client.ts)
- [packages/super-admin/src/api/client.ts](packages/super-admin/src/api/client.ts)

**Fix:** Add an auth-ready gate in each Axios interceptor:
```typescript
apiClient.interceptors.request.use((config) => {
  // Skip auth for public endpoints
  if (config.url?.includes('/auth/')) return config;
  
  const token = localStorage.getItem('staff_token'); // panel-specific key
  if (!token) {
    // Defer this request until token is available
    return new Promise((resolve) => {
      const check = setInterval(() => {
        const t = localStorage.getItem('staff_token');
        if (t) {
          clearInterval(check);
          config.headers.Authorization = `Bearer ${t}`;
          resolve(config);
        }
      }, 50);
      // Stop checking after 5 seconds to prevent infinite loop
      setTimeout(() => { clearInterval(check); resolve(config); }, 5000);
    });
  }
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

**Effort:** 0.5 day

---

### H3.3 — Test Suite Fixes 🟢

Fix the 3 false-positive Playwright test failures where the selectors don't match the actual page content:

| Test | Issue | Fix |
|------|-------|-----|
| SA-09 | Health monitoring page — selector `text=Health\|Status\|Uptime` doesn't match | Read HealthPage.tsx, use correct title selector |
| SA-11 | Portal selector — selector `text=Admin\|Staff\|Customer\|Super` doesn't match | Read PortalSelector.tsx, use correct text |
| SA-12 | Interactions page — timeout, likely wrong title | Read InteractionsPage.tsx, use correct selector |

**Also fix:**
- ADM-40 (Sidebar nav clicks): Fix selector to match actual sidebar structure
- X-10 (CORS headers): Check `/api/auth/login` instead of `/health` (health endpoints may not set CORS)

**Effort:** 0.25 day

---

### H3.4 — Seed Test Data 🟢

Create seed data so form submission and data-display tests can verify real data flows:

**Data to seed:**
- 5 patients (various demographics)
- 3 appointments (different statuses)
- 2 invoices
- 5 inventory items (1 low stock)
- 3 employees (1 with pending leave)
- 1 drug/pharmacy item
- 1 lab test (pending)
- 1 radiology order
- 1 admission record
- 2 branches
- 2 roles

**File:** [server/seed/qa-test-data.ts] — New seed script

**Effort:** 0.5 day

---

### H3.5 — Final QA Run & Sign-off

1. Start all dev servers
2. Run full 93-test Playwright suite
3. Fix any remaining failures
4. Run again until 90%+ pass rate achieved
5. Generate final QA report
6. Commit all fixes

**Target:** 84+/93 tests passing (90%+)

**Effort:** 0.5 day

---

## Sprint Summary

| Sprint | Days | Tasks | Bugs Fixed | Cumulative Pass Rate |
|--------|------|-------|------------|---------------------|
| **H1** | 1–2 | QA-14, QA-05, QA-06 + re-test | 3 critical | 57% → ~70% |
| **H2** | 3–4 | QA-07–QA-13 + QA-27–QA-28 + 10-page loading state audit + re-test | 9 medium + 10 to audit | 70% → ~88% |
| **H3** | 5–6 | Error boundaries, JWT fix, seed data, test fixes, final QA | 5+ low | 88% → 90%+ |
| **Total** | **6 days** | **12+ bugs fixed + hardening** | **15–29 total** | **90%+ target** |

## Bug Resolution Tracking

| Bug ID | Sprint | Description | Priority | Status |
|--------|--------|-------------|----------|--------|
| QA-05 | H1 | BranchesPage — address object `{city,state,country}` rendered as React child | 🔴 P0 | OPEN |
| QA-06 | H1 | ComplaintsPage — `c.type?.replace()` crashes on undefined | 🔴 P0 | OPEN |
| QA-14 | H1 | Staff panel — missing `/api/staff/dashboard` route blocks 16 pages | 🔴 P0 | OPEN |
| QA-07 | H2 | PharmacyPage — `/api/drugs` → `/api/pharmacy/drugs` (3 endpoints) | 🟡 P1 | OPEN |
| QA-08 | H2 | RadiologyPage — `/api/radiology-orders` → `/api/radiology/orders` (2 endpoints) | 🟡 P1 | OPEN |
| QA-09 | H2 | RoomsPage — bed-occupancy at wrong path + 2 missing server routes | 🟡 P1 | OPEN |
| QA-10 | H2 | InventoryPage — `/api/inventory` → `/api/inventory/items` (2 endpoints) | 🟡 P1 | OPEN |
| QA-11 | H2 | AttendancePage — `/api/attendance` → `/api/hr/attendance` | 🟡 P1 | OPEN |
| QA-12 | H2 | PayrollPage — `/api/payroll` → `/api/hr/payroll` | 🟡 P1 | OPEN |
| QA-13 | H2 | SettingsPage — `/api/organizations/me` → `/api/organization` + missing PUT | 🟡 P1 | OPEN |
| QA-27 | H2 | PurchaseOrdersPage — `apiClient.post()` where server expects `PATCH` (3 calls) | 🟡 P1 | OPEN |
| QA-28 | H2 | DynamicFormsPage — 5 missing server CRUD routes (create, read, update, archive, submit) | 🟡 P1 | OPEN |
| QA-15 | H2 | ClinicalPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-16 | H2 | LabPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-17 | H2 | AdmissionsPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-18 | H2 | BillingPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-19 | H2 | WardSupplyPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-20 | H2 | ConsultationPaymentsPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-21 | H2 | HrPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-22 | H2 | ReportsPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-23 | H2 | RBACPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-25 | H2 | DataSharingPage — timeout (no API mismatch; loading state bug suspected) | 🟡 P1 | OPEN |
| QA-02 | H3 | JWT race condition (250+ benign 401s on SPA load across all panels) | 🟢 P2 | OPEN |
| — | H3 | Error Boundaries on all 4 panels | 🟢 P2 | OPEN |
| — | H3 | SA-09/SA-11/SA-12 test selector fixes | 🟢 P2 | OPEN |
| — | H3 | ADM-40 sidebar nav test fix | 🟢 P2 | OPEN |
| — | H3 | X-10 CORS test fix | 🟢 P2 | OPEN |
| — | H3 | Seed QA test data (patients, appointments, inventory, employees) | 🟢 P2 | OPEN |

## Quick Reference: File Change Map

```
Fixes by Sprint:

Sprint H1 (Critical):
  server/src/apps/staff/index.ts          ← ADD /api/staff/dashboard route
  packages/staff/src/pages/DashboardPage.tsx ← handle missing endpoint gracefully
  packages/admin/src/pages/branches/BranchesPage.tsx ← fix address object render
  packages/admin/src/pages/hr-complaints/ComplaintsPage.tsx ← fix undefined.replace

Sprint H2 (API Paths + Loading State):
  # H2.1 — 7 confirmed API path mismatches (20 individual endpoint fixes)
  packages/admin/src/pages/pharmacy/PharmacyPage.tsx       ← /drugs → /pharmacy/drugs (3 endpoints)
  packages/admin/src/pages/radiology/RadiologyPage.tsx     ← /radiology-orders → /radiology/orders (2 endpoints)
  packages/admin/src/pages/rooms/RoomsPage.tsx             ← /rooms/bed-occupancy → /admissions/bed-occupancy + stubs
  packages/admin/src/pages/inventory/InventoryPage.tsx     ← /inventory → /inventory/items (2 endpoints)
  packages/admin/src/pages/attendance/AttendancePage.tsx   ← /attendance → /hr/attendance
  packages/admin/src/pages/payroll/PayrollPage.tsx         ← /payroll → /hr/payroll
  packages/admin/src/pages/settings/SettingsPage.tsx       ← /organizations/me → /organization + add PUT route
  server/src/apps/admin/index.ts                           ← ADD missing room/dynamic-form routes if needed

  # H2.2 — HTTP method + missing CRUD routes
  packages/admin/src/pages/purchase-orders/PurchaseOrdersPage.tsx ← apiClient.post → apiClient.patch (3 calls)
  server/src/apps/admin/index.ts                           ← ADD 5 dynamic-form CRUD routes (QA-28)

  # H2.3 — Loading state audit (10 pages with correct APIs that still timeout)
  packages/admin/src/pages/clinical/ClinicalPage.tsx
  packages/admin/src/pages/lab/LabPage.tsx
  packages/admin/src/pages/admissions/AdmissionsPage.tsx
  packages/admin/src/pages/billing/BillingPage.tsx
  packages/admin/src/pages/ward-supply/WardSupplyPage.tsx
  packages/admin/src/pages/consultation-payments/ConsultationPaymentsPage.tsx
  packages/admin/src/pages/hr/HrPage.tsx
  packages/admin/src/pages/reports/ReportsPage.tsx
  packages/admin/src/pages/rbac/RBACPage.tsx
  packages/admin/src/pages/data-sharing/DataSharingPage.tsx

Sprint H3 (Hardening):
  packages/admin/src/components/ErrorBoundary.tsx    ← NEW
  packages/staff/src/components/ErrorBoundary.tsx     ← NEW
  packages/customer/src/components/ErrorBoundary.tsx  ← NEW
  packages/super-admin/src/components/ErrorBoundary.tsx ← NEW
  packages/*/src/App.tsx                              ← wrap in ErrorBoundary
  packages/*/src/api/client.ts                        ← JWT race condition fix
  tests/qa-full-suite.spec.ts                         ← selector fixes
  server/seed/qa-test-data.ts                         ← NEW seed script
```

---

> **Start with Sprint H1.** Every task in H1 blocks progress on later sprints.
> After H1, the Staff panel and 2 crashing Admin pages will be unblocked.
