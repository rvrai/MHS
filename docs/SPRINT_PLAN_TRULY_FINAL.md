# MHS2 — Truly Final Remaining Work

> **Date:** 2026-07-05
> **Overall Completion:** ~91%
> **Remaining Effort:** ~5 dev days across 2 sprints

---

## Current State

| Panel | Backend | Frontend | Status |
|-------|---------|----------|--------|
| Super Admin | 100% | 98% | 1 cosmetic |
| Admin | 95% | 90% | 6 small items |
| Staff | 90% | 85% | 4 items |
| Customer | 85% | 82% | 2 items |
| Shared | 85% | 80% | 3 items |

---

## Sprint G1: Polish & Bug Fixes (2.5 days)

### G1.1: Staff Attendance — Calendar Grid View (1 day)
**File:** `packages/staff/src/pages/AttendancePage.tsx`
**Current:** Has check-in/out buttons + flat table of records with month pagination.
**Need:**
- Replace/alternate with a proper month calendar grid (7 columns × 5-6 rows)
- Each day cell colored by status: Green=Present, Red=Absent, Amber=Half-day, Blue=On-Leave, Gray=No record
- Click day → expand with check-in/check-out times
- Month nav: ← prev / next → arrows
- Keep existing check-in/check-out buttons at top

### G1.2: Customer Appointment — Multi-Step Booking (1 day)
**File:** `packages/customer/src/pages/AppointmentsPage.tsx`
**Current:** Booking form requires manual doctor ID entry.
**Need:**
- Step 1: Hospital selector (from GET /api/hospitals)
- Step 2: Department selector
- Step 3: Doctor selector (from staff/employees)
- Step 4: Date picker + available time slots (grey out booked slots)
- Step 5: Confirm summary + reason + Book button
- Progress indicator (1→2→3→4→5)

### G1.3: Bug Fixes (0.5 day)

| # | Bug | Location | Fix |
|---|-----|----------|-----|
| 1 | Staff `GET /api/visits/:id` returns hardcoded empty data | `staff/visit.controller.ts` line 51-62 | Query `Visit.findById(req.params.id).populate('patientId').lean()` |
| 2 | Customer profile returns empty if Patient record doesn't exist | `customer/index.ts` GET /api/profile | Auto-create Patient record from User if not found |
| 3 | Admin `GET /api/consultation-payments/summary` missing bank reference | `admin/index.ts` / `consultation-payment.controller.ts` | Add bankReference field + dropdown from bank directory |
| 4 | Staff reimbursements use Leave model as fallback | `staff/index.ts` GET /api/hr/reimbursements | Create proper Reimbursement model or use generic approach |

---

## Sprint G2: Integration & Sign-Off (2.5 days)

### G2.1: Cross-Panel Integration Testing (1 day)

| Flow | Steps to Test |
|------|--------------|
| **Impersonation** | SA login → impersonate owner → Admin dashboard loads with banner → exit → returns to SA |
| **Patient Journey** | Customer registers OTP → books appointment → Admin confirms → Staff creates visit → fills dynamic form → Save & Print → Customer views in history |
| **Leave Approval** | Staff applies leave → Manager approves in queue → Dept Head approves → Status = Approved |
| **PO Workflow** | Admin creates draft PO → Submit → Approve → Receive GRN → Status = Received |
| **Data Sharing** | Admin sets Branch A→B patient sharing → Staff in A sees A+B → Staff in B sees B only → Staff in C isolated |
| **RBAC** | Doctor: read patients ✅, write patients ✅, delete patients ❌ → verify 403 |

### G2.2: Remaining Admin Polish (0.5 day)

| # | Feature | File | What |
|---|---------|------|------|
| 1 | Theme route | `admin/index.ts` | Add `GET /api/theme` using theme middleware |
| 2 | Bank reference dropdown | `ConsultationPaymentsPage.tsx` | Add bank directory dropdown for cheque payments |
| 3 | Staff calendar view | `staff/AttendancePage.tsx` | (from G1.1) |

### G2.3: Design System Application (0.5 day)
Apply new shared molecules to key pages:

| Component | Pages to Apply |
|-----------|---------------|
| `SkeletonTable` | Admin PatientsPage, AppointmentsPage, InventoryPage (loading state) |
| `EmptyState` | Admin/Staff all list pages (empty data state) |
| `ErrorToast` | Staff VisitsPage, DynamicFormFiller (API failure) |

### G2.4: Final Cleanup & Sign-Off (0.5 day)
- [ ] `pnpm typecheck` — fix any TS errors
- [ ] `pnpm lint` — fix any warnings
- [ ] All 4 `/health` endpoints return 200
- [ ] All 4 Vite dev servers start without errors
- [ ] Run seed script → all test credentials work
- [ ] Remove `version` from docker-compose.yml (already done)
- [ ] Verify no CDN Tailwind in Staff/Customer index.html (already done)
- [ ] Verify no Mongoose duplicate index warnings (already done)
- [ ] Final commit

---

## Summary

| Sprint | Focus | Days | Items |
|--------|-------|------|-------|
| **G1** | Polish + Bug Fixes | 2.5 | Staff calendar, Customer multi-step booking, 4 bug fixes |
| **G2** | Integration + Sign-Off | 2.5 | Integration testing, admin polish, design application, cleanup |
| **TOTAL** | **2 Sprints** | **5 days** | **~14 items** |

### After Completion

| Panel | Before | After |
|-------|--------|-------|
| Super Admin | 98% | **99%** |
| Admin | 90% | **95%** |
| Staff | 85% | **92%** |
| Customer | 82% | **90%** |
| Shared | 80% | **90%** |
| **Overall** | **~91%** | **~95%** |

The remaining ~5% (FHIR interoperability, advanced analytics, SMS reminders, mobile app) are post-MVP items not critical for launch.
