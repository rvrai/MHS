# Implementation Plan — MHS: Medical Hospital System

> **Version:** 1.0.0
> **Status:** Systems Analysis Complete
> **Author:** Systems Analyst
> **Date:** 2026-05-29
> **Workflow Stage:** PM ✅ → Designer ✅ → Architect ✅ → **Systems Analyst** → DBA → Engineer → QA → Tech Lead

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Module Decomposition](#2-module-decomposition)
3. [Implementation Sequencing](#3-implementation-sequencing)
4. [Complexity Estimates](#4-complexity-estimates)
5. [Dependency Graph](#5-dependency-graph)
6. [Gap Analysis & Resolutions](#6-gap-analysis--resolutions)
7. [Sprint-Level Task Breakdown](#7-sprint-level-task-breakdown)

---

## 1. Executive Summary

This document provides the complete implementation breakdown for MHS, decomposed into 28 modules across 4 panels and 1 shared backend. The plan identifies **8 gaps** and **3 contradictions** discovered during cross-document validation, with resolutions for each.

**Total Estimated Effort:** 13 weeks (as planned in architecture blueprint)
**Total Modules:** 28
**Critical Path Modules:** 8

---

## 2. Module Decomposition

### 2.1 Module Catalog

| ID | Module | Panel(s) | Priority | Dependencies |
|---|---|---|---|---|
| M01 | **Monorepo Foundation** | All | P0 | None |
| M02 | **Auth System** | All | P0 | M01 |
| M03 | **Tenant Middleware** | All | P0 | M01, M02 |
| M04 | **Organization Management** | Super Admin | P0 | M03 |
| M05 | **Salt & Encryption Engine** | All | P0 | M01 |
| M06 | **Subscription & Billing Engine** | Super Admin | P0 | M04 |
| M07 | **Impersonation System** | Super Admin → All | P0 | M02, M04 |
| M08 | **RBAC Engine** | Admin, Staff | P0 | M03 |
| M09 | **User Management** | Admin | P0 | M03, M08 |
| M10 | **Branch Management** | Admin | P0 | M04 |
| M11 | **Data Sharing Policies** | Admin | P1 | M10 |
| M12 | **Dynamic Form Builder** | Super Admin, Admin | P0 | M01 |
| M13 | **Dynamic Form Renderer & Filler** | Staff | P0 | M12 |
| M14 | **Report Template Builder** | Super Admin | P0 | M01 |
| M15 | **PDF Generation Engine** | All | P0 | M12, M13, M14 |
| M16 | **Patient Management** | Admin, Staff, Customer | P0 | M03, M05 |
| M17 | **Visit & Appointment Management** | Admin, Staff, Customer | P0 | M16 |
| M18 | **Clinical Observations** | Staff (Doctor) | P0 | M13, M16 |
| M19 | **Billing (Patient)** | Admin, Staff, Customer | P0 | M16, M17 |
| M20 | **Medical Dictionaries** | Super Admin, Admin | P0 | M01 |
| M21 | **Patient Medical History & Alerts** | Staff (Doctor), Customer | P1 | M16 |
| M22 | **Stay/Blocks/Rooms/Beds** | Admin, Staff | P1 | M10, M16 |
| M23 | **Birth & Operation Reports** | Staff (Doctor) | P2 | M16, M17 |
| M24 | **Consultation Payment Tracking** | Admin, Staff | P1 | M17 |
| M25 | **Inventory & Procurement** | Admin, Staff (Pharmacist) | P2 | M10 |
| M26 | **HRMS Extended** | Admin, Staff (HR) | P1 | M08 |
| M27 | **Analytics & Reporting** | Super Admin, Admin | P1 | M04, M16, M17, M19 |
| M28 | **FHIR Interoperability Layer** | External | P2 | M16, M18 |

### 2.2 Module Ownership by Squad

| Squad | Modules | Panel Focus |
|---|---|---|
| **Super Admin Squad** | M04, M06, M07, M14, M20 (global) | Super Admin Panel (port 3001) |
| **Admin Squad** | M08, M09, M10, M11, M22, M24, M25, M26, M27 | Admin Panel (port 3002) |
| **Staff Squad** | M12, M13, M16, M17, M18, M19, M21, M23 | Staff Panel (port 3003) |
| **Customer Squad** | M16 (patient view), M17 (booking), M19 (bill view) | Customer Panel (port 3004) |
| **Platform Squad** | M01, M02, M03, M05, M15, M28 | Shared infrastructure |

---

## 3. Implementation Sequencing

### Phase 0: Foundation (Week 1–2)
| Seq | Task | Module | Est. Days |
|---|---|---|---|
| F01 | Monorepo setup (pnpm + Turborepo + TypeScript) | M01 | 2 |
| F02 | MongoDB connection + Mongoose base plugin (orgId, branchId, isArchived) | M01 | 1 |
| F03 | Express server scaffold with 4 panel app instances | M01 | 1 |
| F04 | JWT auth middleware + refresh token rotation | M02 | 2 |
| F05 | Tenant middleware (orgId injection) | M03 | 1 |
| F06 | Archive middleware (soft-delete for non-SA) | M03 | 0.5 |
| F07 | Encryption engine (salt gen, SHA-256, AES-256-GCM) | M05 | 1.5 |
| F08 | Tailwind design token config from DESIGN.md | M01 | 0.5 |
| F09 | Atomic component library (atoms: Button, Input, Select, Badge, Modal, GlassPanel) | M01 | 2 |
| F10 | Molecule components (DataTable, SearchBar, Pagination, EmptyState) | M01 | 1.5 |

### Phase 1: Super Admin Panel (Week 2–4)
| Seq | Task | Module | Est. Days |
|---|---|---|---|
| S01 | Firebase Remote Config auth for Super Admin login | M02 | 1 |
| S02 | Organization CRUD (create with salt gen, list, update, status change) | M04 | 2 |
| S03 | Organization status workflow (lead→onboarded→paused→archived) | M04 | 1 |
| S04 | Subscription config (mode, rate, billing period) | M06 | 1 |
| S05 | Billing automation engine (cron job, invoice generation) | M06 | 2 |
| S06 | Feature assignment to organizations | M04 | 0.5 |
| S07 | Global staff/customer listing with search & filters | M04 | 1.5 |
| S08 | Archived data viewer (toggle, cross-module) | M04 | 1 |
| S09 | Impersonation JWT generation & redirect flow | M07 | 1.5 |
| S10 | Impersonation banner component | M07 | 0.5 |
| S11 | Report template builder (Monaco editor + live preview) | M14 | 2 |
| S12 | Dynamic form builder — global (field types, range sets, formulas) | M12 | 3 |
| S13 | Medical dictionary management — global (CRUD + CSV import/export) | M20 | 1.5 |
| S14 | Super Admin dashboard (MRR, org stats, revenue charts) | M27 | 1.5 |

### Phase 2: Admin Panel (Week 4–7)
| Seq | Task | Module | Est. Days |
|---|---|---|---|
| A01 | Owner/Admin login + impersonation exit | M02 | 0.5 |
| A02 | Branch CRUD (create, list, update, archive) | M10 | 1 |
| A03 | Data sharing policy matrix UI + enforcement middleware | M11 | 2 |
| A04 | User management (add admin/staff/customer, archive) | M09 | 2 |
| A05 | RBAC role CRUD + permission matrix UI | M08 | 2 |
| A06 | RBAC middleware (permission check on every request) | M08 | 1.5 |
| A07 | Hierarchy assignment (repartee tree) | M08 | 1 |
| A08 | Attendance management (mark, view, calendar) | M26 | 1.5 |
| A09 | Leave management (apply, approve/reject chain, balance) | M26 | 2 |
| A10 | Reimbursement management (submit, approve/reject) | M26 | 1.5 |
| A11 | Hospital expense management (upload, categorize) | M26 | 1 |
| A12 | Pay-out history & Form-16 download | M26 | 1 |
| A13 | Organization & hospital profile management | M10 | 1 |
| A14 | Template selection (per report type) | M14 | 0.5 |
| A15 | Org-scoped dynamic form management | M12 | 1.5 |
| A16 | Org-scoped medical dictionary management | M20 | 1 |
| A17 | Analytics dashboard (KPI cards, revenue, per-doctor, referrals) | M27 | 2.5 |
| A18 | Block/Department/Room/Bed CRUD | M22 | 2 |
| A19 | Stay management (admit, discharge, transfer) | M22 | 1.5 |
| A20 | Bed occupancy dashboard | M22 | 1 |
| A21 | Birth report listing | M23 | 0.5 |
| A22 | Operation report listing | M23 | 0.5 |
| A23 | Consultation payment listing + daily collection summary | M24 | 1 |
| A24 | Inventory item CRUD + low-stock alerts | M25 | 1.5 |
| A25 | Purchase order CRUD + approval workflow | M25 | 2 |
| A26 | Goods receipt note (GRN) creation | M25 | 1 |
| A27 | Supplier management | M25 | 1 |
| A28 | HR complaints management | M26 | 1 |
| A29 | HR policy management (versioned, acknowledgment tracking) | M26 | 1 |
| A30 | Payroll processing (earnings, deductions, net pay) | M26 | 2 |

### Phase 3: Staff Panel (Week 7–9)
| Seq | Task | Module | Est. Days |
|---|---|---|---|
| T01 | Staff login + impersonation exit | M02 | 0.5 |
| T02 | Profile management (self) | M09 | 0.5 |
| T03 | Attendance self-service (check-in/out, calendar) | M26 | 1 |
| T04 | Leave self-service (apply, view status, balance) | M26 | 1 |
| T05 | Reimbursement self-service (submit claim) | M26 | 0.5 |
| T06 | Pay-out history & Form-16 download (self) | M26 | 0.5 |
| T07 | Approval queue (hierarchy-based: leaves, reimbursements) | M08 | 2 |
| T08 | Patient search & history viewing | M16 | 1.5 |
| T09 | Patient medical history with alert flags (view + edit doctor) | M21 | 1.5 |
| T10 | Visit management (create, view, old vs new comparison) | M17 | 2 |
| T11 | Dynamic form filling (clinical + lab) | M13 | 2 |
| T12 | Save & Save & Print workflow | M15 | 1.5 |
| T13 | Side-by-side report comparison | M18 | 1 |
| T14 | Bed occupancy view | M22 | 0.5 |
| T15 | Birth report recording | M23 | 0.5 |
| T16 | Operation report recording + status updates | M23 | 1 |
| T17 | Consultation payment recording | M24 | 0.5 |
| T18 | Inventory viewing (pharmacist role) | M25 | 0.5 |

### Phase 4: Customer Panel (Week 9–11)
| Seq | Task | Module | Est. Days |
|---|---|---|---|
| C01 | OTP request workflow (Twilio SMS + SendGrid Email) | M02 | 1.5 |
| C02 | OTP verification + JWT issuance | M02 | 1 |
| C03 | Patient profile management (self) | M16 | 1 |
| C04 | Family member linking (consent-based, OTP to family member) | M16 | 1.5 |
| C05 | Family member view switching | M16 | 0.5 |
| C06 | Document center (reports, bills, prescriptions, appointment letters) | M19 | 1.5 |
| C07 | PDF document download | M15 | 1 |
| C08 | Appointment booking (hospital→department→doctor→slot) | M17 | 2 |
| C09 | Appointment management (view, reschedule, cancel) | M17 | 1 |
| C10 | Bill viewing + payment history | M19 | 1 |
| C11 | Medical history access (self + family) | M21 | 1 |
| C12 | Referral system (generate link, track) | M16 | 1 |
| C13 | Hospital facility browsing | M10 | 0.5 |

### Phase 5: Integration & Polish (Week 11–13)
| Seq | Task | Module | Est. Days |
|---|---|---|---|
| P01 | Cross-panel impersonation flow integration testing | M07 | 1.5 |
| P02 | PDF generation testing (all report types, all templates) | M15 | 1.5 |
| P03 | Billing automation end-to-end testing | M06 | 1 |
| P04 | RBAC + hierarchy approval chain integration testing | M08 | 1.5 |
| P05 | Data sharing policy cross-branch testing | M11 | 1 |
| P06 | Bed occupancy real-time sync verification | M22 | 0.5 |
| P07 | FHIR API conformance testing | M28 | 1 |
| P08 | Security audit (encryption, auth, tenant isolation, XSS, injection) | All | 2 |
| P09 | Performance optimization (MongoDB indexes, query tuning) | All | 1.5 |
| P10 | CI/CD pipeline setup (GitHub Actions → Docker → deployment) | M01 | 1.5 |
| P11 | Docker Compose for local dev environment | M01 | 0.5 |
| P12 | Documentation (API docs, setup guide, admin guide) | All | 1 |

---

## 4. Complexity Estimates

### 4.1 Complexity by Module

| Module | Complexity | Rationale |
|---|---|---|
| M01 Monorepo Foundation | **Medium** | Standard Turborepo setup; config-heavy but well-documented |
| M02 Auth System | **Medium** | JWT + OTP dual auth; Firebase Remote Config; refresh rotation |
| M03 Tenant Middleware | **Medium** | orgId injection pattern is straightforward; archive middleware is thin |
| M04 Org Management | **Medium** | Standard CRUD; status workflow adds state machine logic |
| M05 Salt & Encryption | **High** | Dual encryption (SHA-256 + AES-256-GCM); salt management; key rotation; must NEVER fail |
| M06 Subscription Billing | **High** | Cron-based automation; invoice generation; per-user counting; idempotency; financial accuracy critical |
| M07 Impersonation | **High** | Multi-panel redirect; short-lived JWT; dual audit logging; security-critical |
| M08 RBAC Engine | **High** | Granular permission matrix (module × submodule × CRUD); role aggregation; hierarchy approval chain |
| M09 User Management | **Medium** | CRUD with role assignment; archive workflow |
| M10 Branch Management | **Medium** | CRUD + data sharing policies; policy enforcement |
| M11 Data Sharing Policies | **High** | Matrix permissions; middleware enforcement; cross-branch query modification |
| M12 Dynamic Form Builder | **Critical** | Drag-and-drop; age/gender range sets; formula engine; conditional notes; field dependency graph |
| M13 Dynamic Form Renderer | **High** | Safe formula evaluation; out-of-range bold rendering; unit formatting with superscript/subscript |
| M14 Report Template Builder | **High** | Monaco editor; placeholder system; live preview; multi-type templates |
| M15 PDF Generation | **High** | Puppeteer/pdfkit; template merging; header/footer; queuing for scale |
| M16 Patient Management | **Medium** | Registration; search; family linking; referral; encrypted PII fields |
| M17 Appointments | **Medium** | Booking workflow; slot management; reschedule/cancel; reminder integration |
| M18 Clinical Observations | **High** | Old vs new comparison with bold changes; side-by-side reports; print toggle for old data |
| M19 Billing | **Medium** | Multi-item bills; payment tracking; integration with consultation payments |
| M20 Medical Dictionaries | **Low** | Simple CRUD; CSV import/export; global + org-scoped pattern |
| M21 Patient History & Alerts | **Medium** | Structured antecedents; alert flag computation; audit trail for edits |
| M22 Stay/Blocks/Rooms/Beds | **High** | 5-tier hierarchy; status state machine; transfer history; real-time occupancy |
| M23 Birth & Operation Reports | **Low** | Simple CRUD linked to patient/doctor; status workflow for operations |
| M24 Consultation Payments | **Medium** | Multi-mode payment breakdown; bank reference linking; daily summary aggregation |
| M25 Inventory & Procurement | **High** | Stock management; PO workflow (7 states); GRN; quality check; COGS posting |
| M26 HRMS Extended | **High** | Complaints workflow; policy versioning; payroll processing with detailed earnings/deductions |
| M27 Analytics | **Medium** | Chart widgets; date range filtering; export; KPI cards |
| M28 FHIR Interoperability | **Medium** | FHIR adapter pattern; ABDM integration; 8 resource type mappings |

### 4.2 Summary

| Complexity | Count | Modules |
|---|---|---|
| **Low** | 3 | M20, M23 |
| **Medium** | 15 | M01, M02, M03, M04, M09, M10, M16, M17, M19, M21, M24, M27, M28 |
| **High** | 9 | M05, M06, M07, M08, M11, M13, M14, M15, M22, M25, M26 |
| **Critical** | 1 | M12 |

---

## 5. Dependency Graph

```
M01 (Foundation)
 ├── M02 (Auth) ────────────────┐
 ├── M03 (Tenant) ──────────────┤
 ├── M05 (Encryption) ──────────┤
 ├── M12 (Form Builder) ────────┤─── M13 (Form Renderer)
 ├── M14 (Template Builder) ────┤─── M15 (PDF Engine)
 └── M20 (Dictionaries) ────────┘

M02 + M03 ──── M04 (Org Mgmt)
  ├── M06 (Billing) ─── depends on M04
  ├── M07 (Impersonation) ─── depends on M02, M04
  ├── M08 (RBAC) ─── depends on M03
  │   ├── M09 (User Mgmt) ─── depends on M03, M08
  │   └── M26 (HRMS) ─── depends on M08
  ├── M10 (Branches) ─── depends on M04
  │   ├── M11 (Data Sharing) ─── depends on M10
  │   ├── M22 (Stays/Beds) ─── depends on M10, M16
  │   └── M25 (Inventory) ─── depends on M10
  └── M16 (Patients) ─── depends on M03, M05
      ├── M17 (Appointments) ─── depends on M16
      │   ├── M18 (Clinical) ─── depends on M13, M16
      │   ├── M19 (Billing) ─── depends on M16, M17
      │   ├── M23 (Birth/Op) ─── depends on M16, M17
      │   └── M24 (Consultation Pmt) ─── depends on M17
      ├── M21 (Patient History) ─── depends on M16
      └── M27 (Analytics) ─── depends on M04, M16, M17, M19

M28 (FHIR) ─── depends on M16, M18
```

**Critical Path:** M01 → M03 → M04 → M10 → M16 → M17 → M18 → M15
(Foundation → Tenant → Org → Branch → Patient → Visit → Clinical → PDF)

---

## 6. Gap Analysis & Resolutions

### 6.1 PRD Internal Gaps

| # | Gap | Severity | Resolution |
|---|---|---|---|
| G01 | PRD §6.1 #43 says Admin can book appointments, but no Admin appointment booking story or API route exists | **Medium** | Add `POST /api/appointments` and `GET /api/appointments` to Admin Panel API routes. Admin books on behalf of patients. Add user story US-AD-06. |
| G02 | PRD §6.1 #46 says Customer can browse hospital facilities, but no Admin facility management API | **Medium** | Add facility CRUD routes to Admin Panel: `GET/POST/PUT/DELETE /api/facilities`. Add user story US-AD-07. |
| G03 | PRD mentions "HDM (history of present illness)" in clinical module but visit model only has `chiefComplaint` | **Low** | Add `hdm: string` (encrypted) field to visits collection. HDM is distinct from chief complaint. |
| G04 | "Per-User billing charges when a customer is registered for a visit" — billing automation counts `Patient.countDocuments` but should count `Visit.countDocuments` for accuracy | **High** | Change per-user billing to count visits created in period, not patient creations. A patient may have multiple visits. |
| G05 | PRD §6.2 lists "Pharmacy" as P1 but architecture only has "Inventory" at P2 with no dedicated pharmacy dispensing/sales routes | **Medium** | Add pharmacy dispensing module (M29) in Phase 4: medicine dispensing linked to prescription, sale recording, stock deduction. |
| G06 | PRD requires "COGS posting" from webERP-Medical but no COGS calculation logic in architecture | **Low** | Add COGS calculation to inventory sale transaction: `cogs = inventory_items.costPrice × quantity`. Post to accounting module when implemented. |
| G07 | No user story for "Referent doctor directory" mentioned in DoliMed inspiration | **Low** | Covered by medical dictionaries (bank/referent type). Add explicit `dictionaryType: 'referent_doctor'` to dictionary schema. |
| G08 | No user story for "Disease activity scores (DAS28, BASDAI)" mentioned in DoliMed inspiration | **Low** | These are computed by dynamic form formulas. Ensure formula engine supports complex multi-field calculations. Document as form template examples. |

### 6.2 Architecture vs PRD Contradictions

| # | Contradiction | Severity | Resolution |
|---|---|---|---|
| C01 | Billing model has `paymentMethod: 'cash' | 'card' | 'insurance' | 'online'` while consultation_payments has separate `cashAmount/chequeAmount/cardAmount/thirdPartyAmount` fields | **Medium** | These serve different purposes: billing.paymentMethod is the final payment mode for the bill; consultation_payments is the per-visit collection breakdown. Rename consultation collection to `visit_payments` for clarity. Document the distinction. |
| C02 | Architecture blueprint implementation phases say "Phase 2: Admin Panel (Week 4-7)" but scope has grown significantly with new modules (Stays, Inventory, Procurement, HRMS Extended, Consultation Payments) | **High** | Re-evaluate Phase 2 scope. Consider moving Inventory/Procurement (M25) to Phase 4 and HRMS Extended (M26) partial to Phase 3. Updated phase breakdown in §7 below maintains 13-week total but redistributes work. |
| C03 | PRD says "No one except Super Admin can physically delete records" but architecture allows Super Admin to `DELETE /api/templates/:id` and `DELETE /api/dynamic-forms/:id` (hard delete). Other modules only support archive. This is CORRECT per spec but needs explicit documentation that Super Admin hard-deletes bypass the archive middleware. | **Low** | Document that archive middleware checks `userType !== 'super_admin'` before intercepting DELETE. Super Admin DELETE routes use separate controller logic that calls `Model.deleteOne()` directly. |

### 6.3 DESIGN.md vs Architecture Gaps

| # | Gap | Severity | Resolution |
|---|---|---|---|
| D01 | DESIGN.md specifies "Toggle" component but architecture atoms don't list Toggle.tsx | **Low** | Add Toggle.tsx to atoms list. Already in DESIGN.md §4.4 specification. |
| D02 | DESIGN.md "Patient history view with alert flags" wireframe shows alert icons in patient header — architecture data model supports this (hasCriticalAlert, hasAnyAlert) but there's no dedicated UI component for alert summary | **Low** | Add `PatientAlertBanner` organism component showing aggregated alert indicators. |
| D03 | DESIGN.md §11 specifies white-label CSS variable overrides but architecture doesn't describe the theming engine implementation | **Low** | Add `ThemeProvider` context in shared package. Organization settings endpoint returns theme variables. Inject as CSS custom properties on `<html>`. |

---

## 7. Sprint-Level Task Breakdown

### Sprint 0: Foundation (Week 1–2) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | F01 Monorepo + F02 MongoDB + F03 Express scaffold |
| 3–4 | F04 JWT auth + F05 Tenant middleware + F06 Archive middleware |
| 5–6 | F07 Encryption engine + F08 Tailwind tokens |
| 7–8 | F09 Atomic components (Button, Input, Select, Badge, Modal, GlassPanel) |
| 9–10 | F10 Molecule components (DataTable, SearchBar, Pagination, EmptyState) |

### Sprint 1: Super Admin Core (Week 2–4) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | S01 Firebase auth + S02 Organization CRUD |
| 3 | S03 Status workflow + S04 Subscription config |
| 4–5 | S05 Billing automation engine |
| 6 | S06 Feature assignment + S07 Global listings |
| 7 | S08 Archived viewer + S09 Impersonation flow |
| 8 | S10 Impersonation banner + S11 Report template builder |
| 9–10 | S12 Dynamic form builder — global start |

### Sprint 2: Admin Core (Week 4–6) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | A01 Login + A02 Branch CRUD + A18 Block/Dept/Room/Bed CRUD |
| 3–4 | A04 User management + A05 RBAC roles + A06 RBAC middleware |
| 5 | A07 Hierarchy + A08 Attendance |
| 6–7 | A09 Leave management + A10 Reimbursement |
| 8 | A11 Expenses + A13 Profiles + A14 Template selection |
| 9–10 | A17 Analytics dashboard |

### Sprint 3: Admin Extended + Staff Start (Week 6–8) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | A03 Data sharing policies + A19 Stay management |
| 3 | A20 Bed occupancy + A21/A22 Birth/Op listing |
| 4–5 | A23 Consultation payments + A24 Inventory CRUD |
| 6–7 | A25 Purchase orders + A26 GRN + A27 Suppliers |
| 8 | A28 Complaints + A29 Policies |
| 9–10 | A30 Payroll processing |

### Sprint 4: Dynamic Forms + Staff Core (Week 8–10) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | S12 (continued) + A15 Org-scoped form builder + M13 Form renderer |
| 3–4 | M15 PDF generation engine (all types) |
| 5–6 | T08 Patient search + T09 Medical history + T10 Visit comparison |
| 7–8 | T11 Dynamic form filling + T12 Save & Print workflow |
| 9 | T13 Side-by-side comparison + T14 Bed occupancy view |
| 10 | T15 Birth reports + T16 Operation reports + T17 Consultation payments |

### Sprint 5: Customer Panel + Staff HR (Week 10–12) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | C01 OTP send + C02 OTP verify + C03 Patient profile |
| 3–4 | C04 Family linking + C05 View switching + C06 Document center |
| 5–6 | C08 Appointment booking + C09 Appointment management |
| 7 | C10 Bill viewing + C11 Medical history + C12 Referrals + C13 Facilities |
| 8–9 | T03-T06 Staff self-service HR (attendance, leave, reimbursement, payouts) |
| 10 | T07 Approval queue + A15/A16 Org dictionaries + M20 dictionary finalization |

### Sprint 6: Integration & Delivery (Week 12–13) — 10 dev days
| Day | Tasks |
|---|---|
| 1–2 | P01-P05 Integration testing (impersonation, PDF, billing, RBAC, data sharing) |
| 3 | P06 Bed sync + P07 FHIR testing |
| 4–5 | P08 Security audit |
| 6 | P09 Performance optimization |
| 7–8 | P10 CI/CD + P11 Docker Compose |
| 9–10 | P12 Documentation + Final QA |

---

> **Systems Analysis Complete.** Handoff to DBA for database implementation planning.
> *Workflow:* PM ✅ → Designer ✅ → Architect ✅ → **Systems Analyst ✅** → **DBA** → Engineer → QA → Tech Lead
