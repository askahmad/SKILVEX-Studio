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

  if (config.headers) {
    if (!config.headers.csp || /unsafe-eval/i.test(String(config.headers.csp))) {
      findings.push({
        severity: "warning",
        rule: "weak-or-missing-csp",
        message: "Content-Security-Policy is missing or allows 'unsafe-eval'; enforce a strict nonce/hash CSP.",
      });
    }
    if (!config.headers.hsts) {
      findings.push({
        severity: "warning",
        rule: "missing-hsts",
        message: "Strict-Transport-Security (HSTS) header is missing for production HTTPS defense.",
      });
    }
  }

  if (config.database && config.database.rlsEnabled === false) {
    findings.push({
      severity: "error",
      rule: "database-rls-disabled",
      message: "Row Level Security (RLS) is disabled on multi-tenant database config.",
    });
  }

  if (config.clientEnv && Object.keys(config.clientEnv).some((k) => /(SERVICE_ROLE|SECRET|PRIVATE_KEY)/i.test(k))) {
    findings.push({
      severity: "error",
      rule: "secret-exposed-in-client-env",
      message: "Sensitive server key (SERVICE_ROLE / SECRET / PRIVATE_KEY) detected in public client environment config.",
    });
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
