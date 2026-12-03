# Remotion Bilingual Composition Starter (EN & UR Separate)

Use this starter pattern in a Remotion project to render `EpisodeEn` and `EpisodeUr` from shared pose assets with separate Rhubarb JSON lip-sync files and RTL Nastaliq captions.

```tsx
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

type MouthCue = { start: number; end: number; value: "X" | "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" };

export const CartoonDialogueScene: React.FC<{
  lang: "en" | "ur";
  audioFile: string;
  mouthCues: MouthCue[];
  subtitleText: string;
}> = ({ lang, audioFile, mouthCues, subtitleText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const activeCue = mouthCues.find((c) => currentSec >= c.start && currentSec < c.end);
  const mouthShape = activeCue ? activeCue.value : "X";
  const isUrdu = lang === "ur";

  return (
    <AbsoluteFill style={{ backgroundColor: "#e0f2fe" }}>
      <Audio src={staticFile(audioFile)} />
      <Img src={staticFile("bg_courtyard.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <Img src={staticFile("zayd_body_idle.png")} style={{ position: "absolute", inset: 0 }} />
      <Img src={staticFile(`mouth_${mouthShape}.png`)} style={{ position: "absolute", inset: 0 }} />

      <Sequence from={0}>
        <div
          dir={isUrdu ? "rtl" : "ltr"}
          lang={isUrdu ? "ur" : "en"}
          style={{
            position: "absolute",
            bottom: 96,
            left: "9%",
            right: "9%",
            fontFamily: isUrdu ? "'Noto Nastaliq Urdu', serif" : "'Inter', sans-serif",
            fontSize: isUrdu ? 40 : 38,
            lineHeight: isUrdu ? 1.65 : 1.3,
            textAlign: "center",
            color: "#ffffff",
            backgroundColor: "rgba(15, 23, 42, 0.8)",
            padding: isUrdu ? "18px 28px" : "14px 24px",
            borderRadius: 16,
          }}
        >
          {subtitleText}
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
```
