# Master Orchestrator — Routing Matrix

Use this matrix during **Phase 2 (Task Classification & Skill Discovery)** to map requests to SKILVEX Studio skills accurately and honestly.

---

## 1. Skill Availability Verification Protocol

Before assigning any subtask to a specialist skill, verify availability using the host environment's capabilities:

- **Unified Bundle Mode (`skilvex-studio`):** When installed via the single unified bundle, all 13 specialist playbooks live directly under `references/<specialist>--SKILL.md`.
- **Modular CLI Mode (Claude Code, Gemini CLI, Codex):** Check loaded skill metadata or active skill folders (`.claude/skills/`, `.gemini/skills/`, `.agents/skills/`, or repository `skills/`) to confirm `<skill-name>/SKILL.md` exists.
- **Hosted Web Environments (Claude.ai, Gemini Apps):** Only route to skills explicitly installed/enabled in the current session or bundled inside the active skill upload.
- **Mandatory Honesty Rule:** Even when a skill exists in the SKILVEX Studio repository, **never claim an uninstalled skill executed a task** in a user environment that lacks it.

---

## 2. Domain Routing Table

| Task Category | Primary Specialist | Supporting Specialist | Ecosystem Status |
| :--- | :--- | :--- | :--- |
| Multi-domain feature, unclear scope, cross-stack architecture, project coordination | `master-orchestrator` | Relevant domain skills | **Phase 1 — Active** |
| Design systems, typography/color tokens, marketing landing pages, responsive layouts, UI components, WCAG 2.2 accessibility, Core Web Vitals UI polish | `premium-frontend-designer` | `fullstack-engineer` / `digital-marketing-strategist` | **Phase 1 — Active** |
| Backend APIs, database schemas & migrations, authentication/authorization, business logic, automated testing, CI/CD, observability, full-stack integration | `fullstack-engineer` | `premium-frontend-designer` (UI error/state consumption) | **Phase 1 — Active** |
| Video scripting, shot lists, storyboards, pacing, audio loudness specs, aspect-ratio safe zones, edit assembly blueprints | `professional-video-director` | `motion-graphics-expert` | **Phase 2 — Active** |
| Kinetic typography, easing physics, CSS/SVG/Canvas/Remotion/After Effects/Lottie motion blueprints, 60fps animation budgets | `motion-graphics-expert` | `premium-frontend-designer` / `professional-video-director` | **Phase 2 — Active** |
| System prompt architecture, JSON schemas, tool-use contracts, LLM rubric evals, prompt injection defense, context optimization | `advanced-prompt-engineer` | `ai-automation-engineer` | **Phase 2 — Active** |
| Agentic pipelines, state machines, idempotency, retry/circuit-breaker design, HITL gates, LLM cost/latency budgets | `ai-automation-engineer` | `fullstack-engineer` / `advanced-prompt-engineer` | **Phase 2 — Active** |
| ICP positioning, SaaS unit economics (CAC/LTV), funnel diagnostics, conversion copy wireframes, technical SEO, UTM governance, A/B experiments | `digital-marketing-strategist` | `premium-frontend-designer` / `professional-video-director` | **Phase 3 — Active** |
| Bilingual Islamic kids cartoons (separate EN & UR scripts), non-depiction ethics, halal audio, Urdu TTS diacritics, RTL Nastaliq rendering | `islamic-cartoon-producer` | `professional-video-director` / `motion-graphics-expert` | **Phase 4 — Active** |
| Two-stage PR reviews, spec compliance, root-cause debugging, flaky test isolation, diff risk scoring | `code-reviewer` | `fullstack-engineer` / `security-auditor` | **Phase 5 — Active** |
| Multi-stage Dockerfiles, CI/CD pipelines, Kubernetes, Terraform IaC, OpenTelemetry, zero-downtime rollbacks | `devops-cloud-architect` | `fullstack-engineer` / `security-auditor` | **Phase 5 — Active** |
| STRIDE threat modeling, OWASP ASVS, AuthZ/IDOR prevention, CORS/CSP/JWT hardening, supply-chain security | `security-auditor` | `fullstack-engineer` / `code-reviewer` | **Phase 5 — Active** |
| WebGPU/TSL 3D web scenes, R3F v9, CSS scroll-driven animations (`scroll()`/`view()`), View Transitions, 3D camera splines, KTX2/Meshopt/Gaussian Splats | `interactive-3d-frontend` | `premium-frontend-designer` / `motion-graphics-expert` | **Phase 5 — Active** |

---

## 3. Overlap & Disambiguation Rules

| Ambiguous Request | Correct Split | Why |
| :--- | :--- | :--- |
| *"Build a Next.js dashboard with Postgres auth and charts"* | `fullstack-engineer` owns auth, DB schema, API routes, authorization checks, and tests. `premium-frontend-designer` owns layout hierarchy, token system, chart accessibility, and UI states. | Prevents UI code from inventing insecure auth logic and prevents backend engineers from shipping unpolished placeholder UI. |
| *"Animate a hero section or Remotion social launch sequence"* | `premium-frontend-designer` owns layout hierarchy, tokens, and component accessibility; `motion-graphics-expert` owns easing physics, kinetic typography choreography, 60fps compositing, and Remotion/Lottie motion specs. | Keeps static accessibility structure separate from specialized frame timing and physics design. |
| *"Create a bilingual English & Urdu Islamic children's cartoon series"* | `islamic-cartoon-producer` owns Sharia/non-depiction boundaries, halal soundscape rules, separate idiomatic EN/UR scripts, Arabic TTS diacritics, and Nastaliq RTL rules; `professional-video-director` + `motion-graphics-expert` support camera pacing, Rhubarb lip-sync, and Remotion/After Effects motion execution. | Prevents broken RTL ligatures, rushed `1.2x` Urdu dubs over English lip flaps, or inappropriate depictions. |
| *"Launch a SaaS product with landing page, ads, and launch video"* | `digital-marketing-strategist` owns ICP positioning, CAC/LTV model, UTM taxonomy, and above-the-fold conversion copy; `premium-frontend-designer` builds accessible UI; `professional-video-director` + `motion-graphics-expert` align video hooks & graphics to the same core message. | Enforces strict message match from ad click -> landing hero -> onboarding flow. |
| *"Build a prompt-powered customer support classifier API"* | `advanced-prompt-engineer` owns layered prompt design, JSON schema, injection isolation, and eval rubric; `ai-automation-engineer` owns retries, model tiering, HITL gates, and traces; `fullstack-engineer` owns HTTP API, persistence, and RBAC. | Keeps security/API invariants deterministic while isolating probabilistic model logic cleanly. |

---

## 4. External Tool Honesty Check

Do **not** assume any of the following exist unless verified in active session tools:
- Figma MCP / Canva MCP / Sketch files
- Live cloud databases, staging clusters, Google Analytics/Search Console, or Stripe/Auth0/OpenAI/Gemini API keys
- Local compilers, browsers, or media tools (`ffmpeg`, Premiere Pro, After Effects, DaVinci Resolve, Remotion CLI)
- Outbound internet access inside sandboxed containers (e.g., Claude.ai Code Execution)

When a required tool is absent, produce the deterministic specification, code, schema, or script clearly labeled as **ready for local execution / integration** rather than pretending it already ran.
