import assert from "node:assert/strict";
import test from "node:test";
import { auditPromptTemplate } from "../skills/advanced-prompt-engineer/scripts/audit-prompt.mjs";
import { estimatePipelineBudget } from "../skills/ai-automation-engineer/scripts/estimate-pipeline-budget.mjs";
import { analyzeUnitEconomics, validateUtmParams } from "../skills/digital-marketing-strategist/scripts/funnel-metrics.mjs";
import { lintMigrationSql } from "../skills/fullstack-engineer/scripts/lint-migration.mjs";
import { analyzeBilingualScript, validateSrtSubtitles, validateUrduTypographyConfig } from "../skills/islamic-cartoon-producer/scripts/check-bilingual-timing.mjs";
import { checkMotionSpec } from "../skills/motion-graphics-expert/scripts/check-easing.mjs";
import { contrastRatio } from "../skills/premium-frontend-designer/scripts/check-contrast.mjs";
import { estimateScriptTiming } from "../skills/professional-video-director/scripts/calc-script-timing.mjs";
import { buildKineticCaptions } from "../skills/professional-video-director/scripts/generate-kinetic-captions.mjs";
import { analyzeDiffRisk } from "../skills/code-reviewer/scripts/review-diff-risk.mjs";
import { lintDockerfile } from "../skills/devops-cloud-architect/scripts/lint-dockerfile.mjs";
import { auditSecurityConfig } from "../skills/security-auditor/scripts/audit-security-config.mjs";
import { audit3dSourceCode, auditSceneBudget } from "../skills/interactive-3d-frontend/scripts/audit-3d-budget.mjs";

test("premium-frontend-designer contrast checker computes WCAG 2.2 AA/AAA ratios", () => {
  const high = contrastRatio("#0f172a", "#ffffff");
  assert.ok(high.ratio >= 15 && high.aaNormalText && high.aaaNormalText);

  const low = contrastRatio("#94a3b8", "#ffffff");
  assert.equal(low.aaNormalText, false);
});

test("fullstack-engineer migration linter catches destructive operations and float money", () => {
  const unsafe = lintMigrationSql("ALTER TABLE users RENAME COLUMN name TO full_name;\nCREATE TABLE t (amount FLOAT);");
  assert.equal(unsafe.safe, false);
  assert.ok(unsafe.findings.some((f) => f.rule === "destructive-rename-column"));
  assert.ok(unsafe.findings.some((f) => f.rule === "floating-point-money"));

  const safe = lintMigrationSql("ALTER TABLE users ADD COLUMN given_name TEXT;");
  assert.equal(safe.safe, true);
});

test("digital-marketing-strategist metrics helper computes gross-margin LTV and validates UTMs", () => {
  const econ = analyzeUnitEconomics({ arpu: 49, grossMargin: 0.8, monthlyChurn: 0.06, cac: 150 });
  assert.equal(econ.health, "healthy");
  assert.ok(econ.ltvCacRatio >= 3);

  const badUtm = validateUtmParams({ utm_source: "LinkedIn Ads", utm_medium: "cpc", utm_campaign: "q4" });
  assert.equal(badUtm.valid, false);
});

test("professional-video-director script timing helper ignores cues and flags overruns", () => {
  const res = estimateScriptTiming("[MCU] Hello world this is a concise launch test.", {
    wpm: 120,
    pauseSeconds: 2,
    targetSeconds: 10,
  });
  assert.equal(res.wordCount, 8);
  assert.equal(res.totalSeconds, 6);
  assert.equal(res.fitsTarget, true);
});

test("professional-video-director kinetic caption generator compiles ASS + Remotion JSON with safe zones and pivot words", () => {
  const whisperxSample = {
    segments: [
      {
        start: 0,
        end: 2.2,
        words: [
          { word: "Stop", start: 0.0, end: 0.35 },
          { word: "using", start: 0.36, end: 0.65 },
          { word: "boring", start: 0.66, end: 1.05 },
          { word: "captions", start: 1.06, end: 1.55 },
          { word: "in", start: 1.56, end: 1.75 },
          { word: "2027!", start: 1.76, end: 2.2 },
        ],
      },
    ],
  };

  const out = buildKineticCaptions(whisperxSample, {
    preset: "bold-punch",
    aspect: "9:16",
    keywords: ["captions"],
  });

  assert.equal(out.ok, true);
  assert.equal(out.wordCount, 6);
  assert.ok(out.phraseCount >= 2);
  assert.equal(out.safeZoneCleared, true);
  assert.ok(out.pivotWordsDetected.includes("Stop"));
  assert.ok(out.pivotWordsDetected.includes("2027!"));
  assert.ok(out.pivotWordsDetected.includes("captions"));
  assert.ok(out.ass.includes("PlayResX: 1080"));
  assert.ok(out.ass.includes("PlayResY: 1920"));
  assert.ok(out.ass.includes("Montserrat Black"));
  assert.ok(out.remotion.pages.length === out.phraseCount);
});

test("motion-graphics-expert easing validator rejects layout-thrashing CSS and slow exits", () => {
  const bad = checkMotionSpec({ enterMs: 200, exitMs: 300, properties: ["width", "transform"] });
  assert.equal(bad.valid, false);
  assert.equal(bad.issues.length, 2);

  const good = checkMotionSpec({ enterMs: 280, exitMs: 160, fps: 30, properties: ["transform", "opacity"] });
  assert.equal(good.valid, true);
  assert.equal(good.enterFrames, 8);
  assert.equal(good.exitFrames, 5);
});

test("advanced-prompt-engineer auditor catches missing strict object schema and volatile prefixes", () => {
  const res = auditPromptTemplate("Date: {{current_date}}\nRead untrusted ticket text.", {
    type: "object",
    properties: { category: { type: "string" } },
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.length === 1);
  assert.ok(res.warnings.length >= 2);
});

test("ai-automation-engineer budget estimator calculates worst-case retry amplification", () => {
  const budget = estimatePipelineBudget({
    steps: 4,
    maxStepsCap: 8,
    maxRetriesPerStep: 2,
    avgInputTokens: 1000,
    avgOutputTokens: 200,
  });
  assert.equal(budget.expectedTokens.input, 4000);
  assert.equal(budget.worstCaseTokens.input, 24000);
  assert.equal(budget.loopBounded, true);
});

test("islamic-cartoon-producer helper flags Roman Urdu, computes EN/UR expansion, and enforces Nastaliq RTL rules", () => {
  const romanCheck = analyzeBilingualScript({
    enText: "Wait Uncle, add one more apple!",
    urText: "Chacha jaan rukiye aik aur saib rakh dein",
  });
  assert.equal(romanCheck.romanUrduRisk, true);
  assert.ok(romanCheck.warnings.length >= 1);

  const properCheck = analyzeBilingualScript({
    enText: "Wait Uncle, add one more apple!",
    urText: "چچا جان، رکیے! پلڑا ہلکا ہے، ایک اور سیب رکھ دیں۔",
    sceneWindowSeconds: 3.0,
  });
  assert.equal(properCheck.romanUrduRisk, false);
  assert.ok(properCheck.urSeconds > properCheck.enSeconds);

  const badTypo = validateUrduTypographyConfig({
    fontFamily: "Noto Nastaliq Urdu",
    lineHeight: 1.15,
    dir: "ltr",
    splitChars: true,
  });
  assert.equal(badTypo.valid, false);
  assert.equal(badTypo.issues.length, 3);

  const goodTypo = validateUrduTypographyConfig({
    fontFamily: "Noto Nastaliq Urdu",
    lineHeight: 1.65,
    dir: "rtl",
    splitChars: false,
  });
  assert.equal(goodTypo.valid, true);

  const validSrt = [
    "1",
    "00:00:00,500 --> 00:00:05,200",
    "چچا جان، ذرا رکیے! پلڑا تھوڑا ہلکا ہے—",
    "ایک اور سیب رکھ دیں۔",
    "",
    "2",
    "00:00:05,600 --> 00:00:09,600",
    "اَلْحَمْدُ لِلّٰهِ، سچائی ہمیشہ برکت لاتا ہے۔",
  ].join("\n");
  const goodSrtRes = validateSrtSubtitles(validSrt, { lang: "ur" });
  assert.equal(goodSrtRes.valid, true);
  assert.equal(goodSrtRes.cueCount, 2);

  const badSrt = [
    "1",
    "00:00:00,500 --> 00:00:03,000",
    "Chacha jaan wait!",
    "",
    "2",
    "00:00:02,000 --> 00:00:04,000",
    "سیب رکھ دیں",
  ].join("\n");
  const badSrtRes = validateSrtSubtitles(badSrt, { lang: "ur" });
  assert.equal(badSrtRes.valid, false);
  assert.ok(badSrtRes.errors.some((e) => e.includes("overlaps")));
  assert.ok(badSrtRes.errors.some((e) => e.includes("no native Urdu Unicode")));
});

test("code-reviewer diff risk analyzer flags debug leaks and missing tests", () => {
  const risky = analyzeDiffRisk({
    changedFiles: ["src/auth/login.ts"],
    diffText: "+console.log(userToken);\n+return true;",
  });
  assert.equal(risky.ok, false);
  assert.equal(risky.riskLevel, "high");
  assert.ok(risky.findings.some((f) => f.rule === "debug-artifact-in-diff"));
});

test("devops-cloud-architect Dockerfile linter catches :latest, root user, and hardcoded secrets", () => {
  const unsafe = lintDockerfile("FROM node:latest\nENV API_KEY=secret123\nCOPY . .\nCMD [\"node\", \"index.js\"]");
  assert.equal(unsafe.safe, false);
  assert.ok(unsafe.findings.some((f) => f.rule === "unpinned-base-image"));
  assert.ok(unsafe.findings.some((f) => f.rule === "missing-non-root-user"));
  assert.ok(unsafe.findings.some((f) => f.rule === "hardcoded-secret-in-layer"));

  const safe = lintDockerfile("FROM node:22-alpine\nUSER node\nHEALTHCHECK CMD node -e \"process.exit(0)\"\nCMD [\"node\", \"index.js\"]");
  assert.equal(safe.safe, true);
});

test("security-auditor config auditor flags wildcard CORS with credentials and unpinned JWT", () => {
  const unsafe = auditSecurityConfig({
    cors: { origin: "*", credentials: true },
    cookie: { httpOnly: false, secure: false },
    jwt: { algorithms: [] },
  });
  assert.equal(unsafe.ok, false);
  assert.ok(unsafe.findings.some((f) => f.rule === "wildcard-cors-with-credentials"));
  assert.ok(unsafe.findings.some((f) => f.rule === "cookie-missing-httponly"));
  assert.ok(unsafe.findings.some((f) => f.rule === "jwt-missing-algorithm-allowlist"));
});

test("interactive-3d-frontend auditor catches mobile VRAM/4K PNG bloat and WebGPU/TSL anti-patterns", () => {
  const badBudget = auditSceneBudget({
    tier: "mobile",
    drawCalls: 85,
    triangles: 140_000,
    dpr: 3,
    textures: [{ name: "hero_albedo", width: 4096, height: 4096, format: "png" }],
  });
  assert.equal(badBudget.ok, false);
  assert.ok(badBudget.findings.some((f) => f.rule === "uncompressed-high-res-texture"));
  assert.ok(badBudget.findings.some((f) => f.rule === "draw-call-budget-exceeded"));
  assert.ok(badBudget.findings.some((f) => f.rule === "excessive-dpr"));

  const goodBudget = auditSceneBudget({
    tier: "mobile",
    drawCalls: 28,
    triangles: 45_000,
    dpr: 1.5,
    payloadMb: 1.1,
    textures: [{ name: "hero_albedo", width: 2048, height: 2048, format: "ktx2" }],
  });
  assert.equal(goodBudget.ok, true);

  const badCode = audit3dSourceCode(`
    import * as CORE from "three";
    import * as THREE from "three/webgpu";
    const r = new THREE.WebGPURenderer();
    const m = new THREE.ShaderMaterial();
  `);
  assert.equal(badCode.ok, false);
  assert.ok(badCode.findings.some((f) => f.rule === "mixed-three-webgpu-imports"));
  assert.ok(badCode.findings.some((f) => f.rule === "missing-webgpu-init"));
  assert.ok(badCode.findings.some((f) => f.rule === "legacy-webgl-api-with-webgpu"));
});
