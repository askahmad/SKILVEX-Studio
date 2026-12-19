# AuthZ/IDOR, Security Headers & Supply-Chain Hardening Reference

Use this reference when auditing authentication/authorization code, HTTP headers, JWT/session handling, and third-party dependencies.

---

## 1. Object-Level Authorization (BOLA / IDOR) Defense

- **Default Deny:** Never fetch a record solely by user-supplied `id` (`SELECT * FROM invoices WHERE id = $1`). Always scope by server-verified tenant/owner context (`WHERE id = $1 AND org_id = $2`).
- **Mass Assignment Guard:** Explicitly allowlist writable fields via strict schemas (Zod/Valibot/JSON Schema) so attackers cannot inject `role: "admin"` or `orgId` into PATCH/POST bodies.
- **Webhook Verification:** Verify HMAC signatures using constant-time comparison (`crypto.timingSafeEqual`) over the raw request body and reject replayed timestamps (`> 5 min` skew).

## 2. Production HTTP Security Headers Baseline

| Header | Recommended Baseline |
| :--- | :--- |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `Content-Security-Policy` | Restrict `default-src 'self'`, nonce-based scripts, `object-src 'none'`, `frame-ancestors 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |

## 3. Supply-Chain & Secrets Hygiene

- Commit lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `uv.lock`) and install in CI with frozen lockfiles (`npm ci`).
- Pin GitHub Actions by major tag or full commit SHA and grant minimal `permissions: { contents: read }`.
- Rotate any accidentally committed credential immediately—git history rewrites alone never invalidate an exposed key.
