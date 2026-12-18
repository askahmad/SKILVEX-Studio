import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanFileSecurity, walkFiles } from "./lib/security-rules.mjs";
import {
  extractMarkdownAnchors,
  extractRelativeLinks,
  validateSkillDirectory,
} from "./lib/skill-validator.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, "..");

export function validateRepository(repoRoot = DEFAULT_REPO_ROOT) {
  const errors = [];
  const warnings = [];
  const skillsRoot = path.join(repoRoot, "skills");

  if (!fs.existsSync(skillsRoot)) {
    return {
      ok: false,
      errors: [{ file: "skills", rule: "missing-skills-dir", message: "Missing skills/ directory." }],
      warnings: [],
      skills: [],
      unifiedBundle: null,
    };
  }

  const skillDirs = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(skillsRoot, entry.name));

  const installedSkillNames = new Set(skillDirs.map((d) => path.basename(d)));
  const skillResults = [];

  for (const dir of skillDirs) {
    const res = validateSkillDirectory(dir, repoRoot, {
      installedSkillNames,
      enforceExpertiseSections: true,
    });
    skillResults.push(res);
    errors.push(...res.errors);
    warnings.push(...res.warnings);
  }

  // Validate compiled unified single-install router bundle if present
  const unifiedBundleDir = path.join(repoRoot, "bundles", "skilvex-studio");
  let unifiedBundle = null;
  if (fs.existsSync(unifiedBundleDir)) {
    unifiedBundle = validateSkillDirectory(unifiedBundleDir, repoRoot, {
      enforceExpertiseSections: false,
    });
    errors.push(...unifiedBundle.errors);
    warnings.push(...unifiedBundle.warnings);

    // Guard against Claude.ai's 200-file ZIP cap
    if (unifiedBundle.fileCount > 200) {
      errors.push({
        file: "bundles/skilvex-studio",
        rule: "bundle-file-cap-exceeded",
        message: `Unified bundle has ${unifiedBundle.fileCount} files, exceeding the 200-file cross-platform ZIP limit.`,
      });
    } else if (unifiedBundle.fileCount > 160) {
      warnings.push({
        file: "bundles/skilvex-studio",
        rule: "bundle-file-cap-approaching",
        message: `Unified bundle has ${unifiedBundle.fileCount} files (approaching the 200-file ZIP limit). Consider splitting into domain profiles.`,
      });
    }
  }

  // Verify every active skill is registered in master-orchestrator's routing matrix
  const routingMatrixPath = path.join(
    skillsRoot,
    "master-orchestrator",
    "references",
    "routing-matrix.md"
  );
  if (fs.existsSync(routingMatrixPath)) {
    const routingMatrixRaw = fs.readFileSync(routingMatrixPath, "utf8");
    for (const skillName of installedSkillNames) {
      if (!routingMatrixRaw.includes(`\`${skillName}\``)) {
        errors.push({
          file: "skills/master-orchestrator/references/routing-matrix.md",
          rule: "unregistered-skill-in-routing-matrix",
          message: `Active skill "${skillName}" is not listed in master-orchestrator routing-matrix.md.`,
        });
      }
    }
  }

  // Validate repo-wide Markdown links & anchors (excluding skills/ and bundles/ already checked with strict containment)
  const allFiles = walkFiles(repoRoot, new Set(["node_modules", ".git", "dist", "tests"]));
  for (const filePath of allFiles) {
    const rel = path.relative(repoRoot, filePath).replace(/\\/g, "/");

    if (!rel.startsWith("skills/") && !rel.startsWith("bundles/")) {
      const secFindings = scanFileSecurity(filePath, repoRoot);
      for (const finding of secFindings) {
        errors.push({ file: finding.file, rule: finding.rule, message: finding.message });
      }
    }

    if (!filePath.endsWith(".md") || rel.startsWith("skills/") || rel.startsWith("bundles/")) continue;

    const mdContent = fs.readFileSync(filePath, "utf8");
    const links = extractRelativeLinks(mdContent);
    for (const rawLink of links) {
      const [filePart, anchorPart] = rawLink.split("#");
      const targetPath = path.resolve(path.dirname(filePath), filePart);
      if (!fs.existsSync(targetPath)) {
        errors.push({
          file: rel,
          rule: "broken-repo-link",
          message: `Broken relative link "${rawLink}".`,
        });
        continue;
      }
      if (anchorPart && targetPath.endsWith(".md")) {
        const anchors = extractMarkdownAnchors(fs.readFileSync(targetPath, "utf8"));
        if (!anchors.has(anchorPart)) {
          errors.push({
            file: rel,
            rule: "broken-repo-anchor",
            message: `Heading anchor "#${anchorPart}" not found in "${filePart}".`,
          });
        }
      }
    }
  }

  // Validate eval coverage for every active skill
  const evalsDir = path.join(repoRoot, "evals");
  for (const skillName of installedSkillNames) {
    const evalPath = path.join(evalsDir, `${skillName}.evals.json`);
    if (!fs.existsSync(evalPath)) {
      errors.push({
        file: `evals/${skillName}.evals.json`,
        rule: "missing-eval-suite",
        message: `Active skill "${skillName}" is missing an evaluation file at evals/${skillName}.evals.json.`,
      });
      continue;
    }

    try {
      const parsedEval = JSON.parse(fs.readFileSync(evalPath, "utf8"));
      if (parsedEval.skill !== skillName) {
        errors.push({
          file: `evals/${skillName}.evals.json`,
          rule: "eval-skill-mismatch",
          message: `Eval "skill" field ("${parsedEval.skill}") does not match "${skillName}".`,
        });
      }
      if (!Array.isArray(parsedEval.scenarios) || parsedEval.scenarios.length < 4) {
        errors.push({
          file: `evals/${skillName}.evals.json`,
          rule: "eval-minimum-scenarios",
          message: `Eval suite for "${skillName}" must include at least 4 realistic scenarios.`,
        });
      }
    } catch (err) {
      errors.push({
        file: `evals/${skillName}.evals.json`,
        rule: "eval-invalid-json",
        message: `Invalid JSON in eval file: ${err.message}`,
      });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    skills: skillResults,
    unifiedBundle,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = validateRepository(DEFAULT_REPO_ROOT);

  console.log("SKILVEX Studio Repository Validation");
  console.log("==================================");
  for (const skill of result.skills) {
    console.log(`- ${skill.dirName}: ${skill.lineCount} body lines, ${skill.fileCount} files`);
  }
  if (result.unifiedBundle) {
    console.log(
      `- bundles/${result.unifiedBundle.dirName}: ${result.unifiedBundle.lineCount} body lines, ${result.unifiedBundle.fileCount} files`
    );
  }

  if (result.warnings.length > 0) {
    console.log(`\nWarnings (${result.warnings.length}):`);
    for (const w of result.warnings) {
      console.log(`  [WARN] ${w.file} (${w.rule}): ${w.message}`);
    }
  }

  if (result.errors.length > 0) {
    console.error(`\nErrors (${result.errors.length}):`);
    for (const e of result.errors) {
      console.error(`  [ERROR] ${e.file} (${e.rule}): ${e.message}`);
    }
    process.exit(1);
  }

  console.log("\nValidation passed with 0 errors and 0 warnings.");
}
