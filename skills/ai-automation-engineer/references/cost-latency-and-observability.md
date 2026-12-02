# Cost, Latency Governance & Observability Reference

Use this reference during **Phases 4 and 5** to keep production AI pipelines fast, economically predictable, and debuggable.

---

## 1. Model Tiering & Token Budget Engineering

1. **Tiered Routing:**
   - **Tier 1 (Fast / Low-Cost):** Intent classification, spam filtering, metadata extraction, simple rewrites.
   - **Tier 2 (Balanced Workhorse):** Standard RAG synthesis, structured multi-field analysis, tool coordination.
   - **Tier 3 (Deep Reasoning / Escalation):** Complex root-cause synthesis, multi-file architectural planning, edge-case arbitration when Tier 1/2 confidence is low.
2. **Hard Budget Guards per Run:**
   - Bound input chunks (`topK`, max char length per document) before sending prompts so a single giant upload never triggers runaway token spend.
   - Set explicit `max_output_tokens` calibrated to expected schema size.
   - Keep static system prompts + tool definitions unchanged at the start of every call to preserve provider prompt-cache hits.

---

## 2. Observability & PII Hygiene Baseline

Every LLM or tool call inside an automation pipeline should emit a structured trace span:

```json
{
  "traceId": "tr_01J...",
  "runId": "run_9821",
  "step": "extract_invoice_metadata",
  "attempt": 1,
  "model": "tier-1-fast",
  "status": "ok",
  "latencyMs": 420,
  "inputTokens": 1180,
  "cachedTokens": 840,
  "outputTokens": 92,
  "estimatedCostMicroUsd": 410
}
```

### Privacy & Security Logging Rules
- **Redact by Default:** Strip `Authorization`, API keys, bearer tokens, credit cards, SSNs, and raw customer email addresses before writing telemetry spans or dead-letter payloads.
- **Replayable Failure Fixtures:** Store redacted structural failure snapshots (input size, schema violation path, tool arguments) so `advanced-prompt-engineer` can add regression tests safely.

---

## 3. Pre-Deployment AI Automation QA Checklist

- [ ] Topology uses deterministic code for control flow, math, and authorization rather than prompting an agent to guess.
- [ ] Every step enforces `AbortSignal.timeout`, bounded retries with jitter, and explicit `maxSteps` / cost ceilings.
- [ ] Idempotency keys protect all external webhooks, emails, and database writes.
- [ ] HITL approval gates guard irreversible or high-value actions with server-side RBAC checks.
- [ ] Telemetry spans capture tokens, cache hits, latency, and errors with PII redacted.
- [ ] Any unrun live API tests, load tests, or cost projections are marked clearly as pending live verification.
