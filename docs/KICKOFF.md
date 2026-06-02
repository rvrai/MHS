# 🚀 Sprint Kickoff — QA Bug Bash 2026-06-02

> **Issued by:** Arjun (TL-01), Team Lead  
> **Date:** 2026-06-02 18:45 IST  
> **Status:** 🟢 **ACTIVE**

---

## Statement of Commencement

All 10 agents are hereby activated for the **MHS2 QA Bug Bash Sprint**.

Six issues have been logged in `QA_ISSUES.md` by the QA automation run. They are now formally assigned. There will be no scope creep, no yak shaving, and no "while I'm in here" refactors.

---

## Mandate

| Agent | Issue | Action |
|-------|-------|--------|
| Kavya (SD-01) | #1 Audit Log Duplicate Key | Fix the orphaned MongoDB index. Open PR. |
| Rohan (SD-02) | #2 Impersonation Redirect | Fix the redirect URL. Open PR. |
| Deepika (SD-03) | #3 Missing Feature Toggles | Add feature assignment to Create Org form + API. Open PR. |
| Vikram (SD-04) | #4 Template Duplicates | Fix the seed data or query deduplication. Open PR. |
| Ananya (SD-05) | #5 Favicon 404 | Add favicon.ico. Open PR. |
| Ananya (SD-05) | #6 Revenue Chart Placeholder | Replace placeholder with real chart. Open PR. |

---

## Workflow

```
Senior Dev opens PR → Arjun (TL-01) reviews & merges → QA Engineer verifies → Issue moved from QA_ISSUES.md to RecentFix.md
```

---

## Rules of Engagement

1. **One PR per issue.** No mega-PRs.
2. **Branch naming:** `fix/issue-<N>-<short-description>` (e.g., `fix/issue-1-audit-duplicate-key`)
3. **QA must verify within 24 hours of merge.**
4. **If a fix fails QA**, it goes back to the same Senior Dev. No reassignments without TL approval.
5. **Ananya has float priority:** Favicon first (trivial), then Revenue Chart.

---

## Success Criteria

- [ ] All 6 issues moved from `QA_ISSUES.md` to `RecentFix.md`
- [ ] Zero regressions in automated test suite
- [ ] All PRs reviewed and merged by Arjun (TL-01)
- [ ] `RecentFix.md` populated with verification evidence for each fix

---

> **"Fix it, verify it, close it. Then celebrate."** 🎉

---

**Signed:**  
**Arjun (TL-01)** — Team Lead, MHS2  
**2026-06-02 18:45 IST**