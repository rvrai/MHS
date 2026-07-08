# MHS2 — Master Todo List & Bug Tracker

> **Date:** 2026-07-04
> **Overall Completion:** ~55% (108 complete, 75 partial, 64 not built of ~247 features)
> **Source:** FEATURES_LIST.md, QA_ISSUES.md, RecentFix.md, PLAYWRIGHT_TEST_RESULTS.md, REMAINING_45_PERCENT.md, SPRINT_PLAN_REMAINING_45_PLUS_PLAYWRIGHT.md

---

## 🔴 BUGS — Current Features (Must Fix)

### Active Bug
| Bug ID | Issue | Panel | Severity | Status | Assigned |
|--------|-------|-------|----------|--------|----------|
| **#28** | Logo/Favicon Upload — URL input fallback when no file selected | Super Admin | 🔴 HIGH | 🔧 In Progress | Ananya (SD-05) |

**Details:** Two recent commits (39af718, bfac60a) refined the file upload: URL inputs + preview + filename. Submit handler now falls back to URL input when no file selected. Needs final verification.

### Pending QA Verification (6 bugs — fixed, not yet verified)
| Bug ID | Issue | Panel | Severity | Fixed By | Status |
|--------|-------|-------|----------|----------|--------|
| B01-1 | Audit Log Duplicate Key (E11000 on sequenceNumber) | Server | 🔴 HIGH | Kavya (SD-01) | ⬜ Pending QA |
| B01-2 | Impersonation Redirect → blank page (/admin route mismatch) | Admin | 🔴 HIGH | Rohan (SD-02) | ⬜ Pending QA |
| B01-3 | Missing Feature Toggles on Create Org form | Super Admin | 🟡 MEDIUM | Deepika (SD-03) | ⬜ Pending QA |
| B01-4 | Template List Shows Duplicate Entries | Super Admin | 🟢 LOW | Vikram (SD-04) | ⬜ Pending QA |
| B01-5 | Favicon 404 on all panels | All | ⚪ TRIVIAL | Ananya (SD-05) | ⬜ Pending QA |
| B01-6 | Revenue Chart Placeholder ("coming soon") → Real Chart | Super Admin | ⚪ LOW | Ananya (SD-05) | ⬜ Pending QA |

### Playwright-Discovered Issues
| ID | Issue | Panel | Severity | Status |
|----|-------|-------|----------|--------|
| T01 | cdn.tailwindcss.com in production | Staff, Customer | ⚠️ LOW | Not Started |
| T02 | Missing `autocomplete="current-password"` | Staff, Admin, SA | ⚠️ LOW | Not Started |
| T03 | 404 on static resource (favicon — verify B01-5 covers all panels) | Staff, Customer | 🟡 MEDIUM | Verify B01-5 |
| T04 | MongoDB connection required for backend (no graceful fallback) | All | 🔴 BLOCKS | Not Started |
| T05 | Super Admin not auto-launched in `pnpm dev` | SA | ⚠️ LOW | Not Started |

---

## 🟡 SPRINT 7 (Bug Fix Sprint) — CURRENTLY ACTIVE — 3 days

| Task | Description | Est. Days | Status |
|------|-------------|-----------|--------|
| B01 | Verify 6 fixed bugs from RecentFix.md | 1 | ⬜ Not Started |
| B02 | Fix Logo/Favicon upload (Issue #28) | 2 | 🔧 In Progress |
| B03 | Full regression pass on Super Admin Panel | 1 | ⬜ Not Started |

---

## 🟠 SPRINT 14: Playwright Fixes & Quick Wins — 5 days — P0

| Task | Description | Est. Days |
|------|-------------|-----------|
| PW01 | Fix T01-T05: Tailwind CDN, autocomplete, favicon, MongoDB check, SA launch | 2 |
| QW01 | Add `autocomplete="current-password"` to all password inputs | 0.5 |
| QW02 | Replace cdn.tailwindcss with PostCSS plugin (Staff + Customer) | 2 |
| QW03 | Add favicon to Staff + Customer panels | 1 |
| QW04 | Empty state components on all Admin list pages | 4 |
| QW05 | Skeleton loaders on data-fetching views (all panels) | 4 |
| QW06 | CSV Export on inventory, payments, patients lists | 2 |
| QW07 | Patient Quick Actions (New Visit, View History) — Staff | 2 |
| QW08 | Leave Balance Card on leave application page — Staff + Admin | 2 |
| QW09 | Bank Reference dropdown for cheque payments — Admin + Staff | 1 |
| QW10 | Date range filter on all list pages — Admin | 3 |

---

## 🔴 SPRINT 15: Staff Clinical Core (23 features) — 7 days — P0 CRITICAL

| Task | Features | Est. Days |
|------|----------|-----------|
| SC01 | Patient Quick Actions + Visit Creation (items #1-7): New Visit, OPD/IPD/Emergency, Chief Complaint, Vitals Capture, BMI auto-calc, ICD-10 auto-suggest, Old vs New Comparison, Visit Status Workflow | 2 |
| SC02 | Dynamic Form Filling System (items #8-19): Form Selector, 8 field types, Age/Gender Range Validation, Out-of-Range Bold Red, Formula Auto-Calc, Conditional Notes, Unit Formatting, Save Only, Save & Print, PDF Template Merge, Print Preview | 3 |
| SC03 | Side-by-Side Comparison System (items #20-23): Multi-Visit Selection, Multi-Column Layout, Change Highlighting, Toggle Unchanged Fields | 2 |

---

## 🔴 SPRINT 16: Staff Medical History + Patient Enhancements — 5 days — P1

| Task | Features | Est. Days |
|------|----------|-----------|
| SM01 | Medical History & Alert Flags (items #24-28): Medical/Surgical Antecedents, Treatment History, Alert Flags (Critical=Red, High=Orange, Medium=Amber, Low=Cyan), Alert Icons on Search Results, Audit-Logged Changes | 2.5 |
| SM02 | Patient Search & Detail (items #44-46): Fuzzy Search by name/MRN/phone, Decrypted PII Display, Visit History Timeline | 2.5 |

---

## 🟠 SPRINT 17: Staff HR Approvals + Birth/Op Reports + Payments — 5 days — P1

| Task | Features | Est. Days |
|------|----------|-----------|
| SH01 | HR Approval Workflows (items #29-34): Approval Queue Page, Filter by Type, Approve/Reject with Comment, Hierarchy Chain Visualization, Multi-Level Escalation, Self-Approval Prevention | 2 |
| SH02 | Birth & Operation Reports (items #35-39): Birth Report Recording, Birth Certificate PDF, Operation Report Recording, Status Workflow, OT Scheduling (no double-booking) | 1.5 |
| SH03 | Consultation Payment + Pharmacist Inventory (items #40-43): Record Payment (Cash/Card/Cheque/Third-Party), Bank Reference, Payment History, RBAC Enforcement for Pharmacist | 1.5 |

---

## 🔴 SPRINT 18: Admin Data Sharing + Bed Occupancy + Analytics — 5 days — P0

| Task | Features | Est. Days |
|------|----------|-----------|
| AD01 | Data Sharing Policy Matrix + Middleware (items #51-54): Branch×Branch Grid, Middleware injecting $or for shared branches, Policy Change Audit, Default Isolation | 2 |
| AD02 | Bed Occupancy Dashboard (items #55-58): Visual Bed Grid (Ward→Room→Bed), Color Coding, Patient Slide-out Panel, Occupancy Percentage Meter, Patient Transfer with Audit Trail | 1.5 |
| AD03 | Analytics Dashboard Enhancement (items #59-64): Revenue Chart (7d/30d/90d/custom), Per-Doctor Performance, Referral Analytics (pie/donut), Appointment Trend, Date Range Filtering, PDF/Excel Export | 1.5 |

---

## 🟠 SPRINT 19: Admin Consultation Payments + Inventory + HRMS — 5 days — P1

| Task | Features | Est. Days |
|------|----------|-----------|
| AC01 | Consultation Payment Enhancement (items #65-68): Daily Collection Summary, Per-Doctor Breakdown, Bank Reference Linking, CSV Export | 1 |
| AC02 | Inventory & Procurement (items #69-74): Stock Status Dashboard, Purchase Order CRUD, PO State Machine (7 states), Goods Receipt Note, Stock Transfer, COGS Auto-Posting | 2 |
| AC03 | HRMS Extended (items #75-85): Leave Multi-Level Approval, Leave Balance Card, Leave Calendar, Conflict Detection, Payroll Run Creation, Earnings & Deductions, Auto-Calc Net Pay, Bulk Processing, HR Complaints Workflow (5 states), Anonymous Submission, HR Policies CRUD with Version History, Policy Acknowledgment Tracking | 2 |

---

## 🟡 SPRINT 20: Admin Partial Enhancements (35 items) — 7 days — P1

| Category | Items | Est. Days |
|----------|-------|-----------|
| P01-P05 | Org & Branch Mgmt: Profile editing, branding, branch CRUD, grid view, data isolation | 2 |
| P06-P10 | RBAC: Role CRUD, permission matrix UI, multi-role, system role protection, middleware enforcement | 2 |
| P11-P14 | Staff & Customer Mgmt: Staff CRUD, customer listing, user archive/delete, hierarchy tree | 2 |
| P15-P18 | HR: Attendance calendar, reimbursement management, pay-out history, expense management | 2 |
| P19-P24 | Patient: Registration, search, history view, insurance, membership, referral tracking | 2 |
| P25-P34 | Clinical: Appointments, visits, bed CRUD, stay management, observations, prescriptions, lab, radiology, billing | 3 |
| P35 | Supplier Management CRUD | 0.5 |

---

## 🟡 SPRINT 21: Staff Partial + Customer Panel — 5 days — P1

### Staff Partial (P36-P45) — 10 items
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P36 | Patient Search: fuzzy matching, MRN/national ID | 2 |
| P37 | Patient Detail View: decrypted PII, insurance, emergency contact | 2 |
| P38 | Visit History Timeline: reverse chronological, key vitals | 2 |
| P39 | Attendance Calendar: color coding (Present=Green, Absent=Red, Half-day=Amber) | 2 |
| P40 | Leave Status Tracking: approver name, reason | 1 |
| P41 | Reimbursement Status: Pending/Approved/Rejected/Paid with approver | 1 |
| P42 | Pay-out Breakdown: expandable earnings/deductions detail | 1 |
| P43 | Bed Grid Read-Only: visual grid, ward/department filter | 2 |
| P44 | Birth Report Listing: search by mother name/date | 1 |
| P45 | Inventory List (Pharmacist): search, low stock indicators | 2 |

### Customer Panel (P46-P55) — 10 items
| Item | Enhancement | Est. Hours |
|------|------------|------------|
| P46 | Document Filters: Reports/Bills/Prescriptions/Letters | 2 |
| P47 | Document Details: type, date, doctor, download | 2 |
| P48 | PDF Download with Org Templates | 2 |
| P49 | Family Document Access: consent-gated | 2 |
| P50 | Date Range Search for documents | 1 |
| P51 | Personal Medical History: allergies, chronic conditions, past visits | 2 |
| P52 | Family Medical History: consent-gated access | 2 |
| P53 | Referral Link Generation: unique link/code | 1 |
| P54 | Bill Details: itemized view | 2 |
| P55 | Payment History: all payments, outstanding balance | 1 |

### Customer Missing Pages (8 items not built)
| # | Feature | Priority |
|---|---------|----------|
| 4.23 | Appointment Booking (Hospital→Dept→Doctor→Slot) | 🔴 HIGH |
| 4.24 | Appointment Management (reschedule/cancel) | 🔴 HIGH |
| 4.25 | Appointment Letter PDF | 🔴 HIGH |
| 4.26 | SMS/Email Reminders (24h before) | 🔴 HIGH |
| 4.27 | Referral Link Generation | 🔴 HIGH |
| 4.28 | Referral Share via WhatsApp/SMS | 🔴 HIGH |
| 4.29 | Hospital Facility Browsing | 🔴 HIGH |
| 4.30 | Personal Medical History (read-only) | 🔴 HIGH |
| 4.31 | Family Medical History (read-only) | 🔴 HIGH |

---

## 🟡 SPRINT 22: Shared/System + Design System + Super Admin Finals — 5 days — P1

### Shared/System (P56-P62) — 7 items
- P56: RBAC Middleware — module/submodule × CRUD per request
- P57: PDF Multi-Type Support — all 7 report types
- P58: Print Preview Modal with template selector
- P59: White-Label CSS Variables — per-org primary/secondary colors
- P60: Portal Branding — logo, favicon, title, colors apply to panels
- P61: Org-Scoped Dynamic Forms — extends global forms
- P62: Form Rendering Engine — client-side from schema

### Design System (P63-P66) — 4 items
- P63: Reusable Molecules — DataTable, SearchBar, Pagination, EmptyState
- P64: Empty State Pattern — centered icon + description + CTA
- P65: Error States — form field errors, API error toasts with retry
- P66: Loading/Skeleton States — shimmer loaders

### Super Admin Finals (P67-P70) — 4 items
- P67: Full Organization Branding Settings
- P68: Logo/Favicon Upload (Bug B02 final fix)
- P69: Template Selection for Orgs
- P70: Form Preview in Builder (real-time)

---

## 🟢 SPRINT 23: Cross-Panel Integration + Final QA + Performance — 5 days — P1

| Task | Description | Est. Days |
|------|-------------|-----------|
| X01 | Cross-Panel Impersonation Integration Testing | 1 |
| X02 | PDF Generation — All 7 Report Types | 0.5 |
| X03 | RBAC Permission Enforcement Audit | 1 |
| X04 | Performance Optimization (MongoDB indexes, query tuning, bundle size, Lighthouse) | 1 |
| X05 | Playwright Regression Suite (full re-run) | 1 |
| X06 | Final Feature Matrix Sign-Off (PRD §6.1) | 0.5 |

---

## 📊 Summary

| Phase | Sprints | Days | Priority | Focus |
|-------|---------|------|----------|-------|
| **BUGS** | Sprint 7 | 3 | P0 | Bug fixes + QA verification |
| **Quick Wins** | Sprint 14 | 5 | P0 | Playwright fixes + UX polish |
| **Staff Clinical** | Sprints 15-16 | 12 | P0-P1 | Clinical core (23 features) + Medical History |
| **Staff HR + Reports** | Sprint 17 | 5 | P1 | HR approvals, birth/op reports, payments |
| **Admin Core** | Sprints 18-19 | 10 | P0-P1 | Data sharing, bed occupancy, analytics, inventory, HRMS |
| **Admin Polish** | Sprint 20 | 7 | P1 | 35 partial items enhanced |
| **Staff + Customer** | Sprint 21 | 5 | P1 | 10 Staff + 10 Customer partials + 8 Customer missing |
| **Shared + Design** | Sprint 22 | 5 | P1 | System polish, design system, SA finals |
| **Final QA** | Sprint 23 | 5 | P1 | Integration, performance, sign-off |
| **TOTAL** | Sprints 7, 14-23 | **54 days** | | |

### Critical Path (Must Do First)
1. ✅ Sprint 7: Fix active bug #28 + verify 6 pending QA bugs
2. Sprint 14: Playwright fixes + quick wins (unblocks testing)
3. Sprint 15: Staff Clinical Core (biggest gap — 23 critical features not built)
4. Sprint 18: Admin Data Sharing + Bed Occupancy + Analytics (core Admin gaps)
