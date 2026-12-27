# Installing SKILVEX Studio in Antigravity

Antigravity discovers Agent Skills (`SKILL.md`) automatically from both project-level and global directories using progressive disclosure.

---

## Discovery Locations

1. **Workspace (Project) Scope:** `<project>/.agents/skills/skilvex-studio/`
2. **Global (All Projects) Scope:** `~/.gemini/config/skills/skilvex-studio/`

> **Important:** Antigravity's global skills folder is `~/.gemini/config/skills/` — **not** `~/.gemini/skills/`.

---

## Installation Steps

### Option A: Automated CLI Install (Recommended)

```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
cd SKILVEX-Studio

# Global (recommended — works in every workspace):
node bin/skilvex-studio.mjs install --target antigravity --scope global

# Or single workspace only:
node bin/skilvex-studio.mjs install --target antigravity --cwd /path/to/your-project

# Verify clean install:
node bin/skilvex-studio.mjs doctor --scope global
```

### Option B: Manual Copy (No Node.js Needed)

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force "$HOME\.gemini\config\skills" | Out-Null
Copy-Item -Recurse -Force ".\SKILVEX-Studio\bundles\skilvex-studio" "$HOME\.gemini\config\skills\"
```

**macOS / Linux (Bash):**
```bash
mkdir -p ~/.gemini/config/skills
cp -R ./SKILVEX-Studio/bundles/skilvex-studio ~/.gemini/config/skills/
```

---

## Usage in Antigravity

- **Slash Command:** Type `/skilvex-studio` followed by your request.
- **Automatic Activation:** Describe any supported domain task; Antigravity loads `skilvex-studio` and pulls only the 1 matching specialist playbook from `references/`.
- **Optional Offline Helpers:** Local `Node.js >= 20` scripts in `scripts/` execute offline inside Antigravity's terminal sandbox with zero network calls.
