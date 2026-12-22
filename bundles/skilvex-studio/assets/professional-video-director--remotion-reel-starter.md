# Remotion `9:16` Reel Starter Pack (Drop-In TSX)

Ready-to-paste starter files wired to the JSON outputs of `scripts/generate-kinetic-captions.mjs --remotion captions.json` and `scripts/plan-video-edit.mjs --write-plan plan.json`. Zero CSS transitions — strictly frame-driven (`useCurrentFrame`, `spring`, `interpolate`).

---

## 1. `src/Root.tsx`
```tsx
import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import captionsData from "../public/captions.json";

export const RemotionRoot: React.FC = () => {
  const lastMs = captionsData.pages[captionsData.pages.length - 1]?.endMs ?? 15000;
  const fps = 30;
  return (
    <Composition
      id="ProReel"
      component={Reel}
      durationInFrames={Math.max(30, Math.ceil((lastMs / 1000) * fps) + 15)}
      fps={fps}
      width={1080}
      height={1920}
      defaultProps={{
        videoSrc: "edited.mp4",
        musicSrc: null as string | null,
      }}
    />
  );
};
```

## 2. `src/ProgressBar.tsx`
```tsx
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const ProgressBar: React.FC<{ color?: string; topPx?: number }> = ({
  color = "#FACC15",
  topPx = 224, // Clears top 220px Reels/Shorts UI zone
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ position: "absolute", top: topPx, left: 40, right: 40, height: 6, borderRadius: 99, background: "rgba(255,255,255,0.22)" }}>
      <div style={{ width: `${progress}%`, height: "100%", borderRadius: 99, background: color }} />
    </div>
  );
};
```

## 3. `src/Reel.tsx`
```tsx
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile } from "remotion";
import captionsData from "../public/captions.json";
import { KineticCaptions } from "./KineticCaptions";
import { ProgressBar } from "./ProgressBar";

export const Reel: React.FC<{ videoSrc: string; musicSrc: string | null }> = ({ videoSrc, musicSrc }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo src={staticFile(videoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <ProgressBar />
      <KineticCaptions
        pages={captionsData.pages}
        fontFamily={captionsData.fontFamily}
        rtl={captionsData.rtl}
        bottomMarginPx={captionsData.safeZones.marginBottom}
        rightMarginPx={captionsData.safeZones.marginRight}
      />
      {musicSrc && (
        <Audio
          src={staticFile(musicSrc)}
          loop
          volume={() => 0.1} // Keep music subtle beneath dialogue
        />
      )}
    </AbsoluteFill>
  );
};
```

> Pair `KineticCaptions.tsx` from [../references/remotion-and-ffmpeg-recipes.md](../references/professional-video-director--remotion-and-ffmpeg-recipes.md) inside `src/KineticCaptions.tsx` and render locally with `npx remotion render ProReel out/final.mp4 --codec=h264 --pix-fmt=yuv420p`.
