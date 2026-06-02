# MHS (Medical Hospital System) — Architecture Blueprint

## 1. Overall System Analysis

### 1.1 What We're Building
A white-label, multi-tenant Hospital ERP with 4 separate portals (Super Admin, Admin, Staff, Customer) built on the MERN stack. The legacy DanpheEMR (~50 modules on .NET/Angular/SQL Server) provides the functional baseline. Three inspiration projects (DoliMed, hospitalMS, webERP-Medical) offer supplementary patterns.

### 1.2 Key Architectural Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Monorepo vs Multi-repo | **Monorepo** with 4 workspace packages | Shared code (models, utilities, auth middleware) must be accessible across all panels. Turborepo/Nx workspaces. |
| Language | **TypeScript** throughout | Type safety across multi-tenant boundaries is critical. Prevents tenancy leaks. |
| Database | **MongoDB** (single cluster, shared DB) | MERN stack requirement. Organization isolation via `organizationId` field on every document + field-level encryption. |
| State Management | **Zustand** or **Redux Toolkit** | MVVM pattern with hooks. Zustand is lighter, RTK has better devtools. |
| CSS Approach | **Tailwind CSS** with dark/glassmorphic design system | No inline styles. Consistent theming. Dark-only per AI rules. |
| API Layer | **Express.js** with Mongoose | RESTful. Each panel gets its own Express app but shares middleware/models. |
| Auth | **JWT** + refresh tokens (+ Firebase Remote Config for Super Admin creds) | Multi-tenant aware. Each token carries organizationId and role. |

### 1.3 Multi-Tenancy Strategy

```
Every MongoDB document includes:
{
  organizationId: ObjectId,   // Which hospital org owns this
  branchId: ObjectId | null,   // Which branch within org (null = org-level)
  isArchived: boolean,         // Soft delete
  archivedBy: ObjectId | null,
  archivedAt: Date | null
}

Indexes: { organizationId: 1, isArchived: 1 } on all tenant collections
```

**Field-Level Encryption:**
- Each organization gets a unique `encryptionSalt` generated at creation (stored in org config, encrypted with master key).
- PII fields (patient name parts, phone, email, address, medical notes) are encrypted with `SHA-256(salt + value)` before storage.
- Searchable fields (patientId, phone hash) have dual storage: plaintext indexed version + encrypted version.
- Non-PII fields (dates, amounts, statuses, clinical values) stored plaintext for querying.

### 1.4 Data Flow Between Panels

```
┌──────────────────────────────────────────────────────────────────┐
│                        MongoDB (Single Cluster)                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────┐│
│  │ Organizations│  │    Users    │  │   Patients  │  │ Clinical ││
│  │ Branches    │  │ RBAC Roles  │  │ Appointments│  │ LabForms ││
│  │ Subscriptions│ │ Permissions │  │   Billing   │  │ HR Data  ││
│  └─────────────┘  └─────────────┘  └─────────────┘  └──────────┘│
└──────────────────────┬───────────────────────────────────────────┘
                       │ (shared connection, orgId-filtered queries)
       ┌───────────────┼───────────────┬───────────────┐
       │               │               │               │
   Super Admin     Admin Panel    Staff Panel    Customer Panel
   (port 3001)    (port 3002)    (port 3003)    (port 3004)
       │               │               │               │
   Full access    Org-scoped     Role-scoped    Self-scoped
   No orgId       Requires       Requires       Requires
   filter         orgId+role     orgId+role     orgId+patientId
```

---

## 2. Database Schema Design

### 2.1 Core Tenant Collections

```typescript
// organizations
{
  _id: ObjectId,
  name: string,                    // Hospital name
  code: string,                    // Unique org code (e.g., "STJHN")
  ownerUserId: ObjectId,           // The Owner account
  encryptionSalt: string,          // Encrypted with master key
  status: 'lead' | 'onboarded' | 'paused' | 'archived',
  subscription: {
    mode: 'monthly' | 'yearly' | 'lifetime' | 'per_user',
    rate: number,
    startedAt: Date,
    nextBillingAt: Date,
    billingHistory: [...]
  },
  features: [ObjectId],            // References to enabled features/rules
  templates: {
    letterhead: ObjectId | null,
    prescription: ObjectId | null,
    labReport: ObjectId | null,
    receipt: ObjectId | null
  },
  settings: {},                    // Org-level settings
  createdAt: Date,
  updatedAt: Date
}

// branches
{
  _id: ObjectId,
  organizationId: ObjectId,
  name: string,
  code: string,
  address: {},
  contactInfo: {},
  isArchived: boolean,
  dataSharingPolicies: [{
    targetBranchId: ObjectId,
    permissions: { read: boolean, write: boolean, update: boolean, delete: boolean }
  }]
}
```

### 2.2 User & RBAC Collections

```typescript
// users (all panels - Super Admins, Admins, Staff, Customers)
{
  _id: ObjectId,
  organizationId: ObjectId | null,  // null for Super Admins
  branchId: ObjectId | null,
  userType: 'super_admin' | 'owner' | 'admin' | 'staff' | 'customer',
  // Encrypted PII
  firstName: string,               // Plaintext (searchable)
  lastName: string,                // Plaintext (searchable)
  emailHash: string,               // SHA-256(salt + email)
  phoneHash: string,               // SHA-256(salt + phone)
  emailEncrypted: string,          // Full encrypted email
  phoneEncrypted: string,          // Full encrypted phone
  // Auth
  authMethod: 'password' | 'otp',
  passwordHash: string,            // bcrypt hashed
  // Only for customers
  otpEnabled: boolean,
  // For staff/admins
  roles: [ObjectId],               // References to rbac_roles
  reparteeIds: [ObjectId],         // Hierarchy: who reports to this person
  // Status
  isArchived: boolean,
  // Impersonation support
  canBeImpersonated: boolean,
  impersonationHistory: [...]
}

// rbac_roles
{
  _id: ObjectId,
  organizationId: ObjectId,
  name: string,                    // Role name (e.g., "Senior Doctor", "Lab Technician")
  description: string,
  permissions: [{
    module: string,                // e.g., "clinical", "billing", "lab"
    subModule: string | null,      // e.g., "observations", "reports"
    read: boolean,
    write: boolean,
    update: boolean,
    delete: boolean                 // delete = archive for non-super-admin
  }],
  isSystem: boolean,               // System roles can't be deleted
  createdAt: Date
}

// organization_features (what features each org has access to)
{
  _id: ObjectId,
  organizationId: ObjectId,
  featureKey: string,              // e.g., "pharmacy", "lab", "accounting"
  enabled: boolean,
  settings: {},
  assignedBy: ObjectId,            // Super Admin who assigned
  assignedAt: Date
}
```

### 2.3 Clinical & Patient Collections

```typescript
// patients (extended user profile for customer role)
{
  _id: ObjectId,
  userId: ObjectId,                // Links to users collection
  organizationId: ObjectId,
  patientId: string,              // Hospital-assigned patient ID (e.g., "PT-2024-00001")
  // Encrypted PII
  dateOfBirth: Date,              // Plaintext (needed for age calculations)
  gender: string,                 // Plaintext (needed for reports)
  bloodGroup: string,
  emergencyContact: string,       // Encrypted
  addressEncrypted: string,       // Full address encrypted
  // Family linking
  familyGroupId: ObjectId | null,  // Links family members together
  // Insurance/Membership
  insuranceInfo: {},
  membershipType: string,
  // Medical profile
  allergies: [string],
  chronicConditions: [string],
  // Referrals
  referredBy: ObjectId | null,
  referralCode: string,
  // Stats
  totalVisits: number,
  lastVisitAt: Date,
  isArchived: boolean
}

// visits (appointment + encounter)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  patientId: ObjectId,
  patientUserId: ObjectId,
  visitType: 'op' | 'ip' | 'er',
  visitStatus: 'scheduled' | 'checked_in' | 'in_progress' | 'completed' | 'cancelled',
  // Doctor assignment
  doctorId: ObjectId,
  departmentId: ObjectId,
  // Timing
  scheduledAt: Date,
  checkInAt: Date | null,
  checkOutAt: Date | null,
  // Clinical
  vitals: {},
  chiefComplaint: string,
  diagnosis: [{
    icd10Code: string,
    description: string,
    type: 'primary' | 'secondary'
  }],
  // Billing
  billId: ObjectId | null,
  isRevisit: boolean,
  previousVisitId: ObjectId | null,
  // Notes (encrypted)
  clinicalNotesEncrypted: string,
  isArchived: boolean
}

// clinical_observations (filled dynamic forms)
{
  _id: ObjectId,
  organizationId: ObjectId,
  visitId: ObjectId,
  patientId: ObjectId,
  formTemplateId: ObjectId,       // Which dynamic form template
  formData: [{                     // Array of field values
    fieldId: ObjectId,
    label: string,
    value: any,
    unit: string,
    isOutOfRange: boolean,
    rangeNotes: {
      aboveRange: string | null,
      belowRange: string | null,
      inRange: string | null
    }
  }],
  alwaysVisibleNotes: string,
  printedAt: Date | null,
  isArchived: boolean
}
```

### 2.4 Dynamic Forms Collection

```typescript
// dynamic_form_templates
{
  _id: ObjectId,
  organizationId: ObjectId | null,  // null = Super Admin template (global)
  branchId: ObjectId | null,
  name: string,
  type: 'clinical' | 'lab',
  category: string,                 // e.g., "Fever Panel", "CBC", "Thyroid Profile"
  fields: [{
    order: number,
    label: string,
    fieldType: 'text' | 'number' | 'dropdown' | 'checkbox' | 'radio' | 'date',
    // Validation
    required: boolean,
    dataType: 'string' | 'number' | 'boolean' | 'date',
    restrictions: {},               // e.g., min/max length, regex
    // Range sets (age/gender based)
    rangeSets: [{
      gender: 'male' | 'female' | 'all',
      minAge: number,               // in years
      maxAge: number,
      normalMin: number,
      normalMax: number,
      criticalMin: number | null,
      criticalMax: number | null
    }],
    // Units
    unit: string,
    unitDisplay: string,            // With superscript/subscript markup
    // Math logic
    formulaExpression: string | null, // e.g., "field_3 / field_5 * 100"
    dependsOnFields: [ObjectId],     // Fields this field depends on
    // Notes
    alwaysShowNote: string | null,
    aboveRangeNote: string | null,
    belowRangeNote: string | null,
    inRangeNote: string | null,
    // Dropdown options
    options: [{ label: string, value: any }]
  }],
  // Report template
  headerType: 'lab_report' | 'clinical_report',
  isArchived: boolean,
  createdAt: Date,
  createdBy: ObjectId
}

// report_templates (Letterhead, Prescription, Lab Report, Receipt)
{
  _id: ObjectId,
  organizationId: ObjectId | null,  // null = Super Admin global template
  name: string,
  type: 'letterhead' | 'prescription' | 'lab_report' | 'receipt' | 'appointment_letter',
  htmlContent: string,              // HTML/CSS template
  cssContent: string,
  placeholders: [{                  // Data placeholders in template
    key: string,                    // e.g., "{{patientName}}", "{{date}}"
    label: string,
    dataType: string,
    defaultValue: string | null
  }],
  isDefault: boolean,
  createdAt: Date
}
```

### 2.5 HR & Finance Collections

```typescript
// attendance
{
  _id: ObjectId,
  organizationId: ObjectId,
  userId: ObjectId,
  date: Date,
  checkIn: Date | null,
  checkOut: Date | null,
  status: 'present' | 'absent' | 'half_day' | 'on_leave',
  isArchived: boolean
}

// leaves
{
  _id: ObjectId,
  organizationId: ObjectId,
  userId: ObjectId,
  leaveType: 'sick' | 'casual' | 'annual' | 'maternity' | 'paternity',
  fromDate: Date,
  toDate: Date,
  reason: string,
  status: 'pending' | 'approved' | 'rejected',
  approvedBy: ObjectId | null,
  approvedAt: Date | null,
  isArchived: boolean
}

// reimbursements
{
  _id: ObjectId,
  organizationId: ObjectId,
  userId: ObjectId,
  amount: number,
  description: string,
  category: string,
  receiptUrl: string,
  status: 'pending' | 'approved' | 'rejected',
  approvedBy: ObjectId | null,
  approvedAt: Date | null,
  isArchived: boolean
}

// billing (simplified)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  patientId: ObjectId,
  visitId: ObjectId,
  billNumber: string,
  items: [{
    serviceName: string,
    departmentId: ObjectId,
    quantity: number,
    unitPrice: number,
    discount: number,
    totalAmount: number
  }],
  subtotal: number,
  discountTotal: number,
  taxAmount: number,
  grandTotal: number,
  paidAmount: number,
  balance: number,
  paymentStatus: 'unpaid' | 'partial' | 'paid',
  paymentMethod: 'cash' | 'card' | 'insurance' | 'online',
  generatedAt: Date,
  isArchived: boolean
}

// subscriptions_billing (per-org billing by Super Admin)
{
  _id: ObjectId,
  organizationId: ObjectId,
  billingPeriod: { start: Date, end: Date },
  mode: 'monthly' | 'yearly' | 'lifetime' | 'per_user',
  rate: number,
  // For per_user: count of patient registrations in period
  usageCount: number | null,
  totalAmount: number,
  status: 'pending' | 'paid' | 'overdue' | 'cancelled',
  paidAt: Date | null,
  invoiceUrl: string | null,
  createdAt: Date
}

### 2.6 Medical Dictionaries

```typescript
// medical_dictionaries (global + org-scoped dictionaries)
{
  _id: ObjectId,
  organizationId: ObjectId | null,    // null = global (Super Admin created, available to all orgs)
  dictionaryType: 'diagnosis' | 'procedure' | 'medicine' | 'exam_type' | 'consultation_reason' | 'exam_conclusion' | 'bank',
  code: string,                        // ICD-10, CCAM, or custom code
  label: string,                       // Human-readable label (multi-language)
  labelLocal: string | null,           // Local language label
  position: number,                    // Ordering position in dropdowns
  active: boolean,                     // Soft enable/disable
  // Diagnosis-specific
  icdVersion: 'icd10' | 'icd11' | null,
  // Exam-type specific
  examCategory: 'bio' | 'radiology' | null,
  // Medicine-specific
  dosageForm: string | null,
  strength: string | null,
  // Shared
  language: string,                    // e.g., 'en', 'fr', 'hi'
  createdAt: Date,
  createdBy: ObjectId,
  isArchived: boolean
}

// Index: { organizationId: 1, dictionaryType: 1, active: 1 }
// Index: { code: 1, dictionaryType: 1 }
// Index: { label: 'text', code: 'text' } for search
```

### 2.7 Patient Medical History & Alert Flags

```typescript
// patient_medical_history (extends patient record with structured antecedents)
{
  _id: ObjectId,
  patientId: ObjectId,                 // References patients collection
  organizationId: ObjectId,
  // Medical Antecedents
  antecedents: {
    medical: {
      text: string,                    // Encrypted
      alert: boolean                   // Visual alert flag
    },
    surgicalGeneral: {
      text: string,                    // Encrypted
      alert: boolean
    },
    surgicalOrthopedic: {
      text: string,                    // Encrypted
      alert: boolean
    },
    rheumatological: {
      text: string,                    // Encrypted
      alert: boolean
    },
    other: {
      text: string,                    // Encrypted
      alert: boolean
    }
  },
  // Treatment History
  treatments: {
    classical: {
      text: string,                    // Encrypted
      alert: boolean
    },
    allergies: {
      text: string,                    // Encrypted
      alert: boolean                   // CRITICAL: renders as red alert icon
    },
    intolerances: {
      text: string,                    // Encrypted
      alert: boolean
    },
    special: {
      text: string,                    // Encrypted
      alert: boolean
    }
  },
  generalNotes: string,               // Encrypted — unstructured notes
  // Aggregate alert level (computed server-side)
  hasCriticalAlert: boolean,          // true if any allergy alert is true
  hasAnyAlert: boolean,              // true if any alert flag is true
  lastUpdatedBy: ObjectId,
  lastUpdatedAt: Date,
  isArchived: boolean
}

// Index: { patientId: 1 }
// Index: { organizationId: 1, hasCriticalAlert: 1 }
```

### 2.8 Stay, Blocks, Rooms & Beds

```typescript
// blocks (hospital physical blocks/wings)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  name: string,                        // e.g., "Block A", "Main Wing"
  code: string,                        // e.g., "BLK-A"
  isArchived: boolean
}

// departments
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  blockId: ObjectId | null,           // Optional: department may be in a block
  name: string,                        // e.g., "Cardiology", "Orthopedics"
  code: string,
  hodUserId: ObjectId | null,         // Head of Department
  isArchived: boolean
}

// rooms
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  departmentId: ObjectId,
  roomNumber: string,
  type: 'general' | 'semi_private' | 'private' | 'icu' | 'nicu' | 'operation_theatre',
  floor: number,
  isArchived: boolean
}

// beds
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  roomId: ObjectId,
  bedNumber: string,
  status: 'available' | 'occupied' | 'reserved' | 'maintenance',
  currentPatientId: ObjectId | null,
  currentStayId: ObjectId | null,
  allotedAt: Date | null,
  dischargeAt: Date | null,
  isArchived: boolean
}

// stays (patient admission record)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  patientId: ObjectId,
  bedId: ObjectId,
  admissionDate: Date,
  dischargeDate: Date | null,
  status: 'admitted' | 'discharged' | 'transferred',
  // Financials
  roomChargePerDay: number,
  totalDays: number | null,            // Computed on discharge
  subtotal: number,
  discount: number,
  totalAmount: number,
  // Transfer history
  transferHistory: [{
    fromBedId: ObjectId,
    toBedId: ObjectId,
    transferredAt: Date,
    reason: string
  }],
  notes: string,                       // Encrypted
  isArchived: boolean
}

// Index beds: { organizationId: 1, branchId: 1, status: 1 }
// Index stays: { patientId: 1, status: 1 }
```

### 2.9 Birth & Operation Reports

```typescript
// birth_reports
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  patientId: ObjectId,                 // Mother
  doctorId: ObjectId,
  babyGender: 'male' | 'female' | 'other',
  dateOfBirth: Date,
  timeOfBirth: string,
  birthWeight: number,                 // in grams
  description: string,                 // Encrypted — delivery notes
  complications: string | null,        // Encrypted
  isArchived: boolean
}

// operation_reports
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  patientId: ObjectId,
  primarySurgeonId: ObjectId,
  assistingDoctors: [ObjectId],        // Surgeons, anesthetist, assistants
  operationDate: Date,
  operationType: string,               // e.g., "Appendectomy", "C-Section"
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled',
  preOpNotes: string,                  // Encrypted
  intraOpNotes: string,               // Encrypted
  postOpNotes: string,                // Encrypted
  complications: string | null,       // Encrypted
  anesthesiaType: string,
  isArchived: boolean
}

// Index birth_reports: { patientId: 1 }
// Index operation_reports: { patientId: 1, status: 1 }
```

### 2.10 Consultation Payment Tracking

```typescript
// consultation_payments (per-visit payment breakdown)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  visitId: ObjectId,
  patientId: ObjectId,
  doctorId: ObjectId,
  // Multi-mode payment breakdown
  cashAmount: number,                  // Cash collected
  chequeAmount: number,               // Cheque amount
  chequeBankId: ObjectId | null,      // Reference to bank dictionary
  chequeNumber: string | null,
  cardAmount: number,                 // Card/electronic
  thirdPartyAmount: number,           // Insurance/third-party payer
  thirdPartyName: string | null,
  totalAmount: number,                // Computed: sum of all modes
  paymentDate: Date,
  receivedBy: ObjectId,               // Staff who collected payment
  notes: string | null,
  isArchived: boolean
}

// Index: { visitId: 1 }
// Index: { organizationId: 1, paymentDate: 1 }
```

### 2.11 Inventory & Procurement

```typescript
// inventory_items
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  code: string,                        // Item code / SKU
  name: string,
  category: string,                    // e.g., "Medicine", "Surgical", "General"
  subCategory: string | null,
  unit: string,                        // e.g., "tablet", "vial", "box"
  reorderLevel: number,
  costPrice: number,
  sellingPrice: number,
  currentStock: number,
  expiryDate: Date | null,
  batchNumber: string | null,
  location: string | null,            // Storage location within branch
  isArchived: boolean
}

// inventory_transactions (stock movement log)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  itemId: ObjectId,
  transactionType: 'purchase' | 'sale' | 'transfer_in' | 'transfer_out' | 'adjustment' | 'expiry_write_off',
  quantity: number,                    // Positive for addition, negative for deduction
  unitPrice: number,
  referenceId: ObjectId | null,       // Link to PO, Bill, etc.
  performedBy: ObjectId,
  notes: string | null,
  timestamp: Date,
  isArchived: boolean
}

// purchase_orders
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  poNumber: string,
  supplierId: ObjectId,
  items: [{
    itemId: ObjectId,
    quantity: number,
    unitPrice: number,
    totalAmount: number
  }],
  subtotal: number,
  taxAmount: number,
  grandTotal: number,
  status: 'draft' | 'pending_approval' | 'approved' | 'ordered' | 'partially_received' | 'received' | 'cancelled',
  orderDate: Date,
  expectedDeliveryDate: Date | null,
  approvedBy: ObjectId | null,
  isArchived: boolean
}

// goods_receipt_notes (GRN)
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId,
  grnNumber: string,
  poId: ObjectId,
  items: [{
    itemId: ObjectId,
    orderedQuantity: number,
    receivedQuantity: number,
    unitPrice: number,
    batchNumber: string | null,
    expiryDate: Date | null,
    accepted: boolean                  // Quality check pass/fail
  }],
  receivedDate: Date,
  receivedBy: ObjectId,
  notes: string | null,
  isArchived: boolean
}

// suppliers
{
  _id: ObjectId,
  organizationId: ObjectId,
  branchId: ObjectId | null,          // null = org-level supplier
  name: string,
  contactPerson: string,
  phone: string,                       // Encrypted
  email: string,                       // Encrypted
  address: string,                     // Encrypted
  paymentTerms: string,               // e.g., "Net 30", "Advance"
  outstandingBalance: number,
  active: boolean,
  isArchived: boolean
}

// Index inventory_items: { organizationId: 1, branchId: 1, currentStock: 1 }
// Index purchase_orders: { organizationId: 1, status: 1 }
```

### 2.12 HRMS Extended

```typescript
// hr_complaints
{
  _id: ObjectId,
  organizationId: ObjectId,
  filedBy: ObjectId,
  filedAgainst: ObjectId | null,       // null = general complaint
  complaintType: 'harassment' | 'discrimination' | 'workplace' | 'policy_violation' | 'other',
  description: string,                 // Encrypted
  status: 'filed' | 'under_review' | 'resolved' | 'dismissed',
  resolution: string | null,           // Encrypted
  filedAt: Date,
  resolvedAt: Date | null,
  handledBy: ObjectId | null,
  isConfidential: boolean,
  isArchived: boolean
}

// hr_policies
{
  _id: ObjectId,
  organizationId: ObjectId,
  title: string,
  category: 'leave' | 'attendance' | 'conduct' | 'compensation' | 'benefits' | 'other',
  content: string,                     // Policy document text / HTML
  version: number,
  effectiveDate: Date,
  expiryDate: Date | null,
  acknowledgedBy: [ObjectId],          // Users who acknowledged
  isActive: boolean,
  createdBy: ObjectId,
  createdAt: Date,
  isArchived: boolean
}

// payroll_records
{
  _id: ObjectId,
  organizationId: ObjectId,
  userId: ObjectId,
  period: { start: Date, end: Date },
  earnings: {
    basicSalary: number,
    allowances: {
      hra: number,                     // House Rent Allowance
      da: number,                      // Dearness Allowance
      medical: number,
      conveyance: number,
      other: number
    },
    overtime: number,
    bonus: number
  },
  deductions: {
    providentFund: number,
    professionalTax: number,
    tds: number,                       // Tax Deducted at Source
    insurance: number,
    loanRecovery: number,
    other: number
  },
  grossPay: number,
  totalDeductions: number,
  netPay: number,
  status: 'draft' | 'processed' | 'paid',
  processedBy: ObjectId,
  processedAt: Date,
  // Form-16 generation data
  form16Generated: boolean,
  form16Url: string | null,
  isArchived: boolean
}

// Index payroll_records: { userId: 1, 'period.start': 1 }
// Index hr_complaints: { organizationId: 1, status: 1 }
```

---

## 3. API Contract Design

### 3.1 Common Patterns

All APIs follow REST conventions. Every request (except Super Admin panel) includes `organizationId` in JWT token. Super Admin requests carry a special `isSuperAdmin: true` flag.

**Response Envelope:**
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 150
  },
  "error": null
}
```

**Error Format:**
```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "ORG_NOT_FOUND",
    "message": "Organization not found",
    "details": {}
  }
}
```

### 3.2 Panel-Specific API Routes

#### Super Admin Panel (port 3001)
```
POST   /api/auth/login                    # Super Admin login (Firebase Remote Config validated)
GET    /api/organizations                 # List all organizations (with filters)
POST   /api/organizations                 # Create organization (+ generate salt)
GET    /api/organizations/:id             # Get org details
PUT    /api/organizations/:id             # Update org
PATCH  /api/organizations/:id/status      # Change status (lead/onboarded/paused/archived)
GET    /api/organizations/:id/billing     # Billing history
POST   /api/organizations/:id/billing     # Generate billing
PUT    /api/organizations/:id/features    # Manage org features
GET    /api/organizations/:id/features    # Get org features
POST   /api/organizations/:id/impersonate # Impersonate as owner
GET    /api/staff                         # List all staff across orgs (with filters)
GET    /api/staff/archived                # Archived staff
POST   /api/staff/:id/impersonate         # Impersonate as staff
GET    /api/customers                     # List all customers across orgs
GET    /api/customers/archived            # Archived customers
POST   /api/customers/:id/impersonate     # Impersonate as customer
GET    /api/reports/global                # Cross-org analytics
GET    /api/archived                      # All archived entries across all modules
# Template Management
GET    /api/templates                     # List templates
POST   /api/templates                     # Create template (HTML/CSS/JS)
PUT    /api/templates/:id                 # Update template
DELETE /api/templates/:id                 # Delete template (hard delete, super admin only)
# Dynamic Forms (Global)
GET    /api/dynamic-forms                 # List global forms
POST   /api/dynamic-forms                 # Create global form
PUT    /api/dynamic-forms/:id             # Update global form
DELETE /api/dynamic-forms/:id             # Delete global form
# Medical Dictionaries (Global)
GET    /api/dictionaries                  # List global dictionaries (by type)
POST   /api/dictionaries                  # Create global dictionary entry
PUT    /api/dictionaries/:id              # Update dictionary entry
DELETE /api/dictionaries/:id              # Delete dictionary entry
POST   /api/dictionaries/import           # Bulk import (CSV/Excel)
GET    /api/dictionaries/export           # Export dictionary
# Subscription Billing Automation
GET    /api/billing/overview              # MRR, active subs, overdue stats
GET    /api/billing/invoices              # All invoices across orgs
POST   /api/billing/invoices/:id/mark-paid # Mark invoice as paid
POST   /api/billing/run                    # Manually trigger billing cycle
```

#### Admin Panel (port 3002)
```
POST   /api/auth/login                    # Owner/Admin login
POST   /api/auth/impersonate/exit         # Exit impersonation (if impersonated)
# Organization & Branch
GET    /api/organization                  # Get own org
PUT    /api/organization                  # Update org profile
GET    /api/branches                      # List branches
POST   /api/branches                      # Create branch
PUT    /api/branches/:id                  # Update branch
PATCH  /api/branches/:id/policies         # Data sharing policies
# Users
GET    /api/users                         # List users (admins, staff, customers)
POST   /api/users                         # Add user
PUT    /api/users/:id                     # Update user
PATCH  /api/users/:id/archive             # Archive user
GET    /api/users/archived                # View archived (delegated to Super Admin? No - own org archived)
# RBAC
GET    /api/roles                         # List roles
POST   /api/roles                         # Create role
PUT    /api/roles/:id                     # Update role
DELETE /api/roles/:id                     # Delete role
# Hierarchy
GET    /api/hierarchy                     # View org hierarchy
PUT    /api/hierarchy/assign-repartees    # Assign repartees
# HR
GET    /api/hr/attendance                 # View attendance
POST   /api/hr/attendance                 # Mark attendance
GET    /api/hr/leaves                     # View leaves
POST   /api/hr/leaves                     # Apply leave
PUT    /api/hr/leaves/:id/approve         # Approve leave
PUT    /api/hr/leaves/:id/reject          # Reject leave
GET    /api/hr/leaves/pending             # Pending approvals (for repartees)
GET    /api/hr/payouts                    # Pay-out history
GET    /api/hr/reimbursements             # Reimbursements
POST   /api/hr/reimbursements             # Submit reimbursement
PUT    /api/hr/reimbursements/:id/approve # Approve
GET    /api/hr/expenses                   # Hospital expenses
POST   /api/hr/expenses                   # Upload expense
GET    /api/hr/documents                  # Download Form-16 etc.
# Analytics
GET    /api/analytics/performance         # Hospital performance
GET    /api/analytics/revenue             # Revenue reports
GET    /api/analytics/doctors             # Per-doctor earnings
GET    /api/analytics/referrals           # Referral analytics
# Templates
GET    /api/templates                     # Available templates (from Super Admin)
PUT    /api/organization/templates        # Select templates per type
# Dynamic Forms
GET    /api/dynamic-forms                 # Global + org forms
POST   /api/dynamic-forms                 # Create org form
PUT    /api/dynamic-forms/:id             # Update org form
# Medical Dictionaries (Org-scoped)
GET    /api/dictionaries                  # Org + global dictionaries
POST   /api/dictionaries                  # Create org dictionary entry
PUT    /api/dictionaries/:id              # Update entry
# Stay, Blocks, Rooms, Beds
GET    /api/stays                         # List stays (filterable)
POST   /api/stays                         # Admit patient (create stay)
PUT    /api/stays/:id                     # Update stay (discharge/transfer)
GET    /api/blocks                        # List blocks
POST   /api/blocks                        # Create block
PUT    /api/blocks/:id                    # Update block
GET    /api/rooms                         # List rooms
POST   /api/rooms                         # Create room
PUT    /api/rooms/:id                     # Update room
GET    /api/beds                          # List beds (with occupancy status)
POST   /api/beds                          # Create bed
PUT    /api/beds/:id                      # Update bed
GET    /api/beds/occupancy                # Bed occupancy dashboard data
# Birth & Operation Reports
GET    /api/birth-reports                 # List birth reports
GET    /api/operation-reports             # List operation reports
# Consultation Payments
GET    /api/payments/consultation         # List consultation payments
GET    /api/payments/consultation/daily   # Daily collection summary
# Inventory & Procurement
GET    /api/inventory                     # List inventory items
POST   /api/inventory                     # Add inventory item
PUT    /api/inventory/:id                 # Update item
GET    /api/inventory/low-stock           # Low stock alerts
GET    /api/procurement/orders            # List purchase orders
POST   /api/procurement/orders            # Create purchase order
PUT    /api/procurement/orders/:id        # Update PO
PUT    /api/procurement/orders/:id/approve # Approve PO
GET    /api/procurement/grn               # List goods receipt notes
POST   /api/procurement/grn               # Create GRN (receive goods)
GET    /api/suppliers                     # List suppliers
POST   /api/suppliers                     # Create supplier
PUT    /api/suppliers/:id                 # Update supplier
# HRMS Extended
GET    /api/hr/complaints                 # List complaints
POST   /api/hr/complaints                 # File complaint
PUT    /api/hr/complaints/:id             # Update/resolve complaint
GET    /api/hr/policies                   # List policies
POST   /api/hr/policies                   # Create policy
PUT    /api/hr/policies/:id               # Update policy
GET    /api/hr/payroll                    # List payroll records
POST   /api/hr/payroll                    # Process payroll
GET    /api/hr/payroll/:id                # Payroll detail
GET    /api/hr/payroll/:id/form16         # Generate/download Form-16
```

#### Staff Panel (port 3003)
```
POST   /api/auth/login                    # Staff login
POST   /api/auth/impersonate/exit         # Exit impersonation
# Profile
GET    /api/profile                       # Own profile
PUT    /api/profile                       # Update profile
# HR
GET    /api/hr/attendance                 # Own attendance
POST   /api/hr/attendance                 # Mark attendance
GET    /api/hr/leaves                     # Own leaves
POST   /api/hr/leaves                     # Apply leave
GET    /api/hr/payouts                    # Pay-out history
GET    /api/hr/documents                  # Download documents
POST   /api/hr/reimbursements             # Apply reimbursement
# Hierarchy approvals
GET    /api/approvals/pending             # Pending approvals for repartees
GET    /api/approvals/:type/:id           # View approval detail
PUT    /api/approvals/:type/:id/approve   # Approve
PUT    /api/approvals/:type/:id/reject    # Reject
# Clinical (Doctor specific)
GET    /api/patients/:id/history          # Patient history
GET    /api/visits/:id                    # Visit detail
GET    /api/visits/:id/observations       # Old vs new observations
GET    /api/reports/compare/:patientId    # Compare multiple reports
POST   /api/observations                  # Fill clinical observation form
PUT    /api/observations/:id              # Save observation
GET    /api/observations/:id/print        # Generate PDF for print
# Dynamic Forms (filling)
GET    /api/dynamic-forms/:id             # Get form for filling
POST   /api/dynamic-forms/:id/submit      # Save & optionally print
# Patient Medical History & Alerts
GET    /api/patients/:id/history/full     # Full medical history with alerts
PUT    /api/patients/:id/history          # Update medical history (doctor)
# Stay & Beds (View)
GET    /api/stays/active                  # Active stays for doctor's patients
GET    /api/beds/occupancy                # Bed occupancy view
# Birth & Operation Reports (Doctor)
POST   /api/birth-reports                 # Record birth report
PUT    /api/birth-reports/:id             # Update birth report
POST   /api/operation-reports             # Record operation report
PUT    /api/operation-reports/:id         # Update operation report
PUT    /api/operation-reports/:id/status  # Update op status (scheduled→completed)
# Consultation Payments (Record)
POST   /api/payments/consultation         # Record payment for visit
GET    /api/payments/consultation/:visitId # Get payment for specific visit
# Inventory (View)
GET    /api/inventory                     # View inventory items (pharmacist)
# HRMS
GET    /api/hr/payroll/me                 # My pay-out history
GET    /api/hr/payroll/:id/form16         # Download my Form-16
```

#### Customer Panel (port 3004)
```
POST   /api/auth/request-otp              # Request OTP (mobile/email)
POST   /api/auth/verify-otp               # Verify OTP & get token
# Profile
GET    /api/profile                       # Own profile
PUT    /api/profile                       # Update profile
# Family
GET    /api/family                        # Family members
POST   /api/family                        # Add family member
DELETE /api/family/:id                    # Remove family member
# Documents
GET    /api/documents                     # List documents
GET    /api/documents/:type/:id           # View document
GET    /api/documents/:type/:id/download  # Download (PDF)
# Appointments
GET    /api/appointments                  # My appointments
POST   /api/appointments                  # Book appointment
PUT    /api/appointments/:id              # Reschedule
DELETE /api/appointments/:id              # Cancel
# Billing
GET    /api/bills                         # My bills
GET    /api/bills/:id                     # Bill detail
# Medical
GET    /api/history                       # Medical history
GET    /api/prescriptions                 # My prescriptions
GET    /api/visits/:id                    # Visit summary
# Referrals
GET    /api/referrals                     # People I referred
POST   /api/referrals                     # Refer someone
# Facilities
GET    /api/facilities                    # Hospital facilities
GET    /api/hospitals                     # Browse hospitals in org
```

---

## 4. Component Architecture (React)

### 4.1 Shared Package Structure
```
packages/
├── shared/                      # npm package: @mhs/shared
│   ├── models/                  # TypeScript interfaces/types for all collections
│   ├── hooks/                   # Reusable hooks (useAuth, useOrg, useRBAC, useFormBuilder)
│   ├── components/              # Shared UI components (atomic design)
│   │   ├── atoms/               # Button, Input, Select, Badge, Icon, Spinner
│   │   ├── molecules/           # SearchBar, DataTable, DateRangePicker
│   │   ├── organisms/           # Sidebar, Header, FormRenderer, PDFPreview
│   │   └── templates/           # PageLayout, DashboardLayout, AuthLayout
│   ├── utils/                   # Encryption, formatting, date handling
│   ├── api/                     # Axios instance factory, interceptors
│   └── theme/                   # Tailwind config, dark/glassmorphic design tokens
│
├── super-admin/                 # Super Admin Panel
├── admin/                       # Admin Panel (Owner + Hospital Admin)
├── staff/                       # Staff Panel
└── customer/                    # Customer/Patient Panel
```

### 4.2 Atomic Design Hierarchy

```
atoms/
├── Button.tsx                   # Primary, Secondary, Ghost, Danger variants
├── Input.tsx                    # Text, Number, Password, Search variants
├── Select.tsx                   # Single/Multi select with search
├── Badge.tsx                    # Status badges
├── Icon.tsx                     # Icon wrapper (Lucide icons)
├── Toggle.tsx                   # Switch/toggle
├── Checkbox.tsx
├── Radio.tsx
├── Spinner.tsx
├── Tooltip.tsx
├── Divider.tsx
└── GlassPanel.tsx               # Glassmorphic card container

molecules/
├── SearchBar.tsx                # Debounced search with filters
├── DataTable.tsx                # Sortable, paginated table
├── DataTableActions.tsx         # Row actions (edit, archive, impersonate)
├── DateRangePicker.tsx
├── FormField.tsx                # Label + Input + Error + Helper text
├── ConfirmDialog.tsx
├── FileUpload.tsx
├── Pagination.tsx
├── EmptyState.tsx
├── BentoGrid.tsx                # Dashboard widget grid
└── StatusPill.tsx               # Colored status indicator

organisms/
├── Sidebar.tsx                  # Navigation sidebar (role-aware)
├── DashboardHeader.tsx          # Top bar with breadcrumbs, profile
├── DashboardShell.tsx           # Main layout wrapper
├── FormRenderer.tsx             # Dynamic form rendering/filling
├── FormBuilder.tsx              # Drag-and-drop form designer
├── PDFPreview.tsx               # PDF viewer
├── ReportViewer.tsx             # Report display with comparison
├── HierarchyTree.tsx            # Org hierarchy visualization
├── ImpersonationBanner.tsx      # Banner shown when impersonating
└── NotificationCenter.tsx

templates/
├── PageLayout.tsx               # Sidebar + header + content area
├── AuthLayout.tsx               # Centered auth card
├── DashboardLayout.tsx          # Widget grid layout
└── PrintLayout.tsx              # Print-optimized layout
```

### 4.3 Panel-Specific Component Trees

**Super Admin Panel:**
```
App
├── Auth (Login)
└── DashboardShell
    ├── Sidebar (Organizations, Users, Templates, Billing, Archived, Settings)
    └── Content Area
        ├── OrganizationList → OrganizationCard → ImpersonateButton
        ├── OrganizationCreate → SaltGenerator, SubscriptionConfig
        ├── StaffList → StaffRow → ImpersonateButton, ArchiveButton
        ├── CustomerList → CustomerRow → ImpersonateButton, ArchiveButton
        ├── GlobalAnalytics → ChartWidgets
        ├── ArchivedViewer → ArchivedFilter
        ├── TemplateBuilder → HTML/CSS/JS Editor, PlaceholderManager
        ├── DynamicFormBuilder → FieldEditor, RangeSetEditor
        └── SubscriptionBilling → BillingHistory, RateManager
```

**Admin Panel:**
```
App
├── Auth (Login)
└── DashboardShell
    ├── Sidebar (Dashboard, Users, Branches, RBAC, HR, Analytics, Templates, Forms)
    └── Content Area
        ├── Dashboard → KPI Cards, Revenue Chart, Patient Stats
        ├── UserManagement → AddUserForm, RoleAssigner
        ├── BranchManagement → BranchList, PolicyEditor
        ├── RBACManager → RoleCreator, PermissionMatrix
        ├── HierarchyView → TreeStructure, ReparteeAssignment
        ├── HRMSPanel → AttendanceView, LeaveApproval, ExpenseManager
        ├── AnalyticsDashboard → Multi-chart reports
        └── TemplateSelector → TemplatePreview, SelectTemplate
```

**Staff Panel:**
```
App
├── Auth (Login)
└── DashboardShell
    ├── Sidebar (Profile, Attendance, Leaves, Approvals, Patients, Observations)
    └── Content Area
        ├── MyProfile → EditProfile, DocumentDownload
        ├── AttendanceTracker → CheckInOut, Calendar
        ├── LeaveManager → ApplyLeave, ViewStatus
        ├── ApprovalQueue → LeaveApproval, ReimbursementApproval
        ├── PatientView → SearchPatient, PatientHistory
        ├── ObservationForm → FormRenderer, CompareReports
        └── ReimbursementForm → SubmitClaim, UploadReceipt
```

**Customer Panel:**
```
App
├── Auth (OTP Login)
└── DashboardShell
    ├── Sidebar (Dashboard, Profile, Family, Documents, Appointments, Bills)
    └── Content Area
        ├── MyDashboard → Quick actions, Upcoming appointments
        ├── ProfileManager → EditDetails, MedicalInfo
        ├── FamilyView → MemberList, AddMember, SwitchView
        ├── DocumentCenter → ReportList, BillList, PrescriptionList, DownloadPDF
        ├── AppointmentBooking → DatePicker, DoctorSelector, ConfirmBooking
        ├── BillViewer → BillDetail, PaymentHistory
        └── ReferralCenter → ReferralCode, ReferredList
```

---

## 5. Key Features Breakdown

### 5.1 Dynamic Form Builder & Renderer

**Technology:** `react-hook-form` for form state, `react-beautiful-dnd` or `@dnd-kit/core` for drag-and-drop field ordering.

**Architecture:**
1. **FormBuilder** (organisms/FormBuilder.tsx) - Available to Super Admin and Admin
   - Canvas area with draggable field types
   - Field property editor (label, type, range sets, formulas, notes)
   - Preview mode
   - Save → persists to `dynamic_form_templates` collection

2. **FormRenderer** (organisms/FormRenderer.tsx) - Available to Staff (doctors/lab techs)
   - Reads template from API
   - Renders fields dynamically
   - Evaluates formulas using a safe expression parser
   - Highlights out-of-range values in bold
   - Supports Save and Save & Print

3. **Print Engine** - Server-side PDF generation
   - Receives form data + selected template
   - Merges with organization's selected report header template
   - Generates PDF using Puppeteer or pdf-lib
   - Returns PDF stream for download/print

### 5.2 Impersonation

**Flow:**
1. Super Admin views Organization List → clicks "Login as Owner" → POST `/api/organizations/:id/impersonate`
2. Backend generates a JWT with the target user's permissions + `impersonatedBy: superAdminId`
3. Super Admin is redirected to Admin Panel (port 3002) with the impersonation token
4. Admin Panel detects impersonation (via `ImpersonationBanner` component)
5. All actions are logged under both accounts
6. Super Admin clicks "Exit Impersonation" → returns to Super Admin panel

**Security:** Impersonation tokens have short expiry (15 min). All impersonated actions are audit-logged.

### 5.3 Data Deletion / Archiving

- **Middleware pattern:** `archiveMiddleware` checks `userType !== 'super_admin'`. If not super admin, transforms DELETE operations into PATCH (set `isArchived: true`).
- Super Admin sees a "View Archived" toggle in every listing.
- Archived records have a visual indicator (faded, strikethrough).

### 5.4 Report Template Builder

- Uses a **code editor component** (Monaco Editor or CodeMirror) for HTML/CSS editing.
- **Placeholder system:** `{{patientName}}`, `{{date}}`, `{{doctorName}}`, `{{diagnosis}}`, etc.
- **Preview mode:** Renders template with sample data.
- Saved templates appear in Admin Panel for selection per report type.

---

## 6. Directory Structure (Monorepo)

```
MHS/
├── .context/                         # Project context, goals, architecture docs
├── packages/
│   ├── shared/                       # @mhs/shared - Shared code
│   │   ├── src/
│   │   │   ├── models/               # TypeScript interfaces
│   │   │   ├── hooks/                # Custom React hooks
│   │   │   ├── components/           # Atomic design components
│   │   │   │   ├── atoms/
│   │   │   │   ├── molecules/
│   │   │   │   ├── organisms/
│   │   │   │   └── templates/
│   │   │   ├── utils/
│   │   │   │   ├── encryption.ts     # SHA-256 + salt encryption
│   │   │   │   ├── formatters.ts     # Date, currency, unit formatters
│   │   │   │   └── validators.ts     # Form validation utilities
│   │   │   ├── api/
│   │   │   │   ├── client.ts         # Axios instance factory
│   │   │   │   └── interceptors.ts   # JWT, orgId injectors
│   │   │   ├── theme/
│   │   │   │   ├── tailwind.config.ts
│   │   │   │   └── glassmorphism.ts  # Glassmorphic style utilities
│   │   │   └── constants/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── super-admin/                  # Super Admin Panel
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── store/                # Zustand stores
│   │   │   ├── api/
│   │   │   └── App.tsx
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   ├── admin/                        # Admin Panel (Owner + Hospital Admin)
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   ├── api/
│   │   │   └── App.tsx
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   ├── staff/                        # Staff Panel
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   ├── api/
│   │   │   └── App.tsx
│   │   ├── package.json
│   │   └── vite.config.ts
│   │
│   └── customer/                     # Customer Panel
│       ├── src/
│       │   ├── pages/
│       │   ├── components/
│       │   ├── hooks/
│       │   ├── store/
│       │   ├── api/
│       │   └── App.tsx
│       ├── package.json
│       └── vite.config.ts
│
├── server/                           # Backend (Express.js)
│   ├── src/
│   │   ├── apps/
│   │   │   ├── super-admin/          # Routes, controllers for Super Admin
│   │   │   ├── admin/                # Routes, controllers for Admin
│   │   │   ├── staff/                # Routes, controllers for Staff
│   │   │   └── customer/             # Routes, controllers for Customer
│   │   ├── shared/
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts           # JWT verification
│   │   │   │   ├── tenant.ts         # orgId extraction & validation
│   │   │   │   ├── rbac.ts           # Permission checking
│   │   │   │   ├── archive.ts        # Archive-on-delete for non-super-admin
│   │   │   │   └── impersonation.ts  # Impersonation token handling
│   │   │   ├── models/               # Mongoose models
│   │   │   ├── services/             # Business logic
│   │   │   ├── utils/
│   │   │   │   ├── encryption.ts     # Field-level encryption
│   │   │   │   ├── salt.ts           # Salt generation & management
│   │   │   │   └── pdf.ts            # PDF generation (Puppeteer)
│   │   │   └── validators/           # Request validation (Zod)
│   │   ├── config/
│   │   │   ├── database.ts           # MongoDB connection
│   │   │   ├── firebase.ts           # Firebase Remote Config
│   │   │   └── env.ts                # Environment configuration
│   │   └── index.ts                  # Server entry point
│   ├── package.json
│   └── tsconfig.json
│
├── .env.example
├── package.json                      # Root package.json (workspaces)
├── turbo.json                        # Turborepo config
├── docker-compose.yml                # MongoDB + server + panels
├── .gitignore
└── README.md
```

---

## 7. Implementation Phases

### Phase 0: Foundation (Week 1-2)
- [ ] Monorepo setup (pnpm workspaces + Turborepo)
- [ ] TypeScript configs
- [ ] MongoDB connection & Mongoose base models
- [ ] Shared packages: models, utils, API client
- [ ] Theme system (Tailwind dark/glassmorphic)
- [ ] Atomic component library (atoms, molecules)
- [ ] Express server scaffold with shared middleware
- [ ] Auth middleware (JWT)

### Phase 1: Super Admin Panel (Week 2-4)
- [ ] Organization CRUD
- [ ] Salt generation & encryption system
- [ ] Subscription & billing logic
- [ ] Feature assignment to organizations
- [ ] Global user listing & search
- [ ] Impersonation system
- [ ] Report template builder
- [ ] Dynamic form builder (global)
- [ ] Archived data viewer
- [ ] Firebase Remote Config auth
- [ ] Super Admin login UI

### Phase 2: Admin Panel (Week 4-7)
- [ ] Owner/Admin authentication
- [ ] Organization & branch management
- [ ] User management (admins, staff, customers)
- [ ] RBAC: roles & permissions
- [ ] Data sharing policies between branches
- [ ] Hierarchy & repartee management
- [ ] Attendance, leaves, payouts
- [ ] Reimbursements & expenses
- [ ] Document management (Form-16, etc.)
- [ ] Analytics dashboard
- [ ] Template selection
- [ ] Org-scoped dynamic form management

### Phase 3: Staff Panel (Week 7-9)
- [ ] Staff authentication
- [ ] Profile management
- [ ] Attendance & leave management
- [ ] Approval workflow for hierarchy
- [ ] Patient history viewing
- [ ] Observation comparison (old vs new)
- [ ] Dynamic form filling & printing
- [ ] HRMS module (pay-out, complaints, policies)
- [ ] Multi-role support

### Phase 4: Customer Panel (Week 9-11)
- [ ] OTP-based authentication
- [ ] Profile management
- [ ] Family member linking
- [ ] Document viewing & downloading
- [ ] Appointment booking
- [ ] Bill viewing
- [ ] Medical history
- [ ] Referral system
- [ ] Hospital facility browsing

### Phase 5: Integration & Polish (Week 11-13)
- [ ] Cross-panel integration testing
- [ ] PDF generation & printing
- [ ] Performance optimization
- [ ] Security audit (encryption, auth, RBAC)
- [ ] CI/CD setup
- [ ] Docker compose for local dev
- [ ] Documentation

---

## 8. Technology Dependencies

### Backend
| Package | Purpose |
|---------|---------|
| express | HTTP framework |
| mongoose | MongoDB ODM |
| jsonwebtoken | JWT auth |
| bcryptjs | Password hashing |
| zod | Request validation |
| puppeteer | PDF generation |
| firebase-admin | Remote Config for Super Admin auth |
| crypto (built-in) | SHA-256, salt generation |
| cors | CORS handling |
| helmet | Security headers |
| morgan | HTTP logging |

### Frontend (Shared)
| Package | Purpose |
|---------|---------|
| react | UI library |
| react-router-dom | Routing |
| zustand | State management |
| react-hook-form | Form handling |
| @dnd-kit/core | Drag and drop (form builder) |
| axios | HTTP client |
| tailwindcss | CSS framework |
| lucide-react | Icons |
| recharts | Charts (analytics) |
| date-fns | Date utilities |
| @monaco-editor/react | Code editor (template builder) |
| sonner | Toast notifications |
| framer-motion | Animations |
| clsx | Conditional classnames |
| react-beautiful-dnd | Drag and drop (form builder alt) |
| mathjs | Safe expression evaluation for dynamic form formulas |

### Additional Backend Dependencies
| Package | Purpose |
|---------|---------|
| node-cron | Scheduled tasks (billing automation) |
| twilio | SMS OTP delivery |
| nodemailer | Email OTP delivery |
| csv-parse / csv-stringify | CSV import/export for dictionaries |
| multer | File uploads (expense receipts, documents) |
| pdfkit | Server-side PDF generation (alternative to Puppeteer) |
| ioredis | Redis client (rate limiting, caching, session store) |
| winston | Structured logging |
| express-rate-limit | Rate limiting |

---

## 8. Subscription Billing Automation

### 8.1 Billing Engine Design

The billing engine is a **cron-based background process** that runs daily and evaluates each organization's subscription to determine if billing is due.

**Cron Schedule:**
```
0 2 * * *   # Runs daily at 2:00 AM UTC
```

**Algorithm:**
```typescript
// billing.service.ts
async function processBillingCycle(): Promise<void> {
  const activeOrgs = await Organization.find({
    status: 'onboarded',
    'subscription.mode': { $ne: 'lifetime' }  // Lifetime = one-time, no recurring
  });

  for (const org of activeOrgs) {
    const today = new Date();
    const nextBilling = org.subscription.nextBillingAt;

    if (nextBilling <= today) {
      if (org.subscription.mode === 'per_user') {
        // Count patient registrations in current period
        const usageCount = await Patient.countDocuments({
          organizationId: org._id,
          createdAt: { $gte: org.subscription.billingPeriodStart, $lte: today }
        });
        await generateInvoice(org, org.subscription.rate * usageCount, usageCount);
      } else {
        await generateInvoice(org, org.subscription.rate, null);
      }

      // Advance next billing date
      const nextDate = computeNextBillingDate(org.subscription.mode, nextBilling);
      await Organization.updateOne(
        { _id: org._id },
        { $set: { 'subscription.nextBillingAt': nextDate } }
      );
    }
  }

  // Mark overdue invoices
  await SubscriptionBilling.updateMany(
    { status: 'pending', createdAt: { $lte: subDays(today, 30) } },
    { $set: { status: 'overdue' } }
  );
}

function computeNextBillingDate(mode: string, current: Date): Date {
  switch (mode) {
    case 'monthly': return addMonths(current, 1);
    case 'yearly': return addYears(current, 1);
    default: return current;
  }
}
```

**Invoice Generation:**
```typescript
async function generateInvoice(org, amount, usageCount): Promise<void> {
  const invoice = await SubscriptionBilling.create({
    organizationId: org._id,
    billingPeriod: {
      start: org.subscription.billingPeriodStart || new Date(),
      end: new Date()
    },
    mode: org.subscription.mode,
    rate: org.subscription.rate,
    usageCount,
    totalAmount: amount,
    status: 'pending',
    invoiceNumber: `INV-${org.code}-${Date.now()}`
  });

  // Generate PDF invoice (optional — async background)
  // await generateInvoicePDF(invoice);

  // Notify Super Admin (async)
  // await notifyBillingEvent('new_invoice', org, invoice);
}
```

### 8.2 Organization Status Transitions & Billing Effects

| Status Change | Billing Effect |
|---|---|
| `lead` → `onboarded` | Billing starts immediately; first period begins now |
| `onboarded` → `paused` | Billing suspended; current period prorated; org access restricted |
| `paused` → `onboarded` | Billing resumes; new period starts from reactivation date |
| `*` → `archived` | All billing stopped; all data preserved; org access revoked |

---

## 9. FHIR/HL7 Interoperability Layer

### 9.1 FHIR Resource Mapping

MHS exposes a FHIR-compliant REST API for interoperability with national health exchanges and external systems.

```
FHIR Base URL: https://api.mhs.com/fhir/v1/{organizationId}
```

| FHIR Resource | MHS Data Source | Endpoint |
|---|---|---|
| **Patient** | `patients` + `users` | `GET /fhir/v1/Patient/{id}` |
| **Observation** | `clinical_observations` | `GET /fhir/v1/Observation/{id}` |
| **DiagnosticReport** | `dynamic_form_templates` (lab type) + formData | `GET /fhir/v1/DiagnosticReport/{id}` |
| **MedicationRequest** | Visits → prescriptions | `GET /fhir/v1/MedicationRequest/{id}` |
| **Encounter** | `visits` | `GET /fhir/v1/Encounter/{id}` |
| **Organization** | `organizations` + `branches` | `GET /fhir/v1/Organization/{id}` |
| **Practitioner** | `users` (doctor/staff) | `GET /fhir/v1/Practitioner/{id}` |
| **Condition** | `visits.diagnosis[]` with ICD-10 codes | `GET /fhir/v1/Condition/{id}` |

### 9.2 FHIR Adapter Pattern

```typescript
// services/fhir/adapter.ts
interface FHIRAdapter<T> {
  toFHIR(internal: any): T;
  fromFHIR(fhir: T): any;
}

class PatientFHIRAdapter implements FHIRAdapter<fhir4.Patient> {
  toFHIR(patient: IPatient): fhir4.Patient {
    return {
      resourceType: 'Patient',
      id: patient.patientId,
      identifier: [{ system: 'MHS', value: patient.patientId }],
      name: [{ family: patient.lastName, given: [patient.firstName] }],
      gender: patient.gender as fhir4.Patient['gender'],
      birthDate: patient.dateOfBirth.toISOString(),
      // ...
    };
  }
}
```

### 9.3 ABDM (India) Integration Readiness

```typescript
// ABDM-specific endpoints (India National Health Authority)
POST   /fhir/v1/abha/generate           # Generate ABHA (Ayushman Bharat Health Account)
GET    /fhir/v1/abha/{abhaId}           # Fetch ABHA-linked patient data
POST   /fhir/v1/hie/consent-request     # Health Information Exchange consent flow
```

---

## 10. Architecture Risk Analysis

### 10.1 Architecture Risks

| Risk | Severity | Likelihood | Mitigation |
|---|---|---|---|
| **Cross-tenant data leak via missing orgId filter** | Critical | Medium | Tenant middleware enforced at Express level; all queries inject `organizationId`; integration tests verify isolation per API endpoint |
| **Salt compromise** | Critical | Low | Salt encrypted with MASTER_KEY before storage; key rotation plan; salt never logged or exposed in API responses |
| **Formula injection in dynamic forms** | High | Low | Sandboxed `mathjs` evaluator; no `eval()` usage; allowlist of mathematical operations only; field references validated against template schema |
| **Impersonation token theft** | High | Low | 15-min JWT expiry; tokens single-use; full audit trail; IP validation optional |
| **MongoDB injection via unsanitized queries** | High | Low | Mongoose parameterized queries; Zod input validation on all endpoints; Mongoose schema validation |
| **PDF generation DoS** | Medium | Medium | Rate limit PDF endpoints; queue large PDF jobs; timeout at 30s; Puppeteer pool with max concurrency |
| **Single MongoDB cluster failure** | High | Low | Replica set with automatic failover; regular backups; documented RTO/RPO in §10.3 of PRD |
| **Billing automation failure** | High | Medium | Idempotent billing (check if already billed for period); retry with exponential backoff; manual trigger endpoint for Super Admin; alert on failure |

### 10.2 Scalability Limits

| Resource | Current Limit | Scaling Strategy |
|---|---|---|
| MongoDB connections | 500 concurrent (M10 Atlas) | Connection pooling; read preference tuning; sharding by `organizationId` at scale |
| Express instances | 1 instance = ~1K req/s | Horizontal scaling behind load balancer; stateless JWT enables any instance |
| PDF generation | 10 concurrent Puppeteer instances | Dedicated PDF worker pool; queue system (Bull/Redis) |
| File uploads | 50MB max per file | Multer limits; streaming uploads; S3/Blob storage offload |
| Real-time bed occupancy | Polling every 30s for 500 beds | WebSocket upgrade path (Socket.io) for real-time; Redis pub/sub for cross-instance sync |

### 10.3 Failure Modes & Recovery Paths

| Failure | Detection | Recovery |
|---|---|---|
| MongoDB primary down | Mongoose connection error → health check fails | Auto-failover to secondary (replica set); retry with exponential backoff |
| JWT secret leak | Security monitoring alert | Rotate JWT_SECRET; invalidate all tokens; force re-login |
| Billing overcharge | Invoice amount mismatch alert | Reconciliation report; manual correction; credit note generation |
| OTP provider down | Twilio/SendGrid error webhook | Auto-failover to secondary provider; console log fallback in dev |
| Encryption key lost | Cannot decrypt any salt | **Catastrophic** — no recovery possible. Keys stored in secure vault (AWS KMS / HashiCorp Vault) with backup. |

---

## 11. Security Boundaries & Trust Model

### 11.1 Security Boundaries

```
┌─────────────────────────────────────────────────────────────────┐
│                    PUBLIC INTERNET                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ SA Panel │  │ Admin    │  │ Staff    │  │ Customer │        │
│  │ :3001    │  │ :3002    │  │ :3003    │  │ :3004    │        │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘        │
│       │             │             │             │               │
│       └─────────────┼─────────────┼─────────────┘               │
│                     │             │                             │
│              ╔══════╧═════════════╧══════╗                      │
│              ║    TRUST BOUNDARY 1       ║ ← JWT Validation     │
│              ║    (Auth Middleware)      ║                      │
│              ╚══════╤════════════════════╝                      │
│                     │                                           │
│              ╔══════╧════════════════════╗                      │
│              ║    TRUST BOUNDARY 2       ║ ← Tenant Middleware  │
│              ║    (orgId Injection)      ║                      │
│              ╚══════╤════════════════════╝                      │
│                     │                                           │
│              ╔══════╧════════════════════╗                      │
│              ║    TRUST BOUNDARY 3       ║ ← RBAC Middleware    │
│              ║    (Permission Check)     ║                      │
│              ╚══════╤════════════════════╝                      │
│                     │                                           │
│              ┌──────┴──────┐                                    │
│              │   MongoDB   │ ← Field-level encryption           │
│              │  (Internal) │                                    │
│              └─────────────┘                                    │
└─────────────────────────────────────────────────────────────────┘
```

### 11.2 Data Flow Vulnerabilities & Controls

| Data Flow | Vulnerability | Control |
|---|---|---|
| Client → API | MITM (Man-in-the-Middle) | HTTPS enforced; HSTS; certificate pinning |
| API → MongoDB | NoSQL injection | Mongoose schema validation; Zod input parsing; parameterized queries |
| API → PDF Generator | HTML injection in templates | Sanitize user input; CSP headers; no inline scripts in templates |
| API → External (OTP/Email) | Credential exposure | Env vars only; never log credentials; rotation policy |
| Super Admin → Impersonation | Privilege escalation | 15-min token; logged; exit cleans up; cannot impersonate other SAs |
| Cross-branch | Data leak via sharing policy bypass | BranchId verified at service layer; policy matrix cached in Redis for performance |

---

## 12. Updated Implementation Phases

### Phase 0: Foundation (Week 1-2) — Unchanged

### Phase 1: Super Admin Panel (Week 2-4)
ADD:
- [ ] Medical Dictionary Management (global dictionaries)
- [ ] Billing automation engine (cron + invoice generation)
- [ ] FHIR interoperability base layer

### Phase 2: Admin Panel (Week 4-7)
ADD:
- [ ] Stay/Blocks/Rooms/Beds management
- [ ] Birth & Operation report templates & listing
- [ ] Consultation payment tracking & daily collection reports
- [ ] Inventory management (items, stock, low-stock alerts)
- [ ] Procurement (PO, GRN, supplier management)
- [ ] HRMS extended: complaints, policies, payroll processing
- [ ] Medical dictionaries (org-scoped additions)

### Phase 3: Staff Panel (Week 7-9)
ADD:
- [ ] Patient medical history viewing with alert flags
- [ ] History editing (doctor) with audit trail
- [ ] Bed occupancy dashboard (view)
- [ ] Birth & operation report recording
- [ ] Consultation payment recording
- [ ] Inventory viewing (pharmacist)
- [ ] Payroll history & Form-16 download

### Phase 4: Customer Panel (Week 9-11) — Unchanged

### Phase 5: Integration & Polish (Week 11-13)
ADD:
- [ ] Billing automation integration testing
- [ ] FHIR API validation against HL7 test suite
- [ ] Cross-panel impersonation audit verification
- [ ] Bed occupancy real-time sync across panels

---

This document serves as the architectural blueprint. All implementation should follow these patterns and conventions strictly.