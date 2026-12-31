#!/usr/bin/env node
/**
 * Offline Technical SEO, Structured Data (JSON-LD), robots.txt, sitemap.xml,
 * llms.txt & GEO/AEO (AI Search Citation Readiness) Auditor for
 * digital-marketing-strategist. Zero dependencies, zero network calls.
 *
 * Inspired by Screaming Frog, Scrawly, Unlighthouse, claude-seo & llms.txt specs.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCHEMA_REQUIRED_FIELDS = {
  Article: ["headline", "author", "datePublished"],
  BlogPosting: ["headline", "author", "datePublished"],
  NewsArticle: ["headline", "author", "datePublished"],
  Organization: ["name", "url"],
  SoftwareApplication: ["name", "applicationCategory"],
  Product: ["name", "offers"],
  FAQPage: ["mainEntity"],
  HowTo: ["name", "step"],
  BreadcrumbList: ["itemListElement"],
  LocalBusiness: ["name", "address"],
};

const AI_SEARCH_BOTS = ["OAI-SearchBot", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];

function stripTags(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getAttr(tag, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  return m ? (m[1] ?? m[2] ?? m[3] ?? "").trim() : null;
}

export function auditJsonLdBlocks(html) {
  const blocks = [];
  const findings = [];
  const re = /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  let idx = 0;

  while ((match = re.exec(String(html || ""))) !== null) {
    idx++;
    const raw = match[1].trim();
    try {
      const parsed = JSON.parse(raw);
      const nodes = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed["@graph"])
          ? parsed["@graph"]
          : [parsed];

      if (!parsed["@context"] || !/schema\.org/i.test(String(parsed["@context"]))) {
        findings.push({
          severity: "warning",
          rule: "jsonld-missing-context",
          message: `JSON-LD block #${idx} is missing "@context": "https://schema.org".`,
        });
      }

      for (const node of nodes) {
        const type = node?.["@type"];
        if (!type) {
          findings.push({
            severity: "error",
            rule: "jsonld-missing-type",
            message: `JSON-LD block #${idx} node is missing "@type".`,
          });
          continue;
        }
        const types = Array.isArray(type) ? type : [type];
        blocks.push(...types);
        for (const t of types) {
          const reqs = SCHEMA_REQUIRED_FIELDS[t];
          if (!reqs) continue;
          for (const field of reqs) {
            if (node[field] === undefined || node[field] === null || node[field] === "") {
              findings.push({
                severity: "warning",
                rule: "jsonld-missing-required-field",
                message: `JSON-LD "${t}" in block #${idx} is missing recommended/required field "${field}".`,
              });
            }
          }
        }
      }
    } catch (err) {
      findings.push({
        severity: "error",
        rule: "jsonld-invalid-json",
        message: `JSON-LD block #${idx} failed JSON.parse: ${err.message}`,
      });
    }
  }

  return {
    blockCount: idx,
    types: [...new Set(blocks)],
    findings,
  };
}

export function auditHtmlSeoGeo(html) {
  const src = String(html || "");
  const findings = [];
  let seoScore = 100;
  let geoScore = 100;

  const add = (severity, rule, message, seoPenalty = 0, geoPenalty = 0) => {
    findings.push({ severity, rule, message });
    seoScore -= seoPenalty;
    geoScore -= geoPenalty;
  };

  // 1. HTML lang & viewport
  const htmlTag = src.match(/<html\b[^>]*>/i)?.[0] || "";
  if (htmlTag && !getAttr(htmlTag, "lang")) {
    add("warning", "missing-html-lang", "<html> tag is missing a lang attribute (e.g., lang='en' or lang='ur').", 4, 2);
  }
  if (!/<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i.test(src)) {
    add("warning", "missing-viewport", "Missing mobile <meta name='viewport'> tag (hurts mobile-first indexing).", 6, 0);
  }

  // 2. Title & Meta Description
  const titleMatch = src.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]) : "";
  if (!title) {
    add("error", "missing-title", "Missing <title> tag.", 18, 10);
  } else if (title.length < 30 || title.length > 65) {
    add("warning", "title-length", `<title> length is ${title.length} chars (target 30-60 chars for clean SERP display).`, 5, 2);
  }

  const metaTags = src.match(/<meta\b[^>]*>/gi) || [];
  let metaDesc = "";
  let robotsMeta = "";
  const ogTags = new Set();
  let hasTwitterCard = false;

  for (const tag of metaTags) {
    const name = (getAttr(tag, "name") || "").toLowerCase();
    const prop = (getAttr(tag, "property") || "").toLowerCase();
    const content = getAttr(tag, "content") || "";
    if (name === "description") metaDesc = content;
    if (name === "robots") robotsMeta = content.toLowerCase();
    if (prop.startsWith("og:") && content) ogTags.add(prop);
    if (name === "twitter:card" && content) hasTwitterCard = true;
  }

  if (!metaDesc) {
    add("error", "missing-meta-description", "Missing <meta name='description'> tag.", 12, 8);
  } else if (metaDesc.length < 110 || metaDesc.length > 165) {
    add("warning", "meta-description-length", `Meta description is ${metaDesc.length} chars (target 120-160 chars).`, 4, 2);
  }

  if (/\bnoindex\b/.test(robotsMeta)) {
    add("warning", "meta-robots-noindex", "Page contains <meta name='robots' content='...noindex...'>; verify this is intentional.", 10, 10);
  }

  // 3. Canonical & Social Meta
  const canonicalTag = (src.match(/<link\b[^>]*>/gi) || []).find(
    (t) => (getAttr(t, "rel") || "").toLowerCase() === "canonical"
  );
  const canonicalHref = canonicalTag ? getAttr(canonicalTag, "href") || "" : "";
  if (!canonicalHref) {
    add("warning", "missing-canonical", "Missing self-referencing <link rel='canonical'> tag.", 8, 4);
  } else if (!/^https?:\/\//i.test(canonicalHref)) {
    add("error", "relative-canonical", `Canonical URL "${canonicalHref}" should be an absolute https:// URL.`, 10, 4);
  }

  if (!ogTags.has("og:title") || !ogTags.has("og:description") || !ogTags.has("og:image")) {
    add("warning", "incomplete-open-graph", "Incomplete Open Graph tags (ensure og:title, og:description, og:image).", 4, 0);
  }
  if (!hasTwitterCard) {
    add("info", "missing-twitter-card", "Missing <meta name='twitter:card'> tag for social previews.", 1, 0);
  }

  // 4. Headings & Semantic Hierarchy
  const headingMatches = [...src.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
  const headings = headingMatches.map((m) => ({ level: Number(m[1]), text: stripTags(m[2]) }));
  const h1Count = headings.filter((h) => h.level === 1).length;
  if (h1Count === 0) {
    add("error", "missing-h1", "Missing primary <h1> heading.", 14, 10);
  } else if (h1Count > 1) {
    add("warning", "multiple-h1", `Found ${h1Count} <h1> headings; prefer one clear primary <h1>.`, 5, 3);
  }

  let skippedLevel = false;
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) {
      skippedLevel = true;
      break;
    }
  }
  if (skippedLevel) {
    add("warning", "skipped-heading-level", "Heading hierarchy skips levels (e.g., H1 -> H3); keep logical H1 -> H2 -> H3 order.", 4, 4);
  }

  // 5. Images (Alt & CLS dimensions)
  const imgs = src.match(/<img\b[^>]*>/gi) || [];
  const missingAlt = imgs.filter((t) => getAttr(t, "alt") === null).length;
  const missingDims = imgs.filter((t) => !getAttr(t, "width") || !getAttr(t, "height")).length;
  if (missingAlt > 0) {
    add("error", "img-missing-alt", `${missingAlt} <img> element(s) missing alt attribute.`, 8, 2);
  }
  if (missingDims > 0) {
    add("warning", "img-missing-dimensions", `${missingDims} <img> element(s) missing explicit width/height (Core Web Vitals CLS risk).`, 5, 0);
  }

  // 6. Structured Data (JSON-LD)
  const jsonLd = auditJsonLdBlocks(src);
  for (const f of jsonLd.findings) {
    add(f.severity, f.rule, f.message, f.severity === "error" ? 10 : 4, f.severity === "error" ? 12 : 5);
  }
  if (jsonLd.blockCount === 0) {
    add("warning", "missing-jsonld-schema", "No JSON-LD structured data found; add Organization/Article/Product/FAQPage schema for rich results & AI citation.", 8, 18);
  }

  // 7. Content Depth & GEO/AEO AI Citation Signals
  const bodyText = stripTags(src.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || src);
  const wordCount = bodyText ? bodyText.split(/\s+/).filter(Boolean).length : 0;
  if (wordCount < 250) {
    add("warning", "thin-content", `Page body has ~${wordCount} words (< 250); may be too thin to rank or earn AI citations.`, 8, 10);
  }

  const questionHeadings = headings.filter((h) => h.level >= 2 && (/\?$/.test(h.text) || /^(what|how|why|when|which|compare)\b/i.test(h.text))).length;
  const hasStructuredTableOrList = /<(?:table|ol|ul)\b/i.test(src);
  const hasConcreteStats = /(?:\$|€|£)\s*\d|\b\d+(?:\.\d+)?\s*(?:%|(?:x|ms|s|sec|seconds|mins|hours|days|k|m|b)\b)/i.test(bodyText);

  if (questionHeadings === 0) {
    add("info", "geo-no-question-headings", "Add question-led H2/H3 headings (What/How/Why) with direct 1-2 sentence answers for AEO/AI Overviews.", 0, 12);
  }
  if (!hasStructuredTableOrList) {
    add("info", "geo-no-tables-or-lists", "Add structured comparison tables or numbered lists so LLMs can extract clean facts.", 0, 12);
  }
  if (!hasConcreteStats) {
    add("info", "geo-no-verifiable-stats", "Include concrete, verifiable metrics or benchmarks to boost Generative Engine Optimization (GEO) citation rate.", 0, 10);
  }

  seoScore = Math.max(0, Math.min(100, seoScore));
  geoScore = Math.max(0, Math.min(100, geoScore));

  return {
    ok: !findings.some((f) => f.severity === "error"),
    seoScore,
    geoScore,
    summary: {
      titleLength: title.length,
      metaDescriptionLength: metaDesc.length,
      canonical: canonicalHref || null,
      h1Count,
      headingCount: headings.length,
      imageCount: imgs.length,
      wordCount,
      jsonLdTypes: jsonLd.types,
      questionHeadings,
      hasStructuredTableOrList,
      hasConcreteStats,
    },
    findings,
  };
}

export function auditRobotsTxt(robotsText) {
  const lines = String(robotsText || "").replace(/\r\n/g, "\n").split("\n");
  const findings = [];
  let currentAgents = [];
  let blocksAll = false;
  let hasSitemap = false;
  const blockedAiBots = new Set();

  for (const raw of lines) {
    const line = raw.split("#")[0].trim();
    if (!line) {
      currentAgents = [];
      continue;
    }
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey.trim().toLowerCase();
    const val = rest.join(":").trim();

    if (key === "user-agent") {
      currentAgents.push(val);
    } else if (key === "sitemap") {
      hasSitemap = true;
      if (!/^https?:\/\//i.test(val)) {
        findings.push({
          severity: "error",
          rule: "robots-relative-sitemap",
          message: `Sitemap directive "${val}" must be an absolute https:// URL.`,
        });
      }
    } else if (key === "disallow" && val === "/") {
      if (currentAgents.includes("*")) blocksAll = true;
      for (const bot of AI_SEARCH_BOTS) {
        if (currentAgents.some((a) => a.toLowerCase() === bot.toLowerCase())) {
          blockedAiBots.add(bot);
        }
      }
    }
  }

  if (blocksAll) {
    findings.push({
      severity: "error",
      rule: "robots-blocks-entire-site",
      message: "User-agent: * has 'Disallow: /', which blocks all search engines from crawling the site!",
    });
  }
  if (!hasSitemap) {
    findings.push({
      severity: "warning",
      rule: "robots-missing-sitemap",
      message: "No Sitemap: https://... directive declared in robots.txt.",
    });
  }
  if (blockedAiBots.size > 0) {
    findings.push({
      severity: "info",
      rule: "robots-blocks-ai-bots",
      message: `AI crawlers blocked in robots.txt (${[...blockedAiBots].join(", ")}); verify whether you want to allow OAI-SearchBot/PerplexityBot for GEO citations.`,
    });
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    hasSitemap,
    blocksAll,
    blockedAiBots: [...blockedAiBots],
    findings,
  };
}

export function auditSitemapXml(xmlText) {
  const src = String(xmlText || "");
  const findings = [];
  const hasRoot = /<(?:urlset|sitemapindex)\b/i.test(src);
  if (!hasRoot) {
    findings.push({
      severity: "error",
      rule: "sitemap-invalid-root",
      message: "XML sitemap must contain a <urlset> or <sitemapindex> root element.",
    });
  }

  const locs = [...src.matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => m[1].trim());
  if (locs.length === 0) {
    findings.push({ severity: "error", rule: "sitemap-empty", message: "Sitemap contains zero <loc> URLs." });
  }
  if (locs.length > 50000) {
    findings.push({
      severity: "error",
      rule: "sitemap-exceeds-50k-cap",
      message: `Sitemap lists ${locs.length} URLs (exceeds Google's 50,000 URL per-file cap; split with a sitemapindex).`,
    });
  }

  const invalidUrls = locs.filter((u) => !/^https?:\/\//i.test(u));
  if (invalidUrls.length > 0) {
    findings.push({
      severity: "error",
      rule: "sitemap-non-absolute-url",
      message: `${invalidUrls.length} <loc> URL(s) are not absolute http(s):// URLs.`,
    });
  }

  const uniqueCount = new Set(locs).size;
  if (uniqueCount < locs.length) {
    findings.push({
      severity: "warning",
      rule: "sitemap-duplicate-urls",
      message: `Found ${locs.length - uniqueCount} duplicate <loc> entries in sitemap.`,
    });
  }

  const lastmods = [...src.matchAll(/<lastmod>\s*([\s\S]*?)\s*<\/lastmod>/gi)].map((m) => m[1].trim());
  const badDates = lastmods.filter((d) => !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2}))?$/.test(d));
  if (badDates.length > 0) {
    findings.push({
      severity: "warning",
      rule: "sitemap-invalid-lastmod",
      message: `${badDates.length} <lastmod> value(s) are not valid ISO-8601 dates (YYYY-MM-DD).`,
    });
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    urlCount: locs.length,
    uniqueUrlCount: uniqueCount,
    findings,
  };
}

export function auditLlmsTxt(mdText) {
  const src = String(mdText || "");
  const findings = [];
  const hasH1 = /^#\s+\S+/m.test(src);
  const hasSummaryQuote = /^>\s+\S+/m.test(src);
  const h2Count = (src.match(/^##\s+\S+/gm) || []).length;
  const linkCount = (src.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;
  const bytes = Buffer.byteLength(src, "utf8");

  if (!hasH1) {
    findings.push({ severity: "error", rule: "llmstxt-missing-h1", message: "llms.txt must start with an H1 brand/project title (# Name)." });
  }
  if (!hasSummaryQuote) {
    findings.push({ severity: "warning", rule: "llmstxt-missing-blockquote", message: "Include a concise '> ...' blockquote summary right under the H1 for LLM context." });
  }
  if (h2Count === 0 || linkCount === 0) {
    findings.push({ severity: "warning", rule: "llmstxt-missing-sections-or-links", message: "Add H2 sections (## Docs, ## Guides) with absolute Markdown links [Title](https://...)." });
  }
  if (bytes > 100 * 1024) {
    findings.push({ severity: "warning", rule: "llmstxt-oversized", message: `llms.txt is ${Math.round(bytes / 1024)} KB (> 100 KB); keep llms.txt concise and move full docs to llms-full.txt.` });
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    hasH1,
    hasSummaryQuote,
    h2Count,
    linkCount,
    bytes,
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log(
      "Usage: node audit-seo-geo.mjs [--html page.html] [--robots robots.txt] [--sitemap sitemap.xml] [--llms llms.txt]"
    );
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const output = {};
  let failed = false;

  const htmlFile = getArg("--html");
  if (htmlFile) {
    output.html = auditHtmlSeoGeo(fs.readFileSync(path.resolve(htmlFile), "utf8"));
    if (!output.html.ok) failed = true;
  }
  const robotsFile = getArg("--robots");
  if (robotsFile) {
    output.robots = auditRobotsTxt(fs.readFileSync(path.resolve(robotsFile), "utf8"));
    if (!output.robots.ok) failed = true;
  }
  const sitemapFile = getArg("--sitemap");
  if (sitemapFile) {
    output.sitemap = auditSitemapXml(fs.readFileSync(path.resolve(sitemapFile), "utf8"));
    if (!output.sitemap.ok) failed = true;
  }
  const llmsFile = getArg("--llms");
  if (llmsFile) {
    output.llmsTxt = auditLlmsTxt(fs.readFileSync(path.resolve(llmsFile), "utf8"));
    if (!output.llmsTxt.ok) failed = true;
  }

  console.log(JSON.stringify(output, null, 2));
  if (failed) process.exit(1);
}
