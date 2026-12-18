import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { listZipEntries, packageSkills } from "../scripts/package-skills.mjs";
import { DEFAULT_REPO_ROOT } from "../scripts/validate-repo.mjs";

test("packageSkills creates flat-root, clean ZIP archives compatible with Claude.ai and Gemini Apps", () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-pkg-"));
  const extractDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-unzip-"));

  try {
    const manifest = packageSkills(DEFAULT_REPO_ROOT, outDir);
    assert.equal(manifest.packages.length, 14);

    const skillNames = manifest.packages.map((p) => p.skill).sort();
    assert.deepEqual(skillNames, [
      "advanced-prompt-engineer",
      "ai-automation-engineer",
      "code-reviewer",
      "devops-cloud-architect",
      "digital-marketing-strategist",
      "fullstack-engineer",
      "interactive-3d-frontend",
      "islamic-cartoon-producer",
      "master-orchestrator",
      "motion-graphics-expert",
      "premium-frontend-designer",
      "professional-video-director",
      "security-auditor",
      "skilvex-studio",
    ]);

    for (const pkg of manifest.packages) {
      const zipPath = path.join(outDir, pkg.archive);
      assert.ok(fs.existsSync(zipPath), `Missing packaged zip ${pkg.archive}`);
      assert.ok(pkg.fileCount > 0 && pkg.fileCount <= 200, "Must obey <= 200 file limit");

      const entries = listZipEntries(fs.readFileSync(zipPath));
      const names = entries.map((e) => e.name);
      assert.ok(names.includes("SKILL.md"), `${pkg.archive} must place SKILL.md directly at archive root`);
      assert.ok(
        !names.some((n) => n.includes("__MACOSX") || n.includes(".DS_Store") || n.startsWith("../")),
        `${pkg.archive} contains disallowed paths`
      );
    }

    // Verify native OS extraction using .NET ZipFile on Windows or unzip on POSIX (for unified router zip)
    const sampleZip = path.join(outDir, "skilvex-studio.zip");
    if (process.platform === "win32") {
      execFileSync("powershell", [
        "-NoProfile",
        "-Command",
        `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${sampleZip}', '${extractDir}')`,
      ]);
    } else {
      execFileSync("unzip", ["-q", sampleZip, "-d", extractDir]);
    }

    assert.ok(fs.existsSync(path.join(extractDir, "SKILL.md")));
    assert.ok(fs.existsSync(path.join(extractDir, "references", "master-orchestrator--routing-matrix.md")));
    assert.ok(fs.existsSync(path.join(extractDir, "references", "islamic-cartoon-producer--islamic-ethics-and-storytelling.md")));
    assert.ok(fs.existsSync(path.join(extractDir, "assets", "digital-marketing-strategist--gtm-campaign-brief-template.md")));
    assert.ok(fs.existsSync(path.join(extractDir, "scripts", "premium-frontend-designer--check-contrast.mjs")));
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.rmSync(extractDir, { recursive: true, force: true });
  }
});
