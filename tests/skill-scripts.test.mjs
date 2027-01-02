import assert from "node:assert/strict";
import test from "node:test";
import { auditPromptTemplate } from "../skills/advanced-prompt-engineer/scripts/audit-prompt.mjs";
import { estimatePipelineBudget } from "../skills/ai-automation-engineer/scripts/estimate-pipeline-budget.mjs";
import { analyzeUnitEconomics, auditMarketingCopy, validateUtmParams } from "../skills/digital-marketing-strategist/scripts/funnel-metrics.mjs";
import { auditHtmlSeoGeo, auditLlmsTxt, auditRobotsTxt, auditSitemapXml } from "../skills/digital-marketing-strategist/scripts/audit-seo-geo.mjs";
import { lintMigrationSql } from "../skills/fullstack-engineer/scripts/lint-migration.mjs";
import { auditFullstackSource } from "../skills/fullstack-engineer/scripts/audit-fullstack-code.mjs";
import { analyzeBilingualScript, validateSrtSubtitles, validateUrduTypographyConfig } from "../skills/islamic-cartoon-producer/scripts/check-bilingual-timing.mjs";
import { checkMotionSpec } from "../skills/motion-graphics-expert/scripts/check-easing.mjs";
import { contrastRatio } from "../skills/premium-frontend-designer/scripts/check-contrast.mjs";
import { estimateScriptTiming } from "../skills/professional-video-director/scripts/calc-script-timing.mjs";
import { buildKineticCaptions, escapeFfmpegFilterPath } from "../skills/professional-video-director/scripts/generate-kinetic-captions.mjs";
import { buildEditPlan } from "../skills/professional-video-director/scripts/plan-video-edit.mjs";
import { selectBestTakes } from "../skills/professional-video-director/scripts/select-best-takes.mjs";
import { buildLoudnormPass2Filter, buildReviewHtml, checkEnvironment, evaluateProbeReport, parseLoudnormJson } from "../skills/professional-video-director/scripts/verify-and-review.mjs";
import { remappedWordsForEditedTimeline, runVideoPipeline } from "../skills/professional-video-director/scripts/run-video-pipeline.mjs";
import { getStylePack, STYLE_PACK_NAMES } from "../skills/professional-video-director/scripts/style-packs.mjs";
import { extractViralClips } from "../skills/professional-video-director/scripts/extract-viral-clips.mjs";
import { buildMotionTemplateHtml, renderHtmlMotion } from "../skills/professional-video-director/scripts/render-html-motion.mjs";
import { buildFcpxml, buildWaveformCutPlan, parseSilenceDetectLog } from "../skills/professional-video-director/scripts/auto-cut-waveform.mjs";
import { compileTimelineSpec, generateBeatGrid } from "../skills/professional-video-director/scripts/compose-timeline.mjs";
import { buildCssCaptionOverlayHtml, burnCssCaptionsOverVideo } from "../skills/professional-video-director/scripts/render-css-captions.mjs";
import { buildBeforeAfterPlan, buildBeforeAfterShowcaseHtml, renderBeforeAfterVideo, SHOWCASE_THEME_NAMES } from "../skills/professional-video-director/scripts/render-before-after.mjs";
import { autoDirectVideo, inferIntentFromPrompt } from "../skills/professional-video-director/scripts/auto-director.mjs";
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

  const rlsAndIndex = lintMigrationSql("CREATE TABLE invoices (id UUID, org_id UUID);\nCREATE INDEX idx_org ON invoices(org_id);");
  assert.ok(rlsAndIndex.findings.some((f) => f.rule === "missing-rls-on-tenant-table"));
  assert.ok(rlsAndIndex.findings.some((f) => f.rule === "blocking-create-index"));

  const pgModern = lintMigrationSql(
    "CREATE TABLE orders (id BIGSERIAL PRIMARY KEY, customer_id BIGINT REFERENCES customers(id));\nALTER TABLE orders ADD COLUMN status TEXT NOT NULL;"
  );
  assert.equal(pgModern.safe, false);
  assert.ok(pgModern.findings.some((f) => f.rule === "legacy-serial-pk"));
  assert.ok(pgModern.findings.some((f) => f.rule === "missing-fk-index"));
  assert.ok(pgModern.findings.some((f) => f.rule === "not-null-without-default"));
});

test("fullstack-engineer code auditor catches Next.js Server Action, Auth, FastAPI async, and Playwright E2E hazards", () => {
  const httpCall = "fe" + "tch('https://example.com/api')";
  const badNextAction = `
    "use server";
    export async function updateBilling(orgId: string, email: string) {
      const key = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;
      const q = \`UPDATE orgs SET email = '\${email}' WHERE id = '\${orgId}'\`;
      await ${httpCall};
      return q;
    }
  `;
  const nextRes = auditFullstackSource(badNextAction, { filePath: "src/app/billing/actions.ts" });
  assert.equal(nextRes.ok, false);
  assert.ok(nextRes.findings.some((f) => f.rule === "server-action-missing-auth"));
  assert.ok(nextRes.findings.some((f) => f.rule === "server-action-missing-validation"));
  assert.ok(nextRes.findings.some((f) => f.rule === "secret-in-public-env"));
  assert.ok(nextRes.findings.some((f) => f.rule === "sql-string-interpolation"));
  assert.ok(nextRes.findings.some((f) => f.rule === "missing-outbound-timeout"));

  const badClientPage = `
    "use client";
    import { useEffect } from "react";
    export default function Page() {
      useEffect(() => { ${httpCall}; localStorage.setItem("access_token", "abc"); }, []);
      return null;
    }
  `;
  const pageRes = auditFullstackSource(badClientPage, { filePath: "src/app/dashboard/page.tsx" });
  assert.equal(pageRes.ok, false);
  assert.ok(pageRes.findings.some((f) => f.rule === "use-client-sprawl"));
  assert.ok(pageRes.findings.some((f) => f.rule === "client-useeffect-waterfall"));
  assert.ok(pageRes.findings.some((f) => f.rule === "token-in-web-storage"));

  const badFastApi = `
    import time, requests
    @router.get("/users")
    async def list_users():
        time.sleep(1)
        return requests.get("https://example.com").json()
  `;
  const pyRes = auditFullstackSource(badFastApi, { filePath: "app/routes/users.py" });
  assert.equal(pyRes.ok, false);
  assert.ok(pyRes.findings.some((f) => f.rule === "blocking-io-in-async-route"));
  assert.ok(pyRes.findings.some((f) => f.rule === "fastapi-missing-response-model"));

  const badPw = `
    import { test, expect } from "@playwright/test";
    test("checkout", async ({ page }) => {
      await page.waitForTimeout(3000);
      await page.locator("div > ul > li:nth-child(2)").click();
    });
  `;
  const pwRes = auditFullstackSource(badPw, { filePath: "e2e/checkout.spec.ts" });
  assert.equal(pwRes.ok, false);
  assert.ok(pwRes.findings.some((f) => f.rule === "playwright-hard-sleep"));
  assert.ok(pwRes.findings.some((f) => f.rule === "playwright-brittle-selector"));

  const cleanAction = `
    "use server";
    import { z } from "zod";
    const schema = z.object({ email: z.string().email() });
    export async function updateEmail(input: unknown) {
      const session = await getSession();
      if (!session) throw new Error("Unauthorized");
      const parsed = schema.safeParse(input);
      if (!parsed.success) return { ok: false };
      return { ok: true };
    }
  `;
  const cleanRes = auditFullstackSource(cleanAction, { filePath: "src/app/billing/actions.ts" });
  assert.equal(cleanRes.ok, true);
  assert.equal(cleanRes.score, 100);
});

test("digital-marketing-strategist metrics helper computes gross-margin LTV, validates UTMs, and catches AI slop", () => {
  const econ = analyzeUnitEconomics({ arpu: 49, grossMargin: 0.8, monthlyChurn: 0.06, cac: 150 });
  assert.equal(econ.health, "healthy");
  assert.ok(econ.ltvCacRatio >= 3);

  const badUtm = validateUtmParams({ utm_source: "LinkedIn Ads", utm_medium: "cpc", utm_campaign: "q4" });
  assert.equal(badUtm.valid, false);

  const sloppy = auditMarketingCopy("Delve into our revolutionary AI-powered game-changer to unlock seamless synergy.");
  assert.equal(sloppy.clean, false);
  assert.ok(sloppy.matchedSlop.length >= 2);

  const crisp = auditMarketingCopy("Cut CI build times by 62% in 10 mins with zero config drift.");
  assert.equal(crisp.clean, true);
  assert.equal(crisp.hasConcreteNumber, true);
});

test("digital-marketing-strategist offline SEO & GEO/AEO auditor validates HTML, JSON-LD, robots.txt, sitemap.xml, and llms.txt", () => {
  const badHtml = `<html><head><title>Short</title><link rel="canonical" href="/rel"><script type="application/ld+json">{bad json}</script></head><body><img src="a.png"><h3>Skipped</h3></body></html>`;
  const badRes = auditHtmlSeoGeo(badHtml);
  assert.equal(badRes.ok, false);
  assert.ok(badRes.findings.some((f) => f.rule === "missing-h1"));
  assert.ok(badRes.findings.some((f) => f.rule === "relative-canonical"));
  assert.ok(badRes.findings.some((f) => f.rule === "img-missing-alt"));
  assert.ok(badRes.findings.some((f) => f.rule === "jsonld-invalid-json"));

  const filler = "Deterministic technical SEO and GEO workflows improve crawlability and AI search citations. ".repeat(30);
  const goodHtml = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>SKILVEX Studio — Production Agent Skills Ecosystem</title><meta name="description" content="Open-source SKILL.md agent skills ecosystem with 13 specialists, offline Node.js engines, and technical SEO + GEO auditing for modern teams."><link rel="canonical" href="https://example.com/skilvex"><meta property="og:title" content="SKILVEX"><meta property="og:description" content="Agent skills"><meta property="og:image" content="https://example.com/og.png"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"SKILVEX Studio","applicationCategory":"DeveloperApplication"}</script></head><body><h1>SKILVEX Studio Agent Skills</h1><h2>How does SKILVEX cut build times by 62%?</h2><p>${filler}</p><table><tr><th>Metric</th><th>Value</th></tr><tr><td>Tests</td><td>44/44</td></tr></table><img src="hero.png" alt="SKILVEX architecture" width="1200" height="630"></body></html>`;
  const goodRes = auditHtmlSeoGeo(goodHtml);
  assert.equal(goodRes.ok, true);
  assert.ok(goodRes.seoScore >= 95);
  assert.ok(goodRes.geoScore >= 95);
  assert.deepEqual(goodRes.summary.jsonLdTypes, ["SoftwareApplication"]);

  const badRobots = auditRobotsTxt("User-agent: *\nDisallow: /\nUser-agent: OAI-SearchBot\nDisallow: /");
  assert.equal(badRobots.ok, false);
  assert.ok(badRobots.findings.some((f) => f.rule === "robots-blocks-entire-site"));
  assert.ok(badRobots.blockedAiBots.includes("OAI-SearchBot"));

  const goodRobots = auditRobotsTxt("User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml");
  assert.equal(goodRobots.ok, true);

  const badSitemap = auditSitemapXml("<urlset><url><loc>/relative</loc><lastmod>12/31/2026</lastmod></url></urlset>");
  assert.equal(badSitemap.ok, false);
  assert.ok(badSitemap.findings.some((f) => f.rule === "sitemap-non-absolute-url"));

  const goodSitemap = auditSitemapXml("<urlset><url><loc>https://example.com/</loc><lastmod>2026-12-31</lastmod></url></urlset>");
  assert.equal(goodSitemap.ok, true);

  const goodLlms = auditLlmsTxt("# SKILVEX Studio\n> Open-source Agent Skills ecosystem.\n## Docs\n- [Guide](https://example.com/docs): Full guide\n");
  assert.equal(goodLlms.ok, true);
  assert.equal(goodLlms.linkCount, 1);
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

test("professional-video-director captions support karaoke \\kf, fixes, em-dash strip, RTL safety, and Windows escaping", () => {
  const sample = {
    segments: [
      {
        start: 0,
        end: 2.0,
        words: [
          { word: "cloud—", start: 0.0, end: 0.4, score: 0.5 },
          { word: "scale", start: 0.42, end: 0.85, score: 0.95 },
          { word: "edits", start: 0.87, end: 1.35, score: 0.98 },
          { word: "fast", start: 1.37, end: 1.8, score: 0.97 },
        ],
      },
    ],
  };

  const karaoke = buildKineticCaptions(sample, {
    preset: "karaoke-glow",
    aspect: "9:16",
    fixes: { cloud: "Claude", scale: "skill" },
    assPath: "C:\\reels\\captions.ass",
  });

  assert.equal(karaoke.ok, true);
  assert.equal(karaoke.fixesApplied, 2);
  assert.ok(karaoke.ass.includes("\\kf"));
  assert.ok(!karaoke.ass.includes("\u2014")); // em-dash stripped
  assert.ok(karaoke.remotion.captions[0].text === "CLAUDE");
  assert.ok(karaoke.remotion.captions[1].text === " SKILL"); // leading space preserved for white-space: pre
  assert.ok(karaoke.warnings.some((w) => w.includes("low-confidence")));
  assert.equal(escapeFfmpegFilterPath("C:\\reels\\captions.ass"), "C\\:/reels/captions.ass");
  assert.ok(karaoke.ffmpegCommand.includes("C\\:/reels/captions.ass"));

  const rtl = buildKineticCaptions(
    [{ word: "سچائی", start: 0, end: 0.6 }, { word: "ہمیشہ", start: 0.62, end: 1.2 }],
    { preset: "bold-punch", aspect: "9:16" }
  );
  assert.equal(rtl.rtl, true);
  assert.equal(rtl.fontName, "Noto Nastaliq Urdu");
  assert.ok(rtl.warnings.some((w) => w.includes("RTL/Arabic-script")));
});

test("professional-video-director edit planner trims dead air/fillers, emits punch-ins, FFmpeg filter_complex, and OTIO", () => {
  const words = [
    { word: "Stop", start: 0.0, end: 0.3 },
    { word: "um", start: 0.35, end: 0.55 },
    { word: "losing", start: 0.6, end: 1.0 },
    { word: "viewers", start: 1.02, end: 1.45 },
    // 1.5s dead air gap -> should collapse
    { word: "Use", start: 2.95, end: 3.2 },
    { word: "5", start: 3.22, end: 3.45 },
    { word: "pro", start: 3.47, end: 3.75 },
    { word: "cuts", start: 3.77, end: 4.1 },
    // 1.2s dead air gap past punchInEverySec
    { word: "right", start: 5.3, end: 5.6 },
    { word: "now", start: 5.62, end: 5.95 },
  ];

  const plan = buildEditPlan(words, {
    inputFile: "raw.mp4",
    outputFile: "final.mp4",
    aspect: "9:16",
    sourceWidth: 2160,
    sourceHeight: 3840,
    isHdr: true,
    punchInEverySec: 1.0,
  });

  assert.equal(plan.ok, true);
  assert.equal(plan.stats.removedFillerCount, 1);
  assert.ok(plan.stats.savedSeconds > 1.5);
  assert.equal(plan.stats.keepSegmentCount, 4); // filler removal also cuts the 0.30s gap after "Stop"
  assert.ok(plan.brollCues.some((c) => c.triggerWord === "5"));
  assert.ok(plan.sfxCues.length >= 1);
  assert.ok(plan.ffmpegCommand.includes("tonemap=tonemap=hable"));
  assert.ok(plan.ffmpegCommand.includes("afade=t=in:st=0:d=0.015"));
  assert.ok(plan.ffmpegCommand.includes("concat=n=4:v=1:a=1"));
  assert.equal(plan.otio.OTIO_SCHEMA, "Timeline.1");
  assert.equal(plan.otio.tracks.children[0].children.length, 4);
  assert.ok(plan.verifyCommands.length >= 2);
});

test("professional-video-director multi-take selector picks cleanest delivery and stitches words", () => {
  const res = selectBestTakes([
    {
      clip: "clip_01",
      transcript: [
        { word: "Your", start: 0.0, end: 0.25, confidence: 0.8 },
        { word: "um", start: 0.3, end: 0.55, confidence: 0.9 },
        { word: "CI", start: 0.6, end: 0.85, confidence: 0.7 },
        { word: "bill", start: 0.88, end: 1.15, confidence: 0.75 },
        { word: "bill", start: 1.18, end: 1.45, confidence: 0.7 },
        { word: "doubled.", start: 1.48, end: 1.9, confidence: 0.85 },
      ],
    },
    {
      clip: "clip_02",
      transcript: [
        { word: "Your", start: 0.0, end: 0.24, confidence: 0.98 },
        { word: "CI", start: 0.26, end: 0.52, confidence: 0.96 },
        { word: "bill", start: 0.55, end: 0.82, confidence: 0.97 },
        { word: "doubled.", start: 0.84, end: 1.3, confidence: 0.99 },
      ],
    },
  ]);

  assert.equal(res.ok, true);
  assert.equal(res.stats.uniqueLines, 1);
  assert.equal(res.stats.discardedRetakes, 1);
  assert.equal(res.selectedTakes[0].clip, "clip_02");
  assert.equal(res.rejectedTakes[0].clip, "clip_01");
  assert.equal(res.stitchedWords.length, 4);
});

test("professional-video-director supports speaker diarization, voice polish, color presets, music ducking, and procedural SFX", () => {
  const multi = [
    { word: "How", start: 0.0, end: 0.25, speaker: "SPEAKER_00" },
    { word: "fast?", start: 0.28, end: 0.6, speaker: "SPEAKER_00" },
    { word: "Ten", start: 0.7, end: 0.95, speaker: "SPEAKER_01" },
    { word: "times!", start: 0.98, end: 1.35, speaker: "SPEAKER_01" },
  ];

  const caps = buildKineticCaptions(multi, { preset: "editorial-kinetic", aspect: "9:16" });
  assert.equal(caps.speakerCount, 2);
  assert.ok(caps.remotion.pages.length >= 2);
  assert.notEqual(caps.speakerColors.SPEAKER_00, caps.speakerColors.SPEAKER_01);

  const plan = buildEditPlan(multi, {
    inputFile: "pod.mp4",
    outputFile: "pod_cut.mp4",
    musicFile: "bg.mp3",
    colorPreset: "warm-editorial",
    voicePolish: true,
    punchInEverySec: 99,
  });
  assert.equal(plan.stats.multiSpeaker, true);
  assert.equal(plan.stats.colorPreset, "warm-editorial");
  assert.equal(plan.stats.voicePolish, true);
  assert.ok(plan.ffmpegCommand.includes("colorbalance="));
  assert.ok(plan.ffmpegCommand.includes("highpass=f=85"));
  assert.ok(plan.ffmpegCommand.includes("afftdn="));
  assert.ok(plan.ffmpegCommand.includes("hqdn3d="));
  assert.ok(plan.musicDuckCommand.includes("sidechaincompress="));
  assert.ok(plan.proceduralSfxCommands["subtle-whoosh"].includes("lavfi"));
});

test("professional-video-director verifier parses loudnorm JSON, audits ffprobe, and renders safe-zone review HTML", () => {
  const log = `
  [Parsed_loudnorm_0 @ 0x1] {
    "input_i" : "-14.20",
    "input_tp" : "-1.50",
    "input_lra" : "8.10",
    "input_thresh" : "-24.50",
    "target_offset" : "0.20"
  }`;
  const ln = parseLoudnormJson(log);
  assert.equal(ln.ok, true);
  assert.equal(ln.withinWebTarget, true);
  const filter = buildLoudnormPass2Filter(ln.measured);
  assert.ok(filter.includes("measured_I=-14.2") && filter.includes("linear=true"));

  const badProbe = evaluateProbeReport({
    streams: [
      { codec_type: "video", codec_name: "h264", width: 1080, height: 1920, pix_fmt: "yuv422p", r_frame_rate: "30/1", duration: "10.0" },
      { codec_type: "audio", codec_name: "aac", sample_rate: "44100", channels: 2, duration: "10.4" },
    ],
  });
  assert.equal(badProbe.ok, false);
  assert.ok(badProbe.issues.some((i) => i.rule === "non-web-pix-fmt"));
  assert.ok(badProbe.issues.some((i) => i.rule === "av-duration-drift"));

  const html = buildReviewHtml({
    videoFile: "reel<test>.mp4",
    frames: [{ src: "qa_01.png", label: "Cut 1" }],
    aspect: "9:16",
    probeSummary: badProbe,
    loudnessSummary: ln,
  });
  assert.ok(html.includes("Toggle Safe-Zone Overlay"));
  assert.ok(html.includes("BOTTOM 450px"));
  assert.ok(!html.includes("reel<test>.mp4")); // XSS-escaped
  assert.ok(html.includes("reel&lt;test&gt;.mp4"));

  const env = checkEnvironment();
  assert.equal(typeof env.hasLocalTranscriber, "boolean");
  assert.equal(typeof env.ytDlp, "boolean");
  assert.equal(typeof env.remotionReady, "boolean");
  assert.equal(typeof env.hyperframesLocalReady, "boolean");
});

test("professional-video-director one-command pipeline dry-run and word timestamp remapping work cleanly", () => {
  const dry = runVideoPipeline({ videoPath: "raw.mp4", transcriptPath: "words.json", dryRun: true, aspect: "9:16" });
  assert.equal(dry.ok, true);
  assert.equal(dry.mode, "dry-run");
  assert.equal(dry.stages.length, 9);
  assert.ok(dry.manifest.outputs.finalMp4.endsWith("final_captioned.mp4"));

  const remapped = remappedWordsForEditedTimeline(
    [
      { sourceStart: 0.0, sourceEnd: 1.0, timelineStart: 0.0, timelineEnd: 1.0 },
      { sourceStart: 2.5, sourceEnd: 3.5, timelineStart: 1.0, timelineEnd: 2.0 },
    ],
    [
      { word: "Hello", start: 0.2, end: 0.6 },
      { word: "World", start: 2.7, end: 3.1 },
    ]
  );
  assert.equal(remapped.length, 2);
  assert.equal(remapped[0].start, 0.2);
  assert.equal(remapped[1].start, 1.2); // shifted tight onto edited timeline

  const styledDry = runVideoPipeline({
    videoPath: "raw.mp4",
    transcriptPath: "subs.srt",
    stylePack: "/acid-night",
    dryRun: true,
    aspect: "9:16",
  });
  assert.equal(styledDry.ok, true);
  assert.equal(styledDry.manifest.stylePack, "acid-night");
  assert.equal(styledDry.manifest.preset, "acid-night");
  assert.equal(styledDry.manifest.colorPreset, "acid-night");
  assert.equal(styledDry.manifest.mixSfx, true);
});

test("professional-video-director 14 Style Packs lock color, boxed pill ASS captions, pacing, and Urdu RTL safety", () => {
  assert.equal(STYLE_PACK_NAMES.length, 14);
  const acid = getStylePack("/acid-night");
  assert.equal(acid.id, "acid-night");
  assert.equal(acid.caption.borderStyle, 3);
  const lux = getStylePack("quiet-luxury");
  assert.equal(lux.htmlTheme.mixedSerifPivot, true);
  assert.ok(lux.colorFilter.includes("noise=alls=5"));
  const crimson = getStylePack("/crimson-noir");
  assert.equal(crimson.htmlTheme.recHud, true);
  assert.equal(crimson.htmlTheme.hudAlertCards, true);
  assert.equal(crimson.htmlTheme.stackedHierarchy, true);
  const cobalt = getStylePack("cobalt-studio");
  assert.equal(cobalt.htmlTheme.stackedHierarchy, true);
  const amber = getStylePack("amber-authority");
  assert.equal(amber.htmlTheme.circularStatBadge, true);

  const sample = [
    { word: "Stop", start: 0.0, end: 0.35 },
    { word: "wasting", start: 0.38, end: 0.8 },
    { word: "10", start: 0.82, end: 1.1 },
    { word: "hours!", start: 1.12, end: 1.6 },
  ];
  const caps = buildKineticCaptions(sample, {
    stylePack: "/glass-vox",
    aspect: "9:16",
    fontsDir: "C:\\fonts",
  });
  assert.equal(caps.ok, true);
  assert.equal(caps.preset, "glass-vox");
  assert.equal(caps.borderStyle, 3);
  assert.ok(caps.ffmpegCommand.includes("fontsdir='C\\:/fonts'"));

  const plan = buildEditPlan(sample, { stylePack: "/mindset-cut", aspect: "9:16" });
  assert.equal(plan.ok, true);
  assert.equal(plan.stats.stylePack, "mindset-cut");
  assert.equal(plan.stats.colorPreset, "mindset-cut");
  assert.equal(plan.stats.voicePolish, true);
});

test("professional-video-director viral auto-clipper ranks hook-heavy segments and avoids overlaps", () => {
  const words = [];
  let t = 0;
  const pushSentence = (text, speaker = "SPEAKER_00") => {
    for (const w of text.split(" ")) {
      words.push({ word: w, start: +(t).toFixed(2), end: +(t + 0.32).toFixed(2), speaker });
      t += 0.36;
    }
    t += 0.9;
  };
  // Segment 1: bland intro (~24s)
  for (let i = 0; i < 6; i++) {
    pushSentence("Today we are talking about general notes and background context here.");
  }
  // Segment 2: high-hook viral segment (~26s)
  pushSentence("Why do 90 percent of developers fail with AI prompts?", "SPEAKER_00");
  pushSentence("Stop copy-pasting broken text and watch this exact secret.", "SPEAKER_01");
  pushSentence("Our 14 offline engines cut 5 hours down to 60 seconds with zero bloat.", "SPEAKER_00");
  pushSentence("That is the real truth nobody tells you about production agents.", "SPEAKER_01");
  pushSentence("Ship 3x faster right now with zero dependencies.", "SPEAKER_00");
  pushSentence("Try it free today and double your output!", "SPEAKER_01");

  const res = extractViralClips(words, {
    videoFile: "podcast.mp4",
    topN: 2,
    minSec: 15,
    maxSec: 32,
    stylePack: "hot-mic",
  });
  assert.equal(res.ok, true);
  assert.ok(res.clips.length >= 1);
  assert.ok(res.clips[0].viralScore >= 65);
  assert.ok(res.clips[0].hookQuote.includes("Why") || res.clips[0].text.includes("Stop"));
  assert.equal(res.clips[0].remappedWords[0].start >= 0 && res.clips[0].remappedWords[0].start <= 0.5, true);
  assert.ok(res.clips[0].pipelineCommand.includes("--style hot-mic"));
});

test("professional-video-director HTML motion renderer generates Style Pack templates and dry-run plans", async () => {
  const html = buildMotionTemplateHtml({
    stylePack: "acid-night",
    aspect: "9:16",
    title: "SKILVEX Demo",
    rtl: true,
  });
  assert.ok(html.includes('dir="rtl"'));
  assert.ok(html.includes("Noto Nastaliq Urdu"));
  assert.ok(html.includes("window.__setTime"));
  assert.ok(html.includes("#a3e635"));

  const dry = await renderHtmlMotion({
    htmlPath: "index.html",
    outPath: "promo.mp4",
    aspect: "9:16",
    durationSec: 10,
    fps: 30,
    dryRun: true,
  });
  assert.equal(dry.ok, true);
  assert.equal(dry.mode, "dry-run");
  assert.equal(dry.totalFrames, 300);
});

test("professional-video-director waveform auto-cutter parses silencedetect logs and exports FCPXML v1.10", () => {
  const log = [
    "[silencedetect @ 0x1] silence_start: 1.500",
    "[silencedetect @ 0x1] silence_end: 3.100 | silence_duration: 1.600",
    "[silencedetect @ 0x1] silence_start: 5.000",
    "[silencedetect @ 0x1] silence_end: 6.200 | silence_duration: 1.200",
  ].join("\n");
  const { silences } = parseSilenceDetectLog(log);
  assert.equal(silences.length, 2);

  const plan = buildWaveformCutPlan({
    silences,
    totalDurationSec: 8.0,
    inputFile: "raw.mp4",
    stylePack: "hot-mic",
    aspect: "9:16",
  });
  assert.equal(plan.ok, true);
  assert.equal(plan.stats.silencesRemoved, 2);
  assert.ok(plan.stats.savedSeconds > 2.0);
  assert.ok(plan.fcpxml.includes('<fcpxml version="1.10">'));
  assert.ok(plan.fcpxml.includes("<spine>"));

  const xml = buildFcpxml({ projectName: "demo", inputFile: "raw.mp4", keepSegments: plan.keepSegments });
  assert.ok(xml.includes("FFVideoFormat1080x1920p30"));
});

test("professional-video-director timeline composer builds BPM beat grid, xfade transitions, speed ramps, and B-roll overlays", () => {
  const grid = generateBeatGrid({ bpm: 120, durationSec: 10, barsPerCut: 2 });
  assert.equal(grid.beatDurationSec, 0.5);
  assert.equal(grid.cutIntervalSec, 1.0);
  assert.equal(grid.beats.length, 10);

  const compiled = compileTimelineSpec({
    clips: [
      { file: "a.mp4", start: 0, end: 4, speed: 1.0 },
      { file: "b.mp4", start: 0, end: 6, speed: 2.5 },
    ],
    broll: [
      { file: "demo_ui.mp4", atSec: 1.5, durationSec: 2.0, mode: "pip" },
    ],
    transition: "smoothleft",
    transitionDurationSec: 0.4,
    bpm: 124,
    stylePack: "tech-flash",
    aspect: "9:16",
  });
  assert.equal(compiled.ok, true);
  assert.ok(compiled.filterComplex.includes("xfade=transition=smoothleft"));
  assert.ok(compiled.filterComplex.includes("acrossfade="));
  assert.ok(compiled.filterComplex.includes("atempo=2.0,atempo=1.2500"));
  assert.ok(compiled.filterComplex.includes("overlay=(W-w)/2:"));
  assert.ok(compiled.beatGrid.bpm === 124);
});

test("professional-video-director transparent CSS3 caption compositor builds Style Pack RGBA overlay and dry-run plan", async () => {
  const words = [
    { word: "Watch", start: 0.1, end: 0.5 },
    { word: "this", start: 0.52, end: 0.9 },
    { word: "10x", start: 0.95, end: 1.4 },
    { word: "upgrade!", start: 1.45, end: 2.0 },
  ];
  const ov = buildCssCaptionOverlayHtml(words, { stylePack: "glass-vox", aspect: "9:16" });
  assert.equal(ov.ok, true);
  assert.ok(ov.html.includes("background: transparent !important"));
  assert.ok(ov.html.includes("window.__setTime"));
  assert.ok(ov.html.includes("border-radius: 22px"));

  const dry = await burnCssCaptionsOverVideo({
    videoPath: "raw.mp4",
    wordInput: words,
    outPath: "css_out.mp4",
    stylePack: "acid-night",
    dryRun: true,
  });
  assert.equal(dry.ok, true);
  assert.equal(dry.mode, "dry-run");
  assert.equal(dry.stylePack, "acid-night");

  const paper = buildCssCaptionOverlayHtml(
    [
      { word: "Watch", start: 0.1, end: 0.5 },
      { word: "this", start: 0.52, end: 0.9 },
      { word: "we", start: 2.9, end: 3.2 },
      { word: "made", start: 3.22, end: 3.5 },
      { word: "$30,000", start: 3.55, end: 4.1 },
      { word: "fast!", start: 4.15, end: 4.6 },
    ],
    {
      stylePack: "money-motion",
      aspect: "9:16",
      hookTitle: "How We Scaled",
    }
  );
  assert.equal(paper.ok, true);
  assert.ok(paper.graphicCardCount >= 1);
  assert.ok(paper.html.includes("stat-card"));
  assert.ok(paper.html.includes("How We Scaled"));
  assert.ok(paper.html.includes("$30,000"));
});

test("professional-video-director zero-prompt auto-director selects ideal Style Pack automatically from content", () => {
  const techDir = autoDirectVideo({
    wordInput: [
      { word: "Build", start: 0, end: 0.3 },
      { word: "AI", start: 0.35, end: 0.6 },
      { word: "agents", start: 0.65, end: 1.0 },
      { word: "with", start: 1.05, end: 1.2 },
      { word: "GitHub", start: 1.25, end: 1.6 },
      { word: "code.", start: 1.65, end: 2.0 },
    ],
    sourceWidth: 1080,
    sourceHeight: 1920,
    durationSec: 32,
  });
  assert.equal(techDir.ok, true);
  assert.equal(techDir.decision.stylePack, "acid-night");
  assert.equal(techDir.decision.aspect, "9:16");
  assert.ok(techDir.decision.hookTitle.includes("Build AI"));

  const podDir = autoDirectVideo({
    wordInput: [
      { word: "Why", start: 0, end: 0.3, speaker: "SPEAKER_00" },
      { word: "now?", start: 0.35, end: 0.7, speaker: "SPEAKER_01" },
    ],
    sourceWidth: 1920,
    sourceHeight: 1080,
    durationSec: 200,
  });
  assert.equal(podDir.decision.stylePack, "hot-mic");
  assert.equal(podDir.decision.aspect, "16:9");

  const quietDir = autoDirectVideo({
    wordInput: [
      { word: "Morning", start: 0, end: 0.4 },
      { word: "coffee", start: 0.45, end: 0.8 },
      { word: "minimalist", start: 0.85, end: 1.3 },
      { word: "luxury", start: 1.35, end: 1.7 },
      { word: "routine.", start: 1.75, end: 2.2 },
    ],
    sourceWidth: 1080,
    sourceHeight: 1920,
    durationSec: 25,
  });
  assert.equal(quietDir.decision.stylePack, "quiet-luxury");

  // Multilingual beginner prompt intent inference (Roman Urdu + Urdu + English)
  const urPod = inferIntentFromPrompt("mere podcast se top 5 viral shorts nikal do tiktok k liye");
  assert.equal(urPod.workflowMode, "viral-clipper");
  assert.equal(urPod.inferredAspect, "9:16");
  assert.equal(urPod.inferredStyle, "hot-mic");
  assert.equal(urPod.clipCount, 5);

  const bizReel = autoDirectVideo({
    userPrompt: "instagram reel bana do business paisay wali million views chahiye 30 sec",
    sourceWidth: 1920,
    sourceHeight: 1080,
  });
  assert.equal(bizReel.decision.aspect, "9:16");
  assert.equal(bizReel.decision.stylePack, "money-motion");
  assert.equal(bizReel.decision.targetDurationSec, 30);
  assert.equal(bizReel.decision.backgroundNoiseRemoval, true);
  assert.equal(bizReel.decision.enhanceVideoQuality, true);

  const promoOnly = inferIntentFromPrompt("meri app ka promo bana do mere pass video ni ha");
  assert.equal(promoOnly.workflowMode, "html-motion-promo");
  assert.equal(promoOnly.inferredStyle, "tech-flash");

  // Pinterest Raw-to-Edit before/after showcase & new Style Pack intents
  const baIntent = inferIntentFromPrompt("raw to edit before after reel bana do crimson dark studio style mein");
  assert.equal(baIntent.wantsBeforeAfterShowcase, true);
  assert.equal(baIntent.inferredStyle, "crimson-noir");
  assert.equal(baIntent.inferredAspect, "9:16");

  const cobaltDir = autoDirectVideo({
    userPrompt: "cobalt blue glow creator edit reel",
    sourceWidth: 1080,
    sourceHeight: 1920,
  });
  assert.equal(cobaltDir.decision.stylePack, "cobalt-studio");

  const amberDir = autoDirectVideo({
    userPrompt: "golden badge warm studio authority reel",
    sourceWidth: 1080,
    sourceHeight: 1920,
  });
  assert.equal(amberDir.decision.stylePack, "amber-authority");
});

test("professional-video-director Pinterest raw-to-edit overlays (REC HUD, stacked hierarchy, circular badge) and Before/After showcase engine", async () => {
  const words = [
    { word: "I", start: 0.1, end: 0.25 },
    { word: "left", start: 0.28, end: 0.55 },
    { word: "$30,000", start: 0.6, end: 1.1 },
    { word: "behind.", start: 1.15, end: 1.6 },
    { word: "4-5", start: 3.1, end: 3.6 },
    { word: "years", start: 3.65, end: 4.1 },
    { word: "creating.", start: 4.15, end: 4.7 },
  ];

  const crimsonOv = buildCssCaptionOverlayHtml(words, { stylePack: "crimson-noir", aspect: "9:16" });
  assert.equal(crimsonOv.ok, true);
  assert.equal(crimsonOv.recHud, true);
  assert.equal(crimsonOv.stackedHierarchy, true);
  assert.equal(crimsonOv.hudAlertCards, true);
  assert.ok(crimsonOv.html.includes("rec-hud"));
  assert.ok(crimsonOv.html.includes("alert-hud"));
  assert.ok(crimsonOv.html.includes("stack-hero"));

  const amberOv = buildCssCaptionOverlayHtml(words, { stylePack: "amber-authority", aspect: "9:16" });
  assert.equal(amberOv.circularStatBadge, true);
  assert.ok(amberOv.html.includes("border-radius: 999px"));

  assert.equal(SHOWCASE_THEME_NAMES.length, 4);
  const htmlRes = buildBeforeAfterShowcaseHtml({
    stylePack: "crimson-noir",
    aspect: "9:16",
    labelBefore: "RAW",
    labelAfter: "PRO EDIT",
  });
  assert.equal(htmlRes.ok, true);
  assert.equal(htmlRes.theme, "dark-topo");
  assert.ok(htmlRes.html.includes("TIMELINE"));
  assert.ok(htmlRes.html.includes("window.__setMode"));
  assert.ok(htmlRes.html.includes("PRO EDIT"));

  const plan = buildBeforeAfterPlan({
    rawPath: "raw.mp4",
    editedPath: "final.mp4",
    stylePack: "cobalt-studio",
    audioMode: "switch",
    durationSec: 12,
  });
  assert.equal(plan.ok, true);
  assert.equal(plan.theme, "cobalt-glow");
  assert.ok(plan.filterComplex.includes("overlay=48:460"));
  assert.ok(plan.filterComplex.includes("overlay=444:310"));
  assert.ok(plan.filterComplex.includes("[a_raw][a_ed]concat=n=2:v=0:a=1[aout]"));

  const dryShowcase = await renderBeforeAfterVideo({
    rawPath: "raw.mp4",
    editedPath: "final.mp4",
    stylePack: "paper-editorial",
    dryRun: true,
  });
  assert.equal(dryShowcase.ok, true);
  assert.equal(dryShowcase.mode, "dry-run");
  assert.equal(dryShowcase.theme, "cream-paper");

  const pipeBa = runVideoPipeline({
    videoPath: "raw.mp4",
    transcriptPath: "words.json",
    stylePack: "crimson-noir",
    beforeAfter: true,
    dryRun: true,
  });
  assert.equal(pipeBa.manifest.beforeAfter, true);
  assert.ok(pipeBa.manifest.outputs.beforeAfterMp4.endsWith("before_after_showcase.mp4"));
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

test("code-reviewer diff risk analyzer flags debug leaks, skipped tests, empty catch, and missing tests", () => {
  const risky = analyzeDiffRisk({
    changedFiles: ["src/auth/login.ts"],
    diffText: "+console.log(userToken);\n+test.skip('auth', () => {});\n+try { run(); } catch {}\n+return true;",
  });
  assert.equal(risky.ok, false);
  assert.equal(risky.riskLevel, "high");
  assert.ok(risky.findings.some((f) => f.rule === "debug-artifact-in-diff"));
  assert.ok(risky.findings.some((f) => f.rule === "suppressed-test-or-typecheck"));
  assert.ok(risky.findings.some((f) => f.rule === "silent-empty-catch"));
});

test("devops-cloud-architect Dockerfile linter catches :latest, root user, remote ADD, and hardcoded secrets", () => {
  const unsafe = lintDockerfile("FROM node:latest\nADD https://example.com/a.tgz /app\nENV API_KEY=secret123\nRUN npm run build\nCOPY . .\nCMD [\"node\", \"index.js\"]");
  assert.equal(unsafe.safe, false);
  assert.ok(unsafe.findings.some((f) => f.rule === "unpinned-base-image"));
  assert.ok(unsafe.findings.some((f) => f.rule === "missing-non-root-user"));
  assert.ok(unsafe.findings.some((f) => f.rule === "hardcoded-secret-in-layer"));
  assert.ok(unsafe.findings.some((f) => f.rule === "unverified-remote-add"));
  assert.ok(unsafe.findings.some((f) => f.rule === "single-stage-build-detected"));

  const safe = lintDockerfile("FROM node:22-alpine\nUSER node\nHEALTHCHECK CMD node -e \"process.exit(0)\"\nCMD [\"node\", \"index.js\"]");
  assert.equal(safe.safe, true);
});

test("security-auditor config auditor flags wildcard CORS, unpinned JWT, disabled RLS, and client service_role leaks", () => {
  const unsafe = auditSecurityConfig({
    cors: { origin: "*", credentials: true },
    cookie: { httpOnly: false, secure: false },
    jwt: { algorithms: [] },
    headers: { csp: "default-src 'unsafe-eval'" },
    database: { rlsEnabled: false },
    clientEnv: { NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "x" },
  });
  assert.equal(unsafe.ok, false);
  assert.ok(unsafe.findings.some((f) => f.rule === "wildcard-cors-with-credentials"));
  assert.ok(unsafe.findings.some((f) => f.rule === "cookie-missing-httponly"));
  assert.ok(unsafe.findings.some((f) => f.rule === "jwt-missing-algorithm-allowlist"));
  assert.ok(unsafe.findings.some((f) => f.rule === "weak-or-missing-csp"));
  assert.ok(unsafe.findings.some((f) => f.rule === "database-rls-disabled"));
  assert.ok(unsafe.findings.some((f) => f.rule === "secret-exposed-in-client-env"));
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
    ScrollTrigger.create({ trigger: ".hero" });
    useFrame(() => { setProgress(1); });
  `);
  assert.equal(badCode.ok, false);
  assert.ok(badCode.findings.some((f) => f.rule === "mixed-three-webgpu-imports"));
  assert.ok(badCode.findings.some((f) => f.rule === "missing-webgpu-init"));
  assert.ok(badCode.findings.some((f) => f.rule === "legacy-webgl-api-with-webgpu"));
  assert.ok(badCode.findings.some((f) => f.rule === "gsap-missing-context-cleanup"));
  assert.ok(badCode.findings.some((f) => f.rule === "react-setstate-inside-useframe"));
});
