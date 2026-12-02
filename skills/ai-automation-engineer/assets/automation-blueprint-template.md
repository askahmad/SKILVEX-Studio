# AI Automation Architecture & SLA Blueprint Template

Use this template to specify production LLM pipelines, state machines, reliability policies, and operational budgets.

---

## 1. Workflow Scope & Topology
- **Automation Name:**
- **Selected Topology:** Single Typed Call | Chained Pipeline | Router | Parallel Map-Reduce | Bounded Agent Loop
- **Why Simpler Topology Was Chosen / Rejected:**

## 2. State Machine & Step Contracts

| Step | Execution Type | Model Tier / Service | Input Schema | Output Schema | Failure / Timeout Policy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `S1` | Deterministic / LLM | ... | ... | ... | Timeout `15s`, `3` jittered retries -> DLQ |

## 3. Idempotency, HITL & Cost Guardrails
- **Idempotency Key Scope:**
- **HITL Approval Thresholds & Expiry:**
- **Hard Caps:** `maxSteps`, `maxInputTokens`, `maxOutputTokens`, `maxWallClockMs`, per-run budget cap

## 4. Telemetry & Verification Boundary
- **Trace Fields & PII Redaction Rules:**
- **Verified in Code / Spec:** State transitions, schema guards, retry math, idempotency constraints
- **Requires Live Integration Run:** Live provider `429` behavior, real p95 latency, actual token spend across sample traffic
