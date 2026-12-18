# 3D Asset Pipeline, Gaussian Splatting & Performance Budgets

## 1. Hard Real-Time Performance Budgets

| Metric | Desktop Target (Tier 3) | Mobile Target (Tier 2) | Why It Matters |
| :--- | :--- | :--- | :--- |
| **Draw Calls** | `<= 100` | `<= 50` | CPU submission overhead bottlenecks mobile frames |
| **Visible Triangles** | `<= 300k` | `<= 100k` | Vertex shading & overdraw drain battery rapidly |
| **Texture VRAM** | `<= 128 MB` | `<= 48 MB` | Exceeding mobile Safari/Chrome VRAM crashes the tab |
| **Initial 3D Payload** | `<= 3 MB` | `<= 1.5 MB` | Protects LCP and mobile cellular startup time |
| **Pixel Ratio (`dpr`)** | `<= 2.0` | `<= 1.5` | `dpr: 3` renders 9x pixels with negligible visual gain |

## 2. Mandatory Compression & Batching Pipeline

- **Geometry:** Export GLTF 2.0 (`.glb`) compressed with **Meshopt** (fast decode, ideal for animation/morph targets) or **Draco** (smallest static meshes).
- **Textures:** Transcode all PBR maps (`albedo`, `normal`, `roughness/metalness`) to **KTX2 (Basis Universal / UASTC / ETC1S)** so they stay compressed inside GPU VRAM—a single uncompressed 4K RGBA PNG consumes `64 MB` of VRAM (`4096 × 4096 × 4`).
- **Batching:** Merge static meshes sharing a material, or use `InstancedMesh` / `BatchedMesh` for repeated props, particles, and foliage.
- **Lazy Hydration:** Load above-the-fold hero poster immediately (protecting `LCP <= 2.5s`), then dynamically import the 3D bundle (`next/dynamic` with `ssr: false` or `React.lazy`) once interactive.

## 3. 3D Gaussian Splatting (`.spz` / `.splat`) Guidelines

- Prefer compressed formats (`.spz` / quantized `.ksplat`) over raw `.ply` (often 10x–20x smaller).
- Cap splat counts (`<= 500k` desktop, `<= 150k` mobile) and render a static fallback frame if GPU sort latency exceeds `8ms`.
- Never load full-scene Gaussian splats before above-the-fold typography and primary CTA are painted.
