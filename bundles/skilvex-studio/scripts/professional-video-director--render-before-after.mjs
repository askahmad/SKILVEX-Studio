#!/usr/bin/env node
/**
 * Pinterest-Grade Raw-to-Edit Before/After Showcase Reel Generator
 * for professional-video-director (v1.3.0). Zero npm deps, zero network calls.
 *
 * Composites a raw clip ("RAW" / "BEFORE") and its finished edited version
 * ("PRO EDIT" / "AFTER") into a viral Pinterest showcase layout:
 *  - Textured backdrop (dark topographic contours, warm cream editorial paper,
 *    amber studio glow, or cobalt creator glow)
 *  - Floating elevated cards (muted RAW card on left, larger glowing EDITED card on right)
 *  - Crisp pill/editorial headers + dashed transformation arrow
 *  - Animated multi-track NLE Timeline visualizer bar with moving playhead
 *  - Clean audio handoff (either edited mastered audio throughout, or raw -> edited switch)
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { detectBrowserBinary } from "./professional-video-director--render-html-motion.mjs";
import { getStylePack, STYLE_PACK_NAMES } from "./professional-video-director--style-packs.mjs";

export const SHOWCASE_THEMES = {
  "dark-topo": {
    id: "dark-topo",
    label: "Dark Topographic Studio",
    bgCss: "radial-gradient(circle at 72% 38%, rgba(239,68,68,0.18), transparent 46%), #08090d",
    accent: "#ef4444",
    secondary: "#f8fafc",
    text: "#f8fafc",
    mutedText: "rgba(248, 250, 252, 0.68)",
    badgeBg: "rgba(18, 12, 16, 0.90)",
    cardBorder: "rgba(239, 68, 68, 0.62)",
    rawBorder: "rgba(255, 255, 255, 0.20)",
    pattern: "topo",
    ffmpegBg: "0x08090d",
  },
  "cream-paper": {
    id: "cream-paper",
    label: "Editorial Cream Paper",
    bgCss: "radial-gradient(circle at 70% 35%, rgba(194,65,12,0.08), transparent 48%), #ebe7df",
    accent: "#c2410c",
    secondary: "#18181b",
    text: "#18181b",
    mutedText: "rgba(24, 24, 27, 0.68)",
    badgeBg: "rgba(250, 247, 242, 0.95)",
    cardBorder: "rgba(24, 24, 27, 0.82)",
    rawBorder: "rgba(24, 24, 27, 0.35)",
    pattern: "paper",
    ffmpegBg: "0xebe7df",
  },
  "amber-glow": {
    id: "amber-glow",
    label: "Warm Amber Studio Glow",
    bgCss: "radial-gradient(circle at 68% 34%, rgba(245,158,11,0.28), transparent 52%), #0b0804",
    accent: "#f59e0b",
    secondary: "#facc15",
    text: "#faf5eb",
    mutedText: "rgba(250, 245, 235, 0.72)",
    badgeBg: "rgba(26, 18, 8, 0.90)",
    cardBorder: "rgba(250, 204, 21, 0.68)",
    rawBorder: "rgba(255, 255, 255, 0.22)",
    pattern: "glow",
    ffmpegBg: "0x0b0804",
  },
  "cobalt-glow": {
    id: "cobalt-glow",
    label: "Cobalt Creator Aura",
    bgCss: "radial-gradient(circle at 68% 36%, rgba(59,130,246,0.34), transparent 54%), #050918",
    accent: "#60a5fa",
    secondary: "#c4b5fd",
    text: "#f8fafc",
    mutedText: "rgba(226, 232, 240, 0.72)",
    badgeBg: "rgba(10, 18, 42, 0.90)",
    cardBorder: "rgba(96, 165, 250, 0.68)",
    rawBorder: "rgba(255, 255, 255, 0.22)",
    pattern: "grid",
    ffmpegBg: "0x050918",
  },
};

export const SHOWCASE_THEME_NAMES = Object.keys(SHOWCASE_THEMES);

export function resolveShowcaseTheme(theme, stylePack) {
  if (theme && SHOWCASE_THEMES[theme]) return SHOWCASE_THEMES[theme];
  if (stylePack) {
    const pack = getStylePack(stylePack);
    if (pack.htmlTheme?.beforeAfterTheme && SHOWCASE_THEMES[pack.htmlTheme.beforeAfterTheme]) {
      return SHOWCASE_THEMES[pack.htmlTheme.beforeAfterTheme];
    }
    if (pack.htmlTheme?.paperCutout || pack.id === "quiet-luxury" || pack.id === "tech-flash") {
      return SHOWCASE_THEMES["cream-paper"];
    }
    if (pack.id === "copper-luxe" || pack.id === "money-motion" || pack.id === "cine-yellow" || pack.id === "film-35mm") {
      return SHOWCASE_THEMES["amber-glow"];
    }
    if (pack.id === "glass-vox" || pack.id === "hot-mic") {
      return SHOWCASE_THEMES["cobalt-glow"];
    }
  }
  return SHOWCASE_THEMES["dark-topo"];
}

export function computeShowcaseLayout(aspect = "9:16") {
  if (aspect === "16:9") {
    return {
      width: 1920,
      height: 1080,
      raw: { x: 110, y: 200, w: 620, h: 620 },
      edited: { x: 830, y: 120, w: 980, h: 740 },
      timeline: { x: 180, y: 900, w: 1560, h: 124 },
      titleY: 56,
    };
  }
  // Default 9:16 Pinterest / Reels / Shorts showcase layout (safe above y=1470 or full showcase)
  return {
    width: 1080,
    height: 1920,
    raw: { x: 48, y: 460, w: 356, h: 632 },
    edited: { x: 444, y: 310, w: 588, h: 1044 },
    timeline: { x: 74, y: 1418, w: 932, h: 224 },
    titleY: 168,
  };
}

export function buildBeforeAfterShowcaseHtml({
  aspect = "9:16",
  stylePack = "crimson-noir",
  theme = null,
  labelBefore = "RAW",
  labelAfter = "PRO EDIT",
  headline = "RAW FOOTAGE -> PRO EDIT",
  showTimeline = true,
  durationSec = 15,
} = {}) {
  const th = resolveShowcaseTheme(theme, stylePack);
  const lay = computeShowcaseLayout(aspect);
  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const bgPatternSvg =
    th.pattern === "topo"
      ? `<svg class="bg-svg" viewBox="0 0 ${lay.width} ${lay.height}" fill="none" xmlns="http://www.w3.org/2000/svg">
           <path d="M-120 260 C240 140, 420 420, 1220 210" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
           <path d="M-120 520 C300 380, 560 700, 1240 460" stroke="rgba(255,255,255,0.05)" stroke-width="2"/>
           <path d="M-100 940 C320 790, 620 1160, 1220 880" stroke="rgba(255,255,255,0.05)" stroke-width="2"/>
           <path d="M-80 1320 C360 1180, 680 1540, 1200 1280" stroke="rgba(255,255,255,0.06)" stroke-width="2"/>
           <path d="M-60 1680 C340 1560, 720 1840, 1200 1620" stroke="rgba(255,255,255,0.05)" stroke-width="2"/>
         </svg>`
      : th.pattern === "grid"
        ? `<div class="bg-grid"></div>`
        : "";

  const tracks = [
    { label: "V4 FX", color: "#facc15", blocks: [[4, 18], [26, 22], [56, 15], [76, 18]] },
    { label: "V3 CAP", color: "#c084fc", blocks: [[2, 12], [16, 14], [33, 16], [52, 14], [69, 13], [84, 12]] },
    { label: "V2 B-RL", color: "#38bdf8", blocks: [[10, 14], [38, 18], [64, 15]] },
    { label: "V1 CUT", color: "#4ade80", blocks: [[0, 22], [23, 21], [45, 25], [71, 27]] },
    { label: "A1 SFX", color: "#f87171", blocks: [[0, 6], [22, 5], [44, 6], [64, 5], [71, 6]] },
  ];

  const trackRowsHtml = tracks
    .map(
      (tr) => `
      <div class="tl-row">
        <div class="tl-name">${tr.label}</div>
        <div class="tl-lane">
          ${tr.blocks
            .map(
              ([left, width]) =>
                `<div class="tl-clip" style="left:${left}%;width:${width}%;background:${tr.color};"></div>`
            )
            .join("")}
        </div>
      </div>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${lay.width}px; height: ${lay.height}px; overflow: hidden;
    background: transparent !important;
    font-family: PlusJakartaSans, 'Segoe UI', Helvetica Neue, sans-serif;
    color: ${th.text};
  }
  .bg-layer {
    position: absolute; inset: 0;
    background: ${th.bgCss};
    z-index: 0;
  }
  .bg-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .bg-grid {
    position: absolute; inset: 0;
    background-image: linear-gradient(rgba(96,165,250,0.07) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(96,165,250,0.07) 1px, transparent 1px);
    background-size: 56px 56px;
  }
  .headline {
    position: absolute; top: ${lay.titleY}px; left: 0; right: 0; text-align: center;
    font-size: ${aspect === "16:9" ? 42 : 44}px; font-weight: 900; letter-spacing: 0.08em;
    color: ${th.text};
    text-shadow: 0 8px 30px rgba(0,0,0,0.45);
    z-index: 5;
  }
  .headline span { color: ${th.accent}; }
  .card-frame {
    position: absolute; border-radius: 26px; pointer-events: none; z-index: 6;
  }
  .raw-frame {
    left: ${lay.raw.x}px; top: ${lay.raw.y}px; width: ${lay.raw.w}px; height: ${lay.raw.h}px;
    border: 3px solid ${th.rawBorder};
    box-shadow: 0 24px 60px rgba(0,0,0,0.42);
  }
  .edited-frame {
    left: ${lay.edited.x}px; top: ${lay.edited.y}px; width: ${lay.edited.w}px; height: ${lay.edited.h}px;
    border: 4px solid ${th.cardBorder};
    box-shadow: 0 28px 80px rgba(0,0,0,0.58), 0 0 46px ${th.accent}55;
  }
  .badge {
    position: absolute; padding: 10px 26px; border-radius: 999px;
    font-weight: 900; font-size: 28px; letter-spacing: 0.08em; z-index: 8;
    box-shadow: 0 12px 30px rgba(0,0,0,0.38);
  }
  .badge-raw {
    left: ${lay.raw.x + Math.round(lay.raw.w / 2)}px;
    top: ${lay.raw.y - 68}px;
    transform: translateX(-50%);
    background: ${th.badgeBg};
    color: ${th.mutedText};
    border: 2px solid ${th.rawBorder};
  }
  .badge-after {
    left: ${lay.edited.x + Math.round(lay.edited.w / 2)}px;
    top: ${lay.edited.y - 72}px;
    transform: translateX(-50%);
    background: linear-gradient(90deg, ${th.accent}, ${th.secondary});
    color: #0b0b0f;
    box-shadow: 0 10px 34px ${th.accent}66;
  }
  .arrow-svg {
    position: absolute;
    left: ${lay.raw.x + lay.raw.w - 30}px;
    top: ${lay.raw.y - 96}px;
    width: 140px; height: 90px; z-index: 7;
  }
  .timeline-box {
    display: ${showTimeline ? "flex" : "none"};
    flex-direction: column; justify-content: space-between;
    position: absolute;
    left: ${lay.timeline.x}px; top: ${lay.timeline.y}px;
    width: ${lay.timeline.w}px; height: ${lay.timeline.h}px;
    padding: 18px 22px; border-radius: 22px;
    background: rgba(11, 14, 22, 0.90);
    border: 2px solid ${th.cardBorder};
    box-shadow: 0 22px 60px rgba(0,0,0,0.55), 0 0 32px ${th.accent}33;
    z-index: 9; overflow: hidden;
  }
  .tl-head {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 20px; font-weight: 800; letter-spacing: 0.14em; color: ${th.accent};
    margin-bottom: 8px;
  }
  .tl-tc { font-family: Consolas, monospace; color: #f8fafc; font-size: 20px; }
  .tl-tracks { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; }
  .tl-row { display: flex; align-items: center; gap: 12px; height: 22px; }
  .tl-name { width: 78px; font-size: 13px; font-weight: 800; color: rgba(248,250,252,0.68); font-family: Consolas, monospace; }
  .tl-lane { position: relative; flex: 1; height: 100%; background: rgba(255,255,255,0.06); border-radius: 6px; overflow: hidden; }
  .tl-clip { position: absolute; top: 2px; bottom: 2px; border-radius: 5px; opacity: 0.88; }
  .playhead {
    position: absolute; top: -4px; bottom: -4px; left: 90px; width: 3px;
    background: #ffffff; box-shadow: 0 0 12px ${th.accent}; z-index: 12;
  }
</style>
</head>
<body>
  <div class="bg-layer" id="bgLayer">${bgPatternSvg}</div>
  <div class="headline">${esc(headline).replace(/(-&gt;|→|\/)/, "<span>$1</span>")}</div>
  <div class="badge badge-raw">${esc(labelBefore)}</div>
  <div class="badge badge-after">${esc(labelAfter)}</div>
  <svg class="arrow-svg" viewBox="0 0 140 90" fill="none">
    <path d="M12 72 C48 16, 94 14, 126 42" stroke="${th.accent}" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round"/>
    <path d="M112 36 L128 43 L118 56" stroke="${th.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <div class="card-frame raw-frame"></div>
  <div class="card-frame edited-frame"></div>
  <div class="timeline-box">
    <div class="tl-head"><span>TIMELINE</span><span class="tl-tc" id="tc">00:00:00:00</span></div>
    <div class="tl-tracks">
      ${trackRowsHtml}
      <div class="playhead" id="playhead"></div>
    </div>
  </div>
<script>
const DUR = ${Math.max(1, Number(durationSec) || 15)};
const playhead = document.getElementById('playhead');
const tc = document.getElementById('tc');
const bgLayer = document.getElementById('bgLayer');

// mode: "bg" renders full opaque backdrop; "hud" hides opaque bg so frames overlay transparently over videos
window.__setMode = function(mode) {
  bgLayer.style.display = mode === 'hud' ? 'none' : 'block';
};
window.__setTime = function(t) {
  const pct = Math.min(1, Math.max(0, t / DUR));
  const lanePx = ${lay.timeline.w - 44 - 90};
  playhead.style.left = (90 + pct * lanePx).toFixed(1) + 'px';
  const mins = String(Math.floor(t / 60)).padStart(2, '0');
  const secs = String(Math.floor(t % 60)).padStart(2, '0');
  const frms = String(Math.floor((t % 1) * 30)).padStart(2, '0');
  tc.textContent = '00:' + mins + ':' + secs + ':' + frms;
};
</script>
</body>
</html>`;

  return {
    ok: true,
    theme: th.id,
    themeLabel: th.label,
    aspect,
    layout: lay,
    showTimeline,
    html,
  };
}

export function buildBeforeAfterPlan({
  rawPath = "raw.mp4",
  editedPath = "final_captioned.mp4",
  outPath = "before_after_showcase.mp4",
  aspect = "9:16",
  stylePack = "crimson-noir",
  theme = null,
  labelBefore = "RAW",
  labelAfter = "PRO EDIT",
  headline = "RAW FOOTAGE -> PRO EDIT",
  showTimeline = true,
  audioMode = "edited",
  switchAudioAtSec = 2.2,
  fps = 30,
  durationSec = 15,
} = {}) {
  const th = resolveShowcaseTheme(theme, stylePack);
  const lay = computeShowcaseLayout(aspect);
  const safeDur = Math.max(2, Number(durationSec) || 15);
  const sw = Math.min(safeDur - 0.5, Math.max(0.5, Number(switchAudioAtSec) || 2.2));

  // Pure FFmpeg filter_complex (works with or without Chrome CDP HUD overlay)
  const videoFilter = [
    `color=c=${th.ffmpegBg}:s=${lay.width}x${lay.height}:r=${fps}:d=${safeDur}[bg]`,
    `[0:v]scale=${lay.raw.w}:${lay.raw.h}:flags=lanczos:force_original_aspect_ratio=increase,crop=${lay.raw.w}:${lay.raw.h},eq=saturation=0.82:contrast=0.95,fps=${fps},format=yuv420p[raw_card]`,
    `[1:v]scale=${lay.edited.w}:${lay.edited.h}:flags=lanczos:force_original_aspect_ratio=increase,crop=${lay.edited.w}:${lay.edited.h},fps=${fps},format=yuv420p[edit_card]`,
    `[bg][raw_card]overlay=${lay.raw.x}:${lay.raw.y}:shortest=1[s1]`,
    `[s1][edit_card]overlay=${lay.edited.x}:${lay.edited.y}:shortest=1[vout]`,
  ];

  const audioFilter =
    audioMode === "switch"
      ? [
          `[0:a]atrim=start=0:end=${sw},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, sw - 0.15).toFixed(2)}:d=0.15[a_raw]`,
          `[1:a]atrim=start=${sw}:end=${safeDur},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.15[a_ed]`,
          `[a_raw][a_ed]concat=n=2:v=0:a=1[aout]`,
        ]
      : [`[1:a]atrim=start=0:end=${safeDur},asetpts=PTS-STARTPTS[aout]`];

  const filterComplex = [...videoFilter, ...audioFilter].join(";");
  const ffmpegCommand =
    `ffmpeg -y -i "${rawPath}" -i "${editedPath}" -filter_complex "${filterComplex}" ` +
    `-map "[vout]" -map "[aout]" -t ${safeDur} -c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -movflags +faststart ` +
    `-c:a aac -b:a 256k -ar 48000 "${outPath}"`;

  const htmlShowcase = buildBeforeAfterShowcaseHtml({
    aspect,
    stylePack,
    theme: th.id,
    labelBefore,
    labelAfter,
    headline,
    showTimeline,
    durationSec: safeDur,
  });

  return {
    ok: true,
    rawPath: path.resolve(rawPath),
    editedPath: path.resolve(editedPath),
    outPath: path.resolve(outPath),
    aspect,
    stylePack,
    theme: th.id,
    audioMode,
    durationSec: safeDur,
    layout: lay,
    filterComplex,
    ffmpegCommand,
    html: htmlShowcase.html,
  };
}

function probeDuration(videoPath) {
  const res = spawnSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", videoPath],
    { encoding: "utf8" }
  );
  if (res.status === 0 && Number(res.stdout.trim()) > 0) return Number(res.stdout.trim());
  return 15;
}

function launchChromeHeadless(chromeBin, width, height) {
  return new Promise((resolve, reject) => {
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-ba-"));
    const proc = spawn(
      chromeBin,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--hide-scrollbars",
        `--window-size=${width},${height}`,
        "--remote-debugging-port=0",
        `--user-data-dir=${userDir}`,
        "about:blank",
      ],
      { stdio: ["ignore", "pipe", "pipe"] }
    );
    let errBuf = "";
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error("Timed out launching Chrome CDP for before/after showcase."));
    }, 15000);
    proc.stderr.on("data", (d) => {
      errBuf += d.toString("utf8");
      const m = errBuf.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve({ proc, wsUrl: m[1], userDir });
      }
    });
    proc.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

export async function renderBeforeAfterVideo({
  rawPath,
  editedPath,
  outPath = "before_after_showcase.mp4",
  aspect = "9:16",
  stylePack = "crimson-noir",
  theme = null,
  labelBefore = "RAW",
  labelAfter = "PRO EDIT",
  headline = "RAW FOOTAGE -> PRO EDIT",
  showTimeline = true,
  audioMode = "edited",
  fps = 30,
  chromePath = null,
  dryRun = false,
} = {}) {
  const absRaw = path.resolve(rawPath);
  const absEdited = path.resolve(editedPath);
  const absOut = path.resolve(outPath);
  const browserBin = detectBrowserBinary(chromePath);

  const dur = !dryRun && fs.existsSync(absEdited) ? probeDuration(absEdited) : 15;
  const plan = buildBeforeAfterPlan({
    rawPath: absRaw,
    editedPath: absEdited,
    outPath: absOut,
    aspect,
    stylePack,
    theme,
    labelBefore,
    labelAfter,
    headline,
    showTimeline,
    audioMode,
    fps,
    durationSec: dur,
  });

  if (dryRun) {
    return {
      ok: true,
      mode: "dry-run",
      browserDetected: browserBin,
      theme: plan.theme,
      aspect: plan.aspect,
      layout: plan.layout,
      outPath: absOut,
      ffmpegCommand: plan.ffmpegCommand,
    };
  }

  if (!fs.existsSync(absRaw)) throw new Error(`Raw video not found: ${absRaw}`);
  if (!fs.existsSync(absEdited)) throw new Error(`Edited video not found: ${absEdited}`);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });

  // Fast path if Chrome is unavailable: direct FFmpeg side-by-side composite
  if (!browserBin) {
    const res = spawnSync(
      "ffmpeg",
      [
        "-y", "-i", absRaw, "-i", absEdited,
        "-filter_complex", plan.filterComplex,
        "-map", "[vout]", "-map", "[aout]",
        "-t", String(plan.durationSec),
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
        absOut,
      ],
      { encoding: "utf8", maxBuffer: 25 * 1024 * 1024 }
    );
    if (res.status !== 0) {
      throw new Error(`ffmpeg before/after render failed: ${String(res.stderr || "").slice(-600)}`);
    }
    return { ok: true, mode: "ffmpeg-only", theme: plan.theme, outPath: absOut, sizeBytes: fs.statSync(absOut).size };
  }

  // Full Pinterest quality path: render textured backdrop PNG + animated transparent HUD/timeline PNG stream via CDP
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-bahtml-"));
  fs.writeFileSync(path.join(tmpDir, "showcase.html"), plan.html, "utf8");
  const bgPngPath = path.join(tmpDir, "backdrop.png");

  const server = await new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      fs.createReadStream(path.join(tmpDir, "showcase.html")).pipe(res);
    });
    s.listen(0, "127.0.0.1", () => resolve(s));
  });
  const port = server.address().port;
  const { proc: chrome, wsUrl, userDir } = await launchChromeHeadless(browserBin, plan.layout.width, plan.layout.height);

  try {
    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let msgId = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message));
        else resolve(m.result);
      }
    };
    const send = (method, params = {}, sessionId = undefined) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }));
      });

    const { targetId } = await send("Target.createTarget", { url: `http://127.0.0.1:${port}/showcase.html` });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    await send("Emulation.setDeviceMetricsOverride", {
      width: plan.layout.width,
      height: plan.layout.height,
      deviceScaleFactor: 1,
      mobile: false,
    }, sessionId);
    await send("Page.enable", {}, sessionId);
    await new Promise((r) => setTimeout(r, 500));

    // 1. Capture opaque backdrop PNG
    await send("Runtime.evaluate", { expression: "window.__setMode('bg'); window.__setTime(0);" }, sessionId);
    const bgShot = await send("Page.captureScreenshot", { format: "png" }, sessionId);
    fs.writeFileSync(bgPngPath, Buffer.from(bgShot.data, "base64"));

    // 2. Switch to transparent HUD mode (badges, borders, arrow & animated timeline playhead)
    await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } }, sessionId);
    await send("Runtime.evaluate", { expression: "window.__setMode('hud');" }, sessionId);

    const lay = plan.layout;
    const totalFrames = Math.max(1, Math.ceil(plan.durationSec * fps));
    const fc = [
      `[1:v]scale=${lay.raw.w}:${lay.raw.h}:flags=lanczos:force_original_aspect_ratio=increase,crop=${lay.raw.w}:${lay.raw.h},eq=saturation=0.82:contrast=0.95,fps=${fps},format=yuv420p[raw_card]`,
      `[2:v]scale=${lay.edited.w}:${lay.edited.h}:flags=lanczos:force_original_aspect_ratio=increase,crop=${lay.edited.w}:${lay.edited.h},fps=${fps},format=yuv420p[edit_card]`,
      `[0:v][raw_card]overlay=${lay.raw.x}:${lay.raw.y}:shortest=1[s1]`,
      `[s1][edit_card]overlay=${lay.edited.x}:${lay.edited.y}:shortest=1[s2]`,
      `[s2][3:v]overlay=0:0:shortest=1[vout]`,
    ].join(";");

    const ff = spawn(
      "ffmpeg",
      [
        "-y",
        "-loop", "1", "-i", bgPngPath,
        "-i", absRaw,
        "-i", absEdited,
        "-f", "image2pipe", "-vcodec", "png", "-r", String(fps), "-i", "-",
        "-filter_complex", fc,
        "-map", "[vout]", "-map", "2:a?",
        "-t", String(plan.durationSec),
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
        absOut,
      ],
      { stdio: ["pipe", "ignore", "pipe"] }
    );
    let ffErr = "";
    ff.stderr.on("data", (d) => { ffErr += d.toString("utf8"); });

    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await send("Runtime.evaluate", { expression: `window.__setTime(${t.toFixed(4)})` }, sessionId);
      const shot = await send("Page.captureScreenshot", { format: "png", omitBackground: true }, sessionId);
      const buf = Buffer.from(shot.data, "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
    }
    ff.stdin.end();
    const exitCode = await new Promise((r) => ff.on("close", r));
    ws.close();
    if (exitCode !== 0) throw new Error(`ffmpeg showcase exited ${exitCode}: ${ffErr.split(/\r?\n/).slice(-10).join("\n")}`);

    return {
      ok: true,
      mode: "cdp-composited",
      theme: plan.theme,
      outPath: absOut,
      totalFrames,
      sizeBytes: fs.statSync(absOut).size,
    };
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage: node render-before-after.mjs --raw raw.mp4 --edited final.mp4 --out before_after.mp4 [--style ${STYLE_PACK_NAMES.join("|")}] [--theme ${SHOWCASE_THEME_NAMES.join("|")}] [--aspect 9:16|16:9] [--label-before RAW] [--label-after "PRO EDIT"] [--headline "RAW FOOTAGE -> PRO EDIT"] [--audio-mode edited|switch] [--no-timeline] [--dry-run]`
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const rawPath = getArg("--raw");
  const editedPath = getArg("--edited");
  if (!rawPath || !editedPath) {
    console.error("Missing required --raw <raw.mp4> and --edited <final.mp4>");
    process.exit(2);
  }
  renderBeforeAfterVideo({
    rawPath,
    editedPath,
    outPath: getArg("--out") || "before_after_showcase.mp4",
    aspect: getArg("--aspect") || "9:16",
    stylePack: getArg("--style") || "crimson-noir",
    theme: getArg("--theme") || null,
    labelBefore: getArg("--label-before") || "RAW",
    labelAfter: getArg("--label-after") || "PRO EDIT",
    headline: getArg("--headline") || "RAW FOOTAGE -> PRO EDIT",
    showTimeline: !args.includes("--no-timeline"),
    audioMode: getArg("--audio-mode") || "edited",
    fps: Number(getArg("--fps") || 30),
    dryRun: args.includes("--dry-run"),
  })
    .then((res) => {
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exit(1);
    })
    .catch((err) => {
      console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
      process.exit(1);
    });
}
