# Installing SKILVEX Studio in Claude.ai (Custom Skills)

Claude.ai imports custom skills via **Settings -> Capabilities -> Skills** (or **Customize -> Skills**) using `.zip` archives.

> **Recommended:** Upload **`dist/skilvex-studio.zip`** as **one single archive**. It bundles all 9 specialist playbooks inside `references/` and routes every request automatically to the best specialist on demand (`53` files total, well below Claude.ai's `200`-file ceiling).

---

## Step 1: Build Clean Flat-Root Skill Archives

From the `SKILVEX-Studio` repository root (requires Node.js >= 20):

```bash
npm run package
```

This generates clean flat-root archives under `dist/`:
- **Unified Single-Install Router (Recommended):** `dist/skilvex-studio.zip`
- **Individual Modular Archives (Optional):** `dist/master-orchestrator.zip`, `dist/premium-frontend-designer.zip`, `dist/fullstack-engineer.zip`, `dist/digital-marketing-strategist.zip`, `dist/islamic-cartoon-producer.zip`, `dist/professional-video-director.zip`, `dist/motion-graphics-expert.zip`, `dist/advanced-prompt-engineer.zip`, `dist/ai-automation-engineer.zip`

Each archive places `SKILL.md` directly at the ZIP root alongside `references/`, `assets/`, and optional `scripts/`, with zero `__MACOSX` or `.DS_Store` artifacts.

---

## Step 2: Upload in Claude.ai

1. Open [claude.ai](https://claude.ai).
2. Navigate to **Settings -> Capabilities -> Skills** (or **Customize -> Skills**).
3. Click **Upload skill** and upload **`dist/skilvex-studio.zip`** (or upload individual `dist/<skill>.zip` files if you prefer only specific domains).
4. Avoid uploading both `skilvex-studio.zip` and individual specialist ZIPs together so triggers never compete.

---

## Platform Capabilities & Limitations

- **ZIP Structure & File Limits:**
  - `SKILL.md` must sit at archive root; bundles exceeding ~200 files fail upload (`skilvex-studio.zip` has 42 files).
- **Filesystem Access:** Claude.ai runs inside an isolated cloud container and **cannot read or edit your local project repository** directly. Provide source files, schemas, or specs via chat attachments or Claude Projects.
- **Scripts & Code Execution:** If **Code Execution** is enabled, Claude.ai provides Python and Bash in an isolated container (1 CPU, ~5 GiB RAM/disk). Because Node.js is not guaranteed in standard web chat containers, SKILVEX Studio core workflows run 100% pure-Markdown without requiring `scripts/*.mjs`.
- **Network Access:** Outbound network access inside the container is **disabled by default**—runtime package installs (`pip install` / `npm install`) fail unless explicitly permitted by Enterprise/Team network policy. SKILVEX Studio skills require zero runtime installs or external network calls.
