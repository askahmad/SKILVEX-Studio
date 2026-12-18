# Interactive 3D & Scroll Experience Blueprint

- **Experience Archetype:** `<3D Product Showcase | Spatial Hero | Scroll Story>`
- **Rendering Stack:** `Three.js WebGPURenderer + TSL (WebGL2 fallback) | R3F v9 | Native CSS Scroll-Driven`

## 1. Adaptive 3-Tier Delivery Matrix
| Tier | Target Device / Condition | Rendering & Motion Strategy |
| :--- | :--- | :--- |
| **Tier 3** | Desktop WebGPU (`dpr <= 2`) | Full TSL materials, `RenderPipeline`, smooth 3D scroll spline |
| **Tier 2** | Mobile / WebGL2 (`dpr <= 1.5`) | Reduced post-FX, LOD Meshopt/KTX2 assets, `<= 50` draw calls |
| **Tier 1** | `prefers-reduced-motion` / Low-GPU | Art-directed static hero poster + instant semantic scroll |

## 2. Scroll Beat Storyboard (`0.00 -> 1.00`)
| Scroll Range | Semantic DOM Beat | Camera / 3D State | Native CSS / Transition Effect |
| :--- | :--- | :--- | :--- |
| `0.00 - 0.25` | Hero Headline + CTA | Establishing wide orbit | Initial paint (poster -> 3D hydrate) |
| `0.25 - 0.65` | Feature Deep-Dive | Spline fly-in + TSL highlight | `animation-timeline: view()` card reveals |
| `0.65 - 1.00` | Specs + Final CTA | Exploded/detail angle | `@container scroll-state(stuck: top)` nav |

## 3. GPU & Payload Budget Verification
- **Draw Calls:** `<actual / budget>`
- **Triangles:** `<actual / budget>`
- **Textures (KTX2 vs Raw):** `<count, estimated VRAM MB>`
- **Verified in Session vs Requires Device Profiling:**
