# MHS2 — Final Sprint Plan (Remaining ~20 Items)

> **Date:** 2026-07-05
> **Overall Completion:** ~82%
> **Total Remaining Effort:** ~14 dev days across 4 sprints
> **Source:** Direct file audit of all admin/staff/customer pages and backend routes

---

## Current State

| Panel | Backend | Frontend | Remaining |
|-------|---------|----------|-----------|
| Super Admin | ✅ 98% | ✅ 95% | 1 partial (form preview) |
| Admin | ✅ 92% | ⚠️ 82% | 3 dead buttons + 4 read-only/shell pages |
| Staff | ✅ 88% | ⚠️ 80% | 3 frontend gaps + calendar view |
| Customer | ✅ 85% | ✅ 75% | Appointment booking flow + SMS reminders |
| Shared | ✅ 85% | ⚠️ 60% | Design system molecules, error states, PDF queue |

---

## Sprint F1: Admin Dead Buttons + Backend Stubs (3 days)

### F1.1: FacilitiesPage — Add Facility Modal (0.5 day)
**File:** `packages/admin/src/pages/facilities/FacilitiesPage.tsx`
**Issue:** "Add Facility" button (line 64) has no onClick handler.
**Fix:**
- Add `showCreate` state + `form` state (name, category, description, contact, hours, location)
- Add `onClick={() => setShowCreate(true)}` to the button
- Add create modal with form fields: name*, category* (select: Diagnostics/Pharmacy/Cafeteria/Parking/Ambulance/Blood Bank), description, contact phone, operating hours, location
- Add `handleCreate` → `POST /api/facilities` → refresh list
- API already exists: `POST /api/facilities` (real controller)

### F1.2: HospitalExpensesPage — Record Expense Modal (0.5 day)
**File:** `packages/admin/src/pages/hospital-expenses/HospitalExpensesPage.tsx`
**Issue:** "Record Expense" button (line 86) has no onClick handler.
**Fix:**
- Add `showCreate` state + `form` state (category, amount, description, expenseDate, vendor, receiptUrl)
- Add onClick + create modal with: category* (select), amount* (number), description, date, vendor name, receipt URL
- Add `handleCreate` → `POST /api/hospital-expenses` → refresh list + summary
- API already exists: `POST /api/hospital-expenses` (real controller)

### F1.3: WardSupplyPage — New Requisition Modal (0.5 day)
**File:** `packages/admin/src/pages/ward-supply/WardSupplyPage.tsx`
**Issue:** "New Requisition" button (line 92) has no onClick handler. (Approve/Dispatch/Reject buttons already work.)
**Fix:**
- Add `showCreate` state + `form` state (wardName, items array, notes)
- Add onClick + create modal with: ward/department*, item rows (item name, quantity, unit), notes
- Add `handleCreate` → `POST /api/ward-supply/requisitions` → refresh list
- API already exists: `POST /api/ward-supply/requisitions` (real controller)

### F1.4: Admin Backend Stubs → Real (0.5 day)
**File:** `server/src/apps/admin/index.ts`

| Route | Current | Fix |
|-------|---------|-----|
| `GET /api/users` | `res.json({ data: [] })` | Query User model with org filter, pagination, search |
| `POST /api/users` | `res.json({ message: 'Add user' })` | Create user with role assignment, org association |
| `GET /api/hierarchy` | `res.json({ data: [] })` | Query Employee model, build reporting tree |
| `GET /api/rooms` | `res.json({ data: [] })` | Query Room model with beds populated |
| `GET /api/departments` | `res.json({ data: [] })` | Query departments/blocks within org |

### F1.5: ReportsPage — Static Shell → Live Analytics (1 day)
**File:** `packages/admin/src/pages/reports/ReportsPage.tsx`
**Issue:** Zero React hooks. 6 static hardcoded cards with no onClick, no API calls.

**Fix — Replace entire component:**
1. Add `useState`/`useEffect` for data fetching
2. Replace 6 static cards with live data:
   - **Revenue Report:** Fetch `GET /api/reports/revenue` → display total + bar chart (inline SVG or simple div bars)
   - **Patient Statistics:** Fetch `GET /api/reports/patients` → count by month, new registrations
   - **Appointment Analysis:** Fetch `GET /api/reports/appointment-trends` → daily trend line
   - **Doctor Performance:** Fetch `GET /api/reports/doctor-performance` → top 5 doctors ranked list
   - **Pharmacy Overview:** Fetch drugs low-stock stats
   - **Inventory Status:** Fetch `GET /api/inventory/low-stock` → low stock summary
3. Add date range filter (7d/30d/90d)
4. Add CSV export button for each report
5. Add loading skeleton state

---

## Sprint F2: Admin Read-Only → Full Features (3 days)

### F2.1: AttendancePage — Create Attendance Records (1 day)
**File:** `packages/admin/src/pages/attendance/AttendancePage.tsx`
**Issue:** Read-only list display. No way to create or edit attendance records.

**Fix:**
- Add **Mark Attendance** button with modal
- Form: select employee (from HR employees list), date, status (present/absent/half-day/on-leave), check-in time, check-out time, notes
- Also add **Bulk Mark** option: select department → list all employees → mark all present/absent
- Add calendar month view: grid with date cells colored by status (Green=present, Red=absent, Amber=half-day, Blue=on-leave)
- API: `POST /api/hr/attendance` (already exists), `GET /api/hr/attendance` (enhance with date range)

### F2.2: ConsultationPaymentsPage — Record Payment Modal (0.5 day)
**File:** `packages/admin/src/pages/consultation-payments/ConsultationPaymentsPage.tsx`
**Issue:** Read-only display. No create form. Already has daily summary cards.

**Fix:**
- Add **Record Payment** button with modal
- Form: patient ID, doctor ID, visit ID, payment date, amounts (cash/card/cheque/third-party), bank reference for cheque
- Live total calculation as amounts are entered
- On save → `POST /api/consultation-payments` → refresh list + summary
- API already exists: `POST /api/consultation-payments` (real controller)

### F2.3: ClinicalPage — Create Clinical Note Modal (0.5 day)
**File:** `packages/admin/src/pages/clinical/ClinicalPage.tsx`
**Issue:** Read-only tabbed display (SOAP, Vitals, Examination, Prescription tabs). No create form.

**Fix:**
- Add **New Note** button with modal
- Form: patient ID*, note type* (SOAP/Vitals/Examination/Prescription), content*
- Auto-populate date and doctor
- On save → `POST /api/clinical-notes` → refresh list
- Add ability to sign a note: `PATCH /api/clinical-notes/:id/sign`
- API already exists: `POST /api/clinical-notes`, `GET /api/clinical-notes` (real controllers)

### F2.4: Bed Occupancy — Admin Visual Dashboard (1 day)
**File:** `packages/admin/src/pages/rooms/RoomsPage.tsx` (enhance existing)
**Issue:** Has room/bed list but no visual occupancy dashboard.

**Fix:**
- Add tab toggle: "List View" / "Grid View"
- Grid View: Ward → Room → Bed hierarchy with CSS grid
- Color coding: 🟢 Available / 🔵 Occupied / 🟡 Reserved / ⚫ Maintenance
- Occupancy percentage meter at top (occupied/total × 100)
- Click occupied bed → slide-out panel with: patient name, admission date, expected discharge, transfer button
- Transfer flow: select target bed from available beds dropdown → confirm → audit log
- Real-time refresh: 30s polling via `GET /api/beds/occupancy`

---

## Sprint F3: Staff Panel Polish + Design System (4 days)

### F3.1: Staff Attendance — Calendar Grid View (1 day)
**File:** `packages/staff/src/pages/AttendancePage.tsx`
**Issue:** Has check-in/out buttons but only flat table view, no calendar grid.

**Fix:**
- Add month calendar grid component
- Render 5×7 or 6×7 grid (Mon-Sun or Sun-Sat) for current month
- Each day cell colored by status: Green=present, Red=absent, Amber=half-day, Blue=on-leave, Gray=no record
- Click day → show detail: check-in time, check-out time, hours worked
- Month navigation: ← prev month | current month/year | next month →
- Keep existing check-in/check-out buttons at top
- API: `GET /api/hr/attendance` already returns real data

### F3.2: Staff BirthReports — Print Certificate (0.5 day)
**File:** `packages/staff/src/pages/BirthReportsPage.tsx`
**Issue:** Has recording form but no print certificate button. Printer icon imported but unused.

**Fix:**
- Add "Print Certificate" button to each birth report row
- Calls `GET /api/observations/:id/print?type=birth` or opens PDF in new tab
- Add certificate template selection before print

### F3.3: Customer Appointment — Hospital→Doctor→Slot Flow (1 day)
**File:** `packages/customer/src/pages/AppointmentsPage.tsx`
**Issue:** Booking form requires manual doctor ID entry. Should be a guided flow.

**Fix:**
- Replace manual doctor ID input with multi-step flow:
  1. **Hospital selector:** Show network hospitals from `GET /api/hospitals`
  2. **Department:** Show departments for selected hospital
  3. **Doctor:** Show doctors in selected department
  4. **Date/Time:** Show available time slots, disable booked ones
  5. **Confirm:** Summary + reason + book button
- Show doctor availability (green=available, red=fully booked)
- SMS/Email reminder status indicator

### F3.4: Shared Design System — Molecules (1.5 days)
**Files:** `packages/shared/src/components/molecules/`

Create reusable components (exported from `@mhs/shared`):

| Component | Props | Features |
|-----------|-------|----------|
| **Skeleton** | `lines`, `width`, `height`, `className` | Shimmer animation, used as `<SkeletonTable rows={5} cols={4} />` |
| **EmptyState** | `icon`, `title`, `description`, `actionLabel`, `onAction` | Centered icon + text + CTA button |
| **ErrorToast** | `message`, `onRetry`, `onDismiss` | Red toast with retry button, auto-dismiss after 8s, slide-in animation |
| **ConfirmDialog** | `open`, `title`, `message`, `onConfirm`, `onCancel` | Modal with confirm/cancel, supports danger variant |
| **DateRangePicker** | `startDate`, `endDate`, `onChange` | Quick presets (7d/30d/90d) + custom date inputs |
| **StatCard** | `title`, `value`, `icon`, `trend`, `color` | KPI card with icon, value, trend arrow, color accent |

Apply EmptyState + Skeleton to key pages:
- Admin PatientsPage — skeleton loading, empty state "No patients registered"
- Admin AppointmentsPage — skeleton loading, empty state "No appointments scheduled"
- Admin InventoryPage — skeleton loading, empty state "No inventory items"
- Staff VisitsPage — skeleton loading
- Customer AppointmentsPage — empty state "Book your first appointment"

---

## Sprint F4: Cross-Cutting Polish + Final QA (4 days)

### F4.1: White-Label Theme Injection (1 day)
**Files:** Server middleware + Frontend panels
**Goal:** Each organization's branding (colors, logo, favicon) applies to their panels.

**Implementation:**
1. Create `shared/middleware/theme.ts` — middleware that reads org settings, injects CSS variables into response
2. Admin/Staff panels: read org settings from `GET /api/organization`, set CSS custom properties:
   ```css
   :root {
     --org-primary: #3B82F6;
     --org-secondary: #8B5CF6;
     --org-logo: url('/public/img/ORG/logo/ORG_logo.png');
   }
   ```
3. Apply variables to:
   - Sidebar accent color
   - Button gradients
   - Nav header logo
   - Favicon

### F4.2: PDF Generation — Async Queue (1 day)
**File:** `server/src/shared/services/pdf.service.ts`
**Goal:** Prevent event loop blocking during PDF generation.

**Implementation:**
1. Create `shared/services/pdf-queue.service.ts`
2. Use Node.js event emitter or simple in-memory queue
3. POST `/api/pdf/generate` → enqueue job → return job ID
4. GET `/api/pdf/jobs/:id` → poll for completion → return PDF URL
5. Process queue with concurrency limit of 3
6. Fallback: generate inline if queue is empty (current behavior)
7. Add rate limiting (10 PDFs/min per org)

### F4.3: Bug Fixes & Warnings (0.5 day)
| # | Issue | Location | Fix |
|---|-------|----------|-----|
| 1 | Duplicate `code` index warning | Organization model | Remove duplicate `schema.index()` or `index: true` |
| 2 | `collection` reserved pathname warning | Organization model | Add `suppressReservedKeysWarning` to schema options |
| 3 | Staff `GET /api/visits/:id` returns hardcoded empty | `visit.controller.ts` | Query Visit model by ID |
| 4 | Customer profile returns 401 if not a patient | `customer/index.ts` | Auto-create Patient if user authenticates via OTP |

### F4.4: Cross-Panel Integration Testing (1 day)
Run end-to-end flows across all 4 panels:

| Flow | Steps |
|------|-------|
| **Impersonation** | SA login → impersonate owner → Admin dashboard → exit → returns to SA |
| **Patient Journey** | Customer registers OTP → books appointment via new multi-step flow → Admin confirms → Staff creates visit → fills dynamic form → Saves & Prints → Customer views report in history |
| **Leave Approval** | Staff applies leave → Manager approves (approval queue) → Dept Head approves → Status = Approved → Leave balance decreases |
| **PO Workflow** | Admin creates draft PO → Submits → Approver approves → Mark ordered → Receive GRN → Status = Received |
| **Data Sharing** | Admin sets Branch A→B patient sharing → Staff in Branch A sees A+B patients → Staff in Branch B sees B only |
| **RBAC Enforcement** | Doctor: can read patients ✅, cannot delete patients ❌ → 403 |

### F4.5: Final Cleanup & Sign-Off (0.5 day)
- Run `pnpm typecheck` — fix any TS errors
- Run `pnpm lint` — fix any lint warnings
- Verify all 4 `/health` endpoints return 200
- Verify all 4 Vite dev servers start without errors
- Run seed script → verify all test credentials work
- Fix Mongoose duplicate index warnings
- Remove `version` from docker-compose.yml (already done)
- Final commit + PR description

---

## Summary

| Sprint | Focus | Days | Priority | Items |
|--------|-------|------|----------|-------|
| **F1** | Admin Dead Buttons + ReportsPage + Backend Stubs | 3 | 🔴 P0 | 5 features |
| **F2** | Admin Read-Only → Full Features | 3 | 🔴 P0 | 4 features |
| **F3** | Staff Polish + Design System | 4 | 🟡 P1 | 4 features |
| **F4** | Cross-Cutting + QA | 4 | 🟢 P2 | 5 features |
| **TOTAL** | **4 Sprints** | **14 days** | | **18 features** |

### Before/After Completion Projection

| Panel | Before | After Final | Improvement |
|-------|--------|-------------|-------------|
| Super Admin | ~95% | ~98% | Form preview |
| Admin | ~82% | ~95% | 3 buttons + ReportsPage real charts + 3 read-only fixed + bed dashboard |
| Staff | ~80% | ~90% | Calendar view + print cert + appointment flow |
| Customer | ~75% | ~85% | Multi-step booking + design system |
| Shared | ~60% | ~85% | Design molecules + PDF queue + theming |
| **OVERALL** | **~82%** | **~93%** | |

### Dependency Order
```
F1 (Buttons + ReportsPage + Stubs)
  ↓
F2 (Attendance + Payments + Clinical + Bed Grid)
  ↓
F3 (Staff Calendar + Print + Customer Booking + Design System)
  ↓
F4 (Theming + PDF Queue + Bugs + Integration Testing + Sign-Off)
```
