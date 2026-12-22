# SKILVEX Studio Skills Registry

This directory houses **13 modular, self-contained Agent Skill packages** compliant with the [Agent Skills open standard](https://agentskills.io).

> **Prefer Installing Just One Skill?** Use [`../bundles/skilvex-studio/`](../bundles/skilvex-studio/SKILL.md) (or `dist/skilvex-studio.zip` built via `npm run package`). It compiles all 13 specialists below into one smart router that picks and loads only the specialist needed for each request.

## Active Specialist Ecosystem (`v0.4.0`)

| Directory | Category | Phase | Description | Bundle Entry |
| :--- | :--- | :--- | :--- | :--- |
| `master-orchestrator` | Orchestration | Phase 1 | Central intake, skill discovery verification, subtask DAG planning, contract synchronization, cross-domain QA, and delivery reporting. | [SKILL.md](master-orchestrator/SKILL.md) |
| `premium-frontend-designer` | UI/UX & Frontend | Phase 1 | Design token architecture, WCAG 2.2 accessibility, state matrices, Core Web Vitals, and offline contrast checker (`scripts/check-contrast.mjs`). | [SKILL.md](premium-frontend-designer/SKILL.md) |
| `fullstack-engineer` | Full-Stack Engineering | Phase 1 | Modular boundaries, RFC 9457 APIs, expand/contract migrations, OWASP security, and SQL migration linter (`scripts/lint-migration.mjs`). | [SKILL.md](fullstack-engineer/SKILL.md) |
| `professional-video-director` | Pro Video Editing & Direction | Phase 2 | One-command runner (`run-video-pipeline.mjs`), multi-take selector (`select-best-takes.mjs`), edit planner + voice polish + color looks + ducking + procedural SFX + `.otio` (`plan-video-edit.mjs`), 5 kinetic caption presets incl. diarization & `\kf` karaoke (`generate-kinetic-captions.mjs`), 2-pass `loudnorm` & `review.html` safe-zone verifier (`verify-and-review.mjs`). | [SKILL.md](professional-video-director/SKILL.md) |
| `motion-graphics-expert` | Motion Graphics | Phase 2 | Easing physics, kinetic typography, 60fps CSS/WAAPI transitions, deterministic Remotion, and easing checker (`scripts/check-easing.mjs`). | [SKILL.md](motion-graphics-expert/SKILL.md) |
| `advanced-prompt-engineer` | Prompt Engineering | Phase 2 | Layered cache-friendly prompts, strict JSON schemas, tool disambiguation, injection isolation, and prompt auditor (`scripts/audit-prompt.mjs`). | [SKILL.md](advanced-prompt-engineer/SKILL.md) |
| `ai-automation-engineer` | AI Engineering | Phase 2 | Deterministic vs agentic topologies, idempotent state machines, HITL gates, and retry/cost estimator (`scripts/estimate-pipeline-budget.mjs`). | [SKILL.md](ai-automation-engineer/SKILL.md) |
| `digital-marketing-strategist` | Digital Marketing | Phase 3 | ICP positioning, gross-margin CAC/LTV unit economics, conversion copy wireframes, SEO/UTMs, and funnel calculator (`scripts/funnel-metrics.mjs`). | [SKILL.md](digital-marketing-strategist/SKILL.md) |
| `islamic-cartoon-producer` | Islamic Animation | Phase 4 | Separate EN & UR Islamic kids cartoon production, non-depiction ethics, halal soundscapes, Urdu TTS *A'rab*, RTL Nastaliq fixes, and timing checker (`scripts/check-bilingual-timing.mjs`). | [SKILL.md](islamic-cartoon-producer/SKILL.md) |
| `code-reviewer` | Verification & Debugging | Phase 5 | Two-stage PR reviews (spec + quality), systematic root-cause & flaky-test debugging, and diff risk analyzer (`scripts/review-diff-risk.mjs`). | [SKILL.md](code-reviewer/SKILL.md) |
| `devops-cloud-architect` | DevOps & Cloud Infra | Phase 5 | Multi-stage Dockerfiles, CI/CD gates, Kubernetes, Terraform IaC, OpenTelemetry, rollbacks, and Dockerfile linter (`scripts/lint-dockerfile.mjs`). | [SKILL.md](devops-cloud-architect/SKILL.md) |
| `security-auditor` | Application Security | Phase 5 | STRIDE threat modeling, OWASP ASVS, AuthZ/IDOR defense, CORS/CSP/JWT hardening, supply-chain checks, and config auditor (`scripts/audit-security-config.mjs`). | [SKILL.md](security-auditor/SKILL.md) |
| `interactive-3d-frontend` | 3D Web & Scroll UI (2027) | Phase 5 | Three.js `WebGPURenderer` + TSL shaders, R3F v9, native CSS `scroll()`/`view()` & `@view-transition`, KTX2/Meshopt/Gaussian Splats, and 3D budget auditor (`scripts/audit-3d-budget.mjs`). | [SKILL.md](interactive-3d-frontend/SKILL.md) |
