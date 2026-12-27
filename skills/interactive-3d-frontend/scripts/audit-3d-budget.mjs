import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const TIER_LIMITS = {
  desktop: { drawCalls: 100, triangles: 300_000, vramMb: 128, payloadMb: 3.0, dpr: 2.0 },
  mobile: { drawCalls: 50, triangles: 100_000, vramMb: 48, payloadMb: 1.5, dpr: 1.5 },
};

export function auditSceneBudget({
  tier = "desktop",
  drawCalls = 0,
  triangles = 0,
  payloadMb = 0,
  dpr = 1,
  textures = [],
} = {}) {
  const limits = TIER_LIMITS[tier] || TIER_LIMITS.desktop;
  const findings = [];

  let estimatedVramMb = 0;
  let uncompressedCount = 0;

  for (const tex of textures) {
    const w = Number(tex.width || 1024);
    const h = Number(tex.height || 1024);
    const format = String(tex.format || "png").toLowerCase();
    const isCompressed = format === "ktx2" || format === "basis";
    // Uncompressed RGBA8 = 4 bytes/px (+33% mipmaps); KTX2/ETC1S/UASTC averages ~0.25x-0.5x GPU footprint
    const rawMb = (w * h * 4 * 1.33) / (1024 * 1024);
    estimatedVramMb += isCompressed ? rawMb * 0.25 : rawMb;

    if (!isCompressed) {
      uncompressedCount++;
      if (w >= 2048 || h >= 2048) {
        findings.push({
          severity: "error",
          rule: "uncompressed-high-res-texture",
          message: `Texture "${tex.name || "unnamed"}" (${w}x${h} ${format}) is uncompressed; transcode to KTX2 (Basis Universal).`,
        });
      }
    }
  }

  estimatedVramMb = +estimatedVramMb.toFixed(2);

  if (drawCalls > limits.drawCalls) {
    findings.push({
      severity: "error",
      rule: "draw-call-budget-exceeded",
      message: `Draw calls (${drawCalls}) exceed ${tier} budget (${limits.drawCalls}); batch meshes or use InstancedMesh.`,
    });
  }

  if (triangles > limits.triangles) {
    findings.push({
      severity: "error",
      rule: "triangle-budget-exceeded",
      message: `Triangles (${triangles}) exceed ${tier} budget (${limits.triangles}); apply Meshopt/Draco LOD simplification.`,
    });
  }

  if (estimatedVramMb > limits.vramMb) {
    findings.push({
      severity: "error",
      rule: "vram-budget-exceeded",
      message: `Estimated texture VRAM (${estimatedVramMb} MB) exceeds ${tier} budget (${limits.vramMb} MB).`,
    });
  }

  if (payloadMb > limits.payloadMb) {
    findings.push({
      severity: "warning",
      rule: "payload-budget-exceeded",
      message: `Initial 3D payload (${payloadMb} MB) exceeds ${tier} budget (${limits.payloadMb} MB); lazy-hydrate behind hero poster.`,
    });
  }

  if (dpr > limits.dpr) {
    findings.push({
      severity: "error",
      rule: "excessive-dpr",
      message: `Device pixel ratio (${dpr}) exceeds ${tier} cap (${limits.dpr}).`,
    });
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    tier,
    estimatedVramMb,
    uncompressedTextureCount: uncompressedCount,
    limits,
    findings,
  };
}

export function audit3dSourceCode(sourceText = "") {
  const findings = [];

  const importsCoreThree = /from\s+["']three["']/.test(sourceText);
  const importsWebgpuThree = /from\s+["']three\/webgpu["']/.test(sourceText);
  if (importsCoreThree && importsWebgpuThree) {
    findings.push({
      severity: "error",
      rule: "mixed-three-webgpu-imports",
      message: "Do not mix imports from 'three' and 'three/webgpu' in the same module; import consistently from 'three/webgpu'.",
    });
  }

  const usesWebgpuRenderer = /\bWebGPURenderer\b/.test(sourceText);
  if (usesWebgpuRenderer && !/\.init\s*\(/.test(sourceText)) {
    findings.push({
      severity: "error",
      rule: "missing-webgpu-init",
      message: "WebGPURenderer requires awaiting renderer.init() before rendering.",
    });
  }

  if (usesWebgpuRenderer && /\b(ShaderMaterial|RawShaderMaterial|onBeforeCompile|EffectComposer)\b/.test(sourceText)) {
    findings.push({
      severity: "error",
      rule: "legacy-webgl-api-with-webgpu",
      message: "WebGPURenderer does not support legacy ShaderMaterial, onBeforeCompile, or EffectComposer; use TSL (*NodeMaterial) and RenderPipeline.",
    });
  }

  if (/useFrame\s*\([^)]*\)\s*=>\s*\{[\s\S]*?\bnew\s+(?:THREE\.)?(?:Vector[234]|Matrix[34]|Color)\b/.test(sourceText)) {
    findings.push({
      severity: "warning",
      rule: "allocation-inside-useframe",
      message: "Avoid allocating Vector/Matrix/Color objects inside useFrame; hoist scratch instances outside the render loop.",
    });
  }

  if (/\bnew\s+(?:THREE\.)?\w*(?:Geometry|Material|RenderTarget)\b/.test(sourceText) && !/\.dispose\s*\(/.test(sourceText)) {
    findings.push({
      severity: "warning",
      rule: "missing-gpu-dispose",
      message: "Manual GPU resources allocated without a visible .dispose() cleanup call.",
    });
  }

  if (/animation-timeline\s*:/.test(sourceText) && !/prefers-reduced-motion/.test(sourceText)) {
    findings.push({
      severity: "warning",
      rule: "missing-reduced-motion-guard",
      message: "CSS scroll-driven animation-timeline detected without a prefers-reduced-motion media query guard.",
    });
  }

  if (/\bScrollTrigger\b/.test(sourceText) && !/\bgsap\.(?:context|matchMedia)\s*\(/.test(sourceText)) {
    findings.push({
      severity: "warning",
      rule: "gsap-missing-context-cleanup",
      message: "GSAP ScrollTrigger detected without gsap.context() or gsap.matchMedia() cleanup/reduced-motion guard.",
    });
  }

  if (/useFrame\s*\([^)]*\)\s*=>\s*\{[\s\S]*?\bset[A-Z]\w*\s*\(/.test(sourceText)) {
    findings.push({
      severity: "error",
      rule: "react-setstate-inside-useframe",
      message: "Do not call React setState inside useFrame (60fps re-render storm); mutate refs/uniforms directly.",
    });
  }

  return {
    ok: !findings.some((f) => f.severity === "error"),
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help")) {
    console.log("Usage: node audit-3d-budget.mjs [--budget scene.json] [--code Scene.tsx]");
    process.exit(0);
  }
  const getArg = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const output = {};
  let failed = false;

  const budgetFile = getArg("--budget");
  if (budgetFile) {
    output.budget = auditSceneBudget(JSON.parse(fs.readFileSync(path.resolve(budgetFile), "utf8")));
    if (!output.budget.ok) failed = true;
  }

  const codeFile = getArg("--code");
  if (codeFile) {
    output.code = audit3dSourceCode(fs.readFileSync(path.resolve(codeFile), "utf8"));
    if (!output.code.ok) failed = true;
  }

  console.log(JSON.stringify(output, null, 2));
  if (failed) process.exit(1);
}
