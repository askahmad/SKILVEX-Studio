# Changelog

All notable changes to **SKILVEX Studio** are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-12-02

### Added
- **Repository Governance & Community Foundation:** `README.md`, `LICENSE` (Apache-2.0), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, GitHub issue forms, PR template, and CI validation workflow.
- **Architecture & Planning Docs:** `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/RELEASING.md`, and `docs/SKILL_AUTHORING_GUIDE.md`.
- **Cross-Platform Documentation:** Master compatibility matrix (`docs/PLATFORMS.md`) and dedicated installation guides for Claude Code, Claude.ai, Gemini Apps, Gemini CLI, and OpenAI Codex.
- **Phase 1 Core Specialist Skills (`skills/`):**
  - `master-orchestrator`: Requirement intake, installed-skill verification, DAG decomposition, contract freeze synchronization, quality gating, and truthful delivery reporting.
  - `premium-frontend-designer`: Design token systems, WCAG 2.2 accessibility, state completeness, responsive architecture, Core Web Vitals performance budgets, and anti-cliché UI reviews.
  - `fullstack-engineer`: Layered service boundaries, RFC 9457 API contracts, safe expand/contract database migrations, OWASP Top 10 defenses, testing pyramids, and incident recovery.
- **Validation, Packaging & Evaluation Suite:** Zero-dependency Node.js validator (`scripts/validate-repo.mjs`), static security scanner (`scripts/lib/security-rules.mjs`), deterministic ZIP archive bundler (`scripts/package-skills.mjs`), scenario evaluations (`evals/`), and automated test suite (`tests/`).
