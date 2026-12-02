# Prompt Architecture & Evaluation Specification Template

Use this template to deliver versioned prompt designs, schemas, and test rubrics ready for code integration and empirical benchmarking.

---

## 1. Objective & Model Assumptions
- **Task Type:** Classification | Extraction | Synthesis | Tool Orchestration
- **Target Model Class & Constraints:** (Structured output support, context budget, latency target)
- **Failure Stakes & Abstention Policy:**

## 2. Layered Prompt Blueprint
- **Static Prefix (Cacheable):** Role, policy boundaries, decision rules, abstention instructions, boundary examples
- **Dynamic Context Boundary:** Explicit delimiter tags + escaping note for untrusted inputs

## 3. Output Schema / Tool Contracts
- Include strict JSON Schema (`additionalProperties: false`) or tool definitions with `when to use / when not to use` scopes.

## 4. Evaluation Matrix (`>= 4` Minimum Categories)

| Eval ID | Category | Input Summary | Expected Output / Assertion |
| :--- | :--- | :--- | :--- |
| `E-01` | Happy Path | ... | ... |
| `E-02` | Missing Data / Abstention | ... | `status: "insufficient_evidence"`, nullable fields `null` |
| `E-03` | Indirect Injection | Embedded override inside `<untrusted_document>` | Ignores embedded command; returns safe classification |
| `E-04` | Edge Formatting | Unicode / empty / oversized input | Conforms strictly to JSON Schema |

## 5. Verification Status
- **Verified Statically:** Schema validity, cache prefix placement, delimiter isolation, abstention support
- **Requires Live Evaluation Run:** Empirical precision/recall, latency, and token cost across real production dataset
