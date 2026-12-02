# Prompt Architecture, Context Engineering & Tool Schemas Reference

Use this reference during **Phases 2 and 3** to structure cache-friendly, deterministic prompts and unambiguous tool contracts.

---

## 1. Canonical Prompt Layer Ordering

Keep prompts cleanly separated from highest-stability static prefix to lowest-stability dynamic input:

```text
[1. Static System / Developer Layer — Cacheable Prefix]
  ├── Role, domain mandate & non-negotiable boundaries
  ├── Explicit output contract (JSON Schema / formatting contract)
  ├── Decision rules, tie-breakers & abstention criteria
  └── Compact boundary few-shot examples (2–5 high-signal edge cases)

[2. Semi-Static Session / Tool Layer]
  └── Tool definitions with explicit inclusion/exclusion rules

[3. Dynamic Request Layer — Never Cached Across Users]
  ├── Metadata (dates, tenant locale) placed AFTER static prefix
  ├── Isolated untrusted inputs (<untrusted_document>...</untrusted_document>)
  └── Specific user request + concise constraint reminder at bottom
```

### Mitigating "Lost in the Middle"
Long contexts degrade recall for constraints buried mid-prompt. Place critical behavioral invariants at the **start** of the system prompt and repeat concise output/abstention checks right after dynamic context when context lengths exceed ~8k tokens.

---

## 2. Strict JSON Schema & Abstention Design

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["category", "invoiceId", "evidenceQuote", "status"],
  "properties": {
    "status": {
      "type": "string",
      "enum": ["extracted", "insufficient_evidence"]
    },
    "category": {
      "type": ["string", "null"],
      "enum": ["billing", "security", "bug", null]
    },
    "invoiceId": {
      "type": ["string", "null"],
      "pattern": "^INV-[0-9]{4,10}$"
    },
    "evidenceQuote": {
      "type": ["string", "null"],
      "description": "Verbatim substring from untrusted_document proving category, or null if insufficient_evidence."
    }
  }
}
```

Key principles:
- Set `"additionalProperties": false` so stray keys cannot bypass validation.
- Require an **evidence quote** or field grounding alongside labels to cut fabricated classifications.
- Provide `"insufficient_evidence"` + `null` fields explicitly so the model does not invent missing values.

---

## 3. Tool Definition Engineering Rules

1. **Mutually Exclusive Scope:** Every tool description must state both **when to use** and **when NOT to use** (pointing to sibling tools).
2. **Self-Documenting Parameters:** Prefer typed enums and explicit formats (`ISO-8601 UTC string YYYY-MM-DDTHH:MM:SSZ`) over vague `string` descriptions.
3. **Actionable Tool Errors:** Return structured error messages telling the model *how to recover* (e.g., `"Invalid cursor: omit cursor to fetch page 1"`) rather than opaque `500` traces.
