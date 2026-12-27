# Cross-Platform Compatibility Matrix

SKILVEX Studio skills are built on the [Agent Skills open standard](https://agentskills.io) (`SKILL.md`). While the core Markdown workflow model is portable across platforms, **runtimes do not share identical filesystem, script, network, or packaging capabilities**.

This document defines verified operational differences so contributors and users know exactly what works everywhere and where platform boundaries apply.

---

## Master Comparison Matrix

| Capability | Antigravity | Claude Code | Claude.ai (Web / Desktop) | Gemini Apps (Web / Mobile) | Gemini CLI | OpenAI Codex |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Discovery / Install Path** | `.agents/skills/` or `~/.gemini/config/skills/` | `.claude/skills/` or `~/.claude/skills/` | Settings / Capabilities / Skills (ZIP upload) | Customize -> Skills (`SKILL.md` / folder upload) | `.gemini/skills/`, `.agents/skills/`, or `~/.gemini/skills/` | `$CWD/.agents/skills/`, `$REPO_ROOT/.agents/skills/`, `$HOME/.agents/skills/` |
| **Progressive Disclosure** | Loads frontmatter first; body on match or `/skilvex-studio` | Loads frontmatter first; body on match/slash command | Loads uploaded skill metadata; body on activation | Loads skill metadata; triggers automatically or via `@` / `/` | Loads frontmatter at boot; pulls full `SKILL.md` via skill activation | Loads frontmatter at boot; triggers automatically or via `$skill-name` |
| **Local Workspace Filesystem** | Read/write workspace (sandboxed) | Read/write workspace (with approval rules) | **No direct local disk access** (isolated container + chat uploads only) | **No local disk access** (chat uploads & Workspace connectors only) | Read/write workspace (with approval / sandbox) | Read/write workspace (scoped by sandbox mode) |
| **Script Execution** | Local shell & `Node.js >= 20` scripts (sandboxed) | Local shell, Node, Python, Git (user-approved) | Isolated container Python & Bash only (when Code Execution enabled) | **No arbitrary local shell execution** | Local shell & scripts (user-approved / sandboxed) | Local shell & scripts (sandbox & approval controlled) |
| **Outbound Network** | Disabled in default sandbox | Host / configured sandbox network | **Disabled by default** in isolated execution container | Managed platform search/Workspace connectors only; no custom egress | Host / configured sandbox network | Disabled by default in sandboxed execution unless permitted |
| **Reference & Asset Files** | All text/code/config files in skill dir | All text/code/config files in skill dir | Documents, text, Markdown, JSON, CSV, images (~200 file bundle cap) | Markdown, text, supported uploaded docs | All text/code/config files in skill dir | All text/code/config files in skill dir |
| **Vendor Extensions** | Native `/skill` slash command & global `~/.gemini/config/skills/` | Supports `context: fork`, tool-specific `allowed-tools` | Strict `name` rules + flat-root ZIP constraint | Native UI import + `/` or `@` mention triggers | Extension & workspace precedence tiers | `$skill-name` explicit invocation; distinct from `AGENTS.md` |

---

## Key Portability Rules in SKILVEX Studio

1. **Pure-Markdown Core + Optional Offline Helpers:**
   - All **13** SKILVEX Studio specialist skills (`master-orchestrator`, `premium-frontend-designer`, `fullstack-engineer`, `interactive-3d-frontend`, `code-reviewer`, `devops-cloud-architect`, `security-auditor`, `digital-marketing-strategist`, `professional-video-director`, `motion-graphics-expert`, `advanced-prompt-engineer`, `ai-automation-engineer`, `islamic-cartoon-producer`) and the single-install unified router (`bundles/skilvex-studio/`, 85 files) run cleanly as **pure-Markdown workflows** with zero internet requirements.
   - Optional deterministic `scripts/*.mjs` helpers run offline on `Node.js >= 20` in local CLI agents when shell access exists, and gracefully degrade to manual/reasoning verification in web chats.

2. **Avoid Harness-Locked Frontmatter in Universal Skills:**
   - Features like Claude Code's `context: fork` or tool-specific `allowed-tools` identifiers (`Read`, `Grep`, `run_command`) are not portable across all five platforms.
   - Universal SKILVEX Studio skills omit `context` and `allowed-tools` so every platform parses the frontmatter cleanly without dropping or misinterpreting rules.

3. **Respect Hosted Uploader Bundle Constraints:**
   - Claude.ai rejects overly nested ZIP archives (e.g., zipped parent folders containing multiple unrelated directories or macOS `__MACOSX` metadata) and caps bundles at ~200 files.
   - Use `npm run package` to emit clean, flat-root archives (`dist/<skill-name>.zip`) where `SKILL.md` sits directly at the ZIP root.

4. **Never Assume External Tools or Network Egress:**
   - Skills must never instruct the agent to `curl` remote instructions, run `pip install` / `npm install` blindly inside restricted containers, or pretend unavailable local tools (like Figma MCP, Adobe After Effects, or live databases) are connected.

---

## Per-Platform Installation Guides

- [Antigravity Installation Guide](install/antigravity.md)
- [Claude Code Installation Guide](install/claude-code.md)
- [Claude.ai Custom Skills Installation Guide](install/claude-ai.md)
- [Gemini Apps Installation Guide](install/gemini-apps.md)
- [Gemini CLI Installation Guide](install/gemini-cli.md)
- [OpenAI Codex Installation Guide](install/codex.md)
