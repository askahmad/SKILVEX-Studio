#!/usr/bin/env node
/**
 * Deterministic HTML/CSS/JS -> Frame-Accurate MP4 Motion Graphics Renderer
 * (Hyperframes / OpenMotion / Brag-style) for professional-video-director.
 *
 * Zero npm dependencies, zero outbound network calls:
 *  - Serves local composition assets via 127.0.0.1 loopback server
 *  - Launches local Chrome/Edge/Chromium headless with --remote-debugging-port=0
 *  - Reads local ws://127.0.0.1 CDP endpoint directly from Chrome stderr
 *  - Steps composition deterministically via window.__setTime(t) at exact fps
 *  - Pipes raw PNG frames straight to FFmpeg (libx264 High@L4.2 yuv420p)
 *  - Built-in --scaffold generator for all 8 Style Packs (9:16 & 16:9, RTL-safe)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getStylePack, STYLE_PACK_NAMES } from "./professional-video-director--style-packs.mjs";

const DIMENSIONS = {
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "4:5": { width: 1080, height: 1350 },
};

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

export function detectBrowserBinary(overridePath = null) {
  if (overridePath && fs.existsSync(overridePath)) return overridePath;
  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
          ]
        : [
            "/usr/bin/google-chrome",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/snap/bin/chromium",
          ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export function buildMotionTemplateHtml({
  stylePack = "glass-vox",
  aspect = "9:16",
  title = "SKILVEX Studio",
  rtl = false,
  scenes = null,
} = {}) {
  const pack = getStylePack(stylePack);
  const dim = DIMENSIONS[aspect];
  if (!dim) throw new Error(`Unknown aspect "${aspect}". Valid: ${Object.keys(DIMENSIONS).join(", ")}`);
  const th = pack.htmlTheme;
  const isVertical = aspect === "9:16";

  const defaultScenes = scenes || [
    {
      id: "hook",
      start: 0,
      end: 3.5,
      kicker: pack.label.toUpperCase(),
      headline: title,
      subline: "Deterministic Motion Graphics Engine",
      chips: ["Zero Bloat", "14 Engines", "30 FPS"],
      words: [
        { word: "Watch", start: 0.2, end: 0.9 },
        { word: "studio-grade", start: 0.95, end: 1.9 },
        { word: "motion.", start: 1.95, end: 3.1 },
      ],
    },
    {
      id: "showcase",
      start: 3.5,
      end: 8.0,
      kicker: "PRODUCTION PIPELINE",
      headline: "Frame-Accurate Rendering",
      subline: "3D perspective cards, live equalizer & safe-zone captions",
      chips: ["HTML + CSS", "Chrome CDP", "FFmpeg H.264", "-14 LUFS"],
      words: [
        { word: "Every", start: 3.7, end: 4.3 },
        { word: "single", start: 4.35, end: 5.0 },
        { word: "frame", start: 5.05, end: 5.8 },
        { word: "verified.", start: 5.85, end: 7.5 },
      ],
    },
  ];

  const scenesJson = JSON.stringify(defaultScenes, null, 2);

  return `<!DOCTYPE html>
<html lang="${rtl ? "ur" : "en"}" dir="${rtl ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8" />
<title>${title} — ${pack.label}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${dim.width}px; height: ${dim.height}px; overflow: hidden;
    background: ${th.bg}; color: ${th.text};
    font-family: ${rtl ? "'Noto Nastaliq Urdu', " : ""}${th.fontHeading};
  }
  .stage {
    position: relative; width: 100%; height: 100%; overflow: hidden;
    background:
      radial-gradient(circle at 20% 20%, ${th.accent}2e, transparent 48%),
      radial-gradient(circle at 82% 76%, ${th.secondary}28, transparent 50%),
      ${th.bg};
  }
  .topbar {
    position: absolute; top: ${isVertical ? 230 : 44}px; left: ${isVertical ? 64 : 72}px; right: ${isVertical ? 64 : 72}px;
    display: flex; align-items: center; justify-content: space-between; direction: ltr;
  }
  .brand-pill {
    padding: 10px 20px; border-radius: 999px; font-size: 20px; font-weight: 800; letter-spacing: 0.08em;
    background: ${th.surface}; border: 1.5px solid ${th.border}; color: ${th.text};
  }
  .eq { display: flex; align-items: flex-end; gap: 6px; height: 34px; }
  .eq span { width: 6px; border-radius: 999px; background: ${th.accent}; display: block; }
  .progress-track {
    position: absolute; top: ${isVertical ? 204 : 0}px; left: ${isVertical ? 64 : 0}px; right: ${isVertical ? 64 : 0}px;
    height: 6px; background: rgba(148,163,184,0.2); border-radius: 999px; overflow: hidden;
  }
  .progress-fill { height: 100%; width: 0%; background: linear-gradient(90deg, ${th.accent}, ${th.secondary}); }
  .card-wrap {
    position: absolute; top: 50%; left: 50%;
    transform: translate(-50%, ${isVertical ? "-56%" : "-52%"});
    width: ${isVertical ? 900 : 1240}px; perspective: 1100px;
  }
  .card {
    padding: ${isVertical ? "56px 46px" : "60px 64px"}; border-radius: 32px;
    background: ${th.surface}; border: 1.5px solid ${th.border};
    box-shadow: 0 32px 80px rgba(0,0,0,0.48);
    text-align: center;
  }
  .kicker {
    display: inline-block; padding: 8px 20px; border-radius: 999px;
    font-size: 20px; font-weight: 800; letter-spacing: 0.1em;
    color: ${th.accent}; border: 1.5px solid ${th.border}; margin-bottom: 24px;
  }
  h1 { font-size: ${isVertical ? 76 : 82}px; font-weight: 800; line-height: ${rtl ? 1.6 : 1.06}; margin-bottom: 20px; }
  .sub { font-size: ${isVertical ? 32 : 34}px; opacity: 0.85; line-height: ${rtl ? 1.7 : 1.35}; margin-bottom: 30px; }
  .chips { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; direction: ltr; }
  .chip {
    padding: 12px 22px; border-radius: 14px; font-size: 22px; font-weight: 700;
    background: ${th.accent}1f; border: 1.5px solid ${th.border}; color: ${th.text};
  }
  .caption-bar {
    position: absolute;
    bottom: ${isVertical ? 490 : 76}px;
    left: ${isVertical ? 72 : 240}px; right: ${isVertical ? 136 : 240}px;
    padding: 22px 32px; border-radius: 22px;
    background: ${th.surface}; border: 1.5px solid ${th.border};
    display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px;
    text-align: center; font-size: ${isVertical ? 44 : 42}px; font-weight: 800;
    line-height: ${rtl ? 1.7 : 1.2};
  }
  .w { display: inline-block; opacity: 0.58; }
  .w.active { opacity: 1; color: ${th.accent}; transform: scale(1.08); }
</style>
</head>
<body>
<div class="stage">
  <div class="progress-track"><div class="progress-fill" id="prog"></div></div>
  <div class="topbar">
    <div class="brand-pill">${title.toUpperCase()}</div>
    <div class="eq" id="eq">${"<span></span>".repeat(10)}</div>
  </div>
  <div class="card-wrap">
    <div class="card" id="card">
      <div class="kicker" id="kicker"></div>
      <h1 id="headline"></h1>
      <div class="sub" id="subline"></div>
      <div class="chips" id="chips"></div>
    </div>
  </div>
  <div class="caption-bar" id="captions"></div>
</div>
<script>
const SCENES = ${scenesJson};
const TOTAL_DUR = SCENES.length ? Math.max(...SCENES.map((s) => s.end)) : 8;
const eqBars = [...document.querySelectorAll('#eq span')];

window.__setTime = function(t) {
  const pct = Math.min(100, Math.max(0, (t / TOTAL_DUR) * 100));
  document.getElementById('prog').style.width = pct.toFixed(2) + '%';

  eqBars.forEach((bar, i) => {
    const h = 10 + Math.abs(Math.sin(t * 7.5 + i * 0.9)) * 24;
    bar.style.height = h.toFixed(1) + 'px';
  });

  const sc = SCENES.find((s) => t >= s.start && t < s.end) || SCENES[SCENES.length - 1];
  if (!sc) return;

  const localT = Math.max(0, t - sc.start);
  const enter = Math.min(1, localT / 0.35);
  const ease = 1 - Math.pow(1 - enter, 3);
  const tilt = Math.sin(t * 1.4) * 3.5;
  const card = document.getElementById('card');
  card.style.opacity = ease.toFixed(3);
  card.style.transform = 'translateY(' + ((1 - ease) * 32).toFixed(1) + 'px) rotateY(' + tilt.toFixed(2) + 'deg)';

  document.getElementById('kicker').textContent = sc.kicker || '';
  document.getElementById('headline').textContent = sc.headline || '';
  document.getElementById('subline').textContent = sc.subline || '';
  document.getElementById('chips').innerHTML = (sc.chips || []).map((c) => '<span class="chip">' + c + '</span>').join('');

  const words = sc.words || [];
  const activeIdx = words.findIndex((w) => t >= w.start && t <= w.end);
  const chunkStart = activeIdx >= 0 ? Math.floor(activeIdx / 3) * 3 : 0;
  const visible = words.slice(chunkStart, chunkStart + 3);
  document.getElementById('captions').innerHTML = visible
    .map((w, i) => '<span class="w' + (chunkStart + i === activeIdx ? ' active' : '') + '">' + w.word + '</span>')
    .join(' ');
};

window.__setTime(0.5);
</script>
</body>
</html>
`;
}

export function scaffoldMotionProject(outDir, options = {}) {
  const absDir = path.resolve(outDir);
  fs.mkdirSync(absDir, { recursive: true });
  const html = buildMotionTemplateHtml(options);
  const htmlPath = path.join(absDir, "index.html");
  fs.writeFileSync(htmlPath, html, "utf8");
  return {
    ok: true,
    outDir: absDir,
    htmlPath,
    stylePack: options.stylePack || "glass-vox",
    aspect: options.aspect || "9:16",
  };
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "");
      const candidate = path.resolve(rootDir, reqPath || "index.html");
      if (!candidate.startsWith(path.resolve(rootDir)) || !fs.existsSync(candidate)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(candidate).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(candidate).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function launchHeadlessBrowser(chromeBin, width, height) {
  return new Promise((resolve, reject) => {
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-motion-"));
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

    let stderrBuf = "";
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error("Timed out waiting for Chrome DevTools WebSocket URL."));
    }, 15000);

    proc.stderr.on("data", (chunk) => {
      stderrBuf += chunk.toString("utf8");
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/[^\s]+)/);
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

export async function renderHtmlMotion({
  htmlPath,
  outPath,
  aspect = "9:16",
  durationSec = 8.0,
  fps = 30,
  audioPath = null,
  sampleTimes = null,
  chromePath = null,
  dryRun = false,
} = {}) {
  const dim = DIMENSIONS[aspect];
  if (!dim) throw new Error(`Unknown aspect "${aspect}". Valid: ${Object.keys(DIMENSIONS).join(", ")}`);
  const absHtml = path.resolve(htmlPath);
  const browserBin = detectBrowserBinary(chromePath);
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));

  if (dryRun) {
    return {
      ok: true,
      mode: "dry-run",
      htmlPath: absHtml,
      outPath: outPath ? path.resolve(outPath) : null,
      browserDetected: browserBin,
      width: dim.width,
      height: dim.height,
      fps,
      durationSec,
      totalFrames,
    };
  }

  if (!fs.existsSync(absHtml)) throw new Error(`HTML file not found: ${absHtml}`);
  if (!browserBin) throw new Error("No Chrome/Edge/Chromium binary found. Pass --chrome <path>.");

  const rootDir = path.dirname(absHtml);
  const fileName = path.basename(absHtml);
  const { server, port } = await startStaticServer(rootDir);
  const { proc: chrome, wsUrl, userDir } = await launchHeadlessBrowser(browserBin, dim.width, dim.height);

  try {
    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.onopen = res;
      ws.onerror = rej;
    });

    let msgId = 0;
    const pending = new Map();
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };

    const send = (method, params = {}, sessionId = undefined) =>
      new Promise((resolve, reject) => {
        const id = ++msgId;
        pending.set(id, { resolve, reject });
        const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
        ws.send(JSON.stringify(payload));
      });

    const pageUrl = `http://127.0.0.1:${port}/${encodeURIComponent(fileName)}`;
    const { targetId } = await send("Target.createTarget", { url: pageUrl });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });

    await send("Emulation.setDeviceMetricsOverride", {
      width: dim.width,
      height: dim.height,
      deviceScaleFactor: 1,
      mobile: false,
    }, sessionId);
    await send("Page.enable", {}, sessionId);
    await new Promise((r) => setTimeout(r, 900));
    await send("Runtime.evaluate", { expression: "document.fonts.ready", awaitPromise: true }, sessionId);

    // Sample PNG mode
    if (Array.isArray(sampleTimes) && sampleTimes.length > 0) {
      const sampleDir = path.resolve(outPath || path.join(rootDir, "samples"));
      fs.mkdirSync(sampleDir, { recursive: true });
      const written = [];
      for (const t of sampleTimes) {
        await send("Runtime.evaluate", { expression: `window.__setTime && window.__setTime(${Number(t).toFixed(4)})` }, sessionId);
        const shot = await send("Page.captureScreenshot", { format: "png" }, sessionId);
        const pngFile = path.join(sampleDir, `sample_${String(t).replace(".", "_")}s.png`);
        fs.writeFileSync(pngFile, Buffer.from(shot.data, "base64"));
        written.push(pngFile);
      }
      ws.close();
      return { ok: true, mode: "samples", frames: written };
    }

    // Full MP4 frame-by-frame render piped into FFmpeg
    const absOut = path.resolve(outPath || path.join(rootDir, "motion_output.mp4"));
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    const ffArgs = [
      "-y",
      "-f", "image2pipe",
      "-vcodec", "png",
      "-r", String(fps),
      "-i", "-",
    ];
    if (audioPath && fs.existsSync(path.resolve(audioPath))) {
      ffArgs.push("-i", path.resolve(audioPath), "-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest");
    }
    ffArgs.push(
      "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
      absOut
    );

    const ff = spawn("ffmpeg", ffArgs, { stdio: ["pipe", "ignore", "pipe"] });
    let ffErr = "";
    ff.stderr.on("data", (d) => { ffErr += d.toString("utf8"); });

    for (let f = 0; f < totalFrames; f++) {
      const t = f / fps;
      await send("Runtime.evaluate", { expression: `window.__setTime && window.__setTime(${t.toFixed(4)})` }, sessionId);
      const shot = await send("Page.captureScreenshot", { format: "png" }, sessionId);
      const buf = Buffer.from(shot.data, "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
    }
    ff.stdin.end();
    const exitCode = await new Promise((r) => ff.on("close", r));
    ws.close();
    if (exitCode !== 0) {
      throw new Error(`ffmpeg exited ${exitCode}: ${ffErr.split(/\r?\n/).slice(-10).join("\n")}`);
    }
    return {
      ok: true,
      mode: "rendered",
      outPath: absOut,
      width: dim.width,
      height: dim.height,
      fps,
      totalFrames,
      sizeBytes: fs.statSync(absOut).size,
    };
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage:\n` +
      `  Scaffold: node render-html-motion.mjs --scaffold ./my_promo [--style ${STYLE_PACK_NAMES.join("|")}] [--aspect 9:16|16:9|4:5] [--title "My Product"] [--rtl]\n` +
      `  Render:   node render-html-motion.mjs --html ./my_promo/index.html --duration 8 --fps 30 --aspect 9:16 [--audio master.wav] [--sample 0.5,4.0] --out promo.mp4 [--dry-run]`
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };

  const scaffoldDir = getArg("--scaffold");
  if (scaffoldDir) {
    const res = scaffoldMotionProject(scaffoldDir, {
      stylePack: getArg("--style") || "glass-vox",
      aspect: getArg("--aspect") || "9:16",
      title: getArg("--title") || "SKILVEX Studio",
      rtl: args.includes("--rtl"),
    });
    console.log(JSON.stringify(res, null, 2));
    process.exit(0);
  }

  const htmlPath = getArg("--html");
  if (!htmlPath) {
    console.error("Missing required --html <index.html> or --scaffold <dir>");
    process.exit(2);
  }
  const sampleArg = getArg("--sample");
  const sampleTimes = sampleArg ? sampleArg.split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n)) : null;

  renderHtmlMotion({
    htmlPath,
    outPath: getArg("--out") || null,
    aspect: getArg("--aspect") || "9:16",
    durationSec: Number(getArg("--duration") || 8),
    fps: Number(getArg("--fps") || 30),
    audioPath: getArg("--audio") || null,
    sampleTimes,
    chromePath: getArg("--chrome") || null,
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
