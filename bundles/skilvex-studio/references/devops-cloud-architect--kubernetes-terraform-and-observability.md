# Kubernetes, Terraform IaC & OpenTelemetry Observability Reference

Use this reference when designing container orchestration, declarative infrastructure, and production telemetry.

---

## 1. Kubernetes Pod & Deployment Floor

- **Resource Requests & Limits:** Always define CPU/memory `requests` and memory `limits` to prevent noisy-neighbor eviction cascades.
- **Probes:** Separate `startupProbe` (slow cold boot), `readinessProbe` (traffic gating), and `livenessProbe` (deadlock restart)—never put external DB pings inside `livenessProbe` or a transient DB hiccup will restart the whole fleet.
- **SecurityContext:** Set `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, and `capabilities.drop: ["ALL"]`.
- **Availability:** Pair `HorizontalPodAutoscaler` with a `PodDisruptionBudget` (`minAvailable` / `maxUnavailable`) for zero-downtime node drains.

## 2. Terraform & OpenTelemetry Hygiene

- **Remote State & Locking:** Store Terraform state remotely (S3/GCS with locking and encryption); never commit `.tfstate` or plaintext `.tfvars` secrets to Git.
- **Plan-Before-Apply:** Run `terraform fmt -check`, `validate`, and `plan` on PRs; gate `apply` behind manual environment approval on protected `main`.
- **Golden Signals (OTel):** Instrument latency (`p50/p95/p99`), traffic, error rate, and saturation with structured JSON logs carrying `trace_id` and `span_id` (zero raw PII/tokens in attributes).
