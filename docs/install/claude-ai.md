# Installing SKILVEX Studio in Claude.ai (Custom Skills)

Claude.ai imports custom skills via **Settings -> Capabilities -> Skills** (or **Customize -> Skills**) using `.zip` archives.

> **Recommended:** Upload **`dist/skilvex-studio.zip`** as **one single archive**. It bundles all **13 specialist playbooks** inside `references/` and routes every request automatically on demand (**85 files**, ~189 KB — well below Claude.ai's `200`-file cap).

---

## Step 1: Build Clean Flat-Root Skill Archives

Clone the repository and run `npm run package` (requires `Node.js >= 20`):

```bash
git clone https://github.com/askahmad/SKILVEX-Studio.git
cd SKILVEX-Studio
npm run package
```

*(Or download `skilvex-studio.zip` directly from GitHub Releases.)*

This generates flat-root archives under `dist/`:
- **Unified Single-Install Router (Recommended):** `dist/skilvex-studio.zip` (`85` files)
- **Individual Modular Archives (Optional):** all 13 individual `dist/<skill-name>.zip` files (`master-orchestrator`, `fullstack-engineer`, `premium-frontend-designer`, `interactive-3d-frontend`, `code-reviewer`, `devops-cloud-architect`, `security-auditor`, `professional-video-director`, `motion-graphics-expert`, `digital-marketing-strategist`, `islamic-cartoon-producer`, `advanced-prompt-engineer`, `ai-automation-engineer`).

Each archive places `SKILL.md` directly at the ZIP root alongside `references/`, `assets/`, and optional `scripts/`, with zero `__MACOSX` or `.DS_Store` artifacts.

---

## Step 2: Upload in Claude.ai

1. Open [claude.ai](https://claude.ai).
2. Navigate to **Settings -> Capabilities -> Skills** (or **Customize -> Skills**).
3. Click **Upload skill** and upload **`dist/skilvex-studio.zip`** directly (**do not unzip**).
4. Avoid uploading both `skilvex-studio.zip` and individual specialist ZIPs together so triggers never compete.

---

## Platform Capabilities & Limitations

- **ZIP Structure & File Limits:** `SKILL.md` must sit at archive root; bundles exceeding ~200 files fail upload (`skilvex-studio.zip` has 85 files).
- **Filesystem Access:** Claude.ai runs inside an isolated cloud container and **cannot read or edit your local repository** directly. Attach source files or use Claude Projects.
- **Scripts & Code Execution:** Core workflows run 100% pure-Markdown without requiring `scripts/*.mjs`.
- **Network Access:** Outbound network access is disabled by default; SKILVEX Studio skills require zero runtime installs or network calls.
