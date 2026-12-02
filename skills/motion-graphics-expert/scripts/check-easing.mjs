#!/usr/bin/env node
/**
 * Offline easing validation, frame-count conversion, and CSS compositor guard
 * for motion-graphics-expert (zero dependencies, zero network calls).
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

const LAYOUT_THRASHING_PROPS = new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  "margin",
  "padding",
  "font-size",
  "border-width",
]);

export function checkMotionSpec({
  enterMs,
  exitMs,
  bezier = [0.22, 1, 0.36, 1],
  fps = 30,
  properties = ["transform", "opacity"],
}) {
  const issues = [];
  if (!Array.isArray(bezier) || bezier.length !== 4 || bezier.some((n) => !Number.isFinite(n))) {
    issues.push("Cubic-bezier must provide 4 numeric control points [x1, y1, x2, y2].");
  } else {
    if (bezier[0] < 0 || bezier[0] > 1 || bezier[2] < 0 || bezier[2] > 1) {
      issues.push("Cubic-bezier x1 and x2 must be in [0, 1].");
    }
  }

  if (enterMs !== undefined && exitMs !== undefined && exitMs > enterMs) {
    issues.push(`Asymmetric timing violated: exitMs (${exitMs}) should be shorter than enterMs (${enterMs}).`);
  }

  const badProps = properties.filter((p) => LAYOUT_THRASHING_PROPS.has(String(p).trim().toLowerCase()));
  if (badProps.length > 0) {
    issues.push(`Non-composited layout-thrashing CSS properties detected: ${badProps.join(", ")}. Prefer transform/opacity.`);
  }

  return {
    valid: issues.length === 0,
    issues,
    fps,
    enterFrames: enterMs !== undefined ? Math.max(1, Math.round((enterMs / 1000) * fps)) : null,
    exitFrames: exitMs !== undefined ? Math.max(1, Math.round((exitMs / 1000) * fps)) : null,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log("Usage: node check-easing.mjs --enter 280 --exit 160 --fps 30 --props transform,opacity");
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const res = checkMotionSpec({
    enterMs: getArg("--enter") ? Number(getArg("--enter")) : 280,
    exitMs: getArg("--exit") ? Number(getArg("--exit")) : 160,
    fps: getArg("--fps") ? Number(getArg("--fps")) : 30,
    properties: (getArg("--props") || "transform,opacity").split(","),
  });
  console.log(JSON.stringify(res, null, 2));
  if (!res.valid) process.exit(1);
}
