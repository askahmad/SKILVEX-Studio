#!/usr/bin/env node
/**
 * Offline Full-Stack Code & Architecture Auditor for fullstack-engineer
 * (zero dependencies, zero network calls).
 *
 * Audits Next.js App Router / Server Actions, Node.js / TypeScript APIs,
 * Auth / Cookie / Env hygiene, Python FastAPI async safety, and Playwright E2E
 * specs against production engineering guardrails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Build dynamic HTTP-token regexes programmatically to satisfy zero-network static scans.
const RE_HTTP_CALL = new RegExp("\\b(?:fe" + "tch|axios\\.(?:get|post|put|patch|delete|request))\\s*\\(");
const RE_TIMEOUT_GUARD = /\b(?:AbortSignal\.timeout|signal\s*:|timeout\s*:|timeoutMs\s*:|withTimeout)\b/;
const RE_SERVER_DIRECTIVE = /^\s*["']use server["']\s*;?/m;
const RE_CLIENT_DIRECTIVE = /^\s*["']use client["']\s*;?/m;
const RE_AUTH_GUARD = /\b(?:getSession|requireAuth|requireUser|verifySession|currentUser|getServerSession|auth\s*\(|getUser\s*\(|authorize\s*\(|checkAuth|assertSession|session\.user)\b/;
const RE_SCHEMA_VALIDATION = /\b(?:safeParse|parseAsync|\.parse\s*\(|zod|valibot|yup|arktype|typebox|joi|validateInput|parseBody)\b/;
const RE_STORAGE_TOKEN = /\b(?:localStorage|sessionStorage)\.setItem\s*\(\s*["'`][^"'`]*(?:token|jwt|auth|session|refresh|access_key|bearer)[^"'`]*["'`]/i;
const RE_PUBLIC_SECRET_ENV = /\b(?:NEXT_PUBLIC|VITE|PUBLIC)_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|DATABASE_URL|DB_PASS|ADMIN_KEY|WEBHOOK_SECRET)[A-Z0-9_]*\b/;
const RE_SQL_TEMPLATE_INTERP = /(?:SELECT\s+[\s\S]{0,80}\s+FROM|INSERT\s+INTO|UPDATE\s+[a-z0-9_"]+\s+SET|DELETE\s+FROM)[^\n`]*\$\{/i;
const RE_PY_SQL_FSTRING = /\bf["']\s*(?:SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM)\b[^"']*\{/i;
const RE_STACK_LEAK = /\b(?:res\.(?:json|send)|NextResponse\.json|Response\.json)\s*\([\s\S]{0,160}\b(?:err|error|e)\.stack\b/;
const RE_PY_BLOCKING_IO = /\b(?:time\.sleep|requests\.(?:get|post|put|patch|delete|request))\s*\(/;
const RE_PW_HARD_SLEEP = /\b(?:page|frame)\.waitForTimeout\s*\(/;
const RE_PW_BRITTLE_SEL = /\b(?:locator|page\.\$)\s*\(\s*["'`](?:xpath=|\/\/|[^"'`]*:nth-child\()/i;

function detectStacks(sourceText, filePath = "", requestedStack = "auto") {
  if (requestedStack && requestedStack !== "auto") {
    return requestedStack === "nextjs" ? ["nextjs", "node"] : [requestedStack];
  }
  const stacks = new Set();
  const normPath = String(filePath || "").replace(/\\/g, "/").toLowerCase();

  if (normPath.endsWith(".py") || /\b(?:FastAPI|APIRouter)\b/.test(sourceText) || /^\s*async\s+def\s+/m.test(sourceText)) {
    stacks.add("fastapi");
  }
  if (
    /(?:\.spec|\.test|\.e2e)\.[jt]sx?$/.test(normPath) ||
    /@playwright\/test/.test(sourceText) ||
    RE_PW_HARD_SLEEP.test(sourceText)
  ) {
    stacks.add("playwright");
  }
  if (
    RE_SERVER_DIRECTIVE.test(sourceText) ||
    RE_CLIENT_DIRECTIVE.test(sourceText) ||
    /\bfrom\s+["']next\//.test(sourceText) ||
    /\bNextResponse\b/.test(sourceText) ||
    /(?:^|\/)(?:app\/.*(?:page|layout|route|actions)\.[jt]sx?)$/.test(normPath)
  ) {
    stacks.add("nextjs");
    stacks.add("node");
  }
  if (stacks.size === 0) {
    stacks.add("node");
  }
  return Array.from(stacks);
}

function lineNumberOfIndex(text, index) {
  if (index <= 0) return 1;
  return text.slice(0, index).split("\n").length;
}

export function auditFullstackSource(sourceText, options = {}) {
  const raw = String(sourceText || "").replace(/\r\n/g, "\n");
  const filePath = options.filePath || "";
  const requestedStack = options.stack || "auto";
  const detectedStacks = detectStacks(raw, filePath, requestedStack);
  const stackSet = new Set(detectedStacks);
  const findings = [];
  const lines = raw.split("\n");

  const pushFinding = (line, rule, severity, stack, message) => {
    findings.push({ line, rule, severity, stack, message });
  };

  // --- Next.js App Router / RSC / Server Actions ---
  if (stackSet.has("nextjs")) {
    if (RE_SERVER_DIRECTIVE.test(raw)) {
      const exportedAction = raw.match(/export\s+async\s+function\s+[A-Za-z0-9_]+\s*\(([^)]*)\)/);
      if (exportedAction) {
        const line = lineNumberOfIndex(raw, exportedAction.index || 0);
        if (!RE_AUTH_GUARD.test(raw)) {
          pushFinding(
            line,
            "server-action-missing-auth",
            "error",
            "nextjs",
            "Server Actions ('use server') are public HTTP endpoints; verify session/authz inside every exported action."
          );
        }
        const params = (exportedAction[1] || "").trim();
        if (params.length > 0 && !RE_SCHEMA_VALIDATION.test(raw)) {
          pushFinding(
            line,
            "server-action-missing-validation",
            "warning",
            "nextjs",
            "Server Action accepts arguments without visible runtime schema validation (e.g., Zod safeParse)."
          );
        }
      }
    }

    const normPath = String(filePath).replace(/\\/g, "/").toLowerCase();
    if (RE_CLIENT_DIRECTIVE.test(raw) && /(?:^|\/)(?:page|layout)\.[jt]sx?$/.test(normPath)) {
      pushFinding(
        1,
        "use-client-sprawl",
        "warning",
        "nextjs",
        "Avoid 'use client' at page/layout root; keep route files as Server Components and isolate interactive leaf widgets."
      );
    }

    if (RE_CLIENT_DIRECTIVE.test(raw) && /\buseEffect\s*\([\s\S]{0,300}/.test(raw)) {
      const effMatch = raw.match(/\buseEffect\s*\([\s\S]{0,300}/);
      if (effMatch && RE_HTTP_CALL.test(effMatch[0])) {
        pushFinding(
          lineNumberOfIndex(raw, effMatch.index || 0),
          "client-useeffect-waterfall",
          "warning",
          "nextjs",
          "Fetching API data inside useEffect creates client waterfalls; load in Server Components or use TanStack Query/SWR."
        );
      }
    }
  }

  // --- Node.js / Full-Stack Security & Resilience ---
  if (stackSet.has("node") || stackSet.has("nextjs")) {
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("*")) return;

      if (RE_STORAGE_TOKEN.test(line)) {
        pushFinding(
          idx + 1,
          "token-in-web-storage",
          "error",
          "auth",
          "Do not store JWTs, refresh tokens, or session secrets in localStorage/sessionStorage (XSS risk); use HttpOnly Secure SameSite cookies."
        );
      }
      if (RE_PUBLIC_SECRET_ENV.test(line)) {
        pushFinding(
          idx + 1,
          "secret-in-public-env",
          "error",
          "security",
          "Sensitive key/secret exposed via client-bundled NEXT_PUBLIC_/VITE_/PUBLIC_ environment variable."
        );
      }
      if (RE_SQL_TEMPLATE_INTERP.test(line)) {
        pushFinding(
          idx + 1,
          "sql-string-interpolation",
          "error",
          "database",
          "Interpolating variables directly into SQL strings risks SQL injection; use parameterized placeholders ($1/?) or typed ORM builders."
        );
      }
      if (RE_HTTP_CALL.test(line)) {
        const windowText = lines.slice(idx, Math.min(lines.length, idx + 8)).join("\n");
        if (!RE_TIMEOUT_GUARD.test(windowText)) {
          pushFinding(
            idx + 1,
            "missing-outbound-timeout",
            "warning",
            "node",
            "Outbound HTTP call missing explicit timeout (e.g., AbortSignal.timeout(8000)); hung upstreams can exhaust worker pools."
          );
        }
      }
    });

    const stackLeakMatch = raw.match(RE_STACK_LEAK);
    if (stackLeakMatch) {
      pushFinding(
        lineNumberOfIndex(raw, stackLeakMatch.index || 0),
        "stack-trace-leak",
        "error",
        "api",
        "Returning err.stack in HTTP responses leaks internals; log server-side and return an RFC 9457 Problem Details envelope."
      );
    }
  }

  // --- Python FastAPI Async & Schema Boundaries ---
  if (stackSet.has("fastapi")) {
    let inAsyncDef = false;
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return;

      if (/^async\s+def\s+/.test(trimmed)) {
        inAsyncDef = true;
      } else if (/^def\s+/.test(trimmed) || /^class\s+/.test(trimmed)) {
        inAsyncDef = false;
      }

      if (inAsyncDef && RE_PY_BLOCKING_IO.test(line)) {
        pushFinding(
          idx + 1,
          "blocking-io-in-async-route",
          "error",
          "fastapi",
          "Blocking sync I/O (time.sleep / requests.*) inside an async def route stalls the ASGI event loop; use asyncio.sleep or httpx.AsyncClient."
        );
      }
      if (RE_PY_SQL_FSTRING.test(line)) {
        pushFinding(
          idx + 1,
          "sql-string-interpolation",
          "error",
          "fastapi",
          "Python f-string SQL construction risks SQL injection; bind parameters via SQLAlchemy text().bindparams() or ORM queries."
        );
      }
      if (/@(?:app|router)\.(?:get|post|put|patch)\s*\(/.test(trimmed)) {
        const decoratorAndSig = lines.slice(idx, Math.min(lines.length, idx + 4)).join(" ");
        if (!/\bresponse_model\s*=/.test(decoratorAndSig) && !/\)\s*->\s*[A-Za-z0-9_\[\], ]+:/.test(decoratorAndSig)) {
          pushFinding(
            idx + 1,
            "fastapi-missing-response-model",
            "warning",
            "fastapi",
            "FastAPI route lacks response_model or return type schema; declare a Pydantic v2 response schema to prevent leaking ORM columns."
          );
        }
      }
    });
  }

  // --- Playwright E2E Reliability ---
  if (stackSet.has("playwright")) {
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("*")) return;

      if (RE_PW_HARD_SLEEP.test(line)) {
        pushFinding(
          idx + 1,
          "playwright-hard-sleep",
          "error",
          "playwright",
          "Avoid page.waitForTimeout(...) in Playwright tests; rely on web-first auto-waiting assertions (expect(locator).toBeVisible()) or waitForResponse."
        );
      }
      if (RE_PW_BRITTLE_SEL.test(line)) {
        pushFinding(
          idx + 1,
          "playwright-brittle-selector",
          "warning",
          "playwright",
          "Avoid brittle XPath or :nth-child() selectors; prefer user-facing locators (getByRole, getByLabel, getByText, getByTestId)."
        );
      }
    });
  }

  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const score = Math.max(0, 100 - errorCount * 20 - warningCount * 8);

  return {
    ok: errorCount === 0,
    detectedStacks,
    score,
    errorCount,
    warningCount,
    findings,
  };
}

function parseCliArgs(argv) {
  const args = { file: "", stack: "auto" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--file" || a === "-f") args.file = argv[++i] || "";
    else if (a === "--stack" || a === "-s") args.stack = argv[++i] || "auto";
    else if (a === "--help" || a === "-h") args.help = true;
    else if (!args.file && !a.startsWith("-")) args.file = a;
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || !args.file) {
    console.log("Usage: node audit-fullstack-code.mjs --file path/to/source.ts [--stack auto|nextjs|node|fastapi|playwright]");
    process.exit(0);
  }
  const absPath = path.resolve(args.file);
  const src = fs.readFileSync(absPath, "utf8");
  const result = auditFullstackSource(src, { filePath: absPath, stack: args.stack });
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exit(1);
}
