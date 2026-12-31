#!/usr/bin/env node
/**
 * Local environment probe, 2-pass loudnorm helper, ffprobe QA validator,
 * and visual Reels/Shorts/TikTok safe-zone review.html generator for
 * professional-video-director. Zero external dependencies, zero network calls.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { detectBrowserBinary } from "./professional-video-director--render-html-motion.mjs";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function commandExists(bin, args = ["-version"]) {
  try {
    const out = execFileSync(bin, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 5000 });
    return { installed: true, detail: (out.split(/\r?\n/)[0] || "").trim().slice(0, 120) };
  } catch {
    return { installed: false, detail: null };
  }
}

export function detectPythonWithModule(moduleName) {
  const candidates =
    process.platform === "win32"
      ? [
          path.join(os.homedir(), "AppData", "Local", "Python", "bin", "python.exe"),
          "py",
          "python",
          "python3",
        ]
      : ["python3", "python"];

  for (const bin of candidates) {
    if (bin.includes(path.sep) && !fs.existsSync(bin)) continue;
    const args = bin === "py" ? ["-3", "-c", `import ${moduleName}; print('ok')`] : ["-c", `import ${moduleName}; print('ok')`];
    const probe = commandExists(bin, args);
    if (probe.installed && probe.detail === "ok") {
      return { installed: true, pythonBin: bin };
    }
  }
  return { installed: false, pythonBin: null };
}

export function checkEnvironment() {
  const platform = os.platform();
  const ffmpeg = commandExists("ffmpeg", ["-version"]);
  const ffprobe = commandExists("ffprobe", ["-version"]);
  const whisperx = commandExists("whisperx", ["--help"]);
  const fasterWhisper = detectPythonWithModule("faster_whisper");
  const whisperCpp = commandExists("whisper-cli", ["--help"]).installed
    ? { installed: true, bin: "whisper-cli" }
    : commandExists("whisper", ["--help"]).installed
      ? { installed: true, bin: "whisper" }
      : { installed: false, bin: null };
  const ytDlpBin = commandExists("yt-dlp", ["--version"]);
  const ytDlpPy = ytDlpBin.installed ? { installed: true, pythonBin: null } : detectPythonWithModule("yt_dlp");
  const npxBin =
    platform === "win32"
      ? { installed: fs.existsSync(path.join(path.dirname(process.execPath), "npx.cmd")) }
      : commandExists("npx", ["--version"]);
  const chromePath = detectBrowserBinary();
  let hasLibass = false;

  if (ffmpeg.installed) {
    try {
      const filters = execFileSync("ffmpeg", ["-hide_banner", "-filters"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout: 5000,
      });
      hasLibass = /\bass\b/.test(filters);
    } catch {
      hasLibass = false;
    }
  }

  const installHint =
    platform === "win32"
      ? "winget install --id Gyan.FFmpeg -e"
      : platform === "darwin"
        ? "brew install ffmpeg"
        : "sudo apt install -y ffmpeg";

  const ytDlpHint =
    platform === "win32"
      ? "winget install --id yt-dlp.yt-dlp -e"
      : platform === "darwin"
        ? "brew install yt-dlp"
        : "pip install yt-dlp";

  const hasLocalTranscriber = whisperx.installed || fasterWhisper.installed || whisperCpp.installed;
  const hasYtDlp = ytDlpBin.installed || ytDlpPy.installed;

  return {
    os: platform,
    arch: os.arch(),
    node: process.version,
    ffmpeg: ffmpeg.installed,
    ffmpegVersion: ffmpeg.detail,
    hasLibass,
    ffprobe: ffprobe.installed,
    whisperx: whisperx.installed,
    fasterWhisper: fasterWhisper.installed,
    fasterWhisperPython: fasterWhisper.pythonBin,
    whisperCpp: whisperCpp.installed,
    whisperCppBin: whisperCpp.bin,
    hasLocalTranscriber,
    ytDlp: hasYtDlp,
    ytDlpVersion: ytDlpBin.detail || (ytDlpPy.installed ? `python:${ytDlpPy.pythonBin}` : null),
    remotionReady: npxBin.installed,
    hyperframesLocalReady: Boolean(chromePath && ffmpeg.installed),
    chromeBrowser: chromePath,
    readyForAutoRender: ffmpeg.installed && ffprobe.installed && hasLibass,
    installHints: {
      ffmpeg: ffmpeg.installed ? null : installHint,
      transcriber: hasLocalTranscriber ? null : "pip install faster-whisper (or pip install whisperx)",
      ytDlp: hasYtDlp ? null : ytDlpHint,
      hyperframesLocal: chromePath ? null : "Install Google Chrome, Edge, or Chromium for local HTML/CSS motion & CSS3 caption compositing",
    },
  };
}

export function parseLoudnormJson(logText) {
  const match = String(logText).match(/\{[\s\S]*?"input_i"\s*:[\s\S]*?\}/);
  if (!match) {
    return { ok: false, error: "Could not locate loudnorm JSON block in FFmpeg output." };
  }
  try {
    const data = JSON.parse(match[0]);
    const required = ["input_i", "input_lra", "input_tp", "input_thresh", "target_offset"];
    for (const key of required) {
      if (data[key] === undefined) {
        return { ok: false, error: `Missing loudnorm field "${key}".` };
      }
    }
    return {
      ok: true,
      measured: {
        inputI: Number(data.input_i),
        inputLra: Number(data.input_lra),
        inputTp: Number(data.input_tp),
        inputThresh: Number(data.input_thresh),
        targetOffset: Number(data.target_offset),
      },
      withinWebTarget: Number(data.input_i) >= -15 && Number(data.input_i) <= -13 && Number(data.input_tp) <= -1.0,
    };
  } catch (err) {
    return { ok: false, error: `Invalid loudnorm JSON: ${err.message}` };
  }
}

export function buildLoudnormPass2Filter(measured, { targetI = -14, targetLra = 11, targetTp = -1.0 } = {}) {
  return (
    `loudnorm=I=${targetI}:LRA=${targetLra}:tp=${targetTp}` +
    `:measured_I=${measured.inputI}` +
    `:measured_LRA=${measured.inputLra}` +
    `:measured_tp=${measured.inputTp}` +
    `:measured_thresh=${measured.inputThresh}` +
    `:offset=${measured.targetOffset}:linear=true`
  );
}

export function evaluateProbeReport(probeJson, {
  expectedWidth = 1080,
  expectedHeight = 1920,
  expectedFps = 30,
  expectedSampleRate = 48000,
  maxAvDriftSec = 0.08,
} = {}) {
  const streams = Array.isArray(probeJson?.streams) ? probeJson.streams : [];
  const video = streams.find((s) => s.codec_type === "video");
  const audio = streams.find((s) => s.codec_type === "audio");
  const issues = [];

  if (!video) {
    issues.push({ severity: "error", rule: "missing-video-stream", message: "No video stream found." });
  } else {
    if (Number(video.width) !== expectedWidth || Number(video.height) !== expectedHeight) {
      issues.push({
        severity: "error",
        rule: "resolution-mismatch",
        message: `Got ${video.width}x${video.height}, expected ${expectedWidth}x${expectedHeight}.`,
      });
    }
    if (video.pix_fmt && video.pix_fmt !== "yuv420p") {
      issues.push({
        severity: "error",
        rule: "non-web-pix-fmt",
        message: `Pixel format "${video.pix_fmt}" may fail on iOS/QuickTime; encode with yuv420p.`,
      });
    }
    if (video.r_frame_rate) {
      const [num, den = 1] = String(video.r_frame_rate).split("/").map(Number);
      const fps = den > 0 ? num / den : num;
      if (Math.abs(fps - expectedFps) > 0.2) {
        issues.push({
          severity: "warning",
          rule: "fps-mismatch",
          message: `Frame rate ${fps.toFixed(2)} differs from expected ${expectedFps} fps.`,
        });
      }
    }
  }

  if (!audio) {
    issues.push({ severity: "warning", rule: "missing-audio-stream", message: "No audio stream found." });
  } else {
    if (Number(audio.sample_rate) !== expectedSampleRate) {
      issues.push({
        severity: "warning",
        rule: "sample-rate-mismatch",
        message: `Audio sample rate is ${audio.sample_rate} Hz; expected ${expectedSampleRate} Hz.`,
      });
    }
  }

  if (video?.duration && audio?.duration) {
    const drift = Math.abs(Number(video.duration) - Number(audio.duration));
    if (drift > maxAvDriftSec) {
      issues.push({
        severity: "error",
        rule: "av-duration-drift",
        message: `A/V duration drift is ${drift.toFixed(3)}s (> ${maxAvDriftSec}s cap).`,
      });
    }
  }

  return {
    ok: !issues.some((i) => i.severity === "error"),
    videoSummary: video ? { codec: video.codec_name, width: video.width, height: video.height, pixFmt: video.pix_fmt, fps: video.r_frame_rate } : null,
    audioSummary: audio ? { codec: audio.codec_name, sampleRate: audio.sample_rate, channels: audio.channels } : null,
    issues,
  };
}

export function buildReviewHtml({
  videoFile = "final_edit.mp4",
  frames = [],
  aspect = "9:16",
  probeSummary = null,
  loudnessSummary = null,
} = {}) {
  const isVertical = aspect === "9:16";
  const frameCards = frames
    .map((f, idx) => {
      const src = escapeHtml(f.src || f);
      const label = escapeHtml(f.label || `QA Frame ${idx + 1}`);
      const safeOverlay = isVertical
        ? `<div class="mask mask-top">TOP 220px UI</div>
           <div class="mask mask-bottom">BOTTOM 450px CAPTION / HANDLE ZONE (y &gt; 1470)</div>
           <div class="mask mask-right">RAIL</div>`
        : `<div class="mask mask-action-safe">Title-Safe 85%</div>`;
      return `<article class="card">
        <div class="stage ${isVertical ? "vertical" : "wide"}">
          <img src="${src}" alt="${label}" loading="lazy" />
          ${safeOverlay}
        </div>
        <p class="cap">${label}</p>
      </article>`;
    })
    .join("\n");

  const statusLine = probeSummary
    ? `<span class="badge ${probeSummary.ok ? "ok" : "err"}">ffprobe: ${probeSummary.ok ? "PASS" : "ISSUES"}</span>`
    : "";
  const lufsLine = loudnessSummary
    ? `<span class="badge ${loudnessSummary.withinWebTarget ? "ok" : "warn"}">Loudness: ${loudnessSummary.measured.inputI} LUFS / ${loudnessSummary.measured.inputTp} dBTP</span>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>SKILVEX Video QA Review — ${escapeHtml(videoFile)}</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0b0e14; color: #f1f5f9; padding: 24px; }
  header { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  h1 { font-size: 18px; margin: 0; }
  .badge { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; background: #1e293b; }
  .badge.ok { background: #14532d; color: #86efac; }
  .badge.warn { background: #78350f; color: #fde68a; }
  .badge.err { background: #7f1d1d; color: #fca5a5; }
  button { background: #38bdf8; color: #082f49; border: 0; border-radius: 8px; padding: 8px 14px; font-weight: 700; cursor: pointer; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(${isVertical ? "240px" : "420px"}, 1fr)); gap: 18px; }
  .card { background: #111827; border: 1px solid #1f2937; border-radius: 12px; overflow: hidden; padding: 10px; }
  .stage { position: relative; background: #000; border-radius: 8px; overflow: hidden; }
  .stage.vertical { aspect-ratio: 9 / 16; }
  .stage.wide { aspect-ratio: 16 / 9; }
  .stage img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .mask { position: absolute; pointer-events: none; font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; text-align: center; transition: opacity .15s; }
  .hide-masks .mask { opacity: 0; }
  .mask-top { top: 0; left: 0; right: 0; height: 11.46%; background: rgba(239, 68, 68, 0.28); border-bottom: 1px dashed #ef4444; color: #fecaca; }
  .mask-bottom { bottom: 0; left: 0; right: 0; height: 23.44%; background: rgba(239, 68, 68, 0.32); border-top: 1px dashed #ef4444; color: #fecaca; }
  .mask-right { top: 60.15%; bottom: 23.44%; right: 0; width: 10.5%; background: rgba(245, 158, 11, 0.30); border-left: 1px dashed #f59e0b; color: #fde68a; writing-mode: vertical-rl; }
  .mask-action-safe { inset: 7.5%; border: 1px dashed #38bdf8; color: #bae6fd; align-items: flex-start; padding-top: 6px; }
  .cap { margin: 8px 2px 2px; font-size: 12px; color: #94a3b8; }
</style>
</head>
<body>
  <header>
    <div>
      <h1>QA Safe-Zone Review: ${escapeHtml(videoFile)}</h1>
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">${statusLine}${lufsLine}</div>
    </div>
    <button onclick="document.body.classList.toggle('hide-masks')">Toggle Safe-Zone Overlay</button>
  </header>
  <section class="grid">${frameCards || "<p>No frames supplied.</p>"}</section>
</body>
</html>
`;
}

function runTwoPassLoudnorm(inputPath, outputPath) {
  const env = checkEnvironment();
  if (!env.ffmpeg) {
    throw new Error(`ffmpeg is not installed. Install hint: ${env.installHints.ffmpeg}`);
  }
  const pass1 = spawnSync(
    "ffmpeg",
    ["-hide_banner", "-i", inputPath, "-vn", "-af", "loudnorm=I=-14:LRA=11:tp=-1.0:print_format=json", "-f", "null", "-"],
    { encoding: "utf8" }
  );
  const pass1Stderr = `${pass1.stdout || ""}\n${pass1.stderr || ""}`;
  const parsed = parseLoudnormJson(pass1Stderr);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }
  const filter = buildLoudnormPass2Filter(parsed.measured);
  execFileSync(
    "ffmpeg",
    ["-y", "-i", inputPath, "-c:v", "copy", "-af", filter, "-ar", "48000", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", outputPath],
    { stdio: "inherit" }
  );
  return { ok: true, measured: parsed.measured, pass2Filter: filter, outputPath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage:\n" +
        "  node verify-and-review.mjs --check-env\n" +
        "  node verify-and-review.mjs --loudnorm-pass2 --pass1-log log.txt\n" +
        "  node verify-and-review.mjs --run-loudnorm --in rough.mp4 --out master.mp4\n" +
        "  node verify-and-review.mjs --build-review --frames f1.png,f2.png --video final.mp4 [--aspect 9:16|16:9] [--out review.html]"
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };

  if (args.includes("--check-env")) {
    console.log(JSON.stringify(checkEnvironment(), null, 2));
    process.exit(0);
  }

  if (args.includes("--loudnorm-pass2")) {
    const logPath = getArg("--pass1-log");
    if (!logPath) {
      console.error("Missing --pass1-log <file>");
      process.exit(2);
    }
    const parsed = parseLoudnormJson(fs.readFileSync(path.resolve(logPath), "utf8"));
    if (!parsed.ok) {
      console.error(JSON.stringify(parsed, null, 2));
      process.exit(1);
    }
    console.log(JSON.stringify({ ...parsed, pass2Filter: buildLoudnormPass2Filter(parsed.measured) }, null, 2));
    process.exit(0);
  }

  if (args.includes("--run-loudnorm")) {
    const inFile = getArg("--in");
    const outFile = getArg("--out");
    if (!inFile || !outFile) {
      console.error("Missing --in <rough.mp4> or --out <master.mp4>");
      process.exit(2);
    }
    try {
      const res = runTwoPassLoudnorm(path.resolve(inFile), path.resolve(outFile));
      console.log(JSON.stringify(res, null, 2));
      process.exit(0);
    } catch (err) {
      console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
      process.exit(1);
    }
  }

  if (args.includes("--build-review")) {
    const framesRaw = getArg("--frames") || "";
    const frames = framesRaw.split(",").map((s) => s.trim()).filter(Boolean).map((src, i) => ({ src, label: `QA Frame ${i + 1} (${src})` }));
    const html = buildReviewHtml({
      videoFile: getArg("--video") || "final_edit.mp4",
      frames,
      aspect: getArg("--aspect") || "9:16",
    });
    const outFile = path.resolve(getArg("--out") || "review.html");
    fs.writeFileSync(outFile, html, "utf8");
    console.log(JSON.stringify({ ok: true, outHtml: outFile, frameCount: frames.length }, null, 2));
    process.exit(0);
  }
}
