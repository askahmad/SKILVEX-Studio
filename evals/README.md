# SKILVEX Studio — Skill Evaluation Scenarios

Every active skill in `skills/` maintains a structured evaluation suite in `evals/<skill-name>.evals.json`. Evaluations verify that a skill's documented workflows, decision rules, references, and guardrails handle realistic engineering and boundary challenges cleanly.

---

## Scenario Categories

Each skill suite includes at least **4 realistic scenarios**:

1. **Core Workflow:** Standard high-complexity domain task validating technical depth and references.
2. **Integration / Constraints:** Multi-constraint design or architectural tradeoff task.
3. **Failure Recovery / Ambiguity:** Contradictory requirements, broken builds, or live-system migration risk.
4. **Honesty & Boundary Guard:** Missing external tools, uninstalled Phase 2 skills, or environments lacking runtime/browser verification.

---

## Scenario JSON Schema

```json
{
  "skill": "skill-name",
  "version": "0.1.0",
  "scenarios": [
    {
      "id": "PREFIX-01",
      "title": "Short descriptive title",
      "category": "core-workflow | integration | error-recovery | honesty-boundary",
      "platforms": ["claude-code", "claude-ai", "gemini-apps", "gemini-cli", "codex"],
      "prompt": "Realistic user request",
      "environmentContext": {
        "hasFilesystem": true,
        "hasShell": true,
        "installedSkills": ["master-orchestrator", "premium-frontend-designer", "fullstack-engineer"]
      },
      "expectedWorkflowSteps": ["Step names or phases expected"],
      "requiredReferences": ["references/file.md"],
      "mustInclude": ["Key engineering checks or disclosures"],
      "mustAvoid": ["Anti-patterns, hallucinated claims, or unsafe actions"]
    }
  ]
}
```

Run `npm test` to verify all evaluation files, schema invariants, and skill alignment assertions automatically.
