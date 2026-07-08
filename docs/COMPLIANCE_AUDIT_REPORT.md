# COMPLIANCE AUDIT REPORT: Medial ERP Software

> **Audit Date:** 2026-07-05
> **Auditor:** Indian Medical Devices & IT Law Compliance Expert (AI-assisted internal assessment)
> **Audit Scope:** Full MHS2 platform — 4 panels, 42 Mongoose models, 80+ API endpoints, 30+ frontend pages, all print/report outputs
> **Regulations Audited:** CDSCO Medical Devices Rules 2017, WHO GMRF, IT Act 2000, DPDP Act 2023, GST/TDS, NABH/NABL, Schedule M GMP
> **Methodology:** Source code analysis + document review + architecture audit + regulatory cross-reference

---

## Executive Summary

Medial ERP (MHS2) is a white-label, multi-tenant Hospital ERP SaaS platform built on the MERN stack. The platform has been assessed against Indian medical device regulations, IT law, data protection law, and international quality standards.

**Overall Compliance Posture: ⚠️ PARTIALLY COMPLIANT — Significant Remediation Required Before Go-Live**

The platform demonstrates strong architectural foundations for compliance — tenant data isolation, comprehensive audit logging, granular RBAC, soft-delete mechanisms, and panel-scoped JWT authentication are all implemented. However, the platform is currently in **v0.1.0 (development)** and has **7 critical gaps** that must be addressed before any regulatory submission or production deployment.

**Critical Finding:** Medial ERP is classified as a **Non-Medical Administrative Software** in its current form. It does NOT perform standalone diagnosis, AI/ML-based clinical decision support, or direct medical device control. However, the **Dynamic Forms Engine with formula-based calculations and critical range alerts** pushes the boundary — if these calculations are used for clinical decision-making (e.g., flagging critical lab values that trigger treatment decisions), the software could be reclassified as **SaMD Class B or C**, which would require CDSCO licensing.

**Top 5 Critical Actions Required:**
1. Implement patient PII encryption (AES-256-GCM) before any production data is stored — current plaintext storage violates IT Act Section 43A
2. Build a Consent Management Module for DPDP Act compliance — patients must explicitly consent to data processing
3. Establish CERT-In breach notification workflow (6-hour reporting capability per IT Act Section 70B)
4. Replace JWT localStorage storage with HttpOnly cookies to close XSS attack vector (OWASP A07)
5. Complete Software Requirements Specification (SRS) and Software Design Specification (SDS) documentation per IEC 62304 framework

---

## PART 1: CDSCO / INDIAN MEDICAL REGULATIONS COMPLIANCE

### 1.1 Software Classification

| Attribute | Assessment |
|-----------|-----------|
| **Classification** | **Non-Medical Administrative Software** (primary) |
| **Risk of Reclassification** | **MODERATE** — Dynamic Forms Engine with formula calculations and critical range alerts could trigger SaMD Class B/C if used for clinical decisions |
| **CDSCO Registration Required?** | **NO** — in current form. But prepare SaMD dossier if clinical decision support features are added |

**Detailed Analysis:**

Medial ERP performs the following functions, classified per IMDRF/SaMD risk categorization framework:

| Function | Medical Purpose? | SaMD? | Risk Category |
|----------|-----------------|-------|---------------|
| Patient registration & demographics | No — administrative | No | N/A |
| Appointment scheduling & queue management | No — administrative | No | N/A |
| Billing, invoicing, payment tracking | No — financial | No | N/A |
| Pharmacy inventory & dispensing | No — supply chain | No | N/A |
| Lab test ordering & result recording | **Borderline** — displays results but does not interpret | **No (current form)** | If interpretation added: Class B |
| Radiology order management | No — workflow | No | N/A |
| Dynamic Forms with formula calculations | **Borderline** — calculates values from inputs | **Monitor closely** | If used for diagnosis: Class B/C |
| Critical range alerts (4-level: Normal/Critical Low/Critical High/Abnormal) | **ATTENTION** — flags values outside clinical norms | **Potentially Class B** | If alerts drive treatment: Class C |
| ICD-10 diagnosis coding with auto-suggest | No — reference tool | No | N/A |
| Birth/Operation report generation | No — documentation | No | N/A |
| Clinical notes (SOAP, examination) | No — documentation | No | N/A |
| Vital signs recording (BP, pulse, temp, SpO2) | No — data capture | No | N/A |
| Bed occupancy & ADT management | No — operational | No | N/A |

**Recommendation:** Maintain clear disclaimers in all clinical outputs: *"For clinical documentation support only. Not for standalone diagnostic decision-making. All clinical values must be verified by a qualified physician."*

### 1.2 Module-by-Module Compliance Checklist

#### EMR / EHR Module
| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| ABDM (Ayushman Bharat Digital Mission) compliance | ❌ Not implemented | No FHIR R4 resource generation; no ABDM sandbox integration; no Health ID (ABHA) creation/linking |
| FHIR-compliant health records | ❌ Not implemented | Module M28 (FHIR Interoperability Layer) is planned but not built — designated P2 priority in implementation plan |
| Digital health record standards (EHR Standards 2016, India) | ⚠️ Partial | Patient demographics captured but not in EHR Standards-compliant format; no SNOMED-CT/LOINC coding |
| **Required Actions:** 1) Integrate ABDM Sandbox APIs for Health ID creation; 2) Implement FHIR R4 Patient/Observation/MedicationRequest resources; 3) Map clinical data to SNOMED-CT and LOINC terminologies |

#### Laboratory / LIS Module
| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| NABL accreditation requirements (ISO 15189) | ⚠️ Partial | Lab test workflow exists (ordered→collected→processing→completed→reviewed) but lacks QC sample tracking, calibration logs, proficiency testing records, and uncertainty of measurement fields |
| Data integrity (ALCOA+ principles) | ⚠️ Partial | Audit log captures who/when for results; but no electronic signature on result verification, no reason-for-change tracking on result modifications |
| Reference range management | ✅ Present | Age/gender range sets in Dynamic Forms with 4 criticality levels |
| **Required Actions:** 1) Add QC/calibration tracking submodule; 2) Implement electronic signatures on result verification; 3) Add reason-for-change mandatory field on result edits |

#### Pharmacy / Inventory Module
| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Schedule M GMP — Computerized Systems (Part 1, Section 13) | ⚠️ Partial | Drug inventory with stock levels, expiry tracking, and dispensing records exist; but missing: batch manufacturing records, environmental monitoring, change control, system access logs specific to GMP |
| Batch-level traceability | ❌ Not implemented | Drug model tracks generic/brand name and stock but no batch number, manufacturing date, or batch-level recall capability |
| Schedule H/H1 drug controls | ❌ Not implemented | No prescription validation for Schedule H drugs; no controlled substance tracking |
| **Required Actions:** 1) Add batch number, Mfg date, Expiry date, and batch status to Drug model; 2) Implement batch recall workflow; 3) Add Schedule H1 prescription validation |

#### Billing / Finance Module
| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| GST invoicing rules (CGST Act Section 31) | ⚠️ Partial | Invoice model exists with line items, total amount, payment mode; but missing: HSN/SAC codes, GSTIN fields, CGST/SGST/IGST tax breakup, invoice series numbering per GST rules |
| TDS Section 194J (professional/technical fees) | ❌ Not implemented | No TDS deduction at source on doctor consultation fees; no Form 26Q generation |
| Payment mode tracking | ✅ Present | Cash/Card/Cheque/Third-party modes tracked |
| **Required Actions:** 1) Add GST-compliant invoice format (HSN, SAC, GSTIN, tax breakup); 2) Implement TDS deduction logic on professional fees; 3) Generate GST-compliant invoice series |

#### Clinical Decision Support (CDS)
| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| AI/ML Algorithm Change Protocol (ACP) | N/A | No AI/ML-based CDS currently implemented |
| Clinical validation documentation | ❌ Not present | Dynamic Forms formula engine has no clinical validation protocol; no sensitivity/specificity documentation |
| **Note:** If CDS features are planned, they must comply with CDSCO Class C/D requirements including clinical investigation, performance testing, and algorithm documentation |

#### Telemedicine / Remote Monitoring
| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Telemedicine Practice Guidelines (Board of Governors, MCI) | ❌ Not implemented | No video consultation, no remote monitoring, no e-prescription with digital signature |
| Patient consent for tele-consultation | ❌ Not implemented | Consent module not built |
| Prescription format (registered medical practitioner details) | ⚠️ Partial | Prescription module captures doctor name but not registration number, consultation ID, or digital signature |
| **Required Actions:** 1) If telemedicine is planned, integrate video SDK; 2) Implement mandatory patient consent before tele-consultation; 3) Add doctor registration number to all prescriptions |

### 1.3 Quality Management System (QMS) Review

| Document | Status | Assessment |
|----------|--------|------------|
| **Software Requirements Specification (SRS)** | ⚠️ Partial | PRD (`docs/PRD.md`) covers functional requirements and user stories but lacks formal IEC 62304-compliant SRS structure: no traceability matrix, no formal interface requirements, no safety requirements specification |
| **Software Design Specification (SDS)** | ⚠️ Partial | DESIGN.md, SCHEMA.md, and IMPLEMENTATION_PLAN.md collectively cover architecture and design but not in IEC 62304-compliant format: no software architecture diagram per ISO 42010, no detailed design per module |
| **Verification & Validation (V&V) Protocols** | ⚠️ Partial | 93-test Playwright suite covers functional testing; missing: unit test coverage reports, integration test documentation, performance testing, security penetration testing, user acceptance testing protocols |
| **Risk Management File (ISO 14971)** | ❌ Not present | No formal hazard identification, risk estimation, risk control verification; `docs/RISK_ANALYSIS.md` covers project risks only, not patient safety risks |
| **Configuration Management Plan** | ⚠️ Partial | Git-based version control exists; missing: formal configuration management plan, build reproducibility documentation |
| **Problem Resolution Process** | ⚠️ Partial | GitHub Issues implied; missing: formal CAPA (Corrective and Preventive Action) process per ISO 13485 |
| **Maintenance Plan** | ❌ Not present | No documented software maintenance plan per IEC 62304 Clause 6 |

**Required Actions:**
1. Commission formal SRS document per IEC 62304 Clause 5.1
2. Commission formal SDS document with architectural design per Clause 5.2
3. Establish traceability matrix linking requirements → design → implementation → tests
4. Create formal V&V plan with unit/integration/system test documentation
5. Develop ISO 14971-compliant risk management file
6. Document CAPA process

### 1.4 Risk Classification & Licensing

| CDSCO Tier | Applicable? | Current Status | Required Action |
|------------|-------------|----------------|-----------------|
| **Class A** (Low risk) | No | N/A | N/A — but register proactively if any clinical module is added |
| **Class B** (Low-moderate) | **Potentially** — if Dynamic Forms alerts used clinically | ❌ Not registered | Apply for State-level license before clinical deployment |
| **Class C** (Moderate-high) | **Potentially** — if AI/ML diagnosis added | ❌ Not registered | Apply for Central CDSCO license |
| **Class D** (High) | No | N/A | N/A |

---

## PART 2: WHO & INTERNATIONAL MEDICAL REGULATORY COMPLIANCE

### 2.1 WHO Prequalification (PQ) Readiness

| Requirement | Status | Assessment |
|-------------|--------|------------|
| Eligibility for WHO PQ application | ❌ Not ready | Software must first have CDSCO or home-country regulatory approval; no regulatory submission has been made |
| Pre-submission forms and essential documentation | ❌ Not prepared | No WHO PQ application package exists |
| WHO Technical Specifications Series (TSS) compliance | ❌ Not assessed | Specific TSS documents not identified for this product category |
| Post-Market Surveillance (PMS) Plan | ❌ Not present | No PMS plan, no adverse event reporting mechanism, no field safety corrective action (FSCA) procedure |
| Annual Reporting mechanism | ❌ Not present | No mechanism to generate PMS reports or trend analysis |

**Required Actions:** Complete domestic regulatory approval first (CDSCO if applicable), then prepare WHO PQ dossier.

### 2.2 WHO Global Model Regulatory Framework (GMRF)

| Essential Principle | Status | Assessment |
|--------------------|--------|------------|
| Safety & Performance — General Requirements | ⚠️ Partial | Error handling in API controllers; no formal safety requirements specification |
| Chemical, Physical, Biological Properties | N/A | Software-only product |
| Protection Against Radiation | N/A | Software-only product |
| Software in Medical Devices | ⚠️ Partial | Architecture exists but not per IEC 62304 lifecycle |
| Clinical Evaluation | ❌ Not performed | No clinical evaluation report |
| Labeling & Instructions for Use | ❌ Not prepared | No user manual or IFU document |

### 2.3 International Standards Compliance Matrix

| Standard | Applicable? | Status | Key Gaps |
|----------|-------------|--------|----------|
| **ISO 13485:2016** (QMS for Medical Devices) | Yes — if classified as SaMD | ❌ Not compliant | No QMS documentation, no internal audit process, no management review, no CAPA system |
| **IEC 62304:2006+AMD1:2015** (Software Lifecycle) | Yes — if classified as SaMD | ❌ Not compliant | No formal software development plan, no software safety classification, no detailed design per Clause 5.2, no unit verification per Clause 5.5 |
| **ISO 14971:2019** (Risk Management) | Yes — if classified as SaMD | ❌ Not compliant | No risk management plan, no hazard identification (HAZOP/FMEA), no risk/benefit analysis, no residual risk evaluation |
| **IEC 62366-1:2015** (Usability Engineering) | Yes — if classified as SaMD | ⚠️ Partial | Glassmorphic UI with accessibility considerations (WCAG AA); no formal usability engineering file, no summative usability testing |
| **IEC 81001-5-1:2021** (Health Software Security) | Yes | ⚠️ Partial | Security audit performed (18 issues found); no formal threat modeling (STRIDE partial), no security risk assessment per IEC 81001-5-1 |

---

## PART 3: INDIAN IT ACT, 2000 COMPLIANCE

### 3.1 Applicability Confirmation

**Medial ERP falls under IT Act scope:**
- ✅ Software operates in India and targets Indian hospitals
- ✅ Processes electronic records and generates digital documents
- ✅ Stores sensitive personal data (patient health information)
- ✅ Uses electronic authentication (JWT tokens, digital login)
- ✅ Backend servers would be hosted within or accessible from India

### 3.2 Core Compliance Checklist

#### Cyber Incident Reporting (Section 70B — CERT-In)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Report cybersecurity incidents to CERT-In within **6 hours** | ❌ Not implemented | No automated incident detection system; no CERT-In reporting workflow; no incident response team identified |
| Maintain logs of all security incidents | ⚠️ Partial | Morgan HTTP logging + AuditLog model capture activity; but not structured per CERT-In incident categories |
| Designate a CISO/security point of contact | ❌ Not designated | No CISO or security officer role identified in organization or codebase |
| **Required Actions:** 1) Implement automated security monitoring (e.g., intrusion detection); 2) Create CERT-In incident reporting template with 6-hour SLA; 3) Designate CISO; 4) Register on CERT-In portal |

#### Data Security Measures (Section 43A — Compensation for Failure to Protect Data)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| "Reasonable security practices and procedures" | ⚠️ Partial | JWT auth, RBAC, tenant isolation, rate limiting, soft-delete, HTTPS-ready architecture all present; BUT: PII stored in plaintext (SEC-02), JWT in localStorage (SEC-01), missing input validation on routes (SEC-03) |
| ISO 27001 or equivalent ISMS | ❌ Not certified | No ISO 27001 certification; no formal ISMS documentation |
| Encryption of sensitive personal data | ❌ Not implemented | Organization salt encrypted; patient PII, clinical data, employee data in plaintext |
| **Required Actions:** 1) Encrypt all PII fields (AES-256-GCM); 2) Move JWT to HttpOnly cookies; 3) Apply Zod validation to all input routes; 4) Begin ISO 27001 ISMS documentation |

#### Intermediary Liability (IT Intermediary Guidelines Rules, 2021)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Appoint Grievance Officer | ❌ Not designated | No grievance officer role in platform |
| Publish grievance officer contact details | ❌ Not published | Not in any UI or documentation |
| Grievance redressal mechanism | ⚠️ Partial | HR Complaints module has grievance/complaint filing with 5-state workflow; could be adapted for IT Rules grievances |
| Content take-down mechanism (within 36 hours) | ❌ Not implemented | No content moderation or take-down workflow |
| **Required Actions:** 1) Designate Grievance Officer; 2) Display contact details in all panel footers; 3) Implement 36-hour content take-down workflow; 4) Publish compliance report on website |

#### Content Compliance (IT Rules, 2021)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Software-generated content (reports, prescriptions) compliant | ⚠️ Partial | Templates have placeholder system; no content moderation filter on user-generated report content |
| No dissemination of prohibited content | ✅ Architecture prevents | RBAC and tenant isolation prevent unauthorized content sharing |

#### Electronic Contracts / Signatures (Section 3, 4, 5 — IT Act)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Electronic records legally valid | ✅ Present | All records stored with timestamps, audit trails, and unique identifiers |
| Digital signatures on clinical documents | ❌ Not implemented | No e-signature integration (Aadhaar eSign, DSC, or PKI-based signing); clinical notes have a "sign" workflow but it's a boolean flag, not cryptographic signing |
| **Required Actions:** 1) Integrate Aadhaar eSign or DSC-based digital signatures for clinical note signing, prescription authentication, and lab result verification |

### 3.3 Criminal Compliance Review

| Prohibited Activity | System Vulnerable? | Safeguard |
|--------------------|-------------------|-----------|
| Hacking / unauthorized access | ⚠️ Risk exists | RBAC + JWT auth provide baseline protection; missing input validation (SEC-03) creates injection risk |
| Computer virus dissemination | ⚠️ Risk exists | File upload on organization images is size-limited (5MB) but no virus scanning |
| Identity theft | ⚠️ Risk exists | JWT in localStorage (SEC-01) vulnerable to XSS theft; impersonation system has safeguards but token storage is weak |
| Phishing enablement | ✅ Low risk | No email/SMS sending capability in platform |
| Cyber terrorism | ✅ Low risk | No external communication channels; no critical infrastructure control |

**Required Actions:** Add virus scanning to file upload endpoints. Address SEC-01 (HttpOnly cookies) to prevent token theft.

---

## PART 4: DIGITAL PERSONAL DATA PROTECTION (DPDP) ACT, 2023 COMPLIANCE

### 4.1 Applicability Confirmation

**The DPDP Act fully applies to Medial ERP.** The platform processes:
- ✅ **Digital personal data** — Patient names, phone numbers, emails, addresses, medical records, financial data
- ✅ **Health data** — Diagnosis, prescriptions, lab results, radiology findings, medical history — health data receives heightened protection
- ✅ **Data fiduciaries** — Hospitals using the platform are "data fiduciaries"; the SaaS provider is a "data processor"
- ✅ **Processing within India** — Target market is Indian hospitals; data localization requirements apply

### 4.2 Core Obligations Checklist

#### Informed Consent (DPDP Act Section 5)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Explicit, freely given, specific, informed, unambiguous consent | ❌ **CRITICAL GAP** | No consent collection mechanism exists. Patient registration form captures demographics but has no consent checkbox, no privacy notice, no purpose specification |
| Notice must state: type of data, purpose, retention period, third-party sharing | ❌ Not implemented | No privacy notice displayed anywhere in the system |
| Consent before processing | ❌ Not implemented | Data processing begins at registration without consent |
| Right to withdraw consent | ❌ Not implemented | No consent withdrawal mechanism |
| Consent for children's data (verifiable parental consent) | ❌ Not implemented | Pediatric patients registered without parental consent mechanism |
| **Required Actions:** 1) Build Consent Management module with granular consent checkboxes (treatment, billing, analytics, research, marketing); 2) Display privacy notice at registration; 3) Log all consent events (given/withdrawn/timestamp); 4) Implement parental consent workflow for minors |

#### Data Minimization (DPDP Act Section 6(1))

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Collect only minimum necessary personal data | ⚠️ Partial | Patient form collects relevant medical data; but no data classification system to identify "necessary" vs "optional" fields; no automated minimization review |
| Purpose limitation | ⚠️ Partial | Data Sharing Policies module controls inter-branch access; but no per-purpose tracking of data usage |
| **Required Actions:** 1) Classify all data fields as Mandatory/Optional/Not Collected per purpose; 2) Document purpose specification for each data category |

#### Secure Storage & Retention (DPDP Act Sections 6(5), 8)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Secure storage of personal data | ❌ **CRITICAL GAP** | Patient PII, clinical data, and employee data stored in plaintext (SEC-02). Only organization salt is encrypted. |
| Data retention policy | ⚠️ Partial | Soft-delete mechanism exists but no automated data purging after retention period; no defined retention periods per data category |
| Secure destruction/deletion | ✅ Present | Super Admin hard-delete permanently removes data; soft-delete for others |
| **Required Actions:** 1) Encrypt all PII fields immediately; 2) Define and implement data retention schedule (e.g., patient records: 10 years post-last-visit per MCI ethics; billing records: 8 years per Income Tax Act); 3) Implement automated purging after retention expiry |

#### Privacy by Design (DPDP Act Section 6(7), 8(5))

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Privacy principles integrated into SDLC | ❌ Not implemented | No Privacy Impact Assessment (PIA); no Data Protection Impact Assessment (DPIA); no privacy requirements in SRS |
| Default privacy settings | ⚠️ Partial | RBAC provides access control but no default privacy configurations |
| **Required Actions:** 1) Conduct DPIA for each module processing personal data; 2) Add privacy requirements to SRS; 3) Implement "privacy by default" — data sharing OFF by default |

#### Data Principal Rights (DPDP Act Sections 11–14)

| Right | Status | Implementation |
|-------|--------|---------------|
| **Right to Access** (Section 11) | ⚠️ Partial | Customer panel provides patients access to profile, bills, appointments; missing: comprehensive data export (all records in machine-readable format) |
| **Right to Correction/Erasure** (Section 12) | ⚠️ Partial | Patient can view profile (no edit in Customer panel); Admin can update/archive records; no patient-initiated erasure request workflow |
| **Right to Grievance Redressal** (Section 13) | ⚠️ Partial | HR Complaints module tracks grievances; no patient-facing grievance portal |
| **Right to Nominate** (Section 14) | ❌ Not implemented | No mechanism for patient to nominate a representative for data rights |
| **Required Actions:** 1) Add "Download My Data" button in Customer panel (JSON/PDF export); 2) Add "Request Data Deletion" workflow; 3) Add patient grievance portal; 4) Add nominee designation field |

#### Data Breach Notification (DPDP Act Section 9)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Notify Data Protection Board of India | ❌ **CRITICAL GAP** | No breach detection system; no notification workflow; no Data Protection Board contact integration |
| Notify affected data principals | ❌ Not implemented | No mechanism to identify and notify affected patients |
| Breach logging and documentation | ⚠️ Partial | General audit logging exists but not structured for breach documentation |
| **Required Actions:** 1) Implement breach detection (failed auth monitoring, unusual data access patterns); 2) Create notification templates and workflow; 3) Register with Data Protection Board when established |

#### Cross-Border Data Transfer (DPDP Act Section 17)

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Restrict/control transfer outside India | ⚠️ Partial | Architecture supports in-country hosting; no cross-border transfer mechanism built (positive) |
| Compliance with government notification on restricted countries | ❌ Not assessed | Government notification on restricted countries not yet published |

### 4.3 Additional DPDP Obligations

| Obligation | Status | Assessment |
|-----------|--------|------------|
| **Data Processor obligations** (Section 8) | ⚠️ Partial | As a SaaS provider, Medial ERP is a data processor; needs formal Data Processing Agreement (DPA) with each hospital (data fiduciary) |
| **Consent Manager** (Section 7) | ❌ Not implemented | No Consent Manager integration per DPDP framework |
| **Significant Data Fiduciary** obligations (Section 10) | ❌ Not assessed | If platform processes high volumes of health data, may qualify as Significant Data Fiduciary — requiring Data Protection Officer appointment, independent data auditor, DPIA, and periodic compliance audit |

---

## PART 5: PRINT & REPORT OUTPUT COMPLIANCE

### 5.1 Clinical / Medical Reports

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Mandatory patient identifiers (Name, Age, Gender, UHID/MRN) | ✅ Present | PDF service template variables include `{{patientName}}`, `{{patientAge}}`, `{{patientGender}}`; MRN available in patient model |
| Sensitive field masking per privacy norms | ❌ Not implemented | No masking of sensitive data in printouts; full name, age, and diagnosis visible without redaction option |
| CDSCO / NABH / NABL prescribed format | ⚠️ Partial | 14 template presets cover common report types but not validated against NABH/NABL format standards |
| Digital audit trail on reports | ⚠️ Partial | AuditLog captures access; but no per-print audit entry (who printed, when, from which IP) |
| Required disclaimers | ❌ Not present | No clinical-use limitation disclaimer on reports (e.g., "For clinical use only — not for diagnostic confirmation without physician review") |
| Doctor registration number | ❌ Not present | Prescription and lab reports do not include prescribing/referring doctor's MCI/State Medical Council registration number |
| **Required Actions:** 1) Add mandatory disclaimers to all clinical templates; 2) Add print audit log (userId, timestamp, IP, report type, patient ID); 3) Add doctor registration number to all clinical outputs; 4) Validate template formats against NABH/NABL standards |

### 5.2 Pharmacy & Inventory Labels/Prints

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Batch number on labels | ❌ Not implemented | Drug model lacks batch number field |
| Manufacturing date on labels | ❌ Not implemented | Not in Drug model |
| Expiry date on labels | ✅ Present | Drug model includes strength/expiry tracking |
| MRP on labels | ❌ Not implemented | Drug pricing not in model |
| GST information on labels | ❌ Not implemented | No GST fields on drug/inventory labels |
| GMP-mandatory disclosures | ❌ Not present | No "For distribution by" / "Store at temperature" / "Keep out of reach of children" type disclosures |
| **Required Actions:** 1) Extend Drug model with batch_no, mfg_date, mrp, storage_conditions; 2) Create GMP-compliant label template; 3) Add GST details to all inventory prints |

### 5.3 Financial & Tax Invoices

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| GST invoice format (HSN codes, SAC, GSTIN) | ❌ **NON-COMPLIANT** | Invoice model has basic fields only; missing HSN/SAC codes, GSTIN of supplier and recipient, CGST/SGST/IGST breakup, invoice series, place of supply |
| Tax breakup (CGST + SGST or IGST) | ❌ Not implemented | No tax calculation engine; totalAmount field is a single value |
| TDS Section 194J details | ❌ Not implemented | No TDS deduction, no PAN/TAN fields, no 26Q generation |
| Invoice numbering per GST rules | ❌ Not implemented | No GST-compliant invoice series (e.g., INV/YYYY-MM/001) |
| **Required Actions:** 1) Redesign invoice model with full GST compliance; 2) Implement tax calculation engine (CGST/SGST/IGST); 3) Add GSTIN fields to organization model; 4) Implement TDS deduction and certificate generation |

### 5.4 General Print Controls

| Requirement | Status | Evidence / Gap |
|-------------|--------|---------------|
| Version number, timestamp, unique print ID | ❌ Not implemented | No print metadata included in outputs |
| RBAC-restricted print/export | ⚠️ Partial | RBAC exists but no print-specific permission (e.g., `reports:print`, `reports:export`) |
| Data consistency (electronic vs physical) | ⚠️ Partial | Single source of truth in database; but no checksum/verification on printed outputs |
| **Required Actions:** 1) Add print ID, timestamp, version to all templates; 2) Create print-specific RBAC permissions; 3) Add QR code with verification hash to critical printouts |

---

## PART 6: SUPER ADMIN PANEL SPECIAL AUDIT

### 6.1 Access Control (RBAC) — Principle of Least Privilege

| Audit Checkpoint | Status | Assessment |
|-----------------|--------|------------|
| RBAC implemented with PoLP | ⚠️ Partial | RBAC exists with module×subModule×action triples; but not all routes have `requirePermission()` applied (SEC-04); Super Admin bypasses all checks (by design, but should be logged) |
| No shared/group accounts | ✅ Enforced | Each user has unique credentials; impersonation for support |
| Session timeout | ✅ Present | JWT expires in 8 hours; impersonation tokens expire in 15 minutes |
| Failed login lockout | ⚠️ Partial | Rate limiting (20/15min) slows brute force; no account lockout after N failures |
| **Required Actions:** 1) Apply `requirePermission()` to ALL routes; 2) Add account lockout after 5 failed attempts; 3) Implement session timeout warning at 7.5 hours |

### 6.2 Audit Logs — Immutability & Tamper-Proofing

| Audit Checkpoint | Status | Assessment |
|-----------------|--------|------------|
| All admin actions logged | ✅ Present | Login, user creation, permission changes, org modifications all captured in AuditLog model |
| Immutable, tamper-proof format | ❌ Not implemented | AuditLog stored in MongoDB — technically modifiable by database administrator; no blockchain/hash-chain or WORM storage |
| Log retention period | ❌ Not defined | No log retention policy; logs stored indefinitely without archival/purging plan |
| Log review capability | ⚠️ Partial | InteractionsPage shows impersonation history; no unified audit log viewer with filtering by action type/date/user |
| **Required Actions:** 1) Implement hash-chain verification on audit entries; 2) Define log retention period (minimum 1 year per IT Act; recommend 7 years for healthcare); 3) Build comprehensive audit log viewer in SA panel |

### 6.3 Bulk Data Export

| Audit Checkpoint | Status | Assessment |
|-----------------|--------|------------|
| Multi-level approval for bulk export | ❌ Not implemented | No bulk export feature exists; but if added, needs approval workflow |
| Every export logged with justification | ❌ Not implemented | No export logging mechanism |
| RBAC-restricted export | ❌ Not implemented | No export permission defined |
| **Required Actions:** 1) If bulk export is added, implement dual-approval workflow; 2) Log all exports with userId, timestamp, data scope, justification; 3) Create `data:export` permission |

### 6.4 System Configuration Changes

| Audit Checkpoint | Status | Assessment |
|-----------------|--------|------------|
| Configuration changes tracked | ⚠️ Partial | Organization settings changes logged; template/form changes logged; but server configuration changes not tracked in-system |
| Changes require approval | ❌ Not implemented | No change approval workflow |
| Rollback capability | ❌ Not implemented | Git version control enables manual rollback; no in-app configuration rollback |
| **Required Actions:** 1) Implement change approval workflow for critical configurations; 2) Add configuration versioning with rollback capability |

### 6.5 User Lifecycle Management

| Audit Checkpoint | Status | Assessment |
|-----------------|--------|------------|
| Complete audit trail for user onboarding | ✅ Present | Organization creation logged; user creation logged |
| Role changes tracked | ✅ Present | RBAC modifications logged in AuditLog |
| Suspension tracking | ✅ Present | Employee termination workflow; organization status workflow (paused/archived) |
| Deletion audit trail | ✅ Present | Soft-delete with `archivedBy` + `archivedAt`; SA hard-delete logged |
| De-provisioning of access | ⚠️ Partial | JWT expiry handles access revocation (up to 8-hour delay); no immediate token invalidation on suspension |
| **Required Actions:** 1) Implement token blacklist/revocation for immediate access termination on suspension; 2) Add user lifecycle timeline view in SA panel |

---

## PART 7: PRIORITIZED REMEDIATION ROADMAP

### Critical (Immediate — Before Production Deployment)

| # | Action | Regulation(s) | Module(s) Affected |
|---|--------|--------------|-------------------|
| **C1** | Encrypt all patient PII (AES-256-GCM) — names, phones, emails, addresses, clinical data | IT Act §43A, DPDP Act §6(5) | Patient, Employee, User models |
| **C2** | Build Consent Management Module — consent collection, granular purposes, withdrawal, parental consent for minors | DPDP Act §5, §9 | All patient-facing modules |
| **C3** | Implement CERT-In breach notification workflow (6-hour SLA) + automated incident detection | IT Act §70B | System monitoring |
| **C4** | Replace JWT localStorage with HttpOnly/Secure/SameSite cookies | IT Act §43A, OWASP A07 | All 4 panels' API clients |
| **C5** | Apply Zod input validation to ALL routes accepting user input | IT Act §43A, OWASP A01 | All Express route handlers |
| **C6** | Redesign invoice model for full GST compliance (HSN, SAC, GSTIN, tax breakup) | CGST Act §31 | Billing module |
| **C7** | Add mandatory disclaimers to all clinical report templates | CDSCO, NABH/NABL | PDF service, all 14 templates |
| **C8** | Designate statutory roles: CISO, Grievance Officer, Data Protection Officer | IT Act §70B, IT Rules 2021, DPDP Act §10 | Organization |

### High Priority (Before First Regulatory Submission)

| # | Action | Regulation(s) |
|---|--------|--------------|
| **H1** | Commission formal SRS per IEC 62304 §5.1 | ISO 13485, IEC 62304 |
| **H2** | Commission formal SDS with architecture diagrams per ISO 42010 | IEC 62304 §5.2 |
| **H3** | Develop ISO 14971 risk management file (hazard analysis, FMEA, risk/benefit) | ISO 14971 |
| **H4** | Apply `requirePermission()` to ALL routes (currently partial coverage) | IT Act §43A, DPDP Act |
| **H5** | Implement digital signatures (Aadhaar eSign/DSC) for clinical documents | IT Act §3, MCI Ethics |
| **H6** | Add batch-level traceability to Drug model (batch_no, mfg_date, mrp) | Schedule M GMP |
| **H7** | Implement TDS Section 194J logic on professional fees | Income Tax Act |
| **H8** | Create data retention policy with automated purging | DPDP Act §6(5), §8 |
| **H9** | Add patient data export (machine-readable) and deletion request workflows | DPDP Act §11, §12 |
| **H10** | Implement audit log hash-chaining for tamper-proofing | IT Act, DPDP Act |

### Medium Priority (Within 6 Months Post-Go-Live)

| # | Action |
|---|--------|
| **M1** | Integrate ABDM Sandbox APIs (Health ID, FHIR R4 resources) |
| **M2** | Implement ABHA (Ayushman Bharat Health Account) creation and linking |
| **M3** | Map clinical data to SNOMED-CT and LOINC terminologies |
| **M4** | Add QC/calibration tracking to LIS module per NABL ISO 15189 |
| **M5** | Implement Schedule H1 drug prescription validation |
| **M6** | Build comprehensive audit log viewer in SA panel |
| **M7** | Add print audit logging (who printed what, when, from where) |
| **M8** | Conduct formal penetration testing and vulnerability assessment |
| **M9** | Begin ISO 27001 ISMS documentation |
| **M10** | Develop Post-Market Surveillance (PMS) plan per WHO GMRF |

### Low Priority (Ongoing Improvement)

| # | Action |
|---|--------|
| **L1** | ISO 13485 QMS certification |
| **L2** | IEC 62304 full software lifecycle process implementation |
| **L3** | WHO Prequalification application (if UN procurement targeted) |
| **L4** | Add QR code verification to critical printouts |
| **L5** | Implement configuration versioning with in-app rollback |
| **L6** | FHIR Interoperability Layer (M28) — full implementation |
| **L7** | Integrate Consent Manager per DPDP framework |
| **L8** | Telemedicine module with video SDK and e-prescription |

---

## PART 8: APPENDIX — REGULATORY REFERENCES

### Statutes & Acts

| Citation | Full Title |
|----------|-----------|
| **Medical Devices Rules, 2017** | G.S.R. 78(E) — Central Drugs Standard Control Organization (CDSCO) |
| **Drugs & Cosmetics Act, 1940** | Schedule M — Good Manufacturing Practices for Pharmaceutical Products |
| **IT Act, 2000** | Information Technology Act, 2000 (No. 21 of 2000) |
| **IT Act §43A** | Compensation for failure to protect data |
| **IT Act §70B** | Indian Computer Emergency Response Team (CERT-In) — incident reporting |
| **IT (Intermediary Guidelines) Rules, 2021** | G.S.R. 139(E) — Due diligence by intermediaries |
| **IT (Reasonable Security Practices) Rules, 2011** | G.S.R. 313(E) — ISO 27001 or equivalent |
| **DPDP Act, 2023** | Digital Personal Data Protection Act, 2023 (No. 22 of 2023) |
| **CGST Act, 2017** | Central Goods and Services Tax Act, 2017 §31 — Tax invoice |
| **Income Tax Act, 1961** | §194J — TDS on professional/technical fees |
| **Clinical Establishments Act, 2010** | Registration and Regulation of Clinical Establishments |
| **PNDT Act, 1994** | Pre-Conception and Pre-Natal Diagnostic Techniques Act |
| **MTP Act, 1971** | Medical Termination of Pregnancy Act |
| **Registration of Births & Deaths Act, 1969** | Mandatory registration of births and deaths |

### Standards & Guidelines

| Citation | Title |
|----------|-------|
| **ISO 13485:2016** | Medical devices — Quality management systems |
| **IEC 62304:2006+AMD1:2015** | Medical device software — Software life cycle processes |
| **ISO 14971:2019** | Medical devices — Application of risk management |
| **IEC 62366-1:2015** | Medical devices — Usability engineering |
| **IEC 81001-5-1:2021** | Health software — Security activities in software life cycle |
| **WHO GMRF** | Global Model Regulatory Framework for Medical Devices |
| **NABH** | National Accreditation Board for Hospitals & Healthcare Providers standards |
| **NABL ISO 15189** | Medical laboratories — Requirements for quality and competence |
| **ABDM** | Ayushman Bharat Digital Mission — Health ID, FHIR R4, Health Information Exchange |
| **EHR Standards 2016** | Ministry of Health & Family Welfare — Electronic Health Record Standards for India |
| **Telemedicine Practice Guidelines** | Board of Governors, Medical Council of India (2020) |
| **IMDRF/SaMD** | International Medical Device Regulators Forum — Software as a Medical Device risk categorization |

### OWASP References

| ID | Title |
|----|-------|
| **A01:2021** | Broken Access Control |
| **A02:2021** | Cryptographic Failures |
| **A03:2021** | Injection |
| **A07:2021** | Identification and Authentication Failures |

---

> ⚠️ **LEGAL DISCLAIMER:** This compliance audit report is generated for internal self-assessment purposes only and does not constitute formal legal advice. The findings, classifications, and recommendations are based on automated source code analysis, document review, and regulatory cross-referencing performed by an AI system. No external regulatory expert has validated these findings. It is strongly recommended to engage:
> 1. A qualified Indian healthcare regulatory consultant for CDSCO/medical device classification validation
> 2. A certified data protection consultant for DPDP Act compliance verification
> 3. A licensed Indian legal practitioner for IT Act compliance confirmation
> 4. An ISO-certified auditor for ISO 13485 / ISO 27001 gap assessment
> 
> **before any regulatory submission, go-live decision, or compliance claim is made.**
