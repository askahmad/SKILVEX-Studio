#!/usr/bin/env node
/**
 * Viral Long-to-Short Auto-Clipper (autoclip / OpusClip-style) for
 * professional-video-director. Zero dependencies, zero network calls.
 *
 * Scans a long-form podcast, YouTube video, or interview transcript (JSON/SRT),
 * segments clean sentence boundaries, scores 20-60s candidate windows on 5
 * viral retention signals, suppresses overlaps (NMS), and outputs the Top N
 * high-retention short clips with remapped 0-based word timings and ready-to-run
 * Style Pack render commands.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isPivotWord, normalizeWordTimings } from "./professional-video-director--generate-kinetic-captions.mjs";
import { getStylePack } from "./professional-video-director--style-packs.mjs";

const HOOK_TRIGGERS = new Set([
  "stop", "never", "secret", "truth", "mistake", "mistakes", "why", "how", "nobody",
  "actually", "watch", "wait", "free", "zero", "warning", "hack", "viral", "problem",
  "crazy", "insane", "biggest", "fastest", "always", "quit", "million", "billion",
  "کیوں", "کیسے", "رکیں", "سچ", "غلطی", "راز", "دیکھو", "فری",
]);

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

export function splitWordsIntoSentences(words, pauseBreakSec = 0.75) {
  const sentences = [];
  let cur = [];

  const flush = () => {
    if (cur.length === 0) return;
    sentences.push({
      start: cur[0].start,
      end: cur[cur.length - 1].end,
      words: cur,
      text: cur.map((w) => w.word).join(" "),
      speakers: [...new Set(cur.map((w) => w.speaker).filter(Boolean))],
    });
    cur = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    if (prev && w.start - prev.end >= pauseBreakSec) {
      flush();
    }
    cur.push(w);
    if (/[.!?؟۔]$/.test(w.word) && cur.length >= 3) {
      flush();
    }
  }
  flush();
  return sentences;
}

function scoreCandidateWindow(windowSentences, { minSec, maxSec, keywords = [] }) {
  const words = windowSentences.flatMap((s) => s.words);
  const start = words[0].start;
  const end = words[words.length - 1].end;
  const dur = Math.max(0.1, end - start);

  // 1. Hook Power (0..32): inspect opening ~3.5 seconds
  const openingWords = words.filter((w) => w.start <= start + 3.5);
  const openingText = openingWords.map((w) => w.word).join(" ");
  let hookScore = 8;
  const reasons = [];
  if (/[?؟]/.test(openingText)) {
    hookScore += 10;
    reasons.push("question hook in opening 3.5s");
  }
  if (openingWords.some((w) => HOOK_TRIGGERS.has(w.word.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, "")))) {
    hookScore += 9;
    reasons.push("high-curiosity trigger word");
  }
  if (/\d/.test(openingText)) {
    hookScore += 6;
    reasons.push("concrete number/stat opener");
  }
  hookScore = Math.min(32, hookScore);

  // 2. Pivot & Stat Density (0..24)
  const pivots = words.filter((w) => isPivotWord(w.word, keywords));
  const pivotsPer10s = (pivots.length / dur) * 10;
  const densityScore = Math.min(24, Math.round(pivotsPer10s * 8));
  if (pivots.length >= 3) {
    reasons.push(`${pivots.length} pivot/stat highlights`);
  }

  // 3. Pacing & Fluency (0..18)
  const wpm = (words.length / dur) * 60;
  let pacingScore = 8;
  if (wpm >= 130 && wpm <= 195) {
    pacingScore = 18;
    reasons.push(`punchy ${Math.round(wpm)} WPM cadence`);
  } else if (wpm >= 100 && wpm <= 220) {
    pacingScore = 13;
  }

  // 4. Multi-Speaker Energy (0..12)
  const speakers = new Set(words.map((w) => w.speaker).filter(Boolean));
  let speakerTurns = 0;
  for (let i = 1; i < words.length; i++) {
    if (words[i].speaker && words[i - 1].speaker && words[i].speaker !== words[i - 1].speaker) {
      speakerTurns++;
    }
  }
  const speakerScore = speakers.size >= 2 ? Math.min(12, 4 + speakerTurns * 2) : 4;
  if (speakers.size >= 2) {
    reasons.push(`dynamic ${speakers.size}-speaker exchange`);
  }

  // 5. Ideal Short-Form Sweet Spot & Clean Ending (0..14)
  const idealMid = (minSec + maxSec) / 2;
  const distRatio = Math.abs(dur - idealMid) / Math.max(1, maxSec - minSec);
  let shapeScore = Math.max(2, Math.round(10 * (1 - distRatio)));
  if (/[.!?؟۔]$/.test(words[words.length - 1].word)) {
    shapeScore += 4;
  }
  shapeScore = Math.min(14, shapeScore);

  const totalScore = Math.min(100, hookScore + densityScore + pacingScore + speakerScore + shapeScore);
  return {
    score: totalScore,
    breakdown: { hookScore, densityScore, pacingScore, speakerScore, shapeScore },
    wpm: Math.round(wpm),
    reasons,
    hookQuote: openingText,
    pivotWords: [...new Set(pivots.map((p) => p.word))].slice(0, 8),
  };
}

export function extractViralClips(wordInput, {
  videoFile = "long_video.mp4",
  topN = 5,
  minSec = 20,
  maxSec = 55,
  stylePack = "hot-mic",
  aspect = "9:16",
  keywords = [],
  outDir = "./viral_clips",
} = {}) {
  const pack = stylePack ? getStylePack(stylePack) : null;
  const words = normalizeWordTimings(wordInput);
  if (words.length === 0) {
    return { ok: false, error: "No word timings found in input transcript.", clips: [] };
  }

  const totalDurationSec = round3(words[words.length - 1].end);
  const sentences = splitWordsIntoSentences(words);
  const candidates = [];

  for (let i = 0; i < sentences.length; i++) {
    const startSec = sentences[i].start;
    for (let j = i; j < sentences.length; j++) {
      const endSec = sentences[j].end;
      const dur = endSec - startSec;
      if (dur < minSec) continue;
      if (dur > maxSec) break;
      const slice = sentences.slice(i, j + 1);
      const metrics = scoreCandidateWindow(slice, { minSec, maxSec, keywords });
      candidates.push({
        start: round3(Math.max(0, startSec - 0.12)),
        end: round3(endSec + 0.18),
        durationSec: round3(dur + 0.3),
        sentenceStartIdx: i,
        sentenceEndIdx: j,
        text: slice.map((s) => s.text).join(" "),
        words: slice.flatMap((s) => s.words),
        ...metrics,
      });
    }
  }

  // Fallback when entire source video is shorter than minSec
  if (candidates.length === 0 && sentences.length > 0) {
    const metrics = scoreCandidateWindow(sentences, { minSec: 5, maxSec, keywords });
    candidates.push({
      start: round3(Math.max(0, sentences[0].start - 0.1)),
      end: round3(sentences[sentences.length - 1].end + 0.15),
      durationSec: round3(sentences[sentences.length - 1].end - sentences[0].start + 0.25),
      text: sentences.map((s) => s.text).join(" "),
      words,
      ...metrics,
    });
  }

  // Sort highest viral score first and apply Non-Maximum Suppression (max 15% overlap)
  candidates.sort((a, b) => b.score - a.score || a.start - b.start);
  const selected = [];
  for (const cand of candidates) {
    if (selected.length >= topN) break;
    const overlaps = selected.some((chosen) => {
      const ov = Math.min(chosen.end, cand.end) - Math.max(chosen.start, cand.start);
      if (ov <= 0) return false;
      return ov / Math.min(chosen.durationSec, cand.durationSec) > 0.15;
    });
    if (!overlaps) selected.push(cand);
  }

  const styleId = pack ? pack.id : "hot-mic";
  const clips = selected.map((c, idx) => {
    const rank = idx + 1;
    const id = `clip_${String(rank).padStart(2, "0")}`;
    const remappedWords = c.words.map((w) => ({
      ...w,
      start: round3(Math.max(0, w.start - c.start)),
      end: round3(Math.max(0.05, w.end - c.start)),
    }));
    const rawClipFile = path.join(outDir, `${id}_raw.mp4`).replace(/\\/g, "/");
    const wordsFile = path.join(outDir, `${id}_words.json`).replace(/\\/g, "/");
    const workSubDir = path.join(outDir, `${id}_work`).replace(/\\/g, "/");

    return {
      rank,
      id,
      viralScore: c.score,
      breakdown: c.breakdown,
      reasons: c.reasons,
      hookQuote: c.hookQuote,
      pivotWords: c.pivotWords,
      wpm: c.wpm,
      sourceStart: c.start,
      sourceEnd: c.end,
      durationSec: c.durationSec,
      text: c.text,
      remappedWords,
      trimCommand: `ffmpeg -y -ss ${c.start} -to ${c.end} -i "${videoFile}" -c:v libx264 -crf 16 -c:a aac -b:a 256k -ar 48000 "${rawClipFile}"`,
      pipelineCommand: `node scripts/run-video-pipeline.mjs --video "${rawClipFile}" --transcript "${wordsFile}" --style ${styleId} --aspect ${aspect} --work "${workSubDir}"`,
    };
  });

  return {
    ok: clips.length > 0,
    sourceDurationSec: totalDurationSec,
    sentenceCount: sentences.length,
    candidatesEvaluated: candidates.length,
    stylePack: styleId,
    aspect,
    clips,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage: node extract-viral-clips.mjs --input transcript.json|subs.srt [--video long.mp4] [--top 5] [--min 20] [--max 55] [--style hot-mic|acid-night|copper-luxe|tech-flash|money-motion|mindset-cut|glass-vox|cine-yellow] [--aspect 9:16|16:9|4:5] [--keywords a,b] [--write-dir ./viral_clips] [--execute]"
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const inputFile = getArg("--input");
  if (!inputFile) {
    console.error("Missing required --input <transcript.json|subs.srt>");
    process.exit(2);
  }

  const raw = fs.readFileSync(path.resolve(inputFile), "utf8");
  const parsed = inputFile.toLowerCase().endsWith(".json") ? JSON.parse(raw) : raw;
  const writeDir = getArg("--write-dir") || "./viral_clips";
  const videoFile = getArg("--video") || "long_video.mp4";
  const stylePack = getArg("--style") || "hot-mic";
  const aspect = getArg("--aspect") || "9:16";

  const result = extractViralClips(parsed, {
    videoFile,
    topN: Number(getArg("--top") || 5),
    minSec: Number(getArg("--min") || 20),
    maxSec: Number(getArg("--max") || 55),
    stylePack,
    aspect,
    keywords: (getArg("--keywords") || "").split(",").map((s) => s.trim()).filter(Boolean),
    outDir: writeDir,
  });

  if (args.includes("--write-dir") || args.includes("--execute")) {
    const absOut = path.resolve(writeDir);
    fs.mkdirSync(absOut, { recursive: true });
    fs.writeFileSync(path.join(absOut, "viral_clips_manifest.json"), `${JSON.stringify(result, null, 2)}\n`, "utf8");
    for (const clip of result.clips) {
      fs.writeFileSync(path.join(absOut, `${clip.id}_words.json`), `${JSON.stringify(clip.remappedWords, null, 2)}\n`, "utf8");
    }

    if (args.includes("--execute")) {
      const absVideo = path.resolve(videoFile);
      if (!fs.existsSync(absVideo)) {
        console.error(`Cannot --execute: source video not found at ${absVideo}`);
        process.exit(1);
      }
      const scriptDir = path.dirname(fileURLToPath(import.meta.url));
      const directPipe = path.join(scriptDir, "run-video-pipeline.mjs");
      const pipelineScript = fs.existsSync(directPipe)
        ? directPipe
        : path.join(scriptDir, "professional-video-director--run-video-pipeline.mjs");
      for (const clip of result.clips) {
        const rawClipPath = path.join(absOut, `${clip.id}_raw.mp4`);
        const wordsPath = path.join(absOut, `${clip.id}_words.json`);
        const workSub = path.join(absOut, `${clip.id}_work`);
        const trimRes = spawnSync(
          "ffmpeg",
          ["-y", "-ss", String(clip.sourceStart), "-to", String(clip.sourceEnd), "-i", absVideo, "-c:v", "libx264", "-crf", "16", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", rawClipPath],
          { encoding: "utf8" }
        );
        if (trimRes.status !== 0) {
          throw new Error(`ffmpeg trim failed for ${clip.id}: ${trimRes.stderr}`);
        }
        const pipeRes = spawnSync(
          process.execPath,
          [pipelineScript, "--video", rawClipPath, "--transcript", wordsPath, "--style", stylePack, "--aspect", aspect, "--work", workSub],
          { encoding: "utf8" }
        );
        if (pipeRes.status !== 0) {
          throw new Error(`run-video-pipeline failed for ${clip.id}: ${pipeRes.stderr}`);
        }
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        sourceDurationSec: result.sourceDurationSec,
        candidatesEvaluated: result.candidatesEvaluated,
        stylePack: result.stylePack,
        clips: result.clips.map(({ remappedWords: _rw, ...summary }) => summary),
      },
      null,
      2
    )
  );
  if (!result.ok) process.exit(1);
}
