#!/usr/bin/env node
/**
 * Multi-Clip Montage, B-Roll Cutaway, Speed Ramp, xfade Transition & Beat-Sync
 * Timeline Compiler (OpenMontage / video-shotcraft / video-editing-skill pattern)
 * for professional-video-director. Zero dependencies, zero network calls.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COLOR_PRESETS } from "./professional-video-director--plan-video-edit.mjs";
import { getStylePack, STYLE_PACK_NAMES } from "./professional-video-director--style-packs.mjs";

export const VALID_TRANSITIONS = new Set([
  "none", "fade", "fadeblack", "wipeleft", "wiperight", "slideleft", "slideright",
  "slideup", "slidedown", "smoothleft", "smoothright", "circleopen", "dissolve", "zoomin",
]);

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

export function generateBeatGrid({ bpm = 120, durationSec = 30, offsetSec = 0, barsPerCut = 1 } = {}) {
  const beatDur = 60 / Math.max(40, bpm);
  const step = beatDur * Math.max(0.25, barsPerCut);
  const beats = [];
  for (let t = offsetSec; t < durationSec - 0.05; t += step) {
    beats.push(round3(t));
  }
  return {
    bpm,
    beatDurationSec: round3(beatDur),
    cutIntervalSec: round3(step),
    beatCount: beats.length,
    beats,
  };
}

function buildAtempoChain(speed) {
  // FFmpeg atempo accepts 0.5..2.0 per stage; chain safely for wider ranges
  const stages = [];
  let rem = speed;
  while (rem > 2.0) {
    stages.push("atempo=2.0");
    rem /= 2.0;
  }
  while (rem < 0.5) {
    stages.push("atempo=0.5");
    rem /= 0.5;
  }
  stages.push(`atempo=${rem.toFixed(4)}`);
  return stages.join(",");
}

export function compileTimelineSpec(spec) {
  const clips = Array.isArray(spec?.clips) ? spec.clips : [];
  if (clips.length === 0) {
    return { ok: false, error: "Timeline spec requires at least one clip in clips[]." };
  }
  const aspect = spec.aspect || "9:16";
  const width = aspect === "16:9" ? 1920 : 1080;
  const height = aspect === "16:9" ? 1080 : aspect === "4:5" ? 1350 : 1920;
  const fps = Number(spec.fps || 30);
  const pack = spec.stylePack ? getStylePack(spec.stylePack) : null;
  const colorKey = spec.colorPreset || (pack ? pack.id : "none");
  const colorChain = COLOR_PRESETS[colorKey] || "";
  const transition = spec.transition || "none";
  if (!VALID_TRANSITIONS.has(transition)) {
    throw new Error(`Invalid transition "${transition}". Valid: ${[...VALID_TRANSITIONS].join(", ")}`);
  }
  const transDur = transition === "none" ? 0 : Math.max(0.1, Number(spec.transitionDurationSec || 0.35));
  const brollOverlays = Array.isArray(spec.broll) ? spec.broll : [];
  const beatGrid = spec.bpm ? generateBeatGrid({ bpm: Number(spec.bpm), durationSec: Number(spec.targetDurationSec || 30), barsPerCut: Number(spec.beatsPerCut || 2) }) : null;

  const inputFiles = [];
  const filterParts = [];
  const normalizedClips = [];

  for (let i = 0; i < clips.length; i++) {
    const c = clips[i];
    const idx = inputFiles.length;
    inputFiles.push(c.file);
    const start = Math.max(0, Number(c.start || 0));
    const end = c.end !== undefined ? Number(c.end) : start + Number(c.duration || (beatGrid ? beatGrid.cutIntervalSec : 3.0));
    const rawDur = Math.max(0.2, end - start);
    const speed = Math.max(0.25, Math.min(4.0, Number(c.speed || 1.0)));
    const outDur = round3(rawDur / speed);
    const ptsExpr = speed === 1 ? "PTS-STARTPTS" : `(PTS-STARTPTS)/${speed.toFixed(4)}`;

    filterParts.push(
      `[${idx}:v]trim=start=${round3(start)}:end=${round3(end)},setpts=${ptsExpr}${colorChain ? "," + colorChain : ""},scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},fps=${fps},format=yuv420p[cv${i}]`
    );
    const atempo = speed === 1 ? "" : `,${buildAtempoChain(speed)}`;
    filterParts.push(
      `[${idx}:a]atrim=start=${round3(start)}:end=${round3(end)},asetpts=PTS-STARTPTS${atempo},aresample=48000[ca${i}]`
    );
    normalizedClips.push({ index: i, file: c.file, start: round3(start), end: round3(end), speed, durationSec: outDur });
  }

  // Chain clips with xfade + acrossfade OR clean concat
  let currentV = "[cv0]";
  let currentA = "[ca0]";
  let timelineDur = normalizedClips[0].durationSec;

  if (clips.length > 1 && transition !== "none") {
    for (let i = 1; i < normalizedClips.length; i++) {
      const safeTrans = Math.min(transDur, normalizedClips[i - 1].durationSec * 0.4, normalizedClips[i].durationSec * 0.4);
      const offset = round3(Math.max(0, timelineDur - safeTrans));
      const nextV = i === normalizedClips.length - 1 ? "[basev]" : `[xv${i}]`;
      const nextA = i === normalizedClips.length - 1 ? "[basea]" : `[xa${i}]`;
      filterParts.push(`${currentV}[cv${i}]xfade=transition=${transition}:duration=${round3(safeTrans)}:offset=${offset}${nextV}`);
      filterParts.push(`${currentA}[ca${i}]acrossfade=d=${round3(safeTrans)}:c1=tri:c2=tri${nextA}`);
      currentV = nextV;
      currentA = nextA;
      timelineDur = round3(timelineDur + normalizedClips[i].durationSec - safeTrans);
    }
  } else if (clips.length > 1) {
    const pairs = normalizedClips.map((c) => `[cv${c.index}][ca${c.index}]`).join("");
    filterParts.push(`${pairs}concat=n=${normalizedClips.length}:v=1:a=1[basev][basea]`);
    currentV = "[basev]";
    currentA = "[basea]";
    timelineDur = round3(normalizedClips.reduce((acc, c) => acc + c.durationSec, 0));
  } else {
    filterParts.push(`[cv0]null[basev]`);
    filterParts.push(`[ca0]anull[basea]`);
    currentV = "[basev]";
    currentA = "[basea]";
  }

  // Optional B-Roll Cutaways / Picture-in-Picture Overlays (preserves A-roll voice underneath — L/J-cut!)
  for (let b = 0; b < brollOverlays.length; b++) {
    const br = brollOverlays[b];
    const inIdx = inputFiles.length;
    inputFiles.push(br.file);
    const at = Math.max(0, Number(br.atSec || 0));
    const dur = Math.max(0.3, Number(br.durationSec || 2.5));
    const end = round3(at + dur);
    const mode = br.mode || "full"; // "full" cutaway or "pip" picture-in-picture card
    const bTag = `[br${b}]`;
    const outTag = b === brollOverlays.length - 1 ? "[outv]" : `[ov${b}]`;

    if (mode === "pip") {
      const pipW = Math.round((width * 0.78) / 2) * 2;
      const pipH = Math.round((height * 0.34) / 2) * 2;
      filterParts.push(
        `[${inIdx}:v]trim=start=0:end=${round3(dur)},setpts=PTS-STARTPTS+${round3(at)}/TB,scale=${pipW}:${pipH}:force_original_aspect_ratio=increase,crop=${pipW}:${pipH}[br_s${b}]`
      );
      filterParts.push(
        `${currentV}[br_s${b}]overlay=(W-w)/2:${Math.round(height * 0.16)}:enable='between(t,${round3(at)},${end})'${outTag}`
      );
    } else {
      filterParts.push(
        `[${inIdx}:v]trim=start=0:end=${round3(dur)},setpts=PTS-STARTPTS+${round3(at)}/TB,scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}${bTag}`
      );
      filterParts.push(
        `${currentV}${bTag}overlay=0:0:enable='between(t,${round3(at)},${end})'${outTag}`
      );
    }
    currentV = outTag;
  }

  if (brollOverlays.length === 0) {
    filterParts.push(`${currentV}null[outv]`);
  }
  filterParts.push(`${currentA}anull[outa]`);

  const outFile = spec.outputFile || "montage_output.mp4";
  const inputFlags = inputFiles.map((f) => `-i "${f}"`).join(" ");
  const ffmpegCommand =
    `ffmpeg -y ${inputFlags} -filter_complex "${filterParts.join(";")}" ` +
    `-map "[outv]" -map "[outa]" -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -movflags +faststart ` +
    `-c:a aac -b:a 256k -ar 48000 "${outFile}"`;

  return {
    ok: true,
    aspect,
    width,
    height,
    fps,
    stylePack: pack ? pack.id : null,
    transition,
    clipCount: normalizedClips.length,
    brollCount: brollOverlays.length,
    estimatedDurationSec: timelineDur,
    beatGrid,
    inputFiles,
    filterComplex: filterParts.join(";"),
    ffmpegCommand,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage:\n` +
      `  From manifest: node compose-timeline.mjs --spec timeline.json [--execute]\n` +
      `  Quick montage: node compose-timeline.mjs --clips a.mp4,b.mp4 [--transition smoothleft] [--bpm 124] [--style ${STYLE_PACK_NAMES.join("|")}] [--aspect 9:16|16:9] [--out montage.mp4] [--execute]`
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };

  let spec;
  const specFile = getArg("--spec");
  if (specFile) {
    spec = JSON.parse(fs.readFileSync(path.resolve(specFile), "utf8"));
  } else {
    const clipList = (getArg("--clips") || "").split(",").map((s) => s.trim()).filter(Boolean);
    spec = {
      clips: clipList.map((file) => ({ file, start: 0, duration: Number(getArg("--clip-dur") || 3.0) })),
      aspect: getArg("--aspect") || "9:16",
      stylePack: getArg("--style") || null,
      transition: getArg("--transition") || "smoothleft",
      bpm: getArg("--bpm") ? Number(getArg("--bpm")) : null,
      outputFile: getArg("--out") || "montage_output.mp4",
    };
  }

  const compiled = compileTimelineSpec(spec);
  if (!compiled.ok) {
    console.error(JSON.stringify(compiled, null, 2));
    process.exit(1);
  }

  if (args.includes("--execute")) {
    const ffArgs = ["-y"];
    for (const f of compiled.inputFiles) ffArgs.push("-i", path.resolve(f));
    ffArgs.push(
      "-filter_complex", compiled.filterComplex,
      "-map", "[outv]", "-map", "[outa]",
      "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
      "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
      path.resolve(spec.outputFile || "montage_output.mp4")
    );
    const res = spawnSync("ffmpeg", ffArgs, { encoding: "utf8", maxBuffer: 25 * 1024 * 1024 });
    if (res.status !== 0) {
      console.error(res.stderr);
      process.exit(1);
    }
  }

  console.log(JSON.stringify({ ...compiled, executed: args.includes("--execute") }, null, 2));
}
