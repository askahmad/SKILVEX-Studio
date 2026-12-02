#!/usr/bin/env node
/**
 * Offline spoken script runtime & cadence estimator for
 * professional-video-director (zero dependencies, zero network calls).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function estimateScriptTiming(scriptText, { wpm = 145, pauseSeconds = 0, targetSeconds = null } = {}) {
  if (!(wpm > 0)) throw new Error("wpm must be > 0");
  const words = String(scriptText)
    .replace(/\[[^\]]*\]/g, " ") // ignore bracketed visual cues like [B-ROLL]
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const spokenSeconds = (words.length / wpm) * 60;
  const totalSeconds = +(spokenSeconds + pauseSeconds).toFixed(1);
  const deltaSeconds = targetSeconds !== null ? +(totalSeconds - targetSeconds).toFixed(1) : null;

  return {
    wordCount: words.length,
    wpm,
    spokenSeconds: +spokenSeconds.toFixed(1),
    pauseSeconds,
    totalSeconds,
    targetSeconds,
    fitsTarget: targetSeconds !== null ? totalSeconds <= targetSeconds : null,
    deltaSeconds,
    maxWordsForTarget: targetSeconds !== null ? Math.floor(((Math.max(0, targetSeconds - pauseSeconds)) / 60) * wpm) : null,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log("Usage: node calc-script-timing.mjs --file script.txt [--wpm 145] [--pauses 3] [--target 45]");
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const file = getArg("--file");
  const text = file ? fs.readFileSync(path.resolve(file), "utf8") : getArg("--text") || "";
  const result = estimateScriptTiming(text, {
    wpm: Number(getArg("--wpm") || 145),
    pauseSeconds: Number(getArg("--pauses") || 0),
    targetSeconds: getArg("--target") !== undefined ? Number(getArg("--target")) : null,
  });
  console.log(JSON.stringify(result, null, 2));
}
