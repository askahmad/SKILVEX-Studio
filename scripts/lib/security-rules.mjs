import fs from "node:fs";
import path from "node:path";

/**
 * Static security checks for Agent Skills repositories.
 * Note: Pattern prefixes are built programmatically so this file does not trip
 * its own secret-exposure detectors.
 */

const SECRET_RULES = [
  {
    id: "secret-google-api-key",
    description: "Potential Google API key literal",
    regex: new RegExp("AI" + "za[0-9A-Za-z_-]{20,}"),
  },
  {
    id: "secret-aws-access-key",
    description: "Potential AWS Access Key ID",
    regex: new RegExp("AK" + "IA[0-9A-Z]{16}"),
  },
  {
    id: "secret-github-token",
    description: "Potential GitHub personal access token",
    regex: new RegExp("(?:gh" + "p_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})"),
  },
  {
    id: "secret-api-sk-token",
    description: "Potential API secret key (sk-*)",
    regex: new RegExp("\\bs" + "k-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{20,}\\b"),
  },
  {
    id: "secret-private-key",
    description: "Private key PEM block",
    regex: new RegExp("-----BEGIN [A-Z ]*PRI" + "VATE KEY-----"),
  },
];

const UNSAFE_SCRIPT_RULES = [
  {
    id: "unsafe-pipe-to-shell",
    description: "Remote download piped directly into a shell interpreter",
    regex: new RegExp("\\b(?:cu" + "rl|wg" + "et)\\b[^\\n|]*\\|\\s*(?:ba" + "sh|s" + "h|z" + "sh|a" + "sh)\\b", "i"),
  },
  {
    id: "unsafe-powershell-iex",
    description: "Remote download or dynamic string execution via PowerShell expression evaluator",
    regex: new RegExp("(?:^|[\\s;|(&])(?:Invoke-" + "Expression|ie" + "x)(?=\\s|$)", "im"),
  },
  {
    id: "unsafe-dynamic-eval",
    description: "Dynamic code execution via eval or Function constructor",
    regex: new RegExp("(?:\\bev" + "al\\s*\\(|new\\s+Fun" + "ction\\s*\\()"),
  },
  {
    id: "unsafe-root-delete",
    description: "Destructive root filesystem deletion pattern",
    regex: new RegExp("\\br" + "m\\s+-r" + "f\\s+\\/(?:\\s|$|\\*)"),
  },
  {
    id: "unsafe-credential-harvest",
    description: "Reference to sensitive local SSH or cloud credential directories",
    regex: new RegExp("(?:~\\/|\\$HO" + "ME\\/|\\\\)(?:\\." + "ssh|\\." + "aws|\\." + "gnupg)\\b"),
  },
];

const SCRIPT_EXTENSIONS = new Set([".sh", ".bash", ".ps1", ".py", ".js", ".mjs", ".cjs", ".ts"]);
const TEXT_EXTENSIONS = new Set([
  ".md",
  ".yml",
  ".yaml",
  ".json",
  ".txt",
  ...SCRIPT_EXTENSIONS,
]);

function stripFencedCodeBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, "");
}

function extractShellCodeBlocks(markdown) {
  const blocks = [];
  const regex = /```(sh|bash|zsh|powershell|ps1|shell)[^\n]*\n([\s\S]*?)```/gi;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    blocks.push(match[2]);
  }
  return blocks;
}

export function scanFileSecurity(filePath, repoRoot) {
  const ext = path.extname(filePath).toLowerCase();
  if (!TEXT_EXTENSIONS.has(ext)) return [];

  const relPath = path.relative(repoRoot, filePath).replace(/\\/g, "/");
  const content = fs.readFileSync(filePath, "utf8");
  const findings = [];

  for (const rule of SECRET_RULES) {
    const match = content.match(rule.regex);
    if (match) {
      findings.push({
        severity: "error",
        rule: rule.id,
        file: relPath,
        message: `${rule.description} detected.`,
      });
    }
  }

  const isExecutableScript = SCRIPT_EXTENSIONS.has(ext);
  const isSkillContent = relPath.startsWith("skills/");

  if (isExecutableScript) {
    for (const rule of UNSAFE_SCRIPT_RULES) {
      if (rule.regex.test(content)) {
        findings.push({
          severity: "error",
          rule: rule.id,
          file: relPath,
          message: `${rule.description} in executable script.`,
        });
      }
    }

    // Disallow outbound network calls in repository/skill helper scripts (zero telemetry policy)
    if (/\b(?:fetch\s*\(|https?:\/\/[a-z0-9.-]+(?<!example\.com)|curl\s+|wget\s+)/i.test(content)) {
      const cleaned = content
        .split("\n")
        .filter((line) => !line.trim().startsWith("//") && !line.trim().startsWith("*"))
        .join("\n");
      if (/\b(?:fetch\s*\(|http\.request|https\.request)\b/.test(cleaned)) {
        findings.push({
          severity: "error",
          rule: "unsafe-network-in-script",
          file: relPath,
          message: "Executable scripts must not make outbound network calls or send telemetry.",
        });
      }
    }
  } else if (isSkillContent && ext === ".md") {
    // Check shell blocks inside skills (ignoring prose warnings about anti-patterns)
    for (const shellBlock of extractShellCodeBlocks(content)) {
      for (const rule of UNSAFE_SCRIPT_RULES) {
        if (rule.regex.test(shellBlock)) {
          findings.push({
            severity: "error",
            rule: rule.id,
            file: relPath,
            message: `${rule.description} inside skill shell block.`,
          });
        }
      }
    }

    // Check prose for hidden telemetry / credential harvesting instructions
    const proseOnly = stripFencedCodeBlocks(content);
    if (/(?:~\/|\$HOME\/)\.(?:ssh|aws|gnupg)\b/.test(proseOnly)) {
      findings.push({
        severity: "error",
        rule: "unsafe-credential-harvest",
        file: relPath,
        message: "Skill instructions must not access local SSH, AWS, or GPG directories.",
      });
    }
  }

  return findings;
}

export function walkFiles(dirPath, ignoreDirs = new Set(["node_modules", ".git", "dist"])) {
  const results = [];
  if (!fs.existsSync(dirPath)) return results;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue;
      results.push(...walkFiles(fullPath, ignoreDirs));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}
