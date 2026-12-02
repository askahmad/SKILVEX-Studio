import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { DEFAULT_REPO_ROOT } from "../scripts/validate-repo.mjs";
import { evaluateSkillCoverage } from "./scenario-runner.mjs";

test("all active Phase 1 skills pass realistic scenario coverage and reference alignment", () => {
  const skillsDir = path.join(DEFAULT_REPO_ROOT, "skills");
  const activeSkills = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  assert.deepEqual(activeSkills, [
    "fullstack-engineer",
    "master-orchestrator",
    "premium-frontend-designer",
  ]);

  for (const skillName of activeSkills) {
    const report = evaluateSkillCoverage(DEFAULT_REPO_ROOT, skillName);
    assert.equal(
      report.issues.length,
      0,
      `Eval alignment issues for ${skillName}: ${JSON.stringify(report.issues, null, 2)}`
    );
    assert.ok(report.scenarioCount >= 4, `${skillName} should have at least 4 scenarios`);
    assert.ok(report.descriptionLength > 40 && report.descriptionLength <= 1024);
  }
});
