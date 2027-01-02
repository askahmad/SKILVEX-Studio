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
  {
    id: "blocking-create-index",
    severity: "warning",
    regex: /\bCREATE\s+(?:UNIQUE\s+)?INDEX\s+(?!CONCURRENTLY\b)/i,
    message: "Prefer CREATE INDEX CONCURRENTLY on live Postgres tables to avoid blocking writes.",
  },
  {
    id: "legacy-serial-pk",
    severity: "warning",
    regex: /\b(?:SMALL|BIG)?SERIAL\b/i,
    message: "Prefer SQL-standard GENERATED ALWAYS AS IDENTITY over legacy SERIAL/BIGSERIAL in Postgres and Drizzle.",
  },
  {
    id: "not-null-without-default",
    severity: "error",
    regex: /\bALTER\s+TABLE\b[^\n;]*\bADD\s+(?:COLUMN\s+)?[a-z0-9_"]+\s+[^\n;]*\bNOT\s+NULL\b(?![^\n;]*\bDEFAULT\b)/i,
    message: "ADD COLUMN ... NOT NULL without DEFAULT fails on non-empty tables; add nullable, backfill in batches, then validate NOT NULL constraint.",
  },
];

export function lintMigrationSql(sqlText) {
  const findings = [];
  const raw = String(sqlText);
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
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
  // Supabase / multi-tenant RLS hygiene check
  if (
    /\bCREATE\s+TABLE\b/i.test(raw) &&
    /\b(?:org_id|tenant_id|user_id|workspace_id)\b/i.test(raw) &&
    !/\bENABLE\s+ROW\s+LEVEL\s+SECURITY\b/i.test(raw)
  ) {
    findings.push({
      line: 1,
      rule: "missing-rls-on-tenant-table",
      severity: "warning",
      message: "Multi-tenant table created without ENABLE ROW LEVEL SECURITY; enforce RLS policies or explicit server-side tenant scoping.",
    });
  }
  // Postgres foreign-key index check (Postgres does not auto-index FK columns)
  const fkCols = new Set();
  for (const match of raw.matchAll(/(?:^|[(,])\s*(?!FOREIGN\s+KEY\b|CONSTRAINT\b)([a-z_][a-z0-9_]*)\s+[^,();]+?\bREFERENCES\b/gim)) {
    fkCols.add(match[1]);
  }
  for (const match of raw.matchAll(/\bFOREIGN\s+KEY\s*\(\s*([a-z_][a-z0-9_]*)\s*\)\s*REFERENCES\b/gim)) {
    fkCols.add(match[1]);
  }
  for (const col of fkCols) {
    const hasIndexForCol = new RegExp(`\\bCREATE\\s+(?:UNIQUE\\s+)?INDEX\\b[^;]*\\(\\s*[^)]*\\b${col}\\b`, "i").test(raw);
    if (!hasIndexForCol) {
      findings.push({
        line: 1,
        rule: "missing-fk-index",
        severity: "warning",
        message: `Foreign-key column '${col}' has no explicit CREATE INDEX; Postgres does not auto-index foreign keys, causing slow joins and deletes.`,
      });
    }
  }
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
