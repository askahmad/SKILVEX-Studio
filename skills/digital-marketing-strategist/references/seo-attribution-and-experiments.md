# Technical SEO, Attribution & Experimentation Reference

Use this reference during **Phase 4** to maintain search visibility, clean analytics hygiene, and statistically honest testing.

---

## 1. Technical SEO & Content Intent Checklist

- **Indexability & Canonicals:** Clean `robots.txt`, dynamic XML `sitemap.xml`, self-referencing `<link rel="canonical">`, and HTTP `301` redirects on moved URLs (avoid `404` or redirect chains).
- **Semantic Structure:** One descriptive `<h1>` aligned with search intent, logical `<h2>/<h3>` sub-headings, descriptive alt text on informative images, clean URL slugs (`/integrations/github-actions` not `/p?id=482`).
- **Structured Data (JSON-LD):** Include accurate `SoftwareApplication`, `Organization`, `Article`, or `FAQPage` schema matching visible page text strictly (never hidden keyword stuffing).
- **Performance & Mobile Parity:** Coordinate with `premium-frontend-designer` to meet Core Web Vitals (`LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`) and identical primary content across mobile/desktop.

---

## 2. UTM Governance Standard

Enforce strict lowercase `snake_case` naming across all outbound marketing links:

| Parameter | Purpose | Good Examples | Avoid |
| :--- | :--- | :--- | :--- |
| `utm_source` | Exact platform/referrer | `google`, `youtube`, `newsletter`, `github` | `Google`, `yt_video_1`, spaces |
| `utm_medium` | Traffic channel type | `cpc`, `organic_video`, `email`, `referral` | `paid-ads` mixed with `paid` |
| `utm_campaign` | Specific initiative/date | `ci_cache_launch_2026q4` | `test`, `New Campaign!` |
| `utm_content` | Creative/CTA variant | `hero_demo_v2`, `footer_cta` | Omitting when running multi-creative ads |

**Critical Security & Privacy Rule:** Never put email addresses, names, or PII inside query parameters (`?email=...` leaks into browser history, analytics logs, and `Referer` headers).

---

## 3. A/B Experimentation Rigor

1. **Sample Size Gate:** Before launching an A/B test, check whether daily conversions support reaching statistical power (`80%` power, `95%` confidence, realistic `10%–20%` relative MDE) within `2–4 weeks`. If sample size per variant requires `> 4,000` conversions and you get `50/month`, run qualitative optimization and cohort tracking instead of noisy micro-tests.
2. **Single Primary Metric + Guardrail:** Example: Optimize *Signup-to-Activated-Build Rate* while monitoring *Support Ticket Rate* or *Page LCP* as guardrails.
3. **Fixed Horizon:** Never stop a test early simply because day 3 shows `p < 0.05`; wait until the pre-calculated sample size and at least 1–2 full weekly business cycles complete.
