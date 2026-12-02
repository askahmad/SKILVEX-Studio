# Master Orchestrator — Routing Matrix

Use this matrix during **Phase 2 (Task Classification & Skill Discovery)** to map requests to SKILVEX Studio skills accurately and honestly.

---

## 1. Skill Availability Verification Protocol

Before assigning any subtask to a specialist skill, verify availability using the host environment's capabilities:

- **Local CLI Agents (Claude Code, Gemini CLI, Codex):** Check loaded skill metadata or active skill folders (`.claude/skills/`, `.gemini/skills/`, `.agents/skills/`, or repository `skills/`) to confirm `<skill-name>/SKILL.md` exists.
- **Hosted Web Environments (Claude.ai, Gemini Apps):** Only route to skills explicitly installed/enabled in the current session or provided by the user.
- **Mandatory Honesty Rule:** Never claim a Planned (Phase 2) or absent skill executed a task. If a required specialist is missing, disclose the gap and execute directly using documented engineering/production standards or recommend authoring/installing the skill.

---

## 2. Domain Routing Table

| Task Category | Primary Specialist | Supporting Specialist | Ecosystem Status |
| :--- | :--- | :--- | :--- |
| Multi-domain feature, unclear scope, cross-stack architecture, project coordination | `master-orchestrator` | Relevant domain skills | **Phase 1 — Active** |
| Design systems, typography/color tokens, marketing landing pages, responsive layouts, UI components, WCAG 2.2 accessibility, Core Web Vitals UI polish | `premium-frontend-designer` | `fullstack-engineer` (for data fetching & state integration) | **Phase 1 — Active** |
| Backend APIs, database schemas & migrations, authentication/authorization, business logic, automated testing, CI/CD, observability, full-stack integration | `fullstack-engineer` | `premium-frontend-designer` (for UI error/state consumption) | **Phase 1 — Active** |
| Video scripting, shot lists, storyboards, pacing, audio/dialogue clarity, edit assembly blueprints | `professional-video-director` | `motion-graphics-expert` | **Phase 2 — Planned** *(Fallback required if absent)* |
| Kinetic typography, easing physics, CSS/SVG/Canvas/Remotion/After Effects motion blueprints, 60fps animation budgets | `motion-graphics-expert` | `premium-frontend-designer` | **Phase 2 — Planned** *(Fallback required if absent)* |
| System prompt architecture, tool-use schemas, LLM rubric evals, prompt injection defense, context optimization | `advanced-prompt-engineer` | `ai-automation-engineer` | **Phase 2 — Planned** *(Fallback required if absent)* |
| Agentic pipelines, workflow orchestration, retry/circuit-breaker design, human-in-the-loop gates, LLM cost/latency budgets | `ai-automation-engineer` | `fullstack-engineer` | **Phase 2 — Planned** *(Fallback required if absent)* |

---

## 3. Overlap & Disambiguation Rules

| Ambiguous Request | Correct Split | Why |
| :--- | :--- | :--- |
| *"Build a Next.js dashboard with Postgres auth and charts"* | `fullstack-engineer` owns auth, DB schema, API routes, authorization checks, and tests. `premium-frontend-designer` owns layout hierarchy, token system, chart accessibility, and UI states. | Prevents UI code from inventing insecure auth logic and prevents backend engineers from shipping unpolished placeholder UI. |
| *"Animate a hero section with CSS/React transitions"* | `premium-frontend-designer` (Phase 1) handles UI micro-interactions, reduced-motion tokens, and CSS/GPU-composited transitions. Defer dedicated complex video/keyframe timelines to `motion-graphics-expert` once installed. | Keeps interactive web UI craftsmanship cohesive without stalling on an unshipped Phase 2 skill. |
| *"Fix a slow API endpoint causing UI timeouts"* | `fullstack-engineer` diagnoses query plans, indexing, pagination, and timeout handling; `premium-frontend-designer` adjusts loading/retry/timeout UX only if client feedback needs improvement. | Root cause sits on the server boundary first. |
| *"Write a prompt-powered customer support classifier endpoint"* | `fullstack-engineer` owns endpoint, validation, schema persistence, rate limits, and tests. For prompt rubric/eval design, disclose `advanced-prompt-engineer` is planned and apply structured prompt + schema validation best practices directly. | Ensures production API safety while staying transparent about Phase 2 skill availability. |

---

## 4. External Tool Honesty Check

Do **not** assume any of the following exist unless verified in active session tools:
- Figma MCP / Canva MCP / Sketch files
- Live cloud databases, staging clusters, or Stripe/Auth0 API keys
- Local compilers, browsers, or media tools (`ffmpeg`, After Effects, DaVinci Resolve, Blender)
- Outbound internet access inside sandboxed containers (e.g., Claude.ai Code Execution)

When a required tool is absent, produce the deterministic specification, code, schema, or script clearly labeled as **ready for local execution / integration** rather than pretending it already ran.
