# SKILVEX Studio

**An open-source, cross-platform Agent Skills ecosystem built on the [Agent Skills open standard](https://agentskills.io) (`SKILL.md`).**

SKILVEX Studio transforms fragile, ad-hoc prompts into modular, versioned, security-scanned, and scenario-tested specialist skills that work across **Claude Code**, **Claude.ai**, **Gemini Apps**, **Gemini CLI**, **OpenAI Codex**, and other `SKILL.md`-compatible agents.

---

## Install Only One Skill — Automatic Specialist Routing

Do you want every domain capability without uploading 13 separate archives or copying 13 directories?

Use the **compiled single-install smart router (`skilvex-studio`)**:
- **Pre-built folder:** [`bundles/skilvex-studio/`](bundles/skilvex-studio/SKILL.md) (ready to copy into `.agents/skills/`, `.claude/skills/`, `.gemini/skills/`, or upload to Gemini Apps)
- **Single flat-root ZIP (for Claude.ai):** Run `npm run package` -> upload `dist/skilvex-studio.zip` once (85 files, well under Claude.ai's 200-file cap)

How it works:
1. At startup, the agent loads **only one** tiny skill metadata block (`name: skilvex-studio`).
2. When you send a task, the smart router classifies your need and loads **only** the matching specialist playbook from `references/` (keeping context lean!).
3. For multi-domain launches (e.g., API + UI + 3D + DevOps + Security + GTM + Video), it loads `master-orchestrator` first to coordinate contracts across specialists wave by wave.

*(Prefer installing individual standalone specialists? All 13 modular directories under `skills/` also remain independently installable and zippable.)*

---

## Why SKILVEX Studio?

- **Zero Context Bloat:** Progressive disclosure loads metadata first, concise `SKILL.md` playbooks on activation, and deep references on demand.
- **Cross-Platform by Design:** Works across CLI agents and hosted web apps without proprietary frontmatter lock-in or assumed internet egress.
- **Senior Depth + Optional Deterministic Helpers:** Each domain skill blends deep workflows, standards (`WCAG 2.2`, `OWASP`, `RFC 9457`, `-14 LUFS`, `Core Web Vitals`), anti-patterns, and optional offline `Node.js` verification tools under `scripts/`.
- **Strict Honesty & Security:** Zero telemetry, zero leaked keys, zero fabricated external integrations.

---

## Specialist Skills Catalog (`v0.4.0`)

All **13 core specialist skills** are active, scenario-tested, and compiled into [`bundles/skilvex-studio/`](bundles/skilvex-studio/SKILL.md). See [`skills/README.md`](skills/README.md).

| Skill | Role | Core Capabilities | Bundle Entry |
| :--- | :--- | :--- | :--- |
| `master-orchestrator` | Central Coordinator | Requirement intake, skill discovery verification, DAG decomposition, contract freezes, cross-skill QA, delivery reporting. | [SKILL.md](skills/master-orchestrator/SKILL.md) |
| `premium-frontend-designer` | UI/UX & Frontend Systems | Design tokens, WCAG 2.2 AA accessibility, full component state matrices, Core Web Vitals, offline contrast checker (`scripts/check-contrast.mjs`). | [SKILL.md](skills/premium-frontend-designer/SKILL.md) |
| `fullstack-engineer` | Full-Stack Systems | Layered boundaries, RFC 9457 APIs, expand/contract DB migrations, OWASP defenses, SQL migration linter (`scripts/lint-migration.mjs`). | [SKILL.md](skills/fullstack-engineer/SKILL.md) |
| `digital-marketing-strategist` | Growth & Go-To-Market | ICP positioning, gross-margin CAC/LTV math, funnel diagnostics, technical SEO, UTM hygiene, offline calculator (`scripts/funnel-metrics.mjs`). | [SKILL.md](skills/digital-marketing-strategist/SKILL.md) |
| `professional-video-director` | Pro Video Editor & Director | One-command pipeline runner (`run-video-pipeline.mjs`), multi-take best-line selector (`select-best-takes.mjs`), edit planner + voice polish + color looks + ducking + procedural SFX + `.otio` (`plan-video-edit.mjs`), 5 kinetic caption presets + diarization + karaoke `\kf` + Remotion starter (`generate-kinetic-captions.mjs`), env-probe + 2-pass `loudnorm` + `review.html` safe-zone verifier (`verify-and-review.mjs`). | [SKILL.md](skills/professional-video-director/SKILL.md) |
| `motion-graphics-expert` | Motion Design | Easing/spring physics, kinetic typography, 60fps CSS/WAAPI specs, deterministic Remotion, easing/frame checker (`scripts/check-easing.mjs`). | [SKILL.md](skills/motion-graphics-expert/SKILL.md) |
| `advanced-prompt-engineer` | Prompt Systems | Cache-friendly prompt layering, strict JSON schemas, tool disambiguation, injection isolation, prompt auditor (`scripts/audit-prompt.mjs`). | [SKILL.md](skills/advanced-prompt-engineer/SKILL.md) |
| `ai-automation-engineer` | AI Workflows | Deterministic vs agentic topologies, idempotent state machines, HITL gates, retry/cost estimator (`scripts/estimate-pipeline-budget.mjs`). | [SKILL.md](skills/ai-automation-engineer/SKILL.md) |
| `islamic-cartoon-producer` | Bilingual Islamic Animation | Separate EN & UR scripts, Sharia non-depiction & halal audio rules, Urdu TTS diacritics, RTL Nastaliq fixes, timing script (`scripts/check-bilingual-timing.mjs`). | [SKILL.md](skills/islamic-cartoon-producer/SKILL.md) |
| `code-reviewer` | PR Review & Debugging | Two-stage spec + quality reviews, systematic root-cause debugging, diff risk analyzer (`scripts/review-diff-risk.mjs`). | [SKILL.md](skills/code-reviewer/SKILL.md) |
| `devops-cloud-architect` | DevOps & Cloud Infra | Multi-stage Dockerfiles, CI/CD gates, Kubernetes, Terraform IaC, rollbacks, Dockerfile linter (`scripts/lint-dockerfile.mjs`). | [SKILL.md](skills/devops-cloud-architect/SKILL.md) |
| `security-auditor` | AppSec & Threat Modeling | STRIDE threat models, OWASP ASVS, AuthZ/IDOR, CORS/CSP/JWT hardening, config auditor (`scripts/audit-security-config.mjs`). | [SKILL.md](skills/security-auditor/SKILL.md) |
| `interactive-3d-frontend` | 3D Web & Scroll UI (2027) | Three.js `WebGPURenderer` + TSL shaders, R3F v9, native CSS `scroll()`/`view()` & `@view-transition`, KTX2/Meshopt/Splats, 3D budget auditor (`scripts/audit-3d-budget.mjs`). | [SKILL.md](skills/interactive-3d-frontend/SKILL.md) |

---

## Supported Platforms

Every SKILVEX Studio skill runs pure-Markdown workflows cleanly with zero network requirements; optional `scripts/*.mjs` helpers execute offline on `Node.js >= 20` when local shell access is available.

| Platform | Install Target | Invocation | Key Environment Difference | Guide |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/` or `~/.claude/skills/` | Auto or `/skilvex-studio` | Full workspace R/W & local shell (`Node.js` helpers work) | [Install Guide](docs/install/claude-code.md) |
| **Claude.ai** | Settings -> Skills (ZIP) | Auto in chat | Isolated container; outbound network off by default; ~200 file ZIP cap | [Install Guide](docs/install/claude-ai.md) |
| **Gemini Apps** | Customize -> Skills | Auto or `@` / `/` | Cloud chat & attached files; no local host shell (pure-Markdown mode) | [Install Guide](docs/install/gemini-apps.md) |
| **Gemini CLI** | `.gemini/skills/` or `.agents/skills/` | Auto on match | Workspace R/W & local shell subject to approval/sandbox | [Install Guide](docs/install/gemini-cli.md) |
| **OpenAI Codex** | `.agents/skills/` or `$HOME/.agents/skills/` | Auto or `$skilvex-studio` | Repo sandbox; network off by default in workspace-write mode | [Install Guide](docs/install/codex.md) |

Read [`docs/PLATFORMS.md`](docs/PLATFORMS.md) for the complete compatibility and limitation matrix.

---

## Quick Installation

### Option 1: Install the Unified All-in-One Skill (Recommended)

**Zero-dependency CLI Installer (`.agents/skills/`, `.claude/skills/`, or `.gemini/skills/`):**
```bash
# Install unified router bundle for Gemini CLI / Codex (.agents/skills/)
npx skilvex-studio install --target agents

# Or target Claude Code (.claude/skills/) or Gemini CLI (.gemini/skills/)
npx skilvex-studio install --target claude
npx skilvex-studio install --target gemini

# Check for duplicate standalone + unified trigger conflicts
npx skilvex-studio doctor

# Or install via the open Skills CLI registry
npx skills add askahmad/SKILVEX-Studio
```

**Manual Clone (Bash / PowerShell):**
```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
mkdir -p .agents/skills
cp -R SKILVEX-Studio/bundles/skilvex-studio .agents/skills/
```

```powershell
New-Item -ItemType Directory -Force -Path ".agents\skills" | Out-Null
Copy-Item -Recurse -Force ".\SKILVEX-Studio\bundles\skilvex-studio" ".agents\skills\"
```

**Claude.ai / Web ZIP Upload:**
```bash
npm run package
```
Upload **`dist/skilvex-studio.zip`** in Claude.ai (**Settings -> Capabilities -> Skills**), or upload the `bundles/skilvex-studio/` folder in Gemini Apps (**Customize -> Skills**).

> **Important:** Install **either** `bundles/skilvex-studio` **or** individual specialist folders from `skills/`—not both in the same directory—so triggers stay clean.

### Option 2: Install Individual Specialists Only

Copy any single directory from `skills/<skill-name>/` (or upload `dist/<skill-name>.zip`) if you only want one dedicated specialist.

---

## Validation, Security & Testing

```bash
# Rebuild the unified single-install bundle from skills/
npm run build:unified

# Validate frontmatter, naming, links, anchors, duplication, conflicts & security
npm run validate

# Run unit tests, negative validation fixtures, helper script tests, ZIP & eval alignment checks
npm test

# Run validation + full test suite together
npm run check

# Run optional live LLM router + rubric behavioral evals (requires GEMINI_API_KEY or OPENAI_API_KEY)
npm run eval:live -- --dry-run

# Build individual + unified flat-root ZIP bundles under dist/
npm run package
```

See [`evals/README.md`](evals/README.md) and [`SECURITY.md`](SECURITY.md) for details.

---

## Creating New Skills & Contributing

1. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
2. Propose new skills using the [New Skill Proposal template](.github/ISSUE_TEMPLATE/new_skill_proposal.yml).
3. Scaffold a compliant starter skill + eval suite with `node bin/skilvex-studio.mjs create <skill-name>`, then follow [`docs/SKILL_AUTHORING_GUIDE.md`](docs/SKILL_AUTHORING_GUIDE.md) (10 expertise pillars, `< 500` line `SKILL.md`, self-contained `references/` / `assets/` / optional offline `scripts/`, and `evals/<skill>.evals.json`).
4. Register the skill in [`skills/master-orchestrator/references/routing-matrix.md`](skills/master-orchestrator/references/routing-matrix.md) and run `npm run build:unified && npm run check && npm run package` before opening a Pull Request.

---

## Known Limitations

- **Cross-Platform Feature Parity:** Hosted web environments (Claude.ai, Gemini Apps) cannot access your local repository directly, and standard chat sessions without shell access cannot execute optional `scripts/*.mjs` helpers (workflows fall back to pure-Markdown reasoning cleanly).
- **No Built-In External Tool Integrations:** SKILVEX Studio skills do not bundle API keys, Figma connectors, After Effects/Premiere bridges, Google Analytics connectors, database credentials, or live LLM provider runtimes.
- **Structural vs Live Behavioral Evals:** Automated `npm test` checks verify specification rules, helper script correctness, unified bundle sync, and evaluation rubric alignment; live LLM response grading against hosted models requires user-supplied API harnesses.

---

## Architecture & Governance Documents

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System design, 3-tier disclosure, unified router & security architecture
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — Phased delivery roadmap
- [`docs/PLATFORMS.md`](docs/PLATFORMS.md) — Cross-platform behavior and constraint matrix
- [`docs/SKILL_AUTHORING_GUIDE.md`](docs/SKILL_AUTHORING_GUIDE.md) — Authoring rules and quality bar
- [`docs/RELEASING.md`](docs/RELEASING.md) — Release governance and bundle verification
- [`LICENSE`](LICENSE) — Apache License 2.0
