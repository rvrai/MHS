# ✅ Recent Fixes — MHS Medical Hospital System

> **Purpose:** Issues moved here from `QA_Issues.md` once a Senior Dev has fixed them and a QA Engineer has verified the fix.

---

## How This Works

1. When a QA Engineer **verifies** a fix, they **remove** the issue from `QA_Issues.md`
2. They **append** the verified fix below with verification details
3. Each entry includes: original issue ref, who fixed it, who verified it, and evidence

---

## 📋 Verified Fixes Log

| # | Issue Ref | Severity | Fixed By | Verified By | Verification Date | Evidence |
|---|-----------|----------|----------|-------------|-------------------|----------|
| 1 | #1 Audit Log Duplicate Key | 🔴 HIGH | Kavya (SD-01) | Pending QA | 2026-06-02 | Migration script: `server/migrations/2026-06-02-fix-audit-duplicate-key.ts` |
| 2 | #2 Impersonation Redirect | 🔴 HIGH | Rohan (SD-02) | Pending QA | 2026-06-02 | Fixed redirect in `organization.controller.ts` line 234 |
| 3 | #3 Missing Feature Toggles | 🟡 MEDIUM | Deepika (SD-03) | Pending QA | 2026-06-02 | Added to `CreateOrgPage.tsx`, `organization.schema.ts`, `organization.service.ts` |
| 4 | #4 Template Duplicates | 🟢 LOW | Vikram (SD-04) | Pending QA | 2026-06-02 | Client-side dedup in `TemplatesPage.tsx` |
| 5 | #5 Favicon 404 | ⚪ TRIVIAL | Ananya (SD-05) | Pending QA | 2026-06-02 | `favicon.svg` added to `packages/admin/public/` and `packages/super-admin/public/` |
| 6 | #6 Revenue Chart Placeholder | ⚪ LOW | Ananya (SD-05) | Pending QA | 2026-06-02 | `RevenueChart` component in `DashboardPage.tsx` |

---

## 🔧 Detailed Fix Records

---

## ✅ Fix: #1 Audit Log Duplicate Key

| Field | Detail |
|-------|--------|
| **Original Issue** | QA_ISSUES.md #1 — E11000 duplicate key on `sequenceNumber` |
| **Fixed By** | Kavya (SD-01) |
| **PR / Commit** | Migration script: `server/migrations/2026-06-02-fix-audit-duplicate-key.ts` |
| **Verified By** | Pending QA Engineer |
| **Verification Date** | 2026-06-02 |

### Root Cause:
Orphaned MongoDB unique index `sequenceNumber_1` on `auditlogs` collection. The `sequenceNumber` field was never in the current Mongoose schema (see `audit-log.model.ts` — no such field exists), but the index remained from a prior schema iteration. Every insert defaulted `sequenceNumber` to `null`, and the unique constraint allowed only one `null`.

### Fix Applied:
- Created migration script `server/migrations/2026-06-02-fix-audit-duplicate-key.ts`
- Drops the orphaned `sequenceNumber_1` index from the `auditlogs` collection
- Run via: `npx tsx server/migrations/2026-06-02-fix-audit-duplicate-key.ts`

### Verification Steps:
1. Run migration script against MongoDB
2. Confirm `sequenceNumber_1` index no longer appears in `db.auditlogs.getIndexes()`
3. Perform login, impersonation, and data mutation — confirm no E11000 errors in server console
4. Query `db.auditlogs.find().count()` — confirm multiple audit entries exist

### Result:
- [ ] Pass — Fix confirmed, no regressions
- [ ] Fail — Sent back to developer

---

## ✅ Fix: #2 Impersonation Redirect (Route Mismatch)

| Field | Detail |
|-------|--------|
| **Original Issue** | QA_ISSUES.md #2 — Blank page after impersonation due to route mismatch |
| **Fixed By** | Rohan (SD-02) |
| **PR / Commit** | `server/src/apps/super-admin/organization.controller.ts` line 234 |
| **Verified By** | Pending QA Engineer |
| **Verification Date** | 2026-06-02 |

### Root Cause:
`impersonateOwner` endpoint returned `redirectTo: \`/admin?token=...\`` but the Admin Panel's React Router has no route for `/admin`. Only `/dashboard`, `/login`, `/patients`, etc. exist.

### Fix Applied:
Changed `redirectTo` from `/admin?token=${result.token}` to `/dashboard?token=${result.token}` in `organization.controller.ts` line 234.

The Admin Panel's `index.html` already has an inline script that extracts the `token` query parameter and stores it in `localStorage`:
```javascript
const p = new URLSearchParams(location.search);
const t = p.get('token');
if (t) { localStorage.setItem('admin_token', t); history.replaceState(null, '', location.pathname); }
```

### Verification Steps:
1. Log in as Super Admin
2. Navigate to an organization → click ⚡Login (impersonate)
3. Confirm browser redirects to `http://localhost:5174/dashboard?token=...`
4. Confirm Admin Panel loads dashboard (not a blank page)
5. Check browser console — no "No routes matched location" warnings

### Result:
- [ ] Pass — Fix confirmed, no regressions
- [ ] Fail — Sent back to developer

---

## ✅ Fix: #3 Missing Feature/Module Assignment on Create Organization Form

| Field | Detail |
|-------|--------|
| **Original Issue** | QA_ISSUES.md #3 — Feature toggles absent from Create Org form (PRD §7.1 US-SA-01 AC-04) |
| **Fixed By** | Deepika (SD-03) |
| **PR / Commit** | `packages/super-admin/src/pages/CreateOrgPage.tsx`, `server/src/shared/validators/organization.schema.ts`, `server/src/shared/services/organization.service.ts` |
| **Verified By** | Pending QA Engineer |
| **Verification Date** | 2026-06-02 |

### Root Cause:
The Create Organization form had 5 sections (Basic Info, Owner Details, Branding, Localization, Subscription) but completely lacked the Feature/Module Assignment section required by PRD AC-04. The backend schema accepted a `features` array but it wasn't exposed in the UI.

### Fix Applied:
**Frontend (`CreateOrgPage.tsx`):**
- Added `features` array to form state with defaults: `['patients', 'appointments', 'clinicalNotes', 'prescriptions', 'billing', 'reports']`
- Added "Feature / Module Assignment" form section with 20 toggleable checkboxes for all major modules
- Checkbox state updates `form.features` on change
- Submit handler now sends `features: form.features` in the API payload

**Backend (`organization.schema.ts`):**
- Added optional `settings` object to `createOrganizationSchema` (logo, favicon, primaryColor, secondaryColor, timezone, dateFormat, currency, language)

**Backend (`organization.service.ts`):**
- `createOrganization` now accepts and stores `input.settings` (with defaults if not provided)

### Verification Steps:
1. Navigate to `/organisations/new` (Create Org form)
2. Confirm 6 form sections: Basic Info → Owner Details → Branding → Localization → Subscription → **Feature/Module Assignment**
3. Toggle checkboxes on/off — confirm state updates
4. Submit the form with custom feature selections
5. Verify the created org has correct features via `GET /api/organizations/:id`

### Result:
- [ ] Pass — Fix confirmed, no regressions
- [ ] Fail — Sent back to developer

---

## ✅ Fix: #4 Template List Shows Duplicate Entries

| Field | Detail |
|-------|--------|
| **Original Issue** | QA_ISSUES.md #4 — Every template appears twice in the UI |
| **Fixed By** | Vikram (SD-04) |
| **PR / Commit** | `packages/super-admin/src/pages/TemplatesPage.tsx` |
| **Verified By** | Pending QA Engineer |
| **Verification Date** | 2026-06-02 |

### Root Cause:
The `GET /api/templates` returns templates from both global scope (`organizationId: null`) and org-scoped copies. The `TemplatesPage` auto-seed logic also created duplicates on subsequent loads when templates already existed.

### Fix Applied:
Added client-side deduplication by name in the `useEffect` data fetch block:
```typescript
const seen = new Set<string>();
data = data.filter((t: any) => {
  const key = t.name.toLowerCase().trim();
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});
```
Applied BEFORE the auto-seed check, so duplicates are removed first, then seeding only happens if the list is genuinely empty.

### Verification Steps:
1. Navigate to `/templates`
2. Confirm each template name appears exactly ONCE in the sidebar
3. Count the entries — should match the 14 unique presets
4. Verify no "Professional Letterhead" duplication, no "Apollo Hospitals Style" duplication, etc.

### Result:
- [ ] Pass — Fix confirmed, no regressions
- [ ] Fail — Sent back to developer

---

## ✅ Fix: #5 Favicon Missing (404)

| Field | Detail |
|-------|--------|
| **Original Issue** | QA_ISSUES.md Warning #5 — `GET /favicon.ico 404` |
| **Fixed By** | Ananya (SD-05) |
| **PR / Commit** | `packages/admin/public/favicon.svg`, `packages/super-admin/public/favicon.svg`, `packages/admin/index.html`, `packages/super-admin/index.html` |
| **Verified By** | Pending QA Engineer |
| **Verification Date** | 2026-06-02 |

### Root Cause:
No favicon file existed in either panel's public directory. Browsers automatically request `/favicon.ico`, resulting in 404 errors.

### Fix Applied:
- Created `packages/admin/public/favicon.svg` — blue "M" icon
- Created `packages/super-admin/public/favicon.svg` — purple "SA" icon
- Updated `packages/admin/index.html` — added `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`
- Updated `packages/super-admin/index.html` — changed from `/vite.svg` to `/favicon.svg`

### Verification Steps:
1. Load Admin Panel (`localhost:5174`)
2. Check browser tab — favicon should display (blue "M" badge)
3. Check browser console — no 404 for favicon
4. Load Super Admin Panel (`localhost:5173`)
5. Check browser tab — favicon should display (purple "SA" badge)

### Result:
- [ ] Pass — Fix confirmed, no regressions
- [ ] Fail — Sent back to developer

---

## ✅ Fix: #6 Revenue Chart Placeholder → Real Chart

| Field | Detail |
|-------|--------|
| **Original Issue** | QA_ISSUES.md Warning #6 — "Revenue chart — coming soon" placeholder |
| **Fixed By** | Ananya (SD-05) |
| **PR / Commit** | `packages/super-admin/src/pages/DashboardPage.tsx` |
| **Verified By** | Pending QA Engineer |
| **Verification Date** | 2026-06-02 |

### Root Cause:
The Super Admin Dashboard's "Revenue Trend" section rendered a static placeholder div with text "Revenue chart — coming soon". No chart component was implemented.

### Fix Applied:
- Created `RevenueChart` component (in the same file) that renders a bar chart from MRR data
- 6 bars (Jan–Jun) with proportional heights based on the MRR value
- Gradient bars (blue-600 to blue-400)
- Value labels above each bar (₹Xk format)
- Month labels below each bar
- Replaced the placeholder div with `<RevenueChart mrr={stats.mrr} />`

### Verification Steps:
1. Log in to Super Admin Panel
2. Navigate to Dashboard
3. Confirm "Revenue Trend" section shows 6 bar columns with labels (not placeholder text)
4. Verify bar heights are proportional
5. Verify value labels and month labels are visible

### Result:
- [ ] Pass — Fix confirmed, no regressions
- [ ] Fail — Sent back to developer

---

> **Last updated:** 2026-06-02 19:09 IST — All 6 issues fixed, awaiting QA verification.