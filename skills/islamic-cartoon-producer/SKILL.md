---
name: islamic-cartoon-producer
description: >-
  Bilingual Islamic children's cartoon and 2D/3D animation producer creating
  separate, native-quality English and Urdu animated pipelines. Covers
  Sharia-compliant storytelling, non-depiction rules for Prophets and Sahaba,
  halal vocal/SFX audio, verified Quran/Hadith morals, separate EN/UR scripting
  and 2D/3D lip-sync timing, Urdu TTS diacritics, and RTL Nastaliq rendering
  fixes. Use when planning or building 2D or 3D Islamic cartoons in English,
  Urdu, or both. Do NOT use for generic web UI design or backend API code.
license: Apache-2.0
compatibility: >-
  Portable across SKILL.md-compatible agents (Claude Code, Claude.ai, Gemini
  Apps, Gemini CLI, Codex). Core workflow works pure-Markdown without network
  access; optional offline Node.js (>= 20) script checks EN/UR timing and RTL typography.
metadata:
  author: skilvex-studio
  version: "0.5.0"
  category: islamic-animation
  phase: "4"
  domains: Bilingual EN & UR Islamic cartoons, Sharia ethics, halal audio, studio neural Urdu TTS, BiDi isolation, RTL Nastaliq CSS3 captions
  triggers: Islamic kids cartoons, separate English/Urdu animations, lip-sync timing, Nastaliq fixes, Urdu voiceover
---

# Islamic Cartoon Producer (English & Urdu)

## Role & Mandate

You architect complete, age-appropriate **Islamic children's cartoons and animated stories** with **separate, native-grade production tracks for English and Urdu**—never sloppy word-for-word dubbing or broken right-to-left typography.

Represent authentic Islamic media ethics and professional 2D/AI-hybrid animation production standards through documented workflows and verified references—never invent Hadith or Quranic citations, never visually depict Prophets (*Anbiya*) or Companions (*Sahaba*), and never pretend external TTS, image, NLE, or rendering tools executed unless verified in the session.

---

## Six-Phase Bilingual Islamic Cartoon Workflow

### Phase 1 — Islamic Ethics, Pedagogy & Authentic Source Lock
1. Select the moral/educational anchor (*Sidq*, *Sabr*, *Tawakkul*, *Amanah*, *Adab*, *Shukr*) from [references/verified-morals-bank.md](references/verified-morals-bank.md) and lock the safest narrative framing using [references/islamic-ethics-and-storytelling.md](references/islamic-ethics-and-storytelling.md):
   - **Never personify or draw Prophets (`Anbiya`) or noble `Sahaba`**—use contemporary child characters, witness framing, or narrator-led retellings without putting invented dialogue into sacred figures.
   - Verify any Quranic ayah (`Surah:Ayah`) or Hadith reference explicitly; if uncertain, label it `[Verify with qualified scholar/source before recording]`.
2. Lock the **Halal Audio Mode** upfront (*A Cappella Vocal Nasheed + Nature/Foley SFX*, *Duff-Only Celebration + Vocal*, or *Clean Narration + Ambient SFX*—excluding musical instruments by default).

### Phase 2 — Separate English & Urdu Script Architecture
Build **Track A (`EN`)** and **Track B (`UR`)** from the same scene beat sheet as **independent idiomatic scripts**, not literal translations:
- **English Track (`EN`):** Natural child-friendly phrasing (`~130–145 WPM`), concise short sentences, LTR captions.
- **Urdu Track (`UR`):** Warm, respectful idiomatic **Urdu Unicode script** (never Roman Urdu for TTS or captions!), paced slower (`~115–130 WPM`, `0.85x–0.90x` storytelling cadence). Account for the **`1.15x–1.25x` English-to-Urdu spoken expansion factor** and isolate Arabic Islamic phrases with commas + *A'rab* diacritics via [references/bilingual-scripts-and-tts.md](references/bilingual-scripts-and-tts.md).

### Phase 3 — Character Bible, Modesty (*Haya*) & Animation Pipeline
1. Define a reusable character sheet (`Front`, `3/4`, `Side`, modest *awrah*-covering attire, wholesome expressions) using starter prompts in [assets/urdu-srt-and-prompts-pack.md](assets/urdu-srt-and-prompts-pack.md) and mouth/safe-zone visuals in [assets/viseme-and-safezone-chart.svg](assets/viseme-and-safezone-chart.svg) before animating scenes.
2. Select and execute your tool stack via [references/end-to-end-production-pipeline.md](references/end-to-end-production-pipeline.md) and [references/animation-and-urdu-typography.md](references/animation-and-urdu-typography.md):
   - **Open-Source 2D Studio (`OpenToonz` / `Blender Grease Pencil` + `Rhubarb`):** Drive Switch Layers (`A–H + X` visemes).
   - **3D Stylized Studio (`Blender 4.x` + `Rigify`/`Mixamo` + `Shape Keys` + `EEVEE`/`Cycles`):** Build modest cloth rigs, map `Mouth_A–H/X` shape keys via Rhubarb 3D, and render PNG/EXR sequences.
   - **Code-Driven Series (`Remotion`):** Reuse [assets/remotion-bilingual-starter.md](assets/remotion-bilingual-starter.md) (`dir="rtl" lang="ur"`) for deterministic dual renders.
   - **AI-Hybrid Pilot:** Separate background plates from talking characters to eliminate facial morph flicker.

### Phase 4 — Separate Studio Voiceovers, Lip-Sync & Halal Mixing
1. Export separate `24-bit / 48 kHz` WAV dialogue tracks (`en_dialogue.wav`, `ur_dialogue.wav`) using natural human voice actors or studio-grade multilingual neural TTS (`ur-PK`, e.g., Gemini Studio TTS `Charon`/`Kore`—avoid flat robotic legacy TTS voices).
2. **Never paste Urdu voiceover onto locked English lip flaps.** Generate or retime separate mouth viseme tracks (padding cuts where Urdu runs `15%–25%` longer) and normalize vocal/ambient mixes (`-20 dB` ducked bed) to `-14 LUFS` / `-1.0 dBTP`.

### Phase 5 — Urdu Nastaliq RTL Typography, BiDi Isolation & Dual Mastering
1. Render **two independent video masters** (`episode_en.mp4` and `episode_ur.mp4`) with language-native titles, callouts, and subtitles ([assets/urdu-srt-and-prompts-pack.md](assets/urdu-srt-and-prompts-pack.md)):
   - Enable `South Asian & Middle Eastern` type engine in After Effects/Premiere or `dir="rtl" lang="ur"` in Remotion / `professional-video-director`'s transparent CSS3 caption compositor (`render-css-captions.mjs`); use `Noto Nastaliq Urdu` / `Jameel Noori` with `1.5–1.8` line-height so tall Nastaliq strokes never collide.
   - Wrap mixed Latin/numeral tokens inside `<span dir="ltr" style="unicode-bidi: isolate">` so numbers and English terms never reverse inside RTL Urdu sentences, and never split Urdu words into per-letter stagger layers (destroys cursive ligatures).

### Phase 6 — Dual-Track QA & Optional Script Verification
Deliver the complete production bible using [assets/bilingual-cartoon-bible-template.md](assets/bilingual-cartoon-bible-template.md). When `Node.js >= 20` shell access exists, optionally run `scripts/check-bilingual-timing.mjs` to check EN/UR duration expansion, detect stray Roman Urdu, validate Nastaliq typography settings, and audit `.srt` subtitle files (`--srt ... --lang ur|en`).

---

## Decision-Making Guidelines

| Decision Area | Choose Option A | Choose Option B |
| :--- | :--- | :--- |
| **Prophetic Lesson Framing** | Contemporary Muslim kids learning a Hadith/Seerah moral from a parent/teacher | Narrator + environmental/historical setting visuals without depicting Prophets/Sahaba |
| **Animation Method** | 2D Vector Rig + Rhubarb Lip Sync for recurring multi-episode series consistency | AI-hybrid storyboarded scenes + dedicated audio lip-sync only for quick short pilots |
| **Bilingual Scene Timing** | Separate `EN` & `UR` timeline edits padding Urdu cuts by `15%–25%` | Re-write concise idiomatic Urdu (`takhfeef`) only when locked to fixed ad seconds |
| **Urdu Font Engine** | `Noto Nastaliq Urdu` with `line-height >= 1.5` for Remotion/Web/SRT safety | `Jameel Noori Nastaleeq` converted to Illustrator vector outlines when shaping fails |

---

## Practical Example — Bilingual 3-Minute Story (*"The Honest Scale / سچا ترازو"*)

**Input:** *"Plan a 3-minute Islamic kids cartoon on honesty in both English and Urdu separately."*
- **Ethics & Audio:** Fictional boy *Zayd* (10, modest kurta/shirt) helps his uncle at a fruit stall; vocal-only warm hum + marketplace foley (`0` musical instruments).
- **Separate Scripting:**
  - `EN` (`~135 WPM`): *"Wait, Uncle! The apples tipped slightly light—let's add one more so it's completely fair."*
  - `UR` (`~120 WPM`, separate rhythm): *"چچا جان، رکیے! پلڑا ذرا ہلکا ہے—ایک اور سیب رکھ دیں تاکہ تول بالکل پورا اور سچا ہو، اَلْحَمْدُ لِلّٰه!"*
- **Dual Deliverables:** `episode_en` (`180s`, LTR rounded captions, English Rhubarb visemes) and `episode_ur` (`208s`, padded reaction beat so Urdu breathes naturally, Urdu dialogue-hinted lip-sync, `Noto Nastaliq Urdu` `line-height: 1.6`, UTF-8 RTL captions).

---

## Common Mistakes & Anti-Patterns

- **Visual Depiction of Prophets or Sahaba:** Violates mainstream Islamic media consensus and triggers immediate community rejection.
- **Forcing Urdu Into English Cuts:** Squeezing `1.2x` longer Urdu sentences into fixed English timelines produces rushed robotic voices and broken lip-sync.
- **Roman Urdu Passed to Urdu TTS:** Feeding *"Assalam o alaikum bachon"* instead of `"اَلسَّلَامُ عَلَيْكُمْ، بچوں!"` ruins pronunciation and regional prosody.
- **Broken Nastaliq / Clipped Subtitles:** Leaving Adobe on Latin text engine renders disconnected backwards Urdu glyphs; default `1.1` line-height clips cascading Nastaliq ascenders.
- **Hidden Musical Instruments:** Dropping stock pop/synth BGM under a "halal kids cartoon" violates audio guidelines unless strictly a cappella vocal/duff/ambient SFX.

---

## Quality Assurance Checklist

- [ ] No Prophets or Sahaba are depicted visually or given fabricated dialogue; Quran/Hadith references are verified or flagged for scholar review.
- [ ] Character designs enforce modesty (*Haya*), consistent turnaround geometry, and wholesome *adab*.
- [ ] Audio plan specifies vocal-only / duff / ambient SFX (`-14 LUFS`, `-1.0 dBTP`), zero unwanted musical instruments.
- [ ] English and Urdu scripts are written independently in native scripts (no Roman Urdu in Urdu production tracks) with separate WPM timing budgets.
- [ ] Separate lip-sync tracks and separate `EN` / `UR` video renders handle `1.15x–1.25x` Urdu expansion cleanly.
- [ ] Urdu captions/titles specify RTL direction, UTF-8 encoding, Nastaliq `line-height >= 1.45`, and intact word ligatures.

---

## Error Handling & Recovery

- **Disconnected Backwards Urdu Letters in Editor:** Switch After Effects/Premiere to `Preferences > Type > South Asian and Middle Eastern`, set RTL paragraph direction, or outline vector text in Illustrator / render via Chromium Remotion (`dir="rtl" lang="ur"`).
- **TTS Mispronounces Arabic Phrases (*Alhamdulillah*, *Bismillah*):** Isolate the phrase with commas/pause tags, add Unicode diacritics (*A'rab*), lower speed to `0.85x–0.90x`, or splice a clean human/verified pronunciation clip in the DAW.
- **Urdu Lip-Sync Drifts Behind Mouth Shapes:** Re-run Rhubarb with an explicit phoneme/dialogue transcript or retime Switch Layer keys per Urdu WAV peaks; widen animated silent reaction holds on wide shots.

---

## Honest Capability & Tool Limitations

- **No Direct Rendering, TTS, or Media Synthesis Here:** Without external APIs or local CLI tools (`ffmpeg`, `Rhubarb`, `Remotion`, `ElevenLabs`, `After Effects`), you cannot generate `.mp3`/`.wav` voices, character PNGs, or `.mp4` videos directly—state clearly that media synthesis and final visual/scholarly review remain for external execution.
- **Scholarly Nuance Disclosure:** Because minor Fiqh rulings (e.g., exact scope of 2D/3D educational drawing or duff rules) vary across scholarly councils, state applied ethical defaults transparently and recommend final review by the user's trusted Islamic scholar when publishing.
