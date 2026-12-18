# Code Review & Systematic Debugging Standards

## 1. Severity Taxonomy

| Severity | Meaning | Merge Gate |
| :--- | :--- | :--- |
| **Blocker** | Security flaw, data loss risk, broken contract, crash, or failed spec requirement | Must fix before merge |
| **Major** | Missing regression test, unhandled error path, N+1 query, race condition | Fix before merge unless waived |
| **Minor** | Suboptimal naming, minor duplication, unclear comment | Fix or follow-up ticket |
| **Nit** | Purely stylistic preference | Optional |

## 2. Systematic Debugging Protocol (4 Steps)

1. **Observe:** Capture exact error message, inputs, and environment (OS, runtime version).
2. **Isolate:** Reproduce with the smallest possible test case; eliminate unrelated variables.
3. **Explain:** State *why* the bug happens in terms of state/control flow before editing code.
4. **Verify:** Confirm the new test fails before the fix and passes after the fix.
