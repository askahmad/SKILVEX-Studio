# Animation Pipelines, Lip-Sync & Urdu Nastaliq RTL Typography Reference

Use this reference during **Phases 3, 4, and 5** to keep character visuals consistent, lip-sync tight per language, and Urdu Nastaliq text intact across editors and programmatic pipelines.

---

## 1. Choosing the Right Animation Pipeline

| Pipeline | Best For | Character Consistency | Lip-Sync Strategy (`EN` & `UR` Separate) |
| :--- | :--- | :--- | :--- |
| **2D Vector / Cutout Rigging** (`Moho`, `OpenToonz`, `Blender Grease Pencil`, `Adobe Animate`) | Episodic kids series with recurring characters and crisp expressions | `100%` locked via rigged vector/bone character sheets | Export `en_dialogue.wav` + `ur_dialogue.wav`; run **Rhubarb Lip Sync** (`A–H + X` mouth set) separately per WAV; pass text transcript (`-d`) to guide Urdu phoneme alignment |
| **Programmatic / Motion Layering** (`Remotion` + SVG/PNG character poses, `After Effects`) | Storybooks, kinetic moral tales, fast educational series | Locked via static posed layers + subtle scale/eye-blink swaps | Swap mouth layers per frame timestamps from Rhubarb JSON; stretch reaction holds `1.15x–1.25x` dynamically for the Urdu composition |
| **AI-Assisted Hybrid** (Reference sheets + AI image/video + audio lip-sync) | Rapid pilot visuals and scenic backgrounds | Anchor every shot with a multi-angle turnaround sheet (`Front/3-4/Side`) | Keep AI backgrounds separate from foreground characters or run per-language audio lip-sync on clean medium shots; avoid fast unanchored full-body flips |

### Rhubarb Mouth Viseme Baseline (`A–H + X`)
- `X`: Rest / silence (closed gentle smile)
- `A`: Closed bilabials (`P, B, M` / `پ، ب، م`) — **most noticeable on screen; prioritize matching these first!**
- `B`: Slightly open consonants (`K, S, T` / `ک، س، ت`)
- `C` / `D`: Open vowels (`E, A` / `ا، آ، ع`)
- `E` / `F`: Rounded vowels (`O, OO, W` / `و، او`)
- `G`: Labiodental (`F, V` / `ف`)
- `H`: Tongue-up (`L` / `ل`)

---

## 2. Urdu Nastaliq & RTL Technical Rendering Fixes

Traditional Urdu Nastaliq relies on complex OpenType contextual shaping and diagonal ligatures. Standard Latin-configured tools break it immediately:

| Software / Runtime | Common Failure | Exact Fix |
| :--- | :--- | :--- |
| **Adobe After Effects & Premiere Pro** | Letters appear **disconnected and backwards** (left-to-right) | Open `Preferences > Type` -> set Text Engine to **South Asian and Middle Eastern**, restart app, set Paragraph panel to **Right-to-Left**; or outline vector text in Illustrator (`SVG/AI`) |
| **Remotion / HTML / Canvas / Chromium** | Falls back to Naskh, reverses punctuation, or breaks ligatures on stagger | Wrap Urdu text in `<div dir="rtl" lang="ur" style={{ fontFamily: "'Noto Nastaliq Urdu', serif", lineHeight: 1.65, textAlign: "right" }}>` with `@font-face { font-display: block; }` |
| **Animated Character-Split Effects** | Splitting Urdu strings into per-character `<span>` tags shatters Nastaliq ligatures! | **Never animate per-letter spans in Urdu.** Animate the entire line wrapper, word-block mask (`clip-path`), or opacity/slide of intact phrases |
| **SRT / VTT Subtitles** | Mixed Urdu + English words scramble punctuation order; lines overlap vertically | Save strictly as **UTF-8**; enable RTL directional markers (`\u202B...\u202C` if player lacks native bidi); cap subtitles to `<= 2` lines with `line-height >= 1.45` and dark stroke/scrim box |

### Font Selection Rule
- **`Noto Nastaliq Urdu`:** Best reliability in Remotion, Chromium, CapCut Web, and cross-platform subtitle engines. Requires `line-height: 1.5–1.8` and generous top/bottom padding (`padding-block: 0.25em`) so tall ascenders/descenders never clip.
- **`Jameel Noori Nastaleeq` / `Alvi Nastaleeq`:** Authentic print calligraphy for title cards; convert to vector shapes (`Create Outlines`) if target mobile player or non-shaping renderer lacks full OpenType support.

---

## 3. Dual Delivery Mastering Checklist

- **Master 1 (`EN`):** `1920x1080` (`16:9` YouTube/Web) or `1080x1920` (`9:16` Shorts/Reels), `24`/`30 fps`, `Rec.709`, English WAV `-14 LUFS / -1.0 dBTP`, English `.srt` (`LTR`).
- **Master 2 (`UR`):** Dedicated timeline length (`~1.15x–1.25x` dialogue holds where needed), Urdu WAV `-14 LUFS / -1.0 dBTP`, Urdu `.srt` (`UTF-8 RTL`), verified Nastaliq line clearance inside safe zones.
