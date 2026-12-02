# Frontend Anti-Patterns & Pre-Ship QA Checklist

Use this reference during **Phase 5** to catch visual clichés, CSS layout traps, framework footguns, and accessibility gaps before delivery.

---

## 1. Common Visual & UX Anti-Patterns

| Anti-Pattern | Symptom | Better Pattern |
| :--- | :--- | :--- |
| **Generic AI SaaS Template** | Unjustified purple/cyan glowing gradients, decorative glass cards over noisy blobs, generic fake metrics | Domain-fit typography, crisp neutral surface hierarchy, real data density, purposeful whitespace |
| **Status by Color Only** | Green/red dot with no label or tooltip | Text badge + subtle icon + color (`Paid`, `Overdue`, `Failed`) |
| **Phantom Affordances** | Cards styled like buttons without actions, or clickable rows with no `:hover` / cursor / focus affordance | Keep static containers clearly static; give clickable elements explicit interactive states |
| **Modal Overuse** | Opening nested confirmation modals over drawers for complex multi-step flows | Reserve dialogs for focused short tasks; route deep workflows to dedicated URLs |
| **Truncated Everything** | Blind `truncate` hiding key identifiers, invoice numbers, or error messages | Wrap primary titles responsibly; reserve ellipsis for secondary metadata with full text accessible |

---

## 2. CSS & Framework Footguns

1. **Dynamic Tailwind Class Assembly:** Writing ``text-${color}-600`` causes Tailwind's static extractor to purge classes in production builds. Always use complete literal class maps (`{ danger: 'text-red-600', ok: 'text-green-700' }`).
2. **`100vh` Mobile Viewport Cutoffs:** Mobile browser URL bars cause `100vh` drawers/modals to clip bottom buttons. Use `100dvh` (or `min-h-dvh`).
3. **`overflow: hidden` Breaking Sticky Headers:** Setting `overflow: hidden` on an ancestor disables `position: sticky`. Use `overflow: clip` where safe or constrain overflow on the inner scroll region.
4. **Flex/Grid Text Blowout:** Flex and grid items default to `min-width: auto`, causing long strings or `<pre>` blocks to push containers wider than the viewport. Add `min-w-0` on flex/grid containers holding variable text.
5. **SSR Hydration Mismatches (Next.js / Remix / SSR):** Reading `window.innerWidth`, `localStorage`, `Date.now()`, or `Math.random()` during initial render produces DOM mismatches. Guard client-only branches inside `useEffect` / mount hooks or pass deterministic server values.

---

## 3. Pre-Ship Frontend QA Checklist

### Visual & Layout Integrity
- [ ] Typography hierarchy has clear scale separation (`h1` > `h2` > `h3` > body > caption).
- [ ] Page avoids horizontal scrollbars at `320px`, `375px`, `768px`, `1024px`, and `1440px`.
- [ ] Long text, empty values, and `0` / `$9,999,999.99` numbers align cleanly without overlapping badges or buttons.

### Accessibility & Semantics
- [ ] Single `<h1>` per page; heading levels do not skip out of order (`h1 -> h3`).
- [ ] Landmarks used properly (`<header>`, `<nav>`, `<main>`, `<footer>`).
- [ ] Interactive elements are native `<button>`/`<a>`/`<input>` controls with visible `:focus-visible` outlines.
- [ ] Form errors link programmatically via `aria-describedby` + `aria-invalid="true"`.
- [ ] Contrast ratios meet `>= 4.5:1` (text) and `>= 3:1` (UI components/borders/icons).

### Performance & Verification Honesty
- [ ] Production build / typecheck / component tests executed after final edits (where shell tools exist).
- [ ] Any visual checks not directly executed in a live browser are explicitly flagged for user verification.
