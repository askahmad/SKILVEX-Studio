import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SENSITIVE_PATH_REGEX = /(auth|rbac|permission|migration|schema|payment|billing|crypto|secret|token|rls|policy)/i;
const DEBUG_LEAK_REGEX = /^\+.*\b(console\.log|debugger|print\(|TODO:|FIXME:)\b/m;
const SUPPRESSED_GUARD_REGEX = /^\+.*(\b(?:test|it|describe)\.skip\s*\(|@ts-ignore\b|@ts-nocheck\b|eslint-disable(?!-next-line))/m;
const SILENT_CATCH_REGEX = /^\+.*\bcatch\s*(?:\([^)]*\))?\s*\{\s*\}/m;
const UNSAFE_HTML_REGEX = /^\+.*\b(dangerouslySetInnerHTML|innerHTML\s*=|v-html)\b/m;

export function analyzeDiffRisk({ changedFiles = [], diffText = "" } = {}) {
  const files = changedFiles.map((f) => f.replace(/\\/g, "/"));
  const findings = [];

  const hasTests = files.some((f) => /(test|spec)\b/i.test(f));
  const hasCode = files.some((f) => /\.(js|mjs|ts|tsx|jsx|py|go|rs|java|cs)$/i.test(f) && !/(test|spec)\b/i.test(f));

  if (hasCode && !hasTests) {
    findings.push({
      severity: "warning",
      rule: "missing-test-changes",
      message: "Source code files changed without corresponding test file updates.",
    });
  }

  const sensitiveFiles = files.filter((f) => SENSITIVE_PATH_REGEX.test(f));
  if (sensitiveFiles.length > 0) {
    findings.push({
      severity: "info",
      rule: "sensitive-surface-touched",
      message: `Sensitive files modified (${sensitiveFiles.join(", ")}); require Stage 2 security & migration review.`,
    });
  }

  const addedLines = diffText
    .split(/\r?\n/)
    .filter((line) => line.startsWith("+") && !line.startsWith("+++"));

  if (addedLines.length > 400) {
    findings.push({
      severity: "warning",
      rule: "large-diff-size",
      message: `Diff adds ${addedLines.length} lines (> 400); consider splitting into smaller PRs.`,
    });
  }

  if (DEBUG_LEAK_REGEX.test(diffText)) {
    findings.push({
      severity: "error",
      rule: "debug-artifact-in-diff",
      message: "Added lines contain debug statements (console.log/debugger/TODO/FIXME).",
    });
  }

  if (SUPPRESSED_GUARD_REGEX.test(diffText)) {
    findings.push({
      severity: "error",
      rule: "suppressed-test-or-typecheck",
      message: "Added lines skip tests or disable type/lint guards (.skip / @ts-ignore / eslint-disable).",
    });
  }

  if (SILENT_CATCH_REGEX.test(diffText)) {
    findings.push({
      severity: "warning",
      rule: "silent-empty-catch",
      message: "Added lines contain an empty catch {} block that swallows errors silently.",
    });
  }

  if (UNSAFE_HTML_REGEX.test(diffText)) {
    findings.push({
      severity: "warning",
      rule: "unsafe-html-sink",
      message: "Added lines write raw HTML (dangerouslySetInnerHTML / innerHTML); verify strict sanitization to prevent XSS.",
    });
  }

  const riskLevel = findings.some((f) => f.severity === "error") || (sensitiveFiles.length > 0 && !hasTests)
    ? "high"
    : findings.some((f) => f.severity === "warning")
      ? "medium"
      : "low";

  return {
    ok: !findings.some((f) => f.severity === "error"),
    riskLevel,
    changedFileCount: files.length,
    addedLineCount: addedLines.length,
    hasTests,
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.length === 0) {
    console.log("Usage: node review-diff-risk.mjs --files a.ts,b.test.ts [--diff path/to/diff.patch]");
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const filesArg = getArg("--files") || "";
  const diffFile = getArg("--diff");
  const res = analyzeDiffRisk({
    changedFiles: filesArg ? filesArg.split(",").map((s) => s.trim()).filter(Boolean) : [],
    diffText: diffFile ? fs.readFileSync(path.resolve(diffFile), "utf8") : "",
  });
  console.log(JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}
