# WebGPU, TSL & React Three Fiber v9 Architecture

## 1. Async WebGPURenderer Initialization (R3F v9)

Always import from `three/webgpu` and `three/tsl` consistently—mixing standard `three` with `three/webgpu` causes prototype and material mismatches.

```tsx
import * as THREE from "three/webgpu";
import { Canvas, extend } from "@react-three/fiber";

extend(THREE);

export function SceneCanvas({ children }: { children: React.ReactNode }) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={async (props) => {
        const renderer = new THREE.WebGPURenderer({
          ...props,
          antialias: true,
          powerPreference: "high-performance",
        });
        await renderer.init();
        return renderer;
      }}
    >
      {children}
    </Canvas>
  );
}
```

- Check active backend after init with `renderer.backend.isWebGPUBackend` (automatic WebGL2 fallback runs the same TSL node graphs transparently).
- Pause rendering when canvas leaves the viewport (`IntersectionObserver`) or use `frameloop="demand"` with `invalidate()` on scroll/pointer changes.

## 2. Three Shading Language (TSL) vs Legacy GLSL

`WebGPURenderer` does not support `ShaderMaterial`, `RawShaderMaterial`, or `onBeforeCompile`. Compose shaders with TSL node blocks so Three.js compiles to WGSL (WebGPU) and GLSL (WebGL2 fallback):

```tsx
import { color, Fn, mix, positionLocal, sin, time, uv } from "three/tsl";

const iridescentNode = Fn(() => {
  const wave = sin(uv().x.mul(8).add(time.mul(1.5))).mul(0.5).add(0.5);
  return mix(color("#38bdf8"), color("#a855f7"), wave);
})();
```

Attach TSL outputs to `*NodeMaterial` classes (`MeshStandardNodeMaterial`, `MeshPhysicalNodeMaterial`).

## 3. Native Post-Processing & GPU Compute

- **Post-Processing:** Use Three.js `RenderPipeline` (`pass(scene, camera)` + TSL effect nodes like bloom/LUT/vignette) rather than legacy WebGL `EffectComposer`.
- **Compute Shaders:** Store particle/fluid simulation state in `instancedArray` storage buffers and execute `renderer.compute(computeNode)` inside `useFrame` prior to rendering—never read GPU buffers back to CPU every frame.

## 4. Zero-Leak Frame Loop & Disposal Hygiene

- Never allocate `new THREE.Vector3()`, `new THREE.Matrix4()`, or call React `setState` inside `useFrame`. Reuse module-scoped scratch vectors and mutate refs directly.
- Use frame-rate-independent exponential damping (`THREE.MathUtils.damp(current, target, lambda, delta)`) so 60Hz, 120Hz ProMotion, and 144Hz monitors feel identical.
- On unmount, explicitly call `.dispose()` on manually created `BufferGeometry`, `Material`, `Texture`, and `RenderTarget` instances.
