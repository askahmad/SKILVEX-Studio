import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { installSkills, listAvailableSkills, resolveTargetDir, runDoctor, scaffoldSkill } from "../bin/skilvex-studio.mjs";
import { validateSkillDirectory } from "../scripts/lib/skill-validator.mjs";
import { evaluateSkillCoverage } from "./scenario-runner.mjs";

test("CLI lists unified bundle and all 13 specialists", () => {
  const catalog = listAvailableSkills();
  assert.equal(catalog.unified, true);
  assert.equal(catalog.specialists.length, 13);
  assert.ok(catalog.specialists.includes("master-orchestrator"));
  assert.ok(catalog.specialists.includes("code-reviewer"));
  assert.ok(catalog.specialists.includes("devops-cloud-architect"));
  assert.ok(catalog.specialists.includes("security-auditor"));
  assert.ok(catalog.specialists.includes("interactive-3d-frontend"));
});

test("CLI installs unified bundle and detects duplicate conflict in doctor", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-cli-test-"));
  try {
    const res = installSkills({ target: "gemini", cwd: tmpDir, skill: "unified" });
    assert.equal(res.installed.length, 1);
    assert.ok(fs.existsSync(path.join(tmpDir, ".gemini", "skills", "skilvex-studio", "SKILL.md")));

    const cleanDoctor = runDoctor({ cwd: tmpDir });
    assert.equal(cleanDoctor.ok, true);

    // Installing a standalone skill without --force should fail due to conflict
    assert.throws(
      () => installSkills({ target: "gemini", cwd: tmpDir, skill: "fullstack-engineer" }),
      /Conflict/
    );

    // Forcing standalone install triggers doctor conflict detection
    installSkills({ target: "gemini", cwd: tmpDir, skill: "fullstack-engineer", force: true });
    const conflictDoctor = runDoctor({ cwd: tmpDir });
    assert.equal(conflictDoctor.ok, false);
    assert.ok(conflictDoctor.findings[0].message.includes("Duplicate trigger conflict"));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("CLI create scaffolds a skill that passes validator and scenario coverage", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-scaffold-test-"));
  try {
    const res = scaffoldSkill({ name: "data-engineer", cwd: tmpDir });
    assert.ok(fs.existsSync(path.join(res.skillDir, "SKILL.md")));
    assert.ok(fs.existsSync(res.evalFile));

    const validation = validateSkillDirectory(res.skillDir, tmpDir, {
      enforceExpertiseSections: true,
    });
    assert.equal(validation.errors.length, 0, JSON.stringify(validation.errors, null, 2));

    const coverage = evaluateSkillCoverage(tmpDir, "data-engineer");
    assert.equal(coverage.issues.length, 0, JSON.stringify(coverage.issues, null, 2));
    assert.equal(coverage.scenarioCount, 4);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("CLI resolves Antigravity project and global skill directories accurately", () => {
  const projDir = resolveTargetDir({ target: "antigravity", scope: "project", cwd: "/tmp/demo" });
  assert.equal(projDir, path.join(path.resolve("/tmp/demo"), ".agents", "skills"));

  const globalDir = resolveTargetDir({ target: "antigravity", scope: "global" });
  assert.equal(globalDir, path.join(os.homedir(), ".gemini", "config", "skills"));
});
