# Remotion & FFmpeg Production Code Recipes

Distilled from official `remotion-dev/skills` rules and `remotion-ffmpeg-skill` architecture: **`ffmpeg` measures & delivers, Remotion draws complex UI & spring motion, `ffmpeg` checks the final MP4.**

---

## 1. Remotion Rules (Zero Render Bugs)

1. **Never Use CSS Transitions or `@keyframes`:** Headless Chromium renders frame-by-frame. Drive every property with `useCurrentFrame()`, `useVideoConfig()`, `interpolate()` (always clamp `extrapolateLeft`/`extrapolateRight`), and `spring()`.
2. **Official `Caption[]` Whitespace Rule:** Keep leading spaces on words after index 0 and render inside `whiteSpace: "pre"` so word-level highlights never collapse into one merged string.
3. **Load Fonts Explicitly Before Rendering:** Use `@remotion/google-fonts/<Font>` or `staticFile()` + `@font-face` (`delayRender` / `continueRender`) so export matches preview pixel-for-pixel.
4. **Use `<TransitionSeries>` Over Manual Opacity Hacks:** Combine `<TransitionSeries.Sequence>` with `slide()`, `fade()`, or `wipe()` and `springTiming()` / `linearTiming()`. Place light-leaks/flashes inside `<TransitionSeries.Overlay>` so scene durations stay accurate.

### Ready-to-Use Kinetic Caption Component (`KineticCaptions.tsx`)
Consumes the `captions.json` emitted by `scripts/generate-kinetic-captions.mjs --remotion captions.json`:

```tsx
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";

type Token = { text: string; fromMs: number; toMs: number; isPivot?: boolean };
type Page = { text: string; startMs: number; endMs: number; tokens: Token[] };

export const KineticCaptions: React.FC<{
  pages: Page[];
  fontFamily: string;
  accentColor?: string;
  pivotColor?: string;
  bottomMarginPx?: number;
  rightMarginPx?: number;
  rtl?: boolean;
}> = ({
  pages,
  fontFamily,
  accentColor = "#FACC15",
  pivotColor = "#4ADE80",
  bottomMarginPx = 480,
  rightMarginPx = 140,
  rtl = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  const page = pages.find((p) => currentMs >= p.startMs && currentMs < p.endMs);
  if (!page) return null;

  const pageStartFrame = Math.round((page.startMs / 1000) * fps);
  const pop = spring({
    frame: Math.max(0, frame - pageStartFrame),
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.7 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingLeft: 70,
        paddingRight: rightMarginPx,
        paddingBottom: bottomMarginPx,
        pointerEvents: "none",
      }}
    >
      <div
        dir={rtl ? "rtl" : "ltr"}
        style={{
          fontFamily,
          fontSize: rtl ? 62 : 76,
          fontWeight: 900,
          lineHeight: rtl ? 1.65 : 1.08,
          textAlign: "center",
          whiteSpace: "pre-wrap",
          transform: rtl ? "none" : `scale(${0.92 + pop * 0.08})`,
          textShadow: "0 6px 24px rgba(0,0,0,0.65)",
        }}
      >
        {page.tokens.map((tok, i) => {
          const active = currentMs >= tok.fromMs && currentMs < tok.toMs;
          const color = active ? (tok.isPivot ? pivotColor : accentColor) : tok.isPivot ? pivotColor : "#FFFFFF";
          return (
            <span
              key={`${page.startMs}-${i}`}
              style={{
                display: "inline-block",
                color,
                whiteSpace: "pre",
                transform: active && !rtl ? "scale(1.08)" : "scale(1)",
              }}
            >
              {tok.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
```

### Audio Ducking Pattern (`<Audio>` in Remotion)
```tsx
<Audio
  src={staticFile("bg-music.wav")}
  volume={(f) => (isVoiceActiveAtFrame(f) ? 0.1 : 0.28)}
/>
```
Keep SFX tracks (`whoosh.wav`, `pop.wav`) inside `<Sequence from={cutFrame}>` at `volume={0.22}` to `0.35` so voice stays effortlessly dominant.

---

## 2. 3-Layer Text-Behind-Subject Stack (Remotion / FFmpeg)

```text
Layer 3 (top)    -> Foreground subject alpha matte (WebM VP9 alpha / ProRes 4444 / PNG seq)
Layer 2 (middle) -> Oversized kinetic hook headline (>= 70% letter visibility outside head)
Layer 1 (base)   -> Original graded talking-head footage
```

Verify frame-by-frame edge halos around hair/shoulders at high motion beats; feather mask `1–2px` slightly if edges look crunchy.

---

## 3. Battle-Tested FFmpeg Gotchas

| Trap | Fix |
| :--- | :--- |
| Windows `ass=C:\dir\subs.ass` fails | Use `ass='C\:/dir/subs.ass'` (forward slashes + escaped colon inside single quotes) |
| Exported MP4 won't play in QuickTime/iOS/WhatsApp | Always pass `-pix_fmt yuv420p -c:v libx264 -profile:v high -movflags +faststart` |
| Audio clicks at jump cuts | Add `15ms` `afade=t=in/out` on every trimmed segment before `concat` |
| Variable Frame Rate (VFR) phone clip drifts sync | Re-encode with explicit constant `fps=30` (or `60`) inside the filtergraph and `-ar 48000` |
| HDR iPhone clip looks blown out / grey | Check `ffprobe color_transfer`; apply `zscale` + `tonemap=hable` to `bt709` |
