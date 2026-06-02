# QA Issues Log — MHS Medical Hospital System

> **Date:** 2026-06-02
> **Browser:** Brave (Chromium-based) | **Environment:** localhost:5173-5174, API: 3001-3004

---

## Issue #1: 🐛 HIGH — Audit Log Duplicate Key Error Prevents All Audit Trail Recording

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | All panels (Server) |
| **Affected Feature** | Audit Trail (PRD §8.3) |
| **Status** | 🐛 To be Fixed |

### Description

Every login, impersonation, and data mutation triggers an audit log write that **silently fails** with a MongoDB `E11000` duplicate key error. The `sequenceNumber` field on the `auditlogs` collection defaults to `null` for all entries, and since there's a unique index on `sequenceNumber`, only the first `null`-valued entry succeeds. All subsequent audit events are lost.

### Server Console Logs (Terminal — from every login/impersonation action)

```
[Audit] Failed to log audit event: MongoServerError: E11000 duplicate key error collection: mhs.auditlogs index: sequenceNumber_1 dup key: { sequenceNumber: null }
    at InsertOneOperation.handleOk (C:\Users\dRUNKENbAT\RVR\Projects\MHS2\node_modules\.pnpm\mongodb@6.20.0\node_modules\mongodb\src\operations\insert.ts:79:13)
    at tryOperation (C:\Users\dRUNKENbAT\RVR\Projects\MHS2\node_modules\.pnpm\mongodb@6.20.0\node_modules\mongodb\src\operations\execute_operation.ts:290:26)
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async executeOperation (C:\Users\dRUNKENbAT\RVR\Projects\MHS2\node_modules\.pnpm\mongodb@6.20.0\node_modules\mongodb\src\operations\execute_operation.ts:119:12)
    at async Collection.insertOne (C:\Users\dRUNKENbAT\RVR\Projects\MHS2\node_modules\.pnpm\mongodb@6.20.0\node_modules\mongodb\src\collection.ts:294:12) {
  errorLabelSet: Set(0) {},
  errorResponse: {
    index: 0,
    code: 11000,
    errmsg: 'E11000 duplicate key error collection: mhs.auditlogs index: sequenceNumber_1 dup key: { sequenceNumber: null }',
    keyPattern: { sequenceNumber: 1 },
    keyValue: { sequenceNumber: null }
  },
  index: 0,
  code: 11000,
  keyPattern: { sequenceNumber: 1 },
  keyValue: { sequenceNumber: null }
}
```

### Root Cause

`sequenceNumber` is not auto-incremented before insertion. The schema has a unique index on this field, but the field is never populated, defaulting to `null` for every entry.

### Suggested Fix

Remove the unique constraint on `sequenceNumber`, OR implement auto-increment logic (e.g., find max + 1, or use a counter collection), OR make the field optional without a unique index.

---

## Issue #2: 🐛 HIGH — Impersonation Redirect Opens Blank Page (Route Mismatch)

| Field | Value |
|-------|-------|
| **Severity** | 🔴 HIGH |
| **Affected Panel** | Super Admin → Admin |
| **Affected Feature** | Impersonation (PRD §7.1 US-SA-03) |
| **Status** | 🐛 To be Fixed |

### Description

When Super Admin clicks the ⚡Login button to impersonate an Owner, the JWT token is generated correctly, but the browser redirect goes to `http://localhost:5174/admin?token=...`. The Admin Panel's React Router does **not** have a route for `/admin`, causing a completely blank page.

### Browser Console Logs (Brave — Admin Panel)

```
[WARNING] No routes matched location "/admin"  @ http://localhost:5174/node_modules/.vite/deps/react-router-dom.js?v=5b840c96:213
[WARNING] No routes matched location "/admin"  @ http://localhost:5174/node_modules/.vite/deps/react-router-dom.js?v=5b840c96:213
[ERROR] Failed to load resource: the server responded with a status of 404 (Not Found) @ http://localhost:5174/favicon.ico:0
```

### UI Snapshot

Page rendered blank white screen with no visible content (snapshot was empty `{ }`).

### JWT Payload (Decoded — valid token)

```json
{
  "sub": "6a1ec67bd46f5036484ecf86",
  "orgId": "6a1ec67bd46f5036484ecf85",
  "branchId": null,
  "userType": "owner",
  "isSuperAdmin": false,
  "roles": [],
  "aud": "admin",
  "impersonatedBy": "super-admin",
  "iat": 1780403819,
  "exp": 1780404719,
  "jti": "cc58b6e6-9d71-4a0e-8612-3a9398f04962"
}
```

### Suggested Fix

Either:
- Change the Super Admin impersonation redirect URL to `/dashboard?token=...` instead of `/admin?token=...`
- OR add a catch-all route in the Admin Panel's React Router that handles `/admin` and extracts the token, then redirects to `/dashboard`.

---

## Issue #3: 🐛 MEDIUM — Feature/Module Assignment Not Present on Create Organization Form

| Field | Value |
|-------|-------|
| **Severity** | 🟡 MEDIUM |
| **Affected Panel** | Super Admin |
| **Affected Feature** | Organization Creation (PRD §7.1 US-SA-01) |
| **Status** | 🐛 To be Fixed |

### Description

The Create Organization form (`/organisations/new`) renders 5 sections:
1. Basic Information
2. Owner / Login Details
3. Branding
4. Localization
5. Subscription

However, the **Feature/Module Assignment** section required by PRD AC-04 is completely absent. There is no way to toggle clinical, billing, lab, pharmacy, or other modules on/off during organization creation.

### PRD Reference

> US-SA-01 AC-04: "Features/modules can be toggled on/off at creation time"

### Form Sections Present (Snapshot Verified)

- ✅ Basic Information (Org Name*, Org Code*)
- ✅ Owner / Login Details (First Name*, Last Name*, Email*, Phone, Password*)
- ✅ Branding (Logo upload, Favicon upload, Primary Color, Secondary Color)
- ✅ Localization (Timezone, Date Format, Currency, Language)
- ✅ Subscription (Mode, Rate)
- ❌ Feature/Module Assignment — **MISSING**

---

## Issue #4: 🐛 LOW — Template List Shows Duplicate Entries

| Field | Value |
|-------|-------|
| **Severity** | 🟢 LOW |
| **Affected Panel** | Super Admin |
| **Affected Feature** | Report Template Builder (PRD §7.1 US-SA-04) |
| **Status** | 🐛 To be Fixed |

### Description

The Templates page (`/templates`) lists every template **twice** in the UI. Examples of duplicated entries observed:

- "Professional Letterhead" — appears 2 times
- "Manipal / University Hospital Style" — appears 2 times
- "Medanta / Max Premium Letterhead" — appears 2 times
- "Progressive Green Letterhead" — appears 2 times
- "AIIMS / Government Hospital Style" — appears 2 times
- "Apollo Hospitals Style" — appears 2 times
- "Minimal Lab Report" — appears 2 times
- "Modern Clean" — appears 2 times
- "Discharge Summary Header" — appears 2 times
- "OPD Consultation Slip" — appears 2 times
- "Lab Report with Barcode" — appears 2 times
- "Prescription Pad Header" — appears 2 times
- "Billing / Receipt Header" — appears 2 times
- "Classic Hospital Header" — appears 2 times

**API Response:** `GET /api/templates` returns 200 — duplication likely from having both global and org-scoped copies, or data seeding issue.

---

## Warning #5: ⚠️ TRIVIAL — Favicon Missing (404)

| Field | Value |
|-------|-------|
| **Severity** | ⚪ TRIVIAL |
| **Affected Panel** | Admin Panel (likely all) |
| **Status** | ⚠️ Warning |

### Browser Console Logs

```
[ERROR] Failed to load resource: the server responded with a status of 404 (Not Found) @ http://localhost:5174/favicon.ico:0
```

---

## Warning #6: ⚠️ LOW — Revenue Chart Placeholder

| Field | Value |
|-------|-------|
| **Severity** | ⚪ LOW |
| **Affected Panel** | Super Admin Dashboard |
| **Status** | ⚠️ Warning |

### Description

The Super Admin Dashboard shows a "Revenue Trend" section but the chart area renders a placeholder: **"Revenue chart — coming soon"**. This is a UI completeness issue.

### Snapshot

```
- heading "Revenue Trend" [level=2]:
  - img
  - text: Revenue Trend
- generic: Revenue chart — coming soon
```

---

## Console Error Summary (All Panels Tested)

| # | Error/Warning | Panel | Count | Details |
|---|--------------|-------|-------|---------|
| 1 | `MongoServerError: E11000` auditlogs | All (Server) | Every action | `sequenceNumber: null` dup key |
| 2 | `No routes matched location "/admin"` | Admin | 2 per impersonation | React Router warning |
| 3 | `GET /favicon.ico 404` | Admin | 1 | Missing favicon resource |
| 4 | `React Router v7 Future Flag Warning` | Admin | 2 | Non-critical migration notice |

### Super Admin Panel Browser Console
- **Errors:** 0
- **Warnings:** 2 (standard React DevTools + Vite HMR info)

### Admin Panel Browser Console
- **Errors:** 1 (favicon 404)
- **Warnings:** 4 (2 React Router route mismatch + 2 React Router v7 future flags)

---

## Test Browser Details

- **Browser:** Brave Browser (Chromium 131+)
- **Test Engine:** Playwright CLI (`@playwright/cli`)
- **Mode:** Automated interactive testing with snapshots
- **DevTools Console:** Monitored throughout test session
- **Network:** All API calls monitored (billing/overview, organizations, templates, dynamic-forms, auth/login, reports/dashboard)

---

> **4 Bugs + 2 Warnings logged with full console logs and snapshots.**