#!/usr/bin/env node
/**
 * Offline WCAG 2.2 relative luminance & contrast checker for
 * premium-frontend-designer (zero external dependencies, zero network calls).
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

export function parseHexColor(hex) {
  const clean = String(hex).trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  throw new Error(`Invalid hex color "${hex}". Use #RGB or #RRGGBB.`);
}

function linearizeChannel(channel255) {
  const s = channel255 / 255;
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex) {
  const [r, g, b] = parseHexColor(hex);
  return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
}

export function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return {
    fg: fgHex,
    bg: bgHex,
    ratio: +ratio.toFixed(2),
    aaNormalText: ratio >= 4.5,
    aaLargeOrUi: ratio >= 3.0,
    aaaNormalText: ratio >= 7.0,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const fgIdx = args.indexOf("--fg");
  const bgIdx = args.indexOf("--bg");
  if (fgIdx === -1 || bgIdx === -1 || !args[fgIdx + 1] || !args[bgIdx + 1]) {
    console.log("Usage: node check-contrast.mjs --fg #0f172a --bg #ffffff");
    process.exit(0);
  }
  console.log(JSON.stringify(contrastRatio(args[fgIdx + 1], args[bgIdx + 1]), null, 2));
}
