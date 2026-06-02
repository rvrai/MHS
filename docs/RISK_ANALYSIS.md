# Risk Analysis — MHS: Medical Hospital System

> **Version:** 1.0.0
> **Status:** Pre-Implementation Risk Assessment
> **Author:** Systems Analyst
> **Date:** 2026-05-29
> **Workflow Stage:** PM ✅ → Designer ✅ → Architect ✅ → **Systems Analyst** → DBA → Engineer → QA → Tech Lead

---

## Table of Contents

1. [Risk Matrix Summary](#1-risk-matrix-summary)
2. [Critical Risks](#2-critical-risks)
3. [High Risks](#3-high-risks)
4. [Medium Risks](#4-medium-risks)
5. [Low Risks](#5-low-risks)
6. [Technical Debt Risks](#6-technical-debt-risks)
7. [Integration Risks](#7-integration-risks)
8. [Security Threat Model](#8-security-threat-model)
9. [Pre-Coding Action Items](#9-pre-coding-action-items)

---

## 1. Risk Matrix Summary

| ID | Risk | Severity | Likelihood | Score | Status |
|---|---|---|---|---|---|
| R01 | Cross-tenant data leak | Critical | Medium | **Critical** | Mitigated |
| R02 | Encryption key compromise | Critical | Low | **Critical** | Mitigated |
| R03 | Dynamic form formula injection | Critical | Low | **Critical** | Mitigated |
| R04 | Subscription billing miscalculation | High | Medium | **High** | Needs Review |
| R05 | Impersonation privilege escalation | High | Low | **High** | Mitigated |
| R06 | RBAC permission bypass | High | Low | **High** | Mitigated |
| R07 | Phase 2 scope overload | High | High | **Critical** | Needs Resolution |
| R08 | PDF generation DoS | Medium | Medium | **Medium** | Mitigated |
| R09 | OTP delivery failure | Medium | Medium | **Medium** | Mitigated |
| R10 | Multi-panel JWT token confusion | Medium | Medium | **Medium** | Mitigated |
| R11 | MongoDB single point of failure | High | Low | **High** | Mitigated |
| R12 | Regulatory non-compliance (India/EU) | Medium | Medium | **Medium** | Needs Review |
| R13 | Dynamic form field dependency cycle | Medium | Medium | **Medium** | Mitigated |
| R14 | Real-time bed occupancy consistency | Medium | Medium | **Medium** | Needs Resolution |
| R15 | Data sharing policy performance | Medium | Medium | **Medium** | Mitigated |
| R16 | White-label CSS variable injection | Low | Low | **Low** | Accepted |
| R17 | Pharmacy module priority misalignment | Medium | Medium | **Medium** | Needs Resolution |

---

## 2. Critical Risks

### R01 — Cross-Tenant Data Leak

| Attribute | Detail |
|---|---|
| **Severity** | Critical — patient PII exposed across organizations |
| **Likelihood** | Medium — common in multi-tenant systems |
| **Trigger** | Missing or bypassed `organizationId` filter in a query |
| **Impact** | Organization A sees Organization B's patient data; GDPR/HIPAA violation; reputational damage |

**Root Cause Analysis:**
- Developer forgets to include `{ organizationId: req.organizationId }` in a Mongoose query
- Tenant middleware not applied to a new route
- Admin creates a raw MongoDB aggregation pipeline without orgId filter

**Mitigation Layers (Defense in Depth):**
1. **Tenant Middleware** — Applied at Express router level for ALL non-Super-Admin routes. Extracts orgId from JWT, attaches to `req.organizationId`. Fails closed (rejects request if no orgId).
2. **Mongoose Plugin** — Base schema plugin that auto-injects `organizationId` into all queries. Every model uses this plugin.
3. **Integration Test Suite** — Dedicated test per API endpoint that creates data in Org A, attempts to access from Org B token, asserts 403/empty response.
4. **Code Review Checklist** — Every PR must verify orgId filter presence on all database queries.
5. **Audit Logging** — Every read operation logs `organizationId` alongside `userId`; anomaly detection for cross-org access patterns.

**Verification Test:**
```typescript
describe('Tenant Isolation', () => {
  it('should not return Org B patients when queried with Org A token', async () => {
    const patientInOrgB = await createPatient(orgB._id);
    const res = await request(app)
      .get('/api/patients')
      .set('Authorization', `Bearer ${orgAToken}`);
    expect(res.body.data).not.toContainEqual(
      expect.objectContaining({ _id: patientInOrgB._id })
    );
  });
});
```

---

### R02 — Encryption Key Compromise

| Attribute | Detail |
|---|---|
| **Severity** | Critical — all patient PII decryptable |
| **Likelihood** | Low — requires server breach + env access |
| **Trigger** | MASTER_ENCRYPTION_KEY exposed via env dump, log, or source code |
| **Impact** | All org salts decryptable → all patient PII decryptable; catastrophic data breach |

**Root Cause Analysis:**
- Developer logs env object during debugging
- `.env` file committed to repository
- Server compromised via unrelated vulnerability, env file read

**Mitigation Layers:**
1. **Key Vault** — MASTER_ENCRYPTION_KEY stored in AWS KMS / HashiCorp Vault, not in `.env`. Retrieved at runtime.
2. **No Logging** — PII logging prevented by custom logger that redacts fields matching patterns.
3. **`.gitignore`** — `.env` and all credential files in `.gitignore`; pre-commit hook verifies.
4. **Key Rotation** — Quarterly key rotation procedure documented; old salts re-encrypted with new key.
5. **Access Audit** — All key access logged; alert on unusual access patterns.

**Catastrophic Failure Note:** If MASTER_ENCRYPTION_KEY is lost (not just compromised), ALL encrypted patient data becomes permanently unreadable. Key backup stored in physical secure location.

---

### R03 — Dynamic Form Formula Injection

| Attribute | Detail |
|---|---|
| **Severity** | Critical — arbitrary code execution on server |
| **Likelihood** | Low — `mathjs` is sandboxed; no `eval()` |
| **Trigger** | Malicious formula expression injected via form builder |
| **Impact** | Server compromise; data exfiltration; RCE |

**Root Cause Analysis:**
- Formula like `require('child_process').exec('rm -rf /')` injected
- Formula references external modules or filesystem

**Mitigation Layers:**
1. **Sandboxed Parser** — Use `mathjs` with restricted function set (only arithmetic, comparison, basic math). No `require()`, no file I/O, no network access.
2. **Formula Validation** — Zod schema validates formulas contain only allowed characters: `[0-9+\-*/().,field_\s]`.
3. **Field Reference Validation** — All `field_X` references validated against actual template field IDs before save.
4. **Timeout** — Formula evaluation times out after 5 seconds; kills the evaluation.
5. **Server Isolation** — PDF generation and formula evaluation run in isolated worker process with limited permissions.

---

## 3. High Risks

### R04 — Subscription Billing Miscalculation

| Attribute | Detail |
|---|---|
| **Severity** | High — financial loss; customer disputes |
| **Likelihood** | Medium — complex billing logic with multiple modes |
| **Trigger** | Per-user count wrong; period boundary error; duplicate invoice |
| **Impact** | Overcharging or undercharging organizations; revenue loss; contract disputes |

**Mitigation:**
- **Idempotency**: Check if invoice already exists for billing period before generating
- **Atomic Counts**: Per-user count uses `countDocuments` with exact date range in a single query
- **Reconciliation Report**: Generate daily reconciliation showing: org × mode × rate × usage × expected vs actual
- **Dry Run Mode**: Super Admin can trigger `POST /api/billing/run?dryRun=true` to preview without persisting
- **Approval Gate**: Invoices above $10,000 require Super Admin manual approval

**Pre-Coding Action:** Define exact billing period boundary rules:
- Monthly: billing on 1st of each month for previous month
- Yearly: billing on anniversary date
- Per-user: billing on 1st of month for previous month's visit count
- Lifetime: one-time invoice at onboarding

---

### R05 — Impersonation Privilege Escalation

| Attribute | Detail |
|---|---|
| **Severity** | High — unauthorized access across panels |
| **Likelihood** | Low — 15-min JWT; logged; restricted |
| **Trigger** | Impersonation token stolen; token used after expiry; SA impersonates another SA |
| **Impact** | Attacker gains owner/staff/customer access; data exfiltration |

**Mitigation:**
- **15-Minute Expiry**: Impersonation JWT has `exp: now + 15min`; no refresh
- **Single-Use Token**: Token invalidated on exit; cannot be reused
- **IP Binding (Optional)**: Token bound to Super Admin's IP
- **No Recursive Impersonation**: Impersonation tokens cannot be used to impersonate further
- **Banner**: Persistent visual indicator on every page; logs all actions under both accounts

---

### R06 — RBAC Permission Bypass

| Attribute | Detail |
|---|---|
| **Severity** | High — unauthorized module access |
| **Likelihood** | Low — middleware enforced; role aggregation tested |
| **Trigger** | New route added without RBAC middleware; permission check logic error |
| **Impact** | Staff accesses admin functions; doctor views HR data; etc. |

**Mitigation:**
- **Default-Deny**: RBAC middleware fails closed — if no permission rule matches, deny access
- **Route Registry**: Central route registry maps every API path to required permission (`{ module, subModule, action }`)
- **Integration Test**: Every API route has a test with a role that has NO permissions → asserts 403
- **Role Aggregation Tests**: Staff with Role A (read clinical) + Role B (write billing) → test both permissions work; test that write clinical still denied

---

### R07 — Phase 2 Scope Overload (CRITICAL RESOLUTION NEEDED)

| Attribute | Detail |
|---|---|
| **Severity** | High — schedule delay; quality degradation |
| **Likelihood** | High — Phase 2 grew from 12 to 30 tasks after PRD enhancement |
| **Trigger** | All new modules (Stays, Inventory, Procurement, HRMS Extended, Consultation Payments, Medical Dictionaries, Birth/Op reports) crammed into 3-week Phase 2 |
| **Impact** | Phase 2 extends from Week 7 to Week 10; Phase 3 delayed; overall timeline at risk |

**Resolution Required:**
1. **Option A — Extend Phase 2**: Add 2 weeks (total project: 15 weeks)
2. **Option B — Defer P2 modules to Phase 4**: Move Inventory/Procurement (M25) and partial HRMS (M26 payroll) to Phase 4
3. **Option C — Parallel Squads**: Staff squad starts Phase 3 work in Week 6 while Admin squad continues Phase 2 through Week 9

**Recommendation:** Option B + C. Keep admin core (RBAC, users, branches, hierarchy, attendance, leaves) in Phase 2. Defer Inventory/Procurement/Payroll to Phase 4. Start staff core in parallel in Week 7.

---

## 4. Medium Risks

### R08 — PDF Generation DoS

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | Large PDF generation requests block the event loop; multiple concurrent requests exhaust server resources. |
| **Mitigation** | Rate limit PDF endpoints (10/min per org). Queue large PDF jobs via Bull/Redis. 30s timeout. Puppeteer pool with max 5 concurrent instances. |

### R09 — OTP Delivery Failure

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | Twilio/SendGrid outage prevents patient login. |
| **Mitigation** | Dual provider (Twilio + SendGrid). Console log fallback in development. Retry with exponential backoff (3 attempts). Alert on provider failure rate > 5%. |

### R10 — Multi-Panel JWT Token Confusion

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | Super Admin token inadvertently used on Admin panel; Admin token used on Staff panel. Tokens carry different scopes. |
| **Mitigation** | Each panel's Express app validates `aud` (audience) claim in JWT: `aud: 'super-admin' | 'admin' | 'staff' | 'customer'`. Cross-panel tokens rejected. Impersonation tokens carry explicit `impersonatedBy` claim. |

### R11 — MongoDB Single Point of Failure

| Severity | High | Likelihood | Low |
|---|---|---|---|
| **Description** | Primary MongoDB instance fails; all panels go down. |
| **Mitigation** | MongoDB Atlas replica set with automatic failover. Connection string includes all replica members. Health check endpoint monitors connection. Regular backups (every 6 hours, retained 7 days). |

### R12 — Regulatory Non-Compliance (India/EU)

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | System deployed in India without ABDM compliance; EU without GDPR data processing agreement. |
| **Mitigation** | Modular compliance layer with per-org configuration flags. Legal review before deployment in new jurisdiction. ABDM integration designed (FHIR layer) but can be toggled off. |

### R13 — Dynamic Form Field Dependency Cycle

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | Field A depends on Field B which depends on Field A → infinite loop during formula evaluation. |
| **Mitigation** | Dependency graph validator runs on form save. Detects cycles using DFS. Rejects form with cycle error message. Maximum evaluation depth: 10 iterations. |

### R14 — Real-Time Bed Occupancy Consistency

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | Two staff members allocate the same bed simultaneously → double booking. |
| **Mitigation** | Optimistic concurrency control: bed allocation uses `findOneAndUpdate` with `{ status: 'available' }` condition. If status changed between read and write, update fails → retry with new status. WebSocket broadcasts status changes to all connected clients in same org. |

### R15 — Data Sharing Policy Performance

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | Cross-branch data sharing policies require complex query filtering; may slow down queries on large datasets. |
| **Mitigation** | Policy matrix cached in Redis (per org, invalidated on policy change). Branch ID array computed at request time: `allowedBranchIds = [ownBranchId, ...sharedBranchIds]`. Query: `{ branchId: { $in: allowedBranchIds } }`. MongoDB `$in` operator is efficient with indexes. |

---

## 5. Low Risks

### R16 — White-Label CSS Variable Injection

| Severity | Low | Likelihood | Low |
|---|---|---|---|
| **Description** | Malicious org admin sets primary color to transparent or injects CSS via theme settings. |
| **Mitigation** | Color picker input (not free-form text). Validate hex color format. Theme variables injected as CSS custom properties on `:root` — limited to predefined variable list. Content-Security-Policy prevents inline style injection. |

### R17 — Pharmacy Module Priority Misalignment

| Severity | Medium | Likelihood | Medium |
|---|---|---|---|
| **Description** | PRD marks Pharmacy as P1 but implementation plan has no dedicated pharmacy dispensing module; covered by Inventory module at P2. |
| **Mitigation** | Accept for v1: Inventory module covers medicine stock. Add pharmacy dispensing (M29) in Phase 4 if timeline permits. Document as known gap for v1. |

---

## 6. Technical Debt Risks

| ID | Debt | Impact if Unresolved | Resolution Timeline |
|---|---|---|---|
| TD01 | No Redis caching layer in v1 — all queries hit MongoDB directly | Performance degradation at >500 concurrent users | Must implement before production (Phase 5) |
| TD02 | No WebSocket for real-time — bed occupancy uses polling | 30s delay in occupancy status; higher server load | Upgrade path documented; acceptable for v1 |
| TD03 | PDF generation uses Puppeteer (heavy) — no lightweight fallback | Higher memory usage; slower cold starts | `pdfkit` as alternative; Puppeteer for complex templates only |
| TD04 | No database sharding — single MongoDB cluster | Scaling limit at ~10K concurrent users | Sharding strategy documented for >10K users |
| TD05 | No CDN for static assets — served from Express | Slower page loads for remote users | Add CDN (Cloudflare/CloudFront) before production |

---

## 7. Integration Risks

| Integration Point | Risk | Mitigation |
|---|---|---|
| **Firebase Remote Config** | Config fetch fails → Super Admin cannot log in | Cache last known config locally; fallback to hardcoded emergency credentials |
| **Twilio SMS** | API rate limit exceeded | Queue SMS requests; fail gracefully with "Try again in X minutes" |
| **SendGrid Email** | Emails marked as spam | DKIM/SPF configured; dedicated IP; warm-up period |
| **Monaco Editor** | Large bundle size (5MB+) | Lazy load Monaco only on template builder page; code split |
| **MongoDB Atlas** | Network latency from app server to Atlas | Same-region deployment; connection pooling; read preference: `nearest` |
| **FHIR API** | Schema changes break FHIR mappings | FHIR adapter pattern isolates internal schema from external API; versioned FHIR endpoints |

---

## 8. Security Threat Model

### 8.1 Threat Actors

| Actor | Motivation | Capability | Target |
|---|---|---|---|
| **External Attacker** | Financial gain; data theft | Medium | Patient PII; payment data |
| **Malicious Org Admin** | Competitor espionage | Low-Medium | Other org data; platform config |
| **Disgruntled Staff** | Revenge; data leak | Low | Patient data within own org |
| **Insider (Platform Team)** | Accidental or malicious | High | Encryption keys; all data |

### 8.2 Attack Surface

| Surface | Vector | Control |
|---|---|---|
| **Login Endpoints** | Brute force; credential stuffing | Rate limit: 5 attempts per IP per 15 min; account lockout after 10 failures |
| **OTP Endpoints** | OTP enumeration; replay | 5-min OTP expiry; 5 attempts max; rate limit resend (60s cooldown) |
| **API Endpoints** | Parameter tampering; IDOR | Zod validation on all inputs; orgId scoping; resource ownership verification |
| **File Uploads** | Malware upload; path traversal | Multer with file type allowlist; virus scanning (future); sanitized filenames |
| **PDF Generation** | HTML injection; SSRF | Sanitize template HTML; no external resource loading; isolated worker |
| **Impersonation** | Token theft; replay | 15-min expiry; single-use; logged; IP validation |

### 8.3 STRIDE Analysis (Top Threats)

| Threat Category | Threat | Mitigation |
|---|---|---|
| **Spoofing** | Fake JWT; impersonation without token | JWT signed with RS256; public key verification; token blacklist on logout |
| **Tampering** | Modify bill amount; alter clinical data | Audit trail on all mutations; checksums on critical financial data |
| **Repudiation** | Staff denies performing action | Immutable audit log with userId + timestamp + IP; no delete of audit records |
| **Information Disclosure** | API returns other org's data; error messages leak info | Tenant middleware; generic error messages in production; no stack traces in responses |
| **Denial of Service** | PDF generation flood; large file upload | Rate limiting; request size limits; queue system; timeout |
| **Elevation of Privilege** | Staff accesses admin functions via role manipulation | RBAC middleware; roles validated on every request; role changes audit-logged |

---

## 9. Pre-Coding Action Items

These items MUST be resolved before coding starts to prevent rework:

| # | Action | Owner | Priority |
|---|---|---|---|
| 1 | **Resolve Phase 2 scope** — Choose Option A, B, or C for Phase 2 overload (R07) | Architect + PM | **URGENT** |
| 2 | **Define billing period boundary rules** — Exact rules for monthly/yearly/per-user/lifetime billing cycles (R04) | PM + Architect | **URGENT** |
| 3 | **Add Admin appointment booking API routes** — `POST /api/appointments` for Admin panel (G01) | Architect | High |
| 4 | **Add Facility management API routes** — CRUD for hospital facilities in Admin panel (G02) | Architect | High |
| 5 | **Change per-user billing to count visits** — Not patient creations (G04) | Architect | High |
| 6 | **Add HDM field to visits collection** — History of Present Illness (G03) | Architect | Medium |
| 7 | **Add pharmacy dispensing module to Phase 4 scope** — Or document as v1 gap (G05) | PM | Medium |
| 8 | **Add COGS calculation to inventory sale logic** — (G06) | Architect | Low |
| 9 | **Rename consultation_payments to visit_payments** — Disambiguate from billing.paymentMethod (C01) | Architect | Low |
| 10 | **Add PatientAlertBanner organism component** — Per DESIGN.md gap D02 | Designer + Architect | Low |
| 11 | **Add ThemeProvider to architecture** — White-label CSS variable injection (D03) | Architect | Low |
| 12 | **Add Toggle.tsx to atoms list** — Per DESIGN.md §4.4 (D01) | Architect | Low |

---

> **Risk Analysis Complete.** All 17 risks cataloged with mitigation strategies. 12 pre-coding action items identified.  
> *Workflow:* PM ✅ → Designer ✅ → Architect ✅ → **Systems Analyst ✅** → **DBA** → Engineer → QA → Tech Lead
