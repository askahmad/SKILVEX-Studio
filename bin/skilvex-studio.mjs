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
  const sub = TARGET_SUBDIRS[target];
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

export function runDoctor({ pkgRoot = PACKAGE_ROOT, cwd = process.cwd() } = {}) {
  const { specialists } = listAvailableSkills(pkgRoot);
  const dirsToCheck = [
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
  skilvex-studio install [--target agents|claude|gemini|codex] [--scope project|global] [--skill unified|all|<name>] [--force] [--json]
  skilvex-studio doctor [--cwd <path>] [--json]

Examples:
  npx skilvex-studio install --target gemini
  npx skilvex-studio install --target claude --skill fullstack-engineer
  npx skilvex-studio doctor`);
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

    if (cmd === "doctor") {
      const res = runDoctor({ cwd: flags.cwd || process.cwd() });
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
