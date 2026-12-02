# SKILVEX Studio — Implementation Plan

## Objective

Establish a production-grade, open-source, cross-platform Agent Skills repository compliant with the Agent Skills standard (`agentskills.io`), complete with governance documentation, cross-platform installation guides, automated validation and packaging tooling, and three deeply engineered, scenario-validated Phase 1 skills.

---

## Phase 1 — Repository Foundation, Tooling & Core Three Skills (Current Milestone)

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

## Phase 2 — Ecosystem Expansion (After Phase 1 Validation)

Only after Phase 1 skills pass validation and realistic scenario review will the ecosystem expand with the remaining four planned specialists:

1. `skills/professional-video-director/` — Pre-production scripting, storyboarding, pacing architectures, audio/dialogue engineering, edit decision lists, retention diagnostics, and honest NLE boundaries.
2. `skills/motion-graphics-expert/` — Motion physics, easing curves, kinetic typography specs, web/canvas/SVG/CSS/Remotion/After Effects motion systems, and frame-budget performance rules.
3. `skills/advanced-prompt-engineer/` — Structured system/task prompt architectures, tool schemas, rubric-driven evaluation harnesses, prompt injection defenses, and token optimization.
4. `skills/ai-automation-engineer/` — Idempotent multi-agent pipelines, deterministic state machines, retry/backoff/circuit-breaker patterns, human-in-the-loop gates, and cost/observability telemetry.

### Phase 2 Entry Gates
- Zero open validation or security regressions in Phase 1.
- Each new skill added via the standard PR template, accompanied by `evals/<skill>.evals.json` (minimum 4 realistic test scenarios including edge/refusal cases).
- `master-orchestrator/references/routing-matrix.md` and `skills/README.md` updated atomically when each skill graduates from Planned to Active.
