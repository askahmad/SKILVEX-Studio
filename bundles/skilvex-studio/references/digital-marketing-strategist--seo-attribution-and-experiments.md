# Technical SEO, GEO/AEO, Attribution & Experimentation Reference

Use this reference during **Phase 4** to engineer search visibility across **traditional search engines (Google/Bing)** AND **AI Answer Engines (ChatGPT Search, Perplexity, Claude, Google AI Overviews)**, alongside clean analytics attribution and statistically honest A/B testing.

---

## 1. The Four Pillars of Modern SEO (2026–2027)

1. **Technical SEO (Crawlability & Renderability):** Ensuring bots can discover, render, and index canonical URLs cleanly without crawl traps (`robots.txt`, XML `sitemap.xml`, HTTP `200`/`301` chains, Core Web Vitals `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`, mobile-first HTML parity, clean URL slugs).
2. **On-Page & Semantic SEO:** Matching exact search intent (`informational`, `commercial comparison`, `transactional`) with a single descriptive `<h1>`, clean `<h2>/<h3>` hierarchy, `30–60` char `<title>`, `120–160` char `<meta name="description">`, internal link clusters (hub-and-spoke), and descriptive image `alt` + explicit `width`/`height`.
3. **Off-Page Authority & Entity Signals:** Earning high-trust backlinks, unlinked brand mentions, consistent `Organization` / `sameAs` entity graphs, and original data studies that both Google and LLMs use to weigh source trustworthiness.
4. **GEO / AEO (Generative & Answer Engine Optimization):** Structuring pages so LLMs quote and cite your brand directly:
   - **Definition-First Lead:** Start key sections with a direct 1–2 sentence answer before expanding.
   - **Question-Led Headings (`H2`/`H3`):** Mirror real user queries (`"How does X work?"`, `"X vs Y"`).
   - **Machine-Extractable Evidence:** Comparison `<table>` blocks, numbered steps, concrete verifiable stats, and valid **JSON-LD** schema matching visible page copy 1:1.
   - **AI Discovery File (`/llms.txt`):** Publish a concise Markdown index (`# Brand`, `> summary`, `## Docs` links) at `/llms.txt` and full text at `/llms-full.txt`.

---

## 2. How Core SEO Tools Work (And When to Use Each)

| Tool | Category | How It Works Under the Hood | Best Use Case |
| :--- | :--- | :--- | :--- |
| **Google Search Console (GSC)** | First-party Google telemetry | Reads directly from Google's index: real queries, impressions, CTR, indexation exclusion reasons, CrUX Core Web Vitals, and Rich Result schema errors. | Diagnosing why pages aren't indexed, tracking real organic clicks & CWV field data. |
| **Screaming Frog / Scrawly** | Local desktop/CLI site crawler | Follows every internal link, script, image, and redirect (with headless Chromium JS rendering + optional server log analysis) to map site architecture. | Finding 404s, redirect chains, orphan pages, duplicate titles, broken canonicals, and schema errors. |
| **Lighthouse / Unlighthouse** | Automated CWV & SEO lab runner | Runs headless Chromium audits across single pages (Lighthouse) or every route on a site (`harlan-zw/unlighthouse`) for LCP, INP, CLS, a11y, and basic SEO checks. | CI performance regression gates & bulk route-by-route Core Web Vitals audits. |
| **Ahrefs / Semrush** | Cloud backlink & competitive intelligence | Continuously crawls the public web to index referring domains, anchor texts, keyword rankings, traffic estimates, and AI brand share-of-voice (GEO visibility). | Competitor gap analysis, backlink/authority building, and keyword clustering. |
| **`scripts/digital-marketing-strategist--audit-seo-geo.mjs`** | SKILVEX offline Node.js auditor | Deterministically audits local HTML, JSON-LD blocks, `robots.txt`, `sitemap.xml`, and `llms.txt` with zero network calls or API keys. | Pre-deploy CI checks & local SEO + GEO/AEO scoring (`0–100`). |

---

## 3. AI Crawler `robots.txt` Matrix & `/llms.txt` Standard

Separate **AI search citation bots** (which drive referral traffic and brand mentions) from **model-training scrapers** deliberately rather than accidentally blocking everything:

| Bot User-Agent | Purpose | Typical Policy |
| :--- | :--- | :--- |
| `Googlebot` / `Bingbot` | Core web search indexing | Always `Allow: /` on public pages |
| `OAI-SearchBot` / `PerplexityBot` | Live AI search citations & referral links | `Allow: /` for GEO/AEO visibility |
| `GPTBot` / `ClaudeBot` / `Google-Extended` | Model training / AI crawling | Allow or disallow explicitly per company IP policy |

**Programmatic SEO Guardrail:** Never publish thousands of thin templated city/keyword pages with swapped nouns (`< 300` unique words); every programmatic page must contain genuinely unique data, comparisons, benchmarks, or interactive utility to avoid Google Helpful Content / doorway demotions.

---

## 4. UTM Governance Standard

Enforce strict lowercase `snake_case` naming across all outbound marketing links:

| Parameter | Purpose | Good Examples | Avoid |
| :--- | :--- | :--- | :--- |
| `utm_source` | Exact platform/referrer | `google`, `youtube`, `newsletter`, `github` | `Google`, `yt_video_1`, spaces |
| `utm_medium` | Traffic channel type | `cpc`, `organic_video`, `email`, `referral` | `paid-ads` mixed with `paid` |
| `utm_campaign` | Specific initiative/date | `ci_cache_launch_2026q4` | `test`, `New Campaign!` |
| `utm_content` | Creative/CTA variant | `hero_demo_v2`, `footer_cta` | Omitting when running multi-creative ads |

**Critical Security & Privacy Rule:** Never put email addresses, names, or PII inside query parameters (`?email=...` leaks into browser history, analytics logs, and `Referer` headers).

---

## 5. A/B Experimentation Rigor

1. **Sample Size Gate:** Before launching an A/B test, check whether daily conversions support reaching statistical power (`80%` power, `95%` confidence, realistic `10%–20%` relative MDE) within `2–4 weeks`. If sample size per variant requires `> 4,000` conversions and you get `50/month`, run qualitative optimization and cohort tracking instead of noisy micro-tests.
2. **Single Primary Metric + Guardrail:** Example: Optimize *Signup-to-Activated-Build Rate* while monitoring *Support Ticket Rate* or *Page LCP* as guardrails.
3. **Fixed Horizon:** Never stop a test early simply because day 3 shows `p < 0.05`; wait until the pre-calculated sample size and at least 1–2 full weekly business cycles complete.
