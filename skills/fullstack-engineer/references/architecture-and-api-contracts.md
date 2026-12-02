# System Architecture & API Contract Reference

Use this reference during **Phase 2** to structure maintainable service layers and predictable API contracts.

---

## 1. Layered Module Boundaries

Keep transport, business logic, and data access decoupled so domain rules are testable without spinning up HTTP servers:

```text
Transport / HTTP Controller
  ├── Parse params, headers, body
  ├── Validate schema (Zod / Valibot / Pydantic / JSON Schema)
  ├── Extract verified auth principal (session / JWT claims)
  └── Call Domain Service -> map domain errors to HTTP status
        │
        ▼
Domain / Application Service
  ├── Enforce authorization & tenant invariants
  ├── Coordinate atomic transactions & idempotency
  └── Call Persistence Repository & External Gateways
        │
        ▼
Repository / Adapter Layer
  ├── Parameterized SQL / ORM queries
  ├── Explicit timeouts & bounded retries on external APIs
  └── Return typed domain objects (never raw HTTP errors)
```

---

## 2. RFC 9457 Problem Details Error Envelope

Standardize error responses across every endpoint so frontend error handling stays uniform:

```json
{
  "type": "https://api.example.com/errors/validation-failed",
  "title": "Validation Failed",
  "status": 422,
  "detail": "One or more request fields failed validation.",
  "instance": "/api/orgs/org_123/invoices",
  "requestId": "req_01J...",
  "errors": [
    {
      "field": "dueDate",
      "code": "DATE_IN_PAST",
      "message": "Due date must be today or later."
    }
  ]
}
```

### Status Code Discipline
- `400 Bad Request`: Malformed JSON, unreadable encoding, invalid syntax.
- `401 Unauthorized`: Missing, expired, or invalid authentication credentials.
- `403 Forbidden`: Authenticated user lacks permission for this tenant/resource (or return `404` when hiding resource existence across tenants).
- `404 Not Found`: Resource does not exist (or cross-tenant existence intentionally hidden).
- `409 Conflict`: Optimistic lock mismatch, duplicate unique key, invalid state transition, or idempotency payload mismatch.
- `422 Unprocessable Content`: Semantically valid JSON failing domain/field validation.
- `429 Too Many Requests`: Rate limit hit; include `Retry-After` header.
- `500` / `502` / `503`: Internal or upstream failure; log full diagnostic context server-side with `requestId`, return generic safe error client-side.

---

## 3. Pagination, Filtering & Idempotency

### Keyset (Cursor) Pagination Contract
- Request: `?limit=25&cursor=eyJjcmVhdGVkQXQiOi...` (cap `limit` server-side, e.g., `1..100`).
- SQL Ordering: Always include a unique tie-breaker column (`ORDER BY created_at DESC, id DESC`) so records sharing identical timestamps never skip or duplicate across pages.
- Response:
  ```json
  {
    "items": [],
    "pageInfo": {
      "nextCursor": "opaque_base64url_token_or_null",
      "hasMore": true
    }
  }
  ```

### Idempotency Keys for Mutations
1. Accept `Idempotency-Key` header (UUIDv4 or high-entropy client token) on financial, provisioning, or webhook-triggered `POST` routes.
2. Store `(scopeKey, idempotencyKey, requestHash, statusCode, responseBody, expiresAt)` inside your database.
3. Reject mismatched payload reuse with `409 Conflict` rather than silently returning stale output.
