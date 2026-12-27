#!/usr/bin/env node
/**
 * Offline automated edit-plan generator (Measure -> Plan -> FFmpeg -> OTIO)
 * for professional-video-director. Zero dependencies, zero network calls.
 *
 * Converts word-level transcript JSON (WhisperX / faster-whisper / MFA) into:
 *  - Dead-air & filler removal keep-segments with natural breath pads
 *  - Talking-head punch-in choreography (4K-safe crop limits)
 *  - B-roll / UI insert cues & subtle SFX triggers
 *  - Ready-to-run FFmpeg filter_complex command (crossfades + loudnorm + HDR fix)
 *  - Non-destructive OpenTimelineIO (.otio) JSON timeline for Resolve/Premiere
 *  - Post-render verification frame timestamps (prove cuts from final render)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildFcpxml } from "./professional-video-director--auto-cut-waveform.mjs";
import { isPivotWord, normalizeWordTimings } from "./professional-video-director--generate-kinetic-captions.mjs";
import { getStylePack, STYLE_PACKS } from "./professional-video-director--style-packs.mjs";

const FILLER_WORDS = new Set(["um", "uh", "uhh", "umm", "er", "erm", "ah", "hmm", "like,"]);

export const COLOR_PRESETS = {
  none: "",
  "clean-creator": "eq=contrast=1.06:brightness=0.02:saturation=1.05,unsharp=3:3:0.4:3:3:0.0",
  "warm-editorial": "eq=contrast=1.08:brightness=0.01:saturation=1.03,colorbalance=rs=0.03:gs=0.01:bs=-0.03:rm=0.02:bm=-0.02,unsharp=3:3:0.35:3:3:0.0",
  "moody-contrast": "eq=contrast=1.14:brightness=-0.02:saturation=0.92,colorbalance=rs=-0.02:bs=0.04:rh=0.02:bh=-0.02,unsharp=3:3:0.45:3:3:0.0",
  ...Object.fromEntries(Object.entries(STYLE_PACKS).map(([id, pack]) => [id, pack.colorFilter])),
};

export const VOICE_POLISH_CHAIN =
  "highpass=f=85,lowpass=f=15000,afftdn=nr=18:nf=-30:tn=1,agate=threshold=-36dB:ratio=2.5:attack=10:release=180,deesser=i=0.4,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=2.5,acompressor=threshold=-18dB:ratio=3:attack=5:release=80:makeup=2.5,alimiter=limit=-1.0dB";

export const VIDEO_QUALITY_ENHANCE_CHAIN =
  "hqdn3d=1.4:1.4:4:4,unsharp=5:5:0.55:3:3:0.0";

export const VIGNETTE_STYLE_PACKS = new Set([
  "acid-night",
  "hot-mic",
  "money-motion",
  "mindset-cut",
  "copper-luxe",
  "cine-yellow",
  "film-35mm",
  "crimson-noir",
  "cobalt-studio",
  "amber-authority",
]);

export const PROCEDURAL_SFX_COMMANDS = {
  "subtle-whoosh":
    'ffmpeg -y -f lavfi -i "anoisesrc=color=pink:duration=0.28:sample_rate=48000" -af "bandpass=f=650:width_type=h:w=900,afade=t=in:st=0:d=0.14,afade=t=out:st=0.14:d=0.14,volume=-18dB" "sfx_whoosh.wav"',
  "soft-pop":
    'ffmpeg -y -f lavfi -i "sine=frequency=420:duration=0.09:sample_rate=48000" -af "afade=t=in:st=0:d=0.008,afade=t=out:st=0.025:d=0.065,volume=-20dB" "sfx_pop.wav"',
  "hook-hit":
    'ffmpeg -y -f lavfi -i "sine=frequency=95:duration=0.45:sample_rate=48000" -af "afade=t=in:st=0:d=0.01,afade=t=out:st=0.06:d=0.39,lowpass=f=220,volume=-16dB" "sfx_hook_hit.wav"',
  "ui-click":
    'ffmpeg -y -f lavfi -i "sine=frequency=1180:duration=0.045:sample_rate=48000" -af "afade=t=in:st=0:d=0.004,afade=t=out:st=0.012:d=0.033,volume=-21dB" "sfx_ui_click.wav"',
  "cash-hit":
    'ffmpeg -y -f lavfi -i "sine=frequency=880:duration=0.16:sample_rate=48000" -af "afade=t=in:st=0:d=0.006,afade=t=out:st=0.03:d=0.13,volume=-18dB" "sfx_cash_hit.wav"',
};

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

export function buildEditPlan(wordInput, {
  inputFile = "raw.mp4",
  outputFile = "final_edit.mp4",
  musicFile = null,
  stylePack = null,
  aspect = "9:16",
  sourceWidth = 2160,
  sourceHeight = 3840,
  fps = 30,
  isHdr = false,
  colorPreset,
  voicePolish,
  enhanceQuality = true,
  silenceThresholdSec,
  breathPadSec,
  removeFillers = true,
  punchInScale,
  punchInEverySec,
  keywords = [],
} = {}) {
  const pack = stylePack ? getStylePack(stylePack) : null;
  const effColor = colorPreset ?? (pack ? pack.id : "none");
  const effVoicePolish = voicePolish ?? (pack ? pack.pacing.voicePolish : false);
  const effSilence = silenceThresholdSec ?? (pack ? pack.pacing.silenceThresholdSec : 0.25);
  const effBreathPad = breathPadSec ?? (pack ? pack.pacing.breathPadSec : 0.08);
  const effPunchScale = punchInScale ?? (pack ? pack.pacing.punchInScale : 1.2);
  const effPunchEvery = punchInEverySec ?? (pack ? pack.pacing.punchInEverySec : 5.0);
  const sfxProfile = pack ? pack.sfxProfile : { primary: "soft-pop", transition: "subtle-whoosh", accent: "hook-hit", gainDb: -18 };

  if (!(effColor in COLOR_PRESETS)) {
    throw new Error(`Unknown colorPreset "${effColor}". Valid: ${Object.keys(COLOR_PRESETS).join(", ")}`);
  }
  const allWords = normalizeWordTimings(wordInput);
  if (allWords.length === 0) {
    return {
      ok: false,
      error: "No word timings found in input transcript.",
    };
  }

  // Filter obvious hesitation fillers cleanly (keeps surrounding words untouched)
  const removedFillers = [];
  const cleanWords = allWords.filter((w) => {
    if (!removeFillers) return true;
    const norm = w.word.toLowerCase().replace(/^[^a-z,]+|[^a-z,]+$/g, "");
    const stripped = norm.replace(/,$/, "");
    if (FILLER_WORDS.has(norm) || (FILLER_WORDS.has(stripped) && stripped !== "like")) {
      removedFillers.push({ word: w.word, start: w.start, end: w.end });
      return false;
    }
    return true;
  });

  if (cleanWords.length === 0) {
    return { ok: false, error: "All words were filtered out as fillers." };
  }

  // Build speech keep-segments by collapsing dead air > effSilence
  const rawSegments = [];
  let segStart = Math.max(0, cleanWords[0].start - effBreathPad);
  let segEnd = cleanWords[0].end + effBreathPad;
  let segWords = [cleanWords[0]];

  for (let i = 1; i < cleanWords.length; i++) {
    const prev = cleanWords[i - 1];
    const curr = cleanWords[i];
    const gap = curr.start - prev.end;
    const speakerChanged = curr.speaker && prev.speaker && curr.speaker !== prev.speaker;

    if (gap > effSilence || speakerChanged) {
      rawSegments.push({ start: round3(segStart), end: round3(segEnd), speaker: prev.speaker ?? null, words: segWords });
      segStart = Math.max(segEnd - 0.02, curr.start - effBreathPad);
      segEnd = curr.end + effBreathPad;
      segWords = [curr];
    } else {
      segEnd = curr.end + effBreathPad;
      segWords.push(curr);
    }
  }
  rawSegments.push({
    start: round3(segStart),
    end: round3(segEnd),
    speaker: segWords[0]?.speaker ?? null,
    words: segWords,
  });

  // Prevent overlapping keep-segments after breath padding
  for (let i = 1; i < rawSegments.length; i++) {
    if (rawSegments[i].start < rawSegments[i - 1].end) {
      const mid = round3((rawSegments[i - 1].end + rawSegments[i].start) / 2);
      rawSegments[i - 1].end = mid;
      rawSegments[i].start = mid;
    }
  }

  const targetWidth = aspect === "16:9" ? 1920 : 1080;
  const targetHeight = aspect === "16:9" ? 1080 : aspect === "4:5" ? 1350 : 1920;

  // Enforce 4K-to-1080p native pixel safety: cap punch-in so we never exceed crisp crop ceiling
  const maxCrispScale = Math.max(1.0, Math.min(2.0, Math.min(sourceWidth / targetWidth, sourceHeight / targetHeight)));
  const effectivePunchIn = +Math.min(effPunchScale, Math.max(1.15, maxCrispScale)).toFixed(2);

  let timelineCursor = 0;
  let lastPunchTime = 0;
  let zoomed = false;
  const keepSegments = [];
  const brollCues = [];
  const sfxCues = [
    {
      timeSec: 0.08,
      type: sfxProfile.accent || "hook-hit",
      gainDb: sfxProfile.gainDb,
      reason: "Opening 0.5s visual hook accent",
    },
  ];
  const qaProbeTimes = [];

  const uniqueSpeakers = [...new Set(rawSegments.map((s) => s.speaker).filter(Boolean))];
  const isMultiSpeaker = uniqueSpeakers.length >= 2;
  const speakerCropX = new Map(
    uniqueSpeakers.map((spk, idx) => [spk, idx === 0 ? "(iw-ow)*0.28" : "(iw-ow)*0.72"])
  );

  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i];
    const duration = round3(Math.max(0.05, seg.end - seg.start));
    const prevSpeaker = i > 0 ? rawSegments[i - 1].speaker : null;
    const speakerSwitched = isMultiSpeaker && seg.speaker && prevSpeaker && seg.speaker !== prevSpeaker;
    const shouldTogglePunch = i > 0 && (speakerSwitched || timelineCursor - lastPunchTime >= effPunchEvery);
    if (shouldTogglePunch) {
      zoomed = speakerSwitched ? true : !zoomed;
      lastPunchTime = timelineCursor;
      sfxCues.push({
        timeSec: round3(timelineCursor),
        type: speakerSwitched ? sfxProfile.primary : zoomed ? sfxProfile.transition : sfxProfile.primary,
        gainDb: sfxProfile.gainDb,
        reason: speakerSwitched ? `Active speaker switch to ${seg.speaker}` : zoomed ? "Motivated punch-in cut" : "Reset to wide framing",
      });
    }

    const scale = zoomed ? effectivePunchIn : 1.0;
    const cropX = isMultiSpeaker && seg.speaker ? speakerCropX.get(seg.speaker) : "(iw-ow)/2";
    const text = seg.words.map((w) => w.word).join(" ");
    const pivots = seg.words.filter((w) => isPivotWord(w.word, keywords));

    if (pivots.length > 0) {
      const firstPivot = pivots[0];
      const offsetInSeg = Math.max(0, firstPivot.start - seg.start);
      const cueTime = round3(timelineCursor + offsetInSeg);
      brollCues.push({
        timeSec: cueTime,
        durationSec: 2.2,
        triggerWord: firstPivot.word,
        suggestion: /\d/.test(firstPivot.word) ? "Stat / UI metric overlay card" : "Contextual B-roll or graphic callout",
      });
      if (cueTime >= 2.6 && (!sfxCues.length || cueTime - sfxCues[sfxCues.length - 1].timeSec >= 1.8)) {
        sfxCues.push({
          timeSec: cueTime,
          type: /\d/.test(firstPivot.word) ? (sfxProfile.primary || "cash-hit") : (sfxProfile.primary || "soft-pop"),
          gainDb: sfxProfile.gainDb,
          reason: `Graphic stat/callout pop on "${firstPivot.word}"`,
        });
      }
    }

    keepSegments.push({
      id: `SEG-${String(i + 1).padStart(2, "0")}`,
      speaker: seg.speaker ?? null,
      sourceStart: seg.start,
      sourceEnd: seg.end,
      timelineStart: round3(timelineCursor),
      timelineEnd: round3(timelineCursor + duration),
      durationSec: duration,
      zoomScale: scale,
      cropX,
      text,
    });

    if (i === 0 || i === rawSegments.length - 1 || shouldTogglePunch) {
      qaProbeTimes.push(round3(timelineCursor + Math.min(0.15, duration / 2)));
    }
    timelineCursor += duration;
  }

  const originalDurationSec = round3(allWords[allWords.length - 1].end + effBreathPad);
  const editedDurationSec = round3(timelineCursor);
  const savedSeconds = round3(Math.max(0, originalDurationSec - editedDurationSec));
  const compressionRatio = originalDurationSec > 0 ? +(editedDurationSec / originalDurationSec).toFixed(2) : 1;

  // Build deterministic FFmpeg filter_complex with micro-fades, optional HDR tonemap, color look & voice polish
  const tonemapChain = isHdr
    ? "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
    : "";
  const colorChain = COLOR_PRESETS[effColor] || "";
  const qualityChain = enhanceQuality ? VIDEO_QUALITY_ENHANCE_CHAIN : "";
  const vignetteChain = VIGNETTE_STYLE_PACKS.has(effColor) ? "vignette=PI/5" : "";

  const filterParts = [];
  const concatInputs = [];

  for (let i = 0; i < keepSegments.length; i++) {
    const s = keepSegments[i];
    const scaledW = Math.round((targetWidth * s.zoomScale) / 2) * 2;
    const scaledH = Math.round((targetHeight * s.zoomScale) / 2) * 2;
    const cropExpr = s.zoomScale > 1
      ? `,scale=${scaledW}:${scaledH}:flags=lanczos:force_original_aspect_ratio=increase,crop=${targetWidth}:${targetHeight}:${s.cropX}:(ih-oh)*0.32`
      : `,scale=${targetWidth}:${targetHeight}:flags=lanczos:force_original_aspect_ratio=increase,crop=${targetWidth}:${targetHeight}`;

    const extras = [tonemapChain, qualityChain, colorChain, vignetteChain].filter(Boolean).join(",");
    filterParts.push(
      `[0:v]trim=start=${s.sourceStart}:end=${s.sourceEnd},setpts=PTS-STARTPTS${extras ? "," + extras : ""}${cropExpr},fps=${fps}[v${i}]`
    );
    const fadeOutStart = round3(Math.max(0, s.durationSec - 0.015));
    filterParts.push(
      `[0:a]atrim=start=${s.sourceStart}:end=${s.sourceEnd},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.015,afade=t=out:st=${fadeOutStart}:d=0.015[a${i}]`
    );
    concatInputs.push(`[v${i}][a${i}]`);
  }

  filterParts.push(`${concatInputs.join("")}concat=n=${keepSegments.length}:v=1:a=1[outv][cat_a]`);
  if (effVoicePolish) {
    filterParts.push(`[cat_a]${VOICE_POLISH_CHAIN}[outa]`);
  } else {
    filterParts.push(`[cat_a]anull[outa]`);
  }

  const ffmpegCommand =
    `ffmpeg -y -i "${inputFile}" -filter_complex "${filterParts.join(";")}" ` +
    `-map "[outv]" -map "[outa]" -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -movflags +faststart ` +
    `-c:a aac -b:a 256k -ar 48000 "${outputFile}"`;

  const musicDuckCommand = musicFile
    ? `ffmpeg -y -i "${outputFile}" -stream_loop -1 -i "${musicFile}" ` +
      `-filter_complex "[0:a]asplit=2[vo_main][vo_sc];[1:a]volume=0.22[bg_raw];[bg_raw][vo_sc]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=250[bg_duck];[vo_main][bg_duck]amix=inputs=2:duration=first:normalize=0,alimiter=limit=-1.0dB[aout]" ` +
      `-map 0:v -map "[aout]" -c:v copy -c:a aac -b:a 256k -ar 48000 "mixed_${path.basename(outputFile)}"`
    : null;

  // OpenTimelineIO (.otio) JSON interchange for DaVinci Resolve / Premiere Pro
  const otio = {
    OTIO_SCHEMA: "Timeline.1",
    name: `${path.basename(outputFile, path.extname(outputFile))}_rough_cut`,
    metadata: {
      generator: "skilvex-studio/professional-video-director",
      targetAspect: aspect,
      targetResolution: `${targetWidth}x${targetHeight}`,
      fps,
    },
    tracks: {
      OTIO_SCHEMA: "Stack.1",
      name: "tracks",
      children: [
        {
          OTIO_SCHEMA: "Track.1",
          name: "V1_A_Roll",
          kind: "Video",
          children: keepSegments.map((s) => ({
            OTIO_SCHEMA: "Clip.2",
            name: s.id,
            metadata: { zoomScale: s.zoomScale, transcript: s.text },
            source_range: {
              OTIO_SCHEMA: "TimeRange.1",
              start_time: { OTIO_SCHEMA: "RationalTime.1", value: Math.round(s.sourceStart * fps), rate: fps },
              duration: { OTIO_SCHEMA: "RationalTime.1", value: Math.max(1, Math.round(s.durationSec * fps)), rate: fps },
            },
            media_reference: {
              OTIO_SCHEMA: "ExternalReference.1",
              target_url: inputFile,
            },
          })),
        },
      ],
    },
  };

  const verifyCommands = qaProbeTimes.map(
    (t, idx) => `ffmpeg -y -ss ${t} -i "${outputFile}" -vframes 1 "qa_frame_${String(idx + 1).padStart(2, "0")}.png"`
  );

  const fcpxml = buildFcpxml({
    projectName: path.basename(outputFile, path.extname(outputFile)),
    inputFile,
    keepSegments,
    width: targetWidth,
    height: targetHeight,
    fps,
    sourceDurationSec: originalDurationSec,
  });

  return {
    ok: true,
    stats: {
      originalDurationSec,
      editedDurationSec,
      savedSeconds,
      compressionRatio,
      keepSegmentCount: keepSegments.length,
      removedFillerCount: removedFillers.length,
      multiSpeaker: isMultiSpeaker,
      speakerCount: uniqueSpeakers.length,
      stylePack: pack ? pack.id : null,
      colorPreset: effColor,
      voicePolish: effVoicePolish,
      enhanceQuality: Boolean(enhanceQuality),
      effectivePunchInScale: effectivePunchIn,
      maxCrispScaleFromSource: +maxCrispScale.toFixed(2),
    },
    removedFillers,
    keepSegments,
    brollCues,
    sfxCues,
    proceduralSfxCommands: PROCEDURAL_SFX_COMMANDS,
    qaProbeTimes,
    ffmpegCommand,
    musicDuckCommand,
    verifyCommands,
    loudnormPass1Command: `ffmpeg -i "${outputFile}" -vn -af "loudnorm=I=-14:LRA=11:tp=-1.0:print_format=json" -f null -`,
    otio,
    fcpxml,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage: node plan-video-edit.mjs --input words.json|subs.srt [--style ${Object.keys(STYLE_PACKS).join("|")}] [--video raw.mp4] [--out final_edit.mp4] [--music bg.mp3] [--aspect 9:16|16:9|4:5] [--color none|clean-creator|warm-editorial|moody-contrast] [--voice-polish] [--src-w 2160] [--src-h 3840] [--fps 30] [--hdr] [--silence 0.25] [--pad 0.08] [--write-plan plan.json] [--write-otio timeline.otio] [--write-fcpxml edit.fcpxml]`
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const inputFile = getArg("--input");
  if (!inputFile) {
    console.error("Missing required --input <words.json|subs.srt>");
    process.exit(2);
  }

  const raw = fs.readFileSync(path.resolve(inputFile), "utf8");
  const parsed = inputFile.toLowerCase().endsWith(".json") ? JSON.parse(raw) : raw;
  const plan = buildEditPlan(parsed, {
    inputFile: getArg("--video") || "raw.mp4",
    outputFile: getArg("--out") || "final_edit.mp4",
    musicFile: getArg("--music") || null,
    stylePack: getArg("--style") || null,
    aspect: getArg("--aspect") || "9:16",
    colorPreset: getArg("--color"),
    voicePolish: args.includes("--voice-polish") ? true : undefined,
    sourceWidth: Number(getArg("--src-w") || 2160),
    sourceHeight: Number(getArg("--src-h") || 3840),
    fps: Number(getArg("--fps") || 30),
    isHdr: args.includes("--hdr"),
    silenceThresholdSec: getArg("--silence") ? Number(getArg("--silence")) : undefined,
    breathPadSec: getArg("--pad") ? Number(getArg("--pad")) : undefined,
    keywords: (getArg("--keywords") || "").split(",").map((s) => s.trim()).filter(Boolean),
  });

  const planPath = getArg("--write-plan");
  if (planPath) fs.writeFileSync(path.resolve(planPath), `${JSON.stringify(plan, null, 2)}\n`, "utf8");

  const otioPath = getArg("--write-otio");
  if (otioPath && plan.otio) fs.writeFileSync(path.resolve(otioPath), `${JSON.stringify(plan.otio, null, 2)}\n`, "utf8");

  const fcpxmlPath = getArg("--write-fcpxml");
  if (fcpxmlPath && plan.fcpxml) fs.writeFileSync(path.resolve(fcpxmlPath), plan.fcpxml, "utf8");

  console.log(
    JSON.stringify(
      {
        ok: plan.ok,
        stats: plan.stats,
        brollCueCount: plan.brollCues?.length || 0,
        sfxCueCount: plan.sfxCues?.length || 0,
        qaProbeTimes: plan.qaProbeTimes || [],
        writtenPlan: planPath || null,
        writtenOtio: otioPath || null,
        writtenFcpxml: fcpxmlPath || null,
      },
      null,
      2
    )
  );
  if (!plan.ok) process.exit(1);
}
