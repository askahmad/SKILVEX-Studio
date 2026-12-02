# Workflow Reliability, State Machines & HITL Safety Reference

Use this reference during **Phases 1, 2, and 3** to pick the simplest resilient AI topology and prevent duplicate mutations or runaway loops.

---

## 1. Topology Selection Ladder (Prefer Left to Right)

| Pattern | When to Use | Deterministic Control |
| :--- | :--- | :--- |
| **1. Single Typed Call** | Classification, extraction, summary with strict schema | 100% deterministic code around 1 LLM step |
| **2. Chained Pipeline + Gates** | Multi-stage extract -> validate -> enrich -> draft | Code validates schema between every step |
| **3. Router + Specialized Workers** | Diverse inputs (`billing`, `tech`, `abuse`) needing tailored prompts | Fast router model + deterministic dispatch map |
| **4. Parallel Map-Reduce** | Batch triage, multi-section document analysis | Bounded worker concurrency (`p-limit` / semaphore) + per-item checkpoint |
| **5. Bounded Agent Loop** | Dynamic investigation where step count cannot be predicted statically | Enforce `maxSteps`, repeat-call detector, wall-clock timeout, cost cap |

---

## 2. Idempotent State Machine & Outbox Pattern

Persist workflow progress explicitly so process crashes never cause double-execution:

```text
[queued]
   │  (acquire lease + check idempotency key)
   ▼
[processing_llm] ──(schema fail after repair / timeout)──▶ [dead_letter]
   │
   ▼ (valid structured output)
[policy_check] ──(high blast radius)──▶ [awaiting_human_approval]
   │                                           │ (approved by verified actor)
   ▼ (auto-approved low risk)                  ▼
[executing_side_effect] ◀──────────────────────┘
   │  (unique idempotency_key prevents duplicate external POST/refund)
   ▼
[completed]
```

### Mandatory Retry & Circuit-Breaker Defaults
- **Retry Only Transient Errors:** Retry `408`, `429`, `500`, `502`, `503`, `504` and network timeouts. Never retry `400`, `401`, `403`, or `422` schema/auth errors blindly.
- **Exponential Backoff + Full Jitter:** `delay = random(0, min(maxDelayMs, baseDelayMs * 2^attempt))` (honoring `Retry-After` header if larger).
- **Loop / Cycle Guard in Agent Runners:** Hash `(toolName, stableJsonArgs)` per step; abort loop and escalate if identical call repeats `>= 2` times or total steps hit `maxSteps`.

---

## 3. Human-in-the-Loop (HITL) Classification

| Action Blast Radius | Policy | Implementation Requirement |
| :--- | :--- | :--- |
| **Read-Only / Internal Draft** | Auto-execute | Audit log + schema check |
| **Reversible Internal Mutation** (tags, internal note) | Auto-execute with idempotency | Rate limit + undo/audit trail |
| **Irreversible / External Action** (send customer email, issue refund > threshold, delete rows, merge prod PR) | **Require HITL Approval** | Persist proposed payload (`pending_action_id`), verify approver RBAC server-side, expire stale approvals (`TTL`) |
