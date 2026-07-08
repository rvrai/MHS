# MHS2 — Remaining 45%: Detailed Breakdown of Incomplete Features

> **Date:** 2026-06-27
> **Status:** Actionable backlog
> **Overall Completion:** ~55% → **~45% remaining (~137 sub-features)**
>
> | Panel | Complete | Partial | Not Built | Total |
> |-------|----------|---------|-----------|-------|
> | Super Admin | ~40 | 4 | 1 | ~45 |
> | Admin | ~25 | 35 | 30 | ~90 |
> | Staff | ~10 | 10 | 50 | ~70 |
> | Customer | ~12 | 10 | 8 | ~30 |
> | Shared/System | ~25 | 7 | 3 | ~35 |
> | Design System | ~25 | 4 | 1 | ~30 |
> | **TOTAL** | **~137** | **70** | **93** | **~300** |

---

## Table of Contents

1. [🔴 Not Built — Must Build From Scratch (93 items)](#1-not-built--must-build-from-scratch-93-items)
2. [⚠️ Partial — Needs Enhancement or Verification (70 items)](#2-partial--needs-enhancement-or-verification-70-items)
3. [🟡 Super Admin Remaining (5 items)](#3-super-admin-remaining-5-items)
4. [🏗️ Remaining Work by Sprint (from SPRINT_PLAN)](#4-remaining-work-by-sprint-from-sprint_plan)
5. [🚀 Quick Wins (Low Effort, High Impact)](#5-quick-wins-low-effort-high-impact)

---

## 1. 🔴 Not Built — Must Build From Scratch (93 items)

### 1.1 Staff Panel — 50 Items NOT BUILT (🔴 CRITICAL — blocks clinical workflows)

#### Clinical Core (P0 — Blocks Everything)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 1 | Patient Quick Actions (New Visit, View History, Print Card) | M16 | 0.5 | 🔴 CRITICAL |
| 2 | Create New Visit (OPD/IPD/Emergency/Follow-up) | M17 | 1 | 🔴 CRITICAL |
| 3 | Chief Complaint & HDM (History of Present Illness) field | M17 | 0.5 | 🔴 CRITICAL |
| 4 | Vitals Capture (BP, Pulse, Temp, SpO2, Weight, Height, BMI auto-calc, Resp Rate) | M17 | 1 | 🔴 CRITICAL |
| 5 | ICD-10 Diagnosis Entry with auto-suggest | M17 | 0.5 | 🔴 CRITICAL |
| 6 | Old vs New Visit Comparison (side-by-side with bold changes) | M17 | 1 | 🔴 CRITICAL |
| 7 | Visit Status Workflow (Scheduled→Checked In→In Progress→Completed→Cancelled) | M17 | 0.5 | 🔴 CRITICAL |
| 8 | Dynamic Form Selector (dropdown of available clinical/lab forms) | M13 | 0.5 | 🔴 CRITICAL |
| 9 | Dynamic Field Rendering (Text, Number, Select, Radio, Checkbox, Textarea, Date, File) | M13 | 1.5 | 🔴 CRITICAL |
| 10 | Age/Gender Range Validation (auto-detect patient age/gender, apply correct range set) | M13 | 1 | 🔴 CRITICAL |
| 11 | Out-of-Range Bold Red Rendering with warning icon | M13 | 0.5 | 🔴 CRITICAL |
| 12 | Formula Auto-Calculation (BMI, eGFR, MAP from dependency fields) | M13 | 1 | 🔴 CRITICAL |
| 13 | Conditional Notes Display (above/below range, always visible) | M13 | 0.5 | 🔴 CRITICAL |
| 14 | Unit Formatting with superscript/subscript (mg/dL, mm³, ×10³/μL) | M13 | 0.5 | 🔴 CRITICAL |
| 15 | Save Only (persist form data, stay on page, success toast) | M15 | 0.5 | 🔴 CRITICAL |
| 16 | Save & Print (save + generate PDF + open print dialog) | M15 | 1 | 🔴 CRITICAL |
| 17 | PDF Template Merging (header + form data + footer + all notes) | M15 | 1 | 🔴 CRITICAL |
| 18 | Print Preview Modal with template selector | M15 | 0.5 | 🔴 CRITICAL |
| 19 | Toggle Previous Observations in Print (include/exclude old data) | M18 | 0.5 | 🔴 CRITICAL |
| 20 | Side-by-Side Visit Selection (select 2+ visits to compare) | M18 | 0.5 | 🔴 CRITICAL |
| 21 | Multi-Column Comparison Layout | M18 | 0.5 | 🔴 CRITICAL |
| 22 | Change Highlighting (bold + differencing color for changed values) | M18 | 0.5 | 🔴 CRITICAL |
| 23 | Toggle Unchanged Fields (show/hide fields that haven't changed) | M18 | 0.5 | 🔴 CRITICAL |

#### Patient Medical History & Alert Flags (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 24 | Medical Antecedents (Medical, Surgical General, Surgical Orthopedic, Rheumatological, Other) with free-text + alert flag | M21 | 1 | 🔴 HIGH |
| 25 | Treatment History (Classical, Allergies, Intolerances, Special) with free-text + alert flag | M21 | 0.5 | 🔴 HIGH |
| 26 | Visual Alert Flags in Patient Header (Critical=Red, High=Orange, Medium=Amber, Low=Cyan) | M21 | 0.5 | 🔴 HIGH |
| 27 | Alert Summary Icons on Patient Search Results | M21 | 0.5 | 🔴 HIGH |
| 28 | Audit-Logged History Changes (who changed what, when) | M21 | 0.5 | 🔴 HIGH |

#### HR Approval Workflows (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 29 | Approval Queue Page (pending leaves, reimbursements, approvals) | M08 | 0.5 | 🔴 HIGH |
| 30 | Filter by Type (leave/reimbursement/all) | M08 | 0.25 | 🔴 HIGH |
| 31 | Approve/Reject Buttons with optional comment | M08 | 0.5 | 🔴 HIGH |
| 32 | Hierarchy Chain Visualization (who approved, who pending, next approver) | M08 | 0.5 | 🔴 HIGH |
| 33 | Multi-Level Escalation (auto-route to next level, configurable depth) | M08 | 1 | 🔴 HIGH |
| 34 | Self-Approval Prevention (cannot approve own leave/claims) | M08 | 0.25 | 🔴 HIGH |

#### Birth & Operation Reports (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 35 | Birth Report Recording Form (mother, baby gender, weight, time, APGAR, delivery type, doctor) | M23 | 0.5 | 🔴 HIGH |
| 36 | Birth Certificate PDF Print | M23 | 0.25 | 🔴 HIGH |
| 37 | Operation Report Recording Form (patient, procedure, surgeon, anesthetist, pre/post-op, findings, complications) | M23 | 0.5 | 🔴 HIGH |
| 38 | Operation Status Workflow (Scheduled→In Progress→Completed→Report Pending→Closed) | M23 | 0.5 | 🔴 HIGH |
| 39 | OT Scheduling (avoid double-booking operation theatres) | M23 | 0.5 | 🔴 HIGH |

#### Consultation Payment (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 40 | Record Consultation Payment (cash, card, cheque, third-party) | M24 | 0.5 | 🔴 HIGH |
| 41 | Bank Reference Field for cheque/card payments | M24 | 0.25 | 🔴 HIGH |
| 42 | Payment History View (self-scoped; total auto-calculated) | M24 | 0.25 | 🔴 HIGH |

#### Inventory Access (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 43 | RBAC Enforcement for Pharmacist (no Add/Edit/Delete, 403 on direct API calls) | M25 | 0.5 | 🔴 HIGH |

#### Patient Management Enhancements (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 44 | Fuzzy Patient Search by name, MRN, phone, national ID | M16 | 0.5 | 🔴 HIGH |
| 45 | Patient Detail View with decrypted PII display | M16 | 0.5 | 🔴 HIGH |
| 46 | Visit History Timeline (reverse chronological) | M16 | 0.5 | 🔴 HIGH |

#### Bed Occupancy (Enhance Existing)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 47 | Bed Grid Grouped by Ward→Room→Bed (read-only for staff) | M22 | 0.5 | 🔴 HIGH |
| 48 | Click Bed → Read-Only Patient Details Panel | M22 | 0.25 | 🔴 HIGH |
| 49 | Ward/Department Filter | M22 | 0.25 | 🔴 HIGH |
| 50 | Color Coding (Green=Avail, Red=Occup, Amber=Res, Gray=Maint) | M22 | 0.25 | 🔴 HIGH |

---

### 1.2 Admin Panel — 30 Items NOT BUILT

#### Data Sharing Policies (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 51 | Policy Matrix UI (Branch × Branch with R/W/U/D checkboxes) | M11 | 1.5 | 🔴 CRITICAL |
| 52 | Middleware Enforcement (inject `$or` for shared branches in queries) | M11 | 1 | 🔴 CRITICAL |
| 53 | Policy Change Audit Logging | M11 | 0.5 | 🔴 CRITICAL |
| 54 | Default Isolation (no sharing by default) | M11 | 0.25 | 🔴 CRITICAL |

#### Bed Occupancy Dashboard (P0)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 55 | Visual Bed Grid (Ward→Room→Bed with color coding) | M22 | 1 | 🔴 CRITICAL |
| 56 | Click Bed → Patient Details Slide-out Panel (admission date, expected discharge) | M22 | 0.5 | 🔴 CRITICAL |
| 57 | Real-Time Occupancy Percentage Meter | M22 | 0.5 | 🔴 CRITICAL |
| 58 | Patient Transfer Between Beds/Rooms with Audit Trail | M22 | 0.5 | 🔴 CRITICAL |

#### Analytics & Reporting (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 59 | Revenue Chart (line/bar, 7d/30d/90d/custom date range, department drill-down) | M27 | 1 | 🔴 HIGH |
| 60 | Per-Doctor Performance Chart (consultations, procedures, referrals) | M27 | 0.5 | 🔴 HIGH |
| 61 | Referral Analytics (pie/donut: source, conversion rate, revenue) | M27 | 0.5 | 🔴 HIGH |
| 62 | Appointment Trend Chart (daily line for past 30 days) | M27 | 0.5 | 🔴 HIGH |
| 63 | Date Range Filtering (7d/30d/90d/custom on all analytics) | M27 | 0.5 | 🔴 HIGH |
| 64 | PDF/Excel Export of Reports | M27 | 0.5 | 🔴 HIGH |

#### Consultation Payments (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 65 | Daily Collection Summary Card (total cash/card/cheque/third-party per day) | M24 | 0.5 | 🔴 HIGH |
| 66 | Per-Doctor Payment Breakdown | M24 | 0.25 | 🔴 HIGH |
| 67 | Bank Reference Linking (dropdown from bank directory) | M24 | 0.25 | 🔴 HIGH |
| 68 | CSV Export of Payment Data | M24 | 0.25 | 🔴 HIGH |

#### Inventory & Procurement (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 69 | Stock Status Dashboard (current stock, reorder alerts, expiry alerts, movement history) | M25 | 1 | 🔴 HIGH |
| 70 | Purchase Order CRUD (Supplier, Items, Quantities, Rates, Expected delivery) | M25 | 0.5 | 🔴 HIGH |
| 71 | PO State Machine (Draft→Submitted→Approved→Ordered→Partially Received→Received→Closed) | M25 | 1 | 🔴 HIGH |
| 72 | Goods Receipt Note (GRN) — Receive items against PO, batch numbers, expiry dates | M25 | 0.5 | 🔴 HIGH |
| 73 | Stock Transfer Between Branches/Locations | M25 | 0.5 | 🔴 HIGH |
| 74 | COGS Auto-Posting on Sale | M25 | 0.5 | 🔴 HIGH (Future) |

#### HRMS Extended (P1)
| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 75 | Leave Multi-Level Approval Chain (Manager→Dept Head→HR) | M26 | 1 | 🔴 HIGH |
| 76 | Leave Balance Card per Employee (sick/casual/earned counts) | M26 | 0.5 | 🔴 HIGH |
| 77 | Leave Calendar View (all employees' approved leaves) | M26 | 0.25 | 🔴 HIGH |
| 78 | Conflict Detection (prevent approve if too many staff already off) | M26 | 0.25 | 🔴 HIGH |
| 79 | Payroll Run Creation (select month/year, auto-populate employees) | M26 | 1 | 🔴 HIGH |
| 80 | Per-Employee Earnings & Deductions (Basic, HRA, DA, Allowances, PF, PT, TDS, Advances) | M26 | 0.5 | 🔴 HIGH |
| 81 | Auto-Calculate Net Pay & Bulk Processing | M26 | 0.5 | 🔴 HIGH |
| 82 | HR Complaints Workflow (Submitted→Under Review→Investigating→Resolved→Closed) | M26 | 1 | 🔴 HIGH |
| 83 | Anonymous Complaint Submission Option | M26 | 0.25 | 🔴 HIGH |
| 84 | HR Policies CRUD with Version History | M26 | 0.5 | 🔴 HIGH |
| 85 | Policy Acknowledgment Tracking (who read/acknowledged, re-acknowledge on new version) | M26 | 0.5 | 🔴 HIGH |

---

### 1.3 Customer Panel — 8 Items NOT BUILT

| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 86 | Appointment Booking (Hospital→Department→Doctor→Date/Time Slot→Confirm) | M17 | 2 | 🔴 HIGH |
| 87 | Appointment Management (view upcoming/past, reschedule, cancel) | M17 | 1 | 🔴 HIGH |
| 88 | Appointment Letter PDF Download | M15 | 0.25 | 🔴 HIGH |
| 89 | SMS/Email Appointment Reminders (24h before) | M17 | 0.5 | 🔴 HIGH |
| 90 | Referral Share via WhatsApp/SMS | M16 | 0.25 | 🔴 HIGH |
| 91 | Referral Status Tracking & Rewards | M16 | 0.5 | 🔴 HIGH |
| 92 | Hospital Facility Browsing by Category | M10 | 0.5 | 🔴 HIGH |
| 93 | PDF Document Downloads with Org Templates | M15 | 0.5 | 🔴 HIGH |

---

### 1.4 Shared/System — 3 Items NOT BUILT

| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 94 | Data Sharing Middleware (cross-branch query modification) | M11 | 1 | 🔴 HIGH |
| 95 | Async PDF Generation Queue (for high volume) | M15 | 0.5 | 🔴 MEDIUM |
| 96 | CI/CD Pipeline (GitHub Actions → Docker → Deploy) | M01 | 1.5 | 🔴 HIGH |

---

### 1.5 Super Admin — 1 Item NOT BUILT

| # | Feature | Module | Est. Days | Priority |
|---|---------|--------|-----------|----------|
| 97 | Logo/Favicon File Upload (separate from URL field, multipart, 5MB limit, image types only) | M04 | 2 | 🔴 ACTIVE BUG (B02) |

---

## 2. ⚠️ Partial — Needs Enhancement or Verification (70 items)

### 2.1 Admin Panel — 35 Items PARTIAL

| # | Feature | What's Missing | Est. Days |
|---|---------|---------------|-----------|
| P01 | Organization Profile Editing | Full branding settings (logo, colors, timezone, currency) | 0.5 |
| P02 | Template Selection per Report Type | Dropdown to select from SA-provided templates per type | 0.25 |
| P03 | Branch CRUD | Address fields, contact info fields, admin assignment | 1 |
| P04 | Branch Grid View with Bed Count | Card view with occupancy indicators | 0.5 |
| P05 | Branch Data Isolation | Enforce `branchId` filter on all queries | 0.5 |
| P06 | RBAC Role CRUD | Create/edit/delete roles with permission matrix | 1.5 |
| P07 | Permission Matrix UI | Module × Sub-module × (Read, Write, Update, Delete) checkboxes | 1 |
| P08 | Multi-Role Assignment | Staff can have multiple roles; permissions union | 0.5 |
| P09 | System Role Protection | Owner/Super Admin roles locked from deletion | 0.25 |
| P10 | RBAC Middleware Enforcement | Permission check on every API request | 1 |
| P11 | Staff CRUD | Create with name/phone/email, assign role(s) & branch, set hierarchy | 1 |
| P12 | Customer Listing | View all patients, search, filter by branch/status | 0.5 |
| P13 | User Archive/Delete | Soft-delete users, permanent delete (SA only) | 0.5 |
| P14 | Hierarchy Assignment | Set repartees (parent-child), multiple repartees, tree visualization | 1 |
| P15 | Attendance Management | Calendar with Present/Absent/Half-day/On-Leave, date range filter | 1 |
| P16 | Reimbursement Management | View all claims, approve/reject, payment tracking | 0.5 |
| P17 | Pay-out History | View staff payouts, Form-16 generation, salary certificate | 0.5 |
| P18 | Hospital Expense Management | Upload expenses, categorize, receipt tracking | 0.5 |
| P19 | Patient Registration | Full demographics, contact, blood group, allergies, chronic conditions | 1 |
| P20 | Patient Search | Full-text search by name/ID/phone | 0.5 |
| P21 | Patient History View | Visits, observations, prescriptions, bills, documents timeline | 1 |
| P22 | Insurance Management | Provider, policy number, validity tracking | 0.5 |
| P23 | Membership Type | General/VIP/Insurance/Corporate classification | 0.25 |
| P24 | Referral Tracking | Referred-by, referral code, status | 0.5 |
| P25 | Appointment Booking | Book on behalf of patient (hospital→dept→doctor→slot) | 1 |
| P26 | Appointment Management | View all, filter, reschedule, cancel | 0.5 |
| P27 | Visit Management | Create visit, vitals capture, chief complaint, diagnosis, status | 1.5 |
| P28 | Block/Department/Room/Bed CRUD | Full hierarchy management (create/edit/archive) | 1 |
| P29 | Stay Management | Admit to bed, discharge, auto-calc duration/amount/discount/total | 1 |
| P30 | Clinical Observations List | View all, filter by patient/form/date | 0.5 |
| P31 | Prescriptions List | View medications with name/dosage/frequency/duration | 0.5 |
| P32 | Lab Tests | Test requisition, result viewing, report generation | 1 |
| P33 | Radiology | Imaging orders, report viewing | 1 |
| P34 | Bill Creation | Multi-item bills, service/department, quantity/price/discounts | 1 |
| P35 | Supplier Management | CRUD, payment terms, outstanding balance | 0.5 |

### 2.2 Staff Panel — 10 Items PARTIAL

| # | Feature | What's Missing | Est. Days |
|---|---------|---------------|-----------|
| P36 | Patient Search | Fuzzy matching, search by MRN/national ID | 0.5 |
| P37 | Patient Detail View | Full decrypted PII display, insurance, emergency contact | 0.5 |
| P38 | Visit History Timeline | Reverse chronological with key vitals/observations | 0.5 |
| P39 | Attendance Calendar | Color coding (Present=Green, Absent=Red, Half-day=Amber) | 0.5 |
| P40 | Leave Status Tracking | Pending/Approved/Rejected with approver name, reason | 0.5 |
| P41 | Reimbursement Status Tracking | Pending/Approved/Rejected/Paid with approver | 0.25 |
| P42 | Pay-out Breakdown | Expandable earnings/deductions detail | 0.25 |
| P43 | Bed Grid (Read-Only) | Visual grid with color coding, ward/department filter | 0.5 |
| P44 | Birth Report Listing | Search by mother name/date | 0.25 |
| P45 | Inventory List (Pharmacist) | Search by name/manufacturer, low stock indicators | 0.5 |

### 2.3 Customer Panel — 10 Items PARTIAL

| # | Feature | What's Missing | Est. Days |
|---|---------|---------------|-----------|
| P46 | Document Filters | Filter by type (Reports/Bills/Prescriptions/Appointment Letters) | 0.5 |
| P47 | Document Details | Show type, date, doctor/hospital, download button per document | 0.5 |
| P48 | PDF Download with Templates | Use org's selected templates for downloads | 0.5 |
| P49 | Family Document Access | Access linked family members' documents (if consent granted) | 0.5 |
| P50 | Date Range Search | Search documents by date range or type | 0.25 |
| P51 | Personal Medical History | View own allergies, chronic conditions, past visits (read-only) | 0.5 |
| P52 | Family Medical History | View linked family members' histories (read-only, consent required) | 0.5 |
| P53 | Referral Link Generation | Generate unique referral link/code | 0.25 |
| P54 | Bill Details | Itemized bill view with service, quantity, price, discounts, total | 0.5 |
| P55 | Payment History | All payments made, outstanding balance | 0.25 |

### 2.4 Shared/System — 7 Items PARTIAL

| # | Feature | What's Missing | Est. Days |
|---|---------|---------------|-----------|
| P56 | RBAC Middleware | Module/submodule × CRUD permission check per request | 1 |
| P57 | PDF Multi-Type Support | Clinical, Lab, Prescription, Bill, Birth, Operation, Payslip (all types) | 1 |
| P58 | Print Preview Modal | Template selector before print | 0.5 |
| P59 | White-Label CSS Variables | Per-org primary/secondary color, logo, favicon injection | 0.5 |
| P60 | Portal Branding | Logo, favicon, title, colors apply to panels | 0.5 |
| P61 | Org-Scoped Dynamic Forms | Admin extends global forms with org modifications | 1 |
| P62 | Form Rendering Engine | Client-side rendering from schema for all field types | 1 |

### 2.5 Design System — 4 Items PARTIAL

| # | Feature | What's Missing | Est. Days |
|---|---------|---------------|-----------|
| P63 | Atomic Design Molecules | DataTable, SearchBar, Pagination, EmptyState reusable components | 1 |
| P64 | Empty State Pattern | Centered icon + description + CTA across all lists | 0.5 |
| P65 | Error States | Form field errors (red border + message), API error toasts with retry, offline indicator | 0.5 |
| P66 | Loading/Skeleton States | Skeleton shimmer loaders on all data-fetching views | 0.5 |

### 2.6 Super Admin — 4 Items PARTIAL

| # | Feature | What's Missing | Est. Days |
|---|---------|---------------|-----------|
| P67 | Organization Branding Settings | Full logo (upload), favicon, colors, timezone, date format, currency, language | 1 |
| P68 | Logo/Favicon Upload | Multipart file upload separate from URL field | 2 (Bug B02) |
| P69 | Template Selection for Orgs | Preview + select templates for letterhead/prescription/lab/receipt | 0.25 |
| P70 | Form Preview in Builder | Real-time preview of form rendering | 0.5 |

---

## 3. 🟡 Super Admin Remaining (5 items)

| # | Item | Type | Est. Days |
|---|------|------|-----------|
| 1 | Logo/Favicon Upload (Bug B02) | 🔴 Active Bug | 2 |
| 2 | Organization Branding Settings | ⚠️ In Progress | 1 |
| 3 | Template Selection for Orgs | ⚠️ Partial | 0.25 |
| 4 | Form Preview in Builder | ⚠️ Partial | 0.5 |
| 5 | 6 Pending QA Bug Verifications (B01-1 through B01-6) | Pending QA | 1 |

---

## 4. 🏗️ Remaining Work by Sprint (from SPRINT_PLAN)

### Sprint 7: Bug Fixes (3 days) — CURRENTLY ACTIVE
| Task | Description | Est. Days |
|------|-------------|-----------|
| B01 | Verify 6 fixed bugs from RecentFix.md | 1 |
| B02 | Fix Logo/Favicon upload (Bug #28) | 2 |
| B03 | Full regression pass on Super Admin | 1 |

### Sprint 8: Admin Shallow Shells → Full Features (5 days)
| Task | Description | Est. Days |
|------|-------------|-----------|
| A17-R | Analytics Dashboard — Real Charts & Data | 2 |
| A18-R | Bed Occupancy Dashboard — Real-Time Visualization | 2 |
| A23-R | Consultation Payment — Daily Summary + Bank Reference | 1.5 |
| A24-R | Inventory — Low Stock Alerts + Stock Movement Log | 1.5 |
| A25-R | Purchase Order Workflow — Full State Machine | 2 |
| A30-R | Payroll Processing — Earnings, Deductions, Net Pay | 2 |

### Sprint 9: Admin Extended — Missing Workflows (5 days)
| Task | Description | Est. Days |
|------|-------------|-----------|
| A03-R | Data Sharing Policy — Enforcement Middleware + UI | 2 |
| A09-R | Leave Management — Full Approval Chain | 1.5 |
| A28-R | HR Complaints — Full Workflow | 1.5 |
| A29-R | HR Policies — Versioned + Acknowledgment Tracking | 1 |

### Sprint 10: Staff Panel — Core Clinical Features (5 days)
| Task | Description | Est. Days |
|------|-------------|-----------|
| T08-R | Patient Search & History Viewing | 1.5 |
| T10-R | Visit Management — Create, View, Old vs New Comparison | 2 |
| T11-R | Dynamic Form Filling — Clinical + Lab Forms | 2.5 |
| T12-R | Save & Save & Print Workflow | 1.5 |
| T13-R | Side-by-Side Report Comparison | 1.5 |

### Sprint 11: Staff Panel — HR Self-Service + Approval (3 days)
| Task | Description | Est. Days |
|------|-------------|-----------|
| T07-R | Approval Queue — Hierarchy-Based | 2 |
| T03-T06 | Staff HR Self-Service (Verify & Enhance) | 1 |

### Sprint 12: Staff Panel — Reports & Inventory (3 days)
| Task | Description | Est. Days |
|------|-------------|-----------|
| T14-R | Bed Occupancy View (Staff Read-Only) | 0.5 |
| T15-R | Birth Report Recording | 0.5 |
| T16-R | Operation Report Recording | 1 |
| T17-R | Consultation Payment Recording | 0.5 |
| T18-R | Inventory Viewing (Pharmacist) | 0.5 |

### Sprint 13: Cross-Panel Polish & Final QA (3 days)
| Task | Description | Est. Days |
|------|-------------|-----------|
| X01 | Cross-Panel Impersonation Integration Testing | 1 |
| X02 | PDF Generation — All Report Types | 0.5 |
| X03 | RBAC Permission Enforcement Audit | 1 |
| X04 | Performance Optimization | 1 |

---

## 5. 🚀 Quick Wins (Low Effort, High Impact)

These can be completed in **under 2 weeks** with 2-3 developers:

| # | Quick Win | Panel | Est. Hours | Impact |
|---|-----------|-------|------------|--------|
| QW01 | Add autocomplete attributes to password inputs | Staff | 0.5 | Accessibility |
| QW02 | Replace cdn.tailwindcss with PostCSS plugin (production) | All | 2 | Performance/Security |
| QW03 | Add favicon to all panels (fix Bug B01-5) | SA, Admin | 1 | Professional look |
| QW04 | Empty state components on all list pages | Admin | 4 | UX polish |
| QW05 | Skeleton loaders on data-fetching views | All | 4 | Perceived performance |
| QW06 | CSV Export on inventory, payments, patients lists | Admin | 2 | Data portability |
| QW07 | Patient Quick Actions buttons (New Visit, View History) | Staff | 2 | Clinical efficiency |
| QW08 | Leave Balance Card on leave application page | Staff, Admin | 2 | HR clarity |
| QW09 | Bank Reference dropdown for cheque payments | Admin, Staff | 1 | Accounting accuracy |
| QW10 | Date range filter on all list pages | Admin | 3 | Usability |

---

> **Summary:** 93 features to build from scratch, 70 features to enhance/verify, 5 Super Admin items, 7 planned sprints (Sprint 7-13), and 10 quick wins for immediate impact.
>
> **Total Estimated Effort:** ~50 dev days across remaining sprints (Sprint 7-13).
>
> **Recommended Sequence:**
> 1. Sprint 7 (Bug Fixes) → immediately
> 2. Sprint 10 (Staff Clinical Core) → highest gap, blocks all Staff workflows
> 3. Sprint 8 (Admin Analytics + Procurement) → business value
> 4. Sprint 11-12 (Staff HR + Reports) → complete Staff panel
> 5. Sprint 9 (Admin Extended) → complete Admin panel
> 6. Sprint 13 (Polish + Final QA) → ship-ready