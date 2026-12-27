#!/usr/bin/env node
/**
 * Offline prompt hygiene, prefix-cache stability, and JSON Schema abstention
 * auditor for advanced-prompt-engineer (zero dependencies, zero network calls).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function auditPromptTemplate(promptText, jsonSchema = null) {
  const warnings = [];
  const errors = [];
  const lines = String(promptText).replace(/\r\n/g, "\n").split("\n");
  const head = lines.slice(0, 5).join("\n");

  if (/\{\{\s*(?:current_date|timestamp|now|request_id|user_input|document)\s*\}\}|\$\{(?:date|now|input)\}/i.test(head)) {
    warnings.push("Volatile variable or timestamp appears near top of prompt; move dynamic context after static prefix to preserve prompt caching.");
  }

  const mentionsUntrusted = /(?:untrusted|user_input|document|email|ticket|rag|retrieved)/i.test(promptText);
  const hasDelimiters = /<[a-z_]+>[\s\S]*<\/[a-z_]+>|```/.test(promptText);
  if (mentionsUntrusted && !hasDelimiters) {
    warnings.push("Prompt references external/user data without explicit XML or fenced delimiter tags.");
  }

  if (/\b(?:world-class\s+genius|10x\s+rockstar|try\s+very\s+hard|never\s+make\s+any\s+mistakes)\b/i.test(promptText)) {
    warnings.push("Prompt contains vague flattery/filler ('world-class genius' / 'try very hard'); replace with concrete behavioral rules and verification criteria.");
  }

  if (jsonSchema && typeof jsonSchema === "object") {
    if (jsonSchema.type === "object" && jsonSchema.additionalProperties !== false) {
      errors.push("Root JSON Schema object should set additionalProperties: false to block unvalidated stray keys.");
    }
    const serialized = JSON.stringify(jsonSchema);
    if (!/null|insufficient_evidence|unknown/i.test(serialized)) {
      warnings.push("Schema has no explicit null or abstention enum path; models may fabricate missing fields.");
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    lineCount: lines.length,
    approxTokens: Math.round(promptText.length / 4),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file || file === "--help") {
    console.log("Usage: node audit-prompt.mjs path/to/prompt.txt [path/to/schema.json]");
    process.exit(0);
  }
  const promptText = fs.readFileSync(path.resolve(file), "utf8");
  const schema = process.argv[3] ? JSON.parse(fs.readFileSync(path.resolve(process.argv[3]), "utf8")) : null;
  const res = auditPromptTemplate(promptText, schema);
  console.log(JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}
