# Changelog

All notable changes to **SKILVEX Studio** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-12-02

### Added
- **New 9th Specialist Skill (`skills/islamic-cartoon-producer/`):** Bilingual Islamic children's cartoon & animation production playbook engineered separately for **English** and **Urdu** tracks—covering non-depiction rules for *Anbiya* and *Sahaba*, authentic source verification, vocal-only/duff halal audio modes, `1.15x–1.25x` English-to-Urdu expansion & separate lip-sync pipelines (`Rhubarb`), Urdu TTS *A'rab* diacritics, RTL `Noto Nastaliq Urdu` rendering fixes (`After Effects`, `Premiere`, `Remotion`, `.srt`), end-to-end tool track guides (`OpenToonz`/`Blender`, `Remotion`, `AI-Hybrid`), prompt/Remotion/SRT starter templates, `evals/islamic-cartoon-producer.evals.json`, and `scripts/check-bilingual-timing.mjs` (including `.srt` subtitle & bidi validation).

### Changed
- Rebuilt the single-install smart router (`bundles/skilvex-studio/` and `dist/skilvex-studio.zip`) to route across all 9 specialists (`53` files total), updated `master-orchestrator` (`MO-06`), docs, and automated tests.

## [0.3.0] - 2026-12-02

### Added
- **Unified Single-Install Smart Router (`bundles/skilvex-studio/` & `dist/skilvex-studio.zip`):** Added `scripts/build-unified-skill.mjs` (`npm run build:unified`) compiling all modular skills from `skills/` into one `agentskills.io`-compliant package that routes user intent dynamically and loads only the matching specialist playbook on demand.
- **New 8th Specialist Skill (`skills/digital-marketing-strategist/`):** ICP positioning, gross-margin CAC/LTV unit economics, funnel diagnostics, landing-page conversion blueprints, technical SEO, lowercase UTM governance, A/B statistical rigor, `evals/digital-marketing-strategist.evals.json`, and `scripts/funnel-metrics.mjs`.
- **Optional Deterministic Offline CLI Helpers (`scripts/`):** Added zero-dependency offline Node.js tools across all 7 domain specialists (`check-contrast.mjs`, `lint-migration.mjs`, `calc-script-timing.mjs`, `check-easing.mjs`, `audit-prompt.mjs`, `estimate-pipeline-budget.mjs`, `funnel-metrics.mjs`) with pure-Markdown fallback preserved for web environments.
- **Expanded Validator & Test Coverage:** Hardened `scripts/lib/frontmatter.mjs` against tab indentation and duplicate YAML keys; added `tests/unified-skill.test.mjs` (verifying zero drift between `skills/` and `bundles/skilvex-studio/`) and `tests/skill-scripts.test.mjs` (exercising all 7 helper scripts).

### Changed
- Sharpened `description` trigger boundaries (`Do NOT use for...`) across all specialist `SKILL.md` files and updated `master-orchestrator`, `package-skills.mjs`, docs, and installation guides to feature 1-click unified installation alongside modular per-skill packages.

## [0.2.0] - 2026-12-02

### Added
- **Phase 2 Specialist Skills (`skills/`):**
  - `professional-video-director`: Production workflows, retention scripting, shot lists, `-14 LUFS` audio targets, aspect-ratio safe zones, and NLE-agnostic edit cue sheets.
  - `motion-graphics-expert`: Easing curves, spring physics, kinetic typography legibility rules, 60fps GPU-composited CSS/WAAPI specs, deterministic Remotion compositions, and Lottie/ProRes blueprints.
  - `advanced-prompt-engineer`: Cache-friendly instruction layering, strict JSON schemas with abstention fields, tool disambiguation, delimiter-based prompt injection defenses, and rubric evaluation matrices.
  - `ai-automation-engineer`: Deterministic vs agentic topology ladder, idempotent state machines, jittered retries & circuit breakers, HITL approval gates, cost/latency tiering, and PII-safe observability spans.
- **Evaluation & Test Expansion:** Added 4-category evaluation suites (`evals/professional-video-director.evals.json`, `evals/motion-graphics-expert.evals.json`, `evals/advanced-prompt-engineer.evals.json`, `evals/ai-automation-engineer.evals.json`), `MO-05` full-ecosystem orchestration scenario, and updated repository-wide validation & ZIP packaging assertions for all 7 skills.

### Changed
- Graduated all 7 skills to **Active** status in `skills/README.md`, `skills/master-orchestrator/references/routing-matrix.md`, `docs/ARCHITECTURE.md`, and `docs/IMPLEMENTATION_PLAN.md`.

## [0.1.0] - 2026-12-02

### Added
- **Repository Governance & Community Foundation:** `README.md`, `LICENSE` (Apache-2.0), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, GitHub issue forms, PR template, and CI validation workflow.
- **Architecture & Planning Docs:** `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/RELEASING.md`, and `docs/SKILL_AUTHORING_GUIDE.md`.
- **Cross-Platform Documentation:** Master compatibility matrix (`docs/PLATFORMS.md`) and dedicated installation guides for Claude Code, Claude.ai, Gemini Apps, Gemini CLI, and OpenAI Codex.
- **Phase 1 Core Specialist Skills (`skills/`):**
  - `master-orchestrator`: Requirement intake, installed-skill verification, DAG decomposition, contract freeze synchronization, quality gating, and truthful delivery reporting.
  - `premium-frontend-designer`: Design token systems, WCAG 2.2 accessibility, state completeness, responsive architecture, Core Web Vitals performance budgets, and anti-cliché UI reviews.
  - `fullstack-engineer`: Layered service boundaries, RFC 9457 API contracts, safe expand/contract database migrations, OWASP Top 10 defenses, testing pyramids, and incident recovery.
- **Validation, Packaging & Evaluation Suite:** Zero-dependency Node.js validator (`scripts/validate-repo.mjs`), static security scanner (`scripts/lib/security-rules.mjs`), deterministic ZIP archive bundler (`scripts/package-skills.mjs`), scenario evaluations (`evals/`), and automated test suite (`tests/`).
