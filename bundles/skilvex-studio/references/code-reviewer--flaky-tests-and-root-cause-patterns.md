# Flaky Tests, Concurrency & Root-Cause Debugging Patterns

Use this reference during **Mode B (Systematic Root-Cause Debugging)** to isolate non-deterministic CI failures, race conditions, and silent regressions quickly.

---

## 1. Flaky Test Triage Matrix

| Failure Signature | Likely Root Cause | Deterministic Fix |
| :--- | :--- | :--- |
| Passes locally, fails under CI load | Hardcoded `setTimeout` sleeps or shared mutable DB/port state | Replace fixed sleeps with condition polling/fake timers; isolate temp dirs and ephemeral ports (`0`) |
| Fails only when full suite runs | Test-order dependency (global singleton, uncleaned env var, leaked mock) | Reset module/DB state in `beforeEach`/`afterEach`; verify test runs standalone and reversed |
| Passes on Linux, fails on Windows | Path separator (`/` vs `\`), CRLF line endings, or case-insensitive filesystem | Normalize via `path.join`/POSIX replacements and enforce LF in `.gitattributes` |
| Random 1-in-20 failure | Unbounded concurrency race, floating-point clock boundary, or `Math.random()` | Seed RNG/clocks explicitly; synchronize async completion barriers |

## 2. Binary Search (`git bisect`) & Minimal Repro Rules

1. Lock a 100% deterministic reproduction command before reading guesses across 20 files.
2. When a regression appeared between known-good commit `A` and bad commit `B`, bisect the exact commit rather than auditing unrelated history.
3. Prove the fix by showing the new regression test **fails before the patch** and **passes after the patch**.
