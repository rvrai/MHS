# MHS2 — Detailed Sprint Plan for Remaining Features

> **Date:** 2026-07-04
> **Overall Completion:** ~65%
> **Total Remaining Effort:** ~35 dev days across 8 sprints

---

## Current State Assessment

| Panel | Backend | Frontend | Key Gaps |
|-------|---------|----------|----------|
| **Super Admin** | ✅ 95% | ✅ 90% | 2 partial features (form preview, branding settings) |
| **Admin** | ✅ 75% | ⚠️ 55% | 6 pages are static shells, 1 missing entirely (DataSharing), 15 need API wiring |
| **Staff** | ✅ 70% | ⚠️ 60% | 8 pages need real data integration, 3 need CRUD forms |
| **Customer** | 🔴 10% | ⚠️ 35% | ALL 17 routes are stubs, 5 pages missing entirely |
| **Shared** | ✅ 80% | ⚠️ 50% | Design system molecules missing, error/loading/skeleton states needed |

---

## Sprint R1: Customer Panel Backend — Real Data (4 days) 🔴 CRITICAL

All 17 customer API routes currently return placeholder JSON. This sprint wires them to real models.

### R1.1: Profile & Family (1 day)
| # | Task | File | Description |
|---|------|------|-------------|
| R1.1.1 | Profile GET | `customer/index.ts` | Return actual user profile from User model (decrypted PII) |
| R1.1.2 | Profile PUT | `customer/index.ts` | Save profile updates: firstName, lastName, dateOfBirth, gender, contactInfo |
| R1.1.3 | Family GET | `customer/index.ts` | Query family_groups collection for linked members with consent status |
| R1.1.4 | Family POST | `customer/index.ts` | Send OTP/link to family member email, create pending consent record |
| R1.1.5 | Family DELETE | `customer/index.ts` | Remove family link, revoke consent |

### R1.2: Appointments (1 day)
| # | Task | File | Description |
|---|------|------|-------------|
| R1.2.1 | Appointments GET | `customer/index.ts` | List own appointments with date, doctor, status, populate doctor name |
| R1.2.2 | Appointments POST | `customer/index.ts` | Book appointment: select hospital→department→doctor→date/time slot |
| R1.2.3 | Appointments PUT | `customer/index.ts` | Reschedule: validate no conflict, update date/time |
| R1.2.4 | Appointments DELETE | `customer/index.ts` | Cancel with reason, check cancellation window (24h) |

### R1.3: Documents & Billing (1 day)
| # | Task | File | Description |
|---|------|------|-------------|
| R1.3.1 | Documents GET | `customer/index.ts` | List reports, bills, prescriptions filtered by type/date |
| R1.3.2 | Documents Download | `customer/index.ts` | Generate PDF with org template, stream download |
| R1.3.3 | Bills GET | `customer/index.ts` | List bills with payment status, itemized detail |
| R1.3.4 | Bills Detail | `customer/index.ts` | Single bill with items, payments, outstanding, receipt |

### R1.4: Medical, Referrals, Facilities (1 day)
| # | Task | File | Description |
|---|------|------|-------------|
| R1.4.1 | History GET | `customer/index.ts` | Own medical history: visits, observations, prescriptions (read-only) |
| R1.4.2 | Prescriptions GET | `customer/index.ts` | List own prescriptions with drug name, dosage, date |
| R1.4.3 | Referrals GET/POST | `customer/index.ts` | List referral links, generate unique referral code/link |
| R1.4.4 | Facilities GET | `customer/index.ts` | List hospital facilities by category (diagnostics, pharmacy, cafeteria...) |
| R1.4.5 | Hospitals GET | `customer/index.ts` | Browse available hospitals/facilities |

---

## Sprint R2: Customer Panel Frontend — Missing Pages (4 days) 🔴 CRITICAL

### R2.1: Appointment Booking Page (1.5 days)
Create `packages/customer/src/pages/AppointmentsPage.tsx`:
- List view: upcoming (confirmed/pending) + past appointments
- Booking flow: select hospital → department → doctor → date → available slots → confirm
- Reschedule: pick new date/time, validate no conflict
- Cancel: reason input, cancellation policy check
- Appointment letter: PDF download button
- SMS/Email reminder status indicator
- API: `GET/POST/PUT/DELETE /api/appointments`

### R2.2: Facility Browsing Page (0.5 day)
Create `packages/customer/src/pages/FacilitiesPage.tsx`:
- Category tabs: Diagnostics, Pharmacy, Cafeteria, Parking, Ambulance, Blood Bank
- Facility cards with name, description, hours, contact
- API: `GET /api/facilities`, `GET /api/hospitals`

### R2.3: Medical History Page (1 day)
Create `packages/customer/src/pages/MedicalHistoryPage.tsx`:
- Visits timeline: date, doctor, chief complaint, vitals summary
- Observations: lab results with normal/abnormal indicators
- Prescriptions: medication list with dosage, duration
- Alert flags: allergies, chronic conditions highlighted
- Family member history (consent-gated toggle)
- API: `GET /api/history`, `GET /api/prescriptions`

### R2.4: Referral Page (0.5 day)
Create `packages/customer/src/pages/ReferralsPage.tsx`:
- "Share with Friends" — generate referral code/link
- WhatsApp, SMS, Email share buttons
- Referral status: pending, registered, rewarded
- API: `GET/POST /api/referrals`

### R2.5: Customer Panel Polish (0.5 day)
- Add route entries in `App.tsx` for new pages
- Add navigation links in `CustomerShell.tsx`
- Empty states, loading skeletons, error toasts on all pages
- Responsive testing

---

## Sprint R3: Admin Shallow Shells → Full Features (5 days) 🔴 CRITICAL

### R3.1: Analytics Dashboard — Real Charts (1.5 days)
**File:** `packages/admin/src/pages/reports/ReportsPage.tsx`
- Replace static placeholder cards with real chart components
- Revenue line/bar chart with 7d/30d/90d/custom date range
- Per-doctor performance bar chart (consultation count)
- Referral source donut/pie chart
- Appointment trend line chart (past 30 days)
- Date range picker component
- PDF/CSV export buttons
- API: `GET /api/reports/revenue`, `GET /api/reports/doctor-performance`, `GET /api/reports/referrals`, `GET /api/reports/appointment-trends`

### R3.2: Bed Occupancy Dashboard — Visual Grid (1.5 days)
**File:** `packages/admin/src/pages/rooms/RoomsPage.tsx` (enhance) or new BedOccupancyPage
- Visual bed grid: Ward → Room → Bed hierarchy
- Color coding: 🟢 Available / 🔵 Occupied / 🟡 Reserved / ⚫ Maintenance
- Click bed → patient details slide-out panel
- Real-time occupancy percentage meter
- Patient transfer between beds with audit trail
- Filter by ward/department/floor
- API: `GET /api/beds/occupancy`, `POST /api/beds/:id/transfer`

### R3.3: Data Sharing Policy Matrix UI (1 day)
**File:** Create `packages/admin/src/pages/data-sharing/DataSharingPage.tsx`
- Branch × Branch matrix grid
- Per-module toggles: Patients (R/W/U/D), Appointments (R/W/U/D), Billing (R/W/U/D)
- Bidirectional sharing toggle
- Active/inactive per policy
- Audit log of policy changes
- API: `GET/PUT /api/data-sharing-policies`

### R3.4: Reports Page — PDF/CSV Export (0.5 day)
**File:** `packages/admin/src/pages/reports/ReportsPage.tsx`
- Export to PDF button on each report
- Export to CSV/Excel button
- Print-friendly layout
- API: `GET /api/reports/export?format=pdf|csv&type=revenue|patients|doctor`

### R3.5: Clinical Pages — Wire to Real Data (0.5 day)
- **LabPage:** Connect to `GET /api/lab/tests`, `POST /api/lab/tests`, `PATCH /api/lab/tests/:id/status`
- **RadiologyPage:** Connect to `GET /api/radiology/orders`, `POST /api/radiology/orders`, `PUT /api/radiology/orders/:id/findings`
- **PharmacyPage:** Connect to `GET /api/pharmacy/drugs`, `PATCH /api/pharmacy/drugs/:id/stock`
- **VaccinationPage:** Connect to `GET /api/vaccination/vaccines`, `POST /api/vaccination/records`

---

## Sprint R4: Admin HRMS & Procurement (4 days) 🔴 HIGH

### R4.1: HR Complaints — Full Workflow UI (1 day)
**File:** `packages/admin/src/pages/hr-complaints/ComplaintsPage.tsx`
- Complaint list with status badges, filter by type/status
- Submit form: type (harassment/discrimination/grievance/safety/other), description, anonymous toggle
- Status workflow: Submitted → Under Review → Investigating → Resolved → Closed
- HR assignee dropdown, resolution notes
- API: `GET/POST /api/hr/complaints`, `PUT /api/hr/complaints/:id/status`

### R4.2: HR Policies — Versioned + Acknowledgment UI (1 day)
**File:** `packages/admin/src/pages/hr-policies/PoliciesPage.tsx`
- Policy list with version numbers, publish status
- CRUD form: title, category, content (rich text/Markdown), target departments
- Publishing: publish to all or specific departments
- Acknowledgment tracking: who read/acknowledged, pending count
- Version history: each edit creates new version, old versions archived
- API: `GET/POST/PUT /api/hr/policies`, `POST /api/hr/policies/:id/acknowledge`

### R4.3: Purchase Orders — State Machine UI (1.5 days)
**File:** `packages/admin/src/pages/purchase-orders/PurchaseOrdersPage.tsx`
- ✅ Already has data structures, enhance with:
- PO creation form: supplier select, items grid (item, qty, price, total)
- Status workflow buttons: Submit → Approve → Mark Ordered → Receive (GRN)
- 7-state badge colors: Draft(gray)→Submitted(blue)→Approved(purple)→Ordered(cyan)→Partially Received(amber)→Received(green)→Closed(dark)
- Goods Receipt Note (GRN) creation: received quantities, batch numbers
- Separation of duties: cannot approve own PO
- API: `GET/POST /api/purchase-orders`, `PATCH /api/purchase-orders/:id/submit|approve|receive`

### R4.4: Payroll Processing UI (0.5 day)
**File:** `packages/admin/src/pages/payroll/PayrollPage.tsx`
- Payroll run creation: select month/year, auto-populate active employees
- Per-employee row: earnings (Basic, HRA, DA, Allowances), deductions (PF, PT, TDS, Advances)
- Auto-calculate Net Pay = sum(earnings) - sum(deductions)
- Bulk process: generate all payslips
- Export payslip as PDF
- API: `POST /api/payroll/runs`, `GET /api/payroll/runs`

---

## Sprint R5: Admin Partial Enhancements (5 days) 🟡 MEDIUM

### R5.1: Organization & Branch Management (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R5.1.1 | Org Profile | `SettingsPage.tsx` | Full branding: logo upload, favicon, colors, timezone, date format, currency, language |
| R5.1.2 | Branch Grid | `BranchesPage.tsx` | Card view with bed count, occupancy indicators, address/contact fields |
| R5.1.3 | Branch CRUD | `BranchesPage.tsx` | Full address, contact info, admin assignment, data isolation enforcement |

### R5.2: RBAC Enhancement (1.5 days)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R5.2.1 | Permission Matrix | `RBACPage.tsx` | Module × Sub-module × (R/W/U/D) checkbox grid |
| R5.2.2 | Role CRUD | `RBACPage.tsx` | Create/edit/delete roles with permission assignment |
| R5.2.3 | Multi-Role | `RBACPage.tsx` | Staff can have multiple roles; permissions union display |
| R5.2.4 | System Roles | `RBACPage.tsx` | Lock Owner/Super Admin roles from deletion |
| R5.2.5 | Enforce | Middleware | Wire `requirePermission()` to all admin routes |

### R5.3: Patient Management Full (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R5.3.1 | Registration | `PatientsPage.tsx` | Full form: demographics, contact, blood group, allergies, chronic conditions |
| R5.3.2 | Search | `PatientsPage.tsx` | Full-text search by name/ID/phone, fuzzy matching |
| R5.3.3 | History | `PatientsPage.tsx` | Visits, observations, prescriptions, bills, documents timeline |
| R5.3.4 | Insurance | `PatientsPage.tsx` | Provider, policy number, validity tracking |
| R5.3.5 | Referrals | `PatientsPage.tsx` | Referred-by, referral code, status, conversion tracking |

### R5.4: Clinical Workflow Completeness (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R5.4.1 | Appointments | `AppointmentsPage.tsx` | Booking flow: patient→doctor→date→slot, reschedule, cancel |
| R5.4.2 | Admissions | `AdmissionsPage.tsx` | Admit to bed, discharge, auto-calc duration/amount |
| R5.4.3 | Billing | `BillingPage.tsx` | Multi-item bills, service/department, quantity/price/discounts, payments |
| R5.4.4 | Prescriptions | `PrescriptionPage` | Full prescription creation with drug search, dosage, frequency |

### R5.5: Supplier Management (0.5 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R5.5.1 | Supplier CRUD | `SuppliersPage.tsx` | Name, contact, payment terms, outstanding balance, status |

---

## Sprint R6: Staff Panel Completion (4 days) 🟡 MEDIUM

### R6.1: Attendance & HR Self-Service (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R6.1.1 | Check-in/out | `AttendancePage.tsx` | Timestamp recording buttons, geolocation (if enabled) |
| R6.1.2 | Calendar View | `AttendancePage.tsx` | Month calendar with color coding: Green=Present, Red=Absent, Amber=Half-day, Blue=On-Leave |
| R6.1.3 | Reimbursements | `ReimbursementPage.tsx` | Submit claim: amount, category, description, bill attachment (file upload) |
| R6.1.4 | Status Tracking | `ReimbursementPage.tsx` | Pending/Approved/Rejected/Paid status flow |
| R6.1.5 | Pay-out History | New `PayrollPage.tsx` or enhance | Expandable earnings/deductions breakdown, Form-16 download |

### R6.2: Approval Queue — Hierarchy-Based (1.5 days)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R6.2.1 | Pending Queue | `ApprovalQueuePage.tsx` | List pending leaves + reimbursements, filter by type |
| R6.2.2 | Approve/Reject | `ApprovalQueuePage.tsx` | Action buttons with optional comment |
| R6.2.3 | Chain Viz | `ApprovalQueuePage.tsx` | Hierarchy chain: who approved, pending, next approver |
| R6.2.4 | Multi-Level | Backend | Auto-route to next level, configurable depth |
| R6.2.5 | Self-Prevent | Backend | Block self-approval of own leave/claims |

### R6.3: Birth & Operation Reports (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R6.3.1 | Record Birth | `BirthReportsPage.tsx` | Form: mother, baby gender, weight, time, APGAR, delivery type, doctor |
| R6.3.2 | Certificate | `BirthReportsPage.tsx` | Print birth certificate PDF with template |
| R6.3.3 | Record Op | `OperationReportsPage.tsx` | Form: patient, procedure, surgeon, anesthetist, pre/post-op notes |
| R6.3.4 | Status Flow | `OperationReportsPage.tsx` | Scheduled → In Progress → Completed → Report Pending → Closed |
| R6.3.5 | OT Schedule | `OperationReportsPage.tsx` | Avoid double-booking: validate time slot availability |

### R6.4: Bed Occupancy & Inventory Views (0.5 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R6.4.1 | Bed Grid | `BedOccupancyPage.tsx` | Read-only Ward→Room→Bed grid with color coding |
| R6.4.2 | Patient Panel | `BedOccupancyPage.tsx` | Click bed → patient details slide-out |
| R6.4.3 | Pharmacist View | `PharmacyInventoryPage.tsx` | Read-only inventory, search, low stock indicators, RBAC enforced (no edit buttons) |

---

## Sprint R7: Shared System & Design Polish (3 days) 🟢 LOW

### R7.1: Design System Molecules (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R7.1.1 | SearchBar | `packages/shared/src/components/molecules/SearchBar.tsx` | Reusable search with icon, debounce, clear button |
| R7.1.2 | Pagination | `packages/shared/src/components/molecules/Pagination.tsx` | Reusable pagination with page numbers, prev/next, per-page selector |
| R7.1.3 | EmptyState | `packages/shared/src/components/molecules/EmptyState.tsx` | Centered icon + description + CTA button |
| R7.1.4 | ConfirmDialog | `packages/shared/src/components/molecules/ConfirmDialog.tsx` | Reusable confirmation modal |
| R7.1.5 | PageHeader | `packages/shared/src/components/molecules/PageHeader.tsx` | Title + description + action button pattern |

### R7.2: Loading & Error States (1 day)
| # | Feature | Location | Description |
|---|---------|----------|-------------|
| R7.2.1 | Skeleton Loaders | All panels | Shimmer skeleton loaders on all data-fetching views |
| R7.2.2 | Error States | All panels | API error toasts with retry button, offline indicator |
| R7.2.3 | Form Errors | All panels | Inline field errors (red border + message below input) |
| R7.2.4 | Empty States | Admin + Staff | Apply EmptyState component to all list pages |

### R7.3: White-Label Theming & PDF (1 day)
| # | Feature | File | Description |
|---|---------|------|-------------|
| R7.3.1 | CSS Variables | Server | Per-org primary/secondary color injection into panel headers |
| R7.3.2 | Logo/Favicon | All panels | Load org logo and favicon from settings, display in UI |
| R7.3.3 | PDF Queue | `pdf.service.ts` | Async PDF generation queue (prevents event loop blocking) |
| R7.3.4 | Print Preview | `DynamicFormFiller.tsx` | ✅ Already done — verify in Staff + Admin |

---

## Sprint R8: Final QA, Performance & Sign-Off (3 days) 🟢 LOW

### R8.1: Cross-Panel Integration Testing (1 day)
| # | Test | Description |
|---|------|-------------|
| R8.1.1 | Impersonation Flow | SA → Admin, SA → Staff, SA → Customer, exit impersonation |
| R8.1.2 | RBAC Enforcement | Doctor: Patients(R)✅ Patients(D)❌, Nurse: Lab(R)✅ Billing(W)❌ |
| R8.1.3 | Data Sharing | Branch A shares Patients with B → verify B sees A's patients |
| R8.1.4 | Data Isolation | Branch C user → verify sees only C's data |
| R8.1.5 | PDF Generation | All 7 report types: clinical, lab, prescription, bill, birth, operation, payslip |

### R8.2: Performance Optimization (1 day)
| # | Task | Description |
|---|------|-------------|
| R8.2.1 | MongoDB Indexes | Verify indexes on: patient search, appointment date, billing date, inventory category |
| R8.2.2 | Query Tuning | Add `.select()` to limit fields, `.lean()` on all read queries |
| R8.2.3 | Bundle Size | Tree-shaking, code splitting for large pages |
| R8.2.4 | Lighthouse | Target >90 Performance, >95 Accessibility on all panels |
| R8.2.5 | Mongoose Warnings | Fix duplicate `code` index, `collection` reserved pathname |

### R8.3: Playwright E2E Tests (0.5 day)
| # | Test Suite | Description |
|---|-----------|-------------|
| R8.3.1 | Login Flows | All 4 panel login flows (password + OTP) |
| R8.3.2 | CRUD Operations | Patient, appointment, visit, leave on each panel |
| R8.3.3 | Clinical Flow | Visit → Dynamic Form → Save → Print |
| R8.3.4 | Approval Flow | Leave apply → manager approve → dept head approve → HR approve |
| R8.3.5 | PO Flow | Create draft → submit → approve → receive |

### R8.4: Final Sign-Off (0.5 day)
- Complete PRD §6.1 feature matrix: mark each feature ✅ Done / 🐛 Bug / ⚠️ Partial / 🔴 Broken
- Verify all API health checks pass
- Verify all 4 panels load without console errors
- Run `pnpm typecheck` and `pnpm lint` clean
- Verify MongoDB migrations run cleanly

---

## Summary

| Sprint | Focus | Days | Priority | Features |
|--------|-------|------|----------|----------|
| **R1** | Customer Backend | 4 | 🔴 P0 | 17 real API endpoints |
| **R2** | Customer Frontend | 4 | 🔴 P0 | 5 new pages + polish |
| **R3** | Admin Core Gaps | 5 | 🔴 P0 | Analytics, Bed Grid, Data Sharing, Clinical wiring |
| **R4** | Admin HRMS + Procurement | 4 | 🔴 HIGH | Complaints, Policies, PO workflow, Payroll |
| **R5** | Admin Partial Enhancements | 5 | 🟡 MEDIUM | 35 partial items organized into 5 categories |
| **R6** | Staff Panel Completion | 4 | 🟡 MEDIUM | Attendance, Approvals, Reports, Bed/Inventory views |
| **R7** | Design System + Polish | 3 | 🟢 LOW | Molecules, skeletons, errors, theming, PDF queue |
| **R8** | Final QA + Performance | 3 | 🟢 LOW | Integration testing, optimization, Playwright, sign-off |
| **TOTAL** | **8 Sprints** | **32 days** | | |

### Dependency Order (Must Run Sequentially)
```
R1 (Customer Backend) → R2 (Customer Frontend)
                         ↘
R3 (Admin Core) → R4 (Admin HRMS) → R5 (Admin Polish)
                         ↘
                  R6 (Staff Complete)
                         ↘
                  R7 (Design) → R8 (QA + Sign-off)
```

### Quick Wins Within Each Sprint
| Sprint | Quick Win | Time |
|--------|-----------|------|
| R1 | Wire profile GET to real User model | 0.5h |
| R2 | Add customer page routes in App.tsx | 0.25h |
| R3 | Replace ReportsPage static cards with real chart components | 2h |
| R4 | Wire existing ComplaintsPage to real API | 0.5h |
| R5 | Add RBAC `requirePermission` to 5 critical routes | 1h |
| R6 | Add check-in/out buttons to AttendancePage | 0.5h |
| R7 | Add EmptyState component to shared library | 1h |
| R8 | Fix Mongoose duplicate index warnings | 0.25h |
