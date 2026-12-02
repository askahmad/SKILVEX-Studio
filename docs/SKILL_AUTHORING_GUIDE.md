# Skill Authoring Guide

This guide explains how to author a production-grade, cross-platform Agent Skill for **SKILVEX Studio** following the [Agent Skills open standard](https://agentskills.io).

---

## 1. Directory Layout

Create a dedicated kebab-case folder under `skills/`:

```text
skills/<skill-name>/
├── SKILL.md                  # Required: frontmatter + concise procedural playbook (<500 lines)
├── references/               # Recommended: deep standards, matrices, edge-case playbooks
├── assets/                   # Optional: reusable Markdown templates, schemas, checklists
└── scripts/                  # Optional: deterministic offline utilities (Node/Python/Bash)
```

### Naming Constraints
- Must match `^[a-z0-9]+(-[a-z0-9]+)*$` (lowercase letters, digits, single hyphens only).
- Maximum 64 characters.
- `name` in `SKILL.md` YAML frontmatter **must match the directory name identically**.

---

## 2. Authoring `SKILL.md`

### Frontmatter Template

```yaml
---
name: your-skill-name
description: >-
  Concise summary of specialist capability, explicit trigger conditions, and
  primary deliverables. Use when <clear triggers>.
license: Apache-2.0
compatibility: >-
  Portable across SKILL.md-compatible agents (Claude Code, Claude.ai, Gemini
  Apps, Gemini CLI, Codex). Pure-Markdown instructions and references; no
  network access or runtime scripts required.
metadata:
  author: skilvex-studio
  version: "0.1.0"
  category: engineering
  phase: "2"
---
```

### Frontmatter Rules
- **`description` (<= 1024 chars):** Both CLI and web platforms load only `name` and `description` at session startup. Make triggers concrete so the agent activates the skill reliably without over-triggering on unrelated queries.
- **`compatibility` (<= 500 chars):** Declare any script runtime, OS, or network assumptions honestly.
- **`allowed-tools`:** Avoid putting client-specific tool names (e.g., `Read`, `Grep`, `run_command`) in universal skills because Claude Code, Gemini CLI, and Codex name tools differently. If a skill truly requires restricting tools on a specific client, format `allowed-tools` as a space-delimited string per `agentskills.io` and document the platform scope in `compatibility`.

---

## 3. Mandatory 10-Pillar Content Architecture

SKILVEX Studio skills are engineering playbooks, not shallow prompt snippets. Every `SKILL.md` (supported by `references/`) must cover:

1. **Role & Scope:** Precise technical mandate and boundaries without claiming personal human experience.
2. **Task-Specific Workflows:** Numbered phases with clear inputs, outputs, and decision gates.
3. **Industry Practices & Standards:** Verified specifications (e.g., WCAG, RFCs, OWASP, SMPTE, OpenTelemetry) rather than vague advice.
4. **Technology References:** Concrete tools/frameworks and where their behavior differs across stacks.
5. **Practical Examples:** Input scenario -> key architectural choice -> structured output artifact.
6. **Decision-Making Guidelines:** Tradeoff tables (when to choose Option A vs Option B, when to clarify vs proceed).
7. **Common Mistakes & Anti-Patterns:** Specific pitfalls and why they break in production.
8. **Quality Assurance Checklist:** Objective verification criteria before claiming completion.
9. **Error Handling & Recovery:** Concrete fallback steps when requirements conflict, builds fail, or tools are unavailable.
10. **Honest Capability & Tool Limitations:** Explicit separation between directly verified facts and environment-dependent items needing user validation.

---

## 4. Progressive Disclosure Discipline

- Keep `SKILL.md` under **500 lines** (target 220–400 lines) and concise.
- Offload long reference tables, templates, and checklists into `references/` and `assets/`.
- Link every supporting file cleanly from `SKILL.md` using relative Markdown links (`[Design Tokens](references/design-system-architecture.md)`).
- Never use `../` path traversal outside the skill folder—each `skills/<name>/` directory must remain 100% self-contained when zipped and uploaded independently!
- Never duplicate full paragraphs between `SKILL.md` and `references/` (summarize the rule in `SKILL.md`, detail the matrix in `references/`).

---

## 5. Adding Evaluations (`evals/<skill-name>.evals.json`)

Every skill requires at least **4 realistic evaluation cases** in `evals/<skill-name>.evals.json`:
1. Core standard workflow scenario
2. Complex multi-constraint or integration scenario
3. Failure-recovery / ambiguous-input scenario
4. Honest boundary / unavailable-tool refusal scenario

See [`evals/README.md`](../evals/README.md) for the exact JSON schema and rubric format.

---

## 6. Local Validation & Unified Bundle Checklist

```bash
npm run build:unified
npm run validate
npm test
npm run package
```

Running `npm run build:unified` updates `bundles/skilvex-studio/` automatically so the single-install smart router stays synchronized with every new modular skill.
