#!/usr/bin/env node
/**
 * Offline workflow step, retry amplification, and token-budget estimator for
 * ai-automation-engineer (zero dependencies, zero network calls).
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

export function estimatePipelineBudget({
  steps = 3,
  maxStepsCap = 8,
  maxRetriesPerStep = 2,
  avgInputTokens = 1500,
  avgOutputTokens = 300,
  inputUsdPerMillion = 1.0,
  outputUsdPerMillion = 4.0,
}) {
  if (!(steps > 0) || !(maxStepsCap >= steps)) {
    throw new Error("steps must be > 0 and maxStepsCap >= steps");
  }
  const expectedInputTokens = steps * avgInputTokens;
  const expectedOutputTokens = steps * avgOutputTokens;
  const worstCaseAttempts = maxStepsCap * (1 + maxRetriesPerStep);
  const worstCaseInputTokens = worstCaseAttempts * avgInputTokens;
  const worstCaseOutputTokens = worstCaseAttempts * avgOutputTokens;

  const costFor = (inp, out) =>
    +(((inp / 1e6) * inputUsdPerMillion) + ((out / 1e6) * outputUsdPerMillion)).toFixed(6);

  return {
    expectedTokens: { input: expectedInputTokens, output: expectedOutputTokens },
    worstCaseTokens: { input: worstCaseInputTokens, output: worstCaseOutputTokens },
    expectedCostUsd: costFor(expectedInputTokens, expectedOutputTokens),
    worstCaseCostUsd: costFor(worstCaseInputTokens, worstCaseOutputTokens),
    loopBounded: maxStepsCap <= 12,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes("--help")) {
    console.log("Usage: node estimate-pipeline-budget.mjs --steps 3 --max-steps 8 --retries 2 --in 1500 --out 300");
    process.exit(0);
  }
  const getArg = (flag, fallback) => {
    const i = args.indexOf(flag);
    return i !== -1 ? Number(args[i + 1]) : fallback;
  };
  const result = estimatePipelineBudget({
    steps: getArg("--steps", 3),
    maxStepsCap: getArg("--max-steps", 8),
    maxRetriesPerStep: getArg("--retries", 2),
    avgInputTokens: getArg("--in", 1500),
    avgOutputTokens: getArg("--out", 300),
  });
  console.log(JSON.stringify(result, null, 2));
}
