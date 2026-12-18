# Native CSS Scroll, View Transitions & Spatial UI Choreography

## 1. Compositor-First Native CSS (2026–2027 Baseline)

Prefer native browser primitives that run off the main thread before adding JavaScript animation libraries:

### Scroll-Driven Timelines (`scroll()` and `view()`)
```css
@media (prefers-reduced-motion: no-preference) {
  .scroll-progress {
    transform-origin: left center;
    animation: scale-progress linear both;
    animation-timeline: scroll(root block);
  }

  .story-card {
    animation: reveal-up linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 35%;
  }
}

@keyframes scale-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}

@keyframes reveal-up {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}
```

### Scroll-State Container Queries (Zero-JS Sticky & Overflow States)
```css
.site-header {
  position: sticky;
  top: 0;
  container-type: scroll-state;
}

@container scroll-state(stuck: top) {
  .site-header-inner {
    backdrop-filter: blur(16px);
    background: color-mix(in oklab, var(--bg-surface) 82%, transparent);
    border-bottom: 1px solid var(--border-subtle);
  }
}
```

### Cross-Document & Same-Document View Transitions
```css
@view-transition {
  navigation: auto;
}

.product-hero-media {
  view-transition-name: hero-product;
}
```
Always pair `view-transition-name` with `@media (prefers-reduced-motion: reduce)` overrides that shorten or disable spatial morphing.

## 2. Synchronizing Scroll Progress with 3D Camera Splines

When coordinating DOM story beats with a 3D camera flythrough:
1. Keep the document **natively scrollable** (`<section style="min-height: 100svh">` story beats) with a `position: fixed; inset: 0; pointer-events: none;` canvas behind/around semantic content.
2. Read normalized scroll progress `p ∈ [0, 1]` into a mutable ref (via `ScrollTrigger`, `motion/react` `useScroll`, or passive `scroll` listener) — never store `p` in React state.
3. Sample `cameraSpline.getPointAt(dampedP)` and `lookAtSpline.getPointAt(dampedP)` inside `useFrame` using `THREE.MathUtils.damp`.
4. Keep interactive controls, links, and headings in normal semantic HTML (`z-index` above canvas with `pointer-events: auto`) so keyboard focus, copy-paste, SEO, and screen readers work identically to a standard page.

## 3. Spatial Glass, Bento & Micro-Interaction Discipline

- Cap simultaneous `backdrop-filter: blur()` surfaces (`<= 3` visible at once) to avoid mobile GPU compositing stalls.
- Use `color-mix(in oklab, ...)` and subtle specular `1px` top-edge highlights for depth rather than muddy grey drop shadows.
- Respect touch devices: gate magnetic cursor / 3D hover tilt effects inside `@media (hover: hover) and (pointer: fine)`.
