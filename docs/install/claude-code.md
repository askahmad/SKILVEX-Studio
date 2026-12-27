# Installing SKILVEX Studio in Claude Code

Claude Code natively discovers Agent Skills stored in project-scoped (`.claude/skills/`) or personal user-scoped (`~/.claude/skills/`) directories.

---

## Installation Options

### Option A: Single-Skill Smart Router Install (Recommended)

Clone the repo and install **`bundles/skilvex-studio`** once so Claude Code loads one smart router that picks the right specialist automatically for any request:

**Automated CLI (macOS / Linux / Windows):**
```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
cd SKILVEX-Studio
node bin/skilvex-studio.mjs install --target claude --cwd /path/to/your-project
# Or install globally (~/.claude/skills/):
node bin/skilvex-studio.mjs install --target claude --scope global
```

**Manual Copy — macOS / Linux (Bash):**
```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
mkdir -p .claude/skills
cp -R ./SKILVEX-Studio/bundles/skilvex-studio .claude/skills/
```

**Manual Copy — Windows (PowerShell):**
```powershell
git clone https://github.com/askahmad/SKILVEX-Studio.git
New-Item -ItemType Directory -Force -Path ".claude\skills" | Out-Null
Copy-Item -Recurse -Force ".\SKILVEX-Studio\bundles\skilvex-studio" ".claude\skills\"
```

### Option B: Modular Specialist Install (Optional)

If you only want individual skills without the unified router:
```bash
mkdir -p .claude/skills
cp -R path/to/SKILVEX-Studio/skills/* .claude/skills/
rm -f .claude/skills/README.md
```

*(Install either Option A or Option B—not both together—to prevent duplicate trigger matching. For user-wide installation, target `~/.claude/skills/`.)*

---

## Usage in Claude Code

- **Automatic Discovery:** Start a session and describe any task (engineering, UI/UX, growth marketing, video, motion, prompts, or AI pipelines); Claude Code activates `skilvex-studio` and loads only the matching specialist playbook from `references/`.
- **Direct Slash Invocation:** Invoke `/skilvex-studio` (Option A) or `/master-orchestrator`, `/fullstack-engineer`, etc. (Option B).

---

## Platform Capabilities & Limitations

- **Filesystem & Script Execution:** Full workspace read/write and local `Node.js >= 20` CLI execution (`scripts/*.mjs` deterministic helpers work cleanly when permitted by user confirmation).
- **Network Access:** Uses host/sandbox network configuration; SKILVEX Studio skills and helpers make zero outbound network calls.
- **Vendor Extensions Note:** Claude Code supports extra frontmatter fields like `context: fork` and tool-pattern `allowed-tools`. SKILVEX Studio omits these in universal skills so definitions stay valid across Gemini Apps, Gemini CLI, Claude.ai, and Codex.
