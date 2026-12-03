# Prompt Pack, Remotion RTL Starter & Bilingual SRT Templates

Copy and adapt these starter blocks for your Islamic cartoon project.

---

## 1. Character Turnaround Prompt Blueprint (Modest & Series-Consistent)

Use this structure in 2D reference generators to lock one consistent character sheet before animating scenes:

```text
2D stylized children's storybook cartoon character turnaround sheet of a 10-year-old
Muslim boy named Zayd, warm friendly expression, modest full-length knee-length
olive-green cotton kurta with long sleeves and cream trousers, neat short hair,
clean vector linework, soft flat-cel shading, bright wholesome daytime palette,
three full-body views side by side (front view, three-quarter view, side profile),
plain solid #F8FAFC background, consistent proportions, Pixar-inspired stylized
2D storybook aesthetic, NO props, NO text, NO watermark.
```

### Mandatory Negative Prompt Guardrails (When Supported by Generator)
```text
revealing clothing, tight clothing, shorts above knee, musical instruments,
guitars, drums, spooky horror faces, exaggerated grotesque proportions,
photo-realistic faces, broken hands, text overlays, watermarks
```

---

## 2. Remotion Bilingual Caption & Mouth-Swap Reference (`React / TSX`)

Keep Urdu words intact inside a single `dir="rtl" lang="ur"` block—**never** split Urdu letters across animated `<span>` elements:

```tsx
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const BilingualSubtitle: React.FC<{
  lang: "en" | "ur";
  text: string;
  startFrame: number;
}> = ({ lang, text, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame - startFrame, [0, Math.round(fps * 0.2)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isUrdu = lang === "ur";
  return (
    <div
      dir={isUrdu ? "rtl" : "ltr"}
      lang={isUrdu ? "ur" : "en"}
      style={{
        opacity,
        fontFamily: isUrdu ? "'Noto Nastaliq Urdu', serif" : "'Inter', sans-serif",
        fontSize: isUrdu ? 40 : 38,
        lineHeight: isUrdu ? 1.65 : 1.3,
        textAlign: "center",
        color: "#FFFFFF",
        backgroundColor: "rgba(15, 23, 42, 0.78)",
        padding: isUrdu ? "18px 28px" : "14px 24px",
        borderRadius: 16,
        maxWidth: "82%",
        marginInline: "auto",
      }}
    >
      {text}
    </div>
  );
};
```

---

## 3. Separate English (`LTR`) & Urdu (`RTL`) `.srt` Templates

### `episode_en.srt` (UTF-8)
```srt
1
00:00:00,400 --> 00:00:03,800
Wait, Uncle! The scale tipped slightly light—
let's add one more apple!

2
00:00:04,100 --> 00:00:07,200
Alhamdulillah, being honest always feels best.
```

### `episode_ur.srt` (UTF-8 with RTL Directional Isolate `\u202B...\u202C` if Player Lacks Bidi)
```srt
1
00:00:00,500 --> 00:00:05,200
چچا جان، ذرا رکیے! پلڑا تھوڑا ہلکا ہے—
ایک اور سیب رکھ دیں۔

2
00:00:05,600 --> 00:00:09,400
اَلْحَمْدُ لِلّٰهِ، سچائی اور پورا تول ہمیشہ برکت لاتا ہے۔
```
