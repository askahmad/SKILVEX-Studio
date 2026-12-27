#!/usr/bin/env node
/**
 * Transparent CSS Kinetic Caption & Callout Compositor (pycaps / Remotion-grade)
 * for professional-video-director. Zero npm dependencies, zero outbound network.
 *
 * Renders genuine CSS3 captions — frosted glass pills, rounded corners, glowing
 * neon word highlights, progress bar, spring pop, and optional stat callouts —
 * on a 100% transparent RGBA background via local Chrome CDP (omitBackground: true)
 * and composites them directly over ANY raw video via FFmpeg overlay!
 */
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyTranscriptFixes,
  ASPECT_LAYOUTS,
  chunkWordsIntoPhrases,
  normalizeWordTimings,
} from "./professional-video-director--generate-kinetic-captions.mjs";
import { detectBrowserBinary } from "./professional-video-director--render-html-motion.mjs";
import { getStylePack, STYLE_PACK_NAMES } from "./professional-video-director--style-packs.mjs";

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

export function extractAutoGraphicCards(phrases, { minStartSec = 2.8, maxCards = 6 } = {}) {
  const cards = [];
  let lastCardEnd = minStartSec;
  for (const ph of phrases) {
    if (cards.length >= maxCards) break;
    if (ph.start < lastCardEnd) continue;
    const statWord = ph.words.find((w) => /\d|\$|%|€|£/.test(w.word));
    const pivotWord = statWord || ph.words.find((w) => w.isPivot);
    if (!pivotWord) continue;
    const cardStart = Math.max(minStartSec, ph.start);
    const cardEnd = cardStart + 2.1;
    cards.push({
      start: +cardStart.toFixed(3),
      end: +cardEnd.toFixed(3),
      metric: pivotWord.word.replace(/[,.;:!?؟۔]+$/, ""),
      label: ph.text.slice(0, 34),
      isStat: Boolean(statWord),
    });
    lastCardEnd = cardEnd + 1.4;
  }
  return cards;
}

export function buildCssCaptionOverlayHtml(wordInput, {
  stylePack = "acid-night",
  aspect = "9:16",
  keywords = [],
  fixes = {},
  hookTitle = null,
  graphicCards = null,
  autoGraphicCards = true,
  showProgressBar = true,
  recHud = null,
  stackedHierarchy = null,
  totalDurationSec = null,
} = {}) {
  const pack = getStylePack(stylePack);
  const layout = ASPECT_LAYOUTS[aspect];
  if (!layout) throw new Error(`Unknown aspect "${aspect}". Valid: ${Object.keys(ASPECT_LAYOUTS).join(", ")}`);

  const rawWords = normalizeWordTimings(wordInput);
  const { words } = applyTranscriptFixes(rawWords, fixes);
  const isRtl = words.some((w) => ARABIC_SCRIPT_RE.test(w.word));
  const phrases = chunkWordsIntoPhrases(words, {
    maxWords: pack.caption.maxWords,
    maxChars: layout.maxChars,
    keywords,
  });

  const dur = totalDurationSec || (words.length ? words[words.length - 1].end + 0.4 : 5.0);
  const th = pack.htmlTheme;
  const isVertical = aspect === "9:16";
  const uppercase = isRtl ? false : pack.caption.uppercase;
  const isLightPill = pack.id === "tech-flash" || Boolean(th.paperCutout);
  const isCentered = pack.caption.alignment === 5;
  const useMixedSerif = !isRtl && Boolean(th.mixedSerifPivot);
  const useHalation = Boolean(th.halation);
  const useRecHud = recHud ?? Boolean(th.recHud);
  const useStackedHierarchy = !isRtl && (stackedHierarchy ?? Boolean(th.stackedHierarchy || pack.id === "money-motion"));
  const useCircularBadge = Boolean(th.circularStatBadge);
  const useHudAlertCards = Boolean(th.hudAlertCards);

  const pillBg = th.paperCutout
    ? "rgba(250, 247, 242, 0.96)"
    : isLightPill
      ? "rgba(255, 255, 255, 0.94)"
      : th.surface;
  const textCol = isLightPill ? th.text : th.text;
  const pillRadius = th.paperCutout ? "10px" : "22px";
  const pillShadow = th.paperCutout
    ? "6px 8px 0px rgba(24, 24, 27, 0.85), 0 18px 40px rgba(0,0,0,0.35)"
    : useHalation
      ? `0 18px 48px rgba(0, 0, 0, 0.45), 0 0 42px ${th.accent}38`
      : `0 20px 55px rgba(0, 0, 0, 0.55), 0 0 28px ${th.accent}33`;

  const isMetallicGold = pack.id === "money-motion";
  const resolvedCards = Array.isArray(graphicCards)
    ? graphicCards
    : autoGraphicCards
      ? extractAutoGraphicCards(phrases, { minStartSec: hookTitle ? 2.8 : 0.4 })
      : [];

  const payload = JSON.stringify({
    dur,
    uppercase,
    isRtl,
    useStackedHierarchy,
    useRecHud,
    useCircularBadge,
    useHudAlertCards,
    hookTitle: hookTitle ? String(hookTitle).slice(0, 56) : null,
    cards: resolvedCards,
    phrases: phrases.map((p) => ({
      start: p.start,
      end: p.end,
      words: p.words.map((w) => ({
        word: uppercase ? w.word.toUpperCase() : w.word,
        start: w.start,
        end: w.end,
        isPivot: w.isPivot,
        isMetric: /\d|\$|%|€|£/.test(w.word),
      })),
    })),
  });

  return {
    ok: words.length > 0,
    stylePack: pack.id,
    aspect,
    rtl: isRtl,
    recHud: useRecHud,
    stackedHierarchy: useStackedHierarchy,
    circularStatBadge: useCircularBadge,
    hudAlertCards: useHudAlertCards,
    width: layout.width,
    height: layout.height,
    wordCount: words.length,
    phraseCount: phrases.length,
    graphicCardCount: resolvedCards.length,
    durationSec: dur,
    html: `<!DOCTYPE html>
<html lang="${isRtl ? "ur" : "en"}" dir="${isRtl ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: ${layout.width}px; height: ${layout.height}px; overflow: hidden;
    background: transparent !important;
    font-family: ${isRtl ? "'Noto Nastaliq Urdu', " : ""}${th.fontHeading};
  }
  .prog-track {
    display: ${showProgressBar ? "block" : "none"};
    position: absolute;
    top: ${isVertical ? 204 : 0}px;
    left: ${isVertical ? 60 : 0}px;
    right: ${isVertical ? 60 : 0}px;
    height: 6px; border-radius: 999px;
    background: rgba(255, 255, 255, 0.18); overflow: hidden;
  }
  .prog-fill {
    height: 100%; width: 0%;
    background: linear-gradient(90deg, ${th.accent}, ${th.secondary});
  }
  .cap-wrap {
    position: absolute;
    left: ${layout.marginL}px;
    right: ${layout.marginR}px;
    ${isCentered ? "top: 50%; transform: translateY(-50%);" : `bottom: ${layout.marginV}px;`}
    display: flex; justify-content: center; align-items: center;
  }
  .cap-pill {
    display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: center;
    gap: ${isRtl ? "18px" : "14px"};
    padding: ${isRtl ? "12px 34px 20px 34px" : "18px 32px"};
    border-radius: ${pillRadius};
    background: ${pillBg};
    border: 2px solid ${th.border};
    box-shadow: ${pillShadow};
    opacity: 0;
    transform: scale(0.92) translateY(10px);
  }
  .hook-badge {
    position: absolute;
    top: ${isVertical ? 248 : 48}px;
    left: 50%; transform: translateX(-50%) translateY(-10px);
    padding: ${isRtl ? "8px 28px 14px 28px" : "12px 26px"};
    border-radius: ${th.paperCutout ? "8px" : "999px"};
    background: ${pillBg};
    border: 2px solid ${th.border};
    color: ${th.accent};
    font-size: ${isVertical ? 32 : 28}px; font-weight: 800; letter-spacing: ${isRtl ? "0" : "0.04em"};
    box-shadow: ${pillShadow};
    opacity: 0; white-space: nowrap;
  }
  .stat-card {
    position: absolute;
    top: ${isVertical ? 256 : 56}px;
    left: 50%; transform: translateX(-50%) scale(0.92);
    padding: ${useCircularBadge ? "28px 34px" : isRtl ? "14px 32px 20px 32px" : "18px 34px"};
    border-radius: ${useCircularBadge ? "999px" : th.paperCutout ? "10px" : "20px"};
    background: ${useHudAlertCards ? "rgba(18, 10, 12, 0.88)" : pillBg};
    border: ${useCircularBadge ? `4px solid ${th.accent}` : `2px solid ${th.border}`};
    box-shadow: ${useCircularBadge ? `0 0 42px ${th.accent}77, inset 0 0 24px ${th.accent}33, 0 18px 46px rgba(0,0,0,0.6)` : pillShadow};
    text-align: center; opacity: 0; min-width: ${useCircularBadge ? "240px" : "280px"}; max-width: ${isVertical ? 820 : 720}px;
  }
  .stat-card.alert-hud {
    display: flex; align-items: center; gap: 16px; text-align: left;
    border-radius: 16px; border-color: rgba(239, 68, 68, 0.72);
    box-shadow: 0 14px 40px rgba(0,0,0,0.6), 0 0 28px rgba(239,68,68,0.32);
  }
  .alert-ico {
    display: ${useHudAlertCards ? "inline-flex" : "none"};
    align-items: center; justify-content: center;
    width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
    background: rgba(239, 68, 68, 0.22); color: #ef4444;
    font-size: 26px; font-weight: 900;
  }
  .rec-hud {
    display: ${useRecHud ? "block" : "none"};
    position: absolute; inset: ${isVertical ? "232px 44px 468px 44px" : "36px 52px 36px 52px"};
    pointer-events: none;
  }
  .rec-corner { position: absolute; width: 34px; height: 34px; border: 3px solid rgba(255,255,255,0.42); }
  .rec-tl { top: 0; left: 0; border-right: none; border-bottom: none; }
  .rec-tr { top: 0; right: 0; border-left: none; border-bottom: none; }
  .rec-bl { bottom: 0; left: 0; border-right: none; border-top: none; }
  .rec-br { bottom: 0; right: 0; border-left: none; border-top: none; }
  .rec-pill {
    position: absolute; top: 14px; left: 20px;
    display: inline-flex; align-items: center; gap: 10px;
    padding: 6px 14px; border-radius: 8px;
    background: rgba(10, 10, 14, 0.56);
    color: rgba(255,255,255,0.88); font-size: 20px; font-weight: 800; letter-spacing: 0.14em;
    font-family: Consolas, monospace;
  }
  .rec-dot { width: 12px; height: 12px; border-radius: 50%; background: #ef4444; box-shadow: 0 0 12px #ef4444; }
  .cap-pill.stacked {
    flex-direction: column; gap: 6px; padding: 20px 36px;
    background: ${useHalation ? "rgba(8, 10, 18, 0.42)" : pillBg};
    border-color: ${useHalation ? "transparent" : th.border};
    box-shadow: none;
  }
  .stack-context { font-size: ${Math.round((aspect === "16:9" ? pack.caption.fontSize169 : pack.caption.fontSize916) * 0.58)}px; font-weight: 700; opacity: 0.90; }
  .stack-hero {
    font-size: ${Math.round((aspect === "16:9" ? pack.caption.fontSize169 : pack.caption.fontSize916) * 1.38)}px;
    font-weight: 900; line-height: 0.98;
    font-family: ${useMixedSerif ? "Georgia, 'Playfair Display', serif" : th.fontHeading};
    font-style: ${useMixedSerif ? "italic" : "normal"};
    color: ${th.accent};
    text-shadow: 0 0 42px ${th.accent}aa, 0 8px 26px rgba(0,0,0,0.75);
  }
  .stat-metric {
    font-size: ${isVertical ? 64 : 54}px; font-weight: 900; line-height: 1.05;
    ${isMetallicGold
      ? "background: linear-gradient(180deg, #fef08a 0%, #facc15 48%, #ca8a04 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"
      : `color: ${th.accent};`}
  }
  .stat-label {
    margin-top: 6px; font-size: ${isVertical ? 24 : 22}px; font-weight: 700;
    color: ${textCol}; opacity: 0.82;
  }
  .tok {
    display: inline-block;
    font-size: ${aspect === "16:9" ? pack.caption.fontSize169 : pack.caption.fontSize916}px;
    font-weight: ${pack.caption.bold ? 800 : 600};
    font-style: ${!isRtl && pack.caption.italic ? "italic" : "normal"};
    line-height: ${isRtl ? 1.65 : 1.15};
    color: ${textCol};
    opacity: 0.72;
    text-shadow: ${isLightPill ? "none" : "0 4px 18px rgba(0,0,0,0.65)"};
  }
  .tok.pivot {
    color: ${th.secondary}; opacity: 0.95;
    ${useMixedSerif ? "font-family: Georgia, 'Playfair Display', serif; font-style: italic; font-weight: 700;" : ""}
  }
  .tok.active {
    color: ${th.accent};
    opacity: 1;
    ${useMixedSerif ? "font-family: Georgia, 'Playfair Display', serif; font-style: italic;" : ""}
    transform: scale(${isRtl ? 1.04 : 1.10});
    text-shadow: ${isLightPill ? "none" : `0 0 ${useHalation ? 36 : 26}px ${th.accent}88, 0 4px 18px rgba(0,0,0,0.6)`};
  }
</style>
</head>
<body>
  <div class="prog-track"><div class="prog-fill" id="prog"></div></div>
  <div class="rec-hud" id="recHud">
    <div class="rec-corner rec-tl"></div>
    <div class="rec-corner rec-tr"></div>
    <div class="rec-corner rec-bl"></div>
    <div class="rec-corner rec-br"></div>
    <div class="rec-pill"><span class="rec-dot" id="recDot"></span><span>REC</span><span id="recTc">00:00</span></div>
  </div>
  <div class="hook-badge" id="hookBadge"></div>
  <div class="stat-card${useHudAlertCards ? " alert-hud" : ""}" id="statCard">
    <div class="alert-ico">!</div>
    <div>
      <div class="stat-metric" id="statMetric"></div>
      <div class="stat-label" id="statLabel"></div>
    </div>
  </div>
  <div class="cap-wrap"><div class="cap-pill" id="pill"></div></div>
<script>
const DATA = ${payload};
const pill = document.getElementById('pill');
const prog = document.getElementById('prog');
const hookBadge = document.getElementById('hookBadge');
const statCard = document.getElementById('statCard');
const statMetric = document.getElementById('statMetric');
const statLabel = document.getElementById('statLabel');
const recDot = document.getElementById('recDot');
const recTc = document.getElementById('recTc');

window.__setTime = function(t) {
  const pct = Math.min(100, Math.max(0, (t / DATA.dur) * 100));
  prog.style.width = pct.toFixed(2) + '%';

  if (DATA.useRecHud && recDot && recTc) {
    recDot.style.opacity = Math.floor(t * 2) % 2 === 0 ? '1' : '0.32';
    const mm = String(Math.floor(t / 60)).padStart(2, '0');
    const ss = String(Math.floor(t % 60)).padStart(2, '0');
    recTc.textContent = mm + ':' + ss;
  }

  if (DATA.hookTitle && t >= 0.05 && t <= 2.65) {
    const enter = Math.min(1, (t - 0.05) / 0.18);
    const exit = t > 2.35 ? Math.max(0, 1 - (t - 2.35) / 0.3) : 1;
    const op = Math.min(enter, exit);
    hookBadge.textContent = DATA.hookTitle;
    hookBadge.style.opacity = op.toFixed(3);
    hookBadge.style.transform = 'translateX(-50%) translateY(' + ((1 - enter) * -12).toFixed(1) + 'px)';
  } else {
    hookBadge.style.opacity = '0';
  }

  const card = (DATA.cards || []).find((c) => t >= c.start && t <= c.end);
  if (card) {
    const cEnter = Math.min(1, (t - card.start) / 0.22);
    const cEase = 1 - Math.pow(1 - cEnter, 3);
    const cExit = t > card.end - 0.22 ? Math.max(0, (card.end - t) / 0.22) : 1;
    statMetric.textContent = card.metric;
    statLabel.textContent = card.label;
    statCard.style.opacity = Math.min(cEase, cExit).toFixed(3);
    statCard.style.transform = 'translateX(-50%) scale(' + (0.90 + 0.10 * cEase).toFixed(3) + ') translateY(' + ((1 - cEase) * -14).toFixed(1) + 'px)';
  } else {
    statCard.style.opacity = '0';
  }

  const ph = DATA.phrases.find((p) => t >= p.start - 0.03 && t <= p.end + 0.06);
  if (!ph) {
    pill.style.opacity = '0';
    pill.innerHTML = '';
    return;
  }

  const localT = Math.max(0, t - ph.start);
  const pop = Math.min(1, localT / 0.11);
  const ease = 1 - Math.pow(1 - pop, 3);
  const sc = 0.90 + 0.10 * ease;
  const ty = (1 - ease) * 12;
  pill.style.opacity = ease.toFixed(3);
  pill.style.transform = 'scale(' + sc.toFixed(3) + ') translateY(' + ty.toFixed(1) + 'px)';

  let activeIdx = ph.words.findIndex((w) => t >= w.start && t <= w.end);
  if (activeIdx === -1) {
    activeIdx = ph.words.reduce((best, w, i) => (t >= w.start ? i : best), 0);
  }

  const heroIdx = DATA.useStackedHierarchy
    ? ph.words.findIndex((w) => w.isMetric || w.isPivot)
    : -1;

  if (heroIdx !== -1 && ph.words.length >= 2) {
    pill.classList.add('stacked');
    const before = ph.words.slice(0, heroIdx).map((w) => w.word).join(' ');
    const hero = ph.words[heroIdx].word;
    const after = ph.words.slice(heroIdx + 1).map((w) => w.word).join(' ');
    const parts = [];
    if (before) parts.push('<div class="tok stack-context">' + before + '</div>');
    parts.push('<div class="tok stack-hero' + (activeIdx === heroIdx ? ' active' : '') + '">' + hero + '</div>');
    if (after) parts.push('<div class="tok stack-context">' + after + '</div>');
    pill.innerHTML = parts.join('');
  } else {
    pill.classList.remove('stacked');
    pill.innerHTML = ph.words
      .map((w, i) => {
        const cls = ['tok'];
        if (w.isPivot) cls.push('pivot');
        if (i === activeIdx) cls.push('active');
        return '<span class="' + cls.join(' ') + '">' + w.word + '</span>';
      })
      .join(' ');
  }
};
</script>
</body>
</html>`,
  };
}

function launchBrowser(chromeBin, width, height) {
  return new Promise((resolve, reject) => {
    const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-csscap-"));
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
      reject(new Error("Timed out waiting for Chrome DevTools WebSocket."));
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

export async function burnCssCaptionsOverVideo({
  videoPath,
  wordInput,
  outPath,
  stylePack = "acid-night",
  aspect = "9:16",
  fps = 30,
  keywords = [],
  fixes = {},
  hookTitle = null,
  recHud = null,
  stackedHierarchy = null,
  chromePath = null,
  dryRun = false,
} = {}) {
  const browserBin = detectBrowserBinary(chromePath);
  const absVideo = path.resolve(videoPath);
  const absOut = path.resolve(outPath || "css_captioned.mp4");

  let durationSec = 5.0;
  if (!dryRun && fs.existsSync(absVideo)) {
    const pr = spawnSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", absVideo],
      { encoding: "utf8" }
    );
    if (pr.status === 0 && Number(pr.stdout.trim()) > 0) {
      durationSec = Number(pr.stdout.trim());
    }
  }

  const compiled = buildCssCaptionOverlayHtml(wordInput, {
    stylePack,
    aspect,
    keywords,
    fixes,
    hookTitle,
    recHud,
    stackedHierarchy,
    totalDurationSec: durationSec,
  });

  if (dryRun) {
    return {
      ok: compiled.ok,
      mode: "dry-run",
      browserDetected: browserBin,
      stylePack: compiled.stylePack,
      aspect: compiled.aspect,
      wordCount: compiled.wordCount,
      phraseCount: compiled.phraseCount,
      outPath: absOut,
    };
  }

  if (!fs.existsSync(absVideo)) throw new Error(`Video not found: ${absVideo}`);
  if (!browserBin) throw new Error("No Chrome/Edge/Chromium binary found for CSS caption compositing.");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-caphtml-"));
  fs.writeFileSync(path.join(tmpDir, "overlay.html"), compiled.html, "utf8");

  const server = await new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      fs.createReadStream(path.join(tmpDir, "overlay.html")).pipe(res);
    });
    s.listen(0, "127.0.0.1", () => resolve(s));
  });
  const port = server.address().port;
  const { proc: chrome, wsUrl, userDir } = await launchBrowser(browserBin, compiled.width, compiled.height);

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

    const { targetId } = await send("Target.createTarget", { url: `http://127.0.0.1:${port}/overlay.html` });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    await send("Emulation.setDeviceMetricsOverride", {
      width: compiled.width,
      height: compiled.height,
      deviceScaleFactor: 1,
      mobile: false,
    }, sessionId);
    await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } }, sessionId);
    await send("Page.enable", {}, sessionId);
    await new Promise((r) => setTimeout(r, 700));
    await send("Runtime.evaluate", { expression: "document.fonts.ready", awaitPromise: true }, sessionId);

    const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    const ff = spawn(
      "ffmpeg",
      [
        "-y",
        "-i", absVideo,
        "-f", "image2pipe", "-vcodec", "png", "-r", String(fps), "-i", "-",
        "-filter_complex", "[0:v][1:v]overlay=0:0:shortest=1[vout]",
        "-map", "[vout]", "-map", "0:a?",
        "-c:v", "libx264", "-profile:v", "high", "-level", "4.2", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart",
        "-c:a", "copy",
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
    if (exitCode !== 0) throw new Error(`ffmpeg overlay exited ${exitCode}: ${ffErr.split(/\r?\n/).slice(-10).join("\n")}`);

    return {
      ok: true,
      mode: "composited",
      stylePack: compiled.stylePack,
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
      `Usage: node render-css-captions.mjs --video input.mp4 --transcript words.json|subs.srt --out captioned.mp4 [--style ${STYLE_PACK_NAMES.join("|")}] [--aspect 9:16|16:9|4:5] [--fps 30] [--fixes fixes.json] [--keywords a,b] [--dry-run]`
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const videoPath = getArg("--video");
  const transcriptPath = getArg("--transcript");
  if (!videoPath || !transcriptPath) {
    console.error("Missing required --video and --transcript");
    process.exit(2);
  }
  const raw = fs.readFileSync(path.resolve(transcriptPath), "utf8");
  const parsed = transcriptPath.toLowerCase().endsWith(".json") ? JSON.parse(raw) : raw;
  const fixesFile = getArg("--fixes");
  const fixes = fixesFile ? JSON.parse(fs.readFileSync(path.resolve(fixesFile), "utf8")) : {};

  burnCssCaptionsOverVideo({
    videoPath,
    wordInput: parsed,
    outPath: getArg("--out") || "css_captioned.mp4",
    stylePack: getArg("--style") || "acid-night",
    aspect: getArg("--aspect") || "9:16",
    fps: Number(getArg("--fps") || 30),
    keywords: (getArg("--keywords") || "").split(",").map((s) => s.trim()).filter(Boolean),
    fixes,
    hookTitle: getArg("--hook-title") || null,
    recHud: args.includes("--rec-hud") ? true : args.includes("--no-rec-hud") ? false : null,
    stackedHierarchy: args.includes("--stacked") ? true : args.includes("--no-stacked") ? false : null,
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
