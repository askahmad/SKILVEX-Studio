import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TRAILING_ORPHANS = new Set([
  "a", "an", "the", "to", "of", "in", "on", "at", "for", "and", "or", "but", "by", "with", "from", "is", "are",
]);

const DEFAULT_PIVOT_WORDS = new Set([
  "never", "always", "only", "stop", "secret", "actually", "free", "zero", "best", "worst",
  "mistake", "proven", "instant", "exact", "real", "warning", "truth", "hack", "viral", "pro",
]);

export const CAPTION_PRESETS = {
  "editorial-kinetic": {
    fontName: "Inter",
    fontSize916: 66,
    fontSize169: 54,
    bold: 1,
    uppercase: false,
    baseAssColor: "&H00FCF8F8", // #F8FAFC (BGR)
    activeAssColor: "&H00F8BD38", // #38BDF8
    pivotAssColor: "&H0024BFFB", // #FBBF24
    outlineColor: "&H00120E0B",
    backColor: "&H80000000",
    outline: 3,
    shadow: 3,
    blur: 1.5,
    maxWords: 4,
    entranceTags: "\\fscx96\\fscy96\\t(0,90,\\fscx100\\fscy100)",
    activeWordScale: 108,
  },
  "bold-punch": {
    fontName: "Montserrat Black",
    fontSize916: 78,
    fontSize169: 62,
    bold: 1,
    uppercase: true,
    baseAssColor: "&H00FFFFFF",
    activeAssColor: "&H0015CCFA", // #FACC15
    pivotAssColor: "&H0080DE4A", // #4ADE80
    outlineColor: "&H000A0A0A",
    backColor: "&H90000000",
    outline: 5,
    shadow: 4,
    blur: 0.8,
    maxWords: 3,
    entranceTags: "\\fscx88\\fscy88\\t(0,70,\\fscx106\\fscy106)\\t(70,130,\\fscx100\\fscy100)",
    activeWordScale: 112,
  },
  "depth-behind-subject": {
    fontName: "Anton",
    fontSize916: 168,
    fontSize169: 132,
    bold: 1,
    uppercase: true,
    baseAssColor: "&H00F5F5F5",
    activeAssColor: "&H0015CCFA",
    pivotAssColor: "&H0038BDF8",
    outlineColor: "&H00000000",
    backColor: "&H60000000",
    outline: 2,
    shadow: 6,
    blur: 2.0,
    maxWords: 2,
    alignment: 5, // Center middle for depth behind subject shoulders
    entranceTags: "\\fscx92\\fscy92\\t(0,110,\\fscx100\\fscy100)",
    activeWordScale: 105,
  },
  "minimal-luxury": {
    fontName: "Instrument Sans",
    fontSize916: 58,
    fontSize169: 48,
    bold: 1,
    uppercase: false,
    baseAssColor: "&H00F4F5F5", // #F5F5F4
    activeAssColor: "&H0073C8E7", // #E7C873 warm gold
    pivotAssColor: "&H0073C8E7",
    outlineColor: "&H00141414",
    backColor: "&H55000000",
    outline: 1.5,
    shadow: 2,
    blur: 1.2,
    maxWords: 4,
    entranceTags: "\\fad(110,70)",
    activeWordScale: 103,
  },
};

export const ASPECT_LAYOUTS = {
  "9:16": { width: 1080, height: 1920, marginL: 90, marginR: 160, marginV: 520, maxChars: 22 },
  "16:9": { width: 1920, height: 1080, marginL: 160, marginR: 160, marginV: 110, maxChars: 34 },
  "4:5": { width: 1080, height: 1350, marginL: 90, marginR: 90, marginV: 170, maxChars: 26 },
};

function parseSrtTimestamp(ts) {
  const m = ts.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

export function parseWordsFromSrt(srtText) {
  const blocks = srtText.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
  const words = [];
  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const timeIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeIdx === -1) continue;
    const [rawStart, rawEnd] = lines[timeIdx].split("-->");
    const start = parseSrtTimestamp(rawStart);
    const end = parseSrtTimestamp(rawEnd);
    const text = lines.slice(timeIdx + 1).join(" ").replace(/<[^>]+>/g, "").trim();
    const tokens = text.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;

    const totalWeight = tokens.reduce((acc, t) => acc + Math.max(t.length, 2), 0);
    const dur = Math.max(0.05, end - start);
    let cursor = start;
    for (const token of tokens) {
      const share = (Math.max(token.length, 2) / totalWeight) * dur;
      words.push({ word: token, start: +cursor.toFixed(3), end: +(cursor + share).toFixed(3) });
      cursor += share;
    }
  }
  return words;
}

export function normalizeWordTimings(input) {
  if (typeof input === "string") {
    return parseWordsFromSrt(input);
  }
  if (Array.isArray(input)) {
    return input
      .filter((w) => w && typeof w.word === "string" && w.word.trim())
      .map((w) => ({
        word: w.word.trim(),
        start: Number(w.start ?? 0),
        end: Number(w.end ?? Number(w.start ?? 0) + 0.25),
      }));
  }
  if (input && Array.isArray(input.segments)) {
    const out = [];
    for (const seg of input.segments) {
      if (Array.isArray(seg.words) && seg.words.length > 0) {
        for (const w of seg.words) {
          if (w && typeof w.word === "string" && w.word.trim()) {
            out.push({
              word: w.word.trim(),
              start: Number(w.start ?? seg.start ?? 0),
              end: Number(w.end ?? seg.end ?? Number(w.start ?? 0) + 0.25),
            });
          }
        }
      } else if (seg.text) {
        const fakeSrt = `1\n${formatSrtTs(seg.start || 0)} --> ${formatSrtTs(seg.end || 1)}\n${seg.text}`;
        out.push(...parseWordsFromSrt(fakeSrt));
      }
    }
    return out;
  }
  return [];
}

function formatSrtTs(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(rem).padStart(3, "0")}`;
}

export function isPivotWord(word, extraKeywords = []) {
  const clean = word.toLowerCase().replace(/^[^a-z0-9$%]+|[^a-z0-9$%]+$/gi, "");
  if (!clean) return false;
  if (/\d/.test(clean)) return true; // Numbers, metrics, prices, years
  if (DEFAULT_PIVOT_WORDS.has(clean)) return true;
  return extraKeywords.some((kw) => kw.toLowerCase() === clean);
}

export function chunkWordsIntoPhrases(words, { maxWords = 3, maxChars = 22, pauseGapSec = 0.22, keywords = [] } = {}) {
  const phrases = [];
  let current = [];

  const flush = () => {
    if (current.length === 0) return;
    phrases.push({
      start: current[0].start,
      end: current[current.length - 1].end,
      words: current.map((w) => ({ ...w, isPivot: isPivotWord(w.word, keywords) })),
      text: current.map((w) => w.word).join(" "),
    });
    current = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = current[current.length - 1];
    const gap = prev ? w.start - prev.end : 0;
    const candidateText = current.map((x) => x.word).concat(w.word).join(" ");
    const prevEndedSentence = prev && /[.!?—]$/.test(prev.word);
    const prevIsOrphan = prev && TRAILING_ORPHANS.has(prev.word.toLowerCase().replace(/[^a-z]/g, ""));

    const exceedsSoftLimits = current.length >= maxWords || candidateText.length > maxChars;
    const shouldBreakBefore =
      current.length > 0 &&
      (gap >= pauseGapSec || prevEndedSentence || (exceedsSoftLimits && !(prevIsOrphan && current.length <= maxWords)));

    if (shouldBreakBefore) flush();
    current.push(w);
  }
  flush();
  return phrases;
}

function formatAssTime(sec) {
  const cs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(cs / 360000);
  const m = Math.floor((cs % 360000) / 6000);
  const s = Math.floor((cs % 6000) / 100);
  const c = cs % 100;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
}

function escapeAss(text) {
  return text.replace(/\\/g, "\\\\").replace(/\{/g, "\\{").replace(/\}/g, "\\}");
}

export function buildKineticCaptions(wordInput, {
  preset = "editorial-kinetic",
  aspect = "9:16",
  keywords = [],
  maxWords,
} = {}) {
  const style = CAPTION_PRESETS[preset];
  if (!style) {
    throw new Error(`Unknown caption preset "${preset}". Valid: ${Object.keys(CAPTION_PRESETS).join(", ")}`);
  }
  const layout = ASPECT_LAYOUTS[aspect];
  if (!layout) {
    throw new Error(`Unknown aspect ratio "${aspect}". Valid: ${Object.keys(ASPECT_LAYOUTS).join(", ")}`);
  }

  const words = normalizeWordTimings(wordInput);
  const phrases = chunkWordsIntoPhrases(words, {
    maxWords: maxWords || style.maxWords,
    maxChars: layout.maxChars,
    keywords,
  });

  const fontSize = aspect === "16:9" ? style.fontSize169 : style.fontSize916;
  const alignment = style.alignment || 2;

  const header = [
    "[Script Info]",
    "; Generated by SKILVEX Studio — professional-video-director",
    "ScriptType: v4.00+",
    `PlayResX: ${layout.width}`,
    `PlayResY: ${layout.height}`,
    "WrapStyle: 2",
    "ScaledBorderAndShadow: yes",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Default,${style.fontName},${fontSize},${style.baseAssColor},${style.activeAssColor},${style.outlineColor},${style.backColor},${style.bold},0,0,0,100,100,0,0,1,${style.outline},${style.shadow},${alignment},${layout.marginL},${layout.marginR},${layout.marginV},1`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  ];

  const events = [];
  for (const phrase of phrases) {
    for (let idx = 0; idx < phrase.words.length; idx++) {
      const activeWord = phrase.words[idx];
      const nextWord = phrase.words[idx + 1];
      const evStart = activeWord.start;
      const evEnd = nextWord ? Math.max(activeWord.end, nextWord.start) : phrase.end;

      const renderedTokens = phrase.words.map((w, j) => {
        const display = escapeAss(style.uppercase ? w.word.toUpperCase() : w.word);
        if (j === idx) {
          const col = w.isPivot ? style.pivotAssColor : style.activeAssColor;
          const sc = style.activeWordScale;
          return `{\\c${col}\\fscx${sc}\\fscy${sc}}${display}{\\r}`;
        }
        if (w.isPivot) {
          return `{\\c${style.pivotAssColor}}${display}{\\r}`;
        }
        return display;
      });

      const prefixTags = idx === 0 ? `{${style.entranceTags}\\blur${style.blur}}` : `{\\blur${style.blur}}`;
      events.push(
        `Dialogue: 0,${formatAssTime(evStart)},${formatAssTime(evEnd)},Default,,0,0,0,,${prefixTags}${renderedTokens.join(" ")}`
      );
    }
  }

  const ass = [...header, ...events, ""].join("\n");

  const remotion = {
    preset,
    aspect,
    canvas: { width: layout.width, height: layout.height },
    safeZones: {
      marginLeft: layout.marginL,
      marginRight: layout.marginR,
      marginBottom: layout.marginV,
    },
    pages: phrases.map((p) => ({
      text: style.uppercase ? p.text.toUpperCase() : p.text,
      startMs: Math.round(p.start * 1000),
      endMs: Math.round(p.end * 1000),
      tokens: p.words.map((w) => ({
        text: style.uppercase ? w.word.toUpperCase() : w.word,
        fromMs: Math.round(w.start * 1000),
        toMs: Math.round(w.end * 1000),
        isPivot: w.isPivot,
      })),
    })),
  };

  const ffmpegCommand =
    `ffmpeg -i input.mp4 -vf "ass=captions.ass" -af "loudnorm=I=-14:TP=-1.0:LRA=11" ` +
    `-c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 256k -ar 48000 output_captioned.mp4`;

  return {
    ok: words.length > 0,
    preset,
    aspect,
    wordCount: words.length,
    phraseCount: phrases.length,
    pivotWordsDetected: phrases.flatMap((p) => p.words.filter((w) => w.isPivot).map((w) => w.word)),
    safeZoneCleared: aspect === "9:16" ? layout.marginV >= 440 && layout.marginR >= 140 : true,
    ffmpegCommand,
    ass,
    remotion,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage: node generate-kinetic-captions.mjs --input words.json|subs.srt [--preset editorial-kinetic|bold-punch|depth-behind-subject|minimal-luxury] [--aspect 9:16|16:9|4:5] [--keywords a,b] [--out captions.ass] [--remotion captions.remotion.json]"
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
  const parsedInput = inputFile.toLowerCase().endsWith(".json") ? JSON.parse(raw) : raw;
  const keywords = (getArg("--keywords") || "").split(",").map((s) => s.trim()).filter(Boolean);

  const result = buildKineticCaptions(parsedInput, {
    preset: getArg("--preset") || "editorial-kinetic",
    aspect: getArg("--aspect") || "9:16",
    keywords,
  });

  const outAss = getArg("--out");
  if (outAss) fs.writeFileSync(path.resolve(outAss), result.ass, "utf8");

  const outRemotion = getArg("--remotion");
  if (outRemotion) fs.writeFileSync(path.resolve(outRemotion), `${JSON.stringify(result.remotion, null, 2)}\n`, "utf8");

  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        preset: result.preset,
        aspect: result.aspect,
        wordCount: result.wordCount,
        phraseCount: result.phraseCount,
        pivotWordsDetected: result.pivotWordsDetected,
        safeZoneCleared: result.safeZoneCleared,
        outAss: outAss || null,
        outRemotion: outRemotion || null,
        ffmpegCommand: result.ffmpegCommand,
      },
      null,
      2
    )
  );
  if (!result.ok) process.exit(1);
}
