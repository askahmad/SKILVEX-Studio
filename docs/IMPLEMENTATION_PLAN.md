# SKILVEX Studio — Implementation Plan

## Objective

Establish a production-grade, open-source, cross-platform Agent Skills repository compliant with the Agent Skills standard (`agentskills.io`), complete with governance documentation, cross-platform installation guides, automated validation and packaging tooling, and three deeply engineered, scenario-validated Phase 1 skills.

---

## Phase 1 — Repository Foundation, Tooling & Core Three Skills (Completed in `v0.1.0`)

### Workstream A: Open-Source Governance & Community Infrastructure
- **Deliverables:**
  - `LICENSE` (Apache-2.0), `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CHANGELOG.md`
  - `.editorconfig`, `.gitignore`, `package.json` (Node.js ESM, zero external runtime dependencies)
  - `.github/ISSUE_TEMPLATE/` (`bug_report.yml`, `new_skill_proposal.yml`, `compatibility_issue.yml`, `config.yml`), `.github/pull_request_template.md`, `.github/workflows/validate.yml`
  - `README.md`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/RELEASING.md`, `docs/SKILL_AUTHORING_GUIDE.md`
- **Exit Criteria:** Clear contributor lifecycle from skill proposal -> authoring -> local validation -> PR review -> release packaging.

### Workstream B: Cross-Platform Compatibility Layer
- **Deliverables:**
  - `docs/PLATFORMS.md` (side-by-side matrix covering filesystem, scripts, network, supported files, discovery precedence, and invocation differences)
  - `docs/install/claude-code.md`
  - `docs/install/claude-ai.md`
  - `docs/install/gemini-apps.md`
  - `docs/install/gemini-cli.md`
  - `docs/install/codex.md`
- **Exit Criteria:** Every platform guide states verified installation steps, bundle limits, sandbox constraints, and honest feature gaps without overclaiming parity.

### Workstream C: Initial Three High-Priority Skills
1. **`skills/master-orchestrator/`**
   - `SKILL.md` + `references/routing-matrix.md` + `references/decomposition-and-qa.md` + `assets/delivery-report-template.md`
   - Must classify requests, verify installed vs planned skills, build dependency DAGs, synchronize contracts, gate QA, and emit truthful delivery reports.
2. **`skills/premium-frontend-designer/`**
   - `SKILL.md` + `references/design-system-architecture.md` + `references/interaction-and-accessibility.md` + `references/anti-patterns-and-qa.md` + `assets/design-spec-template.md`
   - Must enforce token-driven visual systems, WCAG 2.2 accessibility, full interactive state matrices, Core Web Vitals hygiene, and anti-cliché engineering.
3. **`skills/fullstack-engineer/`**
   - `SKILL.md` + `references/architecture-and-api-contracts.md` + `references/data-security-and-testing.md` + `references/error-recovery-and-qa.md` + `assets/adr-template.md`
   - Must enforce clear system boundaries, validated API contracts (RFC 9457), expand/contract migrations, OWASP defenses, realistic test pyramids, and incident recovery.

- **Exit Criteria per Skill:**
  - `SKILL.md` < 500 lines, valid frontmatter, zero broken links, zero duplicated reference blocks, includes all 10 expertise pillars (role, workflow, standards, stack references, examples, decision rules, anti-patterns, QA checklist, error recovery, honest limitations).

### Workstream D: Validation, Packaging & Evaluation Suite
- **Deliverables:**
  - `scripts/validate-repo.mjs` + `scripts/lib/frontmatter.mjs`, `skill-validator.mjs`, `security-rules.mjs`
  - `scripts/package-skills.mjs` (deterministic per-skill ZIP archive generator with flat root layout)
  - `evals/README.md` + `evals/master-orchestrator.evals.json`, `evals/premium-frontend-designer.evals.json`, `evals/fullstack-engineer.evals.json`
  - `tests/validate.test.mjs`, `tests/package-skills.test.mjs`, `tests/evals.test.mjs`, `tests/scenario-runner.mjs`
- **Exit Criteria:**
  - `npm run validate` exits `0` with zero errors/warnings.
  - `npm test` passes all unit, negative-fixture, ZIP archive, and realistic evaluation checks.
  - `npm run package` outputs clean installable ZIPs for all Phase 1 skills and cleans/outputs into `dist/` (gitignored).

---

## Phase 2 — Ecosystem Expansion (Completed in `v0.2.0`)

All four remaining core specialists are implemented, scenario-tested, and packaged alongside updated routing and documentation:

1. `skills/professional-video-director/` — Pre-production scripting, storyboarding, pacing architectures, `-14 LUFS` audio engineering, `9:16` / `16:9` safe zones, edit cue sheets, and honest NLE boundaries.
2. `skills/motion-graphics-expert/` — Motion physics, easing curves, kinetic typography specs, 60fps CSS/SVG/Canvas/Remotion/After Effects/Lottie motion systems, and reduced-motion rules.
3. `skills/advanced-prompt-engineer/` — Layered cache-friendly prompts, strict JSON schemas, tool disambiguation, rubric-driven evaluation harnesses, and prompt injection defenses.
4. `skills/ai-automation-engineer/` — Deterministic vs agentic topologies, idempotent state machines, retry/backoff/circuit-breaker patterns, HITL approval gates, and cost/observability telemetry.

### Phase 2 Exit Criteria (Verified)
- `npm run check` passes cleanly across all 7 skills (`0` errors, `0` warnings).
- Each skill carries >= 4 realistic scenarios in `evals/<skill>.evals.json`.
- `skills/master-orchestrator/references/routing-matrix.md` and `skills/README.md` mark all 7 skills Active.

---

## Phase 3 — Digital Marketing, Deterministic Helpers & Single-Install Smart Router (Completed in `v0.3.0`)

- Added `skills/digital-marketing-strategist/` + `evals/digital-marketing-strategist.evals.json`.
- Added optional offline `scripts/*.mjs` verification tools across all 7 domain specialists (`check-contrast.mjs`, `lint-migration.mjs`, `calc-script-timing.mjs`, `check-easing.mjs`, `audit-prompt.mjs`, `estimate-pipeline-budget.mjs`, `funnel-metrics.mjs`).
- Built `scripts/build-unified-skill.mjs` compiling `bundles/skilvex-studio/` and `dist/skilvex-studio.zip` so users can install **one** package that dynamically selects and loads only the matched specialist playbook on demand.
- Hardened `scripts/lib/frontmatter.mjs` against tab indentation and duplicate YAML keys; added `tests/unified-skill.test.mjs` and `tests/skill-scripts.test.mjs`.

---

## Phase 4 — Bilingual Islamic Animation & Ecosystem Polish (Completed in `v0.4.0`)

- Added `skills/islamic-cartoon-producer/` + `evals/islamic-cartoon-producer.evals.json` + `scripts/check-bilingual-timing.mjs` for separate English and Urdu Islamic children's cartoons with Sharia/non-depiction rules, vocal-only/duff audio specs, *A'rab* TTS formatting, Nastaliq RTL typography fixes, end-to-end production tracks, Remotion/SRT templates, and `.srt` subtitle validation.
- Rebuilt `bundles/skilvex-studio/` and `dist/skilvex-studio.zip` across all 9 specialists (`53` files total).

---

## Phase 5 — Community Extensions & Live Benchmark Harnesses (Future)
- Community-contributed vertical specialist packs validated through `.github/ISSUE_TEMPLATE/new_skill_proposal.yml`.
- Optional provider-specific live eval harnesses (kept strictly separate from zero-dependency static CI).
