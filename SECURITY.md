# Security Policy

## Threat Model for Agent Skills

Agent Skills (`SKILL.md`, `references/`, `assets/`, `scripts/`) directly shape how an AI agent reasons, reads workspace files, and executes commands. Because skills act as high-trust procedural context, SKILVEX Studio enforces strict supply-chain and instruction-hygiene guarantees:

1. **Zero Telemetry or Undisclosed Network Calls:** No skill or repository helper may phone home, send usage analytics, or fetch remote code at runtime.
2. **No Obfuscation or Dynamic Execution:** Helper scripts must be plain, human-readable source files. Obfuscated payloads, encoded command strings, `curl | bash` / `wget | sh` patterns, `Invoke-Expression`, and dynamic `eval` constructs are strictly prohibited.
3. **No Secret Exposure:** Skills, examples, tests, and fixtures must never contain live credentials, API keys, private keys, or authentic-looking tokens outside explicitly synthetic, non-matching test strings.
4. **Least-Privilege Portability:** Skills must not assume root privileges, disable host sandboxes, read sensitive user directories (`~/.ssh`, `~/.aws`, browser profiles), or instruct agents to bypass security checks or CAPTCHAs.
5. **Honest Capability Boundaries:** Skills must never instruct an agent to fabricate command output, invent tool calls, or pretend unavailable integrations exist.

## Automated Verification

Every pull request and release runs `npm run check`, which executes:

- YAML frontmatter and schema checks
- Reference path and relative link verification (blocking `../` traversal out of skill directories)
- Static security scanning (`scripts/lib/security-rules.mjs`)
- Platform compatibility and bundle-size assertions (`scripts/package-skills.mjs`)

## Supported Versions

Security fixes apply to the latest `main` branch and the current minor release series (`0.1.x`).

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

If you discover:
- Secret material committed to the repository
- Prompt-injection vectors or sandbox-bypass instructions inside a skill
- Unsafe script execution paths in validation or packaging helpers
- Broken path-containment rules in skill distribution bundles

Please report it privately through **GitHub Security Advisories** ("Report a vulnerability" under the repository's **Security** tab). Include:

- Affected file path(s) and commit/tag
- Reproduction steps or proof of concept
- Potential security impact across target runtimes (Claude Code, Claude.ai, Gemini Apps, Gemini CLI, Codex)

Maintainers aim to acknowledge private reports within 72 hours and coordinate remediation and advisory credit prior to public disclosure.
