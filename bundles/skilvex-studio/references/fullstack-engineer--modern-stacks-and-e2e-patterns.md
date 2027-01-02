# Modern Full-Stack Playbooks & E2E Testing Standards (2026–2027)

Production patterns distilled from high-star full-stack ecosystems (`nextjs`, `nodebestpractices`, `drizzle`/`prisma`, `supabase`, `better-auth`, `fastapi`, and `playwright`). Use alongside `scripts/fullstack-engineer--audit-fullstack-code.mjs` and `scripts/fullstack-engineer--lint-migration.mjs`.

---

## 1. Next.js App Router, RSC & Server Actions Security

- **Server Components by Default:** Keep `layout.tsx` and `page.tsx` as React Server Components (RSC). Push `"use client"` down to the smallest interactive leaf components (forms, dropdowns, modals) to prevent bundle bloat and client fetch waterfalls.
- **Data Access Layer (DAL):** Never query databases directly inside scattered UI components. Route all reads/writes through a `server-only` DAL module (`src/lib/dal/*.ts`) that enforces tenant scoping and returns explicit DTOs—never raw ORM rows containing password hashes or internal tokens.
- **Treat Server Actions as Public HTTP Endpoints:** Every `"use server"` function is reachable via direct `POST` requests. Inside every exported action:
  1. Re-verify the authenticated session (`getSession()` / `auth()`) and object-level permission—never rely solely on middleware or UI hiding.
  2. Parse all inputs with a runtime schema (`zod` `safeParse` / `valibot`) before touching the database.
  3. Return typed error objects for expected validation failures instead of throwing uncaught exceptions; call `revalidatePath` / `revalidateTag` only after confirmed persistence.
- **Eliminate Async Waterfalls:** Fetch independent data in parallel (`Promise.all(...)`), stream slow subtrees with `<Suspense>`, and avoid `useEffect` fetch chains for initial page loads.

---

## 2. PostgreSQL, Drizzle ORM, Prisma & Supabase Performance

- **Identity Primary Keys:** Prefer SQL-standard `GENERATED ALWAYS AS IDENTITY` (Drizzle `integer().generatedAlwaysAsIdentity()`) or UUIDv7 for time-sortable distributed IDs over legacy `SERIAL` / `BIGSERIAL`.
- **Index Every Foreign Key:** PostgreSQL does **not** automatically index foreign-key columns. Create matching B-tree indexes (`CREATE INDEX CONCURRENTLY`) on every `*_id` foreign key and composite `(tenant_id, created_at DESC)` index for multi-tenant timelines.
- **Safe `NOT NULL` Rollouts:** Never run `ALTER TABLE ... ADD COLUMN x TEXT NOT NULL` without a `DEFAULT` on a live populated table. Instead: add nullable -> backfill in bounded batches -> add `CHECK (x IS NOT NULL) NOT VALID` -> `VALIDATE CONSTRAINT`.
- **Serverless Connection Pooling & Projections:** Use transaction poolers (PgBouncer / Supavisor / Neon pooler) in serverless/edge environments to prevent `too many connections`. Select explicit columns (`select({ id, name })` / Prisma `select`) instead of `SELECT *`, and batch relations via `JOIN` / Drizzle `with` / Prisma `include` to kill N+1 queries.
- **RLS + SSR Auth (`@supabase/ssr`):** Enable `ROW LEVEL SECURITY` on every public schema table, wrap `auth.uid()` in `(SELECT auth.uid())` inside RLS policies for Postgres query-plan caching, and never import `service_role` keys into client-reachable modules.

---

## 3. Better Auth, Session Cookies & Node.js Production Resilience

- **Cookie-First Sessions (Zero `localStorage` Tokens):** Store session IDs or refresh tokens strictly in `HttpOnly; Secure; SameSite=Lax` cookies (e.g., Better Auth or server-managed cookies). Never write JWTs or auth secrets to `localStorage` or `sessionStorage`, where any XSS payload can exfiltrate them.
- **Startup Env Schema Validation:** Validate every required environment variable (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `APP_URL`) at process boot using Zod/T3 Env so misconfigured deploys fail fast instead of failing mid-request. Never prefix server secrets with `NEXT_PUBLIC_` or `VITE_`.
- **Graceful Shutdown & Process Hygiene (`nodebestpractices`):** Handle `SIGTERM` and `SIGINT` by stopping new HTTP accepts, draining in-flight requests, closing DB pools/Redis clients, and exiting cleanly. Register centralized error middleware that maps known domain errors to RFC 9457 responses and never returns `err.stack` to clients.
- **Bounded Outbound Calls:** Wrap every external HTTP call in `AbortSignal.timeout(8000)` (or client timeout), enforce circuit breakers or capped exponential backoff with jitter on idempotent retries, and never pass raw user URLs to server-side fetchers without SSRF allowlisting.

---

## 4. Python FastAPI Async & Pydantic v2 Boundaries

- **Protect the ASGI Event Loop:** Never call blocking synchronous I/O (`time.sleep`, `requests.get`, sync `psycopg2`/ORM sessions) inside `async def` endpoints—it freezes all concurrent requests on that worker. Use `asyncio.sleep`, `httpx.AsyncClient`, and async drivers (`asyncpg` + SQLAlchemy `AsyncSession`), or declare the route as plain `def` so FastAPI dispatches it to the threadpool.
- **Decoupled Pydantic v2 Contracts:** Define explicit `CreateSchema`, `UpdateSchema`, and `ResponseSchema` (`model_config = ConfigDict(from_attributes=True)`) and attach `response_model=` (or return annotation) on every route so sensitive database columns never leak.
- **Dependency Injection & Lifespan:** Manage DB pools and HTTP clients inside FastAPI `lifespan` context managers and inject scoped sessions/current-user guards via `Depends(...)`.

---

## 5. Playwright Resilient E2E Testing

- **User-Facing Locators Only:** Target elements by accessibility semantics (`page.getByRole('button', { name: 'Pay invoice' })`, `getByLabel`, `getByText`) or explicit `data-testid` (`getByTestId`). Never use brittle CSS `:nth-child()` chains or deep XPaths.
- **Zero Hard Sleeps:** Ban `page.waitForTimeout(...)`. Use web-first auto-waiting assertions (`await expect(locator).toBeVisible()`) and deterministic network synchronization (`page.waitForResponse(...)`).
- **Per-Test Isolation & Deterministic Fixtures:** Each E2E test must own its test data or browser `storageState` so tests pass in any parallel shard order. Mock unstable third-party webhooks/payment gateways at the network edge (`page.route(...)`) while keeping your own API + database real in critical-path specs.
- **CI Diagnostics:** Capture `trace: 'on-first-retry'`, screenshots on failure, and enforce strict CI retries (`retries: 2`) only after fixing root timing flakes.
