#!/usr/bin/env node
/**
 * One-command end-to-end local video editing pipeline for
 * professional-video-director. Zero npm dependencies, zero network calls.
 *
 * Ties together:
 *  1. Environment probe (ffmpeg + libass + ffprobe + optional whisperx)
 *  2. Source ffprobe inspection (width, height, fps, HDR HLG/PQ detection)
 *  3. Transcript input (existing words.json/subs.srt OR auto-run whisperx)
 *  4. Deterministic Cut Plan + OTIO + Voice Polish + Color Look + SFX cues
 *  5. Kinetic Captions (.ass + @remotion/captions Caption[] JSON)
 *  6. FFmpeg rough cut render (with micro-fades & HDR->Rec.709 tone-mapping)
 *  7. 2-pass linear loudnorm (-14 LUFS, -1.0 dBTP) + optional music ducking
 *  8. ASS kinetic caption burn-in (Windows/POSIX escaped libass path)
 *  9. Final-render ffprobe + loudnorm proof + QA PNG stills + review.html
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildWaveformCutPlan, detectSilencesWithFfmpeg } from "./professional-video-director--auto-cut-waveform.mjs";
import { autoDirectVideo } from "./professional-video-director--auto-director.mjs";
import { buildKineticCaptions, escapeFfmpegFilterPath, normalizeWordTimings } from "./professional-video-director--generate-kinetic-captions.mjs";
import {
  buildEditPlan,
  COLOR_PRESETS,
  VIDEO_QUALITY_ENHANCE_CHAIN,
  VIGNETTE_STYLE_PACKS,
  VOICE_POLISH_CHAIN,
} from "./professional-video-director--plan-video-edit.mjs";
import { getStylePack, STYLE_PACK_NAMES } from "./professional-video-director--style-packs.mjs";
import {
  buildLoudnormPass2Filter,
  buildReviewHtml,
  checkEnvironment,
  evaluateProbeReport,
  parseLoudnormJson,
} from "./professional-video-director--verify-and-review.mjs";

const SFX_LAVFI_RECIPES = {
  "subtle-whoosh": {
    src: "anoisesrc=color=pink:duration=0.28:sample_rate=48000",
    af: "bandpass=f=650:width_type=h:w=900,afade=t=in:st=0:d=0.14,afade=t=out:st=0.14:d=0.14,volume=-18dB",
  },
  "soft-pop": {
    src: "sine=frequency=420:duration=0.09:sample_rate=48000",
    af: "afade=t=in:st=0:d=0.008,afade=t=out:st=0.025:d=0.065,volume=-20dB",
  },
  "hook-hit": {
    src: "sine=frequency=95:duration=0.45:sample_rate=48000",
    af: "afade=t=in:st=0:d=0.01,afade=t=out:st=0.06:d=0.39,lowpass=f=220,volume=-16dB",
  },
  "ui-click": {
    src: "sine=frequency=1180:duration=0.045:sample_rate=48000",
    af: "afade=t=in:st=0:d=0.004,afade=t=out:st=0.012:d=0.033,volume=-21dB",
  },
  "cash-hit": {
    src: "sine=frequency=880:duration=0.16:sample_rate=48000",
    af: "afade=t=in:st=0:d=0.006,afade=t=out:st=0.03:d=0.13,volume=-18dB",
  },
};

function parseProbeMetrics(probeJson) {
  const streams = Array.isArray(probeJson?.streams) ? probeJson.streams : [];
  const video = streams.find((s) => s.codec_type === "video") || {};
  const transfer = String(video.color_transfer || "").toLowerCase();
  const isHdr = transfer === "arib-std-b67" || transfer === "smpte2084";
  let fps = 30;
  if (video.r_frame_rate) {
    const [n, d = 1] = String(video.r_frame_rate).split("/").map(Number);
    if (d > 0 && n > 0) fps = Math.round(n / d);
  }
  return {
    width: Number(video.width || 1080),
    height: Number(video.height || 1920),
    fps,
    isHdr,
    colorTransfer: transfer || "unknown",
  };
}

function runChecked(bin, args, stepName) {
  const res = spawnSync(bin, args, { encoding: "utf8", maxBuffer: 25 * 1024 * 1024 });
  if (res.error) {
    throw new Error(`${stepName} failed to launch "${bin}": ${res.error.message}`);
  }
  if (res.status !== 0) {
    const tail = String(res.stderr || res.stdout || "").split(/\r?\n/).slice(-15).join("\n");
    throw new Error(`${stepName} exited ${res.status}:\n${tail}`);
  }
  return res;
}

export function buildPipelineManifest({
  videoPath,
  transcriptPath = null,
  workDir = "./edit_work",
  aspect = "9:16",
  stylePack = null,
  userPrompt = "",
  preset = null,
  captionEngine = "ass",
  hookTitle = null,
  colorPreset = null,
  voicePolish = true,
  enhanceQuality = true,
  enableTransitions = true,
  mixSfx = null,
  fontsDir = null,
  musicPath = null,
  fixesPath = null,
  keywords = [],
  beforeAfter = false,
  dryRun = false,
} = {}) {
  const isAutoStyle = String(stylePack || "").trim().toLowerCase() === "auto";
  const pack = stylePack && !isAutoStyle ? getStylePack(stylePack) : null;
  const effPreset = preset || (pack ? pack.id : "bold-punch");
  const effColor = colorPreset || (pack ? pack.id : "clean-creator");
  const effMixSfx = mixSfx ?? Boolean(pack || isAutoStyle);
  const absVideo = path.resolve(videoPath);
  const absWork = path.resolve(workDir);
  const targetWidth = aspect === "16:9" ? 1920 : 1080;
  const targetHeight = aspect === "16:9" ? 1080 : aspect === "4:5" ? 1350 : 1920;

  return {
    videoPath: absVideo,
    transcriptPath: transcriptPath ? path.resolve(transcriptPath) : null,
    workDir: absWork,
    aspect,
    targetWidth,
    targetHeight,
    stylePack: isAutoStyle ? "auto" : pack ? pack.id : null,
    userPrompt,
    preset: effPreset,
    captionEngine,
    hookTitle,
    colorPreset: effColor,
    voicePolish,
    enhanceQuality,
    enableTransitions,
    mixSfx: effMixSfx,
    fontsDir: fontsDir ? path.resolve(fontsDir) : null,
    musicPath: musicPath ? path.resolve(musicPath) : null,
    fixesPath: fixesPath ? path.resolve(fixesPath) : null,
    keywords,
    beforeAfter: Boolean(beforeAfter),
    dryRun,
    outputs: {
      planJson: path.join(absWork, "plan.json"),
      timelineOtio: path.join(absWork, "timeline.otio"),
      timelineFcpxml: path.join(absWork, "timeline.fcpxml"),
      captionsAss: path.join(absWork, "captions.ass"),
      captionsRemotionJson: path.join(absWork, "captions.remotion.json"),
      roughMp4: path.join(absWork, "01_rough_cut.mp4"),
      sfxMixedMp4: path.join(absWork, "01b_sfx_mixed.mp4"),
      masteredMp4: path.join(absWork, "02_master_audio.mp4"),
      mixedMp4: path.join(absWork, "03_music_mixed.mp4"),
      finalMp4: path.join(absWork, "final_captioned.mp4"),
      beforeAfterMp4: path.join(absWork, "before_after_showcase.mp4"),
      reviewHtml: path.join(absWork, "review.html"),
    },
  };
}

export function remappedWordsForEditedTimeline(keepSegments, rawWords) {
  // Remap word timestamps from original source time -> tight edited timeline time
  const mapped = [];
  for (const seg of keepSegments) {
    for (const w of rawWords) {
      if (w.end <= seg.sourceStart || w.start >= seg.sourceEnd) continue;
      const clampedStart = Math.max(seg.sourceStart, w.start);
      const clampedEnd = Math.min(seg.sourceEnd, w.end);
      const outStart = +(seg.timelineStart + (clampedStart - seg.sourceStart)).toFixed(3);
      const outEnd = +(seg.timelineStart + Math.max(0.04, clampedEnd - seg.sourceStart)).toFixed(3);
      mapped.push({
        ...w,
        start: outStart,
        end: outEnd,
      });
    }
  }
  return mapped;
}

export function runVideoPipeline(options) {
  const m = buildPipelineManifest(options);
  const env = checkEnvironment();

  if (m.dryRun) {
    return {
      ok: true,
      mode: "dry-run",
      environment: env,
      manifest: m,
      stages: [
        "1. Probe source video via ffprobe (auto HDR detection)",
        "2. Load transcript or invoke whisperx when installed",
        "3. Build Cut Plan + OTIO + SFX cues",
        "4. Remap word timestamps onto tight edited timeline",
        "5. Compile ASS kinetic captions + Remotion Caption[] JSON",
        "6. Render FFmpeg rough cut (HDR tonemap, punch-ins, voice polish, color look)",
        "7. Run 2-pass linear loudnorm (-14 LUFS, -1.0 dBTP) + optional music sidechain ducking",
        "8. Burn ASS kinetic captions with OS-safe path escaping",
        "9. Extract QA PNG stills, run final ffprobe audit, emit review.html",
      ],
    };
  }

  if (!fs.existsSync(m.videoPath)) {
    throw new Error(`Input video not found: ${m.videoPath}`);
  }
  if (!env.readyForAutoRender) {
    throw new Error(
      `Environment missing required video tools (ffmpeg/ffprobe/libass). Hint: ${env.installHints.ffmpeg || "Verify FFmpeg includes libass."}`
    );
  }

  fs.mkdirSync(m.workDir, { recursive: true });

  // 1. Probe source video
  const probeRaw = runChecked(
    "ffprobe",
    ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,color_transfer,sample_rate,channels,pix_fmt,duration", "-of", "json", m.videoPath],
    "ffprobe source"
  );
  const src = parseProbeMetrics(JSON.parse(probeRaw.stdout));

  // 2. Obtain word-level transcript (provided OR whisperx)
  let transcriptInput = null;
  if (m.transcriptPath) {
    if (!fs.existsSync(m.transcriptPath)) {
      throw new Error(`Transcript file not found: ${m.transcriptPath}`);
    }
    const rawText = fs.readFileSync(m.transcriptPath, "utf8");
    transcriptInput = m.transcriptPath.toLowerCase().endsWith(".json") ? JSON.parse(rawText) : rawText;
  } else if (env.whisperx) {
    runChecked(
      "whisperx",
      [m.videoPath, "--model", "large-v3", "--compute_type", "int8", "--output_format", "json", "--output_dir", m.workDir],
      "whisperx transcription"
    );
    const baseName = path.basename(m.videoPath, path.extname(m.videoPath));
    const generatedJson = path.join(m.workDir, `${baseName}.json`);
    if (!fs.existsSync(generatedJson)) {
      throw new Error(`whisperx completed but expected JSON not found: ${generatedJson}`);
    }
    transcriptInput = JSON.parse(fs.readFileSync(generatedJson, "utf8"));
  } else if (env.fasterWhisper && env.fasterWhisperPython) {
    // Auto-transcribe word-level timestamps locally via installed faster-whisper!
    const fwJson = path.join(m.workDir, "faster_whisper_words.json");
    const fwPy = [
      "import json, sys",
      "from faster_whisper import WhisperModel",
      "model = WhisperModel('small', device='cpu', compute_type='int8')",
      "segs, _ = model.transcribe(sys.argv[1], word_timestamps=True, vad_filter=True)",
      "words = []",
      "for s in segs:",
      "  for w in (s.words or []):",
      "    t = (w.word or '').strip()",
      "    if t: words.append({'word': t, 'start': round(float(w.start), 3), 'end': round(float(w.end), 3), 'confidence': round(float(getattr(w, 'probability', 0.95)), 3)})",
      "open(sys.argv[2], 'w', encoding='utf-8').write(json.dumps(words, ensure_ascii=False, indent=2))",
    ].join("\n");
    const pyArgs = env.fasterWhisperPython === "py" ? ["-3", "-c", fwPy, m.videoPath, fwJson] : ["-c", fwPy, m.videoPath, fwJson];
    runChecked(env.fasterWhisperPython, pyArgs, "faster-whisper word-level transcription");
    transcriptInput = JSON.parse(fs.readFileSync(fwJson, "utf8"));
  } else {
    // Graceful auto-editor fallback: cut dead air via audio waveform silencedetect when no transcript/whisperx exists
    const { totalDurationSec, silences } = detectSilencesWithFfmpeg(m.videoPath);
    const wavePlan = buildWaveformCutPlan({
      silences,
      totalDurationSec,
      inputFile: m.videoPath,
      outputFile: m.outputs.finalMp4,
      stylePack: m.stylePack,
      aspect: m.aspect,
      fps: src.fps,
      voicePolish: m.voicePolish,
      colorPreset: m.colorPreset,
    });
    fs.writeFileSync(m.outputs.planJson, `${JSON.stringify(wavePlan, null, 2)}\n`, "utf8");
    fs.writeFileSync(m.outputs.timelineFcpxml, wavePlan.fcpxml, "utf8");
    runChecked(
      "ffmpeg",
      [
        "-y", "-i", m.videoPath,
        "-filter_complex", wavePlan.filterComplex,
        "-map", "[outv]", "-map", "[outa]",
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
        m.outputs.finalMp4,
      ],
      "ffmpeg waveform auto-cut"
    );
    return {
      ok: true,
      mode: "waveform-fallback-executed",
      note: "No --transcript or whisperx found; executed waveform silence-cut fallback + FCPXML export.",
      stats: wavePlan.stats,
      outputs: m.outputs,
    };
  }

  const fixes = m.fixesPath && fs.existsSync(m.fixesPath) ? JSON.parse(fs.readFileSync(m.fixesPath, "utf8")) : {};

  // 2b. Zero-Prompt Auto-Director resolution when --style auto is used
  let autoDecision = null;
  if (m.stylePack === "auto") {
    autoDecision = autoDirectVideo({
      userPrompt: m.userPrompt,
      wordInput: transcriptInput,
      sourceWidth: src.width,
      sourceHeight: src.height,
      preferredAspect: options.aspect || null,
      preferredCaptionEngine: options.captionEngine || null,
    });
    m.stylePack = autoDecision.decision.stylePack;
    m.preset = autoDecision.decision.stylePack;
    m.colorPreset = autoDecision.decision.stylePack;
    m.aspect = autoDecision.decision.aspect;
    m.targetWidth = m.aspect === "16:9" ? 1920 : 1080;
    m.targetHeight = m.aspect === "16:9" ? 1080 : m.aspect === "4:5" ? 1350 : 1920;
    m.captionEngine = options.captionEngine || autoDecision.decision.captionEngine;
    m.hookTitle = m.hookTitle || autoDecision.decision.hookTitle;
  }

  // 3. Build Cut Plan & OTIO
  const plan = buildEditPlan(transcriptInput, {
    inputFile: m.videoPath,
    outputFile: m.outputs.roughMp4,
    musicFile: m.musicPath,
    stylePack: m.stylePack,
    aspect: m.aspect,
    sourceWidth: src.width,
    sourceHeight: src.height,
    fps: src.fps,
    isHdr: src.isHdr,
    colorPreset: m.colorPreset,
    voicePolish: m.voicePolish,
    keywords: m.keywords,
  });
  if (!plan.ok) {
    throw new Error(plan.error || "Failed to generate edit plan.");
  }
  fs.writeFileSync(m.outputs.planJson, `${JSON.stringify(plan, null, 2)}\n`, "utf8");
  fs.writeFileSync(m.outputs.timelineOtio, `${JSON.stringify(plan.otio, null, 2)}\n`, "utf8");
  if (plan.fcpxml) fs.writeFileSync(m.outputs.timelineFcpxml, plan.fcpxml, "utf8");

  // 4. Build FFmpeg filter_complex with studio quality enhance, vignette, motion cuts & optional xfade transitions
  const tonemapChain = src.isHdr
    ? "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
    : "";
  const qualityChain = m.enhanceQuality ? VIDEO_QUALITY_ENHANCE_CHAIN : "";
  const colorChain = COLOR_PRESETS[m.colorPreset] || "";
  const vignetteChain = VIGNETTE_STYLE_PACKS.has(m.colorPreset) ? "vignette=PI/5" : "";
  const extras = [tonemapChain, qualityChain, colorChain, vignetteChain].filter(Boolean).join(",");

  const filterParts = [];
  const concatInputs = [];
  for (let i = 0; i < plan.keepSegments.length; i++) {
    const s = plan.keepSegments[i];
    const scaledW = Math.round((m.targetWidth * s.zoomScale) / 2) * 2;
    const scaledH = Math.round((m.targetHeight * s.zoomScale) / 2) * 2;
    const cropExpr =
      s.zoomScale > 1
        ? `,scale=${scaledW}:${scaledH}:flags=lanczos:force_original_aspect_ratio=increase,crop=${m.targetWidth}:${m.targetHeight}:${s.cropX}:(ih-oh)*0.32`
        : `,scale=${m.targetWidth}:${m.targetHeight}:flags=lanczos:force_original_aspect_ratio=increase,crop=${m.targetWidth}:${m.targetHeight}`;
    filterParts.push(
      `[0:v]trim=start=${s.sourceStart}:end=${s.sourceEnd},setpts=PTS-STARTPTS${extras ? "," + extras : ""}${cropExpr},fps=${src.fps},format=yuv420p[v${i}]`
    );
    const fadeOutStart = Math.max(0, +(s.durationSec - 0.015).toFixed(3));
    filterParts.push(
      `[0:a]atrim=start=${s.sourceStart}:end=${s.sourceEnd},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.015,afade=t=out:st=${fadeOutStart}:d=0.015[a${i}]`
    );
    concatInputs.push(`[v${i}][a${i}]`);
  }

  const canXfade =
    m.enableTransitions &&
    plan.keepSegments.length >= 2 &&
    plan.keepSegments.length <= 12 &&
    plan.keepSegments.every((s) => s.durationSec >= 1.2);

  if (canXfade) {
    const transDur = 0.14;
    let curV = "[v0]";
    let curA = "[a0]";
    let runningDur = plan.keepSegments[0].durationSec;
    for (let i = 1; i < plan.keepSegments.length; i++) {
      const offset = Math.max(0.1, +(runningDur - transDur).toFixed(3));
      const nextV = i === plan.keepSegments.length - 1 ? "[outv]" : `[xv${i}]`;
      const nextA = i === plan.keepSegments.length - 1 ? "[cat_a]" : `[xa${i}]`;
      const tr = i % 2 === 1 ? "dissolve" : "smoothleft";
      filterParts.push(`${curV}[v${i}]xfade=transition=${tr}:duration=${transDur}:offset=${offset}${nextV}`);
      filterParts.push(`${curA}[a${i}]acrossfade=d=${transDur}:c1=tri:c2=tri${nextA}`);
      curV = nextV;
      curA = nextA;
      runningDur = +(runningDur + plan.keepSegments[i].durationSec - transDur).toFixed(3);
    }
  } else {
    filterParts.push(`${concatInputs.join("")}concat=n=${plan.keepSegments.length}:v=1:a=1[outv][cat_a]`);
  }
  filterParts.push(m.voicePolish ? `[cat_a]${VOICE_POLISH_CHAIN}[outa]` : `[cat_a]anull[outa]`);

  runChecked(
    "ffmpeg",
    [
      "-y", "-i", m.videoPath,
      "-filter_complex", filterParts.join(";"),
      "-map", "[outv]", "-map", "[outa]",
      "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
      "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
      m.outputs.roughMp4,
    ],
    "ffmpeg rough cut"
  );

  // 5. Remap word timings onto the edited timeline (supports SRT, WhisperX JSON & word arrays!)
  const removedKeys = new Set((plan.removedFillers || []).map((f) => `${f.word}@${f.start}`));
  const rawWordsNormalized = normalizeWordTimings(transcriptInput).filter(
    (w) => !removedKeys.has(`${w.word}@${w.start}`)
  );
  const editedWords = remappedWordsForEditedTimeline(plan.keepSegments, rawWordsNormalized);
  const captionInput = editedWords.length > 0 ? editedWords : rawWordsNormalized;

  const caps = buildKineticCaptions(captionInput, {
    preset: m.preset,
    aspect: m.aspect,
    keywords: m.keywords,
    fixes,
    assPath: m.outputs.captionsAss,
    fontsDir: m.fontsDir,
  });
  fs.writeFileSync(m.outputs.captionsAss, caps.ass, "utf8");
  fs.writeFileSync(m.outputs.captionsRemotionJson, `${JSON.stringify(caps.remotion, null, 2)}\n`, "utf8");

  // 5b. Optional real procedural SFX mixing at scheduled cut/punch-in timestamps
  let preMasterMp4 = m.outputs.roughMp4;
  if (m.mixSfx && Array.isArray(plan.sfxCues) && plan.sfxCues.length > 0) {
    const sfxDir = path.join(m.workDir, "sfx");
    fs.mkdirSync(sfxDir, { recursive: true });
    const generatedSfx = new Map();
    const activeCues = plan.sfxCues.slice(0, 18); // cap filter complexity cleanly
    for (const cue of activeCues) {
      const recipe = SFX_LAVFI_RECIPES[cue.type] || SFX_LAVFI_RECIPES["soft-pop"];
      if (!generatedSfx.has(cue.type)) {
        const sfxPath = path.join(sfxDir, `${cue.type}.wav`);
        runChecked(
          "ffmpeg",
          ["-y", "-f", "lavfi", "-i", recipe.src, "-af", recipe.af, "-ar", "48000", "-ac", "2", sfxPath],
          `generate sfx ${cue.type}`
        );
        generatedSfx.set(cue.type, sfxPath);
      }
    }
    const sfxArgs = ["-y", "-i", m.outputs.roughMp4];
    const sfxFilters = [];
    const mixLabels = ["[0:a]"];
    activeCues.forEach((cue, idx) => {
      sfxArgs.push("-i", generatedSfx.get(cue.type));
      const delayMs = Math.max(0, Math.round(cue.timeSec * 1000));
      const lbl = `[sfx${idx}]`;
      sfxFilters.push(`[${idx + 1}:a]adelay=${delayMs}|${delayMs}${lbl}`);
      mixLabels.push(lbl);
    });
    sfxFilters.push(`${mixLabels.join("")}amix=inputs=${mixLabels.length}:duration=first:normalize=0,alimiter=limit=-1.0dB[aout]`);
    sfxArgs.push(
      "-filter_complex", sfxFilters.join(";"),
      "-map", "0:v", "-map", "[aout]",
      "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
      m.outputs.sfxMixedMp4
    );
    runChecked("ffmpeg", sfxArgs, "ffmpeg procedural sfx mix");
    preMasterMp4 = m.outputs.sfxMixedMp4;
  }

  // 6. Two-pass linear loudnorm (-14 LUFS, -1.0 dBTP)
  const lnPass1 = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", preMasterMp4, "-vn", "-af", "loudnorm=I=-14:LRA=11:tp=-1.0:print_format=json", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 15 * 1024 * 1024 }
  );
  const lnParsed = parseLoudnormJson(`${lnPass1.stdout || ""}\n${lnPass1.stderr || ""}`);
  if (lnParsed.ok) {
    const pass2Filter = buildLoudnormPass2Filter(lnParsed.measured);
    runChecked(
      "ffmpeg",
      ["-y", "-i", preMasterMp4, "-c:v", "copy", "-af", pass2Filter, "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", m.outputs.masteredMp4],
      "ffmpeg loudnorm pass2"
    );
  } else {
    fs.copyFileSync(preMasterMp4, m.outputs.masteredMp4);
  }

  // 7. Optional sidechain music ducking
  let preCaptionVideo = m.outputs.masteredMp4;
  if (m.musicPath && fs.existsSync(m.musicPath)) {
    runChecked(
      "ffmpeg",
      [
        "-y", "-i", m.outputs.masteredMp4, "-stream_loop", "-1", "-i", m.musicPath,
        "-filter_complex", "[0:a]asplit=2[vo_main][vo_sc];[1:a]volume=0.22[bg_raw];[bg_raw][vo_sc]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=250[bg_duck];[vo_main][bg_duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=-1.0dB[aout]",
        "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
        m.outputs.mixedMp4,
      ],
      "ffmpeg music ducking"
    );
    preCaptionVideo = m.outputs.mixedMp4;
  }

  // 8. Burn kinetic captions (CSS transparent compositor OR ultra-fast FFmpeg libass)
  if (m.captionEngine === "css") {
    const scriptDir = path.dirname(fileURLToPath(import.meta.url));
    const directCss = path.join(scriptDir, "render-css-captions.mjs");
    const cssScript = fs.existsSync(directCss)
      ? directCss
      : path.join(scriptDir, "professional-video-director--render-css-captions.mjs");
    const editedWordsJson = path.join(m.workDir, "edited_words.json");
    fs.writeFileSync(editedWordsJson, `${JSON.stringify(captionInput, null, 2)}\n`, "utf8");
    const cssArgs = [
      cssScript,
      "--video", preCaptionVideo,
      "--transcript", editedWordsJson,
      "--out", m.outputs.finalMp4,
      "--style", m.stylePack || "acid-night",
      "--aspect", m.aspect,
      "--fps", String(src.fps),
    ];
    if (m.fixesPath) cssArgs.push("--fixes", m.fixesPath);
    if (m.keywords.length > 0) cssArgs.push("--keywords", m.keywords.join(","));
    if (m.hookTitle) cssArgs.push("--hook-title", m.hookTitle);
    runChecked(process.execPath, cssArgs, "css transparent caption compositor");
  } else {
    const assEscaped = escapeFfmpegFilterPath(m.outputs.captionsAss);
    const fontsOpt = m.fontsDir && fs.existsSync(m.fontsDir) ? `:fontsdir='${escapeFfmpegFilterPath(m.fontsDir)}'` : "";
    runChecked(
      "ffmpeg",
      [
        "-y", "-i", preCaptionVideo,
        "-vf", `ass='${assEscaped}'${fontsOpt}`,
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
        "-c:a", "copy",
        m.outputs.finalMp4,
      ],
      "ffmpeg caption burn-in"
    );
  }

  // 9. Final-render ffprobe + loudnorm + QA stills + review.html
  const finalProbeRes = runChecked(
    "ffprobe",
    ["-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels,duration", "-of", "json", m.outputs.finalMp4],
    "ffprobe final"
  );
  const probeSummary = evaluateProbeReport(JSON.parse(finalProbeRes.stdout), {
    expectedWidth: m.targetWidth,
    expectedHeight: m.targetHeight,
    expectedFps: src.fps,
  });

  const finalLnRun = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", m.outputs.finalMp4, "-vn", "-af", "loudnorm=I=-14:LRA=11:tp=-1.0:print_format=json", "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 15 * 1024 * 1024 }
  );
  const finalLn = parseLoudnormJson(`${finalLnRun.stdout || ""}\n${finalLnRun.stderr || ""}`);

  const frameEntries = [];
  for (let i = 0; i < plan.qaProbeTimes.length; i++) {
    const t = plan.qaProbeTimes[i];
    const fileName = `qa_frame_${String(i + 1).padStart(2, "0")}.png`;
    const absFrame = path.join(m.workDir, fileName);
    runChecked("ffmpeg", ["-y", "-ss", String(t), "-i", m.outputs.finalMp4, "-vframes", "1", absFrame], `extract ${fileName}`);
    frameEntries.push({ src: fileName, label: `QA Frame ${i + 1} @ ${t}s` });
  }

  const html = buildReviewHtml({
    videoFile: path.basename(m.outputs.finalMp4),
    frames: frameEntries,
    aspect: m.aspect,
    probeSummary,
    loudnessSummary: finalLn.ok ? finalLn : null,
  });
  fs.writeFileSync(m.outputs.reviewHtml, html, "utf8");

  // 10. Optional Pinterest Raw-to-Edit Before/After Showcase Reel
  let beforeAfterResult = null;
  if (m.beforeAfter) {
    const scriptDir = path.dirname(fileURLToPath(import.meta.url));
    const directBa = path.join(scriptDir, "render-before-after.mjs");
    const baScript = fs.existsSync(directBa)
      ? directBa
      : path.join(scriptDir, "professional-video-director--render-before-after.mjs");
    if (fs.existsSync(baScript)) {
      const baRun = runChecked(
        process.execPath,
        [
          baScript,
          "--raw", m.videoPath,
          "--edited", m.outputs.finalMp4,
          "--out", m.outputs.beforeAfterMp4,
          "--style", m.stylePack || "crimson-noir",
          "--aspect", m.aspect === "16:9" ? "16:9" : "9:16",
          "--fps", String(src.fps),
        ],
        "pinterest raw-to-edit before/after showcase"
      );
      try { beforeAfterResult = JSON.parse(baRun.stdout); } catch { beforeAfterResult = { ok: true, outPath: m.outputs.beforeAfterMp4 }; }
    }
  }

  return {
    ok: probeSummary.ok,
    mode: "executed",
    stats: plan.stats,
    captions: { wordCount: caps.wordCount, phraseCount: caps.phraseCount, preset: caps.preset, speakerCount: caps.speakerCount },
    probeSummary,
    loudness: finalLn.ok ? finalLn : null,
    beforeAfterShowcase: beforeAfterResult,
    outputs: m.outputs,
    framesExtracted: frameEntries.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage: node run-video-pipeline.mjs --video raw.mp4 [--transcript words.json|subs.srt] [--style ${STYLE_PACK_NAMES.join("|")}|auto] [--caption-engine ass|css] [--before-after] [--work ./edit_work] [--aspect 9:16|16:9|4:5] [--preset bold-punch|...] [--color clean-creator|...] [--fonts-dir ./fonts] [--music bg.mp3] [--fixes fixes.json] [--keywords a,b] [--sfx] [--no-sfx] [--no-voice-polish] [--dry-run]`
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
  try {
    const result = runVideoPipeline({
      videoPath,
      transcriptPath: getArg("--transcript") || null,
      workDir: getArg("--work") || "./edit_work",
      aspect: getArg("--aspect") || "9:16",
      stylePack: getArg("--style") || null,
      userPrompt: getArg("--prompt") || "",
      preset: getArg("--preset") || null,
      captionEngine: getArg("--caption-engine") || "ass",
      hookTitle: getArg("--hook-title") || null,
      colorPreset: getArg("--color") || null,
      voicePolish: !args.includes("--no-voice-polish"),
      enhanceQuality: !args.includes("--no-enhance"),
      enableTransitions: !args.includes("--no-transitions"),
      mixSfx: args.includes("--no-sfx") ? false : args.includes("--sfx") ? true : null,
      fontsDir: getArg("--fonts-dir") || null,
      musicPath: getArg("--music") || null,
      fixesPath: getArg("--fixes") || null,
      keywords: (getArg("--keywords") || "").split(",").map((s) => s.trim()).filter(Boolean),
      beforeAfter: args.includes("--before-after"),
      dryRun: args.includes("--dry-run"),
    });
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exit(1);
  } catch (err) {
    console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
    process.exit(1);
  }
}
