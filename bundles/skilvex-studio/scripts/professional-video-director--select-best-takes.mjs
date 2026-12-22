#!/usr/bin/env node
/**
 * Offline multi-take best-line selector for professional-video-director.
 * Zero dependencies, zero network calls.
 *
 * Groups repeated spoken takes across multiple raw clip transcripts, scores
 * each take on completeness, filler/stutter penalties, confidence, and cadence,
 * and outputs the winning EDL + rejected-take rationale + stitched word list.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeWordTimings } from "./professional-video-director--generate-kinetic-captions.mjs";

const FILLERS = new Set(["um", "uh", "uhh", "umm", "er", "erm", "ah", "hmm"]);

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function tokenizeForMatch(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !FILLERS.has(w));
}

function tokenSimilarity(aTokens, bTokens) {
  if (aTokens.length === 0 || bTokens.length === 0) return 0;
  const setA = new Set(aTokens);
  const setB = new Set(bTokens);
  let shared = 0;
  for (const t of setA) {
    if (setB.has(t)) shared++;
  }
  const union = new Set([...setA, ...setB]).size;
  const jaccard = union > 0 ? shared / union : 0;
  // Also compute prefix overlap to catch aborted false-start takes matching full takes
  const minLen = Math.min(aTokens.length, bTokens.length);
  const prefixCheck = Math.min(3, minLen);
  let prefixMatches = 0;
  for (let i = 0; i < prefixCheck; i++) {
    if (aTokens[i] === bTokens[i]) prefixMatches++;
  }
  const prefixBoost = prefixCheck >= 2 && prefixMatches / prefixCheck >= 0.66 ? 0.25 : 0;
  return Math.min(1, jaccard + prefixBoost);
}

export function splitClipIntoTakes(clipName, words, { pauseGapSec = 0.5 } = {}) {
  if (!words || words.length === 0) return [];
  const takes = [];
  let bucket = [words[0]];

  const flush = () => {
    if (bucket.length === 0) return;
    const start = bucket[0].start;
    const end = bucket[bucket.length - 1].end;
    const text = bucket.map((w) => w.word).join(" ");
    takes.push({
      clip: clipName,
      start: round3(start),
      end: round3(end),
      durationSec: round3(Math.max(0.05, end - start)),
      text,
      words: bucket,
      matchTokens: tokenizeForMatch(text),
    });
    bucket = [];
  };

  for (let i = 1; i < words.length; i++) {
    const prev = words[i - 1];
    const curr = words[i];
    const gap = curr.start - prev.end;
    const endedSentence = /[.!?؟۔]$/.test(prev.word);
    if (gap >= pauseGapSec || (endedSentence && gap >= 0.2)) {
      flush();
    }
    bucket.push(curr);
  }
  flush();
  return takes;
}

export function scoreTake(take, { targetWpmMin = 135, targetWpmMax = 185, maxClusterWordCount = 0 } = {}) {
  const words = take.words;
  let score = 50;
  const reasons = [];

  // 1. Filler penalty
  const fillerCount = words.filter((w) =>
    FILLERS.has(w.word.toLowerCase().replace(/[^a-z]/g, ""))
  ).length;
  if (fillerCount > 0) {
    score -= fillerCount * 12;
    reasons.push(`-${fillerCount * 12} filler(s): ${fillerCount}`);
  } else {
    score += 10;
    reasons.push("+10 zero fillers");
  }

  // 2. Immediate duplicate/stutter penalty ("I I want" / "the the")
  let stutters = 0;
  for (let i = 1; i < words.length; i++) {
    const a = words[i - 1].word.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, "");
    const b = words[i].word.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, "");
    if (a && a === b) stutters++;
  }
  if (stutters > 0) {
    score -= stutters * 15;
    reasons.push(`-${stutters * 15} stutter repeat(s): ${stutters}`);
  }

  // 3. Completeness (penalize aborted false starts vs longest take in cluster)
  const endedCleanly = /[.!?؟۔]$/.test(take.text.trim());
  if (endedCleanly) {
    score += 12;
    reasons.push("+12 clean sentence ending");
  }
  if (maxClusterWordCount > 0) {
    const coverage = take.matchTokens.length / maxClusterWordCount;
    if (coverage < 0.72) {
      score -= 22;
      reasons.push("-22 likely false start / incomplete line");
    } else if (coverage >= 0.95) {
      score += 8;
      reasons.push("+8 complete line coverage");
    }
  }

  // 4. Average transcription confidence (when available)
  const scoredWords = words.filter((w) => w.confidence !== null && w.confidence !== undefined);
  if (scoredWords.length > 0) {
    const avgConf = scoredWords.reduce((s, w) => s + Number(w.confidence), 0) / scoredWords.length;
    const confPts = Math.round((avgConf - 0.7) * 40);
    score += confPts;
    reasons.push(`${confPts >= 0 ? "+" : ""}${confPts} avg confidence (${avgConf.toFixed(2)})`);
  }

  // 5. Cadence / energy sweet spot (135-185 WPM)
  const wpm = Math.round((take.matchTokens.length / Math.max(0.25, take.durationSec)) * 60);
  if (wpm >= targetWpmMin && wpm <= targetWpmMax) {
    score += 10;
    reasons.push(`+10 ideal cadence (${wpm} WPM)`);
  } else if (wpm < 105 || wpm > 225) {
    score -= 8;
    reasons.push(`-8 off-target cadence (${wpm} WPM)`);
  }

  return { score, wpm, fillerCount, stutters, reasons };
}

export function selectBestTakes(clipsInput, { similarityThreshold = 0.48, pauseGapSec = 0.5, interClipGapSec = 0.12 } = {}) {
  const allTakes = [];
  for (const item of clipsInput || []) {
    const words = normalizeWordTimings(item.transcript);
    const clipTakes = splitClipIntoTakes(item.clip, words, { pauseGapSec });
    allTakes.push(...clipTakes);
  }

  if (allTakes.length === 0) {
    return { ok: false, error: "No spoken takes found across supplied clips." };
  }

  // Cluster retakes across all clips while preserving script order by first occurrence
  const clusters = [];
  for (const take of allTakes) {
    let matchedCluster = null;
    let bestSim = 0;
    for (const cluster of clusters) {
      const sim = tokenSimilarity(take.matchTokens, cluster.anchorTokens);
      if (sim >= similarityThreshold && sim > bestSim) {
        bestSim = sim;
        matchedCluster = cluster;
      }
    }
    if (matchedCluster) {
      matchedCluster.takes.push(take);
      if (take.matchTokens.length > matchedCluster.anchorTokens.length) {
        matchedCluster.anchorTokens = take.matchTokens;
      }
    } else {
      clusters.push({ id: `LINE-${String(clusters.length + 1).padStart(2, "0")}`, anchorTokens: take.matchTokens, takes: [take] });
    }
  }

  const selectedTakes = [];
  const rejectedTakes = [];
  const stitchedWords = [];
  let cursor = 0;

  for (const cluster of clusters) {
    const maxLen = Math.max(...cluster.takes.map((t) => t.matchTokens.length));
    const scored = cluster.takes
      .map((t) => ({ take: t, eval: scoreTake(t, { maxClusterWordCount: maxLen }) }))
      .sort((a, b) => b.eval.score - a.eval.score);

    const winner = scored[0];
    selectedTakes.push({
      lineId: cluster.id,
      clip: winner.take.clip,
      sourceStart: winner.take.start,
      sourceEnd: winner.take.end,
      durationSec: winner.take.durationSec,
      timelineStart: round3(cursor),
      timelineEnd: round3(cursor + winner.take.durationSec),
      score: winner.eval.score,
      wpm: winner.eval.wpm,
      takeCount: scored.length,
      text: winner.take.text,
      reasons: winner.eval.reasons,
    });

    for (const w of winner.take.words) {
      const relStart = Math.max(0, w.start - winner.take.start);
      const relEnd = Math.max(relStart + 0.04, w.end - winner.take.start);
      stitchedWords.push({
        word: w.word,
        start: round3(cursor + relStart),
        end: round3(cursor + relEnd),
        confidence: w.confidence ?? null,
        speaker: w.speaker ?? null,
        sourceClip: winner.take.clip,
      });
    }

    cursor += winner.take.durationSec + interClipGapSec;

    for (let i = 1; i < scored.length; i++) {
      const loser = scored[i];
      rejectedTakes.push({
        lineId: cluster.id,
        clip: loser.take.clip,
        sourceStart: loser.take.start,
        sourceEnd: loser.take.end,
        score: loser.eval.score,
        text: loser.take.text,
        reasons: loser.eval.reasons,
      });
    }
  }

  return {
    ok: true,
    stats: {
      totalClips: (clipsInput || []).length,
      totalRawTakes: allTakes.length,
      uniqueLines: clusters.length,
      discardedRetakes: rejectedTakes.length,
      estimatedRuntimeSec: round3(Math.max(0, cursor - interClipGapSec)),
    },
    selectedTakes,
    rejectedTakes,
    stitchedWords,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage: node select-best-takes.mjs --inputs clip1.json,clip2.json [--out-edl edl.json] [--out-words stitched.words.json] [--pause 0.5] [--sim 0.48]"
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const inputsRaw = getArg("--inputs");
  if (!inputsRaw) {
    console.error("Missing required --inputs clip1.json,clip2.json");
    process.exit(2);
  }

  const clipsInput = inputsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((filePath) => {
      const raw = fs.readFileSync(path.resolve(filePath), "utf8");
      const parsed = filePath.toLowerCase().endsWith(".json") ? JSON.parse(raw) : raw;
      return { clip: path.basename(filePath, path.extname(filePath)), transcript: parsed };
    });

  const res = selectBestTakes(clipsInput, {
    pauseGapSec: Number(getArg("--pause") || 0.5),
    similarityThreshold: Number(getArg("--sim") || 0.48),
  });

  const outEdl = getArg("--out-edl");
  if (outEdl) fs.writeFileSync(path.resolve(outEdl), `${JSON.stringify(res, null, 2)}\n`, "utf8");

  const outWords = getArg("--out-words");
  if (outWords && res.stitchedWords) {
    fs.writeFileSync(path.resolve(outWords), `${JSON.stringify(res.stitchedWords, null, 2)}\n`, "utf8");
  }

  console.log(
    JSON.stringify(
      {
        ok: res.ok,
        stats: res.stats,
        selectedTakes: res.selectedTakes?.map((t) => ({ lineId: t.lineId, clip: t.clip, start: t.sourceStart, end: t.sourceEnd, score: t.score, text: t.text })),
        outEdl: outEdl || null,
        outWords: outWords || null,
      },
      null,
      2
    )
  );
  if (!res.ok) process.exit(1);
}
