#!/usr/bin/env node
/**
 * Zero-Prompt 20-Year Senior Creative Director Autopilot Engine
 * for professional-video-director (v1.3.0). Zero npm deps, zero network calls.
 *
 * When a user says "edit this video" WITHOUT specifying style, caption font,
 * color grade, aspect ratio, or SFX:
 *  1. Inspects video metadata (orientation, resolution, duration, HDR)
 *  2. Analyzes transcript content, speaker count, cadence & emotional tone
 *  3. Auto-selects the highest-performing Pinterest/2027 Style Pack (out of 14)
 *  4. Auto-selects the best caption engine (CSS3 transparent glass/serif/stacked vs ASS)
 *  5. Auto-extracts an opening 0.5s-2.6s hook title badge & before/after showcase intent
 *  6. Optionally executes the complete end-to-end edit (plus optional Pinterest Raw-to-Edit
 *     Before/After showcase or long-to-short viral clipping when source > 150s)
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
  {
    style: "crimson-noir",
    rationale: "High-tension warning/problem/contrarian hook detected -> Crimson Noir dark studio grade, [REC] HUD & vivid red italic emphasis",
    regex: /\b(?:warning|stop doing|biggest mistake|nobody tells you|truth about|broken|nothing breaks|red flag|brutal|scam|exposed|خطرناک|حقیقت|خبردار)\b/gi,
    weight: 2.9,
  },
  {
    style: "cobalt-studio",
    rationale: "Creator branding/quality/content strategy hook detected -> Cobalt Studio electric blue glow & 3-tier stacked kinetic hierarchy",
    regex: /\b(?:personal brand|creator|content|editing|quality over quantity|audience|viral hook|retention|first step|algorithm|کنٹینٹ|ایڈیٹنگ)\b/gi,
    weight: 2.7,
  },
  {
    style: "amber-authority",
    rationale: "Experience/coaching/milestone proof detected -> Amber Authority warm golden studio grade & circular glowing stat emblems",
    regex: /\b(?:years creating|years experience|clients|agency|mentor|coaching|authority|portfolio|results|milestone|تجربہ|کلائنٹس|ایجنسی)\b/gi,
    weight: 2.8,
  },
];

const PROMPT_STYLE_SIGNALS = [
  {
    style: "money-motion",
    label: "Business / Earning / Finance",
    regex: /\b(?:money|business|finance|earning|profit|sales|million|crypto|trading|paisa|paisay|paise|kamai|business|karobar)\b|پیسے|کمائی|بزنس|کاروبار/i,
  },
  {
    style: "mindset-cut",
    label: "Motivation / Discipline / Gym",
    regex: /\b(?:motivation|motivational|mindset|discipline|gym|fitness|grind|hustle|inspirational|jazba|mehnat|kamyabi)\b|موٹیویشن|کامیابی|محنت/i,
  },
  {
    style: "hot-mic",
    label: "Podcast / Interview",
    regex: /\b(?:podcast|interview|guest|conversation|debate|talk show|baat cheet)\b|پوڈکاسٹ|انٹرویو/i,
  },
  {
    style: "acid-night",
    label: "AI / Tech / Coding / Viral Dark",
    regex: /\b(?:ai|coding|developer|tech|software|github|cyber|neon|dark look|dark style|gaming)\b|کوڈنگ|ٹیک/i,
  },
  {
    style: "tech-flash",
    label: "App / Product Demo / SaaS",
    regex: /\b(?:app|product|saas|website|demo|promo|launch|showcase|ad|commercial|ishtihar)\b|پرومو|ایپ|پروڈکٹ/i,
  },
  {
    style: "paper-editorial",
    label: "Tutorial / Educational / Explainer (Ali Abdaal / Vox)",
    regex: /\b(?:tutorial|explain|explainer|educational|course|lesson|teach|guide|tips|review|essay|samjhana|sikhana|ali abdaal|vox)\b|ٹیوٹوریل|سیکھنا|سمجھانا/i,
  },
  {
    style: "quiet-luxury",
    label: "Quiet Luxury / Aesthetic / Clean Lifestyle",
    regex: /\b(?:luxury|aesthetic|minimal|minimalist|clean|classy|elegant|lifestyle|fashion|brand|morning|vlog|sada|khubsurat)\b|ایستھیٹک|لگژری|خوبصورت/i,
  },
  {
    style: "film-35mm",
    label: "Cinematic / Travel / Film 35mm",
    regex: /\b(?:cinematic|film|movie|travel|vintage|retro|35mm|story|emotional|safar|kahani|vlog)\b|سنیماٹک|سفر|کہانی|فلم/i,
  },
  {
    style: "crimson-noir",
    label: "Crimson Noir / Dark Studio / REC HUD / Red Accent",
    regex: /\b(?:crimson|noir|dark studio|red accent|rec hud|viewfinder|podcast intro|alert card|horror|exposed|lal|surkh)\b|سرخ|ڈارک سٹوڈیو/i,
  },
  {
    style: "cobalt-studio",
    label: "Cobalt Studio / Blue Glow / Stacked Creator Edit",
    regex: /\b(?:cobalt|blue glow|electric blue|nexcut|stacked text|creator edit|personal brand|neela|blue studio)\b|نیلا/i,
  },
  {
    style: "amber-authority",
    label: "Amber Authority / Warm Golden Studio / Milestone Badge",
    regex: /\b(?:amber|golden badge|gold glow|warm studio|authority|coaching|agency reel|sunehri|golden)\b|سنہری/i,
  },
];

export function inferIntentFromPrompt(userPrompt = "") {
  const text = String(userPrompt || "").trim();
  if (!text) {
    return {
      workflowMode: "autopilot-edit",
      platform: null,
      inferredAspect: null,
      inferredStyle: null,
      styleReason: null,
      targetDurationSec: null,
      clipCount: null,
      wantsUrdu: false,
      wantsNoiseRemoval: true,
      wantsQualityBoost: true,
      wantsTransitions: true,
      wantsGraphicCards: true,
      wantsSfx: true,
      wantsTrendingCaptions: true,
      wantsBeforeAfterShowcase: false,
      plainSummary: "Full 7-feature autopilot edit (background noise removal, quality boost, motion cuts/transitions, graphic cards, SFX, trending CSS3 captions, -14 LUFS).",
    };
  }

  // 1. Infer platform & aspect ratio (English + Roman Urdu + Urdu)
  let platform = null;
  let inferredAspect = null;
  if (/\b(?:reel|reels|instagram|insta|tiktok|tik tok|short|shorts|yt shorts|vertical|9:16|9x16)\b|ریل|ٹک ٹاک|شارٹ/i.test(text)) {
    platform = /tiktok|tik tok|ٹک ٹاک/i.test(text) ? "tiktok" : /short|شارٹ/i.test(text) ? "youtube-shorts" : "instagram-reels";
    inferredAspect = "9:16";
  } else if (/\b(?:youtube|yt|widescreen|landscape|horizontal|16:9|16x9|long video)\b|یوٹیوب/i.test(text)) {
    platform = "youtube-long";
    inferredAspect = "16:9";
  } else if (/\b(?:linkedin|feed|4:5|4x5|portrait post)\b/i.test(text)) {
    platform = "linkedin-feed";
    inferredAspect = "4:5";
  }

  // 2. Infer workflow mode from plain-language goal
  let workflowMode = "autopilot-edit";
  if (/\b(?:viral clips|best clips|top \d+|podcast.*short|long.*short|nikal do|clips nikal|autoclip|highlights)\b|کلپس نکال|شارٹس نکال/i.test(text)) {
    workflowMode = "viral-clipper";
  } else if (/\b(?:no footage|without video|promo from scratch|motion graphic|html video|animated promo|video ni ha|footage nahi)\b|ویڈیو نہیں ہے/i.test(text)) {
    workflowMode = "html-motion-promo";
  } else if (/\b(?:merge|combine|montage|beat sync|beat par|jor do|multiple clips|b-roll clips|clips ko)\b|جوڑ دو|مونٹاج/i.test(text)) {
    workflowMode = "multi-clip-montage";
  } else if (/\b(?:only silence|sirf silence|sirf dead air|bina caption|without captions|no captions)\b/i.test(text)) {
    workflowMode = "waveform-auto-cut";
  }

  // 3. Extract requested clip count or target duration
  const clipCountMatch = text.match(/\b(?:top\s+)?(\d{1,2})\s*(?:viral\s+)?(?:clips?|shorts?|reels?)\b/i);
  const clipCount = clipCountMatch ? Math.min(15, Math.max(1, Number(clipCountMatch[1]))) : null;
  const durMatch = text.match(/\b(\d{2,3})\s*(?:sec|secs|seconds|second|s\b|سیکنڈ)/i);
  const targetDurationSec = durMatch ? Number(durMatch[1]) : null;

  // 4. Infer style from plain-language mood/goal
  let inferredStyle = null;
  let styleReason = null;
  for (const sig of PROMPT_STYLE_SIGNALS) {
    if (sig.regex.test(text)) {
      inferredStyle = sig.style;
      styleReason = `Prompt intent matched "${sig.label}" -> ${sig.style}`;
      break;
    }
  }

  // 5. Language & explicit feature hints
  const wantsUrdu = /\b(?:urdu|nastaliq|pakistan)\b|[\u0600-\u06FF]/i.test(text);
  const noCaptions = /\b(?:no captions|without captions|bina caption)\b/i.test(text);
  const wantsBeforeAfterShowcase = /\b(?:raw to edit|raw vs edit|before\s*(?:and|&|\/|vs)?\s*after|transformation reel|portfolio showcase|comparison reel|pehle aur baad)\b|پہلے اور بعد/i.test(text);

  return {
    workflowMode,
    platform,
    inferredAspect,
    inferredStyle,
    styleReason,
    targetDurationSec,
    clipCount,
    wantsUrdu,
    wantsNoiseRemoval: true,
    wantsQualityBoost: true,
    wantsTransitions: true,
    wantsGraphicCards: !noCaptions,
    wantsSfx: true,
    wantsTrendingCaptions: !noCaptions,
    wantsBeforeAfterShowcase,
    plainSummary: `Understood goal: ${workflowMode}${platform ? ` for ${platform}` : ""} (${inferredAspect || "auto-aspect"})${inferredStyle ? ` in ${inferredStyle} style` : " with transcript-matched style"}${wantsBeforeAfterShowcase ? " + Pinterest Raw-to-Edit Before/After showcase" : ""} + noise removal, quality boost, transitions, graphic cards, SFX & trending captions.`,
  };
}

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
  userPrompt = "",
  wordInput = null,
  sourceWidth = 1080,
  sourceHeight = 1920,
  durationSec = 35,
  preferredAspect = null,
  preferredStyle = null,
  preferredCaptionEngine = null,
  chromePath = null,
} = {}) {
  const intent = inferIntentFromPrompt(userPrompt);
  const words = wordInput ? normalizeWordTimings(wordInput) : [];
  const fullText = words.map((w) => w.word).join(" ");
  const uniqueSpeakers = [...new Set(words.map((w) => w.speaker).filter(Boolean))];
  const browserBin = detectBrowserBinary(chromePath);

  // 1. Decide target aspect ratio automatically (explicit flag -> prompt intent -> source geometry)
  const aspect =
    preferredAspect ||
    intent.inferredAspect ||
    (sourceHeight > sourceWidth ? "9:16" : sourceWidth === sourceHeight ? "4:5" : "16:9");

  // 2. Decide workflow mode (prompt intent OR long podcast/video > 150s targeting 9:16 -> viral auto-clipper)
  const recommendViralClipping =
    intent.workflowMode === "viral-clipper" ||
    (durationSec >= 150 && aspect === "9:16" && words.length >= 80);
  const workflowMode = recommendViralClipping ? "viral-clipper" : intent.workflowMode;

  // 3. Auto-select the best Pinterest/2027 Style Pack (explicit flag -> transcript niche -> prompt mood -> smart default)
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
  } else {
    let bestScore = 0;
    if (fullText.length > 0) {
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
    }
    if (intent.inferredStyle && bestScore < 5.0) {
      chosenStyle = intent.inferredStyle;
      rationale = intent.styleReason;
    } else if (bestScore === 0) {
      chosenStyle = aspect === "9:16" ? "glass-vox" : "copper-luxe";
      rationale =
        aspect === "9:16"
          ? "General short-form talking-head detected -> Glass Vox frosted-glass pills & editorial sky glow."
          : "General widescreen video detected -> Copper Luxe warm editorial grade & serif highlights.";
    }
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
    intent,
    decision: {
      workflowMode,
      platform: intent.platform,
      stylePack: pack.id,
      styleLabel: pack.label,
      styleSummary: pack.summary,
      rationale,
      aspect,
      captionEngine,
      browserDetected: Boolean(browserBin),
      mixSfx: intent.wantsSfx,
      voicePolish: true,
      backgroundNoiseRemoval: intent.wantsNoiseRemoval,
      enhanceVideoQuality: intent.wantsQualityBoost,
      motionCutsAndTransitions: intent.wantsTransitions,
      autoGraphicCards: intent.wantsGraphicCards,
      beforeAfterShowcase: intent.wantsBeforeAfterShowcase,
      hookTitle,
      clipCount: intent.clipCount,
      targetDurationSec: intent.targetDurationSec,
      wantsUrdu: intent.wantsUrdu,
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
      'Usage: node auto-director.mjs --video raw.mp4 [--prompt "instagram reel bana do viral wali"] [--transcript words.json|subs.srt] [--aspect 9:16|16:9|4:5] [--work ./auto_edit] [--execute]'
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
    userPrompt: getArg("--prompt") || "",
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
    if (dir.decision.beforeAfterShowcase || args.includes("--before-after")) pipeArgs.push("--before-after");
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
