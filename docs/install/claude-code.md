# Installing SKILVEX Studio in Claude Code

Claude Code natively discovers Agent Skills stored in project-scoped (`.claude/skills/`) or personal user-scoped (`~/.claude/skills/`) directories.

---

## Installation Options

### Option A: Project-Scoped Installation (Recommended for Teams)

Copy the desired skill directories into your target repository's `.claude/skills/` folder:

**macOS / Linux (Bash):**
```bash
mkdir -p .claude/skills
cp -R path/to/SKILVEX-Studio/skills/master-orchestrator .claude/skills/
cp -R path/to/SKILVEX-Studio/skills/premium-frontend-designer .claude/skills/
cp -R path/to/SKILVEX-Studio/skills/fullstack-engineer .claude/skills/
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force -Path ".claude\skills" | Out-Null
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\master-orchestrator" ".claude\skills\"
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\premium-frontend-designer" ".claude\skills\"
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\fullstack-engineer" ".claude\skills\"
```

### Option B: User-Scoped Installation (Global Across Projects)

Copy the skill folders to `~/.claude/skills/`:

- **macOS / Linux:** `~/.claude/skills/<skill-name>/SKILL.md`
- **Windows:** `$HOME\.claude\skills\<skill-name>\SKILL.md`

---

## Usage in Claude Code

- **Automatic Discovery:** Start a session and describe a task matching a skill's `description` (e.g., *"Design a WCAG-compliant billing dashboard"* or *"Plan the architecture and API contracts for multi-tenant invoices"*).
- **Direct Slash Invocation:** Invoke any installed skill explicitly with `/master-orchestrator`, `/premium-frontend-designer`, or `/fullstack-engineer`.

---

## Platform Capabilities & Limitations

- **Filesystem Access:** Full workspace read/write (subject to Claude Code permission prompts or configured allowlists).
- **Script Execution:** Supports running local scripts/tools (`node`, `npm`, `git`, test suites) when permitted by the user.
- **Network Access:** Uses host/sandbox network configuration; SKILVEX Studio skills themselves make zero network calls.
- **Vendor Extensions Note:** Claude Code supports extra frontmatter fields like `context: fork` and `allowed-tools: [Read, Grep]`. SKILVEX Studio omits these in universal skills so the same `SKILL.md` remains valid on Gemini Apps, Gemini CLI, Claude.ai, and Codex. Advanced users may fork a local copy and add `context: fork` if desired.
