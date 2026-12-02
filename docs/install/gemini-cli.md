# Installing SKILVEX Studio in Gemini CLI

Gemini CLI discovers skills adhering to the Agent Skills open standard from both workspace-scoped and user-scoped directories, loading YAML frontmatter at startup and activating full instructions on demand.

---

## Discovery Precedence

Gemini CLI searches skill directories in precedence order:
1. **Workspace scope:** `.gemini/skills/<skill-name>/` or `.agents/skills/<skill-name>/`
2. **User scope:** `~/.gemini/skills/<skill-name>/` (or `~/.agents/skills/<skill-name>/`)
3. **Built-in / Extension scope**

---

## Installation Steps

### Option A: Workspace Installation

**macOS / Linux (Bash):**
```bash
mkdir -p .gemini/skills
cp -R path/to/SKILVEX-Studio/skills/master-orchestrator .gemini/skills/
cp -R path/to/SKILVEX-Studio/skills/premium-frontend-designer .gemini/skills/
cp -R path/to/SKILVEX-Studio/skills/fullstack-engineer .gemini/skills/
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force -Path ".gemini\skills" | Out-Null
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\master-orchestrator" ".gemini\skills\"
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\premium-frontend-designer" ".gemini\skills\"
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\fullstack-engineer" ".gemini\skills\"
```

*(Using `.agents/skills/` instead of `.gemini/skills/` also enables sharing the exact same installed folder with OpenAI Codex in the same repository.)*

### Option B: Global User Installation

Copy the skill folders to:
- **macOS / Linux:** `~/.gemini/skills/<skill-name>/`
- **Windows:** `$HOME\.gemini\skills\<skill-name>\`

---

## Platform Capabilities & Limitations

- **Filesystem Access:** Full local repository read/write subject to Gemini CLI approval prompts and workspace boundaries.
- **Script Execution:** Supports running local commands (`node`, `npm`, `git`, test suites) via tool calls with user approval / sandbox policies.
- **Network Access:** Follows host or sandbox network configuration; SKILVEX Studio skills make zero network calls themselves.
- **Progressive Disclosure:** Gemini CLI injects only `name` and `description` at session startup and loads `SKILL.md` + `references/` on activation. Keep `SKILL.md` concise (<500 lines) — all SKILVEX Studio skills enforce this via CI.
