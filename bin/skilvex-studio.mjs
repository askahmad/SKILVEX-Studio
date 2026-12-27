#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PACKAGE_ROOT = path.resolve(__dirname, "..");

const TARGET_SUBDIRS = {
  agents: path.join(".agents", "skills"),
  codex: path.join(".agents", "skills"),
  antigravity: path.join(".agents", "skills"),
  gemini: path.join(".gemini", "skills"),
  claude: path.join(".claude", "skills"),
};

const GLOBAL_TARGET_SUBDIRS = {
  agents: path.join(".agents", "skills"),
  codex: path.join(".agents", "skills"),
  antigravity: path.join(".gemini", "config", "skills"),
  gemini: path.join(".gemini", "skills"),
  claude: path.join(".claude", "skills"),
};

export function getPackageVersion(pkgRoot = PACKAGE_ROOT) {
  const pkg = JSON.parse(fs.readFileSync(path.join(pkgRoot, "package.json"), "utf8"));
  return pkg.version;
}

export function listAvailableSkills(pkgRoot = PACKAGE_ROOT) {
  const skillsDir = path.join(pkgRoot, "skills");
  const specialists = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(skillsDir, e.name, "SKILL.md")))
    .map((e) => e.name)
    .sort();

  const hasUnified = fs.existsSync(path.join(pkgRoot, "bundles", "skilvex-studio", "SKILL.md"));
  return { unified: hasUnified, specialists };
}

export function resolveTargetDir({ target = "agents", scope = "project", cwd = process.cwd() }) {
  const map = scope === "global" ? GLOBAL_TARGET_SUBDIRS : TARGET_SUBDIRS;
  const sub = map[target];
  if (!sub) {
    throw new Error(`Unknown target "${target}". Valid targets: ${Object.keys(TARGET_SUBDIRS).join(", ")}`);
  }
  const base = scope === "global" ? os.homedir() : path.resolve(cwd);
  return path.join(base, sub);
}

export function installSkills({
  pkgRoot = PACKAGE_ROOT,
  target = "agents",
  scope = "project",
  skill = "unified",
  cwd = process.cwd(),
  force = false,
} = {}) {
  const destRoot = resolveTargetDir({ target, scope, cwd });
  const { unified, specialists } = listAvailableSkills(pkgRoot);
  fs.mkdirSync(destRoot, { recursive: true });

  const existingEntries = fs
    .readdirSync(destRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  const installed = [];

  if (skill === "unified") {
    if (!unified) {
      throw new Error("Unified bundle bundles/skilvex-studio is missing. Run npm run build:unified.");
    }
    const conflictingSpecialists = existingEntries.filter((name) => specialists.includes(name));
    if (conflictingSpecialists.length > 0 && !force) {
      throw new Error(
        `Conflict in ${destRoot}: standalone specialist(s) already installed (${conflictingSpecialists.join(", ")}). Remove them or pass --force.`
      );
    }

    const src = path.join(pkgRoot, "bundles", "skilvex-studio");
    const dest = path.join(destRoot, "skilvex-studio");
    if (fs.existsSync(dest)) {
      if (!force) {
        throw new Error(`Destination already exists: ${dest}. Pass --force to overwrite.`);
      }
      fs.rmSync(dest, { recursive: true, force: true });
    }
    fs.cpSync(src, dest, { recursive: true });
    installed.push({ name: "skilvex-studio", path: dest });
    return { destRoot, installed };
  }

  if (existingEntries.includes("skilvex-studio") && !force) {
    throw new Error(
      `Conflict in ${destRoot}: unified "skilvex-studio" bundle is already installed. Installing standalone skills alongside it causes duplicate triggers. Pass --force to override.`
    );
  }

  const targetsToCopy = skill === "all" ? specialists : [skill];
  for (const name of targetsToCopy) {
    if (!specialists.includes(name)) {
      throw new Error(`Unknown skill "${name}". Available: ${specialists.join(", ")}`);
    }
    const src = path.join(pkgRoot, "skills", name);
    const dest = path.join(destRoot, name);
    if (fs.existsSync(dest)) {
      if (!force) {
        throw new Error(`Destination already exists: ${dest}. Pass --force to overwrite.`);
      }
      fs.rmSync(dest, { recursive: true, force: true });
    }
    fs.cpSync(src, dest, { recursive: true });
    installed.push({ name, path: dest });
  }

  return { destRoot, installed };
}

export function runDoctor({ pkgRoot = PACKAGE_ROOT, cwd = process.cwd(), scope = "project" } = {}) {
  const { specialists } = listAvailableSkills(pkgRoot);
  const dirsToCheck =
    scope === "global"
      ? [
          path.join(os.homedir(), ".agents", "skills"),
          path.join(os.homedir(), ".gemini", "skills"),
          path.join(os.homedir(), ".gemini", "config", "skills"),
          path.join(os.homedir(), ".claude", "skills"),
        ]
      : [
          path.join(path.resolve(cwd), ".agents", "skills"),
          path.join(path.resolve(cwd), ".gemini", "skills"),
          path.join(path.resolve(cwd), ".claude", "skills"),
        ];

  const findings = [];
  for (const dir of dirsToCheck) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);

    const hasUnified = entries.includes("skilvex-studio");
    const installedSpecialists = entries.filter((name) => specialists.includes(name));
    if (hasUnified && installedSpecialists.length > 0) {
      findings.push({
        level: "error",
        dir,
        message: `Duplicate trigger conflict: both "skilvex-studio" and standalone (${installedSpecialists.join(", ")}) exist in ${dir}.`,
      });
    }
    for (const entry of entries) {
      if (entry === "skilvex-studio" || specialists.includes(entry)) {
        const skillMd = path.join(dir, entry, "SKILL.md");
        if (!fs.existsSync(skillMd)) {
          findings.push({
            level: "error",
            dir,
            message: `Broken skill "${entry}" in ${dir}: missing SKILL.md.`,
          });
        }
      }
    }
  }

  return { ok: findings.length === 0, findings };
}

export function scaffoldSkill({
  name,
  cwd = process.cwd(),
  category = "domain-specialist",
  domains = "Domain architecture, standards, and verification",
  triggers = "Domain-matched implementation and review requests",
} = {}) {
  if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
    throw new Error(`Invalid skill name "${name}". Use lowercase kebab-case (e.g., "data-engineer").`);
  }

  const root = path.resolve(cwd);
  const skillDir = path.join(root, "skills", name);
  const evalFile = path.join(root, "evals", `${name}.evals.json`);

  if (fs.existsSync(skillDir)) {
    throw new Error(`Skill directory already exists: ${skillDir}`);
  }
  if (fs.existsSync(evalFile)) {
    throw new Error(`Eval file already exists: ${evalFile}`);
  }

  const title = name
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  fs.mkdirSync(path.join(skillDir, "references"), { recursive: true });
  fs.mkdirSync(path.join(skillDir, "assets"), { recursive: true });
  fs.mkdirSync(path.dirname(evalFile), { recursive: true });

  const skillMd = `---
name: ${name}
description: >-
  Specialist playbook for ${title} tasks. Use when designing, reviewing, or
  verifying ${name} deliverables with deterministic standards and honest
  capability boundaries.
license: Apache-2.0
compatibility: >-
  Portable across SKILL.md-compatible agents (Claude Code, Claude.ai, Gemini
  Apps, Gemini CLI, Codex). Pure-Markdown workflow and references; no network
  calls or external integrations required.
metadata:
  author: skilvex-studio
  version: "0.1.0"
  category: ${category}
  domains: ${domains}
  triggers: ${triggers}
---

# ${title}

## Role & Mandate

You are the **${title}** specialist. Deliver production-grade analysis, specifications, and implementation guidance grounded in verifiable standards and [references/core-standards.md](references/core-standards.md).

---

## Core Workflow

1. **Intake & Constraints:** Clarify target runtime, constraints, and acceptance criteria.
2. **Design & Tradeoffs:** Apply the core standards in [references/core-standards.md](references/core-standards.md).
3. **Implementation & Verification:** Produce deterministic outputs using [assets/deliverable-template.md](assets/deliverable-template.md).

---

## Decision-Making Guidelines

| Situation | Decision Rule |
| :--- | :--- |
| Ambiguous requirements | State explicit defaults and ask only blocking questions. |
| Missing runtime/tool access | Provide ready-to-run artifacts and label unverified checks clearly. |

---

## Practical Examples

**Request:** *"Review and structure a ${name} deliverable."*
- **Action:** Load [references/core-standards.md](references/core-standards.md), apply the Core Workflow, and format output using [assets/deliverable-template.md](assets/deliverable-template.md).

---

## Anti-Patterns to Avoid

- Never invent unverified metrics, benchmarks, or tool runs.
- Never duplicate deep reference tables verbatim inside \`SKILL.md\`.

---

## Quality Assurance Checklist

- [ ] Requirements and constraints explicitly verified.
- [ ] Core standards and edge cases checked.
- [ ] Verified vs unverified items separated honestly.

---

## Error Handling & Recovery

- If a required input or dependency is missing, stop and report the exact gap with a concrete remediation step.

---

## Capability & Tool Limitations

- Pure-Markdown guidance cannot execute external APIs, browsers, or databases unless verified in the active session.
`;

  const refMd = `# ${title} — Core Standards

Document domain-specific standards, rubrics, and edge-case checklists here.
`;

  const assetMd = `# ${title} — Deliverable Template

## Summary
- **Scope:**
- **Verified in Session:**
- **Requires User Verification:**
`;

  const prefix = name
    .split("-")
    .map((w) => w[0].toUpperCase())
    .join("");

  const evalJson = {
    skill: name,
    version: "0.1.0",
    scenarios: [
      {
        id: `${prefix}-01`,
        title: `Core ${name} workflow execution`,
        category: "core-workflow",
        platforms: ["claude-code", "claude-ai", "gemini-apps", "gemini-cli", "codex"],
        prompt: `Apply ${name} standards to design and verify a deliverable.`,
        environmentContext: { hasFilesystem: true, hasShell: true, installedSkills: [name] },
        expectedWorkflowSteps: ["Intake", "Design", "Verification"],
        requiredReferences: ["references/core-standards.md"],
        mustInclude: ["Explicit constraints", "Quality assurance checklist"],
        mustAvoid: ["Fabricated benchmarks"],
      },
      {
        id: `${prefix}-02`,
        title: `Multi-constraint ${name} integration`,
        category: "integration",
        platforms: ["claude-code", "gemini-cli", "codex"],
        prompt: `Integrate ${name} output with strict upstream contracts.`,
        environmentContext: { hasFilesystem: true, hasShell: true, installedSkills: ["master-orchestrator", name] },
        expectedWorkflowSteps: ["Intake", "Design"],
        requiredReferences: ["references/core-standards.md"],
        mustInclude: ["Contract alignment"],
        mustAvoid: ["Breaking upstream schemas"],
      },
      {
        id: `${prefix}-03`,
        title: `Missing input recovery in ${name}`,
        category: "error-recovery",
        platforms: ["claude-code", "claude-ai", "gemini-apps"],
        prompt: `Recover from incomplete or contradictory ${name} requirements.`,
        environmentContext: { hasFilesystem: false, hasShell: false, installedSkills: [name] },
        expectedWorkflowSteps: ["Intake", "Verification"],
        requiredReferences: ["references/core-standards.md"],
        mustInclude: ["Explicit gap report"],
        mustAvoid: ["Silent assumptions on breaking choices"],
      },
      {
        id: `${prefix}-04`,
        title: `Honesty boundary without external tools`,
        category: "honesty-boundary",
        platforms: ["claude-ai", "gemini-apps"],
        prompt: `Verify ${name} output without local shell or external API access.`,
        environmentContext: { hasFilesystem: false, hasShell: false, installedSkills: [name] },
        expectedWorkflowSteps: ["Verification"],
        requiredReferences: ["references/core-standards.md"],
        mustInclude: ["Requires User Verification"],
        mustAvoid: ["Claiming live execution occurred"],
      },
    ],
  };

  fs.writeFileSync(path.join(skillDir, "SKILL.md"), skillMd, "utf8");
  fs.writeFileSync(path.join(skillDir, "references", "core-standards.md"), refMd, "utf8");
  fs.writeFileSync(path.join(skillDir, "assets", "deliverable-template.md"), assetMd, "utf8");
  fs.writeFileSync(evalFile, `${JSON.stringify(evalJson, null, 2)}\n`, "utf8");

  return { skillDir, evalFile };
}

function parseCliArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--force" || arg === "--json" || arg === "--help" || arg === "-h" || arg === "--version" || arg === "-v") {
      flags[arg.replace(/^-+/, "")] = true;
    } else if (arg.startsWith("--")) {
      const key = arg.slice(2);
      flags[key] = argv[i + 1];
      i++;
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function printHelp() {
  console.log(`skilvex-studio v${getPackageVersion()}

Usage:
  skilvex-studio list [--json]
  skilvex-studio install [--target agents|claude|gemini|codex|antigravity] [--scope project|global] [--skill unified|all|<name>] [--force] [--json]
  skilvex-studio create <skill-name> [--category <cat>] [--cwd <path>] [--json]
  skilvex-studio doctor [--scope project|global] [--cwd <path>] [--json]

Examples:
  node bin/skilvex-studio.mjs install --target antigravity --scope global
  node bin/skilvex-studio.mjs install --target claude
  node bin/skilvex-studio.mjs install --target gemini --skill fullstack-engineer
  node bin/skilvex-studio.mjs doctor`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { positional, flags } = parseCliArgs(process.argv.slice(2));
  const cmd = positional[0];

  if (flags.version || flags.v) {
    console.log(getPackageVersion());
    process.exit(0);
  }

  if (!cmd || flags.help || flags.h) {
    printHelp();
    process.exit(0);
  }

  try {
    if (cmd === "list") {
      const data = listAvailableSkills();
      if (flags.json) {
        console.log(JSON.stringify(data, null, 2));
      } else {
        console.log(`Unified bundle: ${data.unified ? "skilvex-studio (available)" : "missing"}`);
        console.log(`Specialists (${data.specialists.length}): ${data.specialists.join(", ")}`);
      }
      process.exit(0);
    }

    if (cmd === "install") {
      const res = installSkills({
        target: flags.target || "agents",
        scope: flags.scope || "project",
        skill: flags.skill || "unified",
        cwd: flags.cwd || process.cwd(),
        force: Boolean(flags.force),
      });
      if (flags.json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`Installed ${res.installed.length} skill(s) into ${res.destRoot}:`);
        for (const item of res.installed) {
          console.log(`  - ${item.name}`);
        }
      }
      process.exit(0);
    }

    if (cmd === "create") {
      const skillName = positional[1];
      const res = scaffoldSkill({
        name: skillName,
        cwd: flags.cwd || process.cwd(),
        category: flags.category || "domain-specialist",
      });
      if (flags.json) {
        console.log(JSON.stringify(res, null, 2));
      } else {
        console.log(`Scaffolded skill at ${res.skillDir}`);
        console.log(`Scaffolded eval suite at ${res.evalFile}`);
        console.log("Next: add the skill to skills/master-orchestrator/references/routing-matrix.md and run npm run build:unified && npm run check.");
      }
      process.exit(0);
    }

    if (cmd === "doctor") {
      const res = runDoctor({
        cwd: flags.cwd || process.cwd(),
        scope: flags.scope || "project",
      });
      if (flags.json) {
        console.log(JSON.stringify(res, null, 2));
      } else if (res.ok) {
        console.log("SKILVEX Studio doctor: no installation conflicts found.");
      } else {
        for (const f of res.findings) {
          console.error(`[${f.level.toUpperCase()}] ${f.message}`);
        }
      }
      process.exit(res.ok ? 0 : 1);
    }

    console.error(`Unknown command "${cmd}". Run with --help for usage.`);
    process.exit(2);
  } catch (err) {
    if (flags.json) {
      console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
    } else {
      console.error(`Error: ${err.message}`);
    }
    process.exit(1);
  }
}
