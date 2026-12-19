# Pro Kinetic Captions & Retention Typography System (2027)

Use this reference to replace boring, generic subtitles with **editorial, broadcast-grade kinetic captions** that elevate watch time without looking cheap or cluttered.

---

## 1. Why Default Captions Feel Boring (And How Pros Fix Them)

| Amateur / Default Tool Mistake | Pro Editor Standard (2027) |
| :--- | :--- |
| Full 10–15 word sentences dumped at the bottom | **Rhythmic 2–4 word chunks** (`<= 22` chars on `9:16`) synced to speech cadence |
| Static white Arial text with harsh black box | **Curated visual presets** (heavy geometric sans or editorial serif contrast, soft ambient shadow, crisp optical hierarchy) |
| Every single word flashes neon yellow/emojis | **Selective pivot emphasis** — highlight only high-signal words (numbers, verbs, contrast words) + subtle active-word tracking |
| Text sits in bottom `380px` behind Reels/TikTok UI | **Strict safe-zone lock** — centered inside middle 60% vertical safe zone (`y = 1220–1380px` on `1080x1920`, `MarginV >= 460`) |
| Laggy segment-level SRT timestamps | **Word-level forced alignment** (`WhisperX` / `~20ms` precision) with smooth spring/overshoot entrance (`80–120ms`) |

---

## 2. Four Curated 2027 Caption Presets

Choose the preset matching the creator's brand instead of defaulting to one generic look:

1. **`editorial-kinetic` (Documentary / Creator / Tech Explainer):**
   - Clean bold sans (`Plus Jakarta Sans` / `Inter ExtraBold`), warm white base (`#F8FAFC`), subtle electric cyan/amber highlight (`#38BDF8` or `#FBBF24`) strictly on active or pivot words, soft diffused drop shadow (`\blur3\shad4`), restrained `100% -> 108%` pop.
2. **`bold-punch` (High-Retention Reels / Shorts / TikTok Hooks):**
   - Heavy display sans (`Montserrat Black` / `Anton` / `Syne ExtraBold`), uppercase or tight title case, 2–3 words per beat, energetic spring pop (`88% -> 106% -> 100%` over `110ms`), vibrant accent highlight on active word (`#FACC15` or `#4ADE80`) with crisp dark outline.
3. **`depth-behind-subject` (Hero Hook / Cinematic 3D Depth):**
   - Oversized bold display words (`160–240px`) anchored behind the masked speaker's shoulders/head for 1–2 second hook punchlines, paired with clean `editorial-kinetic` captions for body lines.
4. **`minimal-luxury` (Design, Founder, Brand Film):**
   - Refined mixed-case typography (`Instrument Sans` / `Satoshi Bold` + italic serif accent on emphasis word), off-white `#F5F5F4` with subtle gold/stone highlight, gentle opacity fade + micro vertical glide (`10px`), zero heavy outline or bouncy gimmick.

---

## 3. Intelligent Phrase-Chunking Rules

1. **Break on Natural Pauses First:** Start a new caption group whenever silence between consecutive words exceeds `220ms` or after terminal punctuation (`.`, `?`, `!`, `—`).
2. **Prevent Orphan Words:** Never end a phrase on a dangling article/preposition (`a`, `an`, `the`, `to`, `of`, `in`, `and`, `for`) if the next word fits within `4` words or `24` characters.
3. **Pivot-Word Emphasis Detection:** Automatically emphasize numbers (`$10k`, `3x`, `90%`), contrast markers (`never`, `only`, `stop`, `secret`, `actually`), and user-specified keywords rather than flashing every filler word.
4. **Multilingual / Urdu Script Safety:** For Urdu/Arabic captions, never split Arabic-script ligatures per character and never use generic Latin fonts; enforce `Noto Nastaliq Urdu` / `Jameel Noori Nastaleq`, `dir="rtl"`, and `line-height >= 1.6` (coordinate with `islamic-cartoon-producer` for Islamic bilingual content).

---

## 4. Dual Rendering Architecture (FFmpeg ASS vs Remotion)

- **Fast Headless CLI Path (`FFmpeg + ASS`):** Generate an `.ass` file with `scripts/professional-video-director--generate-kinetic-captions.mjs` containing exact `PlayResX`/`PlayResY`, safe-zone margins, and `\t` scale/color animation tags, then burn with `ffmpeg -vf "ass=captions.ass"`.
- **Rich Motion / UI-Insert Path (`Remotion`):** Export the `--format remotion` JSON from `scripts/professional-video-director--generate-kinetic-captions.mjs` and render with `@remotion/captions` + `spring()` physics + animated B-roll/UI cards (coordinate advanced curves with `motion-graphics-expert`).
