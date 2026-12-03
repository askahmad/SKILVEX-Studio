#!/usr/bin/env node
/**
 * Offline bilingual English/Urdu script timing, Urdu Unicode validation,
 * Nastaliq RTL typography checker, and SRT subtitle validator for
 * islamic-cartoon-producer (zero external dependencies, zero network calls).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function analyzeBilingualScript({
  enText = "",
  urText = "",
  enWpm = 135,
  urWpm = 120,
  sceneWindowSeconds = null,
} = {}) {
  if (!(enWpm > 0) || !(urWpm > 0)) {
    throw new Error("enWpm and urWpm must be > 0");
  }

  const cleanWords = (txt) =>
    String(txt)
      .replace(/\[[^\]]*\]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const enWords = cleanWords(enText);
  const urWords = cleanWords(urText);
  const enSeconds = +((enWords.length / enWpm) * 60).toFixed(1);
  const urSeconds = +((urWords.length / urWpm) * 60).toFixed(1);

  const hasArabicUrduScript = /[\u0600-\u06FF]/.test(urText);
  const latinWordsInUr = urWords.filter((w) => /^[a-zA-Z]+$/.test(w)).length;
  const romanUrduRisk = urWords.length > 0 && (!hasArabicUrduScript || latinWordsInUr / urWords.length > 0.25);

  const warnings = [];
  if (romanUrduRisk) {
    warnings.push(
      "Urdu track appears to contain Roman Urdu or lacks native Urdu Unicode script (\\u0600-\\u06FF); rewrite in native Urdu script for accurate TTS and RTL captions."
    );
  }
  if (sceneWindowSeconds !== null && urSeconds > sceneWindowSeconds) {
    const padNeeded = +(urSeconds - sceneWindowSeconds).toFixed(1);
    warnings.push(
      `Urdu track (${urSeconds}s) exceeds fixed scene window (${sceneWindowSeconds}s) by ${padNeeded}s; pad scene hold or tighten phrasing.`
    );
  }

  return {
    enWordCount: enWords.length,
    urWordCount: urWords.length,
    enSeconds,
    urSeconds,
    urToEnTimeRatio: enSeconds > 0 ? +(urSeconds / enSeconds).toFixed(2) : null,
    recommendedPaddingSeconds: +(Math.max(0, urSeconds - enSeconds)).toFixed(1),
    romanUrduRisk,
    warnings,
  };
}

export function validateUrduTypographyConfig({
  fontFamily = "Noto Nastaliq Urdu",
  lineHeight = 1.6,
  dir = "rtl",
  splitChars = false,
} = {}) {
  const issues = [];
  if (String(dir).toLowerCase() !== "rtl") {
    issues.push('Urdu text containers must explicitly set dir="rtl".');
  }
  if (splitChars) {
    issues.push(
      "Never split Urdu Nastaliq words into per-character animation spans; it breaks cursive contextual ligatures."
    );
  }
  const isNastaliq = /nastaliq|nastaleeq/i.test(String(fontFamily));
  if (isNastaliq && Number(lineHeight) < 1.45) {
    issues.push(
      `Nastaliq font "${fontFamily}" with lineHeight ${lineHeight} risks clipping vertical strokes; use >= 1.45 (recommended 1.5-1.8).`
    );
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

function parseSrtTimeToMs(ts) {
  const m = String(ts).trim().match(/^(\d{2}):(\d{2}):(\d{2}),(\d{3})$/);
  if (!m) return null;
  const [, hh, mm, ss, ms] = m;
  return Number(hh) * 3600000 + Number(mm) * 60000 + Number(ss) * 1000 + Number(ms);
}

export function validateSrtSubtitles(
  srtText,
  { lang = "ur", maxLines = 2, maxCps = 17 } = {}
) {
  const blocks = String(srtText)
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/)
    .filter(Boolean);

  const errors = [];
  const warnings = [];
  let prevEndMs = -1;

  for (let idx = 0; idx < blocks.length; idx += 1) {
    const lines = blocks[idx].split("\n");
    if (lines.length < 3) {
      errors.push(`Cue block ${idx + 1}: incomplete SRT block (needs index, timecode, and text).`);
      continue;
    }

    const cueNumber = Number(lines[0].trim());
    if (cueNumber !== idx + 1) {
      warnings.push(`Cue block ${idx + 1}: expected index ${idx + 1}, got "${lines[0].trim()}".`);
    }

    const tcParts = lines[1].split("-->");
    if (tcParts.length !== 2) {
      errors.push(`Cue ${idx + 1}: invalid timecode line "${lines[1]}".`);
      continue;
    }

    const startMs = parseSrtTimeToMs(tcParts[0]);
    const endMs = parseSrtTimeToMs(tcParts[1]);
    if (startMs === null || endMs === null) {
      errors.push(`Cue ${idx + 1}: malformed SRT timestamp "${lines[1]}".`);
      continue;
    }
    if (endMs <= startMs) {
      errors.push(`Cue ${idx + 1}: end time must be after start time.`);
    }
    if (startMs < prevEndMs) {
      errors.push(`Cue ${idx + 1}: overlaps previous cue ending at ${prevEndMs}ms.`);
    }
    prevEndMs = Math.max(prevEndMs, endMs);

    const captionLines = lines.slice(2);
    if (captionLines.length > maxLines) {
      warnings.push(`Cue ${idx + 1}: has ${captionLines.length} lines (keep <= ${maxLines} for legibility).`);
    }

    const joinedText = captionLines.join(" ").trim();
    const durationSec = Math.max(0.1, (endMs - startMs) / 1000);
    const cps = +(joinedText.length / durationSec).toFixed(1);
    if (cps > maxCps) {
      warnings.push(`Cue ${idx + 1}: reading speed ${cps} chars/sec exceeds kids target (${maxCps} CPS).`);
    }

    if (lang === "ur") {
      if (!/[\u0600-\u06FF]/.test(joinedText)) {
        errors.push(`Cue ${idx + 1}: Urdu SRT cue contains no native Urdu Unicode script.`);
      } else if (/[A-Za-z]{2,}/.test(joinedText) && !/[\u200F\u202B\u2067]/.test(joinedText)) {
        warnings.push(
          `Cue ${idx + 1}: mixes Latin words with Urdu without an RTL directional mark (\\u200F or \\u202B); legacy players may scramble order.`
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    cueCount: blocks.length,
    errors,
    warnings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      'Usage:\n  node check-bilingual-timing.mjs --en "Wait Uncle!" --ur "چچا جان رکیے!" [--font "Noto Nastaliq Urdu"] [--line-height 1.6]\n  node check-bilingual-timing.mjs --srt episode_ur.srt --lang ur'
    );
    process.exit(0);
  }
  const getArg = (flag, fallback) => {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : fallback;
  };

  const srtFile = getArg("--srt", null);
  if (srtFile) {
    const srtText = fs.readFileSync(path.resolve(srtFile), "utf8");
    const srtRes = validateSrtSubtitles(srtText, { lang: getArg("--lang", "ur") });
    console.log(JSON.stringify({ srt: srtRes }, null, 2));
    if (!srtRes.valid) process.exit(1);
    process.exit(0);
  }

  const scriptRes = analyzeBilingualScript({
    enText: getArg("--en", ""),
    urText: getArg("--ur", ""),
    sceneWindowSeconds: getArg("--window", null) !== null ? Number(getArg("--window", null)) : null,
  });
  const typoRes = validateUrduTypographyConfig({
    fontFamily: getArg("--font", "Noto Nastaliq Urdu"),
    lineHeight: Number(getArg("--line-height", "1.6")),
    dir: getArg("--dir", "rtl"),
  });
  console.log(JSON.stringify({ script: scriptRes, typography: typoRes }, null, 2));
  if (!typoRes.valid) process.exit(1);
}
