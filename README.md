# SKILVEX Studio

**13 specialist AI skills in one install (`SKILL.md`).** Built on the [Agent Skills open standard](https://agentskills.io) for **Antigravity**, **Claude Code**, **Claude.ai**, **Gemini CLI**, **Gemini Apps**, and **OpenAI Codex** — zero network calls, zero telemetry, zero API keys.

> **Golden Rule:** Install **either** the all-in-one [`bundles/skilvex-studio/`](bundles/skilvex-studio/SKILL.md) router **or** individual folders from [`skills/`](skills/README.md) — **never both** in the same skills folder.

---

## Quick Install (Pick Your Platform)

### 1. CLI & IDE Agents (Antigravity, Claude Code, Gemini CLI, Codex)

```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
cd SKILVEX-Studio

# Install into your current project (pick ONE):
node bin/skilvex-studio.mjs install --target antigravity --cwd /path/to/your-project
node bin/skilvex-studio.mjs install --target claude      --cwd /path/to/your-project
node bin/skilvex-studio.mjs install --target gemini      --cwd /path/to/your-project
node bin/skilvex-studio.mjs install --target codex       --cwd /path/to/your-project

# Or install globally for all projects:
node bin/skilvex-studio.mjs install --target antigravity --scope global   # ~/.gemini/config/skills/
node bin/skilvex-studio.mjs install --target claude      --scope global   # ~/.claude/skills/
node bin/skilvex-studio.mjs install --target gemini      --scope global   # ~/.gemini/skills/
node bin/skilvex-studio.mjs install --target codex       --scope global   # ~/.agents/skills/

# Verify no duplicate trigger conflicts:
node bin/skilvex-studio.mjs doctor --scope global
```

### 2. Claude.ai (Web / Desktop)
1. Clone this repo and run `npm run package` (or download `skilvex-studio.zip` from GitHub Releases).
2. Open **Settings -> Capabilities -> Skills -> Upload skill** and upload **`dist/skilvex-studio.zip`** (`85` files, `~189 KB`) — **do not unzip**.

### 3. Gemini Apps (Web / Mobile)
1. Clone/download this repo and locate **`bundles/skilvex-studio/`**.
2. Open **Customize -> Skills**, import the **`bundles/skilvex-studio/`** folder, and save.

### 4. Manual Copy (No Node.js Required)

```bash
# macOS / Linux (replace .agents with .claude or .gemini as needed)
mkdir -p .agents/skills
cp -R SKILVEX-Studio/bundles/skilvex-studio .agents/skills/
```

```powershell
# Windows PowerShell (Antigravity global example)
New-Item -ItemType Directory -Force "$HOME\.gemini\config\skills" | Out-Null
Copy-Item -Recurse -Force ".\SKILVEX-Studio\bundles\skilvex-studio" "$HOME\.gemini\config\skills\"
```

---

## How to Use

- **Automatic Routing:** Describe your task normally (or invoke `/skilvex-studio` in Antigravity / Claude Code / Gemini Apps, or `$skilvex-studio` in Codex).
- **Zero Context Bloat:** Only the **1 matched specialist** is loaded from `references/` on demand.
- **Fast-Path Gate:** Trivial 1-line fixes or quick questions bypass heavy templates automatically.
- **Force a Specialist:** Say *"use `security-auditor`"* or *"use `code-reviewer`"* to override routing explicitly.

---

## 13 Included Specialists (`v0.4.0`)

| Specialist | Best For | Entry |
| :--- | :--- | :--- |
| `master-orchestrator` | Multi-domain builds, DAG planning, contract freezes, final QA | [SKILL.md](skills/master-orchestrator/SKILL.md) |
| `fullstack-engineer` | Backend APIs (RFC 9457), SQL migrations, Auth/OWASP, tests | [SKILL.md](skills/fullstack-engineer/SKILL.md) |
| `premium-frontend-designer` | Design tokens, WCAG 2.2 accessibility, UI states, Core Web Vitals | [SKILL.md](skills/premium-frontend-designer/SKILL.md) |
| `interactive-3d-frontend` | Three.js WebGPU/TSL, R3F v9, CSS scroll-driven & View Transitions | [SKILL.md](skills/interactive-3d-frontend/SKILL.md) |
| `code-reviewer` | Two-stage PR reviews, root-cause debugging, flaky tests, diff risk | [SKILL.md](skills/code-reviewer/SKILL.md) |
| `devops-cloud-architect` | Multi-stage Dockerfiles, CI/CD, Kubernetes, Terraform, rollbacks | [SKILL.md](skills/devops-cloud-architect/SKILL.md) |
| `security-auditor` | STRIDE threat models, OWASP ASVS, IDOR/AuthZ, CORS/CSP/JWT | [SKILL.md](skills/security-auditor/SKILL.md) |
| `professional-video-director` | Auto video edit pipeline, kinetic captions (ASS/Remotion), -14 LUFS | [SKILL.md](skills/professional-video-director/SKILL.md) |
| `motion-graphics-expert` | Spring/easing physics, 60fps CSS/WAAPI, Remotion, kinetic titles | [SKILL.md](skills/motion-graphics-expert/SKILL.md) |
| `digital-marketing-strategist` | ICP positioning, CAC/LTV math, technical SEO, UTMs, A/B tests | [SKILL.md](skills/digital-marketing-strategist/SKILL.md) |
| `islamic-cartoon-producer` | Bilingual EN/UR Islamic cartoons, halal audio, Urdu Nastaliq RTL | [SKILL.md](skills/islamic-cartoon-producer/SKILL.md) |
| `advanced-prompt-engineer` | Layered prompts, strict JSON schemas, injection defense, evals | [SKILL.md](skills/advanced-prompt-engineer/SKILL.md) |
| `ai-automation-engineer` | Agentic vs deterministic workflows, retries, HITL gates, budgets | [SKILL.md](skills/ai-automation-engineer/SKILL.md) |

---

## Platform Guides

| Platform | Install Path | Guide |
| :--- | :--- | :--- |
| **Antigravity** | `.agents/skills/` or `~/.gemini/config/skills/` | [Install Guide](docs/install/antigravity.md) |
| **Claude Code** | `.claude/skills/` or `~/.claude/skills/` | [Install Guide](docs/install/claude-code.md) |
| **Claude.ai** | Settings -> Capabilities -> Skills (`dist/skilvex-studio.zip`) | [Install Guide](docs/install/claude-ai.md) |
| **Gemini CLI** | `.gemini/skills/` or `.agents/skills/` | [Install Guide](docs/install/gemini-cli.md) |
| **Gemini Apps** | Customize -> Skills (`bundles/skilvex-studio/`) | [Install Guide](docs/install/gemini-apps.md) |
| **OpenAI Codex** | `.agents/skills/` or `~/.agents/skills/` | [Install Guide](docs/install/codex.md) |

Full compatibility matrix: [`docs/PLATFORMS.md`](docs/PLATFORMS.md).

---

## Troubleshooting

- **Duplicate / wrong skill triggers:** Run `node bin/skilvex-studio.mjs doctor` (or `--scope global`) and remove individual specialist folders if `skilvex-studio` is already installed.
- **Claude.ai rejects ZIP upload:** Upload `dist/skilvex-studio.zip` directly (keeps `SKILL.md` at archive root, 85/200 files, zero `__MACOSX` junk). Do not zip the parent repo folder.
- **Antigravity doesn't see global skill:** Make sure it's inside `~/.gemini/config/skills/skilvex-studio/` (not `~/.gemini/skills/`).
- **Scripts don't run in web chat:** Normal — Claude.ai and Gemini Apps run in pure-Markdown mode; optional `scripts/*.mjs` helpers run locally on `Node.js >= 20`.

---

## Validation, Packaging & Contributing

```bash
npm run build:unified   # Compile bundles/skilvex-studio/ from skills/
npm run check           # Validate frontmatter, links, security + run all tests
npm run package         # Build flat-root ZIPs into dist/
```

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/SKILL_AUTHORING_GUIDE.md`](docs/SKILL_AUTHORING_GUIDE.md) · [`docs/RELEASING.md`](docs/RELEASING.md) · [`CONTRIBUTING.md`](CONTRIBUTING.md) · [`SECURITY.md`](SECURITY.md) · [`LICENSE`](LICENSE)
