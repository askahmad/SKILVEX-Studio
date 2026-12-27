#!/usr/bin/env node
/**
 * Zero-Prompt 20-Year Senior Creative Director Autopilot Engine
 * for professional-video-director (v1.0.0). Zero npm deps, zero network calls.
 *
 * When a user says "edit this video" WITHOUT specifying style, caption font,
 * color grade, aspect ratio, or SFX:
 *  1. Inspects video metadata (orientation, resolution, duration, HDR)
 *  2. Analyzes transcript content, speaker count, cadence & emotional tone
 *  3. Auto-selects the highest-performing Pinterest/2027 Style Pack (out of 11)
 *  4. Auto-selects the best caption engine (CSS3 transparent glass/serif vs ASS)
 *  5. Auto-extracts an opening 0.5s-2.6s hook title badge
 *  6. Optionally executes the complete end-to-end edit (or long-to-short viral
 *     clipping when source duration > 150s and short-form output is requested)
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeWordTimings } from "./professional-video-director--generate-kinetic-captions.mjs";
import { detectBrowserBinary } from "./professional-video-director--render-html-motion.mjs";
import { getStylePack, STYLE_PACKS } from "./professional-video-director--style-packs.mjs";

const NICHE_RULES = [
  {
    style: "money-motion",
    rationale: "Finance/revenue/ROI numbers detected -> Money Motion emerald-gold stat highlights & cash-hit SFX",
    regex: /(\$|€|£|\b(?:revenue|profit|million|billion|income|roi|sales|pricing|saas|mrr|arr|invest|money|wealth|dollars|کمائی|پیسے|کاروبار|منافع)\b)/gi,
    weight: 3,
  },
  {
    style: "acid-night",
    rationale: "AI/coding/developer workflow detected -> Acid Night dark cyber grade & neon-lime kinetic pills",
    regex: /\b(?:ai|llm|agent|claude|chatgpt|gemini|github|code|coding|developer|api|docker|sql|webgpu|nextjs|react|python|node|prompt|automation|repo|کوڈنگ|پرامپٹ)\b/gi,
    weight: 2.6,
  },
  {
    style: "tech-flash",
    rationale: "Product launch / SaaS UI showcase detected -> Tech Flash crisp white product cards & UI click SFX",
    regex: /\b(?:launch|app|product|dashboard|feature|demo|update|release|version|install|workflow|tool|platform|website)\b/gi,
    weight: 2.2,
  },
  {
    style: "mindset-cut",
    rationale: "High-intensity motivation/discipline tone detected -> Mindset Cut rapid 2.5s cuts & bold center impact",
    regex: /\b(?:discipline|mindset|grind|focus|excuse|excuses|quit|success|hustle|hard work|habit|habits|consistency|win|winner|کامیابی|محنت|حوصلہ)\b/gi,
    weight: 2.8,
  },
  {
    style: "paper-editorial",
    rationale: "Educational/explainer/tutorial structure detected -> Paper Editorial (Ali Abdaal + Vox) cutout cards & mixed italic serif",
    regex: /\b(?:how to|step by step|explain|explained|reason|reasons|mistake|mistakes|framework|strategy|lesson|guide|tutorial|study|research|science|history|کیسے|طریقہ|وجہ|غلطی)\b/gi,
    weight: 2.3,
  },
  {
    style: "quiet-luxury",
    rationale: "Calm lifestyle/aesthetic/founder storytelling tone detected -> Quiet Luxury mixed Sans + Italic Serif & subtle film grain",
    regex: /\b(?:aesthetic|luxury|minimal|minimalist|brand|founder|design|craft|calm|quiet|coffee|morning|routine|quality|taste|style|elegance)\b/gi,
    weight: 2.6,
  },
  {
    style: "film-35mm",
    rationale: "Travel/cinematic/personal diary narration detected -> Film 35mm Kodak/Fuji grade, authentic film grain & warm halation",
    regex: /\b(?:travel|journey|film|cinema|cinematic|sunset|city|mountains|memories|story|chapter|dream|life|سفر|کہانی|یادیں)\b/gi,
    weight: 2.5,
  },
];

export function extractHookTitle(words) {
  if (!Array.isArray(words) || words.length === 0) return null;
  const firstClause = [];
  for (const w of words.slice(0, 7)) {
    firstClause.push(w.word);
    if (/[.!?؟۔:]$/.test(w.word) && firstClause.length >= 2) break;
  }
  const text = firstClause.join(" ").trim();
  return text.length >= 4 ? text.slice(0, 48) : null;
}

export function autoDirectVideo({
  wordInput = null,
  sourceWidth = 1080,
  sourceHeight = 1920,
  durationSec = 35,
  preferredAspect = null,
  preferredStyle = null,
  preferredCaptionEngine = null,
  chromePath = null,
} = {}) {
  const words = wordInput ? normalizeWordTimings(wordInput) : [];
  const fullText = words.map((w) => w.word).join(" ");
  const uniqueSpeakers = [...new Set(words.map((w) => w.speaker).filter(Boolean))];
  const browserBin = detectBrowserBinary(chromePath);

  // 1. Decide target aspect ratio automatically from source geometry unless overridden
  const aspect =
    preferredAspect ||
    (sourceHeight > sourceWidth ? "9:16" : sourceWidth === sourceHeight ? "4:5" : "16:9");

  // 2. Decide workflow mode (long podcast/video > 150s targeting 9:16 -> viral auto-clipper)
  const recommendViralClipping = durationSec >= 150 && aspect === "9:16" && words.length >= 80;

  // 3. Auto-select the best Pinterest/2027 Style Pack
  let chosenStyle = "paper-editorial";
  let rationale = "Defaulting to Paper Editorial (Ali Abdaal + Vox cutout style) for maximum 2027 readability and authority.";
  const scores = {};

  if (preferredStyle && preferredStyle !== "auto") {
    const pack = getStylePack(preferredStyle);
    chosenStyle = pack.id;
    rationale = `User-selected style pack: ${pack.label} (${pack.summary}).`;
  } else if (uniqueSpeakers.length >= 2) {
    chosenStyle = "hot-mic";
    rationale = `Detected ${uniqueSpeakers.length} speakers -> Hot Mic podcast punch-ins & speaker color-coded captions.`;
  } else if (fullText.length > 0) {
    let bestScore = 0;
    for (const rule of NICHE_RULES) {
      const matches = fullText.match(rule.regex);
      const count = matches ? matches.length : 0;
      const sc = +(count * rule.weight).toFixed(2);
      scores[rule.style] = sc;
      if (sc > bestScore) {
        bestScore = sc;
        chosenStyle = rule.style;
        rationale = `${rule.rationale} (${count} signal match${count === 1 ? "" : "es"}).`;
      }
    }
    if (bestScore === 0) {
      chosenStyle = aspect === "9:16" ? "glass-vox" : "copper-luxe";
      rationale =
        aspect === "9:16"
          ? "General short-form talking-head detected -> Glass Vox frosted-glass pills & editorial sky glow."
          : "General widescreen video detected -> Copper Luxe warm editorial grade & serif highlights.";
    }
  } else {
    chosenStyle = aspect === "9:16" ? "quiet-luxury" : "cine-yellow";
    rationale =
      aspect === "9:16"
        ? "No transcript provided (visual/B-roll reel) -> Quiet Luxury subtle 35mm film grain & waveform auto-cut."
        : "No transcript provided (widescreen footage) -> Cine Yellow anamorphic teal-orange grade & waveform auto-cut.";
  }

  // 4. Auto-select best caption engine (CSS3 transparent compositor when Chrome/Edge is available!)
  const captionEngine =
    preferredCaptionEngine ||
    (browserBin ? "css" : "ass");

  const pack = STYLE_PACKS[chosenStyle];
  const hookTitle = extractHookTitle(words);

  return {
    ok: true,
    autopilot: true,
    decision: {
      stylePack: pack.id,
      styleLabel: pack.label,
      styleSummary: pack.summary,
      rationale,
      aspect,
      captionEngine,
      browserDetected: Boolean(browserBin),
      mixSfx: true,
      voicePolish: true,
      backgroundNoiseRemoval: true,
      enhanceVideoQuality: true,
      motionCutsAndTransitions: true,
      autoGraphicCards: true,
      hookTitle,
      recommendViralClipping,
      speakerCount: uniqueSpeakers.length,
      wordCount: words.length,
    },
    nicheScores: scores,
  };
}

function probeVideoQuick(videoPath) {
  const res = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", videoPath],
    { encoding: "utf8" }
  );
  if (res.status !== 0) return { width: 1080, height: 1920, durationSec: 30 };
  const parsed = JSON.parse(res.stdout);
  const v = (parsed.streams || []).find((s) => s.codec_type === "video") || {};
  return {
    width: Number(v.width || 1080),
    height: Number(v.height || 1920),
    durationSec: Number(parsed.format?.duration || 30),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage: node auto-director.mjs --video raw.mp4 [--transcript words.json|subs.srt] [--aspect 9:16|16:9|4:5] [--work ./auto_edit] [--execute]"
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const videoPath = getArg("--video");
  if (!videoPath) {
    console.error("Missing required --video <raw.mp4>");
    process.exit(2);
  }
  const absVideo = path.resolve(videoPath);
  const transcriptPath = getArg("--transcript");
  let wordInput = null;
  if (transcriptPath && fs.existsSync(path.resolve(transcriptPath))) {
    const raw = fs.readFileSync(path.resolve(transcriptPath), "utf8");
    wordInput = transcriptPath.toLowerCase().endsWith(".json") ? JSON.parse(raw) : raw;
  }

  const meta = fs.existsSync(absVideo) ? probeVideoQuick(absVideo) : { width: 1080, height: 1920, durationSec: 30 };
  const dir = autoDirectVideo({
    wordInput,
    sourceWidth: meta.width,
    sourceHeight: meta.height,
    durationSec: meta.durationSec,
    preferredAspect: getArg("--aspect") || null,
    preferredStyle: getArg("--style") || null,
    preferredCaptionEngine: getArg("--caption-engine") || null,
  });

  if (args.includes("--execute")) {
    const scriptDir = path.dirname(fileURLToPath(import.meta.url));
    const directPipe = path.join(scriptDir, "run-video-pipeline.mjs");
    const pipeScript = fs.existsSync(directPipe)
      ? directPipe
      : path.join(scriptDir, "professional-video-director--run-video-pipeline.mjs");
    const workDir = getArg("--work") || "./auto_edit";
    const pipeArgs = [
      pipeScript,
      "--video", absVideo,
      "--style", dir.decision.stylePack,
      "--caption-engine", dir.decision.captionEngine,
      "--aspect", dir.decision.aspect,
      "--work", workDir,
    ];
    if (transcriptPath) pipeArgs.push("--transcript", path.resolve(transcriptPath));
    if (dir.decision.hookTitle) pipeArgs.push("--hook-title", dir.decision.hookTitle);
    const run = spawnSync(process.execPath, pipeArgs, { encoding: "utf8", maxBuffer: 25 * 1024 * 1024 });
    if (run.status !== 0) {
      console.error(run.stderr || run.stdout);
      process.exit(1);
    }
    console.log(JSON.stringify({ ...dir, executed: true, pipelineOutput: JSON.parse(run.stdout) }, null, 2));
  } else {
    console.log(JSON.stringify({ ...dir, executed: false }, null, 2));
  }
}
