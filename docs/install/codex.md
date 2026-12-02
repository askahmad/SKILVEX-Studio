# Installing SKILVEX Studio in OpenAI Codex

OpenAI Codex discovers skills following the open `SKILL.md` specification under `.agents/skills/` across cascading scopes.

---

## Discovery Scopes

Codex scans skills from the most specific directory upward:
1. `$CWD/.agents/skills/<skill-name>/` (current working subdirectory)
2. `$REPO_ROOT/.agents/skills/<skill-name>/` (repository-scoped, team-shared)
3. `$HOME/.agents/skills/<skill-name>/` (global personal skills)
4. System / admin paths

> **Codex Note:** Keep standing repo rules (build commands, lint commands, formatting standards) in `AGENTS.md`, and use `.agents/skills/` for modular, task-specific workflows like SKILVEX Studio specialists.

---

## Installation Steps

### Option A: Repository-Scoped Installation

**macOS / Linux (Bash):**
```bash
mkdir -p .agents/skills
cp -R path/to/SKILVEX-Studio/skills/master-orchestrator .agents/skills/
cp -R path/to/SKILVEX-Studio/skills/premium-frontend-designer .agents/skills/
cp -R path/to/SKILVEX-Studio/skills/fullstack-engineer .agents/skills/
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force -Path ".agents\skills" | Out-Null
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\master-orchestrator" ".agents\skills\"
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\premium-frontend-designer" ".agents\skills\"
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\skills\fullstack-engineer" ".agents\skills\"
```

### Option B: Global User Installation

Copy the skill folders into `$HOME/.agents/skills/` (`~/.agents/skills/` on macOS/Linux, `$HOME\.agents\skills\` on Windows).

---

## Usage in Codex

- **Automatic Matching:** Codex reads every skill's YAML frontmatter (`name`, `description`) at startup and activates relevant skills dynamically.
- **Explicit Invocation:** Reference a skill directly using `$` syntax in your prompt, e.g.:
  - `$master-orchestrator`
  - `$premium-frontend-designer`
  - `$fullstack-engineer`

---

## Platform Capabilities & Limitations

- **Filesystem Access:** Operates inside the active repository/workspace governed by Codex's sandbox policy (`read-only`, `workspace-write`, etc.).
- **Script Execution:** Shell commands run under Codex's approval and sandbox policy.
- **Network Access:** Outbound network access is typically disabled inside default `workspace-write` sandboxes unless explicitly enabled. SKILVEX Studio Phase 1 skills require zero outbound network calls or package downloads.
- **Reference File Types:** All Markdown, JSON, YAML, and template files inside `references/` and `assets/` are readable directly via local workspace tools.
