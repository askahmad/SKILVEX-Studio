import fs from "node:fs";
import path from "node:path";
import { parseSkillDocument } from "../scripts/lib/frontmatter.mjs";
import { walkFiles } from "../scripts/lib/security-rules.mjs";

const REQUIRED_CATEGORIES = ["core-workflow", "integration", "error-recovery", "honesty-boundary"];

export function evaluateSkillCoverage(repoRoot, skillName) {
  const skillDir = path.join(repoRoot, "skills", skillName);
  const evalPath = path.join(repoRoot, "evals", `${skillName}.evals.json`);

  const evalData = JSON.parse(fs.readFileSync(evalPath, "utf8"));
  const skillMdRaw = fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8");
  const parsed = parseSkillDocument(skillMdRaw);

  // Aggregate searchable corpus for the skill (SKILL.md + references + assets)
  const skillCorpus = walkFiles(skillDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => fs.readFileSync(f, "utf8"))
    .join("\n")
    .toLowerCase();

  const categoriesPresent = new Set();
  const issues = [];

  for (const scenario of evalData.scenarios) {
    if (!scenario.id || !scenario.title || !scenario.prompt) {
      issues.push(`Scenario missing id/title/prompt in ${skillName}`);
      continue;
    }

    categoriesPresent.add(scenario.category);

    if (!Array.isArray(scenario.platforms) || scenario.platforms.length === 0) {
      issues.push(`${scenario.id}: missing target platforms`);
    }

    if (!Array.isArray(scenario.mustInclude) || scenario.mustInclude.length === 0) {
      issues.push(`${scenario.id}: mustInclude assertions cannot be empty`);
    }

    if (!Array.isArray(scenario.mustAvoid) || scenario.mustAvoid.length === 0) {
      issues.push(`${scenario.id}: mustAvoid assertions cannot be empty`);
    }

    // Verify all referenced files exist in the skill package
    for (const refPath of scenario.requiredReferences || []) {
      const absRef = path.resolve(skillDir, refPath);
      if (!fs.existsSync(absRef)) {
        issues.push(`${scenario.id}: requiredReference "${refPath}" not found in skills/${skillName}/`);
      }
    }

    // Verify expected workflow steps correspond to documented phases/sections in the skill
    for (const step of scenario.expectedWorkflowSteps || []) {
      const token = step.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim();
      const keywords = token.split(/\s+/).filter((w) => w.length >= 4);
      const matched = keywords.some((kw) => skillCorpus.includes(kw));
      if (!matched) {
        issues.push(`${scenario.id}: expectedWorkflowStep "${step}" is not documented in skills/${skillName}/`);
      }
    }
  }

  for (const reqCat of REQUIRED_CATEGORIES) {
    if (!categoriesPresent.has(reqCat)) {
      issues.push(`${skillName}: eval suite missing "${reqCat}" category scenario`);
    }
  }

  return {
    skill: skillName,
    descriptionLength: parsed.frontmatter?.description?.length || 0,
    scenarioCount: evalData.scenarios.length,
    categories: [...categoriesPresent].sort(),
    issues,
  };
}
