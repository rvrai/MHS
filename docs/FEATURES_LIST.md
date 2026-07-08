# MHS2 — Complete Features List & Sub-Features

> **Version:** 2.0.0  
> **Date:** 2026-06-27  
> **Status:** Complete — All source files scanned  
> **Sources:** PRD, DESIGN, SCHEMA, IMPLEMENTATION_PLAN, SPRINT_PLAN, Source Code Scans, Playwright Tests

---

## 1. Super Admin Panel (`packages/super-admin`)

**Ports:** 5173 (Vite dev) / 3001 (Express API)  
**Auth:** ID/Password via Firebase Remote Config  
**Accent:** `#8B5CF6` (Purple)

### Source Files
| File | Purpose |
|------|---------|
| `main.tsx` | Entry point, renders App with StrictMode |
| `App.tsx` | BrowserRouter routes to all pages |
| `index.css` | Tailwind layers + dark theme |
| `api/client.ts` | Axios with JWT injection + 401 redirect |
| `store/auth.ts` | Zustand — JWT token, login/logout/checkSession |
| `components/layout/DrawerLayout.tsx` | Sidebar nav + mobile drawer + logout |
| `components/ui/ThemeInput.tsx` | Themed input with label, error, icon |
| `components/ui/ThemeSelect.tsx` | Themed select dropdown |

### Pages & Features

#### LoginPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.1 | ID/Password Login | Firebase Remote Config auth, email + password form, glassmorphic card | ✅ |

#### DashboardPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.2 | KPI Cards | Total Orgs, Active Orgs, MRR, Total Patients, Total Staff | ✅ |
| 1.3 | Revenue Trend Chart | 6-month bar chart with value labels | ✅ |
| 1.4 | Org Status Breakdown | Stats by status (lead/onboarded/paused/archived) | ✅ |
| 1.5 | Quick Actions | Create Organization, View Templates, Manage Forms buttons | ✅ |

#### OrganisationsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.6 | Organization List | Table with search, sort, pagination, status badges | ✅ |
| 1.7 | Status Badges | Lead=Purple, On-Boarded=Green, Paused=Amber, Archived=Gray | ✅ |
| 1.8 | Impersonate Owner | "Login as Owner" button per row → generates 15-min JWT → Admin panel | ✅ |
| 1.9 | Archive/Restore | Soft-delete toggle per organization | ✅ |
| 1.10 | Organization Search | Full-text search by name/code, filter by status/subscription | ✅ |

#### CreateOrgPage.tsx / EditOrgPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.11 | Org Creation Form | Name, Code, Owner Email, Phone fields | ✅ |
| 1.12 | Subscription Config | Mode (Monthly/Yearly/Lifetime/Per-User), Rate, Billing Start | ✅ |
| 1.13 | Feature Toggle Assignment | 20+ feature checkboxes per organization (modules toggle) | ✅ |
| 1.14 | Auto Salt Generation | `crypto.randomBytes(32)` per org, encrypted with MASTER_KEY | ✅ |
| 1.15 | Status Workflow | Lead → On-Boarded (billing starts) → Paused (suspended) → Archived | ✅ |
| 1.16 | Logo/Favicon Settings | URL field for logo and favicon | ⚠️ Bug B02: file upload broken |

#### FeatureControlPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.17 | Feature Toggle Management | Enable/disable modules per organization post-creation | ✅ |

#### DynamicFormsPage.tsx / FormDesignerPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.18 | Global Form List | View all forms with type, category, field count | ✅ |
| 1.19 | Form Designer | Field palette (Text, Number, Dropdown, Checkbox, Radio, Date, Formula, Divider) | ✅ |
| 1.20 | Field Properties | Label, Data Type, Required, Unit (superscript/subscript), Min/Max | ✅ |
| 1.21 | Age/Gender Range Sets | Male/Female/All × MinAge/MaxAge × NormalMin/NormalMax/CriticalMin/CriticalMax | ✅ |
| 1.22 | Formula Expressions | Sandboxed math evaluator (e.g., `field_3 / field_5 * 100`) | ✅ |
| 1.23 | Conditional Notes | Above/Below/In Range + Always Visible per field | ✅ |
| 1.24 | Form Preview | Real-time rendering preview of how form will look to filler | ⚠️ Partial |

#### FormFillerPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.25 | Form Filler (SA View) | Fill forms as Super Admin for testing/preview | ✅ |

#### TemplatesPage.tsx / TemplateBuilder.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.26 | Template List | 14 preset templates (Letterhead, Prescription, Lab Report, Receipt, Appointment Letter) | ✅ |
| 1.27 | Template Builder | Monaco editor for HTML + CSS, placeholder system (`{{hospitalName}}`, `{{patientName}}`, etc.) | ✅ |
| 1.28 | Live Preview | Renders template with sample placeholder data | ✅ |
| 1.29 | Template CRUD | Create, Edit, Delete (hard delete), Set as Default per type | ✅ |

#### HealthPage.tsx / InteractionsPage.tsx / PortalSelector.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 1.30 | System Health | API health status checks for all panels | ✅ |
| 1.31 | Audit Log Viewer | View impersonation history and audit trail | ✅ |
| 1.32 | Portal Selector | Landing page to choose Admin/Staff/Customer panel | ✅ |

### API Endpoints (port 3001)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/login` | FireBase auth login |
| POST | `/api/organizations` | Create organization |
| GET | `/api/organizations` | List all organizations |
| GET | `/api/organizations/:id` | Get org by ID |
| PUT | `/api/organizations/:id` | Update organization |
| PATCH | `/api/organizations/:id/status` | Change org status |
| PUT | `/api/organizations/:id/features` | Update feature toggles |
| POST | `/api/organizations/:id/impersonate` | Generate impersonation JWT |
| GET | `/api/organizations/:id/staff` | List staff for org |
| GET | `/api/organizations/:id/customers` | List customers for org |
| POST | `/api/upload/organization-image` | Upload logo/favicon (multipart) |
| POST | `/api/dynamic-forms` | Create global form |
| GET | `/api/dynamic-forms` | List global forms |
| PUT | `/api/dynamic-forms/:id` | Update global form |
| DELETE | `/api/dynamic-forms/:id` | Hard delete global form |
| POST | `/api/report-templates` | Create template |
| GET | `/api/report-templates` | List templates |
| PUT | `/api/report-templates/:id` | Update template |
| DELETE | `/api/report-templates/:id` | Hard delete template |
| POST | `/api/medical-dictionaries` | Create dictionary entry |
| GET | `/api/medical-dictionaries` | List dictionary entries |
| POST | `/api/medical-dictionaries/import` | Bulk CSV import |
| GET | `/api/billing/dashboard` | SA billing dashboard |
| GET | `/api/billing/organization/:id` | Per-org billing history |
| POST | `/api/billing/invoice/:id/pay` | Mark invoice paid |

---

## 2. Admin Panel (`packages/admin`)

**Ports:** 5174 (Vite dev) / 3002 (Express API)  
**Auth:** ID/Password  
**Accent:** `#3B82F6` (Blue)

### Source Files
| File | Purpose |
|------|---------|
| `App.tsx` | BrowserRouter with 30+ route definitions |
| `main.tsx` | Entry point, renders App |
| `index.css` | Tailwind + glassmorphism utilities |
| `api/client.ts` | Axios with JWT + 401 redirect |
| `store/auth.ts` | Zustand JWT store |
| `components/layout/DashboardShell.tsx` | Sidebar nav + top bar + content area |

### Pages (31 page files)

#### LoginPage.tsx
| # | Feature | Status |
|---|---------|--------|
| 2.1 | Email/Password login with glassmorphic card | ✅ |

#### DashboardPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.2 | Stat Cards | Revenue, Patients, Appointments, Staff count | ✅ |
| 2.3 | Revenue Chart | Bar chart with monthly data | ✅ |
| 2.4 | Appointment Chart | Bar chart with daily counts | ✅ |
| 2.5 | Doctor Performance | Top doctors list with consultation counts | ✅ |
| 2.6 | Referral Donut Chart | Referral source breakdown | ✅ |
| 2.7 | Quick Action Buttons | New Appointment, Register Patient, Manage Staff | ✅ |

#### branches/BranchesPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.8 | Branch List | Table with name, code, address, status | ✅ |
| 2.9 | Branch CRUD | Create/Edit modal with name, code, address, contact | ⚠️ Partial |

#### patients/PatientsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.10 | Patient List | Paginated table with search | ✅ |
| 2.11 | Patient Registration | Modal form: name, DOB, gender, blood group, phone, email, address, emergency contact | ✅ |
| 2.12 | Patient Detail View | Full demographics, insurance, membership type | ⚠️ Partial |

#### appointments/AppointmentsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.13 | Appointment List | Table with patient, doctor, date, status | ✅ |
| 2.14 | Appointment Booking | Select patient, doctor, date, time slot | ⚠️ Partial |
| 2.15 | Reschedule/Cancel | Status change with reason | ⚠️ Partial |

#### admissions/AdmissionsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.16 | Admission List | Patient admissions with bed, dates, status | ⚠️ Partial |
| 2.17 | Admit Patient | Select patient, bed, admission date | ⚠️ Partial |

#### rooms/RoomsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.18 | Room/Bed List | Table of rooms and beds with status | ✅ |
| 2.19 | Bed Status | Available/Occupied/Reserved/Maintenance indicators | ✅ |
| 2.20 | Bed Occupancy Dashboard | Visual grid with color coding (Green/Red/Amber/Gray) | 🔴 Not Built |

#### clinical/ClinicalPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.21 | Clinical Observations List | Filter by patient, form type, date | ⚠️ Partial |
| 2.22 | Observation Detail | View filled form data with values and ranges | ⚠️ Partial |

#### lab/LabPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.23 | Lab Test Listing | Tests by patient, type, date, status | ⚠️ Needs Verify |

#### radiology/RadiologyPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.24 | Radiology Orders | Imaging orders listing | ⚠️ Needs Verify |

#### pharmacy/PharmacyPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.25 | Medicine List | Searchable medicine inventory | ⚠️ Needs Verify |

#### inventory/InventoryPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.26 | Item List | Code, name, category, stock, reorder level | ✅ |
| 2.27 | Stock Status | Current stock levels with reorder indicators | ⚠️ Partial |
| 2.28 | Low Stock Alerts | Red indicators for items below reorder level | 🔴 Not Built |
| 2.29 | Stock Movement Log | IN/OUT transactions per item | 🔴 Not Built |

#### purchase-orders/PurchaseOrdersPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.30 | PO List | Table of purchase orders with status | 🔴 Not Built |
| 2.31 | PO State Machine | Draft→Submitted→Approved→Ordered→Partially Received→Received→Closed | 🔴 Not Built |
| 2.32 | GRN Creation | Goods receipt against PO | 🔴 Not Built |

#### suppliers/SuppliersPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.33 | Supplier List | Name, contact, payment terms, status | ⚠️ Needs Verify |

#### billing/BillingPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.34 | Bill List | Patient bills with status, amount, payment | ⚠️ Partial |
| 2.35 | Bill Creation | Multi-item with service, quantity, price, discount | ⚠️ Partial |
| 2.36 | Payment Tracking | Cash/Card/Cheque/Insurance/Online payments | ⚠️ Partial |

#### consultation-payments/ConsultationPaymentsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.37 | Payment List | Consultation payments by date, doctor | ⚠️ Needs Verify |
| 2.38 | Daily Summary | Cash/card/cheque/third-party totals per day | 🔴 Not Built |
| 2.39 | Bank Reference | Dropdown from bank directory for cheque | 🔴 Not Built |

#### hr/HrPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.40 | Employee List | Staff listing with department, role | ⚠️ Partial |

#### attendance/AttendancePage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.41 | Attendance List | All staff attendance records | ⚠️ Partial |
| 2.42 | Calendar View | Present/Absent/Half-day/On-Leave coloring | ⚠️ Partial |

#### leaves/LeavesPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.43 | Leave List | All leave requests with status | ⚠️ Partial |
| 2.44 | Approve/Reject | Action buttons with optional comment | ⚠️ Partial |
| 2.45 | Leave Balance | Sick/Casual/Earned counts per employee | 🔴 Not Built |
| 2.46 | Approval Chain | Multi-level (Manager→Dept Head→HR) escalation | 🔴 Not Built |

#### payroll/PayrollPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.47 | Payroll List | Past payroll runs per month | ⚠️ Partial |
| 2.48 | Payroll Processing | Earnings (Basic/HRA/DA/Allowances), Deductions (PF/PT/TDS/Advances), Net Pay calc | 🔴 Not Built |

#### hospital-expenses/HospitalExpensesPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.49 | Expense List | Categorized expenses with receipts | ⚠️ Needs Verify |

#### hr-complaints/HrComplaintsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.50 | Complaint List | Status tracking, HR assignment | 🔴 Not Built |

#### hr-policies/HrPoliciesPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.51 | Policy List | Version history, acknowledgment tracking | 🔴 Not Built |

#### rbac/RbacPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.52 | Role List | Custom roles with description | ✅ |
| 2.53 | Permission Matrix | Module × Sub-module × (Read/Write/Update/Delete) | ⚠️ Partial |
| 2.54 | Role Assignment | Assign roles to staff members | ⚠️ Partial |

#### birth-reports/BirthReportsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.55 | Birth Report List | Mother, baby gender, date, doctor | ⚠️ Partial |
| 2.56 | Birth Report Detail | Full details with complications | ⚠️ Partial |

#### operation-reports/OperationReportsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.57 | Operation Report List | Patient, procedure, surgeon, date, status | ⚠️ Partial |
| 2.58 | Operation Detail | Pre/Intra/Post-op notes, complications | ⚠️ Partial |

#### reports/ReportsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.59 | Report Placeholder Cards | Static cards with report names | ⚠️ Shallow Shell |
| 2.60 | Real Chart Data | Revenue, doctor performance, referrals, appointments | 🔴 Not Built |
| 2.61 | PDF/Excel Export | Report downloads | 🔴 Not Built |

#### settings/SettingsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.62 | Org Profile | Name, logo, colors, timezone, currency | ⚠️ Partial |
| 2.63 | Template Selection | Choose letterhead/prescription/lab/receipt templates | ⚠️ Partial |

#### dynamic-forms/DynamicFormsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.64 | Org Form List | View org-scoped forms | ⚠️ Partial |
| 2.65 | Form Designer (Org) | Extend global forms with org fields | ⚠️ Partial |

#### facilities/FacilitiesPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.66 | Facility List | Categories (Diagnostics/Pharmacy/Cafeteria/Parking/Ambulance/Blood Bank) | ⚠️ Needs Verify |

#### vaccination/VaccinationPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.67 | Vaccination Records | Immunization list | ⚠️ Needs Verify |

#### ward-supply/WardSupplyPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 2.68 | Ward Supply List | Supply management per ward | ⚠️ Needs Verify |

### Missing Admin Features (not in codebase)
| # | Feature | Priority |
|---|---------|----------|
| 2.69 | Data Sharing Policy Matrix UI | 🔴 CRITICAL |
| 2.70 | Data Sharing Middleware Enforcement | 🔴 CRITICAL |
| 2.71 | Hierarchy Tree Visualization | 🔴 HIGH |
| 2.72 | Conflict Detection on Leave Approval | 🔴 HIGH |
| 2.73 | COGS Auto-Posting on Inventory Sale | 🔴 MEDIUM (Future) |

### API Endpoints (port 3002)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/login` | Admin login |
| GET | `/api/branches` | List branches |
| POST | `/api/branches` | Create branch |
| PUT | `/api/branches/:id` | Update branch |
| DELETE | `/api/branches/:id` | Archive branch |
| GET | `/api/patients` | List patients |
| POST | `/api/patients` | Register patient |
| GET | `/api/patients/:id` | Get patient detail |
| PUT | `/api/patients/:id` | Update patient |
| GET | `/api/appointments` | List appointments |
| POST | `/api/appointments` | Book appointment |
| PUT | `/api/appointments/:id` | Update/reschedule |
| GET | `/api/visits` | List visits |
| POST | `/api/visits` | Create visit |
| PUT | `/api/visits/:id` | Update visit status |
| GET | `/api/beds` | List beds |
| PUT | `/api/beds/:id/status` | Update bed status |
| GET | `/api/observations` | List clinical observations |
| POST | `/api/observations` | Save observation |
| GET | `/api/prescriptions` | List prescriptions |
| POST | `/api/prescriptions` | Create prescription |
| GET | `/api/bills` | List bills |
| POST | `/api/bills` | Create bill |
| PUT | `/api/bills/:id/payment` | Record payment |
| GET | `/api/inventory` | List inventory items |
| POST | `/api/inventory` | Create item |
| PUT | `/api/inventory/:id` | Update item |
| GET | `/api/attendance` | List attendance |
| POST | `/api/attendance` | Mark attendance |
| GET | `/api/leaves` | List leaves |
| PUT | `/api/leaves/:id/status` | Approve/reject leave |
| GET | `/api/reimbursements` | List reimbursements |
| GET | `/api/payroll` | List payroll runs |
| GET | `/api/roles` | List RBAC roles |
| POST | `/api/roles` | Create role |
| PUT | `/api/roles/:id` | Update role permissions |
| GET | `/api/staff` | List staff users |
| POST | `/api/staff` | Create staff user |
| GET | `/api/facilities` | List facilities |
| POST | `/api/facilities` | Create facility |
| GET | `/api/reports/revenue` | Revenue analytics |
| GET | `/api/reports/doctor-performance` | Doctor performance data |
| GET | `/api/reports/referrals` | Referral analytics |
| GET | `/api/reports/appointment-trends` | Appointment trends |

---

## 3. Staff Panel (`packages/staff`)

**Ports:** 5176 (Vite dev) / 3003 (Express API)  
**Auth:** ID/Password  
**Accent:** `#10B981` (Green)

### Source Files
| File | Purpose |
|------|---------|
| `App.tsx` | BrowserRouter with 12 route definitions |
| `api/client.ts` | Axios with JWT + 401 redirect |
| `store/auth.ts` | Zustand JWT store |
| `components/layout/DashboardShell.tsx` | Sidebar + header layout with nav items |

### Pages (12 of 18 planned — 6 missing)

#### LoginPage.tsx
| # | Feature | Status |
|---|---------|--------|
| 3.1 | Email/Password login, "Doctor / Nurse / Lab Login" subtitle | ✅ |

#### DashboardPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.2 | Check-in/Check-out Buttons | Timestamp recording | ✅ |
| 3.3 | Stats Cards | Pending leaves, reimbursements, shifts | ✅ |
| 3.4 | Quick Navigation | Dashboard, Attendance, Leaves, Reimbursements links | ✅ |

#### AttendancePage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.5 | Monthly Records | Check-in/out times, pagination by month | ✅ |
| 3.6 | Status Badges | Present/Absent/Half-day/On-Leave | ⚠️ Partial (needs color coding) |

#### LeavePage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.7 | Leave List | Filter by status, paginated | ✅ |
| 3.8 | Apply Leave | Modal with type (Sick/Casual/Annual/Maternity/Paternity), dates, reason | ✅ |
| 3.9 | Leave Balance | Sick/Casual/Earned counts | 🔴 Not Built |
| 3.10 | Status Tracking | Pending/Approved/Rejected with approver name | ⚠️ Partial |

#### ReimbursementPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.11 | Claim List | Paginated with status | ✅ |
| 3.12 | Submit Claim | Form: amount, category, description, bill attachment | ✅ |
| 3.13 | Status Tracking | Pending/Approved/Rejected/Paid | ⚠️ Partial |

#### ProfilePage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.14 | View/Edit Profile | Personal details, contact info | ✅ |

#### PatientsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.15 | Patient Search | By name, MRN | ⚠️ Partial (needs fuzzy matching) |
| 3.16 | Patient Detail | Demographics, contact, insurance | ⚠️ Partial (needs decrypted PII) |
| 3.17 | Visit History | Timeline of past visits | ⚠️ Partial |
| 3.18 | Quick Actions | New Visit, View History, Print Card buttons | 🔴 Not Built |

#### VisitsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.19 | Visit List | Patient visits with date, type, status | ⚠️ Partial |
| 3.20 | Create Visit | Patient select, type (OPD/IPD/Emergency), doctor, dept | 🔴 Not Built |
| 3.21 | Vitals Capture | BP, Pulse, Temp, SpO2, Weight, Height, BMI auto-calc | 🔴 Not Built |
| 3.22 | ICD-10 Diagnosis | Auto-suggest dropdown | 🔴 Not Built |
| 3.23 | Old vs New Comparison | Side-by-side with bold changed values | 🔴 Not Built |

#### DynamicFormFiller.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.24 | Form Selector | Dropdown of available clinical/lab forms | 🔴 Not Built |
| 3.25 | Dynamic Field Rendering | All field types rendered from schema | 🔴 Not Built |
| 3.26 | Age/Gender Range Validation | Auto-detect, apply correct range set | 🔴 Not Built |
| 3.27 | Out-of-Range Bold Red | Bold red text + ⚠️ icon | 🔴 Not Built |
| 3.28 | Formula Auto-Calc | BMI, eGFR, MAP from dependencies | 🔴 Not Built |
| 3.29 | Conditional Notes | Above/below range auto-display | 🔴 Not Built |
| 3.30 | Unit Formatting | Superscript/subscript (mg/dL, mm³) | 🔴 Not Built |
| 3.31 | Save Only | Persist data, stay on page, toast | 🔴 Not Built |
| 3.32 | Save & Print | Generate PDF + open print dialog | 🔴 Not Built |

#### BedOccupancyPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.33 | Bed Grid (Read-Only) | Ward→Room→Bed visual layout | ⚠️ Partial |
| 3.34 | Color Coding | Green=Avail, Red=Occup, Amber=Res, Gray=Maint | ⚠️ Partial |
| 3.35 | Patient Details Panel | Click bed → patient info slide-out | 🔴 Not Built |

#### BirthReportsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.36 | Birth Report List | Search by mother name/date | ⚠️ Partial |
| 3.37 | Record Birth | Form: mother, baby gender, weight, time, APGAR, delivery type | 🔴 Not Built |
| 3.38 | Birth Certificate Print | PDF generation | 🔴 Not Built |

#### OperationReportsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.39 | Operation Report List | Filter by patient/surgeon/date/status | ⚠️ Partial |
| 3.40 | Record Operation | Form: patient, procedure, surgeon, anesthetist, pre/post-op | 🔴 Not Built |
| 3.41 | Status Workflow | Scheduled→In Progress→Completed→Report Pending→Closed | 🔴 Not Built |
| 3.42 | OT Scheduling | Avoid double-booking | 🔴 Not Built |

#### PharmacyInventoryPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 3.43 | Read-Only Inventory | View stock, search by name/manufacturer | ⚠️ Partial |
| 3.44 | Low Stock Indicators | Red indicators | ⚠️ Partial |
| 3.45 | RBAC Enforcement | No Add/Edit/Delete for pharmacist role | 🔴 Not Built |

### Missing Staff Pages (not in codebase)
| # | Feature | Priority | Module |
|---|---------|----------|--------|
| 3.46 | Approval Queue (hierarchy-based) | 🔴 CRITICAL | M08 |
| 3.47 | Consultation Payment Recording | 🔴 HIGH | M24 |
| 3.48 | Pay-out History / Form-16 | 🔴 HIGH | M26 |

### API Endpoints (port 3003)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/login` | Staff login |
| GET | `/api/patients/search` | Patient search |
| GET | `/api/patients/:id` | Patient detail |
| GET | `/api/patients/:id/visits` | Patient visit history |
| POST | `/api/visits` | Create visit |
| GET | `/api/visits/:id` | Get visit detail |
| PUT | `/api/visits/:id` | Update visit |
| GET | `/api/dynamic-forms` | List available forms |
| POST | `/api/observations` | Save observation |
| GET | `/api/observations/:id` | Get observation |
| POST | `/api/observations/:id/print` | Generate PDF |
| GET | `/api/observations/compare` | Side-by-side comparison |
| GET | `/api/attendance/my` | Own attendance records |
| POST | `/api/attendance/check-in` | Check in |
| POST | `/api/attendance/check-out` | Check out |
| GET | `/api/leaves/my` | Own leaves |
| POST | `/api/leaves` | Apply leave |
| GET | `/api/reimbursements/my` | Own claims |
| POST | `/api/reimbursements` | Submit claim |
| GET | `/api/payroll/my` | Own payouts |
| GET | `/api/approvals/pending` | Pending approvals |
| POST | `/api/approvals/:id/approve` | Approve |
| POST | `/api/approvals/:id/reject` | Reject |
| GET | `/api/beds/occupancy` | Bed occupancy data |
| POST | `/api/birth-reports` | Record birth |
| GET | `/api/birth-reports` | List birth reports |
| POST | `/api/operation-reports` | Record operation |
| GET | `/api/operation-reports` | List operations |
| PUT | `/api/operation-reports/:id/status` | Update op status |
| POST | `/api/consultation-payments` | Record payment |
| GET | `/api/inventory` | View inventory (read-only) |

---

## 4. Customer Panel (`packages/customer`)

**Ports:** 5177 (Vite dev) / 3004 (Express API)  
**Auth:** OTP (Mobile/Email)  
**Accent:** `#06B6D4` (Cyan)

### Source Files
| File | Purpose |
|------|---------|
| `App.tsx` | BrowserRouter with 7 route definitions |
| `api/client.ts` | Axios with JWT + 401 redirect |
| `store/auth.ts` | Zustand JWT store |
| `components/layout/CustomerShell.tsx` | Top nav (Dashboard, Profile, Reports, Appointments, Family) + logout |

### Pages (7 pages)

#### LoginPage.tsx — ✅ Playwright Verified
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 4.1 | OTP Request | Mobile/Email input, "Send OTP" button | ✅ |
| 4.2 | OTP Verification | 6-digit input, "Verify & Sign In", 5-min expiry, resend after 60s | ✅ |
| 4.3 | Auto-Registration | New mobile auto-creates patient account | ✅ |
| 4.4 | JWT Issuance | 15-min access + 7-day refresh token | ✅ |
| 4.5 | Glassmorphic Design | Dark theme, glass card, cyan accent | ✅ Verified |

#### DashboardPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 4.6 | Welcome Message | "Hello, [Name]" with patient name | ✅ |
| 4.7 | Quick Action Cards | Book Appointment, Reports, Bills, Family Access | ✅ |
| 4.8 | Upcoming Appointments | List of scheduled appointments | ⚠️ Partial |
| 4.9 | Recent Documents | Last few reports/bills | ⚠️ Partial |

#### ProfilePage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 4.10 | View/Edit Profile | Personal details, contact info | ✅ |

#### FamilyPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 4.11 | Family Member List | Linked family members with relationship | ✅ |
| 4.12 | Add Family Member | Send OTP/link for consent | ✅ |
| 4.13 | View Switching | Dropdown to switch to family member view | ✅ |
| 4.14 | Access Revocation | Remove family link | ✅ |

#### ReportsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 4.15 | Document List | Reports, bills, prescriptions, appointment letters | ⚠️ Partial |
| 4.16 | Document Filters | Filter by type (Reports/Bills/Prescriptions/Letters) | 🔴 Not Built |
| 4.17 | PDF Download | Download with org template | ⚠️ Partial |
| 4.18 | Family Documents | Access family docs (consent-gated) | ⚠️ Partial |
| 4.19 | Date Range Search | Search documents by date | 🔴 Not Built |

#### BillsPage.tsx
| # | Feature | Sub-Features | Status |
|---|---------|-------------|--------|
| 4.20 | Bill List | Pending/Paid summary cards, bill table | ✅ |
| 4.21 | Bill Details | Itemized view with service, quantity, price, discounts, total | ⚠️ Partial |
| 4.22 | Payment History | All payments, outstanding balance | ⚠️ Partial |

### Missing Customer Pages (not in codebase)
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

### API Endpoints (port 3004)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/auth/send-otp` | Send OTP to mobile/email |
| POST | `/api/auth/verify-otp` | Verify OTP, issue JWT |
| GET | `/api/profile` | Get own profile |
| PUT | `/api/profile` | Update profile |
| GET | `/api/family` | List family members |
| POST | `/api/family` | Add family member |
| DELETE | `/api/family/:id` | Remove family member |
| GET | `/api/documents` | List own documents |
| GET | `/api/documents/:id/download` | Download document PDF |
| GET | `/api/bills/my` | List own bills |
| GET | `/api/appointments` | List appointments |
| POST | `/api/appointments` | Book appointment |
| PUT | `/api/appointments/:id` | Reschedule/cancel |
| GET | `/api/referrals` | Referral links |
| POST | `/api/referrals` | Generate referral link |

---

## 5. Shared/Cross-Cutting Features

### Security & Encryption
| # | Feature | Status |
|---|---------|--------|
| 5.1 | Org-specific 256-bit salt via `crypto.randomBytes(32)` | ✅ |
| 5.2 | SHA-256 one-way hash for searchable fields (emailHash, phoneHash) | ✅ |
| 5.3 | AES-256-GCM symmetric encryption for decryptable fields (emailEncrypted, phoneEncrypted) | ✅ |
| 5.4 | Master Encryption Key (env variable MASTER_ENCRYPTION_KEY) | ✅ |
| 5.5 | Helmet + HSTS for HTTPS enforcement | ✅ |
| 5.6 | Rate limiting (100/min auth, 1000/min API) | ✅ |
| 5.7 | Zod input validation on all API inputs | ✅ |
| 5.8 | CSP + XSS prevention headers | ✅ |
| 5.9 | CORS whitelist per panel origin | ✅ |
| 5.10 | JWT short-lived access (15 min) + refresh rotation + logout blacklist | ✅ |

### Tenant Isolation
| # | Feature | Status |
|---|---------|--------|
| 5.11 | Mongoose tenant plugin (`organizationId` + `isArchived: false` auto-filter) | ✅ |
| 5.12 | Tenant middleware extracts orgId from JWT | ✅ |
| 5.13 | Super Admin bypass (no orgId in SA JWT) | ✅ |

### Audit Trail
| # | Feature | Status |
|---|---------|--------|
| 5.14 | All CRUD + login/logout/impersonate/export actions logged | ✅ |
| 5.15 | Dedicated `audit_logs` + `impersonation_logs` collections | ✅ |
| 5.16 | TTL indexes: OTPs 5 min, audit 2 years, impersonation 1 year | ✅ |

### PDF Generation
| # | Feature | Status |
|---|---------|--------|
| 5.17 | Template merging (HTML/CSS + data) | ✅ |
| 5.18 | Multi-type support (clinical, lab, prescription, bill, birth, operation, payslip) | ⚠️ Partial |
| 5.19 | Print preview modal | ⚠️ Partial |
| 5.20 | Async queue for scale | 🔴 Not Built |

### Medical Dictionaries
| # | Feature | Status |
|---|---------|--------|
| 5.21 | 8 dictionary types (Diagnosis, Procedure, Medicine, Exam Type, Consultation Reason, Exam Conclusion, Bank, Referent Doctor) | ✅ |
| 5.22 | Global (SA) + org-scoped (Admin) pattern | ✅ |
| 5.23 | ICD-10 auto-suggest | ✅ |
| 5.24 | CSV/Excel bulk import/export | ✅ |
| 5.25 | Multi-language support (label + labelLocal) | ✅ |

### White-Label Theming
| # | Feature | Status |
|---|---------|--------|
| 5.26 | Per-org CSS variables (primary/secondary colors, logo, favicon) | ⚠️ Partial |
| 5.27 | Template selection per org (letterhead/prescription/lab/receipt) | ✅ |
| 5.28 | Portal branding (title, logo, favicon) | ⚠️ Partial |

### Dynamic Form System
| # | Feature | Status |
|---|---------|--------|
| 5.29 | Global form definition (SA) | ✅ |
| 5.30 | Org-scoped extension (Admin) | ⚠️ Partial |
| 5.31 | Form rendering engine (client-side from schema) | ⚠️ Partial |
| 5.32 | Sandboxed formula evaluator (no eval, allowlist math functions only) | ✅ |
| 5.33 | Age/gender range validation with critical ranges | ✅ |

### RBAC & Hierarchy
| # | Feature | Status |
|---|---------|--------|
| 5.34 | Role CRUD with permission matrix | ⚠️ Partial |
| 5.35 | Multi-role assignment (permissions union) | ⚠️ Partial |
| 5.36 | RBAC middleware (module/submodule × CRUD per request) | ⚠️ Partial |
| 5.37 | Hierarchy (repartee) assignment with tree | ⚠️ Partial |
| 5.38 | Approval chain routing through hierarchy | 🔴 Not Built |
| 5.39 | Data sharing policy matrix + middleware | 🔴 Not Built |

---

## 6. Database Collections (37 total — from SCHEMA.md)

| # | Collection | Documents |
|---|-----------|-----------|
| 1 | `organizations` | Hospital organizations with subscription, features, settings, templates |
| 2 | `branches` | Branches with address, contact, data sharing policies |
| 3 | `facilities` | Hospital facilities (diagnostics, pharmacy, cafeteria, etc.) |
| 4 | `users` | All user types (super_admin, owner, admin, staff, customer) with RBAC |
| 5 | `rbac_roles` | Custom roles with permission matrix |
| 6 | `otps` | OTP records (TTL: 5 min) |
| 7 | `patients` | Patient records with medical profile, insurance, family, referrals |
| 8 | `family_groups` | Family member linking with consent |
| 9 | `visits` | Patient visits (OP/IP/ER) with vitals, diagnosis, billing |
| 10 | `clinical_observations` | Filled dynamic form data with range validation |
| 11 | `prescriptions` | Medication prescriptions linked to visits |
| 12 | `dynamic_form_templates` | Form definitions (global + org-scoped) |
| 13 | `report_templates` | HTML/CSS templates for reports |
| 14 | `attendance` | Staff check-in/out records |
| 15 | `leaves` | Leave applications with approval chain |
| 16 | `reimbursements` | Reimbursement claims with status |
| 17 | `bills` | Patient bills with items, payments |
| 18 | `subscription_billings` | Organization subscription invoices |
| 19 | `medical_dictionaries` | ICD-10, CCAM, medicines, exams, banks, referent doctors |
| 20 | `blocks` | Hospital blocks per branch |
| 21 | `departments` | Departments under blocks with HOD |
| 22 | `rooms` | Rooms under departments with type/floor |
| 23 | `beds` | Beds under rooms with status and current patient |
| 24 | `stays` | Patient stays with admission/discharge/transfer |
| 25 | `birth_reports` | Birth records linked to patient/doctor |
| 26 | `operation_reports` | Operation records with pre/intra/post-op notes |
| 27 | `consultation_payments` | Per-visit payment tracking (cash/card/cheque/third-party) |
| 28 | `inventory_items` | Medicine/supply items with stock levels |
| 29 | `inventory_transactions` | Stock movement log (IN/OUT) |
| 30 | `purchase_orders` | Procurement orders with state machine |
| 31 | `goods_receipt_notes` | GRN linked to purchase orders |
| 32 | `suppliers` | Supplier management |
| 33 | `hr_complaints` | HR complaint tracking |
| 34 | `hr_policies` | HR policies with version history |
| 35 | `payroll_records` | Payroll runs with earnings/deductions |
| 36 | `audit_logs` | All action audit trail (TTL: 2 years) |
| 37 | `impersonation_logs` | Impersonation session tracking (TTL: 1 year) |

---

## 7. Summary — Implementation Status

| Panel | Complete | Partial/Needs Verify | Not Built | Total |
|-------|----------|---------------------|-----------|-------|
| **Super Admin** | 25 | 5 | 1 | 31 |
| **Admin** | 10 | 35 | 25 | 70 |
| **Staff** | 8 | 15 | 25 | 48 |
| **Customer** | 10 | 10 | 9 | 29 |
| **Shared/System** | 18 | 10 | 4 | 32 |
| **Database** | 37 | 0 | 0 | 37 |
| **TOTAL** | **108** | **75** | **64** | **~247** |

**Overall completion: ~55%**

### 🚀 Top 10 Quick Wins (under 2 weeks)
| # | Quick Win | Panel | Hours |
|---|-----------|-------|-------|
| QW01 | Add `autocomplete="current-password"` to password inputs | All | 0.5 |
| QW02 | Replace cdn.tailwindcss with PostCSS plugin | All | 2 |
| QW03 | Add favicon to all panels (fix Bug B01-5) | All | 1 |
| QW04 | Empty state components on all list pages | Admin | 4 |
| QW05 | Skeleton loaders on data-fetching views | All | 4 |
| QW06 | CSV Export on inventory, payments, patients | Admin | 2 |
| QW07 | Patient Quick Actions (New Visit, View History) | Staff | 2 |
| QW08 | Leave Balance Card on leave pages | Staff, Admin | 2 |
| QW09 | Bank Reference dropdown for cheque payments | Admin, Staff | 1 |
| QW10 | Date range filter on all list pages | Admin | 3 |

### 🐛 Known Bugs from Playwright Tests
| ID | Issue | Panel | Severity |
|----|-------|-------|----------|
| T01 | cdn.tailwindcss.com in production | All | ⚠️ Low |
| T02 | Missing autocomplete on password fields | Staff | ⚠️ Low |
| T03 | 404 on static resource (favicon match B01-5) | Both | 🟡 Medium |
| T04 | MongoDB required for backend (not running) | All | 🔴 Blocks |
| T05 | Super Admin not auto-launched in `pnpm dev` | SA | ⚠️ Low |