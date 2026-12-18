import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { buildUnifiedSkillFiles } from "../scripts/build-unified-skill.mjs";
import { walkFiles } from "../scripts/lib/security-rules.mjs";
import { validateSkillDirectory } from "../scripts/lib/skill-validator.mjs";
import { DEFAULT_REPO_ROOT } from "../scripts/validate-repo.mjs";

test("bundles/skilvex-studio matches buildUnifiedSkillFiles output with zero drift", () => {
  const bundleDir = path.join(DEFAULT_REPO_ROOT, "bundles", "skilvex-studio");
  assert.ok(fs.existsSync(bundleDir), "Missing bundles/skilvex-studio directory. Run npm run build:unified.");

  const expectedFiles = buildUnifiedSkillFiles(DEFAULT_REPO_ROOT);
  const actualDiskFiles = walkFiles(bundleDir).map((abs) =>
    path.relative(bundleDir, abs).replace(/\\/g, "/")
  );

  assert.deepEqual(actualDiskFiles.sort(), [...expectedFiles.keys()].sort());

  const TEXT_EXTS = /\.(md|mjs|js|json|txt|svg|yml|yaml)$/i;
  for (const [relPath, expectedBuf] of expectedFiles.entries()) {
    const rawActual = fs.readFileSync(path.join(bundleDir, relPath));
    const actualBuf = TEXT_EXTS.test(relPath)
      ? Buffer.from(rawActual.toString("utf8").replace(/\r\n/g, "\n"), "utf8")
      : rawActual;
    assert.ok(
      actualBuf.equals(expectedBuf),
      `Drift detected in bundles/skilvex-studio/${relPath}; run npm run build:unified to resync.`
    );
  }

  const validation = validateSkillDirectory(bundleDir, DEFAULT_REPO_ROOT, {
    enforceExpertiseSections: false,
  });
  assert.equal(validation.errors.length, 0, JSON.stringify(validation.errors, null, 2));
  assert.equal(validation.warnings.length, 0, JSON.stringify(validation.warnings, null, 2));
  assert.ok(validation.fileCount <= 200);
});

test("buildUnifiedSkillFiles supports lean dev and media domain profiles", () => {
  const devFiles = buildUnifiedSkillFiles(DEFAULT_REPO_ROOT, { profile: "dev" });
  assert.ok(devFiles.has("references/code-reviewer--SKILL.md"));
  assert.ok(!devFiles.has("references/islamic-cartoon-producer--SKILL.md"));

  const mediaFiles = buildUnifiedSkillFiles(DEFAULT_REPO_ROOT, { profile: "media" });
  assert.ok(mediaFiles.has("references/islamic-cartoon-producer--SKILL.md"));
  assert.ok(!mediaFiles.has("references/devops-cloud-architect--SKILL.md"));
});
