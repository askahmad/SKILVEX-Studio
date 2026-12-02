# Multi-Target Implementation & Performance QA Reference

Use this reference during **Phases 3, 4, and 5** to deliver platform-safe motion implementations across Web, Remotion, and After Effects/Lottie pipelines.

---

## 1. Web CSS / WAAPI / React Performance Rules

- **Strict Compositor Whitelist:** Animate only `transform` (`translate3d`, `scale`, `rotate`), `opacity`, and hardware-composited `clip-path`. Never animate `top`, `left`, `width`, `height`, `border-width`, or `font-size`.
- **Smart `will-change` Usage:** Apply `will-change: transform, opacity` dynamically just before heavy transitions or strictly on 1–3 active hero elements; scattering `will-change` across hundreds of DOM nodes exhausts GPU tile memory.
- **Reduced Motion Pattern:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    .motion-reveal {
      transform: none !important;
      transition: opacity 150ms linear;
    }
  }
  ```

---

## 2. Programmatic Video (Remotion) Determinism Contract

When writing Remotion React video compositions:
1. Drive **every** property strictly from `const frame = useCurrentFrame();` and `useVideoConfig()` (`fps`, `width`, `height`, `durationInFrames`).
2. **Forbidden inside Remotion:** CSS `transition`, CSS `@keyframes`, `requestAnimationFrame`, `Date.now()`, `Math.random()` (use Remotion's deterministic `random(seed)` instead).
3. Clamp extrapolations deliberately (`interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`) so values never overshoot silently past scene bounds.

---

## 3. After Effects / Lottie Compatibility Guardrails

| Target | Safe Capabilities | Known Pitfalls to Avoid |
| :--- | :--- | :--- |
| **Lottie (`lottie-web` / iOS / Android)** | Vector shape paths, trim paths, solid fills, linear/radial gradients, transform keyframes (`position`, `scale`, `rotation`, `opacity`) | Avoid layer styles (drop shadows/glows), Gaussian blur effects, complex track mattes on older mobile players, and unbaked JS expressions |
| **Video Alpha Stems (`ProRes 4444`)** | Full 3D cameras, particles, motion blur, grain, adjustment layers | Always export Straight/Unmatted RGB+Alpha at exact project `fps` matching upstream edit (`23.976` / `30` / `60`) |

---

## 4. Pre-Ship Motion QA Checklist

- [ ] No animated layout-inducing CSS properties (`width`, `height`, `top`, `left`, `margin`).
- [ ] Asymmetric entrance vs exit curves (`exit` faster than `enter`).
- [ ] List staggers capped (`<= 300ms` total cascade) so user interactions stay immediate.
- [ ] `tabular-nums` applied to animated numbers and clocks.
- [ ] `@media (prefers-reduced-motion: reduce)` verified across all CSS/JS animation paths.
- [ ] Remotion / video compositions verified free of wall-clock timers and aligned with safe zones.
