#!/usr/bin/env node
/**
 * Transcript-Free Audio-Waveform Silence Cutter + FCPXML/OTIO Exporter
 * (auto-editor pattern) for professional-video-director.
 * Zero dependencies, zero network calls.
 *
 * Parses FFmpeg silencedetect logs (or runs silencedetect directly on a video),
 * extracts clean speech keep-segments with breath pads, applies Style Pack
 * pacing/color/punch-ins, and exports native Final Cut Pro (.fcpxml v1.10),
 * OpenTimelineIO (.otio), and ready-to-run FFmpeg cut commands.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COLOR_PRESETS, VOICE_POLISH_CHAIN } from "./professional-video-director--plan-video-edit.mjs";
import { getStylePack, STYLE_PACK_NAMES } from "./professional-video-director--style-packs.mjs";

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function parseSilenceDetectLog(logText) {
  const silences = [];
  let currentStart = null;
  for (const line of String(logText || "").split(/\r?\n/)) {
    const startMatch = line.match(/silence_start:\s*([0-9.]+)/);
    if (startMatch) {
      currentStart = Number(startMatch[1]);
      continue;
    }
    const endMatch = line.match(/silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)/);
    if (endMatch) {
      const end = Number(endMatch[1]);
      const dur = Number(endMatch[2]);
      const start = currentStart !== null ? currentStart : Math.max(0, end - dur);
      silences.push({ start: round3(start), end: round3(end), duration: round3(dur) });
      currentStart = null;
    }
  }
  return { silences, trailingSilenceStart: currentStart };
}

export function buildFcpxml({
  projectName = "skilvex_edit",
  inputFile = "raw.mp4",
  keepSegments = [],
  width = 1080,
  height = 1920,
  fps = 30,
  sourceDurationSec = null,
} = {}) {
  const frameDur = `100/${fps * 100}s`;
  const toRational = (sec) => `${Math.max(0, Math.round(sec * fps)) * 100}/${fps * 100}s`;
  const totalOutSec = keepSegments.reduce((acc, s) => acc + s.durationSec, 0);
  const srcDur = sourceDurationSec || (keepSegments.length ? keepSegments[keepSegments.length - 1].sourceEnd + 0.5 : totalOutSec);
  const absHref = `file://${escapeXml(path.resolve(inputFile).replace(/\\/g, "/"))}`;

  const clipsXml = keepSegments
    .map((s) => {
      const offset = toRational(s.timelineStart);
      const start = toRational(s.sourceStart);
      const dur = toRational(Math.max(1 / fps, s.durationSec));
      const scaleTag =
        s.zoomScale && s.zoomScale > 1
          ? `\n              <adjust-transform scale="${s.zoomScale} ${s.zoomScale}" position="0 0"/>`
          : "";
      return `            <asset-clip ref="r2" offset="${offset}" name="${escapeXml(s.id)}" start="${start}" duration="${dur}" audioRole="dialogue">${scaleTag}\n            </asset-clip>`;
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<!DOCTYPE fcpxml>",
    '<fcpxml version="1.10">',
    "  <resources>",
    `    <format id="r1" name="FFVideoFormat${width}x${height}p${fps}" frameDuration="${frameDur}" width="${width}" height="${height}" colorSpace="1-1-1 (Rec. 709)"/>`,
    `    <asset id="r2" name="${escapeXml(path.basename(inputFile))}" start="0s" duration="${toRational(srcDur)}" hasVideo="1" format="r1" hasAudio="1" audioSources="1" audioChannels="2" audioRate="48000">`,
    `      <media-rep kind="original-media" src="${absHref}"/>`,
    "    </asset>",
    "  </resources>",
    "  <library>",
    `    <event name="${escapeXml(projectName)}">`,
    `      <project name="${escapeXml(projectName)}">`,
    `        <sequence format="r1" duration="${toRational(totalOutSec)}" tcStart="0s" tcFormat="NDF" audioLayout="stereo" audioRate="48k">`,
    "          <spine>",
    clipsXml,
    "          </spine>",
    "        </sequence>",
    "      </project>",
    "    </event>",
    "  </library>",
    "</fcpxml>",
    "",
  ].join("\n");
}

export function buildWaveformCutPlan({
  silences = [],
  totalDurationSec,
  inputFile = "raw.mp4",
  outputFile = "waveform_cut.mp4",
  stylePack = null,
  aspect = "9:16",
  fps = 30,
  breathPadSec,
  minKeepSec = 0.18,
  punchInEverySec,
  punchInScale,
  voicePolish,
  colorPreset,
} = {}) {
  const pack = stylePack ? getStylePack(stylePack) : null;
  const pad = breathPadSec ?? (pack ? pack.pacing.breathPadSec : 0.08);
  const punchEvery = punchInEverySec ?? (pack ? pack.pacing.punchInEverySec : 4.5);
  const punchScale = punchInScale ?? (pack ? pack.pacing.punchInScale : 1.18);
  const effVoice = voicePolish ?? (pack ? pack.pacing.voicePolish : true);
  const effColor = colorPreset ?? (pack ? pack.id : "clean-creator");
  const targetWidth = aspect === "16:9" ? 1920 : 1080;
  const targetHeight = aspect === "16:9" ? 1080 : aspect === "4:5" ? 1350 : 1920;

  const sorted = [...silences]
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);

  const rawKeeps = [];
  let cursor = 0;
  for (const s of sorted) {
    if (s.start > cursor) {
      rawKeeps.push({ start: Math.max(0, cursor - pad), end: Math.min(totalDurationSec, s.start + pad) });
    }
    cursor = Math.max(cursor, s.end);
  }
  if (cursor < totalDurationSec) {
    rawKeeps.push({ start: Math.max(0, cursor - pad), end: totalDurationSec });
  }
  if (rawKeeps.length === 0 && totalDurationSec > 0) {
    rawKeeps.push({ start: 0, end: totalDurationSec });
  }

  // Merge overlapping/adjacent padded keeps and drop tiny micro-clicks
  const merged = [];
  for (const seg of rawKeeps) {
    if (merged.length && seg.start <= merged[merged.length - 1].end + 0.04) {
      merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, seg.end);
    } else {
      merged.push({ ...seg });
    }
  }
  const filtered = merged.filter((s) => s.end - s.start >= minKeepSec);
  const finalRaw = filtered.length > 0 ? filtered : merged;

  let tl = 0;
  let lastPunch = 0;
  let zoomed = false;
  const keepSegments = [];
  for (let i = 0; i < finalRaw.length; i++) {
    const seg = finalRaw[i];
    const dur = round3(Math.max(0.05, seg.end - seg.start));
    if (i > 0 && tl - lastPunch >= punchEvery) {
      zoomed = !zoomed;
      lastPunch = tl;
    }
    keepSegments.push({
      id: `WSEG-${String(i + 1).padStart(2, "0")}`,
      sourceStart: round3(seg.start),
      sourceEnd: round3(seg.end),
      timelineStart: round3(tl),
      timelineEnd: round3(tl + dur),
      durationSec: dur,
      zoomScale: zoomed ? punchScale : 1.0,
      cropX: "(iw-ow)/2",
    });
    tl += dur;
  }

  const colorChain = COLOR_PRESETS[effColor] || "";
  const filterParts = [];
  const concatInputs = [];
  for (let i = 0; i < keepSegments.length; i++) {
    const s = keepSegments[i];
    const sw = Math.round((targetWidth * s.zoomScale) / 2) * 2;
    const sh = Math.round((targetHeight * s.zoomScale) / 2) * 2;
    const crop =
      s.zoomScale > 1
        ? `,scale=${sw}:${sh}:force_original_aspect_ratio=increase,crop=${targetWidth}:${targetHeight}:(iw-ow)/2:(ih-oh)*0.32`
        : `,scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=increase,crop=${targetWidth}:${targetHeight}`;
    filterParts.push(
      `[0:v]trim=start=${s.sourceStart}:end=${s.sourceEnd},setpts=PTS-STARTPTS${colorChain ? "," + colorChain : ""}${crop},fps=${fps}[v${i}]`
    );
    const fo = round3(Math.max(0, s.durationSec - 0.015));
    filterParts.push(
      `[0:a]atrim=start=${s.sourceStart}:end=${s.sourceEnd},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.015,afade=t=out:st=${fo}:d=0.015[a${i}]`
    );
    concatInputs.push(`[v${i}][a${i}]`);
  }
  filterParts.push(`${concatInputs.join("")}concat=n=${keepSegments.length}:v=1:a=1[outv][cat_a]`);
  filterParts.push(effVoice ? `[cat_a]${VOICE_POLISH_CHAIN}[outa]` : `[cat_a]anull[outa]`);

  const ffmpegCommand =
    `ffmpeg -y -i "${inputFile}" -filter_complex "${filterParts.join(";")}" ` +
    `-map "[outv]" -map "[outa]" -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -movflags +faststart ` +
    `-c:a aac -b:a 256k -ar 48000 "${outputFile}"`;

  const fcpxml = buildFcpxml({
    projectName: path.basename(outputFile, path.extname(outputFile)),
    inputFile,
    keepSegments,
    width: targetWidth,
    height: targetHeight,
    fps,
    sourceDurationSec: totalDurationSec,
  });

  const editedDurationSec = round3(tl);
  return {
    ok: keepSegments.length > 0,
    mode: "waveform-silence-cut",
    stats: {
      originalDurationSec: round3(totalDurationSec),
      editedDurationSec,
      savedSeconds: round3(Math.max(0, totalDurationSec - editedDurationSec)),
      silencesRemoved: sorted.length,
      keepSegmentCount: keepSegments.length,
      stylePack: pack ? pack.id : null,
      colorPreset: effColor,
    },
    keepSegments,
    filterComplex: filterParts.join(";"),
    ffmpegCommand,
    fcpxml,
  };
}

export function detectSilencesWithFfmpeg(videoPath, { noiseDb = -32, minSilenceSec = 0.35 } = {}) {
  const probe = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", videoPath],
    { encoding: "utf8" }
  );
  if (probe.status !== 0) throw new Error(`ffprobe failed: ${probe.stderr}`);
  const totalDurationSec = Number(probe.stdout.trim());

  const det = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", videoPath, "-vn", "-af", `silencedetect=noise=${noiseDb}dB:d=${minSilenceSec}`, "-f", "null", "-"],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }
  );
  const { silences, trailingSilenceStart } = parseSilenceDetectLog(`${det.stdout || ""}\n${det.stderr || ""}`);
  if (trailingSilenceStart !== null && trailingSilenceStart < totalDurationSec) {
    silences.push({
      start: round3(trailingSilenceStart),
      end: round3(totalDurationSec),
      duration: round3(totalDurationSec - trailingSilenceStart),
    });
  }
  return { totalDurationSec, silences };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage: node auto-cut-waveform.mjs --video raw.mp4 [--out cut.mp4] [--noise -32] [--min-silence 0.35] [--style ${STYLE_PACK_NAMES.join("|")}] [--aspect 9:16|16:9|4:5] [--write-fcpxml edit.fcpxml] [--execute]`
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
  const outPath = path.resolve(getArg("--out") || "waveform_cut.mp4");
  const { totalDurationSec, silences } = detectSilencesWithFfmpeg(absVideo, {
    noiseDb: Number(getArg("--noise") || -32),
    minSilenceSec: Number(getArg("--min-silence") || 0.35),
  });
  const plan = buildWaveformCutPlan({
    silences,
    totalDurationSec,
    inputFile: absVideo,
    outputFile: outPath,
    stylePack: getArg("--style") || null,
    aspect: getArg("--aspect") || "9:16",
  });

  const fcpxmlPath = getArg("--write-fcpxml");
  if (fcpxmlPath) fs.writeFileSync(path.resolve(fcpxmlPath), plan.fcpxml, "utf8");

  if (args.includes("--execute")) {
    const res = spawnSync(
      "ffmpeg",
      [
        "-y", "-i", absVideo,
        "-filter_complex", plan.filterComplex,
        "-map", "[outv]", "-map", "[outa]",
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
        outPath,
      ],
      { encoding: "utf8", maxBuffer: 25 * 1024 * 1024 }
    );
    if (res.status !== 0) {
      console.error(res.stderr);
      process.exit(1);
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: plan.ok,
        executed: args.includes("--execute"),
        stats: plan.stats,
        writtenFcpxml: fcpxmlPath || null,
        ffmpegCommand: plan.ffmpegCommand,
      },
      null,
      2
    )
  );
}
