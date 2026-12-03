# SKILVEX Studio Skills Registry

This directory houses **9 modular, self-contained Agent Skill packages** compliant with the [Agent Skills open standard](https://agentskills.io).

> **Prefer Installing Just One Skill?** Use [`../bundles/skilvex-studio/`](../bundles/skilvex-studio/SKILL.md) (or `dist/skilvex-studio.zip` built via `npm run package`). It compiles all 9 specialists below into one smart router that picks and loads only the specialist needed for each request.

## Active Specialist Ecosystem (`v0.4.0`)

| Directory | Category | Phase | Description | Bundle Entry |
| :--- | :--- | :--- | :--- | :--- |
| `master-orchestrator` | Orchestration | Phase 1 | Central intake, skill discovery verification, subtask DAG planning, contract synchronization, cross-domain QA, and delivery reporting. | [SKILL.md](master-orchestrator/SKILL.md) |
| `premium-frontend-designer` | UI/UX & Frontend | Phase 1 | Design token architecture, WCAG 2.2 accessibility, state matrices, Core Web Vitals, and offline contrast checker (`scripts/check-contrast.mjs`). | [SKILL.md](premium-frontend-designer/SKILL.md) |
| `fullstack-engineer` | Full-Stack Engineering | Phase 1 | Modular boundaries, RFC 9457 APIs, expand/contract migrations, OWASP security, and SQL migration linter (`scripts/lint-migration.mjs`). | [SKILL.md](fullstack-engineer/SKILL.md) |
| `professional-video-director` | Video Production | Phase 2 | Scripting, shot lists, storyboards, retention pacing, `-14 LUFS` audio targets, safe zones, and WPM timer (`scripts/calc-script-timing.mjs`). | [SKILL.md](professional-video-director/SKILL.md) |
| `motion-graphics-expert` | Motion Graphics | Phase 2 | Easing physics, kinetic typography, 60fps CSS/WAAPI transitions, deterministic Remotion, and easing checker (`scripts/check-easing.mjs`). | [SKILL.md](motion-graphics-expert/SKILL.md) |
| `advanced-prompt-engineer` | Prompt Engineering | Phase 2 | Layered cache-friendly prompts, strict JSON schemas, tool disambiguation, injection isolation, and prompt auditor (`scripts/audit-prompt.mjs`). | [SKILL.md](advanced-prompt-engineer/SKILL.md) |
| `ai-automation-engineer` | AI Engineering | Phase 2 | Deterministic vs agentic topologies, idempotent state machines, HITL gates, and retry/cost estimator (`scripts/estimate-pipeline-budget.mjs`). | [SKILL.md](ai-automation-engineer/SKILL.md) |
| `digital-marketing-strategist` | Digital Marketing | Phase 3 | ICP positioning, gross-margin CAC/LTV unit economics, conversion copy wireframes, SEO/UTMs, and funnel calculator (`scripts/funnel-metrics.mjs`). | [SKILL.md](digital-marketing-strategist/SKILL.md) |
| `islamic-cartoon-producer` | Islamic Animation | Phase 4 | Separate EN & UR Islamic kids cartoon production, non-depiction ethics, halal soundscapes, Urdu TTS *A'rab*, RTL Nastaliq fixes, and timing checker (`scripts/check-bilingual-timing.mjs`). | [SKILL.md](islamic-cartoon-producer/SKILL.md) |
