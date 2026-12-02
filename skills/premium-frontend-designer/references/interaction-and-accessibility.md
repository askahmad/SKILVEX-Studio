# Interaction Design, Accessibility (WCAG 2.2) & Core Web Vitals

Use this reference during **Phases 3 and 4** to guarantee resilient interaction states, keyboard operability, and fast runtime responsiveness.

---

## 1. Interactive & Data State Completeness Matrix

Every user-facing view or component must account for all applicable states before ship:

| State | Required Implementation Standard |
| :--- | :--- |
| **Default** | Clear primary action hierarchy; realistic content lengths tested |
| **Hover** | Subtle background/border shift (`pointer: fine` preferred so touch devices do not stick) |
| **Focus-Visible** | `outline: 2px solid var(--accent-primary); outline-offset: 2px;` visible on keyboard navigation |
| **Active / Pressed** | Distinct tactile confirmation without causing layout jump (`scale(0.99)` or subtle surface darkening) |
| **Disabled / Busy** | Show `aria-disabled` or `disabled`, preserve contrast where informative, prevent double submits on mutations |
| **Loading** | Dimension-matched skeletons or inline spinner with `aria-busy="true"` to avoid CLS jumps |
| **Empty** | Explain *why* empty (zero records yet vs active search/filter mismatch) + provide clear next action button |
| **Error (Inline & Page)** | Plain-language cause + actionable recovery (`Retry`, `Reset filter`, `Contact admin`), never raw stack traces |
| **Overflow / Truncation** | Flex/grid children carry `min-w-0`; truncated text exposes full string via visible detail view or accessible label |

---

## 2. WCAG 2.2 AA Engineering Rules

### Semantic HTML First
- Use `<button type="button">` for in-page actions (and `type="submit"` inside `<form>`), `<a href="...">` for navigation—never `<div role="button">` when a `<button>` works.
- Pair every `<input>`, `<select>`, and `<textarea>` with a visible `<label for="...">`; never replace labels with `placeholder` text.
- Group radio buttons and related checkboxes inside `<fieldset>` + `<legend>`.

### Keyboard & Focus Management
- Maintain logical DOM tab order matching visual reading order; avoid positive `tabindex` (`tabindex="1"`+).
- For native modals, prefer `<dialog>` (`showModal()`) for built-in backdrop, `Escape` closing, inert background, and focus restoration to the trigger element on close.
- Composite widgets (tabs, dropdown menus, command palettes) must support `Arrow` keys, `Home`/`End`, `Escape`, and roving `tabindex` or `aria-activedescendant`.

### Target Size & Non-Color Indicators
- Interactive controls must meet WCAG 2.2 SC 2.5.8 minimum **`24x24` CSS pixels** (or `44x44px` comfortable touch size on mobile/primary buttons).
- Status badges, validation errors, and chart series must pair color with **text labels, icons, or patterns**—never color alone.

### Reduced Motion
Always wrap non-essential animations in a reduced-motion guard:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 3. Core Web Vitals Guardrails

| Metric | Target | Concrete Implementation Rules |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | `<= 2.5s` | Never lazy-load above-the-fold hero images (`loading="eager"`, `fetchpriority="high"` if critical); self-host or preconnect fonts with `font-display: swap`. |
| **CLS** (Cumulative Layout Shift) | `<= 0.1` | Always set `width` + `height` or `aspect-ratio` on images/video/charts; reserve explicit skeleton heights; inject async banners without pushing active user controls abruptly. |
| **INP** (Interaction to Next Paint) | `<= 200ms` | Avoid heavy synchronous work inside input handlers; debounce/cancel expensive search filtering; virtualize lists exceeding ~200 interactive rows; animate only `transform` and `opacity`. |
