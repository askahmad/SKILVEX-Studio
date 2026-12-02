# Contributing to SKILVEX Studio

Thank you for helping build an open, vendor-neutral, production-grade Agent Skills ecosystem. Every contribution — from new specialist skills and realistic evaluation scenarios to platform compatibility fixes — follows a clear, verifiable workflow.

---

## Ways to Contribute

- **Propose or author a new specialist skill** (see [Skill Authoring Guide](docs/SKILL_AUTHORING_GUIDE.md))
- **Improve existing skills** with sharper workflows, failure-recovery guidance, or industry references
- **Add evaluation scenarios** under `evals/` that test realistic edge cases and capability boundaries
- **Report or fix cross-platform compatibility issues** across Claude Code, Claude.ai, Gemini Apps, Gemini CLI, and Codex
- **Enhance static validation or packaging checks** under `scripts/` and `tests/`

---

## Contribution Workflow

### 1. Propose Major Changes First
- Before authoring a brand-new skill, open a **New Skill Proposal** issue (`.github/ISSUE_TEMPLATE/new_skill_proposal.yml`) to align on scope, non-overlap with existing skills, and `master-orchestrator` routing boundaries.
- For small fixes, typo corrections, or additional eval cases on existing skills, a direct Pull Request is welcome.

### 2. Set Up Locally
Requirements:
- **Node.js >= 20.0.0** (zero third-party runtime dependencies required)
- **Git**

Run baseline checks on your branch:

```bash
npm run check
npm run package
```

### 3. Follow Skill Quality Standards
Every skill submitted to `skills/<skill-name>/` must satisfy:

1. **Open-Standard `SKILL.md` Compliance:**
   - Directory name matches frontmatter `name` (`^[a-z0-9]+(-[a-z0-9]+)*$`, <= 64 chars).
   - `description` <= 1024 chars with clear capability summary + explicit trigger conditions.
   - `SKILL.md` body stays under **500 lines**; move deep matrices, checklists, and templates into `references/` and `assets/`.
2. **All Ten Expertise Pillars:**
   - Role & scope, step-by-step workflows, verified industry standards, stack/tool references, practical examples, decision rules, anti-patterns, QA checklist, error handling/recovery, and honest capability limitations.
   - Never claim an AI model has lived human work experience.
3. **Cross-Platform Safety:**
   - Pure-Markdown guidance must work without assuming local shell access, internet egress, or vendor-specific frontmatter.
   - Any optional helper script must run offline, contain zero telemetry, and pass security rules.
4. **Evaluation Coverage:**
   - Include `evals/<skill-name>.evals.json` with realistic scenarios covering standard execution, edge/failure recovery, and capability honesty.

### 4. Validate Before Opening a Pull Request

Run the complete verification suite:

```bash
npm run validate
npm test
npm run package
```

All checks must pass without warnings or broken links.

### 5. Submit Your Pull Request
- Keep PRs focused (one new skill or one coherent improvement per PR).
- Complete the checklist in [`.github/pull_request_template.md`](.github/pull_request_template.md).
- Paste the summary output of `npm run check` in the PR description.

---

## Review Criteria

Maintainers evaluate PRs against five gates:
1. **Correctness & Depth:** Actionable procedures over generic filler.
2. **Portability:** Works cleanly across local CLI agents and web skill uploaders.
3. **Truthfulness:** Honest tool/environment boundaries; zero hallucinated integrations.
4. **Security:** Passes static security scan; zero secrets, telemetry, or unsafe commands.
5. **Maintainability:** Clean progressive disclosure without duplicated prose between `SKILL.md` and `references/`.
