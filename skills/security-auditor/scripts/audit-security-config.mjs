import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function auditSecurityConfig(config = {}) {
  const findings = [];

  if (config.cors) {
    const origin = config.cors.origin;
    const creds = Boolean(config.cors.credentials);
    if ((origin === "*" || (Array.isArray(origin) && origin.includes("*"))) && creds) {
      findings.push({
        severity: "error",
        rule: "wildcard-cors-with-credentials",
        message: "CORS allows wildcard '*' origin with credentials=true; use an explicit origin allowlist.",
      });
    } else if (origin === "*") {
      findings.push({
        severity: "warning",
        rule: "wildcard-cors-origin",
        message: "CORS origin is '*' — verify this endpoint only serves public non-sensitive data.",
      });
    }
  }

  if (config.cookie) {
    if (config.cookie.httpOnly === false) {
      findings.push({
        severity: "error",
        rule: "cookie-missing-httponly",
        message: "Session cookie has httpOnly=false; enable httpOnly to mitigate XSS token theft.",
      });
    }
    if (config.cookie.secure === false) {
      findings.push({
        severity: "error",
        rule: "cookie-missing-secure",
        message: "Session cookie has secure=false; require HTTPS-only cookies in production.",
      });
    }
    if (!config.cookie.sameSite || String(config.cookie.sameSite).toLowerCase() === "none") {
      findings.push({
        severity: "warning",
        rule: "cookie-weak-samesite",
        message: "Cookie SameSite is unset or 'none'; prefer 'lax' or 'strict' for CSRF defense.",
      });
    }
  }

  if (config.jwt) {
    const algs = Array.isArray(config.jwt.algorithms) ? config.jwt.algorithms : [];
    if (algs.length === 0) {
      findings.push({
        severity: "error",
        rule: "jwt-missing-algorithm-allowlist",
        message: "JWT verification must specify an explicit algorithms allowlist (e.g., ['RS256'] or ['EdDSA']).",
      });
    } else if (algs.some((a) => String(a).toLowerCase() === "none")) {
      findings.push({
        severity: "error",
        rule: "jwt-alg-none-allowed",
        message: "JWT algorithms allowlist includes 'none', allowing signature bypass.",
      });
    }
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target || target === "--help") {
    console.log("Usage: node audit-security-config.mjs path/to/security-config.json");
    process.exit(0);
  }
  const config = JSON.parse(fs.readFileSync(path.resolve(target), "utf8"));
  const res = auditSecurityConfig(config);
  console.log(JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}
