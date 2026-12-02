/**
 * Zero-dependency YAML frontmatter parser tailored to the Agent Skills
 * (agentskills.io) SKILL.md specification.
 */

function stripQuotes(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseInlineArray(raw) {
  const inner = raw.slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(",").map((item) => stripQuotes(item));
}

function countIndent(line) {
  let count = 0;
  for (const ch of line) {
    if (ch === " ") count += 1;
    else break;
  }
  return count;
}

export function parseSkillDocument(rawContent) {
  const normalized = rawContent.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const parseErrors = [];

  if (lines[0]?.trim() !== "---") {
    return {
      frontmatter: null,
      body: normalized,
      frontmatterLineCount: 0,
      bodyLineCount: lines.length,
      totalLineCount: lines.length,
      parseErrors: ["Missing opening YAML frontmatter delimiter '---' on line 1."],
    };
  }

  let closingIndex = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      closingIndex = i;
      break;
    }
  }

  if (closingIndex === -1) {
    return {
      frontmatter: null,
      body: normalized,
      frontmatterLineCount: 0,
      bodyLineCount: lines.length,
      totalLineCount: lines.length,
      parseErrors: ["Missing closing YAML frontmatter delimiter '---'."],
    };
  }

  const yamlLines = lines.slice(1, closingIndex);
  const bodyLines = lines.slice(closingIndex + 1);
  const frontmatter = {};

  let i = 0;
  while (i < yamlLines.length) {
    const line = yamlLines[i];
    if (!line.trim() || line.trim().startsWith("#")) {
      i += 1;
      continue;
    }

    if (/^\s*\t/.test(line)) {
      parseErrors.push(`Tab indentation is invalid in YAML at frontmatter line ${i + 2}.`);
      i += 1;
      continue;
    }

    if (countIndent(line) > 0) {
      parseErrors.push(`Unexpected indentation at frontmatter line ${i + 2}: "${line}"`);
      i += 1;
      continue;
    }

    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) {
      parseErrors.push(`Invalid frontmatter line ${i + 2} (missing ':'): "${line}"`);
      i += 1;
      continue;
    }

    const key = line.slice(0, colonIdx).trim();
    const rest = line.slice(colonIdx + 1).trim();

    if (!key) {
      parseErrors.push(`Empty key at frontmatter line ${i + 2}.`);
      i += 1;
      continue;
    }

    if (Object.hasOwn(frontmatter, key)) {
      parseErrors.push(`Duplicate frontmatter key "${key}" at line ${i + 2}.`);
    }

    // Block scalar (>-, >, |-, |)
    if (rest === ">-" || rest === ">" || rest === "|-" || rest === "|") {
      const isFolded = rest.startsWith(">");
      const blockLines = [];
      let j = i + 1;
      let blockIndent = null;

      while (j < yamlLines.length) {
        const nextLine = yamlLines[j];
        if (!nextLine.trim()) {
          blockLines.push("");
          j += 1;
          continue;
        }
        if (/^\s*\t/.test(nextLine)) {
          parseErrors.push(`Tab indentation is invalid in YAML under "${key}".`);
        }
        const indent = countIndent(nextLine);
        if (indent === 0) break;
        if (blockIndent === null) blockIndent = indent;
        blockLines.push(nextLine.slice(Math.min(blockIndent, indent)));
        j += 1;
      }

      while (blockLines.length > 0 && blockLines[blockLines.length - 1] === "") {
        blockLines.pop();
      }

      if (isFolded) {
        const joined = [];
        let buffer = [];
        for (const bl of blockLines) {
          if (bl === "") {
            if (buffer.length) {
              joined.push(buffer.join(" "));
              buffer = [];
            }
            joined.push("");
          } else {
            buffer.push(bl.trim());
          }
        }
        if (buffer.length) joined.push(buffer.join(" "));
        frontmatter[key] = joined.join("\n");
      } else {
        frontmatter[key] = blockLines.join("\n");
      }

      i = j;
      continue;
    }

    // Inline array [a, b]
    if (rest.startsWith("[") && rest.endsWith("]")) {
      frontmatter[key] = parseInlineArray(rest);
      i += 1;
      continue;
    }

    // Nested map or YAML list
    if (rest === "") {
      let j = i + 1;
      const childLines = [];
      while (j < yamlLines.length) {
        const nextLine = yamlLines[j];
        if (!nextLine.trim() || nextLine.trim().startsWith("#")) {
          j += 1;
          continue;
        }
        if (/^\s*\t/.test(nextLine)) {
          parseErrors.push(`Tab indentation is invalid in YAML under "${key}".`);
        }
        if (countIndent(nextLine) === 0) break;
        childLines.push(nextLine);
        j += 1;
      }

      if (childLines.length === 0) {
        frontmatter[key] = "";
      } else if (childLines[0].trim().startsWith("- ")) {
        const arr = [];
        for (const cl of childLines) {
          const t = cl.trim();
          if (t.startsWith("- ")) {
            arr.push(stripQuotes(t.slice(2)));
          } else {
            parseErrors.push(`Malformed list item under "${key}": "${cl}"`);
          }
        }
        frontmatter[key] = arr;
      } else {
        const obj = {};
        for (const cl of childLines) {
          const t = cl.trim();
          const cIdx = t.indexOf(":");
          if (cIdx === -1) {
            parseErrors.push(`Malformed nested mapping under "${key}": "${cl}"`);
            continue;
          }
          const subKey = t.slice(0, cIdx).trim();
          if (Object.hasOwn(obj, subKey)) {
            parseErrors.push(`Duplicate nested key "${key}.${subKey}".`);
          }
          const subVal = stripQuotes(t.slice(cIdx + 1));
          obj[subKey] = subVal;
        }
        frontmatter[key] = obj;
      }

      i = j;
      continue;
    }

    frontmatter[key] = stripQuotes(rest);
    i += 1;
  }

  return {
    frontmatter,
    body: bodyLines.join("\n"),
    frontmatterLineCount: closingIndex + 1,
    bodyLineCount: bodyLines.length,
    totalLineCount: lines.length,
    parseErrors,
  };
}
