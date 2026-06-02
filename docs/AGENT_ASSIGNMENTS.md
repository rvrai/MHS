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

| Agent ID | Name | Assigned Issues (Batch #3) | Expertise |
|----------|------|-----------------------------|-----------|
| `SD-01` | **Kavya** | Issue #14 — Recent Activity Dummy Data | Backend, MongoDB, Node.js, Dashboard APIs |
| `SD-02` | **Rohan** | Issue #16 — Direct Login Admin & Issue #17 — Direct Login Staff/Customer | Frontend Routing, React Router, Auth, JWT |
| `SD-03` | **Deepika** | Issue #18 — Password Eye Button (Show/Hide) | Fullstack, React Forms, API, Security, UI |
| `SD-04` | **Vikram** | Issue #15 — Revenue Trend Dummy Data | Backend, Database Queries, Charts/Aggregation |
| `SD-05` | **Ananya** | Issue #13 — Label-Value Spacing & Issue #19 — File Upload (Logo, Favicon) | Fullstack, DevOps, CSS/UI, File Upload |

### Batch #1 & #2 (Completed ✅)

| Agent ID | Name | Completed Issues |
|----------|------|------------------|
| `SD-01` | **Kavya** | #1 Audit Log Duplicate Key, #7 Recent Activity |
| `SD-02` | **Rohan** | #2 Impersonation Redirect, #9 & #10 Direct Login |
| `SD-03` | **Deepika** | #3 Missing Feature Toggles, #11 Password Encrypted |
| `SD-04` | **Vikram** | #4 Template Duplicates, #8 Revenue Trend |
| `SD-05` | **Ananya** | #5 Favicon 404, #6 Revenue Placeholder, #12 File Upload |

---

## 🧪 QA Engineers (4)

| Agent ID | Name | Assigned To Verify (Batch #3) | Specialty |
|----------|------|-------------------------------|-----------|
| `QA-01` | **Priya** | Issue #14 (Kavya) & Issue #19 (Ananya) | Backend/API Testing, File Upload Validation |
| `QA-02` | **Arun** | Issue #16 & #17 (Rohan) | Frontend Testing, Auth Flows, Browser Automation |
| `QA-03` | **Meera** | Issue #13 (Ananya) & Issue #18 (Deepika) | UI/Integration Testing, Form Validation |
| `QA-04` | **Sanjay** | Issue #15 (Vikram) | Regression Testing, Data/Chart Validation |

### Batch #1 & #2 (Completed ✅)

| Agent ID | Name | Verified Issues |
|----------|------|-----------------|
| `QA-01` | **Priya** | #1 Audit Log, #7 Recent Activity, #12 File Upload |
| `QA-02` | **Arun** | #2 Impersonation Redirect, #9 & #10 Direct Login |
| `QA-03` | **Meera** | #3 Feature Toggles, #11 Password Encrypted |
| `QA-04` | **Sanjay** | #4 Templates, #5 Favicon, #6 Revenue Placeholder, #8 Revenue Trend |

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

## 📋 Issue Tracking Board — Batch #3 (Active)

| Issue | Severity | Assigned Dev | Assigned QA | Status |
|-------|----------|--------------|-------------|--------|
| #13 — Label-Value Spacing | 🟢 LOW | Ananya (SD-05) | Meera (QA-03) | 🔧 In Progress |
| #14 — Recent Activity Dummy Data | 🟡 MEDIUM | Kavya (SD-01) | Priya (QA-01) | 🔧 In Progress |
| #15 — Revenue Trend Dummy Data | 🟡 MEDIUM | Vikram (SD-04) | Sanjay (QA-04) | 🔧 In Progress |
| #16 — Direct Login Admin (List+Details) | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| #17 — Direct Login Staff & Customer | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| #18 — Password Eye Button (Show/Hide) | 🟡 MEDIUM | Deepika (SD-03) | Meera (QA-03) | 🔧 In Progress |
| #19 — File Upload Logo/Favicon | 🔴 HIGH | Ananya (SD-05) | Priya (QA-01) | 🔧 In Progress |

### 📋 Issue Tracking Board — Batch #1 & #2 (Completed ✅)

| # | Issue | Severity | Dev | QA | Status |
|---|-------|----------|-----|-----|--------|
| 1 | Audit Log Duplicate Key | 🔴 HIGH | Kavya | Priya | ✅ RecentFix.md |
| 2 | Impersonation Redirect | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 3 | Feature/Module Missing | 🟡 MEDIUM | Deepika | Meera | ✅ RecentFix.md |
| 4 | Template Duplicates | 🟢 LOW | Vikram | Sanjay | ✅ RecentFix.md |
| 5 | Favicon 404 | ⚪ TRIVIAL | Ananya | Sanjay | ✅ RecentFix.md |
| 6 | Revenue Chart Placeholder | ⚪ LOW | Ananya | Sanjay | ✅ RecentFix.md |
| 7 | Recent Activity Dummy | 🟡 MEDIUM | Kavya | Priya | ✅ RecentFix.md |
| 8 | Revenue Trend Dummy | 🟡 MEDIUM | Vikram | Sanjay | ✅ RecentFix.md |
| 9 | Direct Login Admin | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 10 | Direct Login Staff/Customer | 🔴 HIGH | Rohan | Arun | ✅ RecentFix.md |
| 11 | Password Encrypted | 🟡 MEDIUM | Deepika | Meera | ✅ RecentFix.md |
| 12 | File Upload Broken | 🔴 HIGH | Ananya | Priya | ✅ RecentFix.md |

---

## ✅ Completion Criteria

1. **Senior Dev** submits fix as a Pull Request
2. **Team Lead (Arjun)** reviews and approves the PR
3. **QA Engineer** verifies the fix in staging/QA environment
4. **QA Engineer** moves the issue from `QA_Issues.md` → `RecentFix.md`
5. **QA Engineer** adds verification notes (timestamp, browser, screenshots)

---

> _"Fix it, verify it, close it. Then celebrate."_ 🎉