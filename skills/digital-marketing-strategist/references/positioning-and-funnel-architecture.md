# Positioning, Funnel Architecture & Unit Economics Reference

Use this reference during **Phases 1, 2, and 3** to structure market positioning, diagnose conversion leaks, and enforce sound SaaS/digital economics.

---

## 1. Five-Part Positioning Framework

Every product or campaign brief must lock these five anchors before creative production begins:

1. **Competitive Alternatives:** What the buyer uses or does right now if your product disappeared (spreadsheets, legacy tool X, manual scripts, hiring a freelancer).
2. **Unique Attributes / Mechanism:** What specific technical or workflow capability you offer that alternatives lack.
3. **Quantified Value:** The measurable time, cost, revenue, or risk benefit enabled by that mechanism.
4. **Target ICP Segment:** The specific team/buyer who feels that pain urgently today.
5. **Proof Points:** Verifiable benchmarks, reproducible demos, transparent pricing, or customer evidence backing the claim.

---

## 2. Funnel Unit Economics Formulas

Always compute unit economics on **gross margin**, never raw revenue:

- **`ARPU`** = Monthly Recurring Revenue per active customer
- **`Gross Margin`** = `(Revenue - Direct COGS / Inference / Hosting) / Revenue` (decimal `0..1`)
- **`LTV`** = `(ARPU * Gross Margin) / Monthly Logo Churn Rate`
- **`LTV : CAC Ratio`** = `LTV / CAC` (`>= 3.0` healthy target for sustainable growth; `< 1.0` destroys capital)
- **`CAC Payback (Months)`** = `CAC / (ARPU * Gross Margin)` (`<= 12 months` standard SaaS comfort zone; `<= 6 months` for SMB self-serve)

### Funnel Stage Diagnostic Table

| Stage Leak | Primary Signal | Priority Fix Owner |
| :--- | :--- | :--- |
| **Impression -> Click** | Low CTR (`< 1%` search/social norms vary by channel) | Hook clarity, audience targeting, offer urgency (`digital-marketing-strategist`) |
| **Landing -> Signup** | High bounce / weak CTA clicks | Above-the-fold clarity, proof placement, page LCP speed (`premium-frontend-designer`) |
| **Signup -> Activation** | Users create account but never finish setup | Remove onboarding friction, seed sample data, reduce time-to-value (`fullstack-engineer` + `premium-frontend-designer`) |
| **Activation -> Paid** | Engaged trial users don't upgrade | Value metric mismatch, unclear pricing tiers, missing upgrade trigger |
| **Paid -> Retention** | Elevated month-1–3 churn | Product delivery gap, poor expectations set in marketing copy |

---

## 3. High-Converting Landing Page Wireframe Contract

Hand off this exact information hierarchy to `premium-frontend-designer`:

1. **Above the Fold:** Eyebrow (who it is for) -> Specific outcome `<h1>` -> Concrete 1–2 sentence mechanism -> Single primary CTA + low-friction micro-copy (*"No card required"* if true) -> Real product visual/interactive proof.
2. **Problem -> Mechanism Contrast:** Concrete before/after workflow breakdown rather than abstract feature bullets.
3. **Interactive / Verifiable Proof:** Customer quotes with specifics, benchmark methodology, or live preview.
4. **Objection Handling & Transparent Pricing:** Security/compliance answers, pricing clarity, FAQ.
5. **Final Conversion Band:** Focused CTA repeating the core outcome cleanly.
