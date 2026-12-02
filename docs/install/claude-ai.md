# Installing SKILVEX Studio in Claude.ai (Custom Skills)

Claude.ai imports custom skills via **Settings -> Capabilities -> Skills** (or **Customize -> Skills**) using `.zip` archives.

> **Important:** Do **not** zip the entire `SKILVEX-Studio` repository into a single archive. Claude.ai expects one self-contained skill per `.zip` upload and enforces strict archive layout and file-count limits.

---

## Step 1: Build Clean Flat-Root Skill Archives

From the `SKILVEX-Studio` repository root (requires Node.js >= 20):

```bash
npm run package
```

This generates clean archives under `dist/`:
- `dist/master-orchestrator.zip`
- `dist/premium-frontend-designer.zip`
- `dist/fullstack-engineer.zip`
- `dist/professional-video-director.zip`
- `dist/motion-graphics-expert.zip`
- `dist/advanced-prompt-engineer.zip`
- `dist/ai-automation-engineer.zip`

Each archive places `SKILL.md` directly at the ZIP root alongside `references/` and `assets/`, with zero `__MACOSX` or `.DS_Store` metadata artifacts.

*(Alternatively, download the pre-built `*.zip` files from the GitHub Release page once published.)*

---

## Step 2: Upload Each Skill in Claude.ai

1. Open [claude.ai](https://claude.ai).
2. Navigate to **Settings -> Capabilities -> Skills** (or **Customize -> Skills** depending on your workspace UI).
3. Click **Upload skill** and select `dist/master-orchestrator.zip`.
4. Repeat for each additional `.zip` skill bundle you want active (`dist/premium-frontend-designer.zip`, `dist/fullstack-engineer.zip`, `dist/professional-video-director.zip`, `dist/motion-graphics-expert.zip`, `dist/advanced-prompt-engineer.zip`, `dist/ai-automation-engineer.zip`).
5. Confirm each skill appears enabled in your Skills list.

---

## Platform Capabilities & Limitations

- **ZIP Structure & File Limits:**
  - `SKILL.md` must sit at archive root (or single clean top-level folder); nested outer parent folders break recognition.
  - Bundles exceeding ~200 files fail upload; every SKILVEX Studio skill contains <= 5 files.
- **Filesystem Access:** Claude.ai runs inside an isolated cloud container and **cannot read or edit your local project repository** directly. Provide relevant source files, schemas, or specs via chat attachments or Claude Projects.
- **Scripts & Code Execution:** If **Code Execution** is enabled, Claude.ai provides Python and Bash in an isolated container (1 CPU, ~5 GiB RAM/disk) with pre-installed libraries only.
- **Network Access:** Outbound network access inside the container is **disabled by default**—runtime `pip install` or `npm install` will fail unless explicitly permitted by an Enterprise/Team network policy. SKILVEX Studio skills require zero runtime installs or external network calls.
