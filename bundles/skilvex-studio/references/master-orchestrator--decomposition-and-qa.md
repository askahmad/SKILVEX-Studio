# Master Orchestrator — Decomposition, Contract Freeze & Cross-Domain QA

Use this reference during **Phases 3, 4, and 5** when decomposing multi-step initiatives and reviewing cross-specialist integration.

---

## 1. DAG Decomposition Structure

Every non-trivial plan should define tasks with explicit dependencies so independent work can run cleanly in parallel while shared contracts stay sequential:

```text
Wave 1 (Discovery & Contract Freeze)
  ├── T1 [fullstack-engineer]: Data model, API endpoints, auth boundary, error envelope
  └── T2 [premium-frontend-designer]: Design tokens, layout hierarchy, interactive state matrix

Wave 2 (Parallel Implementation — blocked until Wave 1 contracts freeze)
  ├── T3 [fullstack-engineer] (depends on T1): Migrations, handlers, validation, backend tests
  └── T4 [premium-frontend-designer] (depends on T1, T2): UI views, form validation, a11y, UI tests

Wave 3 (Integration & Verification — blocked until T3 + T4 finish)
  └── T5 [master-orchestrator] (depends on T3, T4): Contract alignment audit, build/test run, delivery report
```

### Subtask Specification Template

| ID | Task | Owner | Depends On | Output Artifact | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `T1` | Freeze API & Error Contract | `fullstack-engineer` | `—` | OpenAPI / TS types + error codes | Covers success, pagination, validation (`422`), auth (`401`/`403`), conflict (`409`) |
| `T2` | Freeze Design Spec & States | `premium-frontend-designer` | `—` | Tokens + component state table | Covers default, loading, empty, error, partial, dense, mobile/desktop, reduced motion |

---

## 2. Mandatory Contract Freeze Checkpoints

Before parallel implementation proceeds across frontend and backend tasks, verify all five shared seams match:

1. **Identifier & Type Formats:** UUID vs integer IDs, ISO-8601 UTC timestamps, decimal/minor-unit currency representation (e.g., integer cents, never floating-point dollars).
2. **Pagination & Filtering Contract:** Cursor vs offset parameters, max page size bounds, deterministic sort tie-breaker, response envelope (`items`, `nextCursor`, `total` if needed).
3. **Validation & Error Payload Shape (RFC 9457):** Consistent `type`, `title`, `status`, `detail`, and field-level `errors[]` (`field`, `code`, `message`) so frontend forms highlight exact inputs reliably.
4. **Authentication & Session Boundary:** Cookie (`HttpOnly`, `SameSite`, `Secure`) vs Bearer token lifecycle, CSRF strategy, `401` re-auth redirect vs `403` permission-denied UI.
5. **Optimistic vs Server-Confirmed Mutations:** Explicit policy on which actions confirm synchronously vs show pending/reconciling states and roll back cleanly on failure.

---

## 3. Cross-Domain Quality Gate Checklist

Run this integration audit before compiling the final delivery report:

### Seam Verification (Frontend <-> Backend)
- [ ] Every API field consumed by the UI exists in the backend DTO with matching nullability and type.
- [ ] Every backend validation error and HTTP status (`400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`) maps to a clear, non-breaking UI state.
- [ ] Sensitive secrets/tokens are never bundled in client code or `NEXT_PUBLIC_` / `VITE_` browser variables.

### Security & Reliability Floor
- [ ] Authorization is enforced server-side on every read/write/delete endpoint (not hidden behind client-only UI checks).
- [ ] User-supplied input is validated at boundaries and safely parameterized against SQLi/XSS/SSRF.
- [ ] Database migrations follow safe expand/contract steps without destructive data loss.

### Accessibility & Performance Floor
- [ ] Keyboard navigation, visible focus rings, semantic landmarks, and WCAG 2.2 AA contrast hold across all new views.
- [ ] Core Web Vitals basics respected (no layout shift from unsized media, reduced-motion alternatives honored, no unbounded client bundle bloat).

### Truthfulness & Evidence Audit
- [ ] Every file path, symbol name, and test result cited in the final report was observed directly after the final edit.
- [ ] Any check that could not run in the active environment (e.g., live browser rendering, external webhook delivery, production DB migration) is explicitly flagged under **Requires User Verification**.
