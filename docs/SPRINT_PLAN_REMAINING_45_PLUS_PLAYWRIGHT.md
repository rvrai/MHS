# Sprint Plan — Remaining 45% + Playwright Test Fixes

> **Version:** 1.0.0  
> **Date:** 2026-06-27  
> **Author:** Systems Analyst  
> **Status:** Planning Complete  
> **Sources:** `docs/REMAINING_45_PERCENT.md`, `docs/PLAYWRIGHT_TEST_RESULTS.md`, `docs/SPRINT_PLAN_ADMIN_STAFF.md`  
> **Context:** ~55% complete. 93 features not built, 70 partial, 5 Super Admin remaining. Playwright browser testing found 5 issues across panels.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Senior Testers Assignment](#2-senior-testers-assignment)
3. [Sprint 14: Playwright Fixes & Quick Wins](#3-sprint-14-playwright-fixes--quick-wins)
4. [Sprint 15: Staff Clinical Core — All 23 Critical Features](#4-sprint-15-staff-clinical-core--all-23-critical-features)
5. [Sprint 16: Staff Medical History & Alerts + Patient Enhancements](#5-sprint-16-staff-medical-history--alerts--patient-enhancements)
6. [Sprint 17: Staff HR Approvals + Birth/Op Reports + Payments](#6-sprint-17-staff-hr-approvals--birthop-reports--payments)
7. [Sprint 18: Admin Data Sharing + Bed Occupancy + Analytics](#7-sprint-18-admin-data-sharing--bed-occupancy--analytics)
8. [Sprint 19: Admin Consultation Payments + Inventory + HRMS](#8-sprint-19-admin-consultation-payments--inventory--hrms)
9. [Sprint 20: Admin Partial Enhancements (35 Items)](#9-sprint-20-admin-partial-enhancements-35-items)
10. [Sprint 21: Staff Partial Enhancements + Customer Panel](#10-sprint-21-staff-partial-enhancements--customer-panel)
11. [Sprint 22: Shared/System + Design System + Super Admin Finals](#11-sprint-22-sharedsystem--design-system--super-admin-finals)
12. [Sprint 23: Cross-Panel Integration + Final QA + Performance](#12-sprint-23-cross-panel-integration--final-qa--performance)
13. [Tester Bug Log Template](#13-tester-bug-log-template)

---

## 1. Executive Summary

### Current State Assessment

| Panel | Complete | Partial | Not Built | Total Features |
|-------|----------|---------|-----------|----------------|
| Super Admin | ~40 | 4 | 1 | ~45 |
| Admin | ~25 | 35 | 30 | ~90 |
| Staff | ~10 | 10 | 50 | ~70 |
| Customer | ~12 | 10 | 8 | ~30 |
| Shared/System | ~25 | 7 | 3 | ~35 |
| Design System | ~25 | 4 | 1 | ~30 |
| **TOTAL** | **~137** | **70** | **93** | **~300** |

### Playwright Test Results Summary

| # | Issue | Panel | Severity | Action |
|---|-------|-------|----------|--------|
| T01 | cdn.tailwindcss.com in production | All | ⚠️ Low | Replace with PostCSS plugin |
| T02 | Missing autocomplete on password fields | Staff | ⚠️ Low | Add `autocomplete="current-password"` |
| T03 | 404 on static resource (favicon) | Both | 🟡 Medium | Matches Bug B01-5 — verify fix |
| T04 | MongoDB connection required | All | 🔴 Blocks | Environment setup needed |
| T05 | Super Admin panel not auto-launched | SA | ⚠️ Low | Add to dev script |

### Sprint Map

| Sprint | Focus | Days | Priority |
|--------|-------|------|----------|
| **Sprint 14** | Playwright fixes + Quick Wins (10 items) | 5 | P0 |
| **Sprint 15** | Staff Clinical Core (23 critical features) | 7 | P0 |
| **Sprint 16** | Staff Medical History + Patient enhancements | 5 | P0 |
| **Sprint 17** | Staff HR Approvals + Birth/Op Reports + Payments | 5 | P1 |
| **Sprint 18** | Admin Data Sharing + Bed Occupancy + Analytics | 5 | P0 |
| **Sprint 19** | Admin Consultation + Inventory + HRMS Extended | 5 | P1 |
| **Sprint 20** | Admin Partial Enhancements (35 items) | 7 | P1 |
| **Sprint 21** | Staff Partial + Customer Panel | 5 | P1 |
| **Sprint 22** | Shared/System + Design System + Super Admin finals | 5 | P1 |
| **Sprint 23** | Cross-Panel Integration + Performance + Final QA | 5 | P1 |
| **TOTAL** | | **54 days** | |

---

## 2. Senior Testers Assignment

Two Senior QA Testers are assigned to browser-test the system after each sprint.

### Tester 1: Priya (QA-01) — Senior QA Engineer

**Responsibilities:**
- Primary tester for **Admin Panel** and **Customer Panel** (all modules)
- Runs the full project stack locally (ports 3001–3004 + Vite dev servers)
- Tests every Admin Panel page after Sprints 18, 19, 20
- Tests Customer Panel after Sprint 21
- Verifies Playwright-reported bugs (T01-T05)
- Focus areas: Data sharing enforcement, analytics charts, RBAC middleware, bed occupancy

**Testing Protocol:**
1. Start all services: `docker-compose up -d && pnpm dev`
2. Navigate to Admin Panel (`http://localhost:5174`)
3. Log in with seeded admin credentials
4. For each feature, follow the "Steps to Reproduce" from the task description
5. Check browser console (F12) for errors, failed API calls, 4xx/5xx responses
6. Verify MongoDB data persistence (check collections via `mongosh` or Compass)
7. Test edge cases: empty states, max values, rapid clicks, network disconnection
8. Capture full-page screenshots of UI issues
9. Verify Playwright test results match manual browser testing

---

### Tester 2: Arjun (QA-02) — Senior QA Engineer

**Responsibilities:**
- Primary tester for **Staff Panel** (all modules)
- Tests every Staff Panel page after Sprints 15, 16, 17, 21
- Tests cross-panel impersonation flow from Super Admin → Staff
- Documents bugs using the Bug Log Template (§13)
- Focus areas: Clinical data accuracy, dynamic form rendering, range validation, PDF generation, approval chains

**Testing Protocol:**
1. Start all services
2. Navigate to Staff Panel (`http://localhost:5176`)
3. Log in with seeded staff credentials (doctor, nurse, pharmacist roles)
4. Test with multiple roles to verify RBAC restrictions
5. For clinical features, create real test data through the UI (not just API)
6. Verify form field range validation (out-of-range values should render bold red)
7. Test Save & Print workflow — verify PDF output with correct template
8. Test side-by-side comparison with at least 2 visits per patient
9. Verify medical alert flags appear correctly on patient views

---

## 3. Sprint 14: Playwright Fixes & Quick Wins

**Duration:** 5 days  
**Priority:** P0 (blocks all further testing)  
**Assigned Testers:** Priya (QA-01) + Arjun (QA-02)

### Task PW01: Fix Playwright Issues T01-T05
| Field | Detail |
|-------|--------|
| **Module** | All Panels |
| **Complexity** | Low-Medium |
| **Est. Days** | 2 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Priya + Arjun |

**Issues to fix:**

| ID | Issue | Fix | Panel |
|----|-------|-----|-------|
| T01 | cdn.tailwindcss.com in production | Replace with Tailwind PostCSS plugin in all Vite configs | All |
| T02 | Missing autocomplete on password fields | Add `autocomplete="current-password"` to all password inputs | Staff, Admin, SA |
| T03 | 404 on favicon | Verify fix B01-5 is deployed across ALL panels (Staff + Customer panels too) | All |
| T04 | MongoDB connection required | Add startup script `start-all.sh` / `start-all.ps1` that checks MongoDB before launch | All |
| T05 | SA panel not auto-launched | Ensure `pnpm dev` launches SA panel and add `dev:all` script | All |

**QA Testing Protocol (Priya + Arjun):**
```
1. Run pnpm dev with MongoDB running
2. Verify all 4 panels load without Tailwind CDN warnings in console
3. Inspect password inputs → verify autocomplete="current-password" attribute
4. Check all 4 panels for favicon display in browser tab
5. Run start-all script → verify graceful error if MongoDB is down
6. Run pnpm dev → verify all 4 Vite servers launch (5173, 5174, 5176, 5177)
7. Re-run Playwright tests → verify T01-T05 all show PASS
```

---

### Task QW01-QW10: Quick Wins (Low Effort, High Impact)
| Field | Detail |
|-------|--------|
| **Module** | All Panels |
| **Complexity** | Low |
| **Est. Days** | 3 |
| **Assignee** | Vikram (SD-04) + Ananya (SD-05) |
| **Verifier** | Priya (QA-01) |

| # | Quick Win | Panel | Est. Hours | QA Verification |
|---|-----------|-------|------------|-----------------|
| QW01 | Add autocomplete attributes to password inputs | Staff | 0.5 | Inspect DOM for `autocomplete="current-password"` |
| QW02 | Replace cdn.tailwindcss with PostCSS plugin | All | 2 | Check network tab — no tailwindcss CDN requests |
| QW03 | Add favicon to all panels | All | 1 | Check browser tab for each panel |
| QW04 | Empty state components on all list pages | Admin | 4 | Verify every list page shows icon + description + CTA when empty |
| QW05 | Skeleton loaders on data-fetching views | All | 4 | Verify shimmer effect appears during loading, disappears on data |
| QW06 | CSV Export on inventory, payments, patients | Admin | 2 | Click export → verify CSV downloads with correct columns |
| QW07 | Patient Quick Actions (New Visit, View History) | Staff | 2 | Click "New Visit" → navigates to /visits; click "View History" → expanded timeline |
| QW08 | Leave Balance Card on leave application page | Staff, Admin | 2 | Apply leave form shows sick/casual/earned counts |
| QW09 | Bank Reference dropdown for cheque payments | Admin, Staff | 1 | Bank reference field visible on cheque payment forms |
| QW10 | Date range filter on all list pages | Admin | 3 | Date range picker filters data on patients, appointments, payments, leaves |

**Bug Log Template for Quick Wins:**
```
Bug ID: QW{Number}-{Seq}
Tester: Priya (QA-01)
Quick Win: [QW number and title]
Verified: ✅ Pass / ❌ Fail
Evidence: [Screenshot / Console Log / API Response]
If Failed — What Happened: [Description]
```

---

## 4. Sprint 15: Staff Clinical Core — All 23 Critical Features

**Duration:** 7 days  
**Priority:** P0 (Staff Panel is most incomplete)  
**Assigned Tester:** Arjun (QA-02)  
**Reference:** REMAINING_45_PERCENT.md §1.1 Items #1-23

### Task SC01: Patient Quick Actions + Visit Creation (Items #1-7)
| Field | Detail |
|-------|--------|
| **Module** | M16, M17 — Patient & Visit Management |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 CRITICAL |

**Features to build:**
1. Patient Quick Actions: New Visit / View History / Print Card buttons on patient detail
2. Create New Visit form: Patient ID, Visit Type (OPD/IPD/Emergency/Follow-up), Doctor, Department
3. Chief Complaint + HDM (History of Present Illness) text fields
4. Vitals Capture: BP, Pulse, Temp (°C), SpO2 (%), Weight (kg), Height (cm), Resp Rate, BMI auto-calc
5. ICD-10 Diagnosis entry with auto-suggest dropdown
6. Old vs New Visit Comparison: side-by-side view with bold changes on vitals
7. Visit Status Workflow: Scheduled → Checked In → In Progress → Completed → Cancelled

**QA Testing Protocol (Arjun):**
```
1. Search for a patient → verify Quick Action buttons appear
2. Click "New Visit" → verify form renders with all fields
3. Select OPD → enter chief complaint "Headache" + HDM "Persistent for 3 days"
4. Enter vitals: BP=150/95, Temp=38.5 → verify Temp shows red (fever)
5. Enter weight=90, height=180 → verify BMI displays 27.8
6. Type "M" in ICD-10 field → verify auto-suggest shows matching diagnoses
7. Create 2nd visit with different vitals → click "Compare with Previous"
8. Verify side-by-side shows old BP=120/80 vs new BP=150/95 with 150/95 BOLD
9. Cycle visit status: Scheduled→Check In→In Progress→Complete
```

**API Endpoints:** `GET /api/patients/:id/quick-actions`, `POST /api/visits`, `GET /api/visits/:id`, `PUT /api/visits/:id/status`, `GET /api/patients/:id/visits`, `GET /api/icd10/search?q=`

---

### Task SC02: Dynamic Form Filling System (Items #8-19)
| Field | Detail |
|-------|--------|
| **Module** | M13 — Dynamic Form Renderer & Filler |
| **Complexity** | High |
| **Est. Days** | 3 |
| **Assignee** | Deepika (SD-03) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 CRITICAL |

**Features to build:**
8. Dynamic Form Selector: dropdown of available clinical/lab forms
9. Dynamic Field Rendering: Text, Number, Select, Radio, Checkbox, Textarea, Date, File inputs
10. Age/Gender Range Validation: auto-detect patient age/gender, apply correct range set
11. Out-of-Range Bold Red Rendering with ⚠️ warning icon
12. Formula Auto-Calculation: BMI, eGFR, MAP from dependency fields
13. Conditional Notes Display: above/below range, critical alerts
14. Unit Formatting: superscript (mg/dL, mm³) / subscript rendering
15. Save Only: persist form data, stay on page, success toast
16. Save & Print: save + generate PDF + open print dialog
17. PDF Template Merging: header + form data + footer + all notes
18. Print Preview Modal with template selector
19. Toggle Previous Observations in Print: include/exclude old data

**QA Testing Protocol (Arjun):**
```
1. Select "Complete Blood Count" form from dropdown
2. Verify 12 fields render: WBC, RBC, Hb, HCT, MCV, MCH, MCHC, RDW, PLT, MPV, Neutrophils, Lymphocytes
3. Enter patient age=5, gender=male → verify pediatric ranges apply
4. Enter WBC=25.0 → verify renders BOLD RED with ⚠️ icon (pediatric range: 5-15)
5. Enter Hb=8.0 → verify renders BOLD RED with conditional note "Anemia suspected"
6. Enter formula fields → verify MCHC = (Hb / HCT) × 100 auto-calculates
7. Verify units display: ×10³/μL (superscript), g/dL (superscript)
8. Click "Save" → verify toast "Saved" appears, form stays on page
9. Click "Save & Print" → verify PDF preview modal opens with template selector
10. Click Print → verify PDF contains org letterhead header + form data + footer
11. Toggle "Include Previous Observations" ON → verify old data appears in PDF
12. Toggle OFF → verify only current data in PDF
```

**API Endpoints:** `GET /api/dynamic-forms?type=clinical`, `POST /api/observations`, `POST /api/observations/:id/print`, `GET /api/observations/:id/print-preview`

---

### Task SC03: Side-by-Side Comparison System (Items #20-23)
| Field | Detail |
|-------|--------|
| **Module** | M18 — Clinical Observations |
| **Complexity** | Medium |
| **Est. Days** | 2 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 CRITICAL |

**Features to build:**
20. Side-by-Side Visit Selection: select 2+ visits to compare from patient history
21. Multi-Column Comparison Layout: side-by-side columns for each visit
22. Change Highlighting: bold + differencing color for changed values
23. Toggle Unchanged Fields: show/hide fields that haven't changed

**QA Testing Protocol (Arjun):**
```
1. Patient has 3 visits → select Visit 1 and Visit 3 for comparison
2. Verify side-by-side columns showing Visit 1 (June 1) and Visit 3 (June 15)
3. Verify changed values show in bold blue (e.g., BP 120/80 → 150/95)
4. Verify unchanged fields show in normal weight gray
5. Toggle "Hide Unchanged" → verify only changed fields remain visible
6. Toggle back → verify all fields visible again
7. Print comparison → verify PDF shows side-by-side with bold changes
```

**API Endpoints:** `GET /api/observations/compare?visit1=:id&visit2=:id`

---

## 5. Sprint 16: Staff Medical History & Alerts + Patient Enhancements

**Duration:** 5 days  
**Priority:** P1  
**Assigned Tester:** Arjun (QA-02)

### Task SM01: Patient Medical History & Alert Flags (Items #24-28)
| Field | Detail |
|-------|--------|
| **Module** | M21 — Patient Medical History & Alerts |
| **Complexity** | High |
| **Est. Days** | 2.5 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 HIGH |

**Features to build:**
24. Medical Antecedents: Medical, Surgical General, Surgical Orthopedic, Rheumatological, Other categories with free-text + alert flag toggle per category
25. Treatment History: Classical, Allergies, Intolerances, Special categories with free-text + alert flag
26. Visual Alert Flags in Patient Header: Critical=Red, High=Orange, Medium=Amber, Low=Cyan
27. Alert Summary Icons on Patient Search Results
28. Audit-Logged History Changes: who changed what, when

**QA Testing Protocol (Arjun):**
```
1. Open patient "John Doe" → add Medical Antecedent: "Diabetes Type 2" with Critical alert
2. Verify patient header shows 🔴 RED alert icon
3. Add Surgical General: "Appendectomy 2019" with Low alert
4. Verify header shows 🔴 RED + 🔵 CYAN alert icons
5. Add Allergy: "Penicillin" with High alert
6. Verify header shows 🔴 RED + 🟠 ORANGE + 🔵 CYAN
7. Search patients → verify John Doe shows alert icons in result list
8. Edit "Diabetes Type 2" to change alert from Critical to Medium
9. Verify audit log records the change: "Kavya changed alert level from Critical to Medium on 2026-06-27"
```

**API Endpoints:** `GET /api/patients/:id/history`, `POST /api/patients/:id/history/antecedents`, `POST /api/patients/:id/history/treatments`, `PUT /api/patients/:id/history/:itemId`, `GET /api/patients/:id/history/audit-log`

---

### Task SM02: Patient Search & Detail Enhancements (Items #44-46)
| Field | Detail |
|-------|--------|
| **Module** | M16 — Patient Management |
| **Complexity** | Medium |
| **Est. Days** | 2.5 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Arjun (QA-02) |
| **Priority** | 🔴 HIGH |

**Features to build:**
44. Fuzzy Patient Search by name, MRN, phone, national ID
45. Patient Detail View with decrypted PII display (name, phone, national ID)
46. Visit History Timeline: reverse chronological with key vitals/observations per visit

**QA Testing Protocol (Arjun):**
```
1. Search "Jon" → verify fuzzy matches "John", "Jonathan", "Jonas"
2. Search by partial phone "9876" → verify matches
3. Search by MRN prefix "MRN-2024-" → verify matches
4. Click patient → verify detail view shows decrypted name, phone, national ID
5. Verify visit history timeline shows visits in reverse chronological order
6. Each timeline entry shows: date, visit type, chief complaint, key vitals, doctor
7. Verify encrypted fields display as plaintext (decrypted)
```

**API Endpoints:** `GET /api/patients/search?q=&fuzzy=true`, `GET /api/patients/:id/detail`, `GET /api/patients/:id/visit-timeline`

---

## 6. Sprint 17: Staff HR Approvals + Birth/Op Reports + Payments

**Duration:** 5 days  
**Priority:** P1  
**Assigned Tester:** Arjun (QA-02)

### Task SH01: HR Approval Workflows (Items #29-34)
| Field | Detail |
|-------|--------|
| **Module** | M08 — RBAC Engine (Approval Chain) |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Arjun (QA-02) |

**Features:**
29. Approval Queue Page: pending leaves, reimbursements
30. Filter by type: leave/reimbursement/all
31. Approve/Reject Buttons with optional comment
32. Hierarchy Chain Visualization: who approved, who pending, next approver
33. Multi-Level Escalation: auto-route to next level, configurable depth
34. Self-Approval Prevention: cannot approve own leave/claims

**QA Testing Protocol (Arjun):**
```
1. Staff A (→Manager B→Dept Head C→HR D) applies for 3-day leave
2. Login as Manager B → verify leave in approval queue
3. Approve with comment "Approved, coverage arranged" → verify chain shows "B Approved, Pending C"
4. Login as Dept Head C → approve → "B+C Approved, Pending D"
5. Login as HR D → approve → status = "Fully Approved"
6. Test rejection: HR D rejects with "Insufficient balance" → Staff A sees rejection
7. Test self-approval: Manager B tries to approve own leave → verify 403 blocked
```

---

### Task SH02: Birth & Operation Reports (Items #35-39)
| Field | Detail |
|-------|--------|
| **Module** | M23 — Birth & Operation Reports |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Vikram (SD-04) |
| **Verifier** | Arjun (QA-02) |

**Features:**
35. Birth Report Recording: mother, baby gender, weight, time, APGAR, delivery type, doctor
36. Birth Certificate PDF Print
37. Operation Report Recording: patient, procedure, surgeon, anesthetist, pre/post-op, findings, complications
38. Operation Status Workflow: Scheduled→In Progress→Completed→Report Pending→Closed
39. OT Scheduling: avoid double-booking operation theatres

**QA Testing Protocol (Arjun):**
```
1. Record birth: Mother=Jane Doe, Baby=F, Weight=3.2kg, APGAR=9, Delivery=Normal
2. Click Print → verify birth certificate PDF with all details
3. Schedule operation: Appendectomy, Dr. Smith, OT-1, June 27 10:00
4. Try scheduling another op in OT-1 at same time → verify conflict warning
5. Update operation status: Scheduled→In Progress→Completed→Report Pending→Closed
```

---

### Task SH03: Consultation Payment + Pharmacist Inventory (Items #40-43)
| Field | Detail |
|-------|--------|
| **Module** | M24, M25 |
| **Complexity** | Low |
| **Est. Days** | 1.5 |
| **Assignee** | Ananya (SD-05) |
| **Verifier** | Arjun (QA-02) |

**Features:**
40. Record Consultation Payment: cash, card, cheque, third-party amounts
41. Bank Reference Field for cheque/card payments
42. Payment History View: self-scoped; total auto-calculated
43. RBAC Enforcement for Pharmacist: no Add/Edit/Delete, 403 on direct API calls

**QA Testing Protocol (Arjun):**
```
1. Record payment: Visit #123, Cash=₹300, Card=₹200 → Total=₹500 auto-calculated
2. Add bank reference "CHQ-001" to cheque payment → verify persists
3. View payment history → verify only own payments visible (not other doctors)
4. Login as pharmacist → view inventory → verify no Add/Edit/Delete buttons
5. Try POST /api/inventory as pharmacist → verify 403 Forbidden
```

---

## 7. Sprint 18: Admin Data Sharing + Bed Occupancy + Analytics

**Duration:** 5 days  
**Priority:** P0  
**Assigned Tester:** Priya (QA-01)

### Task AD01: Data Sharing Policy Matrix + Middleware (Items #51-54)
| Field | Detail |
|-------|--------|
| **Module** | M11 — Data Sharing Policies |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Kavya (SD-01) |
| **Verifier** | Priya (QA-01) |

**Features:**
51. Policy Matrix UI: Branch × Branch grid with R/W/U/D checkboxes
52. Middleware Enforcement: inject `$or` for shared branches in all MongoDB queries
53. Policy Change Audit Logging
54. Default Isolation: no sharing by default

**QA Testing Protocol (Priya):**
```
1. Create branches A, B, C → navigate to Data Sharing page
2. Matrix shows A×B, A×C, B×C toggleable cells
3. Toggle A→B: Read on Patients → verify middleware injects { $or: [{ branchId: 'A' }, { branchId: 'B' }] }
4. Login as Branch A user → view patients → verify sees A + B patients
5. Login as Branch C user → view patients → verify sees C only (isolated)
6. Change policy → verify audit log records "Data sharing policy changed: A→B Patients: Read enabled"
7. Verify default: new branches have no sharing until explicitly configured
```

---

### Task AD02: Bed Occupancy Dashboard (Items #55-58)
| Field | Detail |
|-------|--------|
| **Module** | M22 — Stay/Blocks/Rooms/Beds |
| **Complexity** | High |
| **Est. Days** | 1.5 |
| **Assignee** | Rohan (SD-02) |
| **Verifier** | Priya (QA-01) |

**Features:**
55. Visual Bed Grid: Ward→Room→Bed with color coding (Green=Avail, Red=Occupied, Amber=Reserved, Gray=Maintenance)
56. Click Bed → Patient Details Slide-out: admission date, expected discharge
57. Real-Time Occupancy Percentage Meter
58. Patient Transfer Between Beds/Rooms with Audit Trail

**QA Testing Protocol (Priya):**
```
1. View Bed Occupancy → verify grid shows Ward×Room×Bed hierarchy
2. Verify color coding: empty bed=Green, occupied bed=Red
3. Click occupied bed → slide-out shows patient name, admission date, expected discharge
4. Occupancy meter shows 65% → verify matches (occupied/total)
5. Transfer patient from Bed 101 to Bed 203 → verify both beds update
6. Check audit trail → "Patient X transferred from Room 101 Bed 1 to Room 203 Bed 3 by Admin Y"
```

---

### Task AD03: Analytics Dashboard Enhancement (Items #59-64)
| Field | Detail |
|-------|--------|
| **Module** | M27 — Analytics & Reporting |
| **Complexity** | Medium |
| **Est. Days** | 1.5 |
| **Assignee** | Deepika (SD-03) |
| **Verifier** | Priya (QA-01) |

**Features:**
59. Revenue Chart: line/bar with 7d/30d/90d/custom date range, department drill-down
60. Per-Doctor Performance Chart: consultations, procedures, referrals
61. Referral Analytics: pie/donut with source, conversion rate, revenue
62. Appointment Trend Chart: daily line for past 30 days
63. Date Range Filtering on all analytics
64. PDF/Excel Export of Reports

**QA Testing Protocol (Priya):**
```
1. Dashboard shows Revenue line chart with 30d default → change to 90d → verify data extends
2. Select custom range → June 1-27 → verify chart filters
3. Click department drill-down → verify chart shows per-department breakdown
4. Doctor Performance shows top 5 doctors by consultations
5. Referral donut chart shows source breakdown with percentages
6. Appointment trend line shows daily appointments for 30 days
7. Click Export PDF → verify downloads with current date range data
8. Click Export Excel → verify CSV/Excel downloads with correct data
```

---

## 8. Sprint 19: Admin Consultation Payments + Inventory + HRMS

**Duration:** 5 days  
**Priority:** P1  
**Assigned Tester:** Priya (QA-01)

### Task AC01: Consultation Payment Enhancement (Items #65-68)
| Field | Detail |
|-------|--------|
| **Module** | M24 — Consultation Payment Tracking |
| **Complexity** | Medium |
| **Est. Days** | 1 |
| **Assignee** | Vikram (SD-04) |

**Features:**
65. Daily Collection Summary Card: total cash/card/cheque/third-party per day
66. Per-Doctor Payment Breakdown
67. Bank Reference Linking: dropdown from bank directory
68. CSV Export of Payment Data

---

### Task AC02: Inventory & Procurement (Items #69-74)
| Field | Detail |
|-------|--------|
| **Module** | M25 — Inventory & Procurement |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Rohan (SD-02) |

**Features:**
69. Stock Status Dashboard: current stock, reorder alerts, expiry alerts, movement history
70. Purchase Order CRUD: supplier, items, quantities, rates, expected delivery
71. PO State Machine: Draft→Submitted→Approved→Ordered→Partially Received→Received→Closed
72. Goods Receipt Note (GRN): receive items against PO, batch numbers, expiry dates
73. Stock Transfer Between Branches/Locations
74. COGS Auto-Posting on Sale

---

### Task AC03: HRMS Extended (Items #75-85)
| Field | Detail |
|-------|--------|
| **Module** | M26 — HRMS Extended |
| **Complexity** | High |
| **Est. Days** | 2 |
| **Assignee** | Deepika (SD-03) |

**Features:**
75. Leave Multi-Level Approval Chain: Manager→Dept Head→HR
76. Leave Balance Card: sick/casual/earned counts per employee
77. Leave Calendar View: all employees' approved leaves
78. Conflict Detection: prevent approve if too many staff off same day
79. Payroll Run Creation: select month/year, auto-populate employees
80. Per-Employee Earnings & Deductions: Basic, HRA, DA, Allowances, PF, PT, TDS, Advances
81. Auto-Calculate Net Pay & Bulk Processing
82. HR Complaints Workflow: Submitted→Under Review→Investigating→Resolved→Closed
83. Anonymous Complaint Submission Option
84. HR Policies CRUD with Version History
85. Policy Acknowledgment Tracking: who read/acknowledged, re-acknowledge on new version

---

## 9. Sprint 20: Admin Partial Enhancements (35 Items)

**Duration:** 7 days  
**Priority:** P1  
**Assigned Tester:** Priya (QA-01)

### Summary — Admin Panel Partial Items (P01-P35 from REMAINING_45_PERCENT.md)

| Category | Items | Est. Days |
|----------|-------|-----------|
| Organization & Branch Mgmt (P01-P05) | Profile editing, branding, branch CRUD, grid view, data isolation | 2 |
| RBAC (P06-P10) | Role CRUD, permission matrix UI, multi-role, system role protection, middleware enforcement | 2 |
| Staff & Customer Mgmt (P11-P14) | Staff CRUD, customer listing, user archive/delete, hierarchy tree | 2 |
| HR (P15-P18) | Attendance calendar, reimbursement management, pay-out history, expense management | 2 |
| Patient (P19-P24) | Registration, search, history view, insurance, membership, referral tracking | 2 |
| Clinical (P25-P34) | Appointment booking, visit management, bed CRUD, stay management, observations, prescriptions, lab, radiology, billing | 3 |
| Supplier (P35) | Supplier management CRUD | 0.5 |

**QA Testing Protocol (Priya):**
Each category tested as a batch:
```
Day 1-2: Verify Org Profile editing (logo, colors, timezone), Branch CRUD with address/contact
Day 3-4: RBAC roles CRUD, permission matrix checkboxes, multi-role assignment, middleware enforcement
Day 5-6: Staff CRUD, customer listing, patient registration/search/history
Day 7: Clinical (appointments, visits, beds, observations, prescriptions)
Day 8: Final verification of supplier CRUD, HR attendance/reimbursement/expenses
```

---

## 10. Sprint 21: Staff Partial Enhancements + Customer Panel

**Duration:** 5 days  
**Priority:** P1  
**Assigned Testers:** Arjun (Staff) + Priya (Customer)

### Staff Partial (P36-P45) — 10 Items — 2.5 days
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P36 | Patient Search: fuzzy matching, MRN/national ID | 2 |
| P37 | Patient Detail View: decrypted PII, insurance, emergency contact | 2 |
| P38 | Visit History Timeline: reverse chronological, key vitals | 2 |
| P39 | Attendance Calendar: color coding Present=Green, Absent=Red, Half-day=Amber | 2 |
| P40 | Leave Status Tracking: approver name, reason visible | 1 |
| P41 | Reimbursement Status: Pending/Approved/Rejected/Paid with approver | 1 |
| P42 | Pay-out Breakdown: expandable earnings/deductions detail | 1 |
| P43 | Bed Grid Read-Only: visual grid, ward filter | 2 |
| P44 | Birth Report Listing: search by mother name/date | 1 |
| P45 | Inventory List (Pharmacist): search by name/manufacturer, low stock | 2 |

### Customer Panel (P46-P55) — 10 Items — 2.5 days
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P46 | Document Filters: Reports/Bills/Prescriptions/Letters | 2 |
| P47 | Document Details: type, date, doctor, download button | 2 |
| P48 | PDF Download with Org Templates | 2 |
| P49 | Family Document Access: consent-gated | 2 |
| P50 | Date Range Search for documents | 1 |
| P51 | Personal Medical History: allergies, chronic conditions, past visits | 2 |
| P52 | Family Medical History: consent-gated access | 2 |
| P53 | Referral Link Generation: unique link/code | 1 |
| P54 | Bill Details: itemized view with service/quantity/price/discounts | 2 |
| P55 | Payment History: all payments, outstanding balance | 1 |

---

## 11. Sprint 22: Shared/System + Design System + Super Admin Finals

**Duration:** 5 days  
**Priority:** P1  
**Assigned Testers:** Priya + Arjun

### Shared/System (P56-P62) — 7 Items — 2 days
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P56 | RBAC Middleware: module/submodule × CRUD per request | 4 |
| P57 | PDF Multi-Type Support: Clinical, Lab, Prescription, Bill, Birth, Operation, Payslip | 4 |
| P58 | Print Preview Modal: template selector | 2 |
| P59 | White-Label CSS Variables: per-org primary/secondary colors, logo, favicon | 2 |
| P60 | Portal Branding: logo, favicon, title, colors apply to panels | 2 |
| P61 | Org-Scoped Dynamic Forms: extends global forms with org modifications | 4 |
| P62 | Form Rendering Engine: client-side rendering from schema | 4 |

### Design System (P63-P66) — 4 Items — 1.5 days
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P63 | Molecules: DataTable, SearchBar, Pagination, EmptyState reusable | 4 |
| P64 | Empty State Pattern: centered icon + description + CTA | 2 |
| P65 | Error States: form field errors (red border+message), API error toasts with retry | 2 |
| P66 | Loading/Skeleton States: shimmer loaders on all data-fetching views | 2 |

### Super Admin Finals (P67-P70) — 4 Items — 1.5 days
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P67 | Organization Branding Settings: logo upload, favicon, colors, timezone, currency, language | 4 |
| P68 | Logo/Favicon Upload: multipart separate from URL field (Bug B02 fix) | 2 |
| P69 | Template Selection for Orgs: preview + select letterhead/prescription/lab/receipt | 1 |
| P70 | Form Preview in Builder: real-time rendering preview | 2 |

---

## 12. Sprint 23: Cross-Panel Integration + Final QA + Performance

**Duration:** 5 days  
**Priority:** P1  
**Assigned Testers:** Priya + Arjun (joint effort)

### Task X01: Cross-Panel Impersonation Integration (1 day)
Test matrix:

| From | To | Expected |
|------|----|---------|
| Super Admin → Admin | Impersonate owner | Admin dashboard with impersonation banner |
| Super Admin → Staff | Impersonate staff | Staff dashboard with impersonation banner |
| Super Admin → Customer | Impersonate customer | Customer panel with impersonation banner |
| Any → Exit | Exit impersonation | Returns to original panel |

### Task X02: PDF Generation — All 7 Report Types (0.5 day)
Clinical observation, Lab report, Prescription, Bill/Invoice, Birth certificate, Operation report, Payslip

### Task X03: RBAC Permission Enforcement Audit (1 day)

| Role | Module | Read | Write | Delete |
|------|--------|------|-------|--------|
| Doctor | Patients | ✅ | ✅ | ❌ |
| Nurse | Lab Reports | ✅ | ✅ | ❌ |
| Pharmacist | Inventory | ✅ | ❌ | ❌ |
| Receptionist | Appointments | ✅ | ✅ | ❌ |
| HR | HR Modules | ✅ | ✅ | ❌ |

### Task X04: Performance Optimization (1 day)
- MongoDB indexes: patient search, appointment date, billing date, inventory category
- Query tuning: eager loading for frequent joins
- Bundle size: tree-shaking, code splitting
- Lighthouse audit: target >90 Performance, >95 Accessibility

### Task X05: Playwright Regression Suite (1 day)
Re-run full Playwright test suite with MongoDB available:
- All 4 panel login flows
- CRUD on all 15+ entity types
- Impersonation flow
- PDF generation for all report types
- RBAC enforcement
- Data sharing policies
- Bed occupancy real-time sync

### Task X06: Final Feature Matrix Sign-Off (0.5 day)
Complete PRD §6.1 feature matrix: mark each feature ✅ Done / 🐛 Bug / ⚠️ Partial / 🔴 Broken / ⚪ Not Built / 🔵 Verified

---

## 13. Tester Bug Log Template

Every bug found must be documented using this exact format:

```markdown
## Bug #{ID}: [SHORT TITLE]

| Field | Detail |
|-------|--------|
| **Bug ID** | S{14-23}-{Seq} (e.g., S14-001) |
| **Severity** | 🔴 HIGH / 🟡 MEDIUM / 🟢 LOW / ⚪ TRIVIAL |
| **Reported By** | {Tester Name} (QA-0X) |
| **Date Found** | YYYY-MM-DD |
| **Panel** | Super Admin / Admin / Staff / Customer |
| **Page/Feature** | {Page name or feature from REMAINING_45_PERCENT.md} |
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
- **Visit ID:** {if applicable}
- **Form ID:** {if applicable}
- **Other relevant IDs:**

### Root Cause Analysis (if identifiable)
{Preliminary analysis of what might be causing the bug}

### Suggested Fix
{Optional: suggestion for how to fix}

### Playwright Test Reference
{If this bug was caught by Playwright, reference the test case}
{If not caught by Playwright, suggest a Playwright test that would catch it}
```

---

## Appendix A: Sprint Summary

| Sprint | Focus | Days | Tester | Priority |
|--------|-------|------|--------|----------|
| **Sprint 14** | Playwright fixes + Quick Wins | 5 | Priya + Arjun | P0 |
| **Sprint 15** | Staff Clinical Core (23 critical features) | 7 | Arjun | P0 |
| **Sprint 16** | Staff Medical History + Patient enhancements | 5 | Arjun | P1 |
| **Sprint 17** | Staff HR Approvals + Birth/Op + Payments | 5 | Arjun | P1 |
| **Sprint 18** | Admin Data Sharing + Bed Occupancy + Analytics | 5 | Priya | P0 |
| **Sprint 19** | Admin Consultation + Inventory + HRMS | 5 | Priya | P1 |
| **Sprint 20** | Admin Partial Enhancements (35 items) | 7 | Priya | P1 |
| **Sprint 21** | Staff Partial + Customer Panel | 5 | Priya + Arjun | P1 |
| **Sprint 22** | Shared/System + Design System + SA finals | 5 | Priya + Arjun | P1 |
| **Sprint 23** | Cross-Panel Integration + Performance + Final QA | 5 | Priya + Arjun | P1 |
| **TOTAL** | **10 Sprints** | **54 days** | | |

## Appendix B: Developer Assignments

| Developer | ID | Sprints | Primary Modules |
|-----------|----|---------|-----------------|
| Kavya | SD-01 | 15, 16, 18, 20, 22 | Data Sharing, Medical History, Patient Compare, RBAC |
| Rohan | SD-02 | 15, 16, 17, 18, 19 | Visit Mgmt, Patient Search, Bed Grid, PO Workflow |
| Deepika | SD-03 | 15, 18, 19, 22 | Dynamic Forms, Analytics, Payroll, Form Engine |
| Vikram | SD-04 | 14, 17, 19, 21 | Quick Wins, Birth/Op Reports, Consultation Pmt, Export |
| Ananya | SD-05 | 14, 17, 20, 22 | Playwright fixes, Inventory RBAC, Admin partials, Design System |

## Appendix C: API Endpoints to be Created

| Sprint | Method | Endpoint | Purpose |
|--------|--------|----------|---------|
| S14 | GET | `/api/health/all` | Health check for all services |
| S15 | GET | `/api/patients/:id/quick-actions` | Patient quick action buttons data |
| S15 | POST | `/api/visits` | Create new visit |
| S15 | PUT | `/api/visits/:id/status` | Update visit status |
| S15 | GET | `/api/icd10/search` | ICD-10 diagnosis autocomplete |
| S15 | GET | `/api/dynamic-forms?type=clinical` | List available clinical/lab forms |
| S15 | POST | `/api/observations` | Save observation/form data |
| S15 | POST | `/api/observations/:id/print` | Generate PDF for observation |
| S15 | GET | `/api/observations/:id/print-preview` | PDF preview with template selector |
| S15 | GET | `/api/observations/compare` | Side-by-side comparison |
| S16 | GET | `/api/patients/:id/history` | Patient medical history |
| S16 | POST | `/api/patients/:id/history/antecedents` | Add antecedents |
| S16 | POST | `/api/patients/:id/history/treatments` | Add treatment history |
| S16 | PUT | `/api/patients/:id/history/:itemId` | Update history item |
| S16 | GET | `/api/patients/:id/history/audit-log` | History change audit |
| S16 | GET | `/api/patients/search?fuzzy=true` | Fuzzy patient search |
| S16 | GET | `/api/patients/:id/detail` | Patient detail with decrypted PII |
| S16 | GET | `/api/patients/:id/visit-timeline` | Visit history timeline |
| S17 | GET | `/api/approvals/pending` | Pending approvals queue |
| S17 | POST | `/api/approvals/:id/approve` | Approve with comment |
| S17 | POST | `/api/approvals/:id/reject` | Reject with reason |
| S17 | POST | `/api/birth-reports` | Record birth |
| S17 | GET | `/api/birth-reports/:id/print` | Birth certificate PDF |
| S17 | POST | `/api/operation-reports` | Record operation |
| S17 | PUT | `/api/operation-reports/:id/status` | Update operation status |
| S17 | POST | `/api/consultation-payments` | Record consultation payment |
| S18 | GET/PUT | `/api/data-sharing-policies` | Branch data sharing policy |
| S18 | GET/PUT | `/api/beds/occupancy` | Real-time bed occupancy |
| S18 | POST | `/api/beds/:id/transfer` | Transfer patient between beds |
| S18 | GET | `/api/reports/export` | PDF/Excel report export |
| S19 | POST/GET/PUT | `/api/purchase-orders` | PO CRUD |
| S19 | POST | `/api/purchase-orders/:id/submit` | Submit PO |
| S19 | POST | `/api/purchase-orders/:id/approve` | Approve PO |
| S19 | POST | `/api/purchase-orders/:id/receive` | Receive GRN |
| S19 | POST | `/api/payroll/runs` | Create payroll run |
| S19 | POST | `/api/hr/complaints` | Submit HR complaint |
| S19 | PUT | `/api/hr/complaints/:id/status` | Update complaint status |
| S19 | POST/PUT | `/api/hr/policies` | Policy CRUD |
| S19 | POST | `/api/hr/policies/:id/acknowledge` | Acknowledge policy |
| S22 | GET/POST | `/api/theme/:orgId` | Get/set org theme variables |
| S22 | GET/POST | `/api/org-dynamic-forms` | Org-scoped dynamic form management |

---

> **Sprint Plan Complete.** Ready for Tech Lead review and developer assignment.  
> *Sources:* `docs/REMAINING_45_PERCENT.md` (93 not built + 70 partial), `docs/PLAYWRIGHT_TEST_RESULTS.md` (5 issues), `docs/SPRINT_PLAN_ADMIN_STAFF.md` (existing sprints 7-13).  
> *Next Step:* Sprint 14 begins immediately — Playwright fixes + Quick Wins.