# REMEDIATION ACTION PLAN: Medial ERP Software

> **Source Audit:** [COMPLIANCE_AUDIT_REPORT.md](COMPLIANCE_AUDIT_REPORT.md) — 2026-07-05
> **Baseline:** 33 compliance gaps across CDSCO, WHO, IT Act, DPDP Act, Print/Report, and Super Admin
> **Target:** Full regulatory readiness for Indian healthcare SaaS deployment
> **Architect:** Medical Software Compliance Remediation

---

## Executive Summary

This Remediation Action Plan provides **step-by-step technical solutions** for all 33 compliance gaps identified in the Medial ERP audit. The plan is structured in four priority tiers aligned to legal risk and regulatory submission readiness.

**Total estimated implementation effort:** 12 weeks (with a team of 2–3 developers + compliance consultant)
**Critical path:** PII encryption → Consent management → CERT-In reporting → Cookie-based auth → Input validation → GST invoicing (6 items, ~3 weeks)
**Most expensive dependency:** ABDM Sandbox integration (requires API key registration, FHIR R4 data mapping — ~2 weeks alone)

The remediation follows a **"Secure First, Then Comply, Then Certify"** approach:
1. **Weeks 1–2 (Critical):** Close all legal/regulatory breaches that could incur penalties
2. **Weeks 3–6 (High):** Build documentation, standards compliance, and audit-ready posture
3. **Weeks 7–10 (Medium):** Integrate national health infrastructure (ABDM), international standards
4. **Weeks 11–12 (Validation):** Penetration testing, UAT, regulatory validation dry-run

---

## Priority 1: CRITICAL FIXES — Legal/Regulatory Breaches

> **Timeline:** Weeks 1–2 | **Effort:** ~120 developer-hours | **Risk if delayed:** DPDP Act penalties (up to ₹250 Cr), IT Act §43A compensation liability, GST non-compliance fines

---

### Gap C1: Patient PII Stored in Plaintext

- **Audit Ref:** SEC-02, DPDP-02
- **Regulation Violated:** IT Act §43A (Compensation for failure to protect data), DPDP Act §6(5) (Secure storage)
- **Root Cause:** Patient, Employee, and User models were built without encryption hooks. Only Organization.salt has AES-256-GCM encryption. The shared encryption utility exists but was never applied to tenant PII models.
- **Severity:** 🔴 CRITICAL — Plaintext PII in database = immediate legal liability upon first patient record

#### Fix — Step-by-Step Technical Solution

**Step 1: Create Mongoose Encryption Plugin** (`server/src/shared/models/plugins/encryption.plugin.ts`)

```typescript
import { Schema } from 'mongoose';
import crypto from 'crypto';

interface EncryptionOptions {
  fields: string[];                    // Fields to encrypt (AES-256-GCM)
  searchableFields?: string[];         // Fields to hash (SHA-256 + org salt)
  masterKey: string;                   // MASTER_ENCRYPTION_KEY from env
}

export function encryptionPlugin(schema: Schema, options: EncryptionOptions) {
  const { fields, searchableFields = [], masterKey } = options;

  // Derive per-org encryption key from org salt + master key
  function deriveKey(orgSalt: string): Buffer {
    return crypto.pbkdf2Sync(masterKey, orgSalt, 100000, 32, 'sha256');
  }

  // Encrypt field value with AES-256-GCM
  function encryptField(text: string, orgSalt: string): string {
    const key = deriveKey(orgSalt);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const authTag = cipher.getAuthTag();
    // Store as: iv:authTag:ciphertext (all hex)
    return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
  }

  // Decrypt field value
  function decryptField(ciphertext: string, orgSalt: string): string {
    const [ivHex, tagHex, encrypted] = ciphertext.split(':');
    const key = deriveKey(orgSalt);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  // Hash field for searchability (SHA-256 + org salt)
  function hashField(text: string, orgSalt: string): string {
    return crypto.createHash('sha256').update(text + orgSalt).digest('hex');
  }

  // Pre-save hook: encrypt sensitive fields
  schema.pre('save', async function (next) {
    const org = await require('../organization.model').Organization
      .findById(this.organizationId).select('salt').lean();
    const orgSalt = org?.salt || masterKey;

    for (const field of fields) {
      if (this[field] && typeof this[field] === 'string' && !this[field].includes(':')) {
        this[field] = encryptField(this[field], orgSalt);
      }
    }
    for (const field of searchableFields) {
      if (this[field] && !this[`${field}Hash`]) {
        this[`${field}Hash`] = hashField(this[field].toLowerCase(), orgSalt);
      }
    }
    next();
  });

  // Post-find hooks: decrypt for read operations
  schema.post('find', async function (docs: any[]) {
    for (const doc of docs) {
      if (!doc.organizationId) continue;
      const org = await require('../organization.model').Organization
        .findById(doc.organizationId).select('salt').lean();
      const orgSalt = org?.salt || masterKey;
      for (const field of fields) {
        if (doc[field] && doc[field].includes(':')) {
          try { doc[field] = decryptField(doc[field], orgSalt); } catch { /* keep encrypted */ }
        }
      }
    }
  });

  // NEVER log decrypted values
  schema.set('validateBeforeSave', true);
}
```

**Step 2: Apply Plugin to Patient Model** (`server/src/shared/models/patient.model.ts`)

Apply the plugin to encrypt: `firstName`, `lastName`, `email`, `phone`, `address.street`, `address.city`, `address.state`, `emergencyContact.name`, `emergencyContact.phone`.
Hash for search: `firstName`, `lastName`, `phone`, `email`.

**Step 3: Apply Plugin to Employee and User Models**

Same pattern — encrypt PII fields, hash searchable fields.

**Step 4: Update Existing Data**

Create migration script (`server/migrations/003_encrypt_existing_pii.ts`):
```typescript
// Iterate all existing patients, employees, users
// For each: read plaintext → encrypt → save (trigger pre-save hook)
// Log count of records encrypted
// Verify: spot-check 5% of records by decrypting and comparing
```

**Step 5: Update Search Queries**

Replace `{ $regex: search }` in patient/employee search with hash-based lookup:
```typescript
// Before: { firstName: { $regex: search, $options: 'i' } }
// After:  { firstNameHash: hashField(search.toLowerCase(), orgSalt) }
```

- **Success Criteria:**
  - MongoDB dump shows encrypted blobs in PII fields (not readable plaintext)
  - Search by patient name/phone/email still works via hash lookup
  - `npm test` — all existing tests pass
  - Penetration test: database access without app layer shows only encrypted data
- **Estimated Effort:** HIGH (40 hours) | **Dependencies:** MASTER_ENCRYPTION_KEY env var must be set and secured
- **Implementation Order:** 1 → Create plugin → 2 → Apply to Patient → 3 → Apply to Employee/User → 4 → Migration → 5 → Search update

---

### Gap C2: No Consent Management Module

- **Audit Ref:** DPDP-01
- **Regulation Violated:** DPDP Act §5 (Informed consent), §9 (Consent for children's data)
- **Root Cause:** Consent management was not in the original MVP scope. Patient registration captures demographics but has no legal consent layer.
- **Severity:** 🔴 CRITICAL — Processing personal data without consent is the core violation under DPDP Act

#### Fix — Step-by-Step Technical Solution

**Step 1: Create ConsentRecord Model** (`server/src/shared/models/consent-record.model.ts`)

```typescript
const ConsentRecordSchema = new Schema({
  patientId: { type: ObjectId, ref: 'Patient', required: true },
  consentVersion: { type: String, required: true },    // e.g., "v1.0-2026-07-05"
  purposes: [{                                         // Granular purposes
    purposeId: String,                                 // e.g., "treatment", "billing", "analytics"
    purposeDescription: String,
    granted: Boolean,
    grantedAt: Date,
    expiresAt: Date,                                   // Consent expiry
  }],
  thirdPartySharing: [{
    partyName: String,
    partyType: String,                                 // "insurance", "referral", "research"
    dataShared: [String],                              // Fields shared
    granted: Boolean,
    grantedAt: Date,
  }],
  noticeProvided: { type: Boolean, default: false },   // Privacy notice shown
  noticeVersion: String,                               // Version of notice shown
  consentGivenBy: {                                     // Who gave consent
    type: String, enum: ['patient', 'guardian', 'legal_representative'],
    required: true,
  },
  guardianName: String,                                // If consent by guardian
  guardianRelation: String,
  guardianVerified: Boolean,                           // Age/identity verified
  ipAddress: String,
  userAgent: String,
  withdrawal: {                                        // Consent withdrawal
    withdrawn: Boolean, default: false,
    withdrawnAt: Date,
    withdrawalReason: String,
  },
  auditLog: [{
    action: String,                                    // 'granted', 'withdrawn', 'updated', 'expired'
    timestamp: Date,
    performedBy: ObjectId,
    details: String,
  }],
}, { timestamps: true });
```

**Step 2: Add Consent UI to Patient Registration** (Admin & Customer panels)

- Add consent checkboxes to patient registration form:
  ```
  ☐ I consent to the use of my personal data for treatment and clinical care (Required)
  ☐ I consent to the use of my data for billing and insurance processing (Required)
  ☐ I consent to anonymized data use for hospital analytics (Optional)
  ☐ I consent to sharing my data with referring doctors (Optional)
  ☐ I consent to receiving appointment reminders via SMS/WhatsApp (Optional)
  ```
- Display privacy notice as a collapsible section above checkboxes
- Link to full privacy policy document

**Step 3: Add Consent Withdrawal Workflow** (Customer panel)

- "My Consents" page at `/profile/consents`
- Toggle switches for each consent purpose
- Withdrawal confirmation modal: "Are you sure? Withdrawing consent for [purpose] may affect [consequence]."
- Log all consent changes to auditLog

**Step 4: Add Parental Consent for Minors**

- Date of birth validation: if patient < 18, require guardian fields
- Guardian name, relationship, contact number
- Checkbox: "I confirm I am the legal guardian of this patient and consent to data processing on their behalf"
- Transition workflow: at age 18, notify patient to re-consent as adult

**Step 5: Consent API Endpoints**

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/consents` | Record new consent |
| GET | `/api/consents/:patientId` | Get patient's consent status |
| PUT | `/api/consents/:patientId` | Update consent (add/remove purposes) |
| POST | `/api/consents/:patientId/withdraw` | Withdraw consent |
| GET | `/api/consents/:patientId/history` | Consent audit trail |

- **Success Criteria:**
  - No patient record can be created without consent checkboxes checked
  - Consent withdrawal triggers data processing restriction within 24 hours
  - All consent actions appear in immutable audit log
  - Privacy notice is accessible in Hindi and English
- **Estimated Effort:** HIGH (35 hours) | **Dependencies:** C1 (PII encryption must be done first — consent references PII)
- **Implementation Order:** 1 → Create model → 2 → Add to registration → 3 → Withdrawal UI → 4 → Parental consent → 5 → API endpoints

---

### Gap C3: CERT-In 6-Hour Breach Notification

- **Audit Ref:** CERT-01
- **Regulation Violated:** IT Act §70B, CERT-In Directions 2022 (Circular No. 24/2022)
- **Root Cause:** No incident detection, no reporting workflow, no designated CISO
- **Severity:** 🔴 CRITICAL — Failure to report within 6 hours is a criminal offense under §70B

#### Fix — Step-by-Step Technical Solution

**Step 1: Create SecurityIncident Model** (`server/src/shared/models/security-incident.model.ts`)

```typescript
const SecurityIncidentSchema = new Schema({
  incidentId: { type: String, unique: true },       // INC-YYYYMMDD-NNN
  incidentType: {                                    // CERT-In categories
    type: String,
    enum: [
      'data_breach', 'unauthorized_access', 'malware_ransomware',
      'phishing', 'dos_ddos', 'website_defacement',
      'insider_threat', 'cloud_service_compromise', 'other'
    ],
  },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
  status: { type: String, enum: ['detected', 'investigating', 'contained', 'remediated', 'reported', 'closed'] },
  detectedAt: Date,                                  // When detected
  reportedToCERTIn: {                                // CERT-In reporting
    reported: Boolean,
    reportedAt: Date,
    reportReference: String,                         // CERT-In acknowledgment number
    within6Hours: Boolean,                           // SLA met?
  },
  affectedSystems: [String],
  affectedDataSubjects: {                             // For DPDP notification
    count: Number,
    notified: Boolean,
    notifiedAt: Date,
  },
  description: String,
  remediation: String,
  rootCauseAnalysis: String,
  designatedContact: {                               // CISO/DPOC
    name: String,
    email: String,
    phone: String,
    role: String,                                    // 'CISO' | 'DPO' | 'Security Officer'
  },
  timeline: [{                                       // Incident timeline
    timestamp: Date,
    action: String,
    performedBy: String,
  }],
}, { timestamps: true });
```

**Step 2: Implement Automated Incident Detection**

Create `server/src/shared/services/incident-detection.service.ts`:

```typescript
class IncidentDetectionService {
  // Monitor failed login attempts — threshold: 20 failures in 5 min from same IP
  async detectBruteForce(ip: string, failures: number): Promise<void> {
    if (failures >= 20) this.createIncident('unauthorized_access', 'high', { ip, failures });
  }

  // Monitor unusual data access — threshold: 5x normal query volume
  async detectUnusualAccess(userId: string, queryCount: number, baseline: number): Promise<void> {
    if (queryCount > baseline * 5) this.createIncident('unauthorized_access', 'medium', { userId, queryCount, baseline });
  }

  // Monitor MongoDB connection failures — potential intrusion
  async detectDatabaseAnomaly(errorType: string): Promise<void> {
    if (['ECONNREFUSED', 'AuthenticationFailed'].includes(errorType)) {
      this.createIncident('cloud_service_compromise', 'critical', { errorType });
    }
  }

  private async createIncident(type, severity, details) {
    const incident = await SecurityIncident.create({
      incidentId: `INC-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Date.now()%1000}`,
      incidentType: type, severity, detectedAt: new Date(),
      designatedContact: { name: process.env.CISO_NAME, email: process.env.CISO_EMAIL, phone: process.env.CISO_PHONE, role: 'CISO' },
      timeline: [{ timestamp: new Date(), action: 'incident_detected', performedBy: 'automated_detection' }],
    });
    // Trigger alerts
    await this.sendAlerts(incident);
  }

  private async sendAlerts(incident) {
    // Email to CISO
    await emailService.send({
      to: process.env.CISO_EMAIL,
      subject: `SECURITY INCIDENT: ${incident.incidentType} — ${incident.severity}`,
      body: `Incident ${incident.incidentId} detected at ${incident.detectedAt}. Action required within 6 hours per CERT-In Directions.`,
    });
    // SMS to CISO if critical
    if (incident.severity === 'critical') {
      await smsService.send({ to: process.env.CISO_PHONE, body: `CRITICAL: Security incident ${incident.incidentId}. Check email immediately.` });
    }
  }
}
```

**Step 3: CERT-In Reporting Workflow**

Create `server/src/shared/services/cert-in-reporting.service.ts`:

```typescript
class CERTInReportingService {
  // CERT-In incident reporting template (Annexure format)
  generateReport(incident: SecurityIncident): string {
    return `
CERT-In Incident Report
=======================
1. Incident Reference: ${incident.incidentId}
2. Date & Time of Occurrence: ${incident.detectedAt.toISOString()}
3. Type of Incident: ${incident.incidentType}
4. Severity: ${incident.severity}
5. Affected Systems: ${incident.affectedSystems.join(', ')}
6. Brief Description: ${incident.description}
7. Actions Taken: ${incident.remediation || 'Under investigation'}
8. Designated Point of Contact:
   Name: ${incident.designatedContact.name}
   Email: ${incident.designatedContact.email}
   Phone: ${incident.designatedContact.phone}
9. Estimated Impact: ${incident.affectedDataSubjects.count} data subjects potentially affected
10. Reported By: ${incident.designatedContact.name}, ${incident.designatedContact.role}
11. Report Timestamp: ${new Date().toISOString()}
    `.trim();
  }

  // Submit to CERT-In via email (per CERT-In Directions)
  async reportToCERTIn(incident: SecurityIncident): Promise<void> {
    const report = this.generateReport(incident);
    await emailService.send({
      to: 'incident@cert-in.org.in',
      cc: [process.env.CISO_EMAIL, process.env.LEGAL_COUNSEL_EMAIL],
      subject: `Security Incident Report — ${incident.incidentId} — ${incident.incidentType}`,
      body: report,
      priority: 'high',
    });
    incident.reportedToCERTIn = { reported: true, reportedAt: new Date(), reportReference: `EMAIL-${Date.now()}` };
    incident.reportedToCERTIn.within6Hours = (Date.now() - incident.detectedAt.getTime()) <= 6 * 60 * 60 * 1000;
    await incident.save();
  }

  // Escalation matrix — remind every hour until reported
  async escalationCheck(): Promise<void> {
    const unreported = await SecurityIncident.find({
      'reportedToCERTIn.reported': false,
      detectedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });
    for (const incident of unreported) {
      const hoursElapsed = (Date.now() - incident.detectedAt.getTime()) / 3600000;
      if (hoursElapsed >= 1 && hoursElapsed < 6) {
        await this.sendReminder(incident, 'reminder');
      } else if (hoursElapsed >= 6) {
        await this.sendReminder(incident, 'overdue_escalation');
      }
    }
  }
}
```

**Step 4: Designate CISO Role**

- Add `CISO_NAME`, `CISO_EMAIL`, `CISO_PHONE` to environment variables
- Display CISO contact in all panel footers
- Register CISO as CERT-In Point of Contact on `cert-in.org.in`

- **Success Criteria:**
  - Simulated breach (20 rapid failed logins) triggers incident creation within 30 seconds
  - Email to CISO sent within 1 minute of detection
  - CERT-In report generated within 5 minutes of CISO acknowledgment
  - Escalation reminder sent at 1-hour mark if unreported
- **Estimated Effort:** HIGH (30 hours) | **Dependencies:** Email service (SMTP config), SMS service (Twilio or equivalent), CISO designation
- **Implementation Order:** 1 → Model → 2 → Detection → 3 → Reporting workflow → 4 → CISO designation

---

### Gap C4: JWT in localStorage (XSS-Vulnerable Token Storage)

- **Audit Ref:** SEC-01
- **Regulation Violated:** IT Act §43A (Reasonable security practices), OWASP A07:2021
- **Root Cause:** All 4 panels store JWT in `localStorage`, which is readable by any JavaScript on the same origin. An XSS vulnerability in any dependency can steal tokens.
- **Severity:** 🔴 CRITICAL — Session hijacking risk across all panels

#### Fix — Step-by-Step Technical Solution

**Step 1: Backend — Set JWT as HttpOnly Cookie**

Modify auth controllers to set cookie alongside JSON response:

```typescript
// In adminAuthController.login():
res.cookie('admin_token', token, {
  httpOnly: true,        // Not accessible via JavaScript
  secure: true,          // HTTPS only in production
  sameSite: 'strict',    // CSRF protection
  maxAge: 8 * 60 * 60 * 1000,  // 8 hours
  path: '/',
});
// Keep JSON response for backward compatibility during migration
res.json({ success: true, data: { token, user } });
```

**Step 2: Backend — Token Refresh Endpoint**

```typescript
// POST /api/auth/refresh
app.post('/api/auth/refresh', async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  if (!refreshToken) return res.status(401).json({ success: false });
  // Validate refresh token, issue new access token
  const newToken = jwt.sign({ ...payload }, JWT_SECRET, { expiresIn: '8h' });
  res.cookie('admin_token', newToken, cookieOptions);
  res.json({ success: true });
});
```

**Step 3: Frontend — Update Axios Interceptor**

```typescript
// packages/admin/src/api/client.ts
apiClient.interceptors.request.use((config) => {
  // No longer read from localStorage — cookies sent automatically
  // But include CSRF token header if using CSRF protection
  const csrfToken = getCsrfToken(); // from meta tag or cookie
  if (csrfToken) config.headers['X-CSRF-Token'] = csrfToken;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    if (err.response?.status === 401 && !err.config._retry) {
      err.config._retry = true;
      // Try refreshing the token
      await apiClient.post('/auth/refresh');
      return apiClient(err.config); // Retry original request
    }
    if (err.response?.status === 401) {
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
```

**Step 4: Remove localStorage Token Storage**

- Remove all `localStorage.setItem('admin_token', ...)` calls from stores
- Remove all `localStorage.getItem('admin_token')` from API clients
- Update Zustand auth stores to use in-memory state only (token refreshed from cookie on reload)

- **Success Criteria:**
  - Browser DevTools > Application > Cookies shows `admin_token` with HttpOnly ✓
  - `localStorage.getItem('admin_token')` returns `null`
  - `document.cookie` in console does NOT show the token (HttpOnly hides it)
  - Playwright tests pass with cookie-based auth (use `page.context().addCookies()` for test setup)
- **Estimated Effort:** MEDIUM (20 hours) | **Dependencies:** All 4 panels' auth flow changed; Playwright test suite updated
- **Implementation Order:** Admin panel first → Staff → SA → Customer (each independently testable)

---

### Gap C5: Missing Input Validation on All Routes

- **Audit Ref:** SEC-03
- **Regulation Violated:** IT Act §43A, OWASP A03:2021 (Injection)
- **Root Cause:** Routes accept `req.body` directly without Zod schema validation. Login, patient create, and billing routes are vulnerable to NoSQL injection.
- **Severity:** 🔴 CRITICAL — NoSQL injection can bypass authentication

#### Fix — Step-by-Step Technical Solution

**Step 1: Create Shared Validation Schemas** (`server/src/shared/validation/schemas.ts`)

```typescript
import { z } from 'zod';

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email format').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
}).strict(); // Reject unknown fields

export const patientCreateSchema = z.object({
  firstName: z.string().min(1).max(100).regex(/^[a-zA-Z\s'-]+$/, 'Invalid name characters'),
  lastName: z.string().min(1).max(100).regex(/^[a-zA-Z\s'-]+$/, 'Invalid name characters'),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format').optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian mobile number').optional(),
  email: z.string().email().optional(),
  address: z.object({
    street: z.string().max(500).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
  }).optional(),
  emergencyContact: z.object({
    name: z.string().max(100).optional(),
    relationship: z.string().max(50).optional(),
    phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
  }).optional(),
}).strict();

// ... similar schemas for: appointmentCreate, billingInvoice, drugCreate, labTestOrder, etc.
```

**Step 2: Create Validation Middleware** (`server/src/shared/middleware/validate.ts`)

```typescript
import { ZodSchema } from 'zod';

export function validate(schema: ZodSchema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: result.error.issues.map(i => ({
            field: i.path.join('.'),
            message: i.message,
          })),
        },
      });
    }
    req.body = result.data; // Use sanitized data
    next();
  };
}
```

**Step 3: Apply to All Routes**

```typescript
// BEFORE:
app.post('/api/auth/login', authRateLimiter, (req, res) => controller.login(req, res));
// AFTER:
app.post('/api/auth/login', authRateLimiter, validate(loginSchema), (req, res) => controller.login(req, res));

// Apply to every POST/PUT/PATCH route in all 4 panels
app.post('/api/patients', authMiddleware('admin'), validate(patientCreateSchema), (req, res) => ...);
app.post('/api/appointments', authMiddleware('admin'), validate(appointmentCreateSchema), (req, res) => ...);
```

- **Success Criteria:**
  - Sending `{ email: { "$gt": "" }, password: "anything" }` returns 400 with validation error
  - Sending `{ "__proto__": { "isAdmin": true } }` returns 400
  - All existing Playwright tests pass (tests already send valid data)
  - `npm test` — validation test suite: 20+ test cases covering NoSQL injection, XSS payloads, malformed input
- **Estimated Effort:** HIGH (25 hours) | **Dependencies:** Zod package (already available in monorepo)
- **Implementation Order:** Auth routes first (highest risk) → Patient → Billing → Pharmacy → All remaining routes

---

### Gap C6: GST Invoice Non-Compliance

- **Audit Ref:** BILLING-01
- **Regulation Violated:** CGST Act 2017 §31 (Tax invoice requirements)
- **Root Cause:** Billing invoice model lacks GST-required fields: HSN/SAC codes, GSTIN, CGST/SGST/IGST breakup
- **Severity:** 🔴 CRITICAL — GST non-compliant invoices are invalid; input tax credit denied; penalties under §122

#### Fix — Step-by-Step Technical Solution

**Step 1: Extend Organization Model** (`server/src/shared/models/organization.model.ts`)

```typescript
gstDetails: {
  gstin: String,          // 15-char GSTIN (e.g., 27AABCT1234C1Z5)
  registeredState: String, // State of registration (determines CGST+SGST vs IGST)
  hsnSacCode: String,     // Default HSN/SAC for services
  invoiceSeries: String,  // e.g., "MHS/INV/"
  pan: String,            // For TDS
  tan: String,            // For TDS
}
```

**Step 2: Redesign BillingInvoice Schema**

```typescript
const BillingInvoiceSchema = new Schema({
  // ... existing fields ...
  invoiceNumber: { type: String, unique: true },  // GST series: MHS/INV/2026-07/001
  invoiceDate: Date,
  placeOfSupply: String,                          // State name
  gstDetails: {
    hospitalGstin: String,
    patientGstin: String,                         // Optional — for B2B invoices
    reverseCharge: { type: Boolean, default: false },
  },
  lineItems: [{
    description: String,
    hsnSacCode: String,                           // HSN for goods, SAC for services
    quantity: Number,
    unit: String,
    unitPrice: Number,
    taxableValue: Number,
    cgstRate: Number,                             // e.g., 2.5 or 6
    sgstRate: Number,
    igstRate: Number,                             // For inter-state
    cgstAmount: Number,
    sgstAmount: Number,
    igstAmount: Number,
    totalAmount: Number,                          // taxableValue + tax
  }],
  taxSummary: {
    totalTaxableValue: Number,
    totalCgst: Number,
    totalSgst: Number,
    totalIgst: Number,
    grandTotal: Number,                           // Rounded to nearest rupee
    amountInWords: String,                        // e.g., "Rupees One Thousand Five Hundred Only"
  },
  // ... payment fields ...
});
```

**Step 3: GST Calculation Logic** (`server/src/shared/services/gst-calculator.service.ts`)

```typescript
class GstCalculator {
  calculate(
    lineItems: Array<{ amount: number; hsnSacCode: string }>,
    hospitalState: string,
    patientState: string
  ): TaxSummary {
    const isInterState = hospitalState !== patientState;
    const taxRate = this.getTaxRate(lineItems[0].hsnSacCode); // e.g., 5% or 12% or 18%

    if (isInterState) {
      // IGST only
      return { igstRate: taxRate, cgstRate: 0, sgstRate: 0, igstAmount: amount * taxRate / 100 };
    } else {
      // CGST + SGST (split equally)
      const half = taxRate / 2;
      return { igstRate: 0, cgstRate: half, sgstRate: half, cgstAmount: amount * half / 100, sgstAmount: amount * half / 100 };
    }
  }
}
```

**Step 4: GST-Compliant Invoice Template** (Update template #9 — Invoice)

Add all mandatory fields to the invoice print template:
- Hospital GSTIN + invoice series + serial number
- Patient GSTIN (if B2B)
- HSN/SAC code per line item
- CGST + SGST (intra-state) or IGST (inter-state) breakup
- Place of supply
- Total in words
- Digital signature / QR code for e-invoicing

- **Success Criteria:**
  - Generate test invoice → verify all 16 GST mandatory fields present
  - Intra-state invoice shows CGST+SGST breakup correctly
  - Inter-state invoice shows IGST only
  - Invoice number follows GST series format: `MHS/INV/YYYY-MM/NNN`
  - Tax calculation verified by external GST practitioner
- **Estimated Effort:** HIGH (25 hours) | **Dependencies:** Organization GSTIN must be registered; GST rate schedule for HSN/SAC codes
- **Implementation Order:** 1 → Extend Organization model → 2 → Redesign Invoice schema → 3 → Calculator service → 4 → Template update

---

### Gap C7: Clinical Report Disclaimers Missing

- **Audit Ref:** PRINT-01
- **Regulation Violated:** CDSCO guidance, NABH quality standards, MCI Code of Ethics
- **Root Cause:** PDF service templates lack mandatory disclaimers and doctor identification
- **Severity:** 🔴 CRITICAL — Clinical reports without disclaimers create medical liability

#### Fix — Step-by-Step Technical Solution

**Step 1: Add Mandatory Disclaimers to Default Template**

Update `pdf.service.ts` default template to include:

```html
<div class="disclaimer" style="border: 1px solid #ccc; padding: 8px; margin-top: 20px; font-size: 11px; color: #666;">
  <p><strong>Disclaimer:</strong></p>
  <ul>
    <li>This report is generated for clinical documentation support and should be reviewed by a qualified medical practitioner.</li>
    <li>Laboratory/Radiology values flagged as out-of-range require clinical correlation. Do not use for standalone diagnostic decision-making.</li>
    <li>Report verified by: Dr. {{doctorName}} | Registration No: {{doctorRegNo}} | State Medical Council: {{doctorCouncil}}</li>
    <li>Report generated on: {{date}} | Report ID: {{reportId}} | This is a computer-generated document.</li>
  </ul>
</div>
```

**Step 2: Add Doctor Model Fields**

```typescript
// server/src/shared/models/doctor.model.ts — add:
registrationNumber: String,  // MCI/State Medical Council registration number
registrationCouncil: String, // e.g., "Maharashtra Medical Council"
registrationYear: Number,
qualification: String,       // e.g., "MBBS, MD (General Medicine)"
digitalSignature: String,    // URL to uploaded signature image
```

**Step 3: Add Print Audit Logging**

```typescript
// In pdf.service.ts — log every print:
await AuditLog.create({
  userId: req.user.userId,
  organizationId: req.user.organizationId,
  action: 'print_report',
  entityType: 'report',
  entityId: reportId,
  details: {
    reportType: templateType,
    patientId: patientId,
    printedAt: new Date(),
    ipAddress: req.ip,
  },
});
```

**Step 4: Update All 14 Templates**

Apply disclaimer section and doctor registration fields to every clinical template (Prescription, Lab Report, Discharge Summary, Operation Report, Birth Certificate, Medical Certificate, Referral Letter).

- **Success Criteria:**
  - Every clinical printout includes: disclaimer, doctor registration number, report ID, timestamp
  - Print audit log records: who printed, what, when, from which IP
  - 14 templates verified for disclaimer inclusion
- **Estimated Effort:** MEDIUM (12 hours) | **Dependencies:** Doctor model extended with registration fields
- **Implementation Order:** All 14 templates can be updated in parallel

---

### Gap C8: Designate Statutory Roles

- **Audit Ref:** ROLE-01
- **Regulation Violated:** IT Act §70B (CISO), IT Rules 2021 (Grievance Officer), DPDP Act §10 (DPO for Significant Data Fiduciaries)
- **Root Cause:** No statutory roles assigned in platform or organization
- **Severity:** 🔴 CRITICAL — Operating without statutory officers is a standalone violation

#### Fix — Step-by-Step

**Step 1: Add Statutory Roles to Organization Model**

```typescript
statutoryOfficers: {
  ciso: { name: String; email: String; phone: String; appointedAt: Date },
  grievanceOfficer: { name: String; email: String; phone: String; appointedAt: Date },
  dataProtectionOfficer: { name: String; email: String; phone: String; appointedAt: Date },
}
```

**Step 2: Display in All Panel Footers**

```html
<footer>
  <p>Grievance Officer: {{grievanceOfficer.name}} | {{grievanceOfficer.email}} | {{grievanceOfficer.phone}}</p>
  <p>Data Protection Officer: {{dpo.name}} | {{dpo.email}}</p>
</footer>
```

**Step 3: Publish on Login Page**

Display Grievance Officer and DPO contact details on all login pages (visible before authentication).

- **Success Criteria:** All 4 login pages show officer contacts; footer present on all authenticated pages
- **Estimated Effort:** LOW (4 hours) | **Dependencies:** Actual individuals must be designated
- **Implementation Order:** Add fields → Add UI → Publish

---

## Priority 2: HIGH PRIORITY FIXES — Audit Must-Haves

> **Timeline:** Weeks 3–6 | **Effort:** ~200 developer-hours | **Risk if delayed:** Failed regulatory audit, inability to obtain CDSCO license or NABH accreditation

---

### Gap H1: Formal SRS Document (IEC 62304 §5.1)

- **Fix:** Create `docs/SRS.md` with: functional requirements (per module), performance requirements, interface requirements (API specs), security requirements, safety requirements, traceability matrix
- **Template:** Use IEEE 830-1998 SRS template structure
- **Success Criteria:** SRS reviewed by external regulatory consultant; all requirements traced to design and tests
- **Effort:** HIGH (30 hours) | **Dependencies:** Existing PRD provides baseline content

### Gap H2: Formal SDS Document (IEC 62304 §5.2)

- **Fix:** Create `docs/SDS.md` with: architecture diagram (C4 model), module decomposition, database design, API design, security architecture, deployment architecture
- **Template:** Use ISO 42010 architecture description framework
- **Success Criteria:** SDS maps every SRS requirement to an implementation component
- **Effort:** HIGH (25 hours) | **Dependencies:** SRS must be completed first

### Gap H3: ISO 14971 Risk Management File

- **Fix:** Create `docs/RISK_MANAGEMENT_FILE.md` with:
  - Hazard identification per module (use FMEA methodology)
  - Risk estimation (severity × probability matrix)
  - Risk control measures
  - Residual risk evaluation
  - Risk/benefit analysis
- **Template:** ISO 14971 Annex C (Hazard identification questions for medical devices)
- **Success Criteria:** All identified hazards have risk controls documented and verified
- **Effort:** HIGH (20 hours) | **Dependencies:** Requires clinical domain expertise

### Gap H4: Apply RBAC to All Routes

- **Fix:** Audit all routes in all 4 panels; add `requirePermission(module, subModule, action)` to every route not yet protected; update the route registry audit script
- **Success Criteria:** Every route has an associated permission check; unauthorized access returns 403
- **Effort:** MEDIUM (15 hours) | **Dependencies:** Permission matrix must be finalized

### Gap H5: Digital Signatures on Clinical Documents

- **Fix:** Integrate Aadhaar eSign API or DSC-based signing for: prescription authentication, lab result verification, clinical note signing
- **Implementation:**
  ```typescript
  // Replace boolean 'signed' flag with cryptographic signature
  const signature = await eSignService.sign({
    documentHash: crypto.createHash('sha256').update(documentContent).digest('hex'),
    aadhaarNumber: doctor.aadhaarNumber,
    consentToken: consentOTP,
  });
  clinicalNote.signature = { hash: signature.hash, algorithm: 'SHA256withRSA', signedAt: new Date(), signedBy: doctor._id };
  ```
- **Success Criteria:** Signed documents show "Digitally Signed by Dr. [Name]" with verification QR code
- **Effort:** HIGH (25 hours) | **Dependencies:** eSign service provider (e.g., eMudhra, NSDL); Aadhaar linking for doctors

### Gap H6: Batch-Level Traceability in Drug Model

- **Fix:** Extend Drug model with: `batchNumber`, `manufacturingDate`, `expiryDate`, `mrp`, `manufacturerName`, `storageConditions`, `schedule` (H/H1/X/G)
- **Add batch recall workflow:** Status field (active/quarantined/recalled), recall reason, recall date, affected batch notification
- **Success Criteria:** Every drug record has batch traceability; batch recall action propagates to pharmacy inventory
- **Effort:** MEDIUM (10 hours)

### Gap H7: TDS Section 194J Logic

- **Fix:** Add TDS computation to consultation payment recording:
  ```typescript
  const TDS_RATE_194J = 0.10; // 10% on professional fees
  const TDS_THRESHOLD = 30000; // No TDS if annual payment < ₹30,000
  const tdsAmount = annualPayment > TDS_THRESHOLD ? paymentAmount * TDS_RATE_194J : 0;
  ```
- **Add to Organization model:** PAN, TAN for TDS filing
- **Success Criteria:** Form 26Q can be generated from consultation payment data
- **Effort:** LOW (8 hours)

### Gap H8: Data Retention Policy with Automated Purging

- **Fix:** Define retention schedule:
  - Patient records: 10 years post-last-visit (MCI Code of Ethics)
  - Billing records: 8 years (Income Tax Act)
  - Audit logs: 7 years (IT Act)
  - Consent records: 5 years post-withdrawal (DPDP Act)
- **Implementation:** Cron job checking for expired records → soft-delete → hard-delete after grace period
- **Success Criteria:** No records exist beyond retention period; deletion log created for each purge
- **Effort:** MEDIUM (12 hours)

### Gap H9: Patient Data Export & Deletion Workflows

- **Fix:** Add "Download My Data" button in Customer panel → generates ZIP with JSON + PDF of all patient records
- **Add "Request Data Deletion" button** → creates deletion request → admin review → soft-delete → hard-delete after 30-day grace period
- **Success Criteria:** Patient can download complete data within 72 hours; deletion request processed within 30 days
- **Effort:** MEDIUM (15 hours) | **Dependencies:** C1 (PII encryption — must decrypt for export)

### Gap H10: Audit Log Hash-Chaining

- **Fix:** Add `previousHash` field to AuditLog model; compute `currentHash = SHA256(entryData + previousHash)`; chain verification endpoint: `GET /api/audit/verify-integrity`
- **Success Criteria:** Any modification to an audit entry breaks the chain and is detected by verification
- **Effort:** MEDIUM (10 hours)

---

## Priority 3: MEDIUM PRIORITY FIXES — Best Practice Improvements

> **Timeline:** Weeks 7–10 | **Effort:** ~180 developer-hours

### Gap M1: ABDM Sandbox Integration

- **Fix:** Register on ABDM Sandbox → implement Health ID (ABHA) creation/linking → implement FHIR R4 Patient/Observation resources → map clinical data to SNOMED-CT/LOINC
- **Effort:** HIGH (40 hours) | **Dependencies:** ABDM developer account, FHIR expertise

### Gap M2–M10: (6 additional medium-priority fixes)

| # | Fix | Effort |
|---|-----|--------|
| M2 | SNOMED-CT/LOINC coding for clinical data | HIGH (20h) |
| M3 | LIS QC/calibration tracking per NABL ISO 15189 | MEDIUM (15h) |
| M4 | Schedule H1 drug prescription validation | MEDIUM (10h) |
| M5 | Comprehensive audit log viewer in SA panel | MEDIUM (12h) |
| M6 | Print audit logging (who printed what/when/from where) | LOW (8h) |
| M7 | Penetration testing engagement | MEDIUM (External: ₹2-5L) |
| M8 | ISO 27001 ISMS documentation begin | HIGH (30h) |
| M9 | Post-Market Surveillance plan per WHO GMRF | MEDIUM (15h) |
| M10 | Multilingual privacy notices (Hindi + English) | LOW (8h) |

---

## Priority 4: LOW PRIORITY FIXES — Optional Enhancements

> **Timeline:** Ongoing | **Effort:** ~120 developer-hours

| # | Fix | Effort |
|---|-----|--------|
| L1 | ISO 13485 QMS certification | HIGH (External: ₹5-10L) |
| L2 | IEC 62304 full lifecycle process | HIGH (40h) |
| L3 | WHO Prequalification application | HIGH (External: ₹10-20L) |
| L4 | QR code verification on printouts | LOW (6h) |
| L5 | Configuration versioning with rollback | MEDIUM (15h) |
| L6 | FHIR Interoperability Layer (M28) | HIGH (40h) |
| L7 | Consent Manager integration per DPDP framework | MEDIUM (20h) |
| L8 | Telemedicine module (video SDK + e-prescription) | HIGH (60h) |

---

## Implementation Roadmap

| Phase | Timeline | Focus | Key Deliverables |
|:---|:---|:---|:---|
| **Phase 1** | Week 1–2 | Critical Fixes (C1–C8) | Encryption plugin active; Consent module deployed; CERT-In workflow tested; HttpOnly cookies on all panels; Zod validation on all routes; GST-compliant invoices; Clinical disclaimers on all templates; Statutory roles published |
| **Phase 2** | Week 3–4 | High Priority — Documentation & Standards | SRS v1.0; SDS v1.0; Risk Management File v1.0; RBAC applied to all routes |
| **Phase 3** | Week 5–6 | High Priority — Technical Features | Digital signatures integrated; Batch traceability in Drug model; TDS computation; Data retention cron; Patient data export; Audit log hash-chain |
| **Phase 4** | Week 7–8 | Medium Priority — National Standards | ABDM Sandbox integration; SNOMED-CT/LOINC mapping; LIS QC tracking; Schedule H1 controls |
| **Phase 5** | Week 9–10 | Medium Priority — Tools & Security | Audit log viewer; Print audit logging; Penetration testing; ISO 27001 ISMS documentation; PMS plan; Multilingual notices |
| **Phase 6** | Week 11–12 | Testing & Validation | Full regression test (Playwright 93-test suite); UAT with compliance consultant; Regulatory dry-run audit; Remediation verification |

---

## Testing & Validation Plan

| Test Type | Scope | Tools | Success Criteria |
|:---|:---|:---|:---|
| **Unit Testing** | All new services (encryption, consent, GST calc, incident detection, validation) | Jest + ts-jest | 80%+ coverage on new code |
| **Integration Testing** | API endpoints with validation middleware, consent flow, CERT-In reporting | Playwright API testing | All API contracts verified |
| **End-to-End Testing** | Full patient journey with consent, billing with GST, clinical documentation with signatures | Playwright (extend existing 93-test suite) | All user flows functional |
| **Security Testing** | Penetration test, vulnerability scan, NoSQL injection attempts, XSS payloads | External pentest vendor + OWASP ZAP | No critical/high findings |
| **Regulatory Validation** | Dry-run audit against CDSCO, DPDP, IT Act checklists | Compliance consultant | All checklist items ✅ |

---

## Documentation Deliverables

| # | Document | Priority | Template/Source |
|---|----------|----------|-----------------|
| 1 | Software Requirements Specification (SRS) | High | IEEE 830-1998 |
| 2 | Software Design Specification (SDS) | High | ISO 42010 |
| 3 | Risk Management File | High | ISO 14971 Annex C |
| 4 | Data Protection Impact Assessment (DPIA) | Critical | DPDP Act template |
| 5 | Privacy Policy (patient-facing) | Critical | DPDP Act §5 notice requirements |
| 6 | Data Processing Agreement (DPA) template | Critical | For hospital customers |
| 7 | Consent Form (multilingual) | Critical | DPDP Act §5 |
| 8 | CERT-In Incident Report template | Critical | CERT-In Annexure format |
| 9 | Post-Market Surveillance Plan | Medium | WHO GMRF |
| 10 | Software Validation Protocol | Medium | IEC 62304 §5.6 |
| 11 | Clinical Evaluation Report | Medium | MEDDEV 2.7/1 |
| 12 | ISO 27001 ISMS Manual | Medium | ISO 27001:2022 |

---

## Vendor / Third-Party Dependencies

| Dependency | Purpose | Provider Options | Estimated Cost |
|:---|:---|:---|:---|
| **Aadhaar eSign API** | Digital signatures on clinical documents | eMudhra, NSDL, CDAC | ₹5–15 per signature |
| **SMS Gateway** | CERT-In alerts, OTP | Twilio, MSG91, TextLocal | ₹0.20–0.50 per SMS |
| **Email Service** | CERT-In reporting, alerts | AWS SES, SendGrid | ₹0.05–0.10 per 1000 emails |
| **Penetration Testing** | Security assessment | Certified ethical hacking firm | ₹2–5 lakhs |
| **ABDM Sandbox** | Health ID, FHIR integration | NHA (National Health Authority) | Free (sandbox); production requires registration |
| **Legal/Regulatory Consultant** | CDSCO classification, DPDP compliance validation | Specialized healthcare law firm | ₹5–10 lakhs |
| **ISO Certification Body** | ISO 13485, ISO 27001 audit | NABCB-accredited body | ₹5–10 lakhs per certification |

---

## Post-Remediation Compliance Check

After all fixes are implemented, execute this verification checklist:

```markdown
### Verification Checklist

#### Encryption & Security
- [ ] MongoDB dump shows encrypted PII fields (not readable plaintext)
- [ ] Patient/employee search still works via hash lookup
- [ ] HttpOnly cookies set for all 4 panels (verify in DevTools)
- [ ] localStorage contains NO JWT tokens
- [ ] All POST/PUT/PATCH routes have Zod validation (no unvalidated routes)
- [ ] Penetration test report: no critical/high findings

#### DPDP Compliance
- [ ] Patient registration requires consent checkboxes (cannot proceed without)
- [ ] Consent withdrawal works from Customer panel
- [ ] Privacy notice displayed in Hindi and English
- [ ] "Download My Data" produces complete machine-readable export
- [ ] Data retention cron runs and purges expired records
- [ ] DPO and Grievance Officer displayed on all login pages

#### IT Act Compliance
- [ ] Simulated breach detected within 30 seconds
- [ ] CERT-In report generated and queued for submission
- [ ] CISO contact details in environment config
- [ ] Audit logs are hash-chained and tamper-evident
- [ ] 180-day log retention verified

#### Clinical Compliance
- [ ] All 14 report templates include disclaimer text
- [ ] Doctor registration number on all clinical outputs
- [ ] Print audit log records all print actions
- [ ] Digital signatures applied to signed clinical documents

#### Financial Compliance
- [ ] GST invoice includes HSN/SAC, GSTIN, CGST/SGST/IGST breakup
- [ ] TDS 194J computed on consultation payments
- [ ] Invoice series follows GST format
```

---

> ⚠️ **DISCLAIMER:** This Remediation Action Plan is generated for internal planning purposes only. The technical solutions, effort estimates, and timelines are provided as guidance. Actual implementation should be overseen by qualified engineering and compliance teams. Regulatory validation by an independent legal/regulatory consultant is mandatory before any compliance claim or regulatory submission. Costs and timelines may vary based on team size, vendor availability, and regulatory changes.
