# Design System Architecture Reference

Use this reference during **Phase 2** to construct maintainable visual systems using CSS custom properties, predictable type scales, and disciplined surface hierarchy.

---

## 1. Two-Tier Semantic Token Architecture

Separate **primitive palette values** from **semantic usage tokens** so theming (light/dark/high-contrast) never requires rewriting component classes:

```css
:root {
  /* Tier 1 — Primitives (never referenced directly inside feature components) */
  --gray-50: #f8fafc;
  --gray-100: #f1f5f9;
  --gray-200: #e2e8f0;
  --gray-600: #475569;
  --gray-900: #0f172a;
  --blue-600: #2563eb;
  --blue-700: #1d4ed8;
  --red-600: #dc2626;
  --amber-700: #b45309;
  --green-700: #15803d;

  /* Tier 2 — Semantic Tokens (used by components) */
  --bg-canvas: var(--gray-50);
  --bg-surface: #ffffff;
  --bg-subtle: var(--gray-100);
  --text-primary: var(--gray-900);
  --text-secondary: var(--gray-600);
  --border-default: var(--gray-200);
  --accent-primary: var(--blue-600);
  --accent-hover: var(--blue-700);
  --status-danger: var(--red-600);
  --status-warning: var(--amber-700);
  --status-success: var(--green-700);
}
```

### Surface & Elevation Discipline
- Prefer **border + subtle luminance step** (`--bg-canvas` vs `--bg-surface`) over heavy blurred drop shadows on every card.
- Reserve elevated shadows for truly layered floating elements (`popover`, `dropdown`, `modal`, `toast`).
- Avoid stacked nested cards inside cards (`card > card > card`); use dividers, subtle background shifts, or spacing instead.

---

## 2. Typography & Readability Rules

| Role | Size Range | Line Height | Weight & Tracking | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Display / Page Hero | `2rem – 3.5rem` (`clamp(...)`) | `1.05 – 1.15` | `600–700`, `-0.02em` | Tight tracking only at large display sizes |
| Section Heading (`h2`) | `1.375rem – 1.75rem` | `1.2 – 1.25` | `600`, `-0.015em` | Maintain clear visual gap above vs below (`2:1` ratio) |
| Card / Sub-heading (`h3`) | `1.0625rem – 1.25rem` | `1.3` | `600`, `0` | Limit to 1–2 lines where possible |
| Body Copy | `1rem` (`16px` baseline) | `1.5 – 1.6` | `400`, `0` | Constrain paragraph width to `60ch–70ch` |
| UI Label / Table Cell | `0.875rem` (`14px`) | `1.4` | `500` labels / `400` cells | Use `font-variant-numeric: tabular-nums` on numbers, currency, timestamps |
| Micro Caption / Metadata | `0.75rem` (`12px`) min | `1.35` | `500` | Avoid sub-`12px` body/control text; verify contrast carefully |

---

## 3. Spacing Rhythm & Layout Grids

- **Base Unit:** `4px` (`0.25rem`) scale (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96`).
- **Proximity Principle:** Internal padding inside a component (`16px–24px`) must stay smaller than the gap between unrelated sections (`48px–96px`) so hierarchy reads effortlessly.
- **Responsive Breakpoints:**
  - `320px – 639px`: Single-column stack, bottom/drawer navigation or collapsible menu, full-width primary CTAs (`min-height: 44px`).
  - `640px – 1023px`: 2-column grids, collapsible sidebars (`drawer` pattern).
  - `1024px+`: Multi-column workspace layouts (`minmax(240px, 280px) 1fr` sidebar + content, max container width `1200px–1440px` depending on domain density).
- **Component-Level Adaptation:** Prefer CSS `@container` queries for reusable cards/widgets placed inside variable-width sidebars and main grids.

---

## 4. Contrast Targets (WCAG 2.2 AA Minimum)

| Element Type | Minimum Contrast Ratio | Verification Rule |
| :--- | :--- | :--- |
| Normal text (`< 18pt` / `< 14pt bold`) | **4.5 : 1** | Test text against actual surface/hover/disabled backgrounds (exempt only truly inactive `disabled` controls—even then keep labels legible) |
| Large text (`>= 18pt` or `>= 14pt bold`) | **3.0 : 1** | Applies to headings and hero display text |
| UI components & graphical icons | **3.0 : 1** | Input borders, checkbox outlines, active toggles, chart lines, focus rings |
| Focus indicator (`:focus-visible`) | **3.0 : 1** + `>= 2px` outline | Never rely on faint `1px` low-contrast glows alone |
