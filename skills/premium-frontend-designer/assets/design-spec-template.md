# Frontend Design & Component Specification Template

Use this template when delivering a UI/UX architecture blueprint before implementation or inside web-chat environments without direct repo write access.

---

## 1. Product Context & Aesthetic Direction
- **Screen / Flow:**
- **Primary User Goal:**
- **Visual Direction & Surface Strategy:**
- **Typography Pairing:** (Display / Body / Monospace)

## 2. Semantic Design Tokens

| Token | Light Value | Dark Value (Optional) | Intended Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#f8fafc` | `#0f172a` | App page backdrop |
| `--bg-surface` | `#ffffff` | `#1e293b` | Primary cards / sheets |
| `--text-primary` | `#0f172a` | `#f8fafc` | Headings & primary copy |
| `--accent-primary` | `#2563eb` | `#60a5fa` | Primary CTAs & active indicators |

## 3. Layout & Breakpoint Blueprint
- **Mobile (`< 640px`):**
- **Tablet (`640px – 1023px`):**
- **Desktop (`>= 1024px`):**
- **Overflow / Sticky / Scroll Regions:**

## 4. Component State Matrix

| Component | Default | Loading | Empty | Error | Focus / Keyboard Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| ... | ... | ... | ... | ... | ... |

## 5. Accessibility & Performance Commitments
- Contrast floor, ARIA landmarks/labels, reduced-motion behavior, LCP/CLS safeguards, and verification status (verified vs pending browser check).
