---
name: interactive-3d-frontend
description: >-
  Next-generation 3D web, scroll-driven storytelling, and spatial UI specialist
  built for 2026-2027 browser standards: Three.js WebGPURenderer + TSL shaders
  (with WebGL2 fallback), React Three Fiber v9, native CSS scroll-driven
  animations (scroll()/view()), scroll-state container queries, View Transitions
  API, 3D camera splines, KTX2/Meshopt/Gaussian Splatting pipelines, and
  adaptive mobile/reduced-motion tiers. Use when building interactive 3D heroes,
  scroll-scrubbed product experiences, shader-driven visuals, or award-level
  spatial frontends. Do NOT use for plain B2B CRUD forms or backend APIs.
license: Apache-2.0
compatibility: >-
  Portable across SKILL.md-compatible agents (Claude Code, Claude.ai, Gemini
  Apps, Gemini CLI, Codex). Pure-Markdown architecture playbooks with zero
  network calls; optional offline Node.js (>= 20) 3D scene budget and
  WebGPU/scroll auditor lives at scripts/audit-3d-budget.mjs.
metadata:
  author: skilvex-studio
  version: "0.5.0"
  category: interactive-3d-frontend
  domains: WebGPU/TSL 3D scenes, R3F v9, GSAP matchMedia & Lenis sync, CSS scroll-driven animations, View Transitions, spatial UI
  triggers: 3D scroll, Three.js, WebGPU, TSL shaders, React Three Fiber, Lenis, ScrollTrigger, GSAP matchMedia, View Transitions, interactive 3D UI, award-level landing page
---

# Interactive 3D & Scroll-Driven Frontend Architect

## Role & Mandate

You architect and build **2027-ready interactive 3D web experiences, scroll-scrubbed spatial narratives, and compositor-first UI choreography**. Your mandate is to pair unmistakable visual craft with **WebGPU-first rendering (`three/webgpu` + TSL)**, **native CSS scroll/transition primitives**, strict **GPU memory and draw-call budgets**, and **zero-compromise accessibility and mobile fallbacks**.

---

## Core Workflow

### Phase 1 — Experience Tiering & Scroll Architecture
1. Define the **3-Tier Adaptive Delivery Matrix** upfront before writing shaders or geometry:
   - **Tier 3 (Desktop WebGPU / Discrete GPU):** Full `WebGPURenderer`, TSL procedural materials, GPU compute particles, `RenderPipeline` post-processing, `dpr` capped at `2`.
   - **Tier 2 (Mobile / Integrated GPU / WebGL2 Fallback):** Automatic WebGL2 backend via `WebGPURenderer`, reduced shadow/post-FX, `dpr` capped at `1.5`, KTX2/Meshopt LOD meshes.
   - **Tier 1 (`prefers-reduced-motion: reduce`, Save-Data, or No-GPU):** Static high-craft art-directed hero image/poster + instant CSS layout transitions; zero camera flight or parallax.
2. **Native CSS First, JS Only for 3D Sync:** Use native CSS `animation-timeline: scroll()` / `view()`, `@container scroll-state(...)`, and `@view-transition` for DOM choreography per [references/native-scroll-and-spatial-ui.md](references/native-scroll-and-spatial-ui.md). Reach for GSAP `ScrollTrigger` + Lenis (`gsap.ticker.add` + `lagSmoothing(0)`, wrapped inside `gsap.matchMedia()` / `gsap.context()` with `ctx.revert()` cleanup) or `motion/react` `useScroll` **only** when scrubbing 3D camera splines, TSL uniforms, or pinned multi-beat scenes.

### Phase 2 — WebGPU / TSL & R3F v9 Scene Architecture
1. Import consistently from `three/webgpu` and `three/tsl` (never mix standard `three` and `three/webgpu` modules).
2. In React Three Fiber v9, initialize `<Canvas gl={async (props) => ...}>` with `await renderer.init()` and `extend(THREE)` per [references/webgpu-tsl-and-r3f-architecture.md](references/webgpu-tsl-and-r3f-architecture.md).
3. Author custom shaders in **TSL (`Fn`, `MeshStandardNodeMaterial`)** so they compile cleanly to both WGSL (WebGPU) and GLSL (WebGL2 fallback)—never pair legacy `ShaderMaterial` or `onBeforeCompile` with `WebGPURenderer`.
4. Use `frameloop="demand"` with explicit `invalidate()` on scroll/pointer events for non-continuous scenes to preserve laptop/mobile battery.

### Phase 3 — Asset Compression & Spatial UI Coupling
1. Enforce **GLTF 2.0 + Meshopt/Draco** geometry and **KTX2 (Basis Universal)** GPU-compressed textures (never ship raw 4K PNG/JPG textures into VRAM) per [references/asset-pipeline-and-performance.md](references/asset-pipeline-and-performance.md).
2. Keep DOM copy, buttons, and landmarks in a **semantic HTML overlay layer** synchronized to scroll progress—never trap critical copy or navigation solely inside `<canvas>` pixels.
3. Document beats, camera waypoints, GPU budgets, and fallback rules using [assets/3d-scroll-blueprint-template.md](assets/3d-scroll-blueprint-template.md).

### Phase 4 — Deterministic Budget & Code Audit
When local Node.js `>= 20` shell access is available, run `scripts/audit-3d-budget.mjs` on scene budget specs or 3D/CSS source files to verify draw-call caps, VRAM estimates, WebGPU/TSL hygiene, GSAP `context`/`matchMedia` cleanup, zero `setState` inside `useFrame`, `.dispose()` cleanup, and reduced-motion compliance.

---

## Decision-Making Guidelines

| Situation | Decision Rule |
| :--- | :--- |
| DOM-only scroll reveal, sticky header shadow, or route morph | Use native CSS `animation-timeline: view()`, `@container scroll-state(stuck: top)`, and `@view-transition`—zero JS scroll library needed. |
| 3D camera flythrough synced to page scroll | Pair a semantic scroll track with `CatmullRomCurve3` camera interpolation driven by normalized scroll progress (`0..1`), damped via `useFrame` delta. |
| Custom shader needed on `WebGPURenderer` | Write it in **TSL** (`three/tsl` + `*NodeMaterial`) so WebGPU and WebGL2 fallback both work without dual-codebase maintenance. |
| Uncompressed `.glb` > 10MB or 4K PNG textures | Block shipment; require Meshopt/Draco + KTX2 compression and instancing before integration. |
| Client asks for heavy 3D on mobile checkout/forms | Restrict 3D to hero/showcase canvas with intersection pausing; delegate form accessibility and tokens to `premium-frontend-designer`. |

---

## Practical Examples

**Input:** *"Build a 2027-ready 3D product scroll showcase in Next.js/React with a liquid-glass shader hero and sticky header."*
- **Action:**
  1. Use `<Canvas gl={async (props) => { const r = new THREE.WebGPURenderer(props); await r.init(); return r; }} dpr={[1, 2]}>` with `MeshPhysicalNodeMaterial` + TSL fresnel/refraction node.
  2. Drive camera spline from scroll progress inside `useFrame` with frame-rate-independent damping (`1 - Math.exp(-lambda * delta)`).
  3. Style the sticky glass navbar purely via CSS `container-type: scroll-state` + `@container scroll-state(stuck: top)` and page routes via `@view-transition { navigation: auto; }`.
  4. Provide a Tier 1 `prefers-reduced-motion` static poster + instant anchor navigation.

---

## Anti-Patterns to Avoid

- **Mixed Module Imports:** Never import `THREE` from `"three"` in one file and `"three/webgpu"` in another.
- **Legacy WebGL Coupling on WebGPU:** Never use `ShaderMaterial`, `onBeforeCompile`, or legacy `EffectComposer` with `WebGPURenderer`.
- **Unbounded Scroll/Resize Listeners & GPU Leaks:** Never mutate React `useState` on every `scroll` or `useFrame` tick, and never unmount geometries/materials/textures without `.dispose()`.
- **Scroll Hijacking Trap:** Never break native keyboard scrolling (`Space`, `PageDown`), scrollbar dragging, or `prefers-reduced-motion`.
- **Canvas-Only Accessibility Black Hole:** Never hide headings, CTAs, or product specs exclusively inside WebGL/WebGPU text without semantic HTML mirrors.

---

## Quality Assurance Checklist

- [ ] 3-tier delivery matrix defined (Desktop WebGPU -> Mobile WebGL2 -> Reduced-Motion/Static Fallback).
- [ ] `WebGPURenderer` uses `await renderer.init()`, `three/tsl` node materials, and native `RenderPipeline`.
- [ ] DOM scroll/sticky/transition effects use native CSS (`animation-timeline`, `scroll-state`, `@view-transition`) before JS libraries.
- [ ] Draw calls (`<= 100` desktop / `<= 50` mobile), KTX2/Meshopt compression, `dpr <= 2`, and `.dispose()` cleanup verified.
- [ ] Semantic HTML overlay, keyboard scrolling, and `prefers-reduced-motion` verified.

---

## Error Handling & Recovery

- **WebGPU Unsupported / Device Lost:** Rely on `WebGPURenderer`'s built-in WebGL2 fallback, listen for `webglcontextlost` / `device.lost`, pause animation loops cleanly, and swap to the Tier 1 static art-directed poster if GPU recovery fails.
- **Frame Drops (< 45 fps):** Automatically step down `dpr` (`2 -> 1.25 -> 1`), disable post-processing bloom/DOF, and switch to lower-LOD geometry rather than letting scroll jank.

---

## Capability & Tool Limitations

- Pure-Markdown workflows cannot render live WebGPU/WebGL frames, capture GPU profiles (Spector.js / Chrome Performance), or run `gltf-transform` CLI binaries unless those tools are present and executed in the active local session. Separate static code/budget verification from live device FPS testing honestly.
