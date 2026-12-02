#!/usr/bin/env node
/**
 * Offline unit-economics, funnel bottleneck, and UTM validator for
 * digital-marketing-strategist (zero dependencies, zero network calls).
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

export function analyzeUnitEconomics({ arpu, grossMargin, monthlyChurn, cac }) {
  if (!(arpu > 0)) throw new Error("arpu must be > 0");
  if (!(grossMargin > 0 && grossMargin <= 1)) throw new Error("grossMargin must be in (0, 1]");
  if (!(monthlyChurn > 0 && monthlyChurn <= 1)) throw new Error("monthlyChurn must be in (0, 1]");
  if (!(cac >= 0)) throw new Error("cac must be >= 0");

  const monthlyContribution = arpu * grossMargin;
  const ltv = monthlyContribution / monthlyChurn;
  const ltvCacRatio = cac === 0 ? Infinity : ltv / cac;
  const paybackMonths = cac === 0 ? 0 : cac / monthlyContribution;

  let health = "healthy";
  if (ltvCacRatio < 1) health = "unsustainable";
  else if (ltvCacRatio < 3 || paybackMonths > 12) health = "caution";

  return {
    monthlyContribution: +monthlyContribution.toFixed(2),
    ltv: +ltv.toFixed(2),
    ltvCacRatio: cac === 0 ? null : +ltvCacRatio.toFixed(2),
    paybackMonths: +paybackMonths.toFixed(2),
    recommendedMaxCac3x: +(ltv / 3).toFixed(2),
    health,
  };
}

export function validateUtmParams(params) {
  const errors = [];
  const required = ["utm_source", "utm_medium", "utm_campaign"];
  const slugPattern = /^[a-z0-9]+(_[a-z0-9]+)*$/;

  for (const key of required) {
    if (!params[key] || typeof params[key] !== "string") {
      errors.push(`Missing required parameter "${key}".`);
    }
  }

  for (const [k, v] of Object.entries(params)) {
    if (!k.startsWith("utm_")) continue;
    if (typeof v !== "string" || !slugPattern.test(v)) {
      errors.push(`Parameter "${k}=${v}" must be lowercase snake_case without spaces or uppercase.`);
    }
    if (/@/.test(String(v))) {
      errors.push(`Parameter "${k}" appears to contain an email/PII value.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2);
      const v = argv[i + 1];
      out[k] = v;
      i += 1;
    }
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help !== undefined || Object.keys(args).length === 0) {
    console.log(
      "Usage: node funnel-metrics.mjs --arpu 49 --margin 0.8 --churn 0.06 --cac 150 [--utm-source youtube --utm-medium organic_video --utm-campaign launch_q4]"
    );
    process.exit(0);
  }

  const output = {};
  if (args.arpu && args.margin && args.churn && args.cac !== undefined) {
    output.unitEconomics = analyzeUnitEconomics({
      arpu: Number(args.arpu),
      grossMargin: Number(args.margin),
      monthlyChurn: Number(args.churn),
      cac: Number(args.cac),
    });
  }

  if (args["utm-source"] || args["utm-medium"] || args["utm-campaign"]) {
    output.utm = validateUtmParams({
      utm_source: args["utm-source"],
      utm_medium: args["utm-medium"],
      utm_campaign: args["utm-campaign"],
      ...(args["utm-content"] ? { utm_content: args["utm-content"] } : {}),
    });
  }

  console.log(JSON.stringify(output, null, 2));
}
