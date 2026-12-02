#!/usr/bin/env node
/**
 * Offline SQL migration hazard & expand-and-contract safety linter for
 * fullstack-engineer (zero dependencies, zero network calls).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MIGRATION_RULES = [
  {
    id: "destructive-drop",
    severity: "error",
    regex: /\b(?:DROP\s+(?:TABLE|COLUMN|SCHEMA|DATABASE)|TRUNCATE\s+TABLE)\b/i,
    message: "Destructive DROP/TRUNCATE breaks zero-downtime expand-and-contract rollouts unless legacy app versions are retired.",
  },
  {
    id: "destructive-rename-column",
    severity: "error",
    regex: /\bRENAME\s+COLUMN\b/i,
    message: "In-place RENAME COLUMN breaks running application queries; use expand -> dual-write -> switch -> contract instead.",
  },
  {
    id: "floating-point-money",
    severity: "error",
    regex: /\b(?:amount|price|cost|balance|total|tax|fee|salary)[a-z0-9_]*\s+(?:FLOAT|DOUBLE(?:\s+PRECISION)?|REAL)\b/i,
    message: "Avoid FLOAT/DOUBLE/REAL for monetary columns; use integer minor units (BIGINT) or fixed NUMERIC/DECIMAL.",
  },
  {
    id: "naive-timestamp",
    severity: "warning",
    regex: /\bTIMESTAMP\b(?!\s+WITH\s+TIME\s+ZONE|\s+TZ)/i,
    message: "Prefer TIMESTAMPTZ (TIMESTAMP WITH TIME ZONE) over timezone-naive TIMESTAMP.",
  },
];

export function lintMigrationSql(sqlText) {
  const findings = [];
  const lines = String(sqlText).replace(/\r\n/g, "\n").split("\n");
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("--")) return;
    for (const rule of MIGRATION_RULES) {
      if (rule.regex.test(line)) {
        findings.push({
          line: idx + 1,
          rule: rule.id,
          severity: rule.severity,
          message: rule.message,
        });
      }
    }
  });
  return {
    safe: !findings.some((f) => f.severity === "error"),
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target || target === "--help") {
    console.log("Usage: node lint-migration.mjs path/to/migration.sql");
    process.exit(0);
  }
  const sql = fs.readFileSync(path.resolve(target), "utf8");
  const result = lintMigrationSql(sql);
  console.log(JSON.stringify(result, null, 2));
  if (!result.safe) process.exit(1);
}
