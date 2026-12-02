import fs from "node:fs";
import path from "node:path";
import { parseSkillDocument } from "./frontmatter.mjs";
import { scanFileSecurity, walkFiles } from "./security-rules.mjs";

const NAME_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ALLOWED_FRONTMATTER_KEYS = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
]);
const BANNED_OS_FILES = new Set([".DS_Store", "Thumbs.db", "desktop.ini", "__MACOSX"]);
const CLAUDE_TOOL_NAMES = new Set(["Read", "Write", "Edit", "Grep", "Glob", "Bash", "WebFetch", "WebSearch"]);
const PHASE_2_PLANNED_SKILLS = [
  "professional-video-director",
  "motion-graphics-expert",
  "advanced-prompt-engineer",
  "ai-automation-engineer",
];

const REQUIRED_EXPERTISE_PATTERNS = [
  { label: "Role / Mandate", regex: /^##\s+.*role/im },
  { label: "Workflow", regex: /^##\s+.*workflow/im },
  { label: "Decision guidelines", regex: /^##\s+.*decision/im },
  { label: "Practical example(s)", regex: /^##\s+.*example/im },
  { label: "Anti-patterns / mistakes", regex: /^##\s+.*anti-pattern/im },
  { label: "Quality assurance checklist", regex: /^##\s+.*quality\s+assurance/im },
  { label: "Error handling & recovery", regex: /^##\s+.*error\s+handling/im },
  { label: "Capability & tool limitations", regex: /^##\s+.*limitation/im },
];

export function slugifyHeading(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[`*_~()[\]{}:;.,!?/\\'"@#$%^&+=<>|]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function extractMarkdownAnchors(markdown) {
  const anchors = new Set();
  const counts = new Map();
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "");
  for (const line of withoutCode.split("\n")) {
    const match = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
    if (!match) continue;
    const base = slugifyHeading(match[1]);
    if (!base) continue;
    const seen = counts.get(base) || 0;
    counts.set(base, seen + 1);
    anchors.add(seen === 0 ? base : `${base}-${seen}`);
  }
  return anchors;
}

export function extractRelativeLinks(markdown) {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]+`/g, "");
  const links = [];
  const regex = /(?<!!)\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = regex.exec(withoutCode)) !== null) {
    const rawTarget = match[1];
    if (
      rawTarget.startsWith("http://") ||
      rawTarget.startsWith("https://") ||
      rawTarget.startsWith("mailto:") ||
      rawTarget.startsWith("#")
    ) {
      continue;
    }
    links.push(rawTarget);
  }
  return links;
}

function normalizeParagraphs(markdown) {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "");
  return withoutCode
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 120 && !p.startsWith("#") && !p.startsWith("|"));
}

export function validateSkillDirectory(skillDir, repoRoot, options = {}) {
  const errors = [];
  const warnings = [];
  const dirName = path.basename(skillDir);
  const relSkillDir = path.relative(repoRoot, skillDir).replace(/\\/g, "/");

  if (!NAME_REGEX.test(dirName) || dirName.length > 64) {
    errors.push({
      file: relSkillDir,
      rule: "skill-dir-name",
      message: `Skill directory "${dirName}" must be kebab-case (a-z, 0-9, single hyphens) and <= 64 chars.`,
    });
  }

  const skillMdPath = path.join(skillDir, "SKILL.md");
  if (!fs.existsSync(skillMdPath)) {
    errors.push({
      file: relSkillDir,
      rule: "missing-skill-md",
      message: "Missing required SKILL.md at skill root.",
    });
    return { errors, warnings, dirName, fileCount: 0, lineCount: 0 };
  }

  // File count and OS junk check (Claude.ai enforces <= 200 files)
  const allSkillFiles = walkFiles(skillDir, new Set(["node_modules", ".git"]));
  if (allSkillFiles.length > 200) {
    errors.push({
      file: relSkillDir,
      rule: "bundle-file-limit",
      message: `Skill contains ${allSkillFiles.length} files, exceeding conservative 200-file hosted bundle ceiling.`,
    });
  }

  for (const filePath of allSkillFiles) {
    const base = path.basename(filePath);
    if (BANNED_OS_FILES.has(base) || filePath.includes("__MACOSX")) {
      errors.push({
        file: path.relative(repoRoot, filePath).replace(/\\/g, "/"),
        rule: "os-junk-file",
        message: `Remove OS metadata artifact "${base}" from skill directory.`,
      });
    }
    if (base.startsWith(".env")) {
      errors.push({
        file: path.relative(repoRoot, filePath).replace(/\\/g, "/"),
        rule: "env-file-in-skill",
        message: "Environment files (.env*) are forbidden inside skill bundles.",
      });
    }
    const secFindings = scanFileSecurity(filePath, repoRoot);
    for (const finding of secFindings) {
      errors.push({
        file: finding.file,
        rule: finding.rule,
        message: finding.message,
      });
    }
  }

  const rawSkillMd = fs.readFileSync(skillMdPath, "utf8");
  const parsed = parseSkillDocument(rawSkillMd);
  const relSkillMd = `${relSkillDir}/SKILL.md`;

  for (const parseErr of parsed.parseErrors) {
    errors.push({ file: relSkillMd, rule: "frontmatter-syntax", message: parseErr });
  }

  const fm = parsed.frontmatter;
  if (fm) {
    if (typeof fm.name !== "string" || !fm.name.trim()) {
      errors.push({ file: relSkillMd, rule: "missing-name", message: "Frontmatter 'name' is required." });
    } else {
      if (!NAME_REGEX.test(fm.name) || fm.name.length > 64) {
        errors.push({
          file: relSkillMd,
          rule: "invalid-name",
          message: `Frontmatter name "${fm.name}" must be lowercase kebab-case <= 64 chars.`,
        });
      }
      if (fm.name !== dirName) {
        errors.push({
          file: relSkillMd,
          rule: "name-dir-mismatch",
          message: `Frontmatter name "${fm.name}" does not match parent directory "${dirName}".`,
        });
      }
    }

    if (typeof fm.description !== "string" || !fm.description.trim()) {
      errors.push({
        file: relSkillMd,
        rule: "missing-description",
        message: "Frontmatter 'description' is required and must be non-empty.",
      });
    } else {
      if (fm.description.length > 1024) {
        errors.push({
          file: relSkillMd,
          rule: "description-length",
          message: `Frontmatter description length (${fm.description.length}) exceeds 1024 characters.`,
        });
      }
      if (/[<>]/.test(fm.description)) {
        errors.push({
          file: relSkillMd,
          rule: "description-angle-brackets",
          message: "Frontmatter description must not contain '<' or '>' characters.",
        });
      }
    }

    if (fm.compatibility !== undefined) {
      if (typeof fm.compatibility !== "string" || fm.compatibility.length > 500) {
        errors.push({
          file: relSkillMd,
          rule: "compatibility-length",
          message: "Frontmatter 'compatibility' must be a string <= 500 characters.",
        });
      }
    }

    if (fm.metadata !== undefined) {
      if (typeof fm.metadata !== "object" || Array.isArray(fm.metadata) || fm.metadata === null) {
        errors.push({
          file: relSkillMd,
          rule: "metadata-format",
          message: "Frontmatter 'metadata' must be a key-value string map.",
        });
      } else {
        for (const [mk, mv] of Object.entries(fm.metadata)) {
          if (typeof mv !== "string") {
            errors.push({
              file: relSkillMd,
              rule: "metadata-value-type",
              message: `Metadata field "${mk}" must have a string value.`,
            });
          }
        }
      }
    }

    if (fm["allowed-tools"] !== undefined) {
      if (typeof fm["allowed-tools"] !== "string") {
        errors.push({
          file: relSkillMd,
          rule: "allowed-tools-format",
          message: "'allowed-tools' must be a space-delimited string per the Agent Skills spec.",
        });
      } else {
        const tokens = fm["allowed-tools"].split(/\s+/).filter(Boolean);
        const hasClaudeSpecific = tokens.some((t) => CLAUDE_TOOL_NAMES.has(t.split("(")[0]));
        if (hasClaudeSpecific && !String(fm.compatibility || "").toLowerCase().includes("claude code only")) {
          warnings.push({
            file: relSkillMd,
            rule: "allowed-tools-portability",
            message:
              "'allowed-tools' uses Claude-specific tool identifiers; avoid in universal skills unless compatibility restricts to Claude Code.",
          });
        }
      }
    }

    for (const key of Object.keys(fm)) {
      if (!ALLOWED_FRONTMATTER_KEYS.has(key)) {
        errors.push({
          file: relSkillMd,
          rule: "nonportable-frontmatter-key",
          message: `Unsupported or non-portable frontmatter key "${key}". Use only standard Agent Skills fields.`,
        });
      }
    }
  }

  // Body line budget check (< 500 lines recommended by agentskills.io)
  if (parsed.bodyLineCount > 500) {
    errors.push({
      file: relSkillMd,
      rule: "skill-body-length",
      message: `SKILL.md body has ${parsed.bodyLineCount} lines (exceeds 500-line limit). Move deep content into references/.`,
    });
  } else if (parsed.bodyLineCount > 450) {
    warnings.push({
      file: relSkillMd,
      rule: "skill-body-near-limit",
      message: `SKILL.md body has ${parsed.bodyLineCount} lines (approaching 500-line ceiling).`,
    });
  }

  // Expertise completeness check
  if (options.enforceExpertiseSections !== false) {
    for (const section of REQUIRED_EXPERTISE_PATTERNS) {
      if (!section.regex.test(parsed.body)) {
        errors.push({
          file: relSkillMd,
          rule: "missing-expertise-section",
          message: `Missing required specialist section matching: ${section.label}.`,
        });
      }
    }
  }

  // Link and reference containment check inside the skill
  const mdFilesInSkill = allSkillFiles.filter((f) => f.endsWith(".md"));
  const paragraphMap = new Map();

  for (const mdFile of mdFilesInSkill) {
    const mdRel = path.relative(repoRoot, mdFile).replace(/\\/g, "/");
    const mdText = fs.readFileSync(mdFile, "utf8");
    const links = extractRelativeLinks(mdText);

    for (const rawLink of links) {
      const [filePart, anchorPart] = rawLink.split("#");
      const resolvedTarget = path.resolve(path.dirname(mdFile), filePart);
      const relToSkill = path.relative(skillDir, resolvedTarget);
      if (relToSkill.startsWith("..") || path.isAbsolute(relToSkill)) {
        errors.push({
          file: mdRel,
          rule: "path-traversal-outside-skill",
          message: `Link "${rawLink}" escapes the self-contained skill directory.`,
        });
        continue;
      }
      if (!fs.existsSync(resolvedTarget)) {
        errors.push({
          file: mdRel,
          rule: "broken-skill-reference",
          message: `Broken link target "${rawLink}" inside skill bundle.`,
        });
        continue;
      }
      if (anchorPart && resolvedTarget.endsWith(".md")) {
        const targetAnchors = extractMarkdownAnchors(fs.readFileSync(resolvedTarget, "utf8"));
        if (!targetAnchors.has(anchorPart)) {
          errors.push({
            file: mdRel,
            rule: "broken-skill-anchor",
            message: `Heading anchor "#${anchorPart}" not found in "${filePart}".`,
          });
        }
      }
    }

    // Track long prose blocks for duplication across SKILL.md and references/
    for (const para of normalizeParagraphs(mdText)) {
      if (!paragraphMap.has(para)) {
        paragraphMap.set(para, mdRel);
      } else if (paragraphMap.get(para) !== mdRel) {
        errors.push({
          file: mdRel,
          rule: "duplicate-skill-prose",
          message: `Exact duplicated paragraph already present in ${paragraphMap.get(para)}. Deduplicate using progressive disclosure.`,
        });
      }
    }
  }

  // Check backticked references/ or assets/ or scripts/ mentions in SKILL.md
  const explicitPaths = parsed.body.match(/(?:references|assets|scripts)\/[a-zA-Z0-9._/-]+/g) || [];
  for (const relRef of explicitPaths) {
    const cleanRef = relRef.replace(/[.,;:)`'"]+$/, "");
    if (cleanRef.endsWith("/")) continue;
    const resolved = path.resolve(skillDir, cleanRef);
    if (!fs.existsSync(resolved)) {
      errors.push({
        file: relSkillMd,
        rule: "missing-explicit-reference",
        message: `Referenced skill asset "${cleanRef}" does not exist.`,
      });
    }
  }

  // Conflicting instruction checks
  const compatLower = String(fm?.compatibility || "").toLowerCase();
  if (
    (compatLower.includes("no scripts") || compatLower.includes("pure-markdown")) &&
    /(?:must|always)\s+run\s+`?(?:python|node|bash)\s+scripts\//i.test(parsed.body)
  ) {
    errors.push({
      file: relSkillMd,
      rule: "conflicting-script-instruction",
      message: "Compatibility claims no scripts required, but body mandates executing scripts/.",
    });
  }

  // Verify installed vs planned skill references in active registry
  if (options.installedSkillNames) {
    for (const planned of PHASE_2_PLANNED_SKILLS) {
      if (!options.installedSkillNames.has(planned)) {
        const falseActivePattern = new RegExp(`\\b${planned}\\b[^\\n]*(?:Phase 1\\s*[—-]\\s*Active|currently installed)`, "i");
        if (falseActivePattern.test(rawSkillMd)) {
          errors.push({
            file: relSkillMd,
            rule: "conflicting-skill-availability",
            message: `Marks unimplemented Phase 2 skill "${planned}" as active/installed.`,
          });
        }
      }
    }
  }

  return {
    errors,
    warnings,
    dirName,
    fileCount: allSkillFiles.length,
    lineCount: parsed.bodyLineCount,
  };
}
