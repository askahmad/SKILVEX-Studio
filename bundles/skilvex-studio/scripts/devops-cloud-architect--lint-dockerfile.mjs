import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function lintDockerfile(content) {
  const lines = content.split(/\r?\n/);
  const findings = [];

  const fromLines = lines.filter((l) => /^\s*FROM\s+/i.test(l));
  if (fromLines.length === 0) {
    findings.push({ severity: "error", rule: "missing-from", message: "Dockerfile must contain at least one FROM instruction." });
  }

  for (const line of fromLines) {
    if (/:latest\b/i.test(line) || (!/:/.test(line.split(/\s+/)[1] || "") && !/@sha256:/i.test(line))) {
      findings.push({
        severity: "error",
        rule: "unpinned-base-image",
        message: `Base image "${line.trim()}" uses :latest or unpinned tag; pin a version or @sha256 digest.`,
      });
    }
  }

  const hasNonRootUser = lines.some((l) => /^\s*USER\s+(?!root\b|0\b)\S+/i.test(l));
  if (!hasNonRootUser) {
    findings.push({
      severity: "error",
      rule: "missing-non-root-user",
      message: "No non-root USER instruction found; container will run as root.",
    });
  }

  if (lines.some((l) => /^\s*(ENV|ARG)\s+.*(SECRET|PASSWORD|API_KEY|TOKEN|PRIVATE_KEY)\s*=\s*\S+/i.test(l))) {
    findings.push({
      severity: "error",
      rule: "hardcoded-secret-in-layer",
      message: "Potential secret hardcoded in ENV/ARG instruction; inject secrets at runtime instead.",
    });
  }

  if (lines.some((l) => /^\s*ADD\s+https?:\/\//i.test(l))) {
    findings.push({
      severity: "error",
      rule: "unverified-remote-add",
      message: "Avoid remote ADD URLs in Dockerfiles; fetch with checksum verification or COPY from a verified build stage.",
    });
  }

  if (lines.some((l) => /\b(curl|wget)\b[^|]*\|\s*(sh|bash)\b/i.test(l))) {
    findings.push({
      severity: "error",
      rule: "unverified-pipe-to-shell",
      message: "Avoid curl/wget pipe-to-shell in Dockerfile RUN steps without checksum verification.",
    });
  }

  if (fromLines.length === 1 && lines.some((l) => /\b(npm\s+run\s+build|tsc|cargo\s+build|go\s+build)\b/i.test(l))) {
    findings.push({
      severity: "warning",
      rule: "single-stage-build-detected",
      message: "Build toolchain runs in a single-stage image; split into multi-stage builder + lean runner image.",
    });
  }

  if (!lines.some((l) => /^\s*HEALTHCHECK\s+/i.test(l))) {
    findings.push({
      severity: "warning",
      rule: "missing-healthcheck",
      message: "Consider adding a HEALTHCHECK instruction for container readiness/liveness.",
    });
  }

  return {
    safe: !findings.some((f) => f.severity === "error"),
    stageCount: fromLines.length,
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target || target === "--help") {
    console.log("Usage: node lint-dockerfile.mjs path/to/Dockerfile");
    process.exit(0);
  }
  const content = fs.readFileSync(path.resolve(target), "utf8");
  const res = lintDockerfile(content);
  console.log(JSON.stringify(res, null, 2));
  if (!res.safe) process.exit(1);
}
