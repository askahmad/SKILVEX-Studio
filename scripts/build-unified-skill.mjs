import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseSkillDocument } from "./lib/frontmatter.mjs";
import { walkFiles } from "./lib/security-rules.mjs";
import { validateSkillDirectory } from "./lib/skill-validator.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, "..");

const SPECIALIST_ORDER = [
  {
    name: "master-orchestrator",
    domains: "Multi-domain coordination, ambiguous specs, DAG planning, contract freezes, final QA",
    triggers: "Complex multi-specialty builds, architecture + UI + GTM + AI launches",
  },
  {
    name: "fullstack-engineer",
    domains: "Backend APIs, DB schemas & expand/contract migrations, Auth/OWASP, tests, debugging",
    triggers: "Services, endpoints, SQL, security reviews, incidents, end-to-end backend logic",
  },
  {
    name: "premium-frontend-designer",
    domains: "Design tokens, responsive UI, WCAG 2.2 accessibility, component states, Core Web Vitals",
    triggers: "Web apps, landing pages, dashboards, CSS systems, React/UI components",
  },
  {
    name: "digital-marketing-strategist",
    domains: "ICP positioning, CAC/LTV unit economics, conversion copy, technical SEO, UTMs, A/B tests",
    triggers: "Product launches, funnel diagnostics, growth plans, SEO/attribution specs",
  },
  {
    name: "professional-video-director",
    domains: "Video scripts, shot lists, retention hooks, -14 LUFS audio, 9:16/16:9 safe zones, edit sheets",
    triggers: "Launch reels, tutorials, talking-head edits, production briefs, pacing fixes",
  },
  {
    name: "motion-graphics-expert",
    domains: "Easing/spring physics, kinetic typography, 60fps CSS/WAAPI, Remotion, Lottie/After Effects",
    triggers: "Animations, kinetic titles, motion systems, frame timing, rendering jank",
  },
  {
    name: "advanced-prompt-engineer",
    domains: "Layered prompts, strict JSON schemas, tool disambiguation, injection defense, eval rubrics",
    triggers: "System prompts, structured extraction, RAG injection fixes, LLM benchmarks",
  },
  {
    name: "ai-automation-engineer",
    domains: "Deterministic vs agentic topologies, idempotent state machines, retries, HITL gates, cost budgets",
    triggers: "AI pipelines, workflow queues, tool loops, 429 recovery, LLM trace observability",
  },
  {
    name: "islamic-cartoon-producer",
    domains: "Bilingual EN & UR Islamic cartoons, Sharia ethics, halal audio, Urdu TTS diacritics, RTL Nastaliq",
    triggers: "Islamic kids cartoons, separate English/Urdu animations, lip-sync timing, Nastaliq fixes",
  },
  {
    name: "code-reviewer",
    domains: "Two-stage PR reviews, spec compliance, root-cause debugging, diff risk scoring",
    triggers: "PR reviews, code diffs, bug triage, flaky tests, regression analysis",
  },
  {
    name: "devops-cloud-architect",
    domains: "Dockerfiles, CI/CD pipelines, Kubernetes, Terraform IaC, observability & rollbacks",
    triggers: "Docker, Kubernetes, CI/CD, GitHub Actions, Terraform, deployment, cloud infra",
  },
  {
    name: "security-auditor",
    domains: "STRIDE threat modeling, OWASP ASVS, AuthZ/IDOR, CORS/CSP/JWT, supply-chain security",
    triggers: "Security audit, threat model, OWASP, CORS, JWT, AuthZ, IDOR, vulnerability review",
  },
  {
    name: "interactive-3d-frontend",
    domains: "WebGPU/TSL 3D scenes, R3F v9, CSS scroll-driven animations, View Transitions, 3D camera splines, spatial UI",
    triggers: "3D scroll, Three.js, WebGPU, TSL shaders, React Three Fiber, ScrollTrigger, View Transitions, interactive 3D UI",
  },
];

export const BUNDLE_PROFILES = {
  full: null,
  dev: new Set([
    "master-orchestrator",
    "fullstack-engineer",
    "premium-frontend-designer",
    "interactive-3d-frontend",
    "code-reviewer",
    "devops-cloud-architect",
    "security-auditor",
    "advanced-prompt-engineer",
    "ai-automation-engineer",
  ]),
  media: new Set([
    "master-orchestrator",
    "interactive-3d-frontend",
    "digital-marketing-strategist",
    "professional-video-director",
    "motion-graphics-expert",
    "islamic-cartoon-producer",
  ]),
};

function rewriteSpecialistMarkdown(content, skillName, isRootSkillMd, sourceFolder = "references") {
  let text = content.replace(/\r\n/g, "\n");

  if (isRootSkillMd) {
    const parsed = parseSkillDocument(text);
    const title = parsed.frontmatter?.name || skillName;
    const desc = parsed.frontmatter?.description || "";
    const compat = parsed.frontmatter?.compatibility || "";
    text = [
      `<!-- Compiled Specialist Playbook: ${skillName} -->`,
      "",
      `> **Specialist:** \`${title}\``,
      desc ? `> **Scope:** ${desc}` : "",
      compat ? `> **Portability:** ${compat}` : "",
      "",
      parsed.body.trimStart(),
    ]
      .filter((line) => line !== "")
      .join("\n")
      .replace(/\n{3,}/g, "\n\n");
  }

  // Rewrite markdown links targeting references/, assets/, scripts/, or ../assets/, ../scripts/, ../references/
  text = text.replace(/\[([^\]]+)\]\((?:\.\.\/)?(references|assets|scripts)\/([^)\s]+)\)/g, (_, label, folder, target) => {
    if (folder === sourceFolder) {
      return `[${label}](${skillName}--${target})`;
    }
    return `[${label}](../${folder}/${skillName}--${target})`;
  });

  // Rewrite inline code / path mentions for assets/ and scripts/ and references/
  text = text.replace(/`(references|assets|scripts)\/([a-zA-Z0-9._/-]+)`/g, (_, folder, target) => {
    return `\`${folder}/${skillName}--${target}\``;
  });

  // Ensure POSIX LF line endings
  return text.endsWith("\n") ? text : `${text}\n`;
}

function buildUnifiedRouterSkillMd(availableSkills, skillMetadataMap = new Map()) {
  const activeSet = new Set(availableSkills);
  const rows = SPECIALIST_ORDER.filter((s) => activeSet.has(s.name))
    .map((s) => {
      const meta = skillMetadataMap.get(s.name) || {};
      const domains = meta.domains || s.domains;
      const triggers = meta.triggers || s.triggers;
      return `| ${domains} | ${triggers} | [\`${s.name}\`](references/${s.name}--SKILL.md) |`;
    })
    .join("\n");

  const missingExtras = availableSkills
    .filter((name) => !SPECIALIST_ORDER.some((s) => s.name === name))
    .sort()
    .map((name) => {
      const meta = skillMetadataMap.get(name) || {};
      const domains = meta.domains || `Custom specialist (${name})`;
      const triggers = meta.triggers || meta.description || "Domain-matched requests";
      return `| ${domains} | ${triggers} | [\`${name}\`](references/${name}--SKILL.md) |`;
    })
    .join("\n");

  const tableRows = [rows, missingExtras].filter(Boolean).join("\n");

  return `---
name: skilvex-studio
description: >-
  SKILVEX Studio all-in-one router (13 specialists). Install once; auto-loads
  only the needed playbook for: full-stack APIs/SQL, UI/UX & WCAG, 3D WebGPU &
  scroll animations, PR code review & debugging, Docker/CI/CD/K8s, OWASP security
  audits, video editing & kinetic captions, motion graphics, SEO/marketing,
  bilingual EN/UR Islamic cartoons, prompt engineering, AI workflows, or
  multi-domain orchestration.
license: Apache-2.0
compatibility: >-
  Portable single-install bundle across Claude Code, Claude.ai, Antigravity,
  Gemini Apps, Gemini CLI, and Codex. Pure-Markdown core playbooks with zero
  network calls; optional offline Node.js (>= 20) CLI helpers live under scripts/.
metadata:
  author: skilvex-studio
  version: "0.4.0"
  category: unified-ecosystem
  mode: single-install-router
---

# SKILVEX Studio — Unified Smart Router

## Role & Progressive Selection Protocol

You are the unified entry point for **SKILVEX Studio**. All 13 specialist playbooks live locally inside \`references/\`, \`assets/\`, and \`scripts/\` of this skill.

**Critical Context & Anti-Bloat Rules:**
1. **Never** read all specialist playbooks upfront. Load **only** the 1 matched specialist (or minimal multi-specialist set).
2. **Fast-Path Gate (No Overengineering):** For trivial tasks (single-line bug fix, quick syntax question, tiny copy edit, simple explanation), **skip** loading deep \`references/\` and templates — answer directly, concisely, and accurately.
3. **Explicit User Override:** If the user names a specialist (e.g., *"use security-auditor"*), load that specialist directly without re-classifying.

---

## Step 1 — Classify Intent & Pick the Best Specialist

Match the user's request to the table below and read the selected playbook from \`references/<specialist>--SKILL.md\` before planning or coding:

| Domain & Expertise | Best For | Specialist Playbook (Load On Demand) |
| :--- | :--- | :--- |
${tableRows}

**Disambiguation Rules (Prevent Wrong Routing):**
- **Bug fix / PR review vs new feature:** Use \`code-reviewer\` for diagnosing bugs, diffs, or regressions; use \`fullstack-engineer\` or \`premium-frontend-designer\` for greenfield architecture/implementation.
- **Security audit vs backend build:** Use \`security-auditor\` for threat models, OWASP/IDOR/CSP/JWT audits; use \`fullstack-engineer\` for API/DB feature delivery.
- **2D UI vs 3D WebGPU:** Use \`premium-frontend-designer\` for standard responsive UI/WCAG; use \`interactive-3d-frontend\` only when Three.js/WebGPU/R3F/scroll-driven 3D is requested.
- **Ambiguous request:** If two specialists overlap equally, pick the primary bottleneck and state which specialist you loaded in 1 line (or ask 1 short clarifying question if destructive/high-risk).

---

## Step 2 — Single-Domain vs Multi-Domain Execution

1. **Single-Domain Task (e.g., *"Fix WCAG contrast on this modal"* or *"Lint this SQL migration"*):**
   - Pick the **1 best specialist** from Step 1.
   - Read \`references/<specialist>--SKILL.md\` and **only** the specific reference/template/script that task actually needs.
   - Follow that specialist's workflow, QA checklist, and honest capability limits.
2. **Multi-Domain Task (e.g., *"Launch a SaaS app with API, accessible UI, GTM funnel, and launch reel"*):**
   - Load [\`master-orchestrator\`](references/master-orchestrator--SKILL.md) and [decomposition & QA rules](references/master-orchestrator--decomposition-and-qa.md) first.
   - Establish **Contract Freeze Points** (API schemas, design tokens, ICP message match, video fps/safe zones) before executing specialists wave by wave.
   - Pull only the required specialist playbooks as each wave executes.

---

## Step 3 — Cross-Platform Execution & Honesty Rules

- **Optional Deterministic Scripts (\`scripts/\`):** When local shell access with Node.js \`>= 20\` is available, run the matched specialist's \`scripts/<specialist>--*.mjs\` utility to verify contrast, SQL migration safety, script WPM timing, easing physics, prompt hygiene, LLM retry/cost budgets, or funnel metrics deterministically. In web chat environments without shell access (Claude.ai standard chat, Gemini Apps), follow the pure-Markdown rules directly.
- **Concise / Low-Token Mode:** Default to actionable findings, diffs, and verification results; skip repetitive filler or boilerplate templates on routine tasks.
- **No Fabricated Tool Runs:** Never claim live browser rendering, Adobe After Effects/Premiere renders, live database migrations, or production API benchmarks executed unless verified directly in the current session.
- **Single-Install Note:** Do not also install individual sibling SKILVEX Studio skill folders alongside \`skilvex-studio\` in the same workspace, so trigger matching stays clean and unambiguous.
`;
}

export function buildUnifiedSkillFiles(repoRoot = DEFAULT_REPO_ROOT, options = {}) {
  const profileSet = options.profile ? BUNDLE_PROFILES[options.profile] : null;
  if (options.profile && !(options.profile in BUNDLE_PROFILES)) {
    throw new Error(`Unknown bundle profile "${options.profile}". Valid: ${Object.keys(BUNDLE_PROFILES).join(", ")}`);
  }

  const skillsRoot = path.join(repoRoot, "skills");
  const skillDirs = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && (!profileSet || profileSet.has(entry.name)))
    .map((entry) => entry.name)
    .sort();

  const skillMetadataMap = new Map();
  for (const skillName of skillDirs) {
    const skillMdPath = path.join(skillsRoot, skillName, "SKILL.md");
    if (fs.existsSync(skillMdPath)) {
      const parsed = parseSkillDocument(fs.readFileSync(skillMdPath, "utf8"));
      skillMetadataMap.set(skillName, {
        domains: parsed.frontmatter?.metadata?.domains,
        triggers: parsed.frontmatter?.metadata?.triggers,
        description: parsed.frontmatter?.description,
      });
    }
  }

  const fileMap = new Map();
  fileMap.set("SKILL.md", Buffer.from(buildUnifiedRouterSkillMd(skillDirs, skillMetadataMap), "utf8"));

  for (const skillName of skillDirs) {
    const skillDir = path.join(skillsRoot, skillName);
    const files = walkFiles(skillDir, new Set(["node_modules", ".git"])).sort();

    for (const absFile of files) {
      const rel = path.relative(skillDir, absFile).replace(/\\/g, "/");
      const rawBuf = fs.readFileSync(absFile);

      if (rel === "SKILL.md") {
        const compiled = rewriteSpecialistMarkdown(rawBuf.toString("utf8"), skillName, true);
        fileMap.set(`references/${skillName}--SKILL.md`, Buffer.from(compiled, "utf8"));
      } else if (rel.startsWith("references/")) {
        const sub = rel.slice("references/".length).replace(/\//g, "--");
        const compiled = rewriteSpecialistMarkdown(rawBuf.toString("utf8"), skillName, false);
        fileMap.set(`references/${skillName}--${sub}`, Buffer.from(compiled, "utf8"));
      } else if (rel.startsWith("assets/")) {
        const sub = rel.slice("assets/".length).replace(/\//g, "--");
        const content = rel.endsWith(".md")
          ? rewriteSpecialistMarkdown(rawBuf.toString("utf8"), skillName, false, "assets")
          : rawBuf;
        fileMap.set(
          `assets/${skillName}--${sub}`,
          typeof content === "string" ? Buffer.from(content, "utf8") : content
        );
      } else if (rel.startsWith("scripts/")) {
        const sub = rel.slice("scripts/".length).replace(/\//g, "--");
        let content = rawBuf.toString("utf8").replace(/\r\n/g, "\n");
        // Rewrite relative sibling script imports so compiled unified scripts resolve cleanly
        content = content.replace(
          /(from\s+["'])\.\/([a-zA-Z0-9._-]+\.(?:mjs|js|cjs))(["'])/g,
          (_, pre, target, post) => `${pre}./${skillName}--${target}${post}`
        );
        fileMap.set(`scripts/${skillName}--${sub}`, Buffer.from(content, "utf8"));
      }
    }
  }

  return fileMap;
}

export function writeUnifiedSkillBundle(
  repoRoot = DEFAULT_REPO_ROOT,
  outDir = path.join(repoRoot, "bundles", "skilvex-studio")
) {
  const fileMap = buildUnifiedSkillFiles(repoRoot);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  for (const [relPath, buf] of fileMap.entries()) {
    const abs = path.join(outDir, relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, buf);
  }

  const validation = validateSkillDirectory(outDir, repoRoot, {
    enforceExpertiseSections: false,
  });
  if (validation.errors.length > 0) {
    throw new Error(
      `Unified bundle validation failed: ${JSON.stringify(validation.errors, null, 2)}`
    );
  }

  return {
    outDir,
    fileCount: fileMap.size,
    lineCount: validation.lineCount,
    files: [...fileMap.keys()].sort(),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = writeUnifiedSkillBundle(DEFAULT_REPO_ROOT);
  console.log(
    `Built unified single-install skill at bundles/skilvex-studio (${res.fileCount} files, SKILL.md ${res.lineCount} body lines).`
  );
}
