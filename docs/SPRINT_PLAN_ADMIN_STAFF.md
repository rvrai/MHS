# Sprint Plan — Admin Panel & Staff Panel Features + Bug Fixes

> **Version:** 1.0.0  
> **Date:** 2026-06-26  
> **Author:** Systems Analyst  
> **Status:** Planning Complete  
> **Context:** Super Admin Panel is complete (17/22 features ✅). Admin Panel has 31 page files but many are shallow shells or placeholder UIs. Staff Panel has only 7 of 18 planned pages — severely incomplete. 7 bugs documented (6 fixed awaiting QA verification, 1 active).

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Senior Testers Assignment](#2-senior-testers-assignment)
3. [Sprint 7: Bug Fix Sprint (Current Active + QA Verification)](#3-sprint-7-bug-fix-sprint)
4. [Sprint 8: Admin Panel — Shallow Shells to Full Features](#4-sprint-8-admin-panel--shallow-shells-to-full-features)
5. [Sprint 9: Admin Panel Extended — Missing Workflows](#5-sprint-9-admin-panel-extended--missing-workflows)
6. [Sprint 10: Staff Panel — Core Clinical Features](#6-sprint-10-staff-panel--core-clinical-features)
7. [Sprint 11: Staff Panel — HR Self-Service + Approval Workflows](#7-sprint-11-staff-panel--hr-self-service--approval-workflows)
8. [Sprint 12: Staff Panel — Reports & Inventory Access](#8-sprint-12-staff-panel--reports--inventory-access)
9. [Sprint 13: Cross-Panel Polish & Final QA](#9-sprint-13-cross-panel-polish--final-qa)
10. [Tester Bug Log Template](#10-tester-bug-log-template)

---

## 1. Executive Summary

### Current State Assessment

| Panel | Planned Tasks (IMPLEMENTATION_PLAN.md) | Pages Built | Status |
|-------|--------------------------------------|-------------|--------|
| **Super Admin** | 14 tasks (S01–S14) | ~12 pages | ✅ 85% Complete — 1 active bug |
| **Admin** | 30 tasks (A01–A30) | 31 page files | ⚠️ 50% Complete — Most are shallow CRUD shells |
| **Staff** | 18 tasks (T01–T18) | 7 pages | 🔴 25% Complete — Severely incomplete |
| **Customer** | 13 tasks (C01–C13) | Not assessed | Out of scope for this plan |

### Gaps Identified

**Admin Panel Gaps:**
- `ReportsPage.tsx` — Static placeholder cards; no real chart data or report generation
- `BirthReportsPage.tsx` — Contains `TODO: open create modal` — modal never implemented
- `OperationReportsPage.tsx` — Likely similar shallow shell
- `BillingPage.tsx` — Basic invoice form exists but no payment tracking / history
- `InventoryPage.tsx` — List view exists but no Purchase Order workflow, GRN, or low-stock alerts
- `HrPage.tsx` — Employee list exists but no complaints workflow, policy management, or payroll processing UI
- `FacilitiesPage.tsx` — Needs verification of CRUD completeness
- `RoomsPage.tsx` — List view exists but no bed occupancy dashboard visualization
- `ConsultationPaymentsPage.tsx` — Needs verification of daily summary aggregation
- `HospitalExpensesPage.tsx` — Needs verification
- `WardSupplyPage.tsx` — Needs verification
- `VaccinationPage.tsx` — Needs verification
- `LabPage.tsx` — Needs verification of lab test workflow
- `RadiologyPage.tsx` — Needs verification
- `SuppliersPage.tsx` — List view exists but no supplier management workflow
- `ReportsPage.tsx` — Static cards only; analytics charts from IMPLEMENTATION_PLAN A17 missing

**Staff Panel Gaps (MISSING ENTIRELY):**
- T10: Visit Management (create, view, old vs new comparison)
- T11: Dynamic Form Filling (clinical + lab)
- T12: Save & Save & Print workflow
- T13: Side-by-side report comparison
- T14: Bed occupancy view
- T15: Birth report recording
- T16: Operation report recording + status updates
- T17: Consultation payment recording
- T18: Inventory viewing (pharmacist role)
- T07: Approval queue (hierarchy-based: leaves, reimbursements)
- T08: Patient search & history viewing (partially in PatientsPage.tsx — needs verification)
- T09: Patient medical history with alert flags

---

## 2. Senior Testers Assignment

Two Senior QA Testers are assigned to browser-test the system after each sprint, run the project locally, exercise every feature end-to-end, and file bug reports.

### Tester 1: Priya (QA-01) — Senior QA Engineer

**Responsibilities:**
- Primary tester for **Admin Panel** (all modules)
- Runs the full project stack locally (ports 3001–3004 + Vite dev servers)
- Tests every Admin Panel page after Sprint 8 and Sprint 9
- Documents bugs using the Bug Log Template (§10)
- Verifies previously fixed bugs from RecentFix.md
- Focus areas: RBAC permission enforcement, data sharing policies, inventory workflows, payroll processing

**Testing Protocol:**
1. `docker-compose up` or `pnpm dev` to start all services
2. Navigate to Admin Panel (`http://localhost:5174`)
3. Log in with seeded admin credentials
4. For each feature, follow the "Steps to Reproduce" from the task description
5. Check browser console (F12) for errors, failed API calls, 4xx/5xx responses
6. Verify MongoDB data persistence (check collections via `mongosh` or Compass)
7. Test edge cases: empty states, max values, rapid clicks, network disconnection
8. Capture full-page screenshots of UI issues

---

### Tester 2: Arjun (QA-02) — Senior QA Engineer

**Responsibilities:**
- Primary tester for **Staff Panel** (all modules)
- Tests every Staff Panel page after Sprint 10, Sprint 11, and Sprint 12
- Tests cross-panel impersonation flow from Super Admin → Staff
- Documents bugs using the Bug Log Template (§10)
- Focus areas: Dynamic form rendering, clinical data accuracy, PDF generation, hierarchy approval chains

**Testing Protocol:**
1. Start all services
2. Navigate to Staff Panel (`http://localhost:5175`)
3. Log in with seeded staff credentials (doctor, nurse, pharmacist roles)
4. Test with multiple roles to verify RBAC restrictions
5. For clinical features, create real test data through the UI (not just API)
6. Verify form field range validation (out-of-range values should render bold)
7. Test Save & Print workflow — verify PDF output
8. Test side-by-side comparison with at least 2 visits per patient

---

## 3. Sprint 7: Bug Fix Sprint (Current Active + QA Verification)

**Duration:** 3 days  
**Priority:** P0 (blocks further testing)  
**Assigned Testers:** Priya (QA-01) + Arjun (QA-02)

### Task B01: Verify 6 Fixed Bugs from RecentFix.md
| Field | Detail |
|-------|--------|
| **Module** | All Panels |
| **Complexity** | Low |
| **Est. Days** | 1 |
| **Assignee** | Priya (QA-01) |
| **Dependencies** | All 6 fixes deployed |

**Description:**  
All 6 fixes from RecentFix.md are marked "Pending QA" and must be verified in-browser before any new development starts.

**Verification Checklist:**

| Fix # | Issue | How to Verify | Expected Result |
|-------|-------|--------------|-----------------|
| #1 | Audit Log Duplicate Key | Run migration script, perform 3+ logins, impersonate, check server console | Zero E11000 errors |
| #2 | Impersonation Redirect | Impersonate an owner → observe redirect URL | Redirects to `/dashboard?token=...`, dashboard loads |
| #3 | Missing Feature Toggles | Open Create Organization form | 6 sections visible including Feature/Module Assignment with 20+ checkboxes |
| #4 | Template Duplicates | Navigate to Super Admin → Templates | Each template appears exactly once (14 unique presets) |
| #5 | Favicon 404 | Load Admin and Super Admin panels | Browser tab shows favicon, no 404 in console |
| #6 | Revenue Chart Placeholder | Super Admin Dashboard → Revenue Trend section | 6 bar columns with value labels, NOT "coming soon" text |

**Bug Log Template for this task:**
```
Bug ID: B01-{Fix#}
Tester: Priya (QA-01)
Fix Verified: ✅ Pass / ❌ Fail
Evidence: [Screenshot / Console Log / API Response]
If Failed — What Happened: [Description]
If Failed — Root Cause Suspected: [Analysis]
```

---

### Task B02: Fix Active Issue #28 — Logo/Favicon Upload Refined
| Field | Detail |
|-------|--------|
| **Module** | Super Admin — Organization Form |
| **Complexity** | Medium |
| **Est. Days** | 2 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Priya (QA-01) |
| **Priority** | 🔴 HIGH |

**Description:**  
The Organisation Add/Edit form must separate URL-based and local-file logo/favicon uploads. Currently, selecting a local file populates the URL field with the local file path. The fix requires:
1. Two distinct input mechanisms: URL field (unchanged) + File picker button
2. Local file path must NEVER appear in any visible input
3. File preview thumbnail + filename shown next to Choose File button
4. Upload via `multipart/form-data` to server endpoint
5. Server saves file and returns a public URL to store as the organization's logo/favicon

**Steps to Reproduce (for QA):**
1. Login as Super Admin → Add/Edit Organization
2. Click "Choose File" for Logo
3. Verify URL field remains empty
4. Verify thumbnail preview + filename appear
5. Submit form → verify organization created with valid logo URL
6. Edit organization → verify existing logo displays

**API Validation Points:**
- POST/PUT to organization endpoint must accept `multipart/form-data`
- Response must include the uploaded file's public URL
- File type validation: only image types (png, jpg, jpeg, svg, webp)
- File size limit: 5MB

**Bug Log Template:**
```
Bug ID: B02-{Seq}
Tester: Priya (QA-01)
Scenario: [e.g., "Upload 8MB PNG file"]
What Happened: [e.g., "Form submitted but logo not saved"]
Console Errors: [Paste exact error]
API Response: [Status code + body]
Expected: [What should have happened]
Root Cause: [If identifiable]
```

---

### Task B03: Full Regression Pass on Super Admin Panel
| Field | Detail |
|-------|--------|
| **Module** | Super Admin — All Features |
| **Complexity** | Medium |
| **Est. Days** | 1 |
| **Assignee** | Priya (QA-01) |
| **Dependencies** | B01, B02 complete |

**Description:**  
After all bug fixes are verified, run a full regression pass on every Super Admin feature from the QA_REPORT.md checklist:

| # | Feature | Test Action |
|---|---------|------------|
| 1 | Organization CRUD | Create, edit, archive, restore an org |
| 2 | Salt Generation | Verify salt appears in org detail |
| 3 | Subscription & Billing | Change subscription mode, verify MRR updates |
| 4 | Org Status Management | Cycle through lead→onboarded→paused→archived |
| 5 | Feature Assignment | Toggle features on/off, verify persistence |
| 9 | Impersonation | Impersonate owner, verify redirect + banner |
| 10 | Report Templates | Create, edit, delete a template |
| 11 | Dynamic Form Builder | Create a form with fields + range sets |
| 13 | Login | Logout and re-login with seeded credentials |

**Expected Deliverable:** Regression sign-off checklist with ✅/❌ for each feature.

---

## 4. Sprint 8: Admin Panel — Shallow Shells to Full Features

**Duration:** 5 days  
**Priority:** P1  
**Assigned Tester:** Priya (QA-01)  
**Reference:** IMPLEMENTATION_PLAN.md Phase 2 tasks A17–A27

### Task A17-R: Analytics Dashboard — Real Charts & Data
| Field | Detail |
|-------|--------|
| **Module** | M27 — Analytics & Reporting |
| **Complexity** | Medium |
| **Est. Days** | 2 |
| **Assignee** | Deepika (SD-03) |
| **Verifier** | Priya (QA-01) |

**Current State:** `ReportsPage.tsx` has static placeholder cards with gray boxes and no real data. `DashboardPage.tsx` has KPI cards but no charts.

**What to Build:**
1. Revenue chart (line or bar) with date range picker (7d/30d/90d/custom)
2. Per-doctor consultation count chart (bar chart)
3. Referral source breakdown (pie/donut chart)
4. Appointment trend (daily line chart for past 30 days)
5. All charts must fetch data from actual API endpoints: `GET /api/reports/revenue`, `GET /api/reports/doctor-performance`, `GET /api/reports/referrals`, `GET /api/reports/appointment-trends`

**QA Testing Protocol (Priya):**
```
1. Login as Admin → Dashboard page
2. Verify all 4 chart types render with real data (not placeholders)
3. Change date range → verify charts update with filtered data
4. Verify KPI cards show correct values matching chart data
5. Test empty state: seed DB with 0 appointments → verify charts show "No data" not crash
6. Check browser console for failed API calls
7. Verify chart labels are readable against dark background
```

**Bug Log Fields:** Chart type, expected data, actual data, API endpoint called, response status, console errors.

---

### Task A18-R: Bed Occupancy Dashboard — Real-Time Visualization
| Field | Detail |
|-------|--------|
| **Module** | M22 — Stay/Blocks/Rooms/Beds |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Priya (QA-01) |

**Current State:** `RoomsPage.tsx` has a basic list view. No visual occupancy dashboard exists.

**What to Build:**
1. Visual bed grid grouped by Ward → Room → Bed
2. Color coding: 🟢 Available / 🔵 Occupied / 🔴 Under Maintenance / 🟡 Reserved
3. Click a bed → slide-out panel with patient details, admission date, expected discharge
4. Real-time occupancy percentage meter at the top
5. Transfer history log per bed
6. API: `GET /api/beds/occupancy`, `GET /api/beds/:id/history`

**QA Testing Protocol (Priya):**
```
1. Seed 3 wards with 4 rooms each, 2-4 beds per room
2. Admit a patient to a bed → verify bed turns blue
3. Click the blue bed → verify patient details panel
4. Transfer patient to another bed → verify both beds update, transfer log recorded
5. Discharge patient → verify bed turns green, occupancy % drops
6. Open 2 browser tabs → admit patient in tab 1 → verify tab 2 updates (polling or WebSocket)
7. Test with 50+ beds → verify performance (no lag)
```

**Bug Log Fields:** Ward ID, Room ID, Bed ID, action performed, expected color, actual color, API response, console errors.

---

### Task A23-R: Consultation Payment — Daily Summary + Bank Reference Linking
| Field | Detail |
|-------|--------|
| **Module** | M24 — Consultation Payment Tracking |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Priya (QA-01) |

**Current State:** `ConsultationPaymentsPage.tsx` likely has basic list view only.

**What to Build:**
1. Daily collection summary card at top: date, total cash, total card, total cheque, total third-party
2. Payment breakdown by doctor (which doctor collected how much today)
3. Bank reference number linking for cheque/online payments
4. Date range filter for historical view
5. Export to CSV button
6. API: `GET /api/consultation-payments/summary?date=`, `GET /api/consultation-payments/by-doctor?date=`

**QA Testing Protocol (Priya):**
```
1. Record 5 consultation payments with mix of cash/card/cheque
2. Verify daily summary card shows correct totals per payment mode
3. Filter by yesterday → verify summary changes
4. Add bank reference to a cheque payment → verify it persists and displays
5. Export CSV → verify file downloads with correct columns
```

---

### Task A24-R: Inventory — Low Stock Alerts + Stock Movement Log
| Field | Detail |
|-------|--------|
| **Module** | M25 — Inventory & Procurement |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Priya (QA-01) |

**Current State:** `InventoryPage.tsx` has basic list with search.

**What to Build:**
1. Low-stock alert banner at top (items below reorder level)
2. Stock movement log per item (IN/OUT with quantity, date, reason, user)
3. Reorder level field per item with visual indicator
4. Batch expiry date tracking with expiring-soon warning
5. API: `GET /api/inventory/low-stock`, `GET /api/inventory/:id/movements`

**QA Testing Protocol (Priya):**
```
1. Create item with reorder level = 10, current stock = 5
2. Verify low-stock alert appears on inventory page
3. Verify item row shows red indicator
4. Add stock (+20) → verify movement log records the IN transaction
5. Remove stock (-3) → verify movement log records the OUT transaction
6. Set item expiry to 7 days from now → verify expiring-soon warning
```

---

### Task A25-R: Purchase Order Workflow — Full State Machine
| Field | Detail |
|-------|--------|
| **Module** | M25 — Inventory & Procurement |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Priya (QA-01) |

**Current State:** No purchase order page exists in the current file listing.

**What to Build:**
1. Purchase Order CRUD page
2. PO state machine: Draft → Submitted → Approved → Ordered → Partially Received → Received → Closed (7 states)
3. Status badge per state with distinct color
4. Approval workflow: Submit triggers notification to designated approver
5. Goods Receipt Note (GRN) creation linked to PO
6. API: `POST/GET/PUT /api/purchase-orders`, `POST /api/purchase-orders/:id/submit`, `POST /api/purchase-orders/:id/approve`, `POST /api/purchase-orders/:id/receive`

**QA Testing Protocol (Priya):**
```
1. Create PO with 3 line items → verify status = Draft
2. Submit PO → verify status changes to Submitted
3. Login as approver → approve PO → verify status = Approved
4. Create GRN against PO → verify status = Partially Received
5. Receive all items → verify status = Received
6. Try to edit a Submitted PO → verify action blocked
7. Try to approve own PO → verify action blocked (separation of duties)
```

---

### Task A30-R: Payroll Processing — Earnings, Deductions, Net Pay
| Field | Detail |
|-------|--------|
| **Module** | M26 — HRMS Extended |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Deepika (SD-03) |
| **Verifier** | Priya (QA-01) |

**Current State:** `PayrollPage.tsx` exists but likely basic. `HrPage.tsx` has employee listing.

**What to Build:**
1. Payroll run creation: select month/year, auto-populate employees
2. Per-employee earnings (basic, HRA, DA, allowances) and deductions (PF, PT, TDS, advances)
3. Auto-calculate net pay = sum(earnings) - sum(deductions)
4. Bulk processing: generate payroll for all active employees
5. Payroll history with month/year filter
6. Export payslip as PDF (reuse M15 PDF engine)
7. API: `POST /api/payroll/runs`, `GET /api/payroll/runs`, `GET /api/payroll/runs/:id`

**QA Testing Protocol (Priya):**
```
1. Create payroll run for June 2026
2. Verify all active employees appear in the run
3. Edit earnings for employee: Basic=30000, HRA=15000, DA=5000
4. Edit deductions: PF=3600, PT=200, TDS=5000
5. Verify net pay shows 41200 (30000+15000+5000-3600-200-5000)
6. Generate payslip → verify PDF downloads with correct amounts
7. Try creating duplicate run for same month → verify error handled gracefully
```

---

## 5. Sprint 9: Admin Panel Extended — Missing Workflows

**Duration:** 5 days  
**Priority:** P1  
**Assigned Tester:** Priya (QA-01)  
**Reference:** IMPLEMENTATION_PLAN.md remaining Admin tasks

### Task A03-R: Data Sharing Policy — Enforcement Middleware + UI
| Field | Detail |
|-------|--------|
| **Module** | M11 — Data Sharing Policies |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Priya (QA-01) |

**Description:**  
Implement the data sharing policy matrix UI where Admin configures which branches can see each other's data, and the middleware that enforces it on every API request.

**What to Build:**
1. Policy matrix: Branch × Branch grid with toggles (can share patients/appointments/billing)
2. Middleware that modifies MongoDB queries based on policy (inject `$or` for shared branches)
3. Audit log entry when policy changes
4. API: `GET/PUT /api/data-sharing-policies`, middleware at `server/src/shared/middleware/data-sharing.ts`

**QA Testing Protocol (Priya):**
```
1. Create 3 branches: A, B, C
2. Set policy: A shares patients with B, not C
3. Login as Branch A user → view patients → should see A + B patients
4. Login as Branch B user → view patients → should see B only (policy is directional)
5. Login as Branch C user → view patients → should see C only
6. Change policy to bidirectional A↔B → verify both branches see each other's data
7. Check audit log → policy change recorded
```

---

### Task A09-R: Leave Management — Full Approval Chain
| Field | Detail |
|-------|--------|
| **Module** | M26 — HRMS Extended |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Priya (QA-01) |

**Current State:** `LeavesPage.tsx` exists with basic listing.

**What to Build:**
1. Leave balance card per employee (sick, casual, earned leave counts)
2. Multi-level approval chain based on hierarchy (reporting manager → department head → HR)
3. Leave calendar view showing all employees' approved leaves
4. Conflict detection: prevent approving leave if too many staff already off
5. API: `GET /api/leaves/balances/:employeeId`, `PUT /api/leaves/:id/approve`, `PUT /api/leaves/:id/reject`

**QA Testing Protocol (Priya):**
```
1. Employee applies for 3 days casual leave
2. Reporting manager approves → status changes to "Manager Approved"
3. Department head approves → status changes to "Approved"
4. Employee's leave balance decreases by 3
5. Try to approve leave for employee with 0 balance → verify rejection
6. Set 3 employees on leave same day → 4th employee applies → verify conflict warning
```

---

### Task A28-R: HR Complaints — Full Workflow
| Field | Detail |
|-------|--------|
| **Module** | M26 — HRMS Extended |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Priya (QA-01) |

**What to Build:**
1. Complaint submission form (type: harassment/discrimination/grievance/other, description, attachments)
2. Anonymous submission option
3. Status workflow: Submitted → Under Review → Investigating → Resolved → Closed
4. HR-only view with assign-to-self, status updates, resolution notes
5. API: `POST /api/hr/complaints`, `GET /api/hr/complaints`, `PUT /api/hr/complaints/:id/status`

**QA Testing Protocol (Priya):**
```
1. Submit complaint as employee → verify status = Submitted
2. Login as HR → view complaint list → verify complaint visible
3. Assign complaint to self → status changes to Under Review
4. Update to Investigating → add investigation notes
5. Resolve → add resolution, status = Resolved
6. Close → status = Closed
7. Submit anonymous complaint → verify complainant name shows "Anonymous" in HR view
```

---

### Task A29-R: HR Policies — Versioned + Acknowledgment Tracking
| Field | Detail |
|-------|--------|
| **Module** | M26 — HRMS Extended |
| **Complexity** | Medium |
| **Est. Days** | 1 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Priya (QA-01) |

**What to Build:**
1. Policy CRUD with version history (each edit creates new version)
2. Policy publishing: publish to all staff or specific departments
3. Acknowledgment tracking: which employees have read/acknowledged each policy
4. Dashboard widget: unacknowledged policies count
5. API: `POST/GET/PUT /api/hr/policies`, `POST /api/hr/policies/:id/acknowledge`

**QA Testing Protocol (Priya):**
```
1. Create "Code of Conduct v1" → publish to all departments
2. Login as staff → see policy notification
3. Acknowledge policy → verify acknowledgment recorded with timestamp
4. Edit policy → creates v2 → v1 archived but still visible
5. Verify staff who acknowledged v1 must re-acknowledge v2
6. HR dashboard shows "2 unacknowledged" for staff who haven't acknowledged v2
```

---

## 6. Sprint 10: Staff Panel — Core Clinical Features

**Duration:** 5 days  
**Priority:** P0 (Staff Panel is 75% incomplete)  
**Assigned Tester:** Arjun (QA-02)  
**Reference:** IMPLEMENTATION_PLAN.md Phase 3 tasks T08–T13

### Task T08-R: Patient Search & History Viewing
| Field | Detail |
|-------|--------|
| **Module** | M16 — Patient Management |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 CRITICAL — Foundation for all clinical features |

**Current State:** `PatientsPage.tsx` exists in staff package but needs verification of completeness.

**What to Build (if incomplete):**
1. Patient search by name, MRN, phone, or national ID
2. Patient detail view: demographics, contact, insurance, emergency contact
3. Encrypted PII fields (name, phone, national ID) decrypted at display time
4. Visit history timeline per patient
5. Quick-action buttons: New Visit, View History, Print Card
6. API: `GET /api/patients/search?q=`, `GET /api/patients/:id`, `GET /api/patients/:id/visits`

**QA Testing Protocol (Arjun):**
```
1. Search for patient by partial name → verify results with fuzzy matching
2. Click patient → verify detail view with all fields
3. Verify encrypted fields display as plaintext (decrypted)
4. Verify visit history shows in reverse chronological order
5. Click "New Visit" → verify navigation to visit creation page
6. Search for non-existent patient → verify "No patients found" message
7. Test with special characters in name (O'Brien, María) → verify search works
```

---

### Task T10-R: Visit Management — Create, View, Old vs New Comparison
| Field | Detail |
|-------|--------|
| **Module** | M17 — Visit & Appointment Management |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 CRITICAL |

**Current State:** NOT BUILT. No visit management page exists in Staff Panel.

**What to Build:**
1. Create new visit: select patient, visit type (OPD/IPD/Emergency/Follow-up), doctor, department
2. Chief complaint + HDM (history of present illness) fields
3. Vitals capture: BP, pulse, temp, SpO2, weight, height, BMI (auto-calculated)
4. Old vs new comparison view: when patient has previous visits, show side-by-side with bold changes
5. Visit status: In Progress → Completed
6. API: `POST /api/visits`, `GET /api/visits/:id`, `GET /api/patients/:id/visits`

**QA Testing Protocol (Arjun):**
```
1. Create new visit for patient with no prior visits
2. Verify all fields save correctly
3. Create second visit for same patient with different vitals
4. Verify "Compare with Previous" button appears
5. Click compare → verify side-by-side view
6. Verify changed values appear in bold (per DESIGN.md §4.4)
7. Verify vitals out of normal range appear in red
8. Test with patient who has 5+ prior visits → verify comparison works with any pair
```

---

### Task T11-R: Dynamic Form Filling — Clinical + Lab Forms
| Field | Detail |
|-------|--------|
| **Module** | M13 — Dynamic Form Renderer & Filler |
| **Complexity** | High |
| **Est. Days** | 2.5 |
| **Assignee** | Deepika (SD-03) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 CRITICAL |

**Current State:** NOT BUILT in Staff Panel. Form filler exists in Admin package (`DynamicFormFiller.tsx`) but not in Staff.

**What to Build:**
1. Form selector: dropdown of available clinical/lab forms assigned to this organization
2. Dynamic rendering based on form schema (field types: text, number, select, radio, checkbox, textarea, date, file)
3. Range validation per field based on patient age/gender (from form's range sets)
4. Out-of-range values render in **bold red** with warning icon
5. Formula fields auto-calculate (e.g., BMI = weight / height², eGFR, MAP)
6. Conditional notes display when values are out of range
7. Unit formatting with superscript/subscript per field config
8. API: `GET /api/dynamic-forms?type=clinical`, `POST /api/observations`

**QA Testing Protocol (Arjun):**
```
1. Select a clinical form (e.g., "Fever Assessment")
2. Verify all fields render with correct input types
3. Enter a value outside normal range (e.g., temp = 42°C)
4. Verify the value renders BOLD RED
5. Verify conditional note appears (e.g., "Critical: Immediate attention required")
6. Enter a formula field's dependencies → verify formula auto-calculates
7. Verify unit displays with correct superscript (e.g., mg/dL, m²)
8. Enter patient age as 5 years → verify pediatric range sets apply instead of adult
9. Save form → verify observation recorded in database
10. Re-open saved form → verify all values preserved
```

---

### Task T12-R: Save & Save & Print Workflow
| Field | Detail |
|-------|--------|
| **Module** | M15 — PDF Generation Engine |
| **Complexity** | High |
| **Est. Days** | 1.5 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. "Save" button: saves observation/form data, stays on page
2. "Save & Print" button: saves data, generates PDF using assigned template, opens print dialog
3. PDF merges: selected template header + form data in body + org footer
4. Print preview modal with template selector (if multiple templates assigned)
5. API: `POST /api/observations/:id/print`, returns PDF blob

**QA Testing Protocol (Arjun):**
```
1. Fill a clinical form completely
2. Click "Save" → verify success toast, form still visible
3. Click "Save & Print" → verify PDF preview opens
4. Verify PDF contains: organization header from template, patient info, all form fields with values
5. Verify out-of-range values appear bold in PDF
6. Print the PDF → verify physical print output is readable
7. Test with different templates → verify template switching works
```

---

### Task T13-R: Side-by-Side Report Comparison
| Field | Detail |
|-------|--------|
| **Module** | M18 — Clinical Observations |
| **Complexity** | High |
| **Est. Days** | 1.5 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. Select two visits for same patient to compare
2. Side-by-side layout: Visit 1 (left) | Visit 2 (right)
3. Changed values highlighted with **bold** and differencing color
4. Toggle to show/hide unchanged fields
5. Print toggle: include/exclude old visit data in printed report
6. API: `GET /api/observations/compare?visit1=:id&visit2=:id`

**QA Testing Protocol (Arjun):**
```
1. Patient has 2 visits with different vitals and lab results
2. Select both visits for comparison
3. Verify side-by-side view renders
4. Verify BP changed from 120/80 to 140/90 → 140/90 appears bold
5. Verify unchanged fields (e.g., patient name) appear normal
6. Toggle "Hide unchanged" → verify only changed fields remain
7. Print with "Include old data" ON → verify both values in PDF
8. Print with "Include old data" OFF → verify only current values
```

---

## 7. Sprint 11: Staff Panel — HR Self-Service + Approval Workflows

**Duration:** 3 days  
**Priority:** P1  
**Assigned Tester:** Arjun (QA-02)  
**Reference:** IMPLEMENTATION_PLAN.md tasks T03–T07

### Task T07-R: Approval Queue — Hierarchy-Based
| Field | Detail |
|-------|--------|
| **Module** | M08 — RBAC Engine (Approval Chain) |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Arjun (QA-02) |

**Current State:** NOT BUILT in Staff Panel.

**What to Build:**
1. Approval queue page showing pending leaves, reimbursements, and other approvals
2. Filter by type (leave/reimbursement/all)
3. Each item shows: requester name, type, dates/amount, submitted date, current approver
4. Approve/Reject buttons with optional comment
5. Hierarchy chain visualization: who has approved, who is pending
6. Email notification to next approver in chain (or in-app notification)
7. API: `GET /api/approvals/pending`, `POST /api/approvals/:id/approve`, `POST /api/approvals/:id/reject`

**QA Testing Protocol (Arjun):**
```
1. Staff A (reporting to Staff B → Manager C) applies for leave
2. Login as Staff B → verify leave appears in approval queue
3. Approve → verify status shows "Approved by Staff B, Pending Manager C"
4. Login as Manager C → verify leave appears in queue
5. Approve → verify leave fully approved
6. Test rejection: Manager C rejects with reason "Staff shortage"
7. Verify Staff A sees rejection with reason
8. Test edge case: approver tries to approve own leave → verify blocked
```

---

### Tasks T03–T06: Staff HR Self-Service (Verify & Enhance)
| Field | Detail |
|-------|--------|
| **Module** | M26 — HRMS Extended |
| **Complexity** | Low-Medium |
| **Est. Days** | 1 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Arjun (QA-02) |

**Current State:** `AttendancePage.tsx`, `LeavePage.tsx`, `ReimbursementPage.tsx`, `ProfilePage.tsx` exist in Staff Panel.

**What to Verify/Enhance:**
1. **T03 Attendance:** Check-in/out buttons must record timestamp with geolocation (if enabled). Calendar view showing present/absent/late days with color coding.
2. **T04 Leave:** Apply leave form with type (sick/casual/earned), date range, reason. Available balance per type must display. Status tracking (pending/approved/rejected).
3. **T05 Reimbursement:** Submit claim with amount, category, bill attachment, description. Status tracking.
4. **T06 Pay-out History:** Show past payroll runs with earnings/deductions breakdown. Form-16 download button.

**QA Testing Protocol (Arjun):**
```
1. Check in at 9:00 AM → verify timestamp recorded
2. Check out at 6:00 PM → verify timestamp recorded
3. View attendance calendar → verify today shows green (present)
4. Apply for 2-day casual leave → verify balance shows deduction
5. Verify leave status shows "Pending" after submission
6. Submit reimbursement for ₹500 with bill image → verify attachment uploads
7. View pay-out history → verify past months' payroll data visible
8. Download Form-16 → verify PDF downloads
```

---

## 8. Sprint 12: Staff Panel — Reports & Inventory Access

**Duration:** 3 days  
**Priority:** P1  
**Assigned Tester:** Arjun (QA-02)  
**Reference:** IMPLEMENTATION_PLAN.md tasks T14–T18

### Task T14-R: Bed Occupancy View (Staff)
| Field | Detail |
|-------|--------|
| **Module** | M22 — Stay/Blocks/Rooms/Beds |
| **Complexity** | Low |
| **Est. Days** | 0.5 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. Read-only visual bed grid (same component as Admin but without edit capabilities)
2. Click bed → patient details panel (read-only)
3. Filter by ward/department
4. API: Same as Admin `GET /api/beds/occupancy`

**QA Testing Protocol (Arjun):**
```
1. Verify bed grid matches Admin view
2. Verify no edit/transfer/discharge buttons (staff is read-only)
3. Filter by ward → verify only that ward's beds shown
```

---

### Task T15-R: Birth Report Recording
| Field | Detail |
|-------|--------|
| **Module** | M23 — Birth & Operation Reports |
| **Complexity** | Low |
| **Est. Days** | 0.5 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. Birth report form: mother details, baby details (gender, weight, time, APGAR score), delivery type, attending doctor
2. Birth report list view with search by mother name/date
3. Print birth certificate button
4. API: `POST /api/birth-reports`, `GET /api/birth-reports`

**QA Testing Protocol (Arjun):**
```
1. Record birth: mother="Jane Doe", baby gender=F, weight=3.2kg, APGAR=9
2. Verify report appears in list
3. Print birth certificate → verify PDF with all details
4. Search by mother name → verify findable
```

---

### Task T16-R: Operation Report Recording
| Field | Detail |
|-------|--------|
| **Module** | M23 — Birth & Operation Reports |
| **Complexity** | Medium |
| **Est. Days** | 1 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. Operation report form: patient, procedure name, surgeon, anesthetist, date, pre-op diagnosis, post-op diagnosis, findings, complications
2. Status workflow: Scheduled → In Progress → Completed → Report Pending → Closed
3. Operation theater scheduling (avoid double-booking)
4. API: `POST /api/operation-reports`, `GET /api/operation-reports`, `PUT /api/operation-reports/:id/status`

**QA Testing Protocol (Arjun):**
```
1. Schedule operation: Appendectomy, Dr. Smith, OT-1, June 27 10:00
2. Try scheduling another operation in OT-1 at same time → verify conflict warning
3. Update status to In Progress → Completed
4. Add post-op findings → verify saved
5. Close report → verify status = Closed
```

---

### Task T17-R: Consultation Payment Recording
| Field | Detail |
|-------|--------|
| **Module** | M24 — Consultation Payment Tracking |
| **Complexity** | Low |
| **Est. Days** | 0.5 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. Record payment for a consultation visit
2. Multi-mode breakdown: cash, card, cheque, third-party amounts
3. Bank reference field for cheque/card payments
4. Payment history per doctor (self only for staff)
5. API: `POST /api/consultation-payments`, `GET /api/consultation-payments?doctor=me`

**QA Testing Protocol (Arjun):**
```
1. Record payment: visit #123, cash=₹300, card=₹200
2. Verify total shows ₹500
3. Add bank reference "CHQ-001" to cheque payment
4. View payment history → verify only own payments visible (not other doctors')
```

---

### Task T18-R: Inventory Viewing (Pharmacist Role)
| Field | Detail |
|-------|--------|
| **Module** | M25 — Inventory & Procurement |
| **Complexity** | Low |
| **Est. Days** | 0.5 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Arjun (QA-02) |

**What to Build:**
1. Read-only inventory list view (pharmacist can view stock, cannot edit)
2. Search by item name, generic name, manufacturer
3. Low stock indicators visible
4. API: `GET /api/inventory` (read-only for pharmacist role)

**QA Testing Protocol (Arjun):**
```
1. Login as pharmacist → verify inventory page visible
2. Verify no Add/Edit/Delete buttons
3. Search for "Paracetamol" → verify results
4. Verify low stock items show red indicator
5. Try to directly POST to /api/inventory → verify 403 Forbidden
```

---

## 9. Sprint 13: Cross-Panel Polish & Final QA

**Duration:** 3 days  
**Priority:** P1  
**Assigned Testers:** Priya (QA-01) + Arjun (QA-02) — Joint effort

### Task X01: Cross-Panel Impersonation Integration Testing
| Field | Detail |
|-------|--------|
| **Module** | M07 — Impersonation System |
| **Complexity** | Medium |
| **Est. Days** | 1 |
| **Testers** | Priya + Arjun |

**Test Matrix:**

| From | To | Expected |
|------|----|---------|
| Super Admin → Admin | Impersonate owner | Admin dashboard loads with impersonation banner |
| Super Admin → Staff | Impersonate staff | Staff dashboard loads with impersonation banner |
| Admin → Staff | (if implemented) | Staff dashboard loads |
| Staff → Admin | Exit impersonation | Returns to Staff dashboard |
| Any → Super Admin | Exit impersonation | Returns to Super Admin |

**QA Protocol:**
```
1. For each flow, verify the impersonation banner shows "You are logged in as [Name]"
2. Verify "Exit Impersonation" button works and returns to original panel
3. Verify audit log records both impersonation start AND exit
4. Verify impersonated session expires after 15 minutes
```

---

### Task X02: PDF Generation — All Report Types
| Field | Detail |
|-------|--------|
| **Module** | M15 — PDF Generation Engine |
| **Complexity** | Medium |
| **Est. Days** | 0.5 |
| **Tester** | Arjun (QA-02) |

**Test Checklist:**
- [ ] Clinical observation PDF (with template header)
- [ ] Lab report PDF (with reference ranges)
- [ ] Prescription PDF (with Rx symbol)
- [ ] Bill/Invoice PDF (with tax breakdown)
- [ ] Birth certificate PDF
- [ ] Operation report PDF
- [ ] Payslip PDF

For each: verify template header renders, data is correct, PDF opens in browser, print output matches screen.

---

### Task X03: RBAC Permission Enforcement Audit
| Field | Detail |
|-------|--------|
| **Module** | M08 — RBAC Engine |
| **Complexity** | Medium |
| **Est. Days** | 1 |
| **Tester** | Priya (QA-01) |

**Test Matrix (sample):**

| Role | Module | Action | Expected |
|------|--------|--------|----------|
| Doctor | Patients | Read | ✅ Allowed |
| Doctor | Patients | Delete | ❌ 403 |
| Nurse | Lab Reports | Read | ✅ Allowed |
| Nurse | Billing | Write | ❌ 403 |
| Pharmacist | Inventory | Read | ✅ Allowed |
| Pharmacist | Patients | Read | ❌ 403 |
| Receptionist | Appointments | Write | ✅ Allowed |
| Receptionist | HR | Read | ❌ 403 |

---

### Task X04: Final Regression — Full Feature Matrix
| Field | Detail |
|-------|--------|
| **Est. Days** | 0.5 |
| **Testers** | Priya + Arjun |

**Run through the complete PRD §6.1 feature matrix and mark each feature:**

| Status | Meaning |
|--------|---------|
| ✅ | Done — Works end-to-end, no issues |
| 🐛 | Bug — Works but has issues (log bug) |
| ⚠️ | Partial — Works partially (log gaps) |
| 🔴 | Broken — Does not work at all (log bug) |
| ⚪ | Not Built — Not yet implemented |
| 🔵 | Verified by Tester — QA confirmed working |

---

## 10. Tester Bug Log Template

Every bug found must be documented using this exact format:

```markdown
## Bug #{ID}: [SHORT TITLE]

| Field | Detail |
|-------|--------|
| **Bug ID** | {Sprint}-{Seq} (e.g., S7-001) |
| **Severity** | 🔴 HIGH / 🟡 MEDIUM / 🟢 LOW / ⚪ TRIVIAL |
| **Reported By** | {Tester Name} (QA-0X) |
| **Date Found** | YYYY-MM-DD |
| **Panel** | Super Admin / Admin / Staff / Customer |
| **Page/Feature** | {Page name or feature from PRD §6.1} |
| **Browser** | {Browser + version} |
| **Environment** | {localhost port + API port} |

### Bug Description
{Clear, concise description of what went wrong}

### Steps to Reproduce
1. {Step 1}
2. {Step 2}
3. {Step 3}
4. Observe: {What actually happened}

### Expected Behavior
{What should have happened}

### Actual Behavior
{What actually happened}

### Console Logs
```
{Paste exact browser console errors here}
```

### Network / API Details
- **Endpoint:** {HTTP method + full URL}
- **Request Payload:** {JSON body if applicable}
- **Response Status:** {HTTP status code}
- **Response Body:** {JSON response}
- **Request Headers:** {Relevant headers like Authorization, orgId}

### Screenshot / Evidence
{Attach or describe screenshot}

### Affected IDs / Data
- **Organization ID:** {if applicable}
- **Branch ID:** {if applicable}
- **User ID:** {if applicable}
- **Patient ID:** {if applicable}
- **Other relevant IDs:**

### Root Cause Analysis (if identifiable)
{Preliminary analysis of what might be causing the bug}

### Suggested Fix
{Optional: suggestion for how to fix}
```

---

## Appendix A: Sprint Summary

| Sprint | Focus | Days | Tester | Priority |
|--------|-------|------|--------|----------|
| **Sprint 7** | Bug fixes + QA verification | 3 | Priya (QA-01) | P0 |
| **Sprint 8** | Admin shallow shells → full features | 5 | Priya (QA-01) | P1 |
| **Sprint 9** | Admin extended workflows | 5 | Priya (QA-01) | P1 |
| **Sprint 10** | Staff core clinical (Visit, Forms, Print, Compare) | 5 | Arjun (QA-02) | P0 |
| **Sprint 11** | Staff HR + Approval workflows | 3 | Arjun (QA-02) | P1 |
| **Sprint 12** | Staff reports + inventory access | 3 | Arjun (QA-02) | P1 |
| **Sprint 13** | Cross-panel integration + final QA | 3 | Priya + Arjun | P1 |
| **TOTAL** | | **27 days** | | |

## Appendix B: Developer Assignments

| Developer | ID | Sprints | Modules |
|-----------|----|---------|---------|
| Kavya | SD-01 | 7, 8, 9, 10 | Audit fix, Data Sharing, Inventory, Patient Search, Side-by-side Compare |
| Rohan | SD-02 | 7, 8, 10, 11 | Redirect fix, Bed Occupancy, PO Workflow, Visit Mgmt, Approval Queue |
| Deepika | SD-03 | 7, 8, 10 | Feature Toggles, Analytics, Payroll, Dynamic Form Filling |
| Vikram | SD-04 | 7, 8, 9, 10, 12 | Templates, Consultation Pmt, Leave Chain, Save & Print, Birth/Op Reports |
| Ananya | SD-05 | 7, 9, 11, 12 | Favicon, Chart, File Upload, HR Complaints/Policies, Staff HR, Inventory View |

## Appendix C: API Endpoints to be Created

| Sprint | Method | Endpoint | Purpose |
|--------|--------|----------|---------|
| S8 | GET | `/api/reports/revenue` | Revenue trend data |
| S8 | GET | `/api/reports/doctor-performance` | Per-doctor stats |
| S8 | GET | `/api/reports/referrals` | Referral breakdown |
| S8 | GET | `/api/reports/appointment-trends` | Appointment chart data |
| S8 | GET | `/api/beds/occupancy` | Real-time bed occupancy |
| S8 | GET | `/api/beds/:id/history` | Bed transfer history |
| S8 | GET | `/api/consultation-payments/summary` | Daily collection summary |
| S8 | GET | `/api/consultation-payments/by-doctor` | Per-doctor breakdown |
| S8 | GET | `/api/inventory/low-stock` | Items below reorder level |
| S8 | GET | `/api/inventory/:id/movements` | Stock movement log |
| S8 | POST | `/api/purchase-orders` | Create PO |
| S8 | POST | `/api/purchase-orders/:id/submit` | Submit PO |
| S8 | POST | `/api/purchase-orders/:id/approve` | Approve PO |
| S8 | POST | `/api/purchase-orders/:id/receive` | Receive GRN |
| S8 | POST | `/api/payroll/runs` | Create payroll run |
| S8 | GET | `/api/payroll/runs` | List payroll runs |
| S9 | GET/PUT | `/api/data-sharing-policies` | Branch data sharing |
| S9 | GET | `/api/leaves/balances/:employeeId` | Leave balance |
| S9 | PUT | `/api/leaves/:id/approve` | Approve leave |
| S9 | PUT | `/api/leaves/:id/reject` | Reject leave |
| S9 | POST | `/api/hr/complaints` | Submit complaint |
| S9 | PUT | `/api/hr/complaints/:id/status` | Update complaint status |
| S9 | POST/PUT | `/api/hr/policies` | Policy CRUD |
| S9 | POST | `/api/hr/policies/:id/acknowledge` | Acknowledge policy |
| S10 | GET | `/api/patients/search` | Patient search |
| S10 | POST | `/api/visits` | Create visit |
| S10 | GET | `/api/visits/:id` | Get visit |
| S10 | POST | `/api/observations` | Save observation |
| S10 | POST | `/api/observations/:id/print` | Generate PDF |
| S10 | GET | `/api/observations/compare` | Side-by-side comparison |
| S11 | GET | `/api/approvals/pending` | Pending approvals |
| S11 | POST | `/api/approvals/:id/approve` | Approve |
| S11 | POST | `/api/approvals/:id/reject` | Reject |
| S12 | POST | `/api/birth-reports` | Record birth |
| S12 | POST | `/api/operation-reports` | Record operation |
| S12 | PUT | `/api/operation-reports/:id/status` | Update op status |
| S12 | POST | `/api/consultation-payments` | Record consultation payment |

---

> **Sprint Plan Complete.** Ready for Tech Lead review and developer assignment.  
> *Next Step:* Tech Lead assigns developers to tasks per Appendix B. Sprint 7 begins immediately.