# Delivery Report Template

Use this structure when concluding a multi-step or orchestrated task. Omit unused sections only for trivial single-step requests, and **never** invent verification results.

---

## 1. Executive Summary
- **Goal:** Concise summary of what was requested and delivered.
- **Skills Applied:** List only skills actually present and used (and explicitly note any planned/missing skills handled via baseline fallback).
- **Assumptions & Scope Boundaries:** Key assumptions made and any intentional exclusions.

## 2. Execution Plan & Deliverables

| Task ID | Workstream | Owner | Status | Output Artifacts |
| :--- | :--- | :--- | :--- | :--- |
| `T1` | ... | `...` | Completed / Blocked | `path/to/artifact` |

## 3. Cross-Domain Contracts & Key Decisions
- Summarize frozen API/schema/UI contracts, tradeoffs accepted, and architectural decisions (ADRs or token specs).

## 4. Verification Summary

### Verified in This Session
- List exact commands executed after the final edit (e.g., `npm test`, build checks, linters) with exact observed pass/fail counts and scope.
- List key files inspected or validated directly.

### Not Executed / Requires User Verification
- Explicitly list items outside the session's environment (e.g., live browser visual inspection, third-party webhook testing, hosted database migration, production secrets setup).

## 5. Risks, Limitations & Recommended Next Steps
1. Concrete next action (e.g., run migration against staging, verify contrast in Chrome DevTools).
2. Known edge cases or technical debt deferred intentionally.
