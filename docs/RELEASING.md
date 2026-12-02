# Releasing SKILVEX Studio

SKILVEX Studio uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html) for the ecosystem repository and individual skill metadata versions.

---

## Versioning Policy

| Change Type | Repository Bump | Example |
| :--- | :--- | :--- |
| Breaking `SKILL.md` structure, orchestrator routing contract changes, or major skill rewrites | **MAJOR** (`1.0.0`) | Renamed skill directory or incompatible handoff schema |
| New specialist skills (e.g., Phase 2 additions), new platform guides, substantial workflow upgrades | **MINOR** (`0.2.0`) | Adding `advanced-prompt-engineer` |
| Typo fixes, clarified reference matrices, extra eval cases, validator bugfixes | **PATCH** (`0.1.1`) | Fixing broken relative link or edge-case check |

Individual skills record their own version in `SKILL.md` frontmatter under `metadata.version` (quoted string, e.g., `"0.1.0"`).

---

## Pre-Release Checklist

Before tagging a release on `main`:

1. **Verify Clean Workspace & Line Endings**
   - Ensure no `.DS_Store`, `Thumbs.db`, `.env`, or scratch files exist in `skills/`.
   - Confirm `package.json`, `CHANGELOG.md`, and `skills/*/SKILL.md` metadata versions align.
2. **Rebuild Unified Bundle & Run Validation / Tests**
   ```bash
   npm run build:unified
   npm run validate
   npm test
   ```
   Confirm zero errors, zero warnings, zero broken links, zero unified-bundle drift, and 100% passing test assertions.
3. **Build Cross-Platform ZIP Distribution Bundles**
   ```bash
   npm run package
   ```
   This emits one `.zip` archive per active skill plus the single-install `dist/skilvex-studio.zip` under `dist/` (with `dist/manifest.json` SHA-256 checksums) and `SKILL.md` positioned directly at archive root for Claude.ai and Gemini Apps imports.
4. **Inspect Generated Archives**
   - Confirm every archive contains only `SKILL.md`, `references/`, `assets/`, and optional `scripts/`.
   - Confirm file count per skill remains well below 200 files.
   - Verify SHA-256 checksums match `dist/manifest.json`.
5. **Update Changelog & Registry**
   - Move `Unreleased` notes in [`CHANGELOG.md`](../CHANGELOG.md) under the dated version header (`[X.Y.Z] - YYYY-MM-DD`).
   - Verify [`skills/README.md`](../skills/README.md) accurately distinguishes active vs planned skills.

---

## Cutting a Release

```bash
git checkout main
git pull origin main
npm run check
npm run package
git tag -a v0.1.0 -m "SKILVEX Studio v0.1.0"
git push origin v0.1.0
```

Attach the generated `dist/*.zip` skill archives and `dist/manifest.json` checksum file to the GitHub Release so Claude.ai and Gemini Apps users can download verified, flat-root skill bundles directly without manually zipping folders.
