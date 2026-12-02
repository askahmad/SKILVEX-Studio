# Installing SKILVEX Studio in Gemini CLI

Gemini CLI discovers skills adhering to the Agent Skills open standard from workspace and user directories, loading YAML frontmatter at boot and full instructions on demand.

---

## Discovery Precedence

1. **Workspace scope:** `.gemini/skills/<skill-name>/` or `.agents/skills/<skill-name>/`
2. **User scope:** `~/.gemini/skills/<skill-name>/` (or `~/.agents/skills/<skill-name>/`)
3. **Built-in / Extension scope**

---

## Installation Steps

### Option A: Single-Skill Smart Router Install (Recommended)

Copy **`bundles/skilvex-studio`** once so Gemini CLI discovers one compact entry point and dynamically loads only the specialist playbook needed per prompt:

**macOS / Linux (Bash):**
```bash
mkdir -p .gemini/skills
cp -R path/to/SKILVEX-Studio/bundles/skilvex-studio .gemini/skills/
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force -Path ".gemini\skills" | Out-Null
Copy-Item -Recurse -Force "path\to\SKILVEX-Studio\bundles\skilvex-studio" ".gemini\skills\"
```

*(Using `.agents/skills/` instead of `.gemini/skills/` shares the exact same folder cleanly with OpenAI Codex.)*

### Option B: Modular Specialist Install (Optional)

Copy individual directories from `skills/` (excluding `skills/README.md`) if you prefer separate skills; avoid installing both Option A and Option B together.

---

## Platform Capabilities & Limitations

- **Filesystem & Script Execution:** Workspace read/write and local `Node.js >= 20` CLI helpers (`scripts/*.mjs`) run subject to Gemini CLI approval and sandbox settings.
- **Network Access:** Follows host or sandbox network configuration; SKILVEX Studio skills make zero outbound network calls.
- **Progressive Disclosure:** At startup Gemini CLI reads only `skilvex-studio`'s single `name` + `description` block, loading the router and matched `references/<specialist>--SKILL.md` only when triggered.
