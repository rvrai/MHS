# Medial ERP — Regulatory Compliance Audit Preparation Document

> **Document Version:** 1.0.0
> **Date:** 2026-07-05
> **Purpose:** Internal self-assessment preparation for Indian healthcare regulatory compliance
> **Scope:** Full MHS2 platform — 4 panels, 42 Mongoose models, 80+ API endpoints, 30+ frontend pages
> **Regulations Covered:** Schedule M GMP, DPDP Act 2023, IT Act Section 70B (CERT-In), Clinical Establishments Act, NABH/NABL standards

---

## TABLE OF CONTENTS

1. [Platform Overview](#1-platform-overview)
2. [Detailed Module List & Features](#2-detailed-module-list--features)
3. [Super Admin Panel Documentation](#3-super-admin-panel-documentation)
4. [Report Templates, Labels & Printouts](#4-report-templates-labels--printouts)
5. [Compliance-Relevant Architecture](#5-compliance-relevant-architecture)
6. [Data Protection & Privacy](#6-data-protection--privacy)
7. [Audit Trail & System Logging](#7-audit-trail--system-logging)
8. [Access Control & Authentication](#8-access-control--authentication)
9. [Regulatory Mapping Matrix](#9-regulatory-mapping-matrix)
10. [Gap Analysis & Recommendations](#10-gap-analysis--recommendations)

---

## 1. PLATFORM OVERVIEW

### 1.1 System Identity

| Attribute | Value |
|-----------|-------|
| **Product Name** | MHS (Medical Hospital System) — marketed as "Medial ERP" |
| **Type** | White-label, Multi-tenant Hospital ERP SaaS |
| **Tech Stack** | MongoDB 7.0 + Express 4 + React 18 + Node.js 24 (TypeScript) |
| **Architecture** | Monorepo — 4 independent SPA frontends + 1 shared Express backend with 4 panel apps |
| **Deployment** | Docker containers via docker-compose; CI via GitHub Actions |
| **Current Version** | v0.1.0 (development) |

### 1.2 Panel Architecture

| Panel | Port (Vite/API) | Users | Accent | Auth Method |
|-------|-----------------|-------|--------|-------------|
| **Super Admin** | 5173 / 3001 | Platform owner/operator | Purple `#8B5CF6` | ID + Password (Firebase Remote Config) |
| **Admin** | 5174 / 3002 | Hospital owner/administrator | Blue `#3B82F6` | Email + Password (JWT) |
| **Staff** | 5176 / 3003 | Doctors, Nurses, Pharmacists, HR, Receptionists | Green `#10B981` | Email + Password (JWT) |
| **Customer** | 5177 / 3004 | Patients and their families | Cyan `#06B6D4` | Mobile OTP |

### 1.3 Tenancy Model

```
Super Admin (Platform Owner)
  └── Organization 1 (Hospital A)
  │     ├── Branch 1 (Main Campus)
  │     ├── Branch 2 (Satellite Clinic)
  │     └── Users: Admin, Doctors, Staff, Patients
  └── Organization 2 (Hospital B)
        └── Branch 1
        └── Users: Admin, Doctors, Staff, Patients
```

**Isolation Mechanism:** Every database document includes `organizationId` + `branchId`. A Mongoose tenant plugin auto-scopes all queries. Cross-tenant data access is architecturally prevented at the query level. Super Admin has no `organizationId` and can view/manage all organizations.

---

## 2. DETAILED MODULE LIST & FEATURES

### 2.1 Module Inventory (42 Mongoose Models, 28 Modules)

#### M01: Organization & Tenant Management
| Model | Panel | Features |
|-------|-------|----------|
| `Organization` | Super Admin | CRUD, status workflow (lead→onboarded→paused→archived), subscription config (monthly/yearly/lifetime/per-user), feature toggles, logo/favicon upload, salt generation (AES-256-GCM encrypted per org) |
| `Branch` | Admin | CRUD, address, phone, email, status (active/inactive), policies per branch |

#### M02: Authentication & Session Management
| Model | Panel(s) | Features |
|-------|----------|----------|
| `User` | All | Registration, JWT access token (8h) + refresh token (7d), panel-scoped audience (`aud` claim), password hashing |
| `OTP` | Customer | Mobile OTP generation, expiry, rate limiting |

**Security features:**
- Rate limiting on login endpoints (20 req/15min for auth, 100 req/min general, 10 req/min PDF)
- JWT panel scoping — token issued for `admin` panel rejected on `staff` panel
- 401 interceptor clears token and redirects to login
- Impersonation with dual audit logging and 15-min expiry

#### M03: Role-Based Access Control (RBAC)
| Model | Panel | Features |
|-------|-------|----------|
| `RBACRole` | Admin | Role CRUD, permission assignment (module × subModule × action), union-of-roles permission model |
| `requirePermission` middleware | Admin, Staff | (module, subModule, action) triple check; Super Admin bypasses all |

**Permission granularity:**
- Module (e.g., `patients`, `billing`, `pharmacy`)
- SubModule (e.g., `list`, `create`, `reports`)
- Action (`read`, `write`, `update`, `delete`)

#### M04: Patient Management
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Patient` | Admin, Staff, Customer | MRN (Medical Record Number) generation, demographics, blood group, marital status, contact info (phone, email), address (street, city, state), emergency contact, PII encryption, fuzzy search (name/MRN/phone) |

#### M05: Appointment & Visit Management
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Appointment` | Admin, Staff, Customer | Multi-step booking (Hospital→Department→Date/Time→Confirm), queue management, check-in/check-out, status workflow (scheduled→confirmed→in-progress→completed→cancelled), type classification (consultation/follow-up/emergency/procedure) |
| `Visit` | Admin, Staff | Chief complaint, HDM (history of present illness), diagnosis, vitals (BP, pulse, temp, SpO2, respiratory rate, weight, height, BMI), doctor assignment, visit type/department tracking |

#### M06: Clinical Documentation
| Model | Panel(s) | Features |
|-------|----------|----------|
| `ClinicalNote` | Admin | SOAP notes, vitals, examination findings, prescriptions, doctor signature, note signing workflow |
| `Prescription` | Admin | Drug prescription creation, dispensing tracking, cancellation |
| `Observation` | Staff | Form-based observations with out-of-range flagging, critical value alerts, comparison between visits |
| `MedicalHistory` | Staff, Customer | Antecedents (medical, surgical, rheumatological) with alert flags, treatment history (classical, allergies, intolerances), audit log of changes |

#### M07: Pharmacy & Drug Management
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Drug` | Admin, Staff | Drug CRUD (generic name, brand name, category, strength, form), stock management, low-stock alerts, dispensing against prescriptions, dispensing history |

#### M08: Laboratory Information System (LIS)
| Model | Panel(s) | Features |
|-------|----------|----------|
| `LabTest` | Admin | Test ordering, pending tests queue, status workflow (ordered→collected→processing→completed→reviewed), result recording, reference ranges |

#### M09: Radiology Information System (RIS)
| Model | Panel(s) | Features |
|-------|----------|----------|
| `RadiologyOrder` | Admin | Imaging order creation (X-ray, CT, MRI, Ultrasound), status tracking, findings recording |

#### M10: Inpatient Admissions (ADT — Admit/Discharge/Transfer)
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Admission` | Admin | Patient admission, bed assignment, transfer between beds/rooms/wards, discharge with summary |
| `Room` | Admin, Staff | Block→Department→Room→Bed hierarchy, bed status (available/occupied/reserved/maintenance), occupancy meter, list/grid view with color coding, real-time bed occupancy dashboard |

#### M11: Billing & Invoicing
| Model | Panel(s) | Features |
|-------|----------|----------|
| `BillingInvoice` | Admin, Staff, Customer | Invoice creation, line items, payment recording (cash/card/cheque/third-party), outstanding tracking, receipt generation, hourly billing cron |

#### M12: Consultation Payment Tracking
| Model | Panel(s) | Features |
|-------|----------|----------|
| `ConsultationPayment` | Admin, Staff | Per-visit payment recording, daily summary, payment mode tracking (cash/cheque/card/third-party), live total |

#### M13: Birth & Operation Reports
| Model | Panel(s) | Features |
|-------|----------|----------|
| `BirthReport` | Admin, Staff | Birth record (patient, doctor, description, gender, date/time), certificate printing |
| `OperationReport` | Admin, Staff | Surgical report (patient, doctor, procedure, status: scheduled/in-progress/completed), operation notes |

#### M14: Vaccination Management
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Vaccination` (vaccines + records) | Admin | Vaccine catalog, vaccination record per patient, patient immunization history |

#### M15: Dynamic Forms Engine
| Model | Panel(s) | Features |
|-------|----------|----------|
| `DynamicFormTemplate` | Super Admin, Admin, Staff | Form builder with field palette (Text, Number, Dropdown, Checkbox, Radio, Date, Formula, Divider, File Upload), age/gender range sets (Male/Female/All × MinAge/MaxAge × NormalMin/NormalMax/CriticalMin/CriticalMax), sandboxed formula expressions (`field_3 / field_5 * 100`), conditional notes (Above/Below/In Range), print preview with template selector |

#### M16: Report Templates & PDF Engine
| Model | Panel(s) | Features |
|-------|----------|----------|
| `ReportTemplate` | Super Admin | 14 preset templates (Letterhead, Prescription, Lab Report, Receipt, Appointment Letter, etc.), Monaco HTML/CSS editor, placeholder system (`{{hospitalName}}`, `{{patientName}}`, etc.), live preview, default template per type |
| `PdfService` | All | Template variable replacement, observation table builder, critical-value highlighting (red bold), notes section, browser print-ready HTML output |
| `PdfQueueService` | All | 3-concurrent-job queue, EventEmitter-based job tracking |

#### M17: Inventory & Procurement
| Model | Panel(s) | Features |
|-------|----------|----------|
| `InventoryItem` | Admin, Staff | Item CRUD, stock tracking, reorder levels, low-stock alerts, item categories, SKU codes, expiry date tracking |
| `Supplier` | Admin | Supplier CRUD, contact info |
| `PurchaseOrder` | Admin | PO creation (draft→submitted→approved→received), supplier assignment, line items, order numbering |
| `WardRequisition` | Admin | Multi-item ward supply requisition, approval workflow, dispatch tracking |

#### M18: Hospital Operations
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Facility` | Admin, Customer | Hospital facilities catalog (categories, search, network hospitals, location, hours) |
| `HospitalExpense` | Admin | Expense recording (type, amount, description, date, vendor), approval workflow, summary reports |

#### M19: Human Resources Management (HRMS)
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Employee` | Admin | Employee CRUD, position, department, salary, qualification, termination workflow |
| `Attendance` | Admin, Staff | Daily attendance marking (Present/Absent/Half-Day/On-Leave), check-in/check-out times, calendar grid view with color coding, date range filters |
| `Leave` | Admin, Staff | Leave application (Sick/Casual/Earned), balance cards with progress bars, approval/rejection by hierarchy, self-approval prevention |
| `Payroll` | Admin, Staff | Payslip generation, processing by month/year, mark-as-paid workflow |
| `Reimbursement` | Admin, Staff | Reimbursement claims (category: Travel/Medical/Equipment/Other), status workflow (pending→approved→rejected→paid) |

#### M20: HR Compliance & Governance
| Model | Panel(s) | Features |
|-------|----------|----------|
| `HrComplaint` | Admin | Complaint filing (harassment/discrimination/grievance/other), anonymous option, 5-state workflow (submitted→under_review→investigating→resolved→closed), complainant & assignee tracking |
| `HrPolicy` | Admin | Policy creation with versioning, employee acknowledgment tracking (who acknowledged which version when) |

#### M21: Data Sharing Policies
| Model | Panel(s) | Features |
|-------|----------|----------|
| `DataSharingPolicy` | Admin | Branch×Branch permission matrix, module-level toggles (Read/Write/Update/Delete on 8 modules: patients, appointments, billing, lab, pharmacy, radiology, inventory, hr), bidirectional sharing option |

#### M22: Medical Dictionaries
| Model | Panel(s) | Features |
|-------|----------|----------|
| `DictionaryEntry` | Super Admin, Admin, Staff | ICD-10 diagnosis codes with text search, CCAM procedure coding, examination type catalogs, consultation reasons, medicines directory |

#### M23: Analytics & Reporting
| Panel | Features |
|-------|----------|
| Admin | Revenue trend charts (7d/30d/90d), appointment trend charts, doctor performance leaderboard, referral source donut chart, KPI cards (total patients, today's appointments, pending lab tests, revenue today, bed occupancy, low stock), date range toggles |
| Super Admin | MRR tracking, org status distribution, 6-month revenue bar chart, patient/staff counts |

#### M24: Notifications
| Model | Panel(s) | Features |
|-------|----------|----------|
| `Notification` | Admin | Unread count, notification list, mark-as-read, mark-all-read |

#### M25: Staff Self-Service
| Panel | Features |
|-------|----------|
| Staff | Dashboard with check-in/check-out buttons, pending leaves/reimbursements counters, quick action grid, profile view, attendance calendar, leave balance cards, reimbursement submission, approval queue (hierarchy-based) |

#### M26: Customer (Patient) Portal
| Panel | Features |
|-------|----------|
| Customer | OTP-based login, profile management (view/edit), family member linking, multi-step appointment booking with progress indicator, bill viewing, prescription history, medical history timeline with alert flags, referral code generation with WhatsApp sharing, facilities browser with category tabs and search |

#### M27: Data Sharing & Inter-Branch Interoperability
| Feature | Description |
|---------|-------------|
| Branch×Branch Matrix | Visual grid for configuring which branches share which modules |
| 8 Shareable Modules | Patients, Appointments, Billing, Lab, Pharmacy, Radiology, Inventory, HR |
| Permission Toggles | Read, Write, Update, Delete per module per branch pair |
| Bidirectional Sharing | Optional symmetric data sharing between branch pairs |

#### M28: Impersonation System
| Feature | Description |
|---------|-------------|
| Super Admin → Org Owner | Login as any organization owner for support |
| Short-lived Token | 15-minute expiry on impersonation JWT |
| Dual Audit Logging | Both impersonator and impersonated actions logged |
| Chain Prevention | Impersonated user cannot impersonate another user |
| Exit Mechanism | API endpoint to exit impersonation and return to SA panel |

---

## 3. SUPER ADMIN PANEL DOCUMENTATION

### 3.1 Panel Purpose

The Super Admin Panel is the **platform owner's control center** — it manages all tenant organizations, global templates/forms, and platform health. It is NOT a hospital management interface; it is a SaaS operations panel.

### 3.2 Architecture

```
Super Admin Panel (Vite :5173)
  └── Express Backend (:3001)
        ├── Auth: Firebase Remote Config credentials
        ├── MongoDB: No tenant scope (global queries)
        └── Features: Organization CRUD, Templates, Forms, Impersonation
```

### 3.3 Feature Walkthrough

#### 3.3.1 Authentication
- **Login Page** (`/login`): ID + Password authentication via Firebase Remote Config
- **Portal Selector** (`/portals`): Landing page with links to Admin, Staff, and Customer panels
- **JWT Token:** Issued with `isSuperAdmin: true`, `userType: 'super_admin'`, no `organizationId`
- **Rate Limiting:** 20 requests per 15 minutes on login endpoint

#### 3.3.2 Dashboard (`/dashboard`)
- **KPI Cards:** Total Organizations, Active Organizations, MRR (Monthly Recurring Revenue), Total Patients, Total Staff
- **Revenue Trend Chart:** 6-month bar chart with formatted value labels
- **Organization Status Breakdown:** Distribution by status (lead, onboarded, paused, archived)
- **Quick Actions:** Create Organization, View Templates, Manage Forms

#### 3.3.3 Organization Management (`/organisations`)
- **Organization List:** Searchable, sortable, paginated table
- **Status Badges:** Lead (Purple), On-Boarded (Green), Paused (Amber), Archived (Gray)
- **Impersonate Owner:** Each row has "Login as Owner" button → generates 15-min impersonation JWT → redirects to Admin panel
- **Archive/Restore:** Soft-delete toggle per organization
- **Create Organization** (`/organisations/new`):
  - Form fields: Name, Code, Owner Email, Phone
  - Subscription configuration: Mode (Monthly/Yearly/Lifetime/Per-User), Rate, Billing Start Date
  - Feature toggle assignment: 20+ checkboxes for module enable/disable
  - Auto salt generation: `crypto.randomBytes(32)` per org, encrypted with `MASTER_ENCRYPTION_KEY` (AES-256-GCM)
  - Status workflow: Lead → On-Boarded (billing starts) → Paused (suspended) → Archived
  - Logo/Favicon upload: File upload with org-specific directory structure
- **Edit Organization** (`/organisations/:id/edit`): Modify all settings post-creation
- **Feature Control** (`/organisations/:id/features`): Toggle individual modules per organization

#### 3.3.4 Dynamic Forms Management (`/forms`)
- **Global Form List:** View all forms across all organizations with type, category, field count
- **Form Designer** (`/forms/new`, `/forms/:id/edit`):
  - Field palette: Text, Number, Dropdown, Checkbox, Radio, Date, Formula, Divider, File Upload
  - Field properties: Label, Data Type, Required toggle, Unit (with superscript/subscript), Min/Max values
  - Age/Gender range sets: Male/Female/All × MinAge/MaxAge × NormalMin/NormalMax/CriticalMin/CriticalMax (4 criticality levels)
  - Formula expressions: Sandboxed math evaluator (e.g., `field_3 / field_5 * 100`)
  - Conditional notes: Above range / Below range / In range / Always visible per field
  - Form preview: Real-time rendering preview
- **Form Filler** (`/forms/:id/fill`): Test-fill forms as SA for preview/testing

#### 3.3.5 Report Templates (`/templates`)
- **Template List:** 14 preset templates:
  1. Letterhead
  2. Prescription
  3. Lab Report
  4. Receipt
  5. Appointment Letter
  6. Discharge Summary
  7. Birth Certificate
  8. Operation Report
  9. Invoice
  10. Patient ID Card
  11. Referral Letter
  12. Medical Certificate
  13. Insurance Claim Form
  14. Payslip
- **Template Builder** (`/templates/new`, `/templates/:id/edit`):
  - Monaco editor for HTML + CSS
  - Placeholder system: `{{hospitalName}}`, `{{hospitalAddress}}`, `{{patientName}}`, `{{patientAge}}`, `{{patientGender}}`, `{{doctorName}}`, `{{reportTitle}}`, `{{date}}`, `{{content}}`, `{{notes}}`, `{{fieldRows}}`
  - Live preview with sample data
- **Template CRUD:** Create, Edit, Delete (hard delete), Set as Default per type

#### 3.3.6 System Monitoring
- **System Health** (`/health`): API health check for all 4 panels with response times, status indicators (ok/error)
- **Interactions Log** (`/interactions`): View impersonation history and audit trail
- **API Health Endpoint:** `GET /health` returns `{ status: "ok", panel: "super-admin", timestamp, uptime }`

### 3.4 Super Admin API Endpoints (Port 3001)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/login` | SA login (rate-limited) |
| GET | `/api/organizations` | List all organizations |
| POST | `/api/organizations` | Create organization |
| GET | `/api/organizations/:id` | Get organization details |
| PUT | `/api/organizations/:id` | Update organization |
| PATCH | `/api/organizations/:id/archive` | Archive organization |
| PATCH | `/api/organizations/:id/restore` | Restore organization |
| PUT | `/api/organizations/:id/features` | Update feature toggles |
| POST | `/api/auth/impersonate/:userId` | Impersonate user |
| POST | `/api/auth/impersonate/exit` | Exit impersonation |
| POST | `/api/upload/organization-image` | Upload logo/favicon |
| GET | `/api/dynamic-forms` | List global forms |
| POST | `/api/dynamic-forms` | Create form |
| GET | `/api/dynamic-forms/:id` | Get form |
| PUT | `/api/dynamic-forms/:id` | Update form |
| DELETE | `/api/dynamic-forms/:id` | Delete form |
| POST | `/api/dynamic-forms/submissions` | Submit form response |
| GET | `/api/templates` | List templates |
| POST | `/api/templates` | Create template |
| PUT | `/api/templates/:id` | Update template |
| DELETE | `/api/templates/:id` | Delete template |
| GET | `/api/interactions` | List audit interactions |

---

## 4. REPORT TEMPLATES, LABELS & PRINTOUTS

### 4.1 Template Inventory (14 Presets)

| # | Template Name | Type | Placeholders | Use Case |
|---|--------------|------|-------------|----------|
| 1 | Letterhead | document | hospitalName, hospitalAddress, hospitalPhone | Official correspondence |
| 2 | Prescription | clinical | patientName, patientAge, doctorName, date, content | Printed prescriptions |
| 3 | Lab Report | clinical | patientName, patientAge, patientGender, doctorName, reportTitle, date, content, notes | Lab test results |
| 4 | Receipt | financial | hospitalName, patientName, date, content | Payment receipts |
| 5 | Appointment Letter | administrative | hospitalName, patientName, doctorName, date, content | Appointment confirmation |
| 6 | Discharge Summary | clinical | hospitalName, patientName, doctorName, date, content | IP discharge |
| 7 | Birth Certificate | legal | hospitalName, patientName, doctorName, date, content | Birth registration |
| 8 | Operation Report | clinical | hospitalName, patientName, doctorName, date, content | Surgical documentation |
| 9 | Invoice | financial | hospitalName, patientName, date, content | Billing |
| 10 | Patient ID Card | identification | hospitalName, patientName, content | Patient identification |
| 11 | Referral Letter | clinical | hospitalName, patientName, doctorName, date, content | Inter-hospital referral |
| 12 | Medical Certificate | legal | hospitalName, patientName, doctorName, date, content | Fitness/certification |
| 13 | Insurance Claim Form | financial | hospitalName, patientName, date, content | Insurance processing |
| 14 | Payslip | financial | hospitalName, date, content | Employee salary |

### 4.2 PDF Generation Capabilities

- **Template Engine:** Variable replacement with defaults (`patientName: '—'`)
- **Observation Table Builder:** Converts form values to HTML tables with out-of-range highlighting
- **Notes Builder:** Aggregates out-of-range alerts into a notes section
- **Output Format:** Print-ready HTML (Puppeteer-based PDF in production upgrade)
- **Queue System:** 3 concurrent jobs, EventEmitter-based status tracking
- **Custom Template Selection:** Per-print template picker with "include previous reports" toggle

### 4.3 Labels & Printouts (from code scan)

| Type | Description |
|------|-------------|
| **Patient ID Card** | Name, MRN, blood group, emergency contact |
| **MRN Labels** | Medical Record Number barcode-ready |
| **Drug Labels** | Generic name, brand name, strength, expiry, batch |
| **Specimen Labels** | Patient ID, test type, collection date/time |
| **Bed Labels** | Room number, bed number, status color code |
| **Invoice Printouts** | Itemized bill with GST breakdown |
| **Birth Certificate Printout** | Patient, doctor, gender, date/time of birth |

---

## 5. COMPLIANCE-RELEVANT ARCHITECTURE

### 5.1 Data Protection Architecture

#### Encryption at Rest
| Layer | Technology | Scope |
|-------|-----------|-------|
| **Organization-level salt** | `crypto.randomBytes(32)` per org, encrypted with MASTER_ENCRYPTION_KEY (AES-256-GCM) | Per-tenant data isolation |
| **Field-level encryption** | AES-256-GCM for PII fields (planned — see SEC-02 gap) | Patient PII, employee data |
| **Searchable hashing** | SHA-256 + org-specific salt for search fields (planned) | Patient name, phone, email |

#### Encryption in Transit
| Layer | Technology |
|-------|-----------|
| **HTTPS** | Production deployment with TLS 1.2+ |
| **JWT** | HMAC-SHA256 signed tokens with panel-scoped audience |

### 5.2 Access Control Matrix

| Level | Mechanism | Granularity |
|-------|----------|-------------|
| **Authentication** | JWT (8h access + 7d refresh) | Panel-scoped (`aud` claim) |
| **Tenant Isolation** | Mongoose plugin auto-scopes by `organizationId` | Every database query |
| **RBAC** | `requirePermission(module, subModule, action)` middleware | Per-endpoint |
| **Archive/Soft-Delete** | Non-SA DELETE → PATCH `isArchived: true` | Every collection |
| **Rate Limiting** | `express-rate-limit` — auth 20/15min, API 100/min, PDF 10/min | Per-endpoint |

### 5.3 Audit Trail

| Mechanism | Data Captured | Storage |
|-----------|--------------|---------|
| **AuditLog Model** | userId, organizationId, action, entityType, entityId, changes (JSON diff), ipAddress, userAgent, timestamp | `audit_logs` collection |
| **Impersonation Logging** | Impersonator + impersonated user, dual entries | `audit_logs` collection |
| **Medical History Audit** | Who changed what (antecedents/treatments), when, what was changed | Embedded in `medical_histories` |
| **HR Policy Acknowledgment** | userId, policy version, acknowledgedAt timestamp | Embedded in `hr_policies` |
| **Mongoose Timestamps** | `createdAt`, `updatedAt` on every document | Every collection |
| **Archive Tracking** | `archivedBy`, `archivedAt` on soft-deleted records | Every collection |
| **Morgan HTTP Logging** | Every HTTP request with method, URL, status, response time | Console / log aggregator |
| **HR Complaint Tracking** | Full status workflow with timestamps per state change | `hr_complaints` collection |

---

## 6. DATA PROTECTION & PRIVACY

### 6.1 PII Inventory

| Data Category | Fields | Encryption Status |
|--------------|--------|-------------------|
| **Patient Demographics** | firstName, lastName, dateOfBirth, gender, bloodGroup, maritalStatus | ⚠️ Plaintext (SEC-02 gap) |
| **Patient Contact** | phone, email | ⚠️ Plaintext (SEC-02 gap) |
| **Patient Address** | street, city, state | ⚠️ Plaintext (SEC-02 gap) |
| **Emergency Contact** | name, relationship, phone | ⚠️ Plaintext (SEC-02 gap) |
| **Employee Data** | firstName, lastName, email, phone, salary, qualification | ⚠️ Plaintext |
| **Clinical Data** | diagnosis, prescriptions, lab results, radiology findings | ⚠️ Plaintext |
| **Organization Secrets** | salt | ✅ AES-256-GCM encrypted with MASTER_KEY |

### 6.2 Data Retention

| Policy | Implementation |
|--------|---------------|
| **Soft Delete** | All non-SA deletes set `isArchived: true` instead of removing data |
| **Hard Delete** | Only Super Admin can permanently delete records |
| **Mongoose Plugin** | Auto-excludes archived records from all queries (`.setOptions({ includeArchived: true })` to override) |

### 6.3 DPDP Act 2023 — Relevant Features

| DPDP Requirement | MHS2 Implementation |
|-----------------|-------------------|
| **Consent Management** | *Not yet implemented* — would need consent collection at patient registration and before data sharing |
| **Purpose Limitation** | Data Sharing Policies module restricts which branches access which modules |
| **Data Minimization** | RBAC limits field visibility by role; Staff panel shows only necessary patient data |
| **Right to Access** | Customer panel provides patients access to their own records (profile, bills, appointments, medical history) |
| **Right to Erasure** | Archive mechanism supports data deletion requests (soft-delete) with SA hard-delete for permanent removal |
| **Breach Notification** | *Not yet implemented* — would need automated incident detection and 72-hour notification workflow |
| **Data Protection Officer** | *Not yet implemented* — organizational role assignment needed |
| **Grievance Redressal** | HR Complaints module supports grievance filing and tracking; could be extended for data-related complaints |

---

## 7. AUDIT TRAIL & SYSTEM LOGGING

### 7.1 Current Audit Coverage

| Event | Logged? | Details |
|-------|---------|---------|
| User login | ✅ | Morgan HTTP logs + Auth controller |
| User logout | ✅ | Token invalidation |
| Patient record create/update | ✅ | Mongoose timestamps + AuditLog |
| Clinical note create/sign | ✅ | AuditLog |
| Prescription create/dispense | ✅ | AuditLog |
| Lab test order/status/result | ✅ | AuditLog |
| Admission/transfer/discharge | ✅ | AuditLog |
| Billing invoice/payment | ✅ | AuditLog |
| Inventory adjustment | ✅ | AuditLog |
| HR action (attendance, leave, payroll) | ✅ | AuditLog |
| Data sharing policy change | ✅ | AuditLog |
| Impersonation start/end | ✅ | Dual AuditLog entries |
| Form template modification | ✅ | AuditLog |
| Report template modification | ✅ | AuditLog |
| Organization settings change | ✅ | AuditLog |
| RBAC role/permission change | ✅ | AuditLog |
| Medical history modification | ✅ | Embedded audit log in model |
| HR policy acknowledgment | ✅ | Embedded acknowledgment tracking |
| HR complaint status change | ✅ | Full workflow state tracking |

### 7.2 CERT-In / IT Act Section 70B — Relevant Capabilities

| CERT-In Requirement | MHS2 Status |
|-------------------|-------------|
| **Security Incident Logging** | ✅ Morgan HTTP logs + AuditLog model capture all mutations |
| **Log Retention (180 days)** | ⚠️ Dependent on MongoDB retention policy / log aggregation |
| **Mandatory Breach Reporting (6 hours)** | ❌ Not implemented — would need automated detection + notification |
| **Critical Information Infrastructure** | ⚠️ Architecture supports isolation; certification would require external audit |
| **System Monitoring** | ✅ Health page monitors all 4 panel API statuses in real-time |

---

## 8. ACCESS CONTROL & AUTHENTICATION

### 8.1 Authentication Flow

```
1. User submits credentials (email+password or mobile OTP)
2. Server validates → Issues JWT access token (8h) + refresh token (7d)
3. Frontend stores token in localStorage (⚠️ SEC-01: XSS-vulnerable storage)
4. Axios interceptor attaches `Authorization: Bearer <token>` to every request
5. Auth middleware validates JWT signature, expiry, and panel audience (`aud`)
6. If `aud` doesn't match panel → 403 Forbidden (cross-panel rejected)
7. Tenant middleware strips requests without `organizationId` (non-SA)
8. Archive middleware transforms non-SA DELETE to PATCH `isArchived: true`
9. Optional RBAC middleware checks `requirePermission(module, subModule, action)`
```

### 8.2 Impersonation Flow

```
1. Super Admin clicks "Login as Owner" on organization row
2. Server generates 15-min JWT with `impersonatedBy: <SA_userId>`
3. SA is redirected to Admin panel with impersonation token
4. All actions are dual-audit-logged (both SA and org owner identity recorded)
5. SA can exit impersonation via `/api/auth/impersonate/exit`
6. Impersonation cannot be chained (impersonated user cannot impersonate)
```

---

## 9. REGULATORY MAPPING MATRIX

### 9.1 Indian Healthcare Regulations — Coverage Map

| Regulation | Key Requirement | MHS2 Feature | Status |
|-----------|----------------|-------------|--------|
| **Drugs & Cosmetics Act — Schedule M** | GMP for pharmaceutical manufacturing | Pharmacy module: drug inventory, dispensing, stock management, expiry tracking | ⚠️ Partial — manufacturing/batch testing not in scope |
| **Clinical Establishments Act 2010** | Minimum standards for hospitals | Patient registration (MRN), clinical documentation, lab/radiology, admission/discharge, birth/death reporting | ✅ Covered |
| **DPDP Act 2023** | Personal data protection | RBAC, data sharing policies, encryption, archive/soft-delete, patient access portal | ⚠️ Partial — consent management, breach notification, DPO role needed |
| **IT Act Section 43A** | Compensation for failure to protect data | Data encryption (partial), access control, audit logging | ⚠️ Partial — encryption coverage needs expansion |
| **IT Act Section 70B / CERT-In** | Cyber incident reporting (6 hours) | HTTP logging, audit trail, system health monitoring | ❌ Missing — automated breach detection + 6-hour reporting workflow |
| **IT (Reasonable Security Practices) Rules 2011** | ISO 27001 or equivalent | JWT auth, rate limiting, RBAC, tenant isolation, soft-delete | ⚠️ Partial — ISO 27001 certification not pursued |
| **NABH Accreditation** | Quality standards for hospitals | Clinical documentation, patient safety (vitals, alerts), staff credentialing, infection control | ⚠️ Partial — quality indicators not yet implemented |
| **NABL Accreditation** | Lab quality standards | Lab test workflow, result recording, reference ranges | ⚠️ Partial — QC/calibration not implemented |
| **MCI Code of Ethics** | Prescription standards | Prescription module with doctor signature | ✅ Covered |
| **PNDT Act** | Pre-natal diagnostic test regulation | Radiology module with imaging type tracking | ⚠️ Partial — PNDT-specific reporting not implemented |
| **Medical Termination of Pregnancy Act** | MTP reporting | Operation reports module | ⚠️ Partial — MTP-specific forms not implemented |
| **Registration of Births & Deaths Act** | Birth/death certificates | Birth reports with certificate printing | ✅ Covered |

### 9.2 Data Localization

| Requirement | MHS2 Status |
|-------------|-------------|
| **Health data stored in India** | ⚠️ Dependent on deployment — MongoDB hosting location |
| **Cross-border data transfer** | ⚠️ Data sharing policies control inter-branch (domestic); international transfer not addressed |
| **Data mirroring** | Not implemented |

---

## 10. GAP ANALYSIS & RECOMMENDATIONS

### 10.1 Critical Gaps (Pre-Go-Live)

| # | Gap | Impact | Priority |
|---|-----|--------|----------|
| DPDP-01 | **Consent Management Module** — No mechanism to collect, store, or revoke patient consent for data processing | DPDP Act non-compliance; patient cannot exercise data rights | 🔴 P0 |
| DPDP-02 | **Data Breach Notification** — No automated detection or 72-hour notification workflow | DPDP Act + CERT-In non-compliance | 🔴 P0 |
| SEC-02 | **PII Encryption** — Patient name, phone, email, address, clinical data stored in plaintext | IT Act Section 43A violation; GDPR/HIPAA liability | 🔴 P0 |
| SEC-01 | **JWT in localStorage** — XSS-vulnerable token storage | OWASP A07 violation; session hijacking risk | 🟠 P1 |
| CERT-01 | **6-Hour Incident Reporting** — No CERT-In breach reporting workflow | IT Act Section 70B non-compliance | 🟠 P1 |
| SEC-04 | **Missing RBAC on Routes** — Not all endpoints have `requirePermission()` applied | Unauthorized access risk | 🟠 P1 |
| SEC-03 | **Missing Input Validation** — No Zod validation on auth and other user-input routes | NoSQL injection, XSS risk | 🟠 P1 |

### 10.2 Moderate Gaps (Post-Go-Live)

| # | Gap | Impact | Priority |
|---|-----|--------|----------|
| SCHM-01 | **Schedule M GMP Audit Trail** — Pharmacy manufacturing batch records not implemented | Schedule M non-compliance for hospital-manufactured drugs | 🟡 P2 |
| NABH-01 | **Quality Indicators** — No clinical quality indicator dashboards | NABH accreditation gap | 🟡 P2 |
| NABL-01 | **Lab QC/Calibration** — No quality control tracking for lab equipment | NABL accreditation gap | 🟡 P2 |
| PNDT-01 | **PNDT-Specific Reporting** — No Form F tracking for ultrasound | PNDT Act compliance gap | 🟡 P2 |
| MTP-01 | **MTP-Specific Forms** — No MTP Act reporting templates | MTP Act compliance gap | 🟡 P2 |
| DPDP-03 | **Data Portability** — No mechanism to export patient data in machine-readable format | DPDP Act right to data portability | 🟡 P2 |
| ISO-01 | **ISO 27001 Certification** — No formal ISMS documentation | IT Rules 2011 reasonable security practices | 🟡 P2 |

### 10.3 Strengths

| Area | What's Working |
|------|---------------|
| **Tenant Isolation** | `organizationId` scoping on every query via Mongoose plugin — no cross-tenant data leaks possible |
| **RBAC Granularity** | Module × SubModule × Action triples with union-of-roles; Super Admin bypass for platform operations |
| **Audit Trail** | Comprehensive: every mutation logged, impersonation dual-logged, medical history changes tracked |
| **Soft-Delete** | Non-destructive by default; only SA can hard-delete; archive metadata preserved |
| **JWT Scoping** | Panel-specific audience prevents token reuse across panels |
| **White-Label** | Per-organization branding, templates, and feature toggles without code changes |
| **Dynamic Forms** | Configurable clinical forms with mathematical formulas, age/gender range validation, critical alerts |
| **Data Sharing Control** | Fine-grained Branch×Branch module permission matrix prevents unauthorized data access |
| **Impersonation** | Secure support mechanism with time-limited tokens, dual audit, and chain prevention |

---

## APPENDIX A: Existing Documentation Index

| Document | Path | Description |
|----------|------|-------------|
| PRD | `docs/PRD.md` | Product requirements, market research, user stories, compliance audit |
| Design System | `docs/DESIGN.md` | Visual blueprint, design tokens, component library |
| Schema | `docs/SCHEMA.md` | Database schema, encryption classification, indexing strategy |
| Implementation Plan | `docs/IMPLEMENTATION_PLAN.md` | Module decomposition, sprint planning, dependency graph |
| Features List | `docs/FEATURES_LIST.md` | Complete feature audit with sub-features and status |
| Security Audit | `docs/SECURITY_AUDIT_AND_ARCHITECTURE_REFACTOR.md` | 18 security vulnerabilities, SOLID/MVVM/ATOMIC analysis |
| QA Report | `test-output/QA_REPORT.md` | 93-test Playwright suite results, bug catalog |
| Risk Analysis | `docs/RISK_ANALYSIS.md` | Project risks and mitigations |
| Architecture Decision Records | `.context/decisions.md` | Key technical decisions |

## APPENDIX B: Model Inventory (42 Mongoose Models)

```
organization.model.ts          — Tenant organization
user.model.ts                  — All user types
branch.model.ts                — Organization branches
rbac-role.model.ts             — Role definitions with permissions
patient.model.ts               — Patient demographics + PII
doctor.model.ts                — Doctor profiles
appointment.model.ts           — Patient appointments
clinical-note.model.ts         — Clinical documentation
prescription.model.ts          — Drug prescriptions
drug.model.ts                  — Pharmacy inventory
lab-test.model.ts              — Laboratory tests
radiology-order.model.ts       — Imaging orders
admission.model.ts             — Inpatient admissions
room.model.ts                  — Rooms + beds
billing-invoice.model.ts       — Patient billing
inventory-item.model.ts        — Inventory items
supplier.model.ts              — Suppliers
purchase-order.model.ts        — Procurement orders
employee.model.ts              — HR employee records
attendance.model.ts            — Employee attendance
leave.model.ts                 — Leave applications
payroll.model.ts               — Payroll/payslips
notification.model.ts          — System notifications
birth-report.model.ts          — Birth certificates
operation-report.model.ts      — Surgical reports
consultation-payment.model.ts  — Per-visit payments
facility.model.ts              — Hospital facilities
hospital-expense.model.ts      — Operational expenses
ward-requisition.model.ts      — Ward supply requests
vaccination.model.ts           — Immunization records
visit.model.ts                 — Patient visits (vitals, diagnosis)
observation.model.ts           — Clinical observations
dictionary.model.ts            — ICD-10, CCAM codes
medical-history.model.ts       — Patient antecedents + treatments
data-sharing-policy.model.ts   — Inter-branch data sharing
hr-complaint.model.ts          — HR grievances
hr-policy.model.ts             — HR policies with versioning
organization.model.ts          — Tenant org (duplicate ref)
reimbursement.model.ts         — Staff reimbursements
report-template.model.ts       — PDF/report templates
dynamic-form-template.model.ts — Dynamic clinical forms
audit-log.model.ts             — System audit trail
otp.model.ts                   — OTP for customer login
```

## APPENDIX C: Middleware Pipeline

```
Request
  → Helmet (security headers)
  → CORS
  → JSON Parser
  → Morgan (HTTP logging)
  → Rate Limiter (per-route)
  → Auth Middleware (JWT validation + panel audience check)
  → Tenant Middleware (organizationId enforcement)
  → Archive Middleware (DELETE → PATCH isArchived)
  → RBAC Middleware (requirePermission check)
  → Theme Middleware (org branding injection)
  → Route Handler
  → Global Error Handler
```

---

> **Disclaimer:** This document is prepared for internal self-assessment purposes only and does not constitute formal legal advice. It is strongly recommended to engage a qualified Indian legal/regulatory consultant to validate these findings before any regulatory submission. Compliance gaps identified are based on automated code analysis and document review, not external audit.

> **Next Steps:** Use this document as the basis for the regulatory compliance deep-dive prompt. Paste the complete content (or relevant sections) into Claude with the compliance audit prompt to get module-specific regulatory analysis.
