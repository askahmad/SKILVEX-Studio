# Debugging, Error Recovery & Pre-Merge QA Reference

Use this reference during **Phase 5** or when troubleshooting failing builds, production regressions, or flaky environments.

---

## 1. Systematic Debugging & Incident Recovery Protocol

Never apply blind guesswork edits ("shotgun debugging") when a system fails:

1. **Reproduce & Capture Exact Evidence:** Isolate the minimal input, query, HTTP request, or test case that triggers the failure. Capture exact error codes, stack traces, and environment versions.
2. **Narrow the Fault Boundary:** Determine whether failure lives at:
   - **Client / Serialization:** Payload mismatch, CORS, cookie domain/SameSite rejection
   - **Transport / Validation:** Schema mismatch, missing header, auth token expiry
   - **Domain / Concurrency:** Race condition, stale read, state transition conflict
   - **Persistence / Infra:** Missing index, lock contention, connection pool exhaustion, timeout
3. **Check Blast Radius Before Patching:** Verify whether a broken schema migration or bad deploy requires an immediate rollback (safe code revert / feature flag disable) before writing a permanent fix.
4. **Add Regression Test Before Declaring Resolved:** Write a deterministic test proving the exact bug failed before the patch and passes afterward.

---

## 2. High-Frequency Full-Stack Failure Modes

| Symptom | Typical Root Cause | Recovery Fix |
| :--- | :--- | :--- |
| Intermittent `504` / connection timeouts under load | Exhausted DB connection pool or un-indexed sequential scan | Add `EXPLAIN ANALYZE`-verified composite index; bound pool size & query timeout (`statement_timeout`); eliminate N+1 loops |
| Duplicate records or double charges on mobile retries | Non-idempotent `POST` handler without uniqueness constraint | Add unique constraint + `Idempotency-Key` table + atomic `ON CONFLICT` / transaction check |
| Auth session vanishes on redirect/OAuth callback | `SameSite=Strict` cookie dropped on cross-site top-level navigation | Use `SameSite=Lax` for session cookies (with CSRF protection on state-changing routes) |
| Tests pass locally, fail in CI | Shared mutable DB state, timezone assumptions (`TZ`), or unseeded clocks | Isolate tests per transaction/schema, pin UTC in test runner, inject clock abstractions |

---

## 3. Pre-Merge Full-Stack QA Checklist

### Correctness & Contracts
- [ ] All happy paths and domain edge cases handle nullability, boundary numbers (`0`, negative, max), and Unicode strings cleanly.
- [ ] Request and response types align cleanly with frontend consumers and RFC 9457 error formatting.
- [ ] Concurrency, duplicate submissions, and external service timeouts fail safely without corrupting state.

### Security & Privacy
- [ ] No hardcoded secrets, API keys, or fallback default signing keys (`"dev-secret"` allowed only in explicit local-only guard failing hard in production).
- [ ] Object-level authorization verified for cross-tenant and lower-privilege roles.
- [ ] Logs and error responses omit sensitive PII, tokens, and stack traces.

### Verification Honesty
- [ ] Unit tests, integration tests, type checks, and lint checks ran **after the final code edit**.
- [ ] Exact command output scope (including any skipped integration suites or unverified production migrations) is reported transparently.
