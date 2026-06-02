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

| Agent ID | Name | Assigned Issues | Expertise |
|----------|------|-----------------|-----------|
| `SD-01` | **Kavya** | Issue #1 (Audit Log Duplicate Key) | Backend, MongoDB, Node.js |
| `SD-02` | **Rohan** | Issue #2 (Impersonation Redirect) | Frontend Routing, React Router, Auth |
| `SD-03` | **Deepika** | Issue #3 (Create Org — Missing Feature Toggles) | Fullstack, React Forms, API |
| `SD-04` | **Vikram** | Issue #4 (Template List Duplicates) | Backend, Database Queries, Seeding |
| `SD-05` | **Ananya** | Floating (Code Review Support + Hotfixes) | Fullstack, DevOps, Infrastructure |

---

## 🧪 QA Engineers (4)

| Agent ID | Name | Assigned To Verify | Specialty |
|----------|------|--------------------|-----------|
| `QA-01` | **Priya** | Issue #1 (Kavya's fix) | Backend/API Testing, MongoDB Validation |
| `QA-02` | **Arun** | Issue #2 (Rohan's fix) | Frontend Testing, Browser Automation |
| `QA-03` | **Meera** | Issue #3 (Deepika's fix) | Integration Testing, Form Validation |
| `QA-04` | **Sanjay** | Issue #4 (Vikram's fix) | Regression Testing, Edge Cases |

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

## 📋 Issue Tracking Board

| Issue | Severity | Assigned Dev | Assigned QA | Status |
|-------|----------|--------------|-------------|--------|
| #1 — Audit Log Duplicate Key | 🔴 HIGH | Kavya (SD-01) | Priya (QA-01) | 🔧 In Progress |
| #2 — Impersonation Redirect | 🔴 HIGH | Rohan (SD-02) | Arun (QA-02) | 🔧 In Progress |
| #3 — Feature/Module Missing | 🟡 MEDIUM | Deepika (SD-03) | Meera (QA-03) | 🔧 In Progress |
| #4 — Template Duplicates | 🟢 LOW | Vikram (SD-04) | Sanjay (QA-04) | 🔧 In Progress |
| #5 — Favicon 404 | ⚪ TRIVIAL | Ananya (SD-05) | Sanjay (QA-04) | ⏳ Pending |
| #6 — Revenue Chart Placeholder | ⚪ LOW | Ananya (SD-05) | Sanjay (QA-04) | ⏳ Pending |

---

## ✅ Completion Criteria

1. **Senior Dev** submits fix as a Pull Request
2. **Team Lead (Arjun)** reviews and approves the PR
3. **QA Engineer** verifies the fix in staging/QA environment
4. **QA Engineer** moves the issue from `QA_Issues.md` → `RecentFix.md`
5. **QA Engineer** adds verification notes (timestamp, browser, screenshots)

---

> _"Fix it, verify it, close it. Then celebrate."_ 🎉