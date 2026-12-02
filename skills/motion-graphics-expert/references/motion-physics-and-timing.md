# Motion Physics, Easing Curves & Kinetic Typography Reference

Use this reference during **Phases 1 and 2** to replace arbitrary animation timings with physically grounded curves and legible choreography.

---

## 1. Core Easing & Spring Calibration Table

| Motion Role | Recommended Curve / Spring | Duration Window | Behavioral Rationale |
| :--- | :--- | :--- | :--- |
| **UI Entrance / Reveal** | `cubic-bezier(0.22, 1, 0.36, 1)` (Expo Out) | `220ms – 380ms` | Enters briskly and settles softly so the element feels responsive without abrupt stops |
| **UI Exit / Dismissal** | `cubic-bezier(0.4, 0, 1, 1)` (Accelerate In) | `140ms – 200ms` | Leaves faster than entrances (`~60%` of enter time) to clear user attention immediately |
| **State Morph / Tab Switch** | `cubic-bezier(0.2, 0, 0, 1)` (Standard Ease) | `180ms – 260ms` | Smooth acceleration and extended deceleration for on-screen spatial continuity |
| **Interactive Spring (Cards / Drawers)** | `stiffness: 320–420`, `damping: 28–34`, `mass: 1` | Interruptible | Critically damped/slightly underdamped; handles pointer velocity and mid-flight reversal cleanly |
| **Overshoot Accent (Celebration / Pop)** | `cubic-bezier(0.34, 1.56, 0.64, 1)` or `damping: 18–22` | `260ms – 400ms` | Reserve strictly for playful emphasis or success badges; avoid on serious enterprise tables |

---

## 2. Choreography & Overlap Rules

- **Asymmetric Hierarchy:** Lead with the focal container (`0ms`), enter primary headline (`+40ms`), supporting caption/action (`+80ms`).
- **Stagger Ceiling:** Cap list/grid stagger delays (`30ms–50ms` per item) and total cumulative stagger (`<= 300ms` total) so long lists (`20+` rows) never trap the user waiting for rows to fade in.
- **Anticipation & Follow-Through (Editorial / Brand Video):** Use subtle `2–4` frame counter-movement or scale compression (`0.96 -> 1.03 -> 1.00`) on heavy brand reveals; keep micro-interactions crisp without sloppy bounce.

---

## 3. Kinetic Typography Engineering Standards

1. **Reading Hold Rule:** Guarantee every animated title holds static at `100%` opacity/contrast for at least **`max(1.0s, wordCount * 0.25s)`** before exiting or shifting.
2. **Baseline & Anchor Discipline:** Set explicit `transform-origin` (`center bottom` for upward line-mask reveals; `left center` for underline wipes) and mask lines inside `overflow: hidden` wrappers for clean typographic wipes.
3. **Numeric & Monospace Stability:** Always set `font-variant-numeric: tabular-nums` on animated counters, timers, and financial readouts so changing digits (`1` vs `8`) never trigger subpixel layout jitter.
4. **Legibility Over Contrast:** Never move animated text across busy high-contrast B-roll without backing scrims (`>= 4.5:1` effective contrast) or subtle dark gradient plates.
