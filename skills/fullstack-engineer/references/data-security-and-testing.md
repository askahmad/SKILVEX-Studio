# Data Modeling, Security (OWASP) & Testing Reference

Use this reference during **Phases 3 and 4** for persistence design, security defenses, observability, and test strategy.

---

## 1. Relational Schema & Safe Migration Rules

### Schema Conventions
- **Timestamps:** Store `TIMESTAMPTZ` / UTC ISO-8601 (`created_at`, `updated_at`); never store local timezone-naive timestamps.
- **Currency & Exact Quantities:** Store integer minor units (`amount_cents BIGINT` + ISO-4217 `currency_code CHAR(3)`) or fixed `NUMERIC(19, 4)`. Never use `FLOAT`/`DOUBLE` for money.
- **Foreign Keys & Indexes:** Index every foreign key used in joins and tenant filters (`(org_id, created_at DESC)`). Enforce `NOT NULL` and `CHECK` constraints at the DB layer as a final safety net.

### Zero-Downtime Expand-and-Contract Migrations
Never execute destructive `RENAME COLUMN`, `DROP COLUMN`, or `ALTER TYPE` in a single deploy while older application instances remain live:

1. **Expand:** Add new nullable column/table; deploy code writing to **both** old and new columns (reading old or falling back).
2. **Backfill:** Migrate historical rows in bounded batches (`LIMIT 1000`) with throttling so table locks and replication lag stay bounded.
3. **Switch Reads:** Deploy application version reading primarily from the new column/table.
4. **Contract:** Only after old app versions are fully retired, add `NOT NULL` constraints and drop legacy columns in a separate migration.

---

## 2. OWASP Top 10 Engineering Defenses

| Vulnerability Risk | Mandatory Control |
| :--- | :--- |
| **Broken Access Control (IDOR)** | Derive actor identity solely from verified session/token; enforce `WHERE id = $1 AND org_id = $actorOrgId` or explicit RBAC policy on every read, update, and delete. |
| **Injection (SQL / Command)** | Always use parameterized queries/prepared statements; never interpolate strings into SQL or shell commands (`exec`). |
| **Authentication & Session Weaknesses** | Hash passwords with Argon2id (or bcrypt cost >= 12); set cookies `HttpOnly; Secure; SameSite=Lax` (or `Strict`); enforce CSRF tokens on cookie-authenticated mutations; rotate session IDs on privilege changes. |
| **SSRF (Server-Side Request Forgery)** | Never fetch user-supplied arbitrary URLs without protocol (`https` only), DNS resolution check blocking private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`), and an explicit domain allowlist. |
| **Sensitive Data Exposure** | Validate required env secrets at boot; never return password hashes, tokens, or secret keys in API DTOs or logs; exclude `.env` and key material from VCS and client bundles. |
| **Rate Limiting & DoS** | Apply per-IP and per-account rate limits on auth, password reset, and expensive endpoints; cap request body sizes (`1MB` JSON default) and query limits. |

---

## 3. Proportional Testing Pyramid & Observability

### Testing Layers
1. **Unit Tests (Fast, Deterministic):** Pure domain logic, pricing/tax math, state transitions, validation schemas, permission policies.
2. **Integration Tests (Real Persistence / Boundary):** Execute queries and transactions against an isolated local/ephemeral database or realistic contract harness; verify `401`, `403`, `409`, `422`, and transaction rollbacks.
3. **End-to-End / Contract Tests (Targeted Critical Paths):** Verify critical user journeys (signup/login, primary CRUD mutation, checkout/billing flow) without turning E2E suites into slow, flaky coverage substitutes.

### Structured Observability Baseline
- Emit JSON structured logs containing: `timestamp`, `level`, `requestId`, `route`, `status`, `durationMs`, and anonymized `actorId`/`orgId`.
- Redact `Authorization`, `Cookie`, `password`, `token`, and `secret` fields centrally in logger serializers before output.
- Propagate trace/correlation IDs (`X-Request-Id` / `traceparent`) across async queues and outbound HTTP calls.
