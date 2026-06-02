# Product Requirements Document (PRD) — MHS: Medical Hospital System

> **Version:** 1.1.0
> **Status:** Enhanced — Deep Research Complete
> **Author:** Product Manager
> **Date:** 2026-05-29
> **Workflow Stage:** PM ✅ → **Designer** → Architect → Systems Analyst → DBA → Engineer → QA → Tech Lead

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Market Research & Competitive Analysis](#2-market-research--competitive-analysis)
3. [Compliance Audit](#3-compliance-audit)
4. [User Personas](#4-user-personas)
5. [User Journeys](#5-user-journeys)
6. [Feature Matrix](#6-feature-matrix)
7. [User Stories & Acceptance Criteria](#7-user-stories--acceptance-criteria)
8. [Data Privacy & Security Requirements](#8-data-privacy--security-requirements)
9. [White-Label Requirements](#9-white-label-requirements)
10. [Non-Functional Requirements](#10-non-functional-requirements)
11. [Success Metrics (KPIs)](#11-success-metrics-kpis)
12. [Risks & Mitigations](#12-risks--mitigations)
13. [Handoff Instructions](#13-handoff-instructions)

---

## 1. Executive Summary

### 1.1 Product Vision

MHS (Medical Hospital System) is a **white-label, multi-tenant Hospital ERP platform** built on the MERN stack (MongoDB, Express, React, Node.js with TypeScript). It enables a SaaS provider (Super Admin) to onboard multiple independent hospital organizations, each with their own branches, staff, patients, billing, clinical workflows, and reporting — all from a single shared infrastructure while maintaining strict data isolation.

### 1.2 Problem Statement

- **Existing hospital ERPs** (like the legacy DanpheEMR) are built as single-tenant, on-premise solutions. They cannot be hosted as SaaS or support multiple organizations.
- **Small to mid-size hospitals** cannot afford custom ERP development or expensive licensing fees (e.g., Epic, Cerner, Meditech).
- **Hospital chains** need unified management across branches with configurable data-sharing policies.
- **Regulatory compliance** (GDPR, HIPAA-like data privacy, local healthcare regulations) is increasingly complex.

### 1.3 Solution

MHS provides:

| Capability | Value |
|---|---|
| **White-label SaaS** | Each hospital gets its own branded portal with custom domain, logo, and templates |
| **Multi-tenancy** | Single database with organization-level data isolation via orgId + field encryption |
| **4 Role-Based Panels** | Super Admin (platform owner), Admin (hospital owner/admin), Staff (doctors/nurses/HR), Customer (patients) |
| **Dynamic Clinical Forms** | Configurable form builder with formulas, age/gender range sets, and conditional notes — no two hospitals have identical lab/clinical forms |
| **Subscription Billing** | Flexible billing modes (monthly, yearly, lifetime, per-patient-visit) |
| **RBAC & Hierarchy** | Granular role-based permissions with organizational hierarchy and approval chains |
| **Impersonation** | Super Admin can log into any account for support/debugging |
| **Archive-Only Delete** | Non-super-admin deletions are soft-deletes (archived); only Super Admin can permanently delete |

### 1.4 Legacy Baseline & Inspiration

| Source | What We Extract |
|---|---|
| **DanpheEMR (.NET/Angular)** | 50+ modules: Patient, Billing, Clinical, Lab, Radiology, Pharmacy, Inventory, ADT, Nursing, Emergency, OT, Accounting, Payroll, HR, Reporting, Vaccination, Maternity, CSSD, Fixed Assets, Helpdesk, Incentive, Marketing/Referral, SSF, Medicare, Queue, Claim, Verification, Dispensary, Social Service |
| **DoliMed (PHP/Dolibarr)** | **Medical Dictionaries**: Pathology/diagnosis with ICD-10 codes, CCAM procedure coding, examination type catalog (bio/radiology), consultation reasons, medicines directory, exam conclusions, referent doctors/banks. **Patient History**: Antecedents (medical, surgical general/orthopedic, rheumatological, other) with alert flags, treatment history (classical, allergies, intolerances, special), general notes. **Consultations**: Primary/secondary diagnosis, HDM (history of present illness), clinical exam, prescribed exams/treatments, CCAM billing codes, per-visit payment tracking (cash/cheque/card/third-party). **Exam Results**: Biological exams with disease activity scores (DAS28, BASDAI for rheumatology monitoring), conclusions, comments. **Statistics**: Consultation and geo-based medical stats dashboards. |
| **hospitalMS (Laravel)** | **Stay Management**: Block → Department → Room → Bed hierarchy with allocation, discharge, amount/discount tracking. **Reports**: Birth reports (patient, doctor, description, gender), operation reports (patient, doctor, description, status). **Appointments**: Doctor scheduling with in-time/out-time tracking. **Checkups**: Patient visit tracking per doctor. **HR Structure**: HOD assignments per department, employee profiles with salary/qualification/position. **Medicine Inventory**: Code/quantity/price tracking. **Billing**: Patient bills with payment modes and status. |
| **webERP-Medical (PHP)** | **Advanced Inventory**: Stock categories, stock status dashboards, locations, movement tracking. **Procurement**: Purchase orders, goods receipt notes (GRN), supplier management, cost of goods sold (COGS) posting. **Banking**: Bank account management, reconciliation, matching. **Sales**: Sales areas, types, customer types, payment terms. **Accounting**: GL accounts, account groups/sections, trial balance, P&L. **Audit**: Full audit trail on all transactions. |

---

## 2. Market Research & Competitive Analysis

### 2.1 Competitive Landscape

| Competitor | Type | Pricing | Gaps We Fill |
|---|---|---|---|
| **Epic Systems** | Enterprise EHR | $500K–$5M+ | Only for large hospitals; no white-label SaaS |
| **Cerner** | Enterprise EHR | $200K–$2M+ | Complex implementation; no multi-tenant SaaS |
| **Meditech** | Mid-Large EHR | $100K–$1M | On-premise focused; limited customization |
| **Practice Fusion** | Cloud EHR (US) | $149/mo/provider | US-only; limited to ambulatory; no hospital ERP |
| **Kareo** | Small Practice | $80–$300/mo | US-only; practice management only; no inpatient |
| **OpenMRS** | Open Source | Free | Requires technical team; no white-label; no billing |
| **Bahmni** | Open Source | Free | Good for low-resource settings; no SaaS multi-tenancy |
| **HospitalRun** | Open Source | Free | Limited features; no multi-tenancy; no active development |

### 2.2 Target Market

- **Primary:** Small to mid-sized hospitals (10–200 beds) in developing nations (India, Nepal, Bangladesh, Africa, Southeast Asia)
- **Secondary:** Hospital chains with 3–50 branches needing unified management
- **Tertiary:** Diagnostic labs, specialty clinics, polyclinics

### 2.3 Market Trends

1. **SaaS Adoption in Healthcare:** The global healthcare SaaS market is projected to reach $52B by 2028 (CAGR 18%). Small hospitals are rapidly moving from paper/Excel to cloud solutions.
2. **White-Label Demand:** Hospital chains want branded portals, not generic software. White-label capability is a key differentiator.
3. **Interoperability:** FHIR/HL7 standards are becoming mandatory. Our dynamic form system can map to FHIR resources.
4. **Telemedicine Integration:** Post-COVID, every hospital needs patient portals with appointment booking and remote consultation capabilities.
5. **Data Localization:** Countries like India require health data to be stored within national borders. Multi-tenancy with per-org encryption enables compliance.

### 2.4 Unique Selling Proposition (USP)

> **"The only white-label Hospital ERP SaaS that combines: (1) dynamic clinical/lab form builder with mathematical formulas and age/gender range validation, (2) comprehensive medical dictionaries with ICD-10/CCAM coding, (3) patient medical history with visual alert flags, (4) real-time bed occupancy management, and (5) multi-mode consultation payment tracking — all while the platform owner manages billing, templates, and compliance centrally."**

### 2.5 Key Differentiators (Inspired by Reference Projects)

| Differentiator | Source Inspiration | MHS Implementation |
|---|---|---|
| **Medical Coding Dictionaries** | DoliMed's ICD-10, CCAM, exam catalogs | Global + org-scoped dictionaries with multi-language support; auto-suggest during clinical workflows |
| **Patient History Alert Flags** | DoliMed's antecedent alerts (medical/surgical/allergy) | Visual alert icons on patient header; filterable by alert type; audit-logged changes |
| **Multi-Mode Consultation Payment** | DoliMed's per-consultation payment tracking (cash/cheque/card/third-party) | Integrated into consultation workflow; auto-reconciliation with billing module |
| **Disease Activity Scoring** | DoliMed's DAS28, BASDAI rheumatology scores | Dynamic form fields can compute disease scores; trend charts over time |
| **Block→Room→Bed Hierarchy** | hospitalMS's physical layout model | Interactive visual bed occupancy dashboard with real-time status; drag-and-drop transfer |
| **Stay Management with Billing** | hospitalMS's stay model (amount/discount/total) | Integrated with billing — room charges auto-posted to patient bill |
| **Birth & Operation Reports** | hospitalMS's report models | Structured templates linked to patient permanent record; printable with org letterhead |
| **Advanced Inventory with COGS** | webERP-Medical's procurement→GRN→COGS chain | End-to-end procurement with accounting integration; stock transfer between branches |

---

## 3. Compliance Audit

### 3.1 GDPR Compliance (EU Data Protection)

| Requirement | Implementation |
|---|---|
| **Data Minimization** | Only search-critical fields (patient ID, name) stored as plaintext; all other PII encrypted with SHA-256 + org-specific salt |
| **Right to Access** | Customer Panel provides self-service access to all personal data; export functionality |
| **Right to Erasure** | "Delete" = archive for users; Super Admin can permanently delete upon verified request |
| **Data Portability** | JSON/PDF export of all patient records |
| **Consent Management** | Family linking requires explicit consent; OTP verification for all patient actions |
| **Data Processing Agreement** | Built into organization onboarding; each hospital is the data controller; platform is the processor |
| **Breach Notification** | Audit logs capture all access; automated alerting for unusual access patterns |
| **Data Residency** | Organization-level configuration for data storage region (future: geo-sharding) |

### 3.2 HIPAA-Like Controls (Adapted for International Use)

| Control | Implementation |
|---|---|
| **Access Control** | Role-based (RBAC) with granular read/write/update/delete per module |
| **Audit Controls** | Every create/read/update/delete/impersonate action logged with userId, timestamp, IP |
| **Integrity Controls** | Data encrypted at rest (SHA-256 + salt) and in transit (HTTPS/TLS) |
| **Authentication** | JWT with short expiry (15 min) + refresh tokens (7 days); OTP for patients |
| **Transmission Security** | Helmet.js security headers; CORS restricted to panel origins; rate limiting |

### 3.3 WCAG 2.1 AA Accessibility

| Guideline | Implementation |
|---|---|
| **1.1 Text Alternatives** | All images/icons have alt text; charts have data table fallbacks |
| **1.3 Adaptable** | Semantic HTML; ARIA landmarks for all panel sections |
| **1.4 Distinguishable** | Dark theme with sufficient contrast (minimum 4.5:1 for text, 3:1 for large text) |
| **2.1 Keyboard Accessible** | All interactive elements reachable via Tab; visible focus indicators |
| **2.4 Navigable** | Skip-to-content links; breadcrumbs; consistent navigation |
| **3.3 Input Assistance** | Form validation errors announced via screen reader; suggestions for corrections |
| **4.1 Compatible** | Valid HTML; ARIA roles/states/properties on custom components |

### 3.4 India-Specific Compliance

| Regulation | Implementation |
|---|---|
| **DEPA (Data Empowerment and Protection Act)** | Consent-based data sharing; patient controls data access |
| **NHA (National Health Authority) – ABDM** | Patient health IDs (ABHA); health locker integration readiness |
| **Clinical Establishments Act** | Standardized registration formats; statutory reporting templates |

### 3.5 Medical Coding Standards & Interoperability

Standard | Purpose | Implementation |
|---|---|---|
**ICD-10 / ICD-11** | International Classification of Diseases — diagnosis coding | Built-in medical dictionary with ICD-10 codes; autocomplete during diagnosis entry; future upgrade path to ICD-11 |
**CCAM** | Classification Commune des Actes Médicaux — procedure coding (French standard, adaptable to country-specific codes) | Configurable procedure coding dictionary; each organization can use local procedure coding standards (CPT/HCPCS for US, CCAM for francophone, custom codes) |
**SNOMED CT** | Systematized Nomenclature of Medicine — Clinical Terms | Future integration for standardized clinical terminology across organizations |
**FHIR (HL7)** | Fast Healthcare Interoperability Resources — RESTful API standard | API endpoints exposing FHIR-compliant JSON resources (Patient, Observation, DiagnosticReport, MedicationRequest); enables integration with national health exchanges (e.g., ABDM in India) |
**LOINC** | Logical Observation Identifiers Names and Codes — lab test standardization | Lab test dictionary can be mapped to LOINC codes for interoperability |
**DICOM** | Digital Imaging and Communications in Medicine | Radiology module with DICOM viewer integration (P2) |
**ABDM (India)** | Ayushman Bharat Digital Mission | ABHA (health ID) generation/linking; Health Information Exchange (HIE) gateway readiness; Health Locker (PHR) integration |

---

## 4. User Personas

### 4.1 Super Admin (Platform Owner)

| Attribute | Detail |
|---|---|
| **Name** | Rajesh Kumar |
| **Role** | CEO of HealthSaaS Technologies |
| **Goals** | Onboard hospitals quickly, manage subscriptions, define global templates, view cross-org analytics |
| **Pain Points** | Needs to support hospitals without logging into each separately; wants billing automation |
| **Tech Level** | High — technical founder |

### 4.2 Owner / Hospital Admin

| Attribute | Detail |
|---|---|
| **Name** | Dr. Priya Sharma |
| **Role** | Owner of "Sharma Multispeciality Hospital" (3 branches) |
| **Goals** | Manage all 3 branches, control staff access, view revenue/performance, select templates |
| **Pain Points** | Branch data sharing is complex; needs different roles for different staff types |
| **Tech Level** | Medium — comfortable with software but not technical |

### 4.3 Staff — Doctor

| Attribute | Detail |
|---|---|
| **Name** | Dr. Amit Patel |
| **Role** | Senior Cardiologist |
| **Goals** | View patient history, compare old vs new reports, fill clinical observation forms quickly |
| **Pain Points** | Wastes time re-entering patient data; needs to see changes highlighted across visits |
| **Tech Level** | Low-Medium — wants minimal clicks |

### 4.4 Staff — HR Manager

| Attribute | Detail |
|---|---|
| **Name** | Sunita Verma |
| **Role** | HR Head |
| **Goals** | Manage attendance, leave approvals, payroll, reimbursements, complaints for entire org |
| **Pain Points** | Paper-based HR processes; no approval chain automation |
| **Tech Level** | Medium |

### 4.5 Staff — Lab Technician

| Attribute | Detail |
|---|---|
| **Name** | Vikram Singh |
| **Role** | Senior Lab Technician |
| **Goals** | Fill lab test forms, enter results, print reports with hospital letterhead |
| **Pain Points** | Different tests have different parameters; needs dynamic forms; out-of-range highlighting is critical |
| **Tech Level** | Low-Medium |

### 4.6 Customer / Patient

| Attribute | Detail |
|---|---|
| **Name** | Anjali Gupta |
| **Role** | Patient (35, mother of 2) |
| **Goals** | Book appointments, view bills, download reports, add family members, refer friends |
| **Pain Points** | Can't access family records easily; wants mobile OTP login |
| **Tech Level** | Low — uses WhatsApp; comfortable with simple mobile apps |

---

## 5. User Journeys

### 5.1 Super Admin: Organization Onboarding Flow

```mermaid
flowchart TD
    A[Super Admin Logs In] --> B[Dashboard: View All Orgs]
    B --> C{Action?}
    C -->|Create New| D[Click 'Add Organization']
    C -->|Manage Existing| E[Select Organization]
    
    D --> F[Fill Org Details: Name, Code, Owner Email]
    F --> G[System Generates Encryption Salt]
    G --> H[Select Subscription Mode: Monthly/Yearly/Lifetime/Per-User]
    H --> I[Set Rate & Billing Start Date]
    I --> J[Assign Features/Modules]
    J --> K[Select Default Templates: Letterhead, Lab Report, etc.]
    K --> L[Click 'Create Organization']
    L --> M[Owner Account Created; Welcome Email Sent]
    M --> N[Org Status: 'Lead' (Demo)]
    
    E --> O{Action on Org}
    O -->|Change Status| P[Lead → On-Boarded / Paused / Archived]
    O -->|Manage Billing| Q[View Billing History / Generate Invoice]
    O -->|Manage Features| R[Toggle Modules On/Off]
    O -->|Impersonate| S[Login as Owner]
    O -->|View Data| T[Staff / Customers / Reports]
    
    P --> U[Billing Logic Auto-Applies Based on Status]
    S --> V[Redirected to Admin Panel as Owner]
    V --> W[Banner: 'Impersonating Org X — Exit']
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#16213e,stroke:#0f3460,color:#fff
    style M fill:#0f3460,stroke:#e94560,color:#fff
    style S fill:#533483,stroke:#e94560,color:#fff
```

### 5.2 Admin (Owner): Branch & Staff Setup Flow

```mermaid
flowchart TD
    A[Owner Logs In] --> B[Dashboard: Org Overview]
    B --> C{Setup Task}
    
    C -->|Set Up Branches| D[Branch Management]
    D --> E[Create Branch: Name, Address, Contact]
    E --> F[Assign Branch Admin]
    F --> G[Configure Data Sharing Policies]
    G --> H{Share Data Between Branches?}
    H -->|Yes| I[Set Permissions: Read/Write/Update/Delete per Branch]
    H -->|No| J[Branches Isolated]
    
    C -->|Create Roles| K[RBAC Module]
    K --> L[Define Role: Name, Description]
    L --> M[Set Permissions: Read/Write/Update/Delete per Module]
    M --> N[Assign Role to Staff]
    
    C -->|Add Staff| O[User Management]
    O --> P[Fill Staff Details: Name, Phone, Email]
    P --> Q[Assign Role(s) & Branch]
    Q --> R[Set Repartee (Hierarchy)]
    R --> S[Staff Account Created]
    
    C -->|Select Templates| T[Template Selection]
    T --> U[Preview Available Templates from Super Admin]
    U --> V[Select for: Bill / Letterhead / Lab Report / Prescription]
    V --> W[Save Selection]
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#16213e,stroke:#0f3460,color:#fff
    style M fill:#0f3460,stroke:#e94560,color:#fff
```

### 5.3 Staff (Doctor): Clinical Observation Flow

```mermaid
flowchart TD
    A[Doctor Logs In] --> B[Patient Search]
    B --> C{Patient Exists?}
    C -->|Yes, Re-visit| D[View Patient History]
    C -->|New Patient| E[Select Dynamic Form Template]
    
    D --> F[System Shows Old vs New Observations]
    F --> G[Changes Highlighted in Bold]
    G --> H[Doctor Fills New Observation Form]
    
    E --> H
    
    H --> I[Form Fields Render Dynamically]
    I --> J[Doctor Enters Values]
    J --> K{Any Value Out of Range?}
    K -->|Yes| L[Label + Value Rendered Bold]
    K -->|No| M[Normal Display]
    L --> N[Range Notes Appear: Above/Below/In Range]
    M --> N
    N --> O{Action}
    O -->|Save| P[Observation Saved to DB]
    O -->|Save & Print| Q[PDF Generated with Org's Lab/Clinical Report Header]
    Q --> R[All Notes Appended at End of Report]
    R --> S[Print Dialog Opens]
    
    P --> T{Need Comparison?}
    T -->|Yes| U[Side-by-Side Report Comparison View]
    T -->|No| V[Done]
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#16213e,stroke:#0f3460,color:#fff
    style L fill:#533483,stroke:#e94560,color:#fff
    style Q fill:#0f3460,stroke:#e94560,color:#fff
```

### 5.4 Patient: Appointment Booking Flow

```mermaid
flowchart TD
    A[Patient Opens Portal] --> B[Enter Mobile Number]
    B --> C[Receive OTP via SMS/Email]
    C --> D[Enter OTP]
    D --> E{OTP Valid?}
    E -->|No| F[Retry / Resend OTP]
    E -->|Yes| G[JWT Token Issued]
    
    G --> H[Patient Dashboard]
    H --> I{Action}
    
    I -->|Book Appointment| J[Select Hospital/Branch]
    J --> K[Select Department]
    K --> L[Select Doctor]
    L --> M[Choose Date & Time Slot]
    M --> N[Confirm Booking]
    N --> O[Appointment Letter Available for Download]
    
    I -->|View Bills| P[Bill List]
    P --> Q[Select Bill → View Details / Download PDF]
    
    I -->|View Reports| R[Document Center]
    R --> S[Filter by Type: Lab / Prescription / Bill]
    S --> T[Download PDF]
    
    I -->|Add Family| U[Family Management]
    U --> V[Send Link/OTP to Family Member]
    V --> W[Consent Confirmed]
    W --> X[Cross-Access to Family Records Enabled]
    
    I -->|Refer Someone| Y[Generate Referral Link]
    Y --> Z[Share via WhatsApp/SMS]
    Z --> AA[Track Referral Status]
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#0f3460,stroke:#e94560,color:#fff
    style N fill:#16213e,stroke:#0f3460,color:#fff
    style X fill:#533483,stroke:#e94560,color:#fff
```

### 5.5 Staff (HR): Leave Approval Hierarchy Flow

```mermaid
flowchart TD
    A[Staff Applies for Leave] --> B[Select Leave Type & Dates]
    B --> C[Submit Request]
    C --> D[System Identifies Repartee Chain]
    D --> E[Notification to Immediate Repartee]
    E --> F{Repartee Reviews}
    F -->|Approve| G{Needs Higher Approval?}
    F -->|Reject| H[Staff Notified of Rejection with Reason]
    G -->|Yes| I[Escalate to Next Level in Hierarchy]
    G -->|No| J[Leave Approved]
    I --> K{Higher Repartee Review}
    K -->|Approve| J
    K -->|Reject| H
    J --> L[Leave Record Updated; Attendance Adjusted]
    L --> M[Staff & Repartee Notified]
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#16213e,stroke:#0f3460,color:#fff
    style J fill:#0f3460,stroke:#e94560,color:#fff
```

### 5.6 Super Admin: Impersonation Flow

```mermaid
flowchart TD
    A[Super Admin: View Organization List] --> B[Click 'Login as Owner']
    B --> C[System Validates Super Admin Session]
    C --> D[Generates Impersonation JWT: targetUserId + impersonatedBy + 15min expiry]
    D --> E[Redirect to Admin Panel with Token]
    E --> F[Admin Panel Validates Token]
    F --> G[Impersonation Banner Shown: 'You are viewing as Org X Owner']
    G --> H[All Actions Logged Under Both Accounts]
    H --> I{Super Admin Clicks 'Exit'}
    I --> J[Token Invalidated; Redirected Back to Super Admin Panel]
    
    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#533483,stroke:#e94560,color:#fff
    style G fill:#16213e,stroke:#e94560,color:#fff
```

---

## 6. Feature Matrix

### 6.1 Features by Panel

| # | Feature | Super Admin | Admin | Staff | Customer |
|---|---------|:-----------:|:-----:|:-----:|:--------:|
| 1 | Organization CRUD | ✅ | — | — | — |
| 2 | Salt Generation & Assignment | ✅ | — | — | — |
| 3 | Subscription & Billing Management | ✅ | — | — | — |
| 4 | Organization Status Management (Lead/On-Boarded/Paused/Archived) | ✅ | — | — | — |
| 5 | Feature/Module Assignment to Orgs | ✅ | — | — | — |
| 6 | Global User Listing (Staff/Customers) | ✅ | — | — | — |
| 7 | Global Analytics & Cross-Org Reports | ✅ | ✅ (own org) | — | — |
| 8 | Archived Data Viewer | ✅ | — | — | — |
| 9 | Impersonation (Owner/Staff/Customer) | ✅ | — | — | — |
| 10 | Report Template Builder (HTML/CSS/JS) | ✅ | — | — | — |
| 11 | Global Dynamic Form Builder | ✅ | — | — | — |
| 12 | Medical Dictionary Management (ICD-10, CCAM) | ✅ | ✅ (own org) | — | — |
| 13 | ID/Password Login (Firebase Remote Config) | ✅ | — | — | — |
| 14 | Branch Management | — | ✅ | — | — |
| 15 | Data Sharing Policies Between Branches | — | ✅ | — | — |
| 16 | RBAC: Role & Permission Management | — | ✅ | — | — |
| 17 | User Management (Admins/Staff/Customers) | — | ✅ | — | — |
| 18 | Hierarchy & Repartee Assignment | — | ✅ | ✅ (own) | — |
| 19 | Attendance Marking & Viewing | — | ✅ | ✅ | — |
| 20 | Leave Application & Approval Chain | — | ✅ | ✅ | — |
| 21 | Pay-out History & Documents (Form-16) | — | ✅ | ✅ | — |
| 22 | Reimbursement Submission & Approval | — | ✅ | ✅ | — |
| 23 | Hospital Expense Management | — | ✅ | — | — |
| 24 | HRMS: Complaints, Policies, Payroll | — | ✅ (HR) | ✅ (HR) | — |
| 25 | Analytics: Revenue, Per-Doctor, Referrals | — | ✅ | — | — |
| 26 | Template Selection per Hospital | — | ✅ | — | — |
| 27 | Org-Scoped Dynamic Form Management | — | ✅ | — | — |
| 28 | Patient History Viewing (with Alert Flags) | — | — | ✅ (Doctor) | ✅ (own) |
| 29 | Old vs New Observation Comparison (Bold) | — | — | ✅ (Doctor) | — |
| 30 | Side-by-Side Report Comparison | — | — | ✅ (Doctor) | — |
| 31 | Dynamic Form Filling & Printing | — | — | ✅ | — |
| 32 | Multi-Role Aggregation | — | — | ✅ | — |
| 33 | Approval Queue for Hierarchy | — | — | ✅ | — |
| 34 | Stay/Blocks/Rooms/Beds Management | — | ✅ | ✅ (Doctor/Nurse) | — |
| 35 | Birth & Operation Reports | — | — | ✅ (Doctor) | — |
| 36 | Inventory & Pharmacy Management | — | ✅ | ✅ (Pharmacist) | — |
| 37 | Procurement (PO, GRN, Supplier) | — | ✅ | — | — |
| 38 | Consultation Payment Tracking (Cash/Cheque/Card/Third-Party) | — | ✅ | ✅ (Doctor/Reception) | — |
| 39 | OTP-Based Login (Mobile/Email) | — | — | — | ✅ |
| 40 | Profile Management | — | ✅ | ✅ | ✅ |
| 41 | Family Member Linking with Consent | — | — | — | ✅ |
| 42 | Document Viewing & Downloading | — | — | — | ✅ |
| 43 | Appointment Booking | — | ✅ | ✅ | ✅ |
| 44 | Bill Viewing & Payment History | — | — | — | ✅ |
| 45 | Referral System | — | — | — | ✅ |
| 46 | Hospital Facility Browsing | — | — | — | ✅ |
| 47 | Medical History Access (own + family) | — | — | — | ✅ |

### 6.2 Modules Extracted from Legacy DanpheEMR

| Module | Priority for MHS v1 | Notes |
|---|---|---|
| **Patient Management** | P0 — Must Have | Registration, search, history, health card, duplicate detection, patient medical antecedents with alert flags |
| **Medical Dictionaries** | P0 — Must Have | ICD-10 diagnosis codes, CCAM/SNOMED procedure codes, medicines master, exam types (bio/radiology), consultation reasons, exam conclusions |
| **Appointment/Scheduling** | P0 — Must Have | OP visits, queue management, calendar, doctor time slots |
| **Billing** | P0 — Must Have | OP billing, deposits, discounts, receipts, insurance, per-visit payment tracking (cash/cheque/card/third-party) |
| **Clinical** | P0 — Must Have | Observations, diagnosis (ICD-10), vitals, medications, HDM (history of present illness), clinical examination text |
| **Lab** | P0 — Must Have | Test management, requisition, result entry, reporting, disease activity scores (DAS28, BASDAI), exam conclusions |
| **Pharmacy** | P1 — Should Have | Medicine master, purchase, sales, stock, expiry, medicine dictionary with codes |
| **Reporting** | P1 — Should Have | Dynamic reports, Excel/PDF export, medical statistics, geo-based stats |
| **ADT (Admission/Discharge/Transfer)** | P1 — Should Have | Block → Department → Room → Bed hierarchy, stay management with amount/discount, discharge summary |
| **Radiology** | P2 — Nice to Have | Imaging orders, DICOM viewer, report generation |
| **Inventory** | P2 — Nice to Have | Item master, purchase orders, GRN, stock categories, stock status dashboards |
| **Procurement** | P2 — Nice to Have | Supplier management, PO approval, goods receipt, COGS posting |
| **Emergency** | P2 — Nice to Have | ER registration, triage, clinical notes |
| **Operation Theatre** | P2 — Nice to Have | OT scheduling, pre-op, intra-op, post-op, operation reports |
| **Birth Reports** | P2 — Nice to Have | Birth registration, patient/doctor linkage, gender, description |
| **Accounting** | P2 — Nice to Have | Ledger, vouchers, trial balance, P&L, balance sheet, bank reconciliation |
| **Payroll** | P2 — Nice to Have | Salary processing, tax calculations, Form-16 generation |
| **HRMS** | P2 — Nice to Have | Employee profiles (salary, qualification, position), HOD assignments, complaints, leave policies |
| **Nursing** | P3 — Future | Assessment, care plans, intake/output, medication admin |
| **Maternity** | P3 — Future | Antenatal, delivery, postnatal |
| **Vaccination** | P3 — Future | Immunization schedules, inventory |
| **CSSD** | P3 — Future | Central sterile supply management |
| **Fixed Assets** | P3 — Future | Asset tracking, depreciation |
| **Helpdesk** | P3 — Future | Ticket management |
| **Incentive** | P3 — Future | Doctor incentive calculations |
| **Marketing/Referral** | P3 — Future | Campaign tracking |
| **SSF/Medicare** | P3 — Future | Scheme-specific billing (Nepal-specific) |

---

## 7. User Stories & Acceptance Criteria

### 7.1 Super Admin Panel

#### US-SA-01: Organization Creation

> **As a** Super Admin,  
> **I want to** create a new hospital organization with subscription details,  
> **So that** I can onboard a new client.

**Acceptance Criteria:**
- [ ] AC-01: Form accepts: Organization Name, Unique Code, Owner Email, Phone
- [ ] AC-02: System auto-generates a unique encryption salt on creation; salt is encrypted with master key before storage
- [ ] AC-03: Subscription mode (Monthly/Yearly/Lifetime/Per-User) and rate must be set at creation
- [ ] AC-04: Features/modules can be toggled on/off at creation time
- [ ] AC-05: Organization status defaults to `lead` (demo mode)
- [ ] AC-06: Owner user account is auto-created with a temporary password sent via email
- [ ] AC-07: Validation prevents duplicate organization codes
- [ ] AC-08: On success, the org appears in the organization list with all details visible

#### US-SA-02: Organization Status Management

> **As a** Super Admin,  
> **I want to** change an organization's status between Lead, On-Boarded, Paused, and Archived,  
> **So that** I can manage the subscription lifecycle.

**Acceptance Criteria:**
- [ ] AC-01: Status change from Lead → On-Boarded triggers billing activation (first billing period starts)
- [ ] AC-02: Status change to Paused suspends billing and restricts org access (login disabled)
- [ ] AC-03: Status change to Archived soft-deletes the org (all data preserved, billing stopped)
- [ ] AC-04: Status change is audit-logged with timestamp and Super Admin ID
- [ ] AC-05: Confirmation dialog before status change
- [ ] AC-06: Paused organizations can be reactivated; billing resumes from pause date

#### US-SA-03: Impersonation

> **As a** Super Admin,  
> **I want to** log into any organization as the Owner, any Staff account, or any Customer account,  
> **So that** I can troubleshoot issues and verify functionality.

**Acceptance Criteria:**
- [ ] AC-01: Organization list has a "Login as Owner" button per row
- [ ] AC-02: Staff list has a "Login as Staff" button per row
- [ ] AC-03: Customer list has a "Login as Customer" button per row
- [ ] AC-04: Clicking generates an impersonation JWT with 15-minute expiry
- [ ] AC-05: Super Admin is redirected to the target panel (Admin/Staff/Customer)
- [ ] AC-06: A persistent banner displays "You are viewing as [Name] ([Role]) — Exit Impersonation"
- [ ] AC-07: All actions performed during impersonation are logged under both Super Admin and target user
- [ ] AC-08: "Exit Impersonation" invalidates the token and returns to Super Admin panel
- [ ] AC-09: Impersonation history is viewable in Super Admin audit logs

#### US-SA-04: Report Template Builder

> **As a** Super Admin,  
> **I want to** design letterhead, prescription, lab report, and receipt templates using HTML/CSS,  
> **So that** organizations can select from professionally designed templates.

**Acceptance Criteria:**
- [ ] AC-01: Template types: Letterhead, Prescription, Lab Report, Receipt, Appointment Letter
- [ ] AC-02: Code editor (Monaco/CodeMirror) for HTML and CSS
- [ ] AC-03: Placeholder system: `{{patientName}}`, `{{date}}`, `{{doctorName}}`, `{{hospitalName}}`, etc.
- [ ] AC-04: Live preview panel renders template with sample placeholder data
- [ ] AC-05: Templates can be saved, edited, and deleted (hard delete by Super Admin)
- [ ] AC-06: Each template type can have multiple templates; one marked as default
- [ ] AC-07: Templates appear in Admin Panel's template selection screen

#### US-SA-05: Dynamic Form Builder (Global)

> **As a** Super Admin,  
> **I want to** create dynamic clinical observation and lab test forms globally,  
> **So that** all organizations can use them as a baseline.

**Acceptance Criteria:**
- [ ] AC-01: Form types: Clinical Observation, Lab Test
- [ ] AC-02: Field types: Text, Number, Dropdown, Checkbox, Radio, Date
- [ ] AC-03: Each field supports: Label, Data Type, Required flag, Unit (with superscript/subscript), Min/Max restrictions
- [ ] AC-04: Fields can have Age/Gender-based range sets (Normal Min/Max, Critical Min/Max)
- [ ] AC-05: Fields can have formula expressions referencing other fields (e.g., `field_3 / field_5 * 100`)
- [ ] AC-06: Fields can have conditional notes: Above Range, Below Range, In Range, Always Visible
- [ ] AC-07: Out-of-range values render in bold (both label and value) during filling and printing
- [ ] AC-08: All notes appear at the end of the report section on print
- [ ] AC-09: Form preview shows how it renders for filling
- [ ] AC-10: Global forms are visible to all organizations; orgs can extend but not modify them

#### US-SA-06: Subscription & Billing

> **As a** Super Admin,  
> **I want to** view and manage billing for all organizations,  
> **So that** I can track revenue and manage payments.

**Acceptance Criteria:**
- [ ] AC-01: Billing dashboard shows: Total MRR, Active Subscriptions, Overdue Accounts, Revenue Chart
- [ ] AC-02: Per-org billing history with: Mode, Rate, Period, Usage Count (for per-user mode), Amount, Status
- [ ] AC-03: Generate invoice for a billing period (PDF download)
- [ ] AC-04: Mark invoice as Paid with payment date and reference
- [ ] AC-05: Overdue status automatically applied when payment not received within grace period
- [ ] AC-06: Per-user billing counts patient registrations within the billing period

### 7.2 Admin Panel

#### US-AD-01: Branch Management

> **As an** Owner,  
> **I want to** create and manage multiple hospital branches,  
> **So that** I can run my hospital chain from a single panel.

**Acceptance Criteria:**
- [ ] AC-01: Create branch with: Name, Code, Address, Contact Info
- [ ] AC-02: Assign branch admin(s) during or after creation
- [ ] AC-03: View all branches in a list/grid with status indicators
- [ ] AC-04: Edit branch details; archive branch (soft delete)
- [ ] AC-05: Branches are isolated by default (no cross-branch data visibility)

#### US-AD-02: Data Sharing Policies

> **As an** Owner,  
> **I want to** configure which branches can share data with each other,  
> **So that** doctors in Branch A can view patient records from Branch B when needed.

**Acceptance Criteria:**
- [ ] AC-01: Policy matrix: Source Branch → Target Branch with Read/Write/Update/Delete checkboxes
- [ ] AC-02: Policies apply at the data access layer (middleware enforces before query)
- [ ] AC-03: Policy changes are audit-logged
- [ ] AC-04: Default: no sharing (all branches isolated)

#### US-AD-03: RBAC — Role Management

> **As an** Owner/Admin,  
> **I want to** define custom roles with granular permissions per module,  
> **So that** each staff member sees only what they need.

**Acceptance Criteria:**
- [ ] AC-01: Create role with: Name, Description
- [ ] AC-02: Permission matrix: Modules (Clinical, Billing, Lab, HR, etc.) × Sub-modules × (Read, Write, Update, Delete)
- [ ] AC-03: Roles can be edited; changes apply immediately to assigned staff
- [ ] AC-04: System roles (Owner, Super Admin) cannot be edited or deleted
- [ ] AC-05: Roles can be deleted only if no staff is assigned
- [ ] AC-06: Staff member can have multiple roles; permissions are aggregated (union)

#### US-AD-04: Hierarchy & Approval Chain

> **As an** Owner/Admin,  
> **I want to** define reporting hierarchies so that leave and reimbursement requests flow through the correct approval chain.

**Acceptance Criteria:**
- [ ] AC-01: Assign repartees to any user (creates parent-child relationship)
- [ ] AC-02: A user can have multiple repartees (reports to multiple people)
- [ ] AC-03: A user can have multiple descendants (people reporting to them)
- [ ] AC-04: Approval requests automatically route to the immediate repartee
- [ ] AC-05: If a repartee has their own repartee, approval can escalate (configurable depth)
- [ ] AC-06: Hierarchy visualized as a tree diagram
- [ ] AC-07: Repartee can view and manage all data for their entire downstream tree

#### US-AD-05: Analytics Dashboard

> **As an** Owner/Admin,  
> **I want to** view hospital performance analytics,  
> **So that** I can make data-driven decisions.

**Acceptance Criteria:**
- [ ] AC-01: KPI cards: Total Revenue (period), Patient Visits, Admissions, Occupancy Rate
- [ ] AC-02: Revenue chart: daily/weekly/monthly with drill-down by department
- [ ] AC-03: Per-doctor earnings: consultations, procedures, referrals
- [ ] AC-04: Referral analytics: source, conversion rate, revenue from referrals
- [ ] AC-05: Export reports as PDF/Excel
- [ ] AC-06: Date range filter on all analytics

### 7.3 Staff Panel

#### US-ST-01: Patient History & Observation Comparison

> **As a** Doctor,  
> **I want to** view a patient's complete history and see old vs. new observations with changes highlighted,  
> **So that** I can quickly identify what has changed since the last visit.

**Acceptance Criteria:**
- [ ] AC-01: Patient history shows all visits chronologically with key vitals/observations
- [ ] AC-02: On re-visit, old observations are displayed alongside new form
- [ ] AC-03: Changed values are rendered in **bold**
- [ ] AC-04: On print preview, old data is hidden by default
- [ ] AC-05: Doctor can toggle "Include Previous Observations" in print settings
- [ ] AC-06: Side-by-side report comparison: select 2+ reports → view in columns

#### US-ST-02: Dynamic Form Filling

> **As a** Lab Technician,  
> **I want to** fill dynamic clinical/lab forms and print reports with the hospital's letterhead,  
> **So that** reports are professional and consistent.

**Acceptance Criteria:**
- [ ] AC-01: Select form template from available list (global + org-specific)
- [ ] AC-02: Form renders dynamically based on template field definitions
- [ ] AC-03: Fields with formulas auto-calculate when dependent fields change
- [ ] AC-04: Values outside age/gender range render in bold (label + value)
- [ ] AC-05: Range notes appear conditionally (above/below/in range)
- [ ] AC-06: "Save" persists form data; "Save & Print" generates PDF and opens print dialog
- [ ] AC-07: PDF uses organization's selected lab report/clinical report header template
- [ ] AC-08: All notes (conditional + always visible) appear at the end of the report section in the PDF
- [ ] AC-09: Units display correctly with superscript/subscript (e.g., mg/dL, mm³)

#### US-ST-03: HRMS — Leave & Attendance

> **As a** Staff member,  
> **I want to** mark attendance, apply for leave, and track my requests,  
> **So that** my HR records are accurate and my leave gets approved through the proper chain.

**Acceptance Criteria:**
- [ ] AC-01: Check-in / Check-out buttons with timestamp
- [ ] AC-02: Attendance calendar showing Present/Absent/Half-day/On-Leave
- [ ] AC-03: Leave application: Type (Sick/Casual/Annual/Maternity/Paternity), Dates, Reason
- [ ] AC-04: Submitted leave routes to immediate repartee for approval
- [ ] AC-05: Staff sees leave status: Pending/Approved/Rejected with approver name
- [ ] AC-06: Leave balance visible: Total allocated, Used, Remaining per leave type
- [ ] AC-07: Rejection shows reason from approver

#### US-ST-04: HRMS — Payroll & Documents

> **As a** Staff member,  
> **I want to** view my pay-out history and download documents like Form-16,  
> **So that** I have access to my financial records.

**Acceptance Criteria:**
- [ ] AC-01: Pay-out history list with: Period, Gross Pay, Deductions, Net Pay, Status
- [ ] AC-02: Each pay-out expandable to show detailed breakdown
- [ ] AC-03: Documents section: Form-16, Salary Certificates, Experience Letters (if generated)
- [ ] AC-04: Download as PDF
- [ ] AC-05: HR staff have bulk generation and upload capability for documents

### 7.4 Customer Panel (Patient)

#### US-CU-01: OTP Authentication

> **As a** Patient,  
> **I want to** log in using a one-time password sent to my mobile,  
> **So that** I don't need to remember a password.

**Acceptance Criteria:**
- [ ] AC-01: Enter mobile number (with country code) or email → "Send OTP" button
- [ ] AC-02: OTP (6 digits) sent via SMS (Twilio) or Email (SendGrid); console fallback in dev
- [ ] AC-03: OTP expires in 5 minutes; resend available after 60 seconds
- [ ] AC-04: On valid OTP, JWT issued with 15-min expiry + 7-day refresh token
- [ ] AC-05: Maximum 5 OTP attempts before lockout (30 minutes)
- [ ] AC-06: If mobile is new, auto-register patient account (linked to org via phone number match or manual linking)

#### US-CU-02: Family Member Linking

> **As a** Patient,  
> **I want to** add family members to my account,  
> **So that** we can access each other's medical records.

**Acceptance Criteria:**
- [ ] AC-01: "Add Family Member" sends an OTP/link to the family member's mobile
- [ ] AC-02: Family member must explicitly consent to sharing
- [ ] AC-03: Once linked, patient can switch to family member's view from a dropdown
- [ ] AC-04: Family member can revoke access at any time
- [ ] AC-05: Cross-access is visible in audit logs
- [ ] AC-06: Maximum 10 family members per group

#### US-CU-03: Appointment Booking

> **As a** Patient,  
> **I want to** book an appointment with a doctor at my preferred hospital branch,  
> **So that** I can plan my visit.

**Acceptance Criteria:**
- [ ] AC-01: Select Hospital → Department → Doctor
- [ ] AC-02: Calendar shows available time slots for selected doctor
- [ ] AC-03: Confirm booking → appointment letter generated (downloadable PDF)
- [ ] AC-04: View upcoming and past appointments
- [ ] AC-05: Reschedule (change date/time) or Cancel appointment
- [ ] AC-06: SMS/Email reminder 24 hours before appointment (if configured)

#### US-CU-04: Document Access

> **As a** Patient,  
> **I want to** view and download my reports, bills, and prescriptions,  
> **So that** I have my medical records available anytime.

**Acceptance Criteria:**
- [ ] AC-01: Document center with filters: Reports, Bills, Prescriptions, Appointment Letters
- [ ] AC-02: Each document shows: Type, Date, Doctor/Hospital, Download button
- [ ] AC-03: Download generates PDF using organization's selected template
- [ ] AC-04: Family members' documents accessible if consent granted
- [ ] AC-05: Search by date range or document type

### 7.5 Cross-Cutting Features (All Panels)

#### US-MD-01: Medical Dictionaries Management (ICD-10, CCAM/SNOMED, Medicines, Exams)

> **As a** Super Admin / Admin,
> **I want to** manage medical coding dictionaries (diagnoses, procedures, medicines, exam types, consultation reasons),
> **So that** clinical data is standardized across the organization and interoperable with external systems.

**Acceptance Criteria:**
- [ ] AC-01: Global diagnosis dictionary with ICD-10 code, label, multi-language support, active/inactive flag, position ordering
- [ ] AC-02: Procedure dictionary with CCAM/SNOMED code, label, active/inactive flag
- [ ] AC-03: Medicine dictionary with code, label, position ordering, active/inactive flag
- [ ] AC-04: Examination types dictionary with bio/radiology classification, code, label
- [ ] AC-05: Consultation reasons dictionary with code, label, multi-language support
- [ ] AC-06: Exam conclusions dictionary with code, label, active/inactive
- [ ] AC-07: Referent doctors/banks directory with contact details
- [ ] AC-08: Super Admin-created dictionaries are global (all orgs); Admin-created dictionaries are org-scoped
- [ ] AC-09: Dictionaries support bulk import (CSV/Excel) and export
- [ ] AC-10: ICD-10 codes auto-suggest during diagnosis entry (search by code or label)

#### US-PH-01: Patient Medical History & Alert Flags

> **As a** Doctor,
> **I want to** record and view a patient's complete medical history with visual alert flags for critical conditions,
> **So that** I can quickly identify high-risk patients and make informed clinical decisions.

**Acceptance Criteria:**
- [ ] AC-01: Medical antecedents section: medical, surgical general, surgical orthopedic, rheumatological, other — each with free-text and alert flag (boolean)
- [ ] AC-02: Treatment history section: classical treatments, allergies, intolerances, special treatments — each with free-text and alert flag
- [ ] AC-03: Alert flags render as prominent visual indicators (icon + color) in patient header/banner across all panels
- [ ] AC-04: General patient notes field for unstructured observations
- [ ] AC-05: History is viewable by doctors across branches (subject to data sharing policies)
- [ ] AC-06: History changes are audit-logged with who made the change and when
- [ ] AC-07: Alert summary visible on patient list view (icons for each alert category)
- [ ] AC-08: Patient can view their own history (non-editable) in Customer Panel

#### US-ADT-01: Stay, Blocks, Rooms & Beds Management

> **As an** Admin / Nurse,
> **I want to** manage the physical hospital layout (Blocks → Departments → Rooms → Beds) and patient stays,
> **So that** bed occupancy is tracked in real-time and patient admissions are managed efficiently.

**Acceptance Criteria:**
- [ ] AC-01: Create/Edit/Archive blocks with name and code
- [ ] AC-02: Create departments under blocks; assign HOD (Head of Department) to each department
- [ ] AC-03: Create rooms under departments with type (General, Semi-Private, Private, ICU) and status
- [ ] AC-04: Create beds under rooms with unique identifiers; each bed has status: Available, Occupied, Reserved, Under Maintenance
- [ ] AC-05: Admit patient: Select bed → Set start time → Status changes to Occupied
- [ ] AC-06: Discharge patient: Set end time → Status changes to Available → Calculate stay duration
- [ ] AC-07: Stay record captures: Patient, Room/Bed, Start time, End time, Amount, Discount, Total, Status
- [ ] AC-08: Bed occupancy dashboard: Real-time view of all beds with color coding (green=available, red=occupied, yellow=reserved)
- [ ] AC-09: Transfer patient between beds/rooms with full audit trail
- [ ] AC-10: Block → Department → Room → Bed hierarchy visualized as an interactive tree

#### US-BR-01: Birth & Operation Reports

> **As a** Doctor,
> **I want to** record birth reports and operation reports linked to patients,
> **So that** these critical clinical events are documented and retrievable as part of the patient's permanent medical record.

**Acceptance Criteria:**
- [ ] AC-01: Birth report: Patient (mother), Doctor, Description, Baby gender, Date/Time of birth
- [ ] AC-02: Operation report: Patient, Doctor, Description, Status (Scheduled/In Progress/Completed/Cancelled), Date
- [ ] AC-03: Both reports link to the patient record and appear in the patient's document timeline
- [ ] AC-04: Reports can be printed using organization's selected report template
- [ ] AC-05: Reports are searchable by patient, doctor, date range
- [ ] AC-06: Operation report status transitions trigger notifications to relevant staff
- [ ] AC-07: Multiple doctors can be associated with an operation (surgeon, anesthetist, assistant)

#### US-CP-01: Consultation Payment Tracking

> **As a** Doctor / Receptionist,
> **I want to** track payments received during consultations by different modes (cash, cheque, card, third-party),
> **So that** revenue is accurately captured and reconciled per visit.

**Acceptance Criteria:**
- [ ] AC-01: During consultation, record: Cash amount, Cheque amount (with bank reference), Card amount, Third-party amount
- [ ] AC-02: Total auto-calculated and displayed
- [ ] AC-03: Bank reference field for cheque payments (dropdown from bank directory)
- [ ] AC-04: Payment details appear on consultation receipt and in billing reports
- [ ] AC-05: Payments are organization-scoped and branch-scoped for reporting
- [ ] AC-06: Daily cash/cheque/card collection summary report per doctor/department

#### US-INV-01: Inventory & Procurement Management

> **As an** Admin / Pharmacist,
> **I want to** manage inventory, purchase orders, goods receipt, and supplier relationships,
> **So that** stock levels are maintained and procurement is streamlined across the organization.

**Acceptance Criteria:**
- [ ] AC-01: Item master with: Code, Name, Category, Unit, Reorder Level, Cost Price, Selling Price
- [ ] AC-02: Stock categories with hierarchical grouping (e.g., Medicine → Antibiotics → Penicillin)
- [ ] AC-03: Stock status dashboard: Current stock, Reorder alerts, Expiry alerts, Movement history
- [ ] AC-04: Purchase order creation: Supplier, Items, Quantities, Rates, Expected delivery date
- [ ] AC-05: Goods Receipt Note (GRN): Receive items against PO, record actual quantities, batch numbers, expiry dates
- [ ] AC-06: Supplier management: Name, Contact, Payment Terms, Outstanding balance
- [ ] AC-07: Cost of Goods Sold (COGS) auto-posting to accounting on sale
- [ ] AC-08: Stock locations: Multiple storage locations per branch with stock transfer capability
- [ ] AC-09: Low stock alerts via notification/email to procurement team
- [ ] AC-10: Inventory data is branch-scoped; cross-branch stock visibility controlled by data sharing policies

---

## 8. Data Privacy & Security Requirements

### 8.1 Encryption Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                  DATA CLASSIFICATION                         │
├──────────────┬──────────────────┬───────────────────────────┤
│   Plaintext  │   Searchable     │    Fully Encrypted        │
│  (Indexed)   │    Hashed        │  (SHA-256 + Org Salt)     │
├──────────────┼──────────────────┼───────────────────────────┤
│ Patient ID   │ Patient Name     │ Full Address              │
│ Date of Birth│ Phone Hash       │ Email (full)              │
│ Gender       │ Email Hash       │ Phone (full)              │
│ Blood Group  │                  │ Emergency Contact         │
│ Visit Dates  │                  │ Clinical Notes            │
│ Billing Amt  │                  │ Medical History Text      │
│ Statuses     │                  │ Insurance Details         │
│ ICD-10 Codes │                  │ All PII not in left cols  │
└──────────────┴──────────────────┴───────────────────────────┘
```

### 8.2 Salt Management

- Each organization gets a **unique 256-bit salt** generated via `crypto.randomBytes(32)` at creation time
- The salt itself is encrypted with the **MASTER_ENCRYPTION_KEY** (env variable) before storage in the organization document
- Salt is retrieved and decrypted in-memory during request processing (never logged, never exposed in API responses)
- Field encryption formula: `SHA-256(orgSalt + fieldValue)` — one-way hash, not reversible
- For fields that need decryption (email for sending OTPs, phone for SMS), a symmetric AES-256-GCM encryption with the org salt as the key is used

### 8.3 Audit Trail

Every data mutation is logged:

```typescript
{
  action: 'create' | 'read' | 'update' | 'delete' | 'impersonate' | 'archive',
  collection: string,
  documentId: ObjectId,
  organizationId: ObjectId,
  userId: ObjectId,
  impersonatedBy: ObjectId | null,
  changes: { before: {}, after: {} },
  ipAddress: string,
  userAgent: string,
  timestamp: Date
}
```

---

## 9. White-Label Requirements

### 9.1 Branding Customization per Organization

| Element | Customizable | Source |
|---|---|---|
| Portal Logo | ✅ | Organization settings |
| Portal Favicon | ✅ | Organization settings |
| Primary Color | ✅ | Organization settings (CSS variable override) |
| Portal Title | ✅ | Organization name |
| Custom Domain | ✅ (Future) | CNAME mapping |
| Login Page Background | ✅ | Organization settings |
| Letterhead Template | ✅ | Selected from Super Admin templates |
| Prescription Template | ✅ | Selected from Super Admin templates |
| Lab Report Template | ✅ | Selected from Super Admin templates |
| Receipt Template | ✅ | Selected from Super Admin templates |
| Email Templates | ✅ (Future) | Organization settings |
| SMS Sender ID | ✅ (Future) | Organization settings |

### 9.2 Multi-Tenant Data Isolation

- Every query includes `{ organizationId: currentOrgId, isArchived: false }` filter (except Super Admin)
- Tenant middleware extracts `organizationId` from JWT token and attaches to `req.organizationId`
- Super Admin requests bypass the tenant filter (no `organizationId` in JWT — special `isSuperAdmin: true` flag)
- Cross-organization data leaks are prevented at the middleware level — controllers never see other orgs' data

---

## 10. Non-Functional Requirements

### 10.1 Performance

| Metric | Target |
|---|---|
| API Response Time (p95) | < 500ms |
| Page Load Time (First Contentful Paint) | < 1.5s |
| PDF Generation Time | < 5s for standard reports |
| Concurrent Users per Org | 500 |
| Total Concurrent Users (all orgs) | 10,000 |
| Database Query Time (p95) | < 100ms |

### 10.2 Scalability

- Horizontal scaling: Multiple server instances behind a load balancer (stateless JWT auth)
- MongoDB replica set for read scaling and high availability
- Future: Read replicas for analytics queries to avoid impacting operational performance

### 10.3 Availability

| Metric | Target |
|---|---|
| Uptime | 99.9% (8.76 hours downtime/year) |
| Recovery Time Objective (RTO) | < 1 hour |
| Recovery Point Objective (RPO) | < 5 minutes |

### 10.4 Security

| Requirement | Implementation |
|---|---|
| HTTPS Only | Enforced via Helmet + HSTS |
| Rate Limiting | 100 requests/min per IP on auth endpoints; 1000/min on general API |
| Input Validation | Zod schemas on all API inputs |
| SQL/NoSQL Injection Prevention | Mongoose parameterized queries; Zod validation |
| XSS Prevention | React's built-in escaping; Content-Security-Policy headers |
| CORS | Whitelist of panel origins only |
| JWT Best Practices | Short-lived access tokens (15 min), refresh rotation, token blacklisting on logout |

### 10.5 Maintainability

- Monorepo with shared code eliminates duplication
- Atomic design component structure enables isolated testing and reuse
- TypeScript throughout provides compile-time safety
- All business logic in service layer (not in controllers) for testability

---

## 11. Success Metrics (KPIs)

### 11.1 Business Metrics

| KPI | Target | Measurement |
|---|---|---|
| Organizations Onboarded | 50 in Year 1 | Count of orgs with status `onboarded` |
| Monthly Recurring Revenue (MRR) | $25K by Month 12 | Sum of active subscription amounts |
| Patient Registrations | 100,000 in Year 1 | Count of unique patients across all orgs |
| Churn Rate | < 5% annually | Orgs moving to `paused` or `archived` |
| Net Revenue Retention | > 100% | Existing org revenue growth (upgrades) |

### 11.2 Product Metrics

| KPI | Target | Measurement |
|---|---|---|
| Daily Active Users (DAU) | 5,000 by Month 6 | Unique logins per day |
| Appointment Bookings | 10,000/month | Count of appointments created |
| Forms Filled | 50,000/month | Count of clinical observation submissions |
| Reports Generated (PDF) | 20,000/month | Count of print/download actions |
| NPS (Net Promoter Score) | > 50 | Patient & staff surveys |

### 11.3 Technical Metrics

| KPI | Target | Measurement |
|---|---|---|
| API Uptime | 99.9% | Monitoring dashboard |
| Error Rate | < 0.1% | 5xx responses / total responses |
| Test Coverage | > 80% | Jest/Istanbul reports |
| Lighthouse Score | > 90 (Performance, Accessibility) | Google Lighthouse audits |

---

## 12. Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|---|---|---|---|
| **Data breach exposing patient PII** | Critical | Low | Field-level encryption, org-specific salts, audit logging, penetration testing |
| **Cross-tenant data leak** | Critical | Low | Tenant middleware enforced at framework level; integration tests for isolation |
| **Performance degradation at scale** | High | Medium | MongoDB indexing strategy; query optimization; read replicas; caching layer (Redis) |
| **Dynamic form formula injection** | High | Low | Sandboxed expression parser (no `eval`); allowlist of math functions only |
| **Subscription billing errors** | High | Medium | Automated billing tests; reconciliation reports; manual review dashboard |
| **OTP delivery failure** | Medium | Medium | Multiple providers (Twilio + SendGrid); console fallback; retry logic |
| **Impersonation abuse** | High | Low | Short token expiry (15 min); full audit trail; Super Admin access logging |
| **Legacy module complexity** | Medium | High | Phased rollout (P0 → P1 → P2 → P3); MVP only includes P0 modules |
| **Regulatory changes** | Medium | Medium | Modular compliance layer; configurable per-org settings; legal review quarterly |

---

## 13. Handoff Instructions

### 13.1 To the Designer

Per the `WORKFLOW.md` for Large Features:
> PM → **Designer** → Architect → Systems Analyst → DBA → Engineer → QA → Tech Lead

**Designer, your focus areas:**

1. **Dark Glassmorphic Design System**: Create a comprehensive Figma design system with:
   - Color palette (dark backgrounds, glass panels, accent colors)
   - Typography scale
   - Component variants (Button, Input, Select, Modal, DataTable, etc.)
   - Spacing and layout grid
   - All states: default, hover, active, disabled, loading, error, empty

2. **Four Panel Designs**: Each panel needs distinct but consistent UI:
   - **Super Admin**: Data-heavy dashboards, tables, management interfaces
   - **Admin**: Mixed dashboards + CRUD forms
   - **Staff**: Task-oriented, quick actions, form-heavy
   - **Customer**: Simple, mobile-friendly, consumer-grade UX

3. **Key Screens to Design** (priority order):
   - Login screens (Password for SA/Admin/Staff, OTP for Customer)
   - Dashboard for each panel
   - Data tables (Organization list, User list, Patient list)
   - Dynamic Form Builder (drag-and-drop field designer)
   - Dynamic Form Filler (rendered form with bold out-of-range values)
   - Report Template Builder (HTML/CSS code editor + preview)
   - Medical Dictionary management screens (ICD-10 search, code assignment)
   - Patient history view with alert flags (visual indicators for critical conditions)
   - Stay/Blocks/Rooms/Beds management (interactive bed occupancy dashboard with color coding)
   - Birth & Operation report entry screens
   - Consultation payment tracking (cash/cheque/card/third-party modal)
   - Inventory & stock status dashboard (reorder alerts, expiry tracking)
   - Hierarchy tree visualization
   - Impersonation banner
   - PDF print preview (with organization template headers)

4. **Accessibility**: Ensure all designs meet WCAG 2.1 AA contrast ratios for dark theme (minimum 4.5:1 for body text). Medical alert flags must use both color AND icon indicators (not color alone).

### 13.2 To the Architect

The existing [`architecture-blueprint.md`](.context/architecture-blueprint.md) covers database schemas, API contracts, component architecture, and implementation phases. Please:

1. Review the feature matrix in §6 and update the architecture blueprint with all newly added modules:
   - Medical Dictionaries (ICD-10, CCAM, examinations, medicines, consultation reasons)
   - Patient Medical History & Alert Flags system
   - Stay/Blocks/Rooms/Beds hierarchy data model
   - Birth & Operation Reports
   - Consultation Payment Tracking (multi-mode)
   - Inventory & Procurement (PO, GRN, supplier management)
2. Validate the API contracts (§3 of the blueprint) against all user stories in §7, including the new §7.5 cross-cutting stories
3. Design the data model for the HRMS module (complaints, policies, payroll) — currently missing from the blueprint
4. Design the subscription billing automation logic (cron jobs, invoice generation, overdue detection)
5. Design the medical dictionaries architecture — shared global dictionaries + org-scoped overrides pattern
6. Design the bed occupancy real-time tracking model (status transitions, allocation/deallocation)
7. Update directory structure to include HRMS, billing service, medical dictionaries, and inventory modules
8. Design the FHIR/HL7 interoperability API layer for future external system integration

---

> **This PRD is now ready for Designer and Architect handoff.**
> *Workflow:* PM ✅ → **Designer** → Architect → Systems Analyst → DBA → Engineer → QA → Tech Lead
