# 🏥 MHS2 — Agent Assignments & Issue Resolution Workflow

> **Date:** 2026-06-02  
> **Total Agents:** 10 (4 QA + 5 Senior Devs + 1 Team Lead)

---

## 👑 Team Lead (1)

| Agent ID | Name | Role | Responsibilities |
|----------|------|------|------------------|
| `TL-01` | **Arjun** | Team Lead | Code review, merge approval, workflow orchestration, final sign-off on all fixes |

---

## 🛠️ Senior Developers (5)

| Agent ID | Name | Assigned Issues (Batch #4) | Expertise |
|----------|------|-----------------------------|-----------|
| `SD-01` | **Kavya** | Standby / Code Review Support | Backend, MongoDB, Node.js, Dashboard APIs |
| `SD-02` | **Rohan** | Issue #20 — Direct Login Admin Blank Page & Issue #21 — Direct Login Staff/Customer Blank Page | Frontend Routing, React Router, Auth, JWT, Panel Integration |
| `SD-03` | **Deepika** | Issue #22 — Password Eye Toggle Not Working | Fullstack, React Forms, UI Components, Security |
| `SD-04` | **Vikram** | Standby / Code Review Support | Backend, Database Queries, Charts/Aggregation |
| `SD-05` | **Ananya** | Issue #23 — Label : Icon Spacing & Issue #24 — File Upload Validation Fix | Fullstack, DevOps, CSS/UI, File Upload/Multipart |

### Previous Batches (Completed ✅)

| Agent ID | Name | Completed Issues (All Batches) |
|----------|------|-------------------------------|
| `SD-01` | **Kavya** | #1 Audit Log, #7 Recent Activity, #14 Recent Activity |
| `SD-02` | **Rohan** | #2 Impersonation Redirect, #9 & #10 Direct Login, #16 & #17 Direct Login |
| `SD-03` | **Deepika** | #3 Feature Toggles, #11 Password Encrypted, #18 Password Eye |
| `SD-04` | **Vikram** | #4 Template Duplicates, #8 Revenue Trend, #15 Revenue Trend |
| `SD-05` | **Ananya** | #5 Favicon 404, #6 Revenue Placeholder, #12 File Upload, #13 Label Spacing, #19 File Upload |

---

## 🧪 QA Engineers (4)

| Agent ID | Name | Assigned To Verify (Batch #4) | Specialty |
|----------|------|-------------------------------|-----------|
| `QA-01` | **Priya** | Issue #24 (Ananya) | Backend/API Testing, File Upload Validation |
| `QA-02` | **Arun** | Issue #20 & #21 (Rohan) | Frontend Testing, Auth Flows, Cross-Panel Browser Automation |
| `QA-03` | **Meera** | Issue #22 (Deepika) & Issue #23 (Ananya) | UI/Integration Testing, Component Validation |
| `QA-04` | **Sanjay** | Standby / Regression Testing | Regression Testing, Data/Chart Validation |

### Previous Batches (Completed ✅)

| Agent ID | Name | Verified Issues (All Batches) |
|----------|------|------------------------------|
| `QA-01` | **Priya** | #1, #7, #12, #14, #19 |
| `QA-02` | **Arun** | #2, #9, #10, #16, #17 |
| `QA-03` | **Meera** | #3, #11, #13, #18 |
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

## 📋 Issue Tracking Board — Batch #4 (Active)

| Issue | Severity | Assigned Dev | Assigned QA | Status |
|-------|----------|--------------|-------------|--------|
| #20 — Direct Login Admin → Blank Page | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| #21 — Direct Login Staff/Customer → Blank Page | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| #22 — Password Eye Toggle Not Working | 🟡 MEDIUM | Deepika (SD-03) | Meera (QA-03) | 🔧 In Progress |
| #23 — Space Between Label : Icon | 🟢 LOW | Ananya (SD-05) | Meera (QA-03) | 🔧 In Progress |
| #24 — File Upload Validation Fix | 🔴 HIGH | Ananya (SD-05) | Priya (QA-01) | 🔧 In Progress |

### 📋 All Previous Batches — Completed ✅

| # | Issue | Severity | Dev | QA | Status |
|---|-------|----------|-----|-----|--------|
| 1 | Audit Log Duplicate Key | 🔴 HIGH | Kavya | Priya | ✅ RecentFix.md |
| 2 | Impersonation Redirect Blank Page | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 3 | Feature/Module Assignment Missing | 🟡 MEDIUM | Deepika | Meera | ✅ RecentFix.md |
| 4 | Template List Duplicates | 🟢 LOW | Vikram | Sanjay | ✅ RecentFix.md |
| 5 | Favicon 404 | ⚪ TRIVIAL | Ananya | Sanjay | ✅ RecentFix.md |
| 6 | Revenue Chart Placeholder | ⚪ LOW | Ananya | Sanjay | ✅ RecentFix.md |
| 7 | Recent Activity Dummy Data | 🟡 MEDIUM | Kavya | Priya | ✅ RecentFix.md |
| 8 | Revenue Trend Dummy Data | 🟡 MEDIUM | Vikram | Sanjay | ✅ RecentFix.md |
| 9 | Direct Login Admin Broken | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 10 | Direct Login Staff/Customer Broken | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 11 | Password Encrypted Display | 🟡 MEDIUM | Deepika | Meera | ✅ RecentFix.md |
| 12 | File Upload Broken | 🔴 HIGH | Ananya | Priya | ✅ RecentFix.md |
| 13 | Label-Value Spacing | 🟢 LOW | Ananya | Meera | ✅ RecentFix.md |
| 14 | Recent Activity Dummy | 🟡 MEDIUM | Kavya | Priya | ✅ RecentFix.md |
| 15 | Revenue Trend Dummy | 🟡 MEDIUM | Vikram | Sanjay | ✅ RecentFix.md |
| 16 | Direct Login Admin | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 17 | Direct Login Staff/Customer | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 18 | Password Eye Button | 🟡 MEDIUM | Deepika | Meera | ✅ RecentFix.md |
| 19 | File Upload Logo/Favicon | 🔴 HIGH | Ananya | Priya | ✅ RecentFix.md |

---

## ✅ Completion Criteria

1. **Senior Dev** submits fix as a Pull Request
2. **Team Lead (Arjun)** reviews and approves the PR
3. **QA Engineer** verifies the fix in staging/QA environment
4. **QA Engineer** moves the issue from `QA_Issues.md` → `RecentFix.md`
5. **QA Engineer** adds verification notes (timestamp, browser, screenshots)

---

> _"Fix it, verify it, close it. Then celebrate."_ 🎉