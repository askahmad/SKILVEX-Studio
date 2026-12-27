#!/usr/bin/env node
/**
 * Offline kinetic caption compiler (ASS + Remotion Caption[] + FFmpeg burn-in)
 * for professional-video-director. Zero dependencies, zero network calls.
 *
 * Implements 2026-2027 pro patterns from WhisperX/MFA forced alignment,
 * Remotion @remotion/captions, and FFmpeg libass best practices.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { STYLE_PACKS } from "./professional-video-director--style-packs.mjs";

const TRAILING_ORPHANS = new Set([
  "a", "an", "the", "to", "of", "in", "on", "at", "for", "and", "or", "but", "by", "with", "from", "is", "are",
]);

const DEFAULT_PIVOT_WORDS = new Set([
  "never", "always", "only", "stop", "secret", "actually", "free", "zero", "best", "worst",
  "mistake", "proven", "instant", "exact", "real", "warning", "truth", "hack", "viral", "pro",
  "build", "ship", "fast", "double", "triple", "fix", "break", "watch", "money", "save",
]);

export const CAPTION_PRESETS = {
  "editorial-kinetic": {
    fontName: "Inter",
    fontSize916: 66,
    fontSize169: 54,
    bold: 1,
    uppercase: false,
    baseAssColor: "&H00FCF8F8", // #F8FAFC (BBGGRR)
    activeAssColor: "&H00F8BD38", // #38BDF8
    pivotAssColor: "&H0024BFFB", // #FBBF24
    outlineColor: "&H00120E0B",
    backColor: "&H80000000",
    outline: 3,
    shadow: 3,
    blur: 1.4,
    maxWords: 4,
    entranceTags: "\\fscx96\\fscy96\\t(0,90,\\fscx100\\fscy100)",
    activeWordScale: 108,
    karaoke: false,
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
    karaoke: false,
  },
  "karaoke-glow": {
    fontName: "Montserrat Black",
    fontSize916: 74,
    fontSize169: 58,
    bold: 1,
    uppercase: true,
    baseAssColor: "&H00E8E8E8",
    activeAssColor: "&H0015CCFA", // #FACC15 sweep fill
    pivotAssColor: "&H0080DE4A",
    outlineColor: "&H00090909",
    backColor: "&H88000000",
    outline: 4,
    shadow: 3,
    blur: 1.2,
    maxWords: 3,
    entranceTags: "\\fscx94\\fscy94\\t(0,80,\\fscx100\\fscy100)",
    activeWordScale: 106,
    karaoke: true, // Uses native libass \kf smooth word wipe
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
    alignment: 5, // Center middle behind masked subject shoulders
    entranceTags: "\\fscx92\\fscy92\\t(0,110,\\fscx100\\fscy100)",
    activeWordScale: 105,
    karaoke: false,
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
    karaoke: false,
  },
  ...Object.fromEntries(Object.entries(STYLE_PACKS).map(([id, pack]) => [id, pack.caption])),
};

export const ASPECT_LAYOUTS = {
  "9:16": {
    width: 1080,
    height: 1920,
    marginL: 70,
    marginR: 140,
    marginV: 480, // Keeps bottom of captions strictly above y=1440 (Reels safe floor is y=1470)
    maxChars: 22,
  },
  "16:9": {
    width: 1920,
    height: 1080,
    marginL: 160,
    marginR: 160,
    marginV: 110,
    maxChars: 34,
  },
  "4:5": {
    width: 1080,
    height: 1350,
    marginL: 90,
    marginR: 90,
    marginV: 170,
    maxChars: 26,
  },
};

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

const SPEAKER_ACCENT_PALETTE = [
  { ass: "&H00F8BD38", hex: "#38BDF8" }, // cyan
  { ass: "&H0024BFFB", hex: "#FBBF24" }, // amber
  { ass: "&H0080DE4A", hex: "#4ADE80" }, // emerald
  { ass: "&H008571FB", hex: "#FB7185" }, // rose
];

function parseSrtTimestamp(ts) {
  const m = ts.trim().match(/^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/);
  if (!m) return 0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
}

function formatSrtTs(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(rem).padStart(3, "0")}`;
}

export function escapeFfmpegFilterPath(filePath) {
  // Safe for libass on Windows (C\:/path/captions.ass), macOS, and Linux
  return String(filePath)
    .replace(/\\/g, "/")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'");
}

export function sanitizeOnScreenWord(word) {
  // Ban em-dashes in on-screen punch captions (replace with clean trailing pause/comma or empty)
  return String(word).replace(/\u2014/g, "").replace(/--+/g, "").trim();
}

export function applyTranscriptFixes(words, fixes = {}) {
  const entries = Object.entries(fixes);
  if (entries.length === 0) return { words, replacedCount: 0 };
  const lowerMap = new Map(entries.map(([k, v]) => [k.toLowerCase(), v]));
  let replacedCount = 0;

  const fixed = words.map((w) => {
    const match = w.word.match(/^([^a-zA-Z0-9\u0600-\u06FF]*)([a-zA-Z0-9\u0600-\u06FF'-]+)([^a-zA-Z0-9\u0600-\u06FF]*)$/);
    if (!match) return w;
    const [, lead, core, trail] = match;
    const replacement = lowerMap.get(core.toLowerCase());
    if (replacement !== undefined) {
      replacedCount++;
      return { ...w, word: `${lead}${replacement}${trail}` };
    }
    return w;
  });

  return { words: fixed, replacedCount };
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
      const cleaned = sanitizeOnScreenWord(token);
      if (cleaned) {
        words.push({ word: cleaned, start: +cursor.toFixed(3), end: +(cursor + share).toFixed(3) });
      }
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
      .filter((w) => w && typeof (w.word ?? w.text) === "string" && (w.word ?? w.text).trim())
      .map((w) => ({
        word: sanitizeOnScreenWord(w.word ?? w.text),
        start: Number(w.start ?? (w.startMs !== undefined ? w.startMs / 1000 : 0)),
        end: Number(w.end ?? (w.endMs !== undefined ? w.endMs / 1000 : Number(w.start ?? 0) + 0.25)),
        confidence: w.score ?? w.confidence ?? null,
        speaker: w.speaker ?? null,
      }))
      .filter((w) => w.word.length > 0);
  }
  if (input && Array.isArray(input.segments)) {
    const out = [];
    for (const seg of input.segments) {
      if (Array.isArray(seg.words) && seg.words.length > 0) {
        for (const w of seg.words) {
          if (w && typeof w.word === "string" && w.word.trim()) {
            const cleaned = sanitizeOnScreenWord(w.word);
            if (!cleaned) continue;
            out.push({
              word: cleaned,
              start: Number(w.start ?? seg.start ?? 0),
              end: Number(w.end ?? seg.end ?? Number(w.start ?? 0) + 0.25),
              confidence: w.score ?? w.probability ?? null,
              speaker: w.speaker ?? seg.speaker ?? null,
            });
          }
        }
      } else if (seg.text) {
        const fakeSrt = `1\n${formatSrtTs(seg.start || 0)} --> ${formatSrtTs(seg.end || 1)}\n${seg.text}`;
        out.push(...parseWordsFromSrt(fakeSrt).map((w) => ({ ...w, speaker: seg.speaker ?? null })));
      }
    }
    return out;
  }
  return [];
}

export function isPivotWord(word, extraKeywords = []) {
  const clean = word.toLowerCase().replace(/^[^a-z0-9$%]+|[^a-z0-9$%]+$/gi, "");
  if (!clean) return false;
  if (/\d/.test(clean)) return true;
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
      speaker: current[0].speaker ?? null,
      words: current.map((w) => ({ ...w, isPivot: isPivotWord(w.word, keywords) })),
      text: current.map((w) => w.word).join(" "),
    });
    current = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = current[current.length - 1];
    const gap = prev ? w.start - prev.end : 0;
    const speakerChanged = prev && w.speaker && prev.speaker && w.speaker !== prev.speaker;
    const candidateText = current.map((x) => x.word).concat(w.word).join(" ");
    const prevEndedSentence = prev && /[.!?؟۔]$/.test(prev.word);
    const prevIsOrphan = prev && TRAILING_ORPHANS.has(prev.word.toLowerCase().replace(/[^a-z]/g, ""));

    const exceedsSoftLimits = current.length >= maxWords || candidateText.length > maxChars;
    const shouldBreakBefore =
      current.length > 0 &&
      (speakerChanged || gap >= pauseGapSec || prevEndedSentence || (exceedsSoftLimits && !(prevIsOrphan && current.length <= maxWords)));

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
  stylePack = null,
  aspect = "9:16",
  keywords = [],
  fixes = {},
  maxWords,
  assPath = "captions.ass",
  fontsDir = null,
} = {}) {
  const effectivePreset = stylePack ? String(stylePack).trim().toLowerCase().replace(/^\//, "") : preset;
  const style = CAPTION_PRESETS[effectivePreset];
  if (!style) {
    throw new Error(`Unknown caption preset "${effectivePreset}". Valid: ${Object.keys(CAPTION_PRESETS).join(", ")}`);
  }
  const layout = ASPECT_LAYOUTS[aspect];
  if (!layout) {
    throw new Error(`Unknown aspect ratio "${aspect}". Valid: ${Object.keys(ASPECT_LAYOUTS).join(", ")}`);
  }

  const rawWords = normalizeWordTimings(wordInput);
  const { words, replacedCount } = applyTranscriptFixes(rawWords, fixes);
  const containsRtlScript = words.some((w) => ARABIC_SCRIPT_RE.test(w.word));
  const warnings = [];

  if (containsRtlScript) {
    warnings.push(
      "RTL/Arabic-script detected: switch font to Noto Nastaliq Urdu / Jameel Noori Nastaleq, disable uppercase/letter-spacing transforms, and avoid per-character splits."
    );
  }

  const lowConfidenceWords = words.filter((w) => w.confidence !== null && w.confidence < 0.65);
  if (lowConfidenceWords.length > 0) {
    warnings.push(
      `${lowConfidenceWords.length} low-confidence word(s) (<0.65) flagged for transcript check: ${lowConfidenceWords.slice(0, 8).map((w) => w.word).join(", ")}.`
    );
  }

  const effectiveUppercase = containsRtlScript ? false : style.uppercase;
  const effectiveFontName = containsRtlScript ? "Noto Nastaliq Urdu" : style.fontName;
  const uniqueSpeakers = [...new Set(words.map((w) => w.speaker).filter(Boolean))];
  const speakerColorMap = new Map(
    uniqueSpeakers.map((spk, idx) => [spk, SPEAKER_ACCENT_PALETTE[idx % SPEAKER_ACCENT_PALETTE.length]])
  );
  const useSpeakerColors = uniqueSpeakers.length >= 2;
  const phrases = chunkWordsIntoPhrases(words, {
    maxWords: maxWords || style.maxWords,
    maxChars: layout.maxChars,
    keywords,
  });

  const fontSize = aspect === "16:9" ? style.fontSize169 : style.fontSize916;
  const alignment = style.alignment || 2;
  const borderStyle = style.borderStyle || 1;
  const italicFlag = containsRtlScript ? 0 : (style.italic || 0);

  const header = [
    "[Script Info]",
    "; Generated by SKILVEX Studio - professional-video-director",
    "ScriptType: v4.00+",
    `PlayResX: ${layout.width}`,
    `PlayResY: ${layout.height}`,
    "WrapStyle: 2",
    "ScaledBorderAndShadow: yes",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Default,${effectiveFontName},${fontSize},${style.karaoke ? style.activeAssColor : style.baseAssColor},${style.karaoke ? style.baseAssColor : style.activeAssColor},${style.outlineColor},${style.backColor},${style.bold},${italicFlag},0,0,100,100,0,0,${borderStyle},${style.outline},${style.shadow},${alignment},${layout.marginL},${layout.marginR},${layout.marginV},1`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  ];

  const events = [];
  for (const phrase of phrases) {
    const spkAccent = useSpeakerColors && phrase.speaker ? speakerColorMap.get(phrase.speaker) : null;
    const activeColor = spkAccent ? spkAccent.ass : style.activeAssColor;

    if (style.karaoke && !containsRtlScript) {
      // Single dialogue line per phrase using native libass \kf smooth karaoke sweep
      const karaokeText = phrase.words
        .map((w, idx) => {
          const nextStart = phrase.words[idx + 1]?.start ?? w.end;
          const durCs = Math.max(5, Math.round((Math.max(w.end, nextStart) - w.start) * 100));
          const display = escapeAss(effectiveUppercase ? w.word.toUpperCase() : w.word);
          const colorTag = w.isPivot ? `\\1c${style.pivotAssColor}` : `\\1c${activeColor}`;
          return `{${colorTag}\\kf${durCs}}${display}`;
        })
        .join(" ");
      events.push(
        `Dialogue: 0,${formatAssTime(phrase.start)},${formatAssTime(phrase.end)},Default,,0,0,0,,{${style.entranceTags}\\blur${style.blur}}${karaokeText}`
      );
      continue;
    }

    for (let idx = 0; idx < phrase.words.length; idx++) {
      const activeWord = phrase.words[idx];
      const nextWord = phrase.words[idx + 1];
      const evStart = activeWord.start;
      const evEnd = nextWord ? Math.max(activeWord.end, nextWord.start) : phrase.end;

      const renderedTokens = phrase.words.map((w, j) => {
        const display = escapeAss(effectiveUppercase ? w.word.toUpperCase() : w.word);
        const resetInline = `{\\c${style.baseAssColor}\\fscx100\\fscy100}`;
        if (j === idx && !containsRtlScript) {
          const col = w.isPivot ? style.pivotAssColor : activeColor;
          const sc = style.activeWordScale;
          return `{\\c${col}\\fscx${sc}\\fscy${sc}}${display}${resetInline}`;
        }
        if (j === idx && containsRtlScript) {
          const col = w.isPivot ? style.pivotAssColor : activeColor;
          return `{\\c${col}}${display}{\\c${style.baseAssColor}}`;
        }
        if (w.isPivot) {
          return `{\\c${style.pivotAssColor}}${display}{\\c${style.baseAssColor}}`;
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

  // Official @remotion/captions Caption[] shape (leading space on subsequent tokens for white-space: pre)
  const captions = words.map((w, idx) => {
    const label = effectiveUppercase ? w.word.toUpperCase() : w.word;
    const startMs = Math.round(w.start * 1000);
    const endMs = Math.round(w.end * 1000);
    return {
      text: idx === 0 ? label : ` ${label}`,
      startMs,
      endMs,
      timestampMs: startMs,
      confidence: w.confidence,
      speaker: w.speaker ?? null,
      isPivot: isPivotWord(w.word, keywords),
    };
  });

  const speakerColors = Object.fromEntries([...speakerColorMap.entries()].map(([k, v]) => [k, v.hex]));

  const remotion = {
    preset: effectivePreset,
    aspect,
    rtl: containsRtlScript,
    borderStyle,
    fontFamily: effectiveFontName,
    speakerColors,
    canvas: { width: layout.width, height: layout.height },
    safeZones: {
      marginLeft: layout.marginL,
      marginRight: layout.marginR,
      marginBottom: layout.marginV,
      maxBottomY: layout.height - layout.marginV,
    },
    captions,
    pages: phrases.map((p) => ({
      text: effectiveUppercase ? p.text.toUpperCase() : p.text,
      startMs: Math.round(p.start * 1000),
      endMs: Math.round(p.end * 1000),
      speaker: p.speaker ?? null,
      accentHex: useSpeakerColors && p.speaker ? speakerColorMap.get(p.speaker)?.hex || null : null,
      tokens: p.words.map((w, idx) => {
        const label = effectiveUppercase ? w.word.toUpperCase() : w.word;
        return {
          text: idx === 0 ? label : ` ${label}`,
          fromMs: Math.round(w.start * 1000),
          toMs: Math.round(w.end * 1000),
          isPivot: w.isPivot,
        };
      }),
    })),
  };

  const escapedAss = escapeFfmpegFilterPath(assPath);
  const fontsOpt = fontsDir ? `:fontsdir='${escapeFfmpegFilterPath(fontsDir)}'` : "";
  const ffmpegCommand =
    `ffmpeg -y -i input.mp4 -vf "ass='${escapedAss}'${fontsOpt}" -af "loudnorm=I=-14:TP=-1.0:LRA=11" ` +
    `-c:v libx264 -profile:v high -level 4.2 -pix_fmt yuv420p -crf 18 -movflags +faststart ` +
    `-c:a aac -b:a 256k -ar 48000 output_captioned.mp4`;

  return {
    ok: words.length > 0,
    preset: effectivePreset,
    borderStyle,
    aspect,
    rtl: containsRtlScript,
    fontName: effectiveFontName,
    speakerCount: uniqueSpeakers.length,
    speakerColors,
    wordCount: words.length,
    phraseCount: phrases.length,
    fixesApplied: replacedCount,
    pivotWordsDetected: phrases.flatMap((p) => p.words.filter((w) => w.isPivot).map((w) => w.word)),
    safeZoneCleared: aspect === "9:16" ? layout.marginV >= 450 && layout.marginR >= 100 : true,
    warnings,
    ffmpegCommand,
    ass,
    remotion,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      `Usage: node generate-kinetic-captions.mjs --input words.json|subs.srt [--preset ${Object.keys(CAPTION_PRESETS).join("|")}] [--style acid-night|copper-luxe|tech-flash|hot-mic|money-motion|mindset-cut|glass-vox|cine-yellow] [--aspect 9:16|16:9|4:5] [--fonts-dir ./fonts] [--keywords a,b] [--fixes fixes.json] [--out captions.ass] [--remotion captions.remotion.json]`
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
  const fixesFile = getArg("--fixes");
  const fixes = fixesFile ? JSON.parse(fs.readFileSync(path.resolve(fixesFile), "utf8")) : {};
  const outAss = getArg("--out");

  const result = buildKineticCaptions(parsedInput, {
    preset: getArg("--preset") || "editorial-kinetic",
    stylePack: getArg("--style") || null,
    aspect: getArg("--aspect") || "9:16",
    keywords,
    fixes,
    assPath: outAss || "captions.ass",
    fontsDir: getArg("--fonts-dir") || null,
  });

  if (outAss) fs.writeFileSync(path.resolve(outAss), result.ass, "utf8");

  const outRemotion = getArg("--remotion");
  if (outRemotion) fs.writeFileSync(path.resolve(outRemotion), `${JSON.stringify(result.remotion, null, 2)}\n`, "utf8");

  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        preset: result.preset,
        aspect: result.aspect,
        rtl: result.rtl,
        fontName: result.fontName,
        speakerCount: result.speakerCount,
        speakerColors: result.speakerColors,
        wordCount: result.wordCount,
        phraseCount: result.phraseCount,
        fixesApplied: result.fixesApplied,
        pivotWordsDetected: result.pivotWordsDetected,
        safeZoneCleared: result.safeZoneCleared,
        warnings: result.warnings,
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
