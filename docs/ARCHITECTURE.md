# SKILVEX Studio — System Architecture

> **Status:** Unified 9-Skill Ecosystem Architecture (v0.4.0)
> **Standard:** [Agent Skills Open Standard](https://agentskills.io) (`SKILL.md`)

## 1. Executive Summary

**SKILVEX Studio** is a modular, cross-platform, open-source ecosystem of specialized Agent Skills built on the Agent Skills open standard (`SKILL.md`). Instead of bundling monolithic system prompts or vendor-locked plugins, SKILVEX Studio packages verifiable engineering, creative, and orchestration workflows into self-contained, auditable skill directories that run portably across:

- **Claude Code** (`.claude/skills/`, `~/.claude/skills/`)
- **Claude.ai** (ZIP skill uploads under Settings / Capabilities / Skills)
- **Gemini Apps** (`SKILL.md` / folder import in Gemini Skills)
- **Gemini CLI** (`.gemini/skills/`, `~/.gemini/skills/`, `.agents/skills/`, `~/.agents/skills/`)
- **OpenAI Codex** (`.agents/skills/`, `~/.agents/skills/`)
- **Other `SKILL.md`-compatible agents** supporting progressive disclosure

Every skill is designed around **truthful capability boundaries**: workflows never assume unavailable external APIs, local compilers, DAWs/NLEs, or unverified runtime permissions exist.

---

## 2. Core Design Principles

1. **Progressive Disclosure First (Three-Tier Context Budget)**
   - **Tier 1 — Discovery (~30–60 tokens/skill):** Only `name` and `description` from YAML frontmatter load at session boot.
   - **Tier 2 — Activation (<500 lines / <5,000 tokens):** The `SKILL.md` body loads only when triggered and holds role boundaries, core workflow, decision rules, anti-patterns, error recovery, and QA gates.
   - **Tier 3 — On-Demand References & Assets:** Deep domain guides (`references/`), deterministic helpers (`scripts/`), and deliverable skeletons (`assets/`) load only when the workflow calls for them.

2. **Portability by Construction**
   - Specialist guidance skills avoid vendor-exclusive frontmatter semantics (such as Claude-only `context: fork` or harness-specific tool names in `allowed-tools`) in their canonical definitions.
   - Reference instructions never hardcode OS-specific paths, assumed internet egress, or undocumented MCP tools.
   - Every skill keeps total file count well under the conservative 200-file ZIP ceiling used by hosted web skill uploaders.

3. **Zero-Trust Security Hygiene**
   - No telemetry, remote analytics, phone-home beacons, or undisclosed outbound calls.
   - No hardcoded credentials, sample tokens resembling live secrets, or obfuscated shell commands.
   - Static validation gates check every PR for unsafe patterns, missing references, broken anchors, secret leaks, and instruction conflicts.

4. **Honest Capability Representation**
   - Skills document industry standards (e.g., WCAG 2.2, OWASP Top 10, RFC 9457, Core Web Vitals, expand-and-contract migrations) as structured procedures and verification gates rather than claiming personal human experience.
   - Outputs explicitly separate **Directly Verified** results (observed in files or command output) from **Environment-Dependent / Manual Verification Required** items.

---

## 3. Repository Topology

```text
SKILVEX-Studio/
├── .github/                  # Issue forms, PR checklist, CI validation workflow
├── bundles/
│   └── skilvex-studio/       # Compiled single-install smart router (generated from skills/)
├── docs/
│   ├── ARCHITECTURE.md       # System design, standards, security, orchestration model
│   ├── IMPLEMENTATION_PLAN.md# Phased delivery roadmap & exit criteria
│   ├── PLATFORMS.md          # Cross-platform capability & constraint matrix
│   ├── RELEASING.md          # Versioning, skill ZIP builds, release governance
│   ├── SKILL_AUTHORING_GUIDE.md
│   └── install/              # Per-platform installation & limitation guides
├── evals/                    # Realistic task scenarios, rubrics & boundary tests
├── scripts/                  # Zero-dependency validator, security scanner, unified compiler & ZIP packager
│   └── lib/
├── skills/                   # Single source of truth for all 13 modular specialists
│   ├── README.md
│   ├── master-orchestrator/
│   ├── premium-frontend-designer/
│   ├── interactive-3d-frontend/
│   ├── fullstack-engineer/
│   ├── code-reviewer/
│   ├── devops-cloud-architect/
│   ├── security-auditor/
│   ├── digital-marketing-strategist/
│   ├── islamic-cartoon-producer/
│   ├── professional-video-director/
│   ├── motion-graphics-expert/
│   ├── advanced-prompt-engineer/
│   └── ai-automation-engineer/
└── tests/                    # Automated validation, script, unified-bundle, ZIP & scenario tests
```

---

## 4. Skill Package Contract (`SKILL.md` Standard)

Each skill lives at `skills/<skill-name>/` and must obey the Agent Skills specification:

```text
skills/<skill-name>/
├── SKILL.md                  # Required: Valid YAML frontmatter + procedural Markdown body (<500 lines)
├── references/               # Optional: Domain matrices, standards, edge-case playbooks
├── assets/                   # Optional: Output templates, ADRs, checklists
└── scripts/                  # Optional: Auditable, cross-platform deterministic helpers (only when needed)
```

### Frontmatter Contract

| Field | Required | Rule in SKILVEX Studio |
| :--- | :--- | :--- |
| `name` | Yes | Lowercase alphanumeric + single hyphens (`^[a-z0-9]+(-[a-z0-9]+)*$`), max 64 chars, must equal directory name. |
| `description` | Yes | Non-empty, max 1024 chars; states both capability scope and explicit activation triggers. |
| `license` | Recommended | `Apache-2.0` (matches repository license). |
| `compatibility` | Recommended | Max 500 chars; accurately states target runtimes and whether shell/network/packages are required or not. |
| `metadata` | Recommended | Flat string-to-string key-value map (`author`, `version`, `category`, `phase`). |
| `allowed-tools` | Optional | Omitted in universal pure-Markdown skills for cross-harness safety; if set, must be a space-delimited string per `agentskills.io` and scoped in `compatibility`. |

---

## 5. Modular 13-Skill Ecosystem & Single-Install Smart Router

SKILVEX Studio decomposes complex digital product, 3D web, verification, infrastructure, security, growth, media, bilingual Islamic animation, and AI workflows into **one central orchestrator** and **twelve domain specialists**, and compiles them via `scripts/build-unified-skill.mjs` into **one unified package** (`bundles/skilvex-studio/` + `dist/skilvex-studio.zip`) so users can install a single skill and get automatic specialist routing:

```mermaid
flowchart TD
    User["User Request"] --> Router["skilvex-studio (Single-Install Router)"]
    Router -->|"Multi-Domain"| MO["master-orchestrator"]
    Router -->|"UI / UX / WCAG"| PFD["premium-frontend-designer"]
    Router -->|"3D WebGPU & Scroll UI"| I3D["interactive-3d-frontend"]
    Router -->|"APIs / DB / Auth / Tests"| FSE["fullstack-engineer"]
    Router -->|"PR Review & Debugging"| CR["code-reviewer"]
    Router -->|"Docker / K8s / CI / IaC"| DCA["devops-cloud-architect"]
    Router -->|"STRIDE / OWASP / AuthZ"| SEC["security-auditor"]
    Router -->|"ICP / Funnel / SEO / UTMs"| DMS["digital-marketing-strategist"]
    Router -->|"EN & UR Islamic Cartoons"| ICP["islamic-cartoon-producer"]
    Router -->|"Pro Video Editing & Captions"| PVD["professional-video-director"]
    Router -->|"Motion & Kinetic Systems"| MGE["motion-graphics-expert"]
    Router -->|"Prompt & Eval Systems"| APE["advanced-prompt-engineer"]
    Router -->|"Agentic & Workflow Pipelines"| AAE["ai-automation-engineer"]

    PFD <-->|"Design Tokens & API Contracts"| FSE
    I3D <-->|"Semantic Overlays & Tokens"| PFD
    CR <-->|"Diff Risk & Security Gates"| SEC
    DMS <-->|"Message Match & Tracking"| PFD
    ICP <-->|"Timing, Lip-Sync & RTL Motion"| PVD
    PVD <-->|"Timing & Kinetic Presets"| MGE
    APE <-->|"Structured Prompts & Guardrails"| AAE
    MO -->|"Integration QA & Delivery Report"| Report["Verified Delivery Summary"]
```

### Skill Inventory & Phase Allocation

| Skill | Phase | Role & Core Responsibility |
| :--- | :--- | :--- |
| `master-orchestrator` | **Phase 1 (Active)** | Requirement intake, domain classification, installed-skill discovery, DAG subtask planning, contract synchronization, cross-skill QA, final delivery reporting. |
| `premium-frontend-designer` | **Phase 1 (Active)** | Design system architecture, typography/spacing/color tokens, WCAG 2.2 accessibility, state completeness, responsive layouts, Core Web Vitals performance, contrast checker script. |
| `fullstack-engineer` | **Phase 1 (Active)** | System boundaries, API contract design (RFC 9457 errors, validation), relational schema & safe expand/contract migrations, OWASP security, testing pyramid, SQL migration linter script. |
| `professional-video-director` | **Phase 2 (Active)** | One-command end-to-end video pipeline (`run-video-pipeline.mjs`), multi-take selector, edit planner (voice polish, color looks, sidechain ducking, procedural SFX, `.otio`), 5 kinetic caption presets incl. speaker diarization & karaoke `\kf` + Remotion starter, env-probe + 2-pass `loudnorm` + `review.html` safe-zone verifier. |
| `motion-graphics-expert` | **Phase 2 (Active)** | Keyframe easing physics, kinetic typography specs, 60fps SVG/CSS/WebGL/Remotion/After Effects/Lottie motion blueprints, easing & frame validator script. |
| `advanced-prompt-engineer` | **Phase 2 (Active)** | Layered cache-friendly prompt architecture, strict JSON schemas, tool-use disambiguation, delimiter-based injection defense, rubric evaluation matrices, prompt auditor script. |
| `ai-automation-engineer` | **Phase 2 (Active)** | Deterministic vs agentic topology selection, idempotent state machines, retries/circuit breakers, HITL checkpoints, cost/latency budgeting, retry/budget estimator script. |
| `digital-marketing-strategist` | **Phase 3 (Active)** | ICP positioning, gross-margin CAC/LTV unit economics, landing conversion wireframes, technical SEO, UTM governance, A/B statistical rigor, funnel metrics script. |
| `islamic-cartoon-producer` | **Phase 4 (Active)** | Separate English & Urdu Islamic children's cartoon production, Sharia non-depiction & halal audio rules, Urdu TTS *A'rab*, RTL Nastaliq rendering fixes, bilingual timing script. |
| `code-reviewer` | **Phase 5 (Active)** | Two-stage PR reviews (spec + quality), systematic root-cause & flaky-test debugging, diff risk analyzer script. |
| `devops-cloud-architect` | **Phase 5 (Active)** | Multi-stage Dockerfiles, CI/CD gates, Kubernetes, Terraform IaC, OpenTelemetry, zero-downtime rollbacks, Dockerfile linter script. |
| `security-auditor` | **Phase 5 (Active)** | STRIDE threat modeling, OWASP ASVS, AuthZ/IDOR prevention, CORS/CSP/JWT hardening, supply-chain hygiene, security config auditor script. |
| `interactive-3d-frontend` | **Phase 5 (Active)** | Three.js `WebGPURenderer` + TSL shaders, R3F v9, native CSS `scroll()`/`view()` & `@view-transition`, KTX2/Meshopt/Gaussian Splats, 3D budget & code auditor script. |

### Cross-Skill Contract & Handoff Protocol

When `master-orchestrator` coordinates multiple specialists, it enforces explicit **contract freeze points** before parallel implementation:

1. **Product & UI + Backend (`premium-frontend-designer` <-> `fullstack-engineer`):**
   - Agree on entity fields, pagination format, validation rules, auth session behavior, and RFC 9457 error payload shapes before building forms or API handlers.
   - Map every backend failure mode (`401`, `403`, `404`, `409`, `422`, `429`, `5xx`) to an explicit UI recovery state.
2. **Skill Availability Guardrail:**
   - Before delegating to any specialist, `master-orchestrator` verifies whether that skill directory/entry is actually installed in the active agent environment (or bundled in `skilvex-studio`). If a specialist is absent in a partial install, it states the gap honestly and proceeds with documented baseline engineering/review steps rather than fabricating delegation.

---

## 6. Cross-Platform Runtime Abstraction

Skills must remain functional even when the host environment restricts local files, shell execution, or outbound network access:

| Capability Dimension | Local Coding Agents (Claude Code, Gemini CLI, Codex) | Hosted Web Skill Environments (Claude.ai, Gemini Apps) | SKILVEX Studio Design Rule |
| :--- | :--- | :--- | :--- |
| **Filesystem** | Workspace read/write access (subject to user approval/sandbox). | Isolated container or chat attachment context only; no user repo persistence. | Never hardcode `~/.` paths inside skill workflows; describe inputs/outputs declaratively. |
| **Scripts** | Local runtimes if installed (`node`, `python`, `bash`, etc.). | Container Python/Bash (Claude.ai Code Execution) or none in standard chat. | Core workflow works purely via `SKILL.md` + `references/`; helper scripts are optional and self-contained. |
| **Network** | Host or configurable sandbox network. | Disabled by default in Claude.ai sandbox; platform-managed connectors only. | Skills must never assume internet access or live package installation (`pip`/`npm`) at runtime. |
| **Bundle Constraints** | Directory-based discovery; soft context limits. | Flat-root ZIP upload, ~200 files max on Claude.ai; `SKILL.md` / folder import in Gemini Apps. | Keep each skill modular, <200 files, zero OS metadata artifacts (`__MACOSX`, `.DS_Store`). |

See [PLATFORMS.md](PLATFORMS.md) for the full matrix and per-platform installation guides under [install/](install/).

---

## 7. Validation, Security & Evaluation Architecture

Quality enforcement combines three deterministic layers (built with zero external runtime dependencies on Node.js built-ins so CI and contributors need no third-party toolchain setup):

1. **Static Spec & Graph Validator ([`scripts/validate-repo.mjs`](../scripts/validate-repo.mjs)):**
   - Parses YAML frontmatter strictly (`name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`).
   - Enforces naming conventions, directory-name parity, character limits, and `<500` line progressive-disclosure budgets.
   - Verifies every local `references/`, `assets/`, and `scripts/` path and every relative Markdown link + `#heading` anchor across the entire repository.
   - Detects duplicated prose blocks across a skill's `SKILL.md` and `references/` and catches instruction conflicts (e.g., claiming no scripts while requiring `scripts/` execution, or listing uninstalled skills as active without fallback).
2. **Security Scanner ([`scripts/lib/security-rules.mjs`](../scripts/lib/security-rules.mjs)):**
   - Scans all files for leaked API keys, private key blocks, bearer tokens, pipe-to-shell fetch commands, dynamic `eval`, telemetry endpoints, or credential path harvesting.
3. **Packager & Evaluation Suite (`scripts/package-skills.mjs`, `tests/`, `evals/`):**
   - Builds deterministic per-skill ZIP bundles with `SKILL.md` at archive root for hosted uploaders and verifies ZIP integrity & file-count ceilings.
   - Validates structured evaluation cases (`evals/*.evals.json`) and executes automated positive/negative test suites (`node --test`).
