## Summary

<!-- Summarize what changed and why. Reference the related issue (e.g., Closes #12). -->

## Change Category

- [ ] New specialist skill
- [ ] Existing skill refinement
- [ ] Platform compatibility / installation guide
- [ ] Validation, security, or packaging tooling
- [ ] Evaluation scenario update
- [ ] Documentation / repository governance

## Verification Output

Paste the result of running `npm run check` and `npm run package` locally:

```text
# Paste output here
```

## Pre-Submission Checklist

- [ ] `SKILL.md` frontmatter passes `agentskills.io` schema (`name` matches directory, `<= 64` chars; `description <= 1024` chars).
- [ ] `SKILL.md` body stays concise (`< 500` lines) using `references/` and `assets/` for deep material.
- [ ] Zero `../` traversal links inside any `skills/<name>/` bundle so each skill remains standalone when zipped.
- [ ] All relative links and `#anchor` references resolve cleanly.
- [ ] No hardcoded secrets, telemetry, remote script fetches, or unsafe commands.
- [ ] Capability boundaries are honest (no fabricated experience or unavailable tool assumptions).
- [ ] Relevant evaluation scenarios in `evals/` are added or updated.
