# 🏥 MHS2 — Agent Assignments & Issue Resolution Workflow

> **Date:** 2026-06-04  
> **Total Agents:** 10 (4 QA + 5 Senior Devs + 1 Team Lead)

---

## 👑 Team Lead (1)

| Agent ID | Name | Role | Responsibilities |
|----------|------|------|------------------|
| `TL-01` | **Arjun** | Team Lead | Code review, merge approval, workflow orchestration, final sign-off on all fixes |

---

## 🛠️ Senior Developers (5)

| Agent ID | Name | Assigned Issues (Batch #6) | Expertise |
|----------|------|-----------------------------|-----------|
| `SD-01` | **Kavya** | Standby / Code Review Support | Backend, MongoDB, Node.js, Dashboard APIs |
| `SD-02` | **Rohan** | Standby / Code Review Support | Frontend Routing, React Router, Auth, JWT, Panel Integration |
| `SD-03` | **Deepika** | Standby / Code Review Support | Fullstack, React Forms, UI Components, Security |
| `SD-04` | **Vikram** | Standby / Code Review Support | Backend, Database Queries, Charts/Aggregation |
| `SD-05` | **Ananya** | Issue #28 — Local File Upload (Logo, Favicon) Refined Fix: Hidden Field + Preview + Multipart | Fullstack, DevOps, File Upload/Multipart, Server Storage, Form Handling |

### Previous Batches (Completed ✅)

| Agent ID | Name | Completed Issues (All Batches) |
|----------|------|-------------------------------|
| `SD-01` | **Kavya** | #1, #7, #14 |
| `SD-02` | **Rohan** | #2, #9, #10, #16, #17, #20, #21, #25, #26 |
| `SD-03` | **Deepika** | #3, #11, #18, #22 |
| `SD-04` | **Vikram** | #4, #8, #15 |
| `SD-05` | **Ananya** | #5, #6, #12, #13, #19, #23, #24, #27 |

---

## 🧪 QA Engineers (4)

| Agent ID | Name | Assigned To Verify (Batch #6) | Specialty |
|----------|------|-------------------------------|-----------|
| `QA-01` | **Priya** | Issue #28 (Ananya) | Backend/API Testing, File Upload Validation, Multipart, Preview Verification |
| `QA-02` | **Arun** | Standby / Regression Testing | Frontend Testing, Auth Flows, JWT Validation, Cross-Panel Testing |
| `QA-03` | **Meera** | Standby / Regression Testing | UI/Integration Testing, Component Validation |
| `QA-04` | **Sanjay** | Standby / Regression Testing | Regression Testing, Data/Chart Validation |

### Previous Batches (Completed ✅)

| Agent ID | Name | Verified Issues (All Batches) |
|----------|------|------------------------------|
| `QA-01` | **Priya** | #1, #7, #12, #14, #19, #24, #27 |
| `QA-02` | **Arun** | #2, #9, #10, #16, #17, #20, #21, #25, #26 |
| `QA-03` | **Meera** | #3, #11, #13, #18, #22, #23 |
| `QA-04` | **Sanjay** | #4, #5, #6, #8, #15 |

---

## 🔄 Workflow

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────┐     ┌──────────────┐
│  QA Reports  │ ──▶ │  Team Lead       │ ──▶ │  Senior Dev  │ ──▶ │  QA Verifies │
│  Issues in   │     │  Assigns Issues  │     │  Fixes Bug   │     │  The Fix     │
│ QA_Issues.md │     │                  │     │              │     │              │
└──────────────┘     └──────────────────┘     └──────────────┘     └──────┬───────┘
                                                                          │
                                                                    ✅ Fix Verified?
                                                                     │         │
                                                                    YES        NO
                                                                     │         │
                                                              ┌──────┘         └──────┐
                                                              ▼                       ▼
                                                      ┌──────────────┐     ┌──────────────┐
                                                      │  MOVE to     │     │  BACK to     │
                                                      │ RecentFix.md │     │  Senior Dev  │
                                                      └──────────────┘     └──────────────┘
```

---

## 📋 Issue Tracking Board — Batch #6 (Active)

| Issue | Severity | Assigned Dev | Assigned QA | Status |
|-------|----------|--------------|-------------|--------|
| #28 — Local File Upload Refined (Hidden Field + Preview + Multipart) | 🔴 HIGH | Ananya (SD-05) | Priya (QA-01) | 🔧 In Progress |

### 📋 All Previous Batches — Completed ✅

| # | Issue | Batch | Severity | Dev | QA |
|---|-------|-------|----------|-----|-----|
| 1 | Audit Log Duplicate Key | #1 | 🔴 HIGH | Kavya | Priya |
| 2 | Impersonation Redirect Blank Page | #1 | 🔴 HIGH | Rohan | Arun |
| 3 | Feature/Module Assignment Missing | #1 | 🟡 MED | Deepika | Meera |
| 4 | Template List Duplicates | #1 | 🟢 LOW | Vikram | Sanjay |
| 5 | Favicon 404 | #1 | ⚪ TRI | Ananya | Sanjay |
| 6 | Revenue Chart Placeholder | #1 | ⚪ LOW | Ananya | Sanjay |
| 7 | Recent Activity Dummy Data | #2 | 🟡 MED | Kavya | Priya |
| 8 | Revenue Trend Dummy Data | #2 | 🟡 MED | Vikram | Sanjay |
| 9 | Direct Login Admin Broken | #2 | 🔴 HIGH | Rohan | Arun |
| 10 | Direct Login Staff/Customer Broken | #2 | 🔴 HIGH | Rohan | Arun |
| 11 | Password Encrypted Display | #2 | 🟡 MED | Deepika | Meera |
| 12 | File Upload Broken | #2 | 🔴 HIGH | Ananya | Priya |
| 13 | Label-Value Spacing | #3 | 🟢 LOW | Ananya | Meera |
| 14 | Recent Activity Dummy | #3 | 🟡 MED | Kavya | Priya |
| 15 | Revenue Trend Dummy | #3 | 🟡 MED | Vikram | Sanjay |
| 16 | Direct Login Admin | #3 | 🔴 HIGH | Rohan | Arun |
| 17 | Direct Login Staff/Customer | #3 | 🔴 HIGH | Rohan | Arun |
| 18 | Password Eye Button | #3 | 🟡 MED | Deepika | Meera |
| 19 | File Upload Logo/Favicon | #3 | 🔴 HIGH | Ananya | Priya |
| 20 | Direct Login Admin Blank Page | #4 | 🔴 HIGH | Rohan | Arun |
| 21 | Direct Login Staff/Customer Blank Page | #4 | 🔴 HIGH | Rohan | Arun |
| 22 | Password Eye Toggle Not Working | #4 | 🟡 MED | Deepika | Meera |
| 23 | Space Between Label : Icon | #4 | 🟢 LOW | Ananya | Meera |
| 24 | File Upload Validation Fix | #4 | 🔴 HIGH | Ananya | Priya |
| 25 | Direct Login Admin (JWT) | #5 | 🔴 HIGH | Rohan | Arun |
| 26 | Direct Login Staff/Customer (JWT) | #5 | 🔴 HIGH | Rohan | Arun |
| 27 | File Upload Multipart | #5 | 🔴 HIGH | Ananya | Priya |

**All 27 previous issues → ✅ `RecentFix.md`**

---

## ✅ Completion Criteria

1. **Senior Dev** submits fix as a Pull Request
2. **Team Lead (Arjun)** reviews and approves the PR
3. **QA Engineer** verifies the fix in staging/QA environment
4. **QA Engineer** moves the issue from `QA_Issues.md` → `RecentFix.md`
5. **QA Engineer** adds verification notes (timestamp, browser, screenshots)

---

> _"Fix it, verify it, close it. Then celebrate."_ 🎉