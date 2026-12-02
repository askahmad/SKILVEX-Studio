# SKILVEX Studio

**An open-source, cross-platform Agent Skills ecosystem built on the [Agent Skills open standard](https://agentskills.io) (`SKILL.md`).**

SKILVEX Studio transforms fragile, ad-hoc prompts into modular, versioned, security-scanned, and scenario-tested specialist skills that work across **Claude Code**, **Claude.ai**, **Gemini Apps**, **Gemini CLI**, **OpenAI Codex**, and other `SKILL.md`-compatible agents.

---

## Why SKILVEX Studio?

Teams and solo builders routinely struggle with:
- **Context Bloat:** Stuffing giant system rules into `CLAUDE.md`, `GEMINI.md`, or `AGENTS.md` wastes context tokens on every unrelated prompt.
- **Vendor Lock-In:** Prompt libraries built around one client's proprietary hooks break when switching between CLI agents and web apps.
- **Superficial Advice:** Generic "act as an expert" prompts skip concrete workflows, accessibility budgets, error envelopes, migration safety, and verification gates.
- **Hallucinated Capabilities:** Unsafe prompts pretend external tools, shell environments, or integrations exist when they do not.

SKILVEX Studio solves this with **progressive disclosure** (`SKILL.md` + on-demand `references/` and `assets/`), **zero-dependency automated validation**, **strict security hygiene**, and **honest runtime boundaries**.

---

## Specialist Skills Catalog

SKILVEX Studio follows a phased release model so every skill is thoroughly tested and validated before expansion. See [`skills/README.md`](skills/README.md) and [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md).

### Phase 1 — Available Now (`v0.1.0`)

| Skill | Role | Core Capabilities | Status |
| :--- | :--- | :--- | :--- |
| [`master-orchestrator`](skills/master-orchestrator/SKILL.md) | Central Coordinator | Requirement intake, installed-skill detection, DAG subtask planning, contract synchronization, cross-skill QA, final delivery reporting. | Active |
| [`premium-frontend-designer`](skills/premium-frontend-designer/SKILL.md) | UI/UX & Frontend Systems | Design tokens, visual hierarchy, WCAG 2.2 accessibility, full state matrices, responsive systems, Core Web Vitals hygiene, anti-cliché review. | Active |
| [`fullstack-engineer`](skills/fullstack-engineer/SKILL.md) | Full-Stack Systems | Modular boundaries, RFC 9457 API contracts, schema & expand/contract migrations, OWASP Top 10 defenses, test pyramids, incident recovery. | Active |

### Phase 2 — Planned Roadmap

| Planned Skill | Domain | Planned Focus |
| :--- | :--- | :--- |
| `professional-video-director` | Video Production | Scripting, shot lists, storyboards, retention pacing, audio engineering specs, edit decision lists. |
| `motion-graphics-expert` | Motion Design | Keyframe easing physics, kinetic typography, CSS/SVG/WebGL/Remotion specs, 60fps budgets. |
| `advanced-prompt-engineer` | Prompt Systems | Structured prompt architecture, tool schemas, evaluation matrices, context compression, injection defense. |
| `ai-automation-engineer` | AI Workflows | Idempotent LLM pipelines, retries/circuit breakers, human-in-the-loop gates, cost/latency governance. |

---

## Supported Platforms

Every SKILVEX Studio skill uses portable Markdown instructions and zero external runtime dependencies.

| Platform | Install Target | Invocation | Key Environment Difference | Guide |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/` or `~/.claude/skills/` | Auto or `/skill-name` | Full workspace R/W & local shell | [Install Guide](docs/install/claude-code.md) |
| **Claude.ai** | Settings -> Skills (ZIP) | Auto in chat | Isolated container; outbound network off by default; ~200 file ZIP cap | [Install Guide](docs/install/claude-ai.md) |
| **Gemini Apps** | Customize -> Skills | Auto or `@` / `/` | Cloud chat & attached/Workspace files; no local host shell | [Install Guide](docs/install/gemini-apps.md) |
| **Gemini CLI** | `.gemini/skills/` or `.agents/skills/` | Auto on match | Workspace R/W & local shell subject to approval/sandbox | [Install Guide](docs/install/gemini-cli.md) |
| **OpenAI Codex** | `.agents/skills/` or `$HOME/.agents/skills/` | Auto or `$skill-name` | Repo sandbox; network off by default in workspace-write mode | [Install Guide](docs/install/codex.md) |

Read [`docs/PLATFORMS.md`](docs/PLATFORMS.md) for the complete compatibility and limitation matrix.

---

## Quick Installation

### 1. Local CLI Agents (Claude Code, Gemini CLI, Codex)

Clone the repository and copy the Phase 1 skill directories into your workspace or user skills path:

**macOS / Linux (example using `.agents/skills/` shared by Gemini CLI & Codex):**
```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
mkdir -p .agents/skills
cp -R SKILVEX-Studio/skills/master-orchestrator .agents/skills/
cp -R SKILVEX-Studio/skills/premium-frontend-designer .agents/skills/
cp -R SKILVEX-Studio/skills/fullstack-engineer .agents/skills/
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force -Path ".agents\skills" | Out-Null
Copy-Item -Recurse -Force ".\SKILVEX-Studio\skills\master-orchestrator" ".agents\skills\"
Copy-Item -Recurse -Force ".\SKILVEX-Studio\skills\premium-frontend-designer" ".agents\skills\"
Copy-Item -Recurse -Force ".\SKILVEX-Studio\skills\fullstack-engineer" ".agents\skills\"
```

For Claude Code use `.claude/skills/` instead of `.agents/skills/`. For Gemini CLI user-wide install, copy into `~/.gemini/skills/`.

### 2. Web Uploaders (Claude.ai & Gemini Apps)

Build clean, flat-root `.zip` bundles (with `SKILL.md` directly at the archive root) using Node.js `>= 20`:

```bash
npm run package
```

Upload individual archives from `dist/<skill-name>.zip` in Claude.ai (**Settings -> Capabilities -> Skills**), or upload individual skill folders via **Customize -> Skills** in Gemini Apps.

---

## Validation, Security & Testing

SKILVEX Studio ships with a zero-dependency Node.js validation, security-scanning, packaging, and evaluation suite:

```bash
# Validate SKILL.md metadata, naming, relative links, duplication, conflicts & security rules
npm run validate

# Run automated unit tests, negative validation fixtures, ZIP checks & eval scenarios
npm test

# Run all checks together
npm run check
```

See [`evals/README.md`](evals/README.md) and [`SECURITY.md`](SECURITY.md) for details.

---

## Creating New Skills & Contributing

We welcome contributors worldwide.

1. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
2. Propose new skills using the [New Skill Proposal template](.github/ISSUE_TEMPLATE/new_skill_proposal.yml).
3. Follow [`docs/SKILL_AUTHORING_GUIDE.md`](docs/SKILL_AUTHORING_GUIDE.md) (all 10 expertise pillars, `< 500` line `SKILL.md`, self-contained `references/` and `assets/`, and `evals/<skill>.evals.json`).
4. Ensure `npm run check` and `npm run package` pass cleanly before opening a Pull Request.

---

## Known Limitations

- **Cross-Platform Feature Parity:** Hosted web environments (Claude.ai, Gemini Apps) do not have direct access to your local machine's repository or dev servers, and Claude.ai containers disable outbound network access by default.
- **No Built-In External Tool Integrations:** SKILVEX Studio skills guide engineering and design workflows using available agent tools; they do not bundle API keys, Figma connectors, database credentials, or video-editing software plugins.
- **Phase 2 Specialists Not Yet Shipped:** Only the 3 Phase 1 skills (`master-orchestrator`, `premium-frontend-designer`, `fullstack-engineer`) are currently implemented; the remaining 4 specialists are on the Phase 2 roadmap. `master-orchestrator` verifies installed skills before delegating and falls back transparently when a specialist is absent.
- **Model Judgment Still Requires Verification:** Skills enforce rigorous review checklists and test practices, yet users remain responsible for final security review, browser verification, and production deployment checks.

---

## Architecture & Governance Documents

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System design, 3-tier disclosure, and security architecture
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — Phase 1 & Phase 2 delivery roadmap
- [`docs/PLATFORMS.md`](docs/PLATFORMS.md) — Cross-platform behavior and constraint matrix
- [`docs/SKILL_AUTHORING_GUIDE.md`](docs/SKILL_AUTHORING_GUIDE.md) — Authoring rules and quality bar
- [`docs/RELEASING.md`](docs/RELEASING.md) — Release governance and bundle verification
- [`LICENSE`](LICENSE) — Apache License 2.0
