# Threat Modeling & OWASP ASVS Reference

## 1. STRIDE Quick Matrix
- **Spoofing:** Enforce MFA/WebAuthn or signed tokens; never trust `X-User-Id` headers from untrusted clients.
- **Tampering:** Parameterized SQL, HMAC/signature verification on webhooks, strict Zod/JSON Schema validation.
- **Repudiation:** Immutable audit logs for admin/billing/auth events (without logging secrets).
- **Information Disclosure:** Generic 500 error messages, RFC 9457 without stack traces in production.
- **Denial of Service:** Rate limits, payload size caps, bounded pagination, regex ReDoS guards.
- **Elevation of Privilege:** Object-level AuthZ (`BOLA`/`IDOR`) on every query (`WHERE id = $1 AND org_id = $2`).
