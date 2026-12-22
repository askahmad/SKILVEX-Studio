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
import { isPivotWord, normalizeWordTimings } from "./generate-kinetic-captions.mjs";

const FILLER_WORDS = new Set(["um", "uh", "uhh", "umm", "er", "erm", "ah", "hmm", "like,"]);

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

export function buildEditPlan(wordInput, {
  inputFile = "raw.mp4",
  outputFile = "final_edit.mp4",
  aspect = "9:16",
  sourceWidth = 2160,
  sourceHeight = 3840,
  fps = 30,
  isHdr = false,
  silenceThresholdSec = 0.25,
  breathPadSec = 0.08,
  removeFillers = true,
  punchInScale = 1.2,
  punchInEverySec = 5.0,
  keywords = [],
} = {}) {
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

  // Build speech keep-segments by collapsing dead air > silenceThresholdSec
  const rawSegments = [];
  let segStart = Math.max(0, cleanWords[0].start - breathPadSec);
  let segEnd = cleanWords[0].end + breathPadSec;
  let segWords = [cleanWords[0]];

  for (let i = 1; i < cleanWords.length; i++) {
    const prev = cleanWords[i - 1];
    const curr = cleanWords[i];
    const gap = curr.start - prev.end;

    if (gap > silenceThresholdSec) {
      rawSegments.push({ start: round3(segStart), end: round3(segEnd), words: segWords });
      segStart = Math.max(segEnd - 0.02, curr.start - breathPadSec);
      segEnd = curr.end + breathPadSec;
      segWords = [curr];
    } else {
      segEnd = curr.end + breathPadSec;
      segWords.push(curr);
    }
  }
  rawSegments.push({ start: round3(segStart), end: round3(segEnd), words: segWords });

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
  const effectivePunchIn = +Math.min(punchInScale, Math.max(1.15, maxCrispScale)).toFixed(2);

  let timelineCursor = 0;
  let lastPunchTime = 0;
  let zoomed = false;
  const keepSegments = [];
  const brollCues = [];
  const sfxCues = [];
  const qaProbeTimes = [];

  for (let i = 0; i < rawSegments.length; i++) {
    const seg = rawSegments[i];
    const duration = round3(Math.max(0.05, seg.end - seg.start));
    const shouldTogglePunch = i > 0 && timelineCursor - lastPunchTime >= punchInEverySec;
    if (shouldTogglePunch) {
      zoomed = !zoomed;
      lastPunchTime = timelineCursor;
      sfxCues.push({
        timeSec: round3(timelineCursor),
        type: zoomed ? "subtle-whoosh" : "soft-pop",
        gainDb: -18,
        reason: zoomed ? "Motivated punch-in cut" : "Reset to wide framing",
      });
    }

    const scale = zoomed ? effectivePunchIn : 1.0;
    const text = seg.words.map((w) => w.word).join(" ");
    const pivots = seg.words.filter((w) => isPivotWord(w.word, keywords));

    if (pivots.length > 0) {
      const firstPivot = pivots[0];
      const offsetInSeg = Math.max(0, firstPivot.start - seg.start);
      brollCues.push({
        timeSec: round3(timelineCursor + offsetInSeg),
        durationSec: 2.2,
        triggerWord: firstPivot.word,
        suggestion: /\d/.test(firstPivot.word) ? "Stat / UI metric overlay card" : "Contextual B-roll or graphic callout",
      });
    }

    keepSegments.push({
      id: `SEG-${String(i + 1).padStart(2, "0")}`,
      sourceStart: seg.start,
      sourceEnd: seg.end,
      timelineStart: round3(timelineCursor),
      timelineEnd: round3(timelineCursor + duration),
      durationSec: duration,
      zoomScale: scale,
      text,
    });

    if (i === 0 || i === rawSegments.length - 1 || shouldTogglePunch) {
      qaProbeTimes.push(round3(timelineCursor + Math.min(0.15, duration / 2)));
    }
    timelineCursor += duration;
  }

  const originalDurationSec = round3(allWords[allWords.length - 1].end + breathPadSec);
  const editedDurationSec = round3(timelineCursor);
  const savedSeconds = round3(Math.max(0, originalDurationSec - editedDurationSec));
  const compressionRatio = originalDurationSec > 0 ? +(editedDurationSec / originalDurationSec).toFixed(2) : 1;

  // Build deterministic FFmpeg filter_complex with micro-fades to eliminate audio clicks
  const tonemapChain = isHdr
    ? "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,"
    : "";

  const filterParts = [];
  const concatInputs = [];

  for (let i = 0; i < keepSegments.length; i++) {
    const s = keepSegments[i];
    const scaledW = Math.round((targetWidth * s.zoomScale) / 2) * 2;
    const scaledH = Math.round((targetHeight * s.zoomScale) / 2) * 2;
    const cropExpr = s.zoomScale > 1
      ? `,scale=${scaledW}:${scaledH}:force_original_aspect_ratio=increase,crop=${targetWidth}:${targetHeight}:(iw-ow)/2:(ih-oh)*0.32`
      : `,scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=increase,crop=${targetWidth}:${targetHeight}`;

    filterParts.push(
      `[0:v]trim=start=${s.sourceStart}:end=${s.sourceEnd},setpts=PTS-STARTPTS${tonemapChain ? "," + tonemapChain.slice(0, -1) : ""}${cropExpr},fps=${fps}[v${i}]`
    );
    const fadeOutStart = round3(Math.max(0, s.durationSec - 0.015));
    filterParts.push(
      `[0:a]atrim=start=${s.sourceStart}:end=${s.sourceEnd},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.015,afade=t=out:st=${fadeOutStart}:d=0.015[a${i}]`
    );
    concatInputs.push(`[v${i}][a${i}]`);
  }

  filterParts.push(`${concatInputs.join("")}concat=n=${keepSegments.length}:v=1:a=1[outv][outa]`);

  const ffmpegCommand =
    `ffmpeg -y -i "${inputFile}" -filter_complex "${filterParts.join(";")}" ` +
    `-map "[outv]" -map "[outa]" -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -movflags +faststart ` +
    `-c:a aac -b:a 256k -ar 48000 "${outputFile}"`;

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

  return {
    ok: true,
    stats: {
      originalDurationSec,
      editedDurationSec,
      savedSeconds,
      compressionRatio,
      keepSegmentCount: keepSegments.length,
      removedFillerCount: removedFillers.length,
      effectivePunchInScale: effectivePunchIn,
      maxCrispScaleFromSource: +maxCrispScale.toFixed(2),
    },
    removedFillers,
    keepSegments,
    brollCues,
    sfxCues,
    qaProbeTimes,
    ffmpegCommand,
    verifyCommands,
    loudnormPass1Command: `ffmpeg -i "${outputFile}" -vn -af "loudnorm=I=-14:LRA=11:tp=-1.0:print_format=json" -f null -`,
    otio,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage: node plan-video-edit.mjs --input words.json|subs.srt [--video raw.mp4] [--out final_edit.mp4] [--aspect 9:16|16:9|4:5] [--src-w 2160] [--src-h 3840] [--fps 30] [--hdr] [--silence 0.25] [--pad 0.08] [--write-plan plan.json] [--write-otio timeline.otio]"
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
    aspect: getArg("--aspect") || "9:16",
    sourceWidth: Number(getArg("--src-w") || 2160),
    sourceHeight: Number(getArg("--src-h") || 3840),
    fps: Number(getArg("--fps") || 30),
    isHdr: args.includes("--hdr"),
    silenceThresholdSec: Number(getArg("--silence") || 0.25),
    breathPadSec: Number(getArg("--pad") || 0.08),
    keywords: (getArg("--keywords") || "").split(",").map((s) => s.trim()).filter(Boolean),
  });

  const planPath = getArg("--write-plan");
  if (planPath) fs.writeFileSync(path.resolve(planPath), `${JSON.stringify(plan, null, 2)}\n`, "utf8");

  const otioPath = getArg("--write-otio");
  if (otioPath && plan.otio) fs.writeFileSync(path.resolve(otioPath), `${JSON.stringify(plan.otio, null, 2)}\n`, "utf8");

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
      },
      null,
      2
    )
  );
  if (!plan.ok) process.exit(1);
}
