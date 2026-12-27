# Installing SKILVEX Studio in OpenAI Codex

OpenAI Codex discovers skills following the open `SKILL.md` specification under `.agents/skills/` across cascading scopes.

---

## Discovery Scopes

Codex scans skills from the most specific directory upward:
1. `$CWD/.agents/skills/<skill-name>/`
2. `$REPO_ROOT/.agents/skills/<skill-name>/`
3. `$HOME/.agents/skills/<skill-name>/`

> **Codex Note:** Keep standing repo rules (build, test, formatting commands) in `AGENTS.md`, and use `.agents/skills/` for modular task capabilities.

---

## Installation Steps

### Option A: Single-Skill Smart Router Install (Recommended)

Clone the repo and install **`bundles/skilvex-studio`** so Codex loads one unified skill that selects only the needed specialist playbook on demand:

**Automated CLI (macOS / Linux / Windows):**
```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
cd SKILVEX-Studio
node bin/skilvex-studio.mjs install --target codex --cwd /path/to/your-project
# Or install globally (~/.agents/skills/):
node bin/skilvex-studio.mjs install --target codex --scope global
```

**Manual Copy — macOS / Linux (Bash):**
```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
mkdir -p .agents/skills
cp -R ./SKILVEX-Studio/bundles/skilvex-studio .agents/skills/
```

**Manual Copy — Windows (PowerShell):**
```powershell
git clone https://github.com/askahmad/SKILVEX-Studio.git
New-Item -ItemType Directory -Force -Path ".agents\skills" | Out-Null
Copy-Item -Recurse -Force ".\SKILVEX-Studio\bundles\skilvex-studio" ".agents\skills\"
```

### Option B: Modular Specialist Install (Optional)

Copy individual directories from `skills/` (excluding `skills/README.md`) if you prefer separate skills instead of `bundles/skilvex-studio`. Do not install both simultaneously.

---

## Usage in Codex

- **Automatic Matching:** Codex reads the single `skilvex-studio` metadata block at startup and triggers it whenever a request matches any supported specialty.
- **Explicit Invocation:** Reference `$skilvex-studio` directly in your prompt (or individual `$fullstack-engineer`, `$digital-marketing-strategist`, etc., if using Option B).

---

## Platform Capabilities & Limitations

- **Filesystem & Script Execution:** Operates inside the repo sandbox policy (`read-only`, `workspace-write`). Optional `Node.js >= 20` scripts in `scripts/` run fully offline when Node is installed locally.
- **Network Access:** Outbound network access is typically disabled in default `workspace-write` sandboxes; SKILVEX Studio skills require zero network access.
