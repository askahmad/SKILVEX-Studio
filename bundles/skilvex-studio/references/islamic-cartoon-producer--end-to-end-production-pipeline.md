# End-to-End Bilingual Cartoon Production Pipelines (EN & UR Separate)

Use this reference to translate scripts and character sheets into finished **separate English (`episode_en.mp4`) and Urdu (`episode_ur.mp4`)** animated videos using your chosen tool tier.

---

## Choose Your Production Track

| Track | Software Stack | Cost | Best For |
| :--- | :--- | :--- | :--- |
| **Track 1: Open-Source 2D Studio** | `Krita`/`Inkscape` + `OpenToonz` or `Blender Grease Pencil` + `Rhubarb Lip Sync` + `Audacity` + `ffmpeg` | Free (`$0`) | Full-control episodic 2D kids series with consistent vector rigs |
| **Track 2: Code-Driven Scalable Series** | `Remotion` (React) + `SVG/PNG Pose Sets` + `Rhubarb JSON` + `Noto Nastaliq Urdu` | Free/OSS (local render) | High-volume illustrated moral stories, storybook cartoons, dynamic dual EN/UR renders from one codebase |
| **Track 3: AI-Hybrid Fast Pilot** | Turnaround generator + `ElevenLabs`/neural `EN`/`UR` TTS + audio lip-sync + `CapCut`/`Premiere`/`Remotion` | Paid API/credits | Rapid prototype shorts, animated storybooks, and pilot teasers |
| **Track 4: 3D Stylized Studio** | `Blender 4.x` (`Rigify` / `Mixamo` body + `Shape Keys` face) + `Rhubarb 3D` addon + `EEVEE` / `Cycles` + `ffmpeg` | Free (`$0`) | Pixar-style 3D Islamic kids episodes with full camera depth and reusable 3D environments |

---

## 3D Stylized Cartoon Pipeline (`Blender 4.x` Track 4)

1. **Modest 3D Character Modeling & Topology:**
   - Sculpt/model stylized characters with clean quad edge-loops around elbows, knees, and shoulders; bind loose *kurta* / *abaya* / *hijab* hems with `Mesh Deform` or weight-painted bone chains so bending poses never clip through base skin or expose *awrah*.
2. **Facial Shape Keys (`A–H + X` Visemes + Eye Blinks):**
   - Create named Blender **Shape Keys** matching Rhubarb visemes (`Mouth_X`, `Mouth_A` through `Mouth_H`) plus `Blink_L`/`Blink_R` and `Brow_Happy`/`Brow_Sad` (see [../assets/viseme-and-safezone-chart.svg](../assets/islamic-cartoon-producer--viseme-and-safezone-chart.svg)).
3. **Separate NLA Lip-Sync & Body Timing (`EN` vs `UR`):**
   - Animate body acting and camera moves cleanly first, then run **Blender Rhubarb LipSync** separately on `en_dialogue.wav` -> NLA Strip `Lips_EN` and `ur_dialogue.wav` -> NLA Strip `Lips_UR` (duplicating the scene/timeline to hold reaction shots `15%–25%` longer for Urdu!).
4. **Lighting & Safe Image-Sequence Rendering:**
   - Use soft 3-point area lighting + subtle warm sun/sky HDRI; render **PNG/EXR frame sequences** (`EEVEE` for fast episodic output, `Cycles` + OpenImageDenoise for cinema quality) rather than direct `.mp4` so crashes never lose hours of progress, then assemble frames + halal audio + RTL/LTR subtitles via `ffmpeg`.

---

## Step-by-Step Execution Flow (How a Cartoon Gets Built)

### Step 1 — Generate Dual Scripts & Timing Locks
1. Run `islamic-cartoon-producer` Phases 1 & 2 to produce `script_en.txt` (`~135 WPM`) and `script_ur.txt` (`~120 WPM`, Arabic phrases isolated with commas + *A'rab* diacritics).
2. Validate durations offline before recording:
   - Run `scripts/islamic-cartoon-producer--check-bilingual-timing.mjs` to check `urToEnTimeRatio` (`~1.15x–1.25x`) and catch accidental Roman Urdu.

### Step 2 — Lock Visual Assets (Modest Character Bible + Clean Plates)
1. Create a **Master Turnaround Sheet** (`Front`, `3/4`, `Side`) + **8–9 Mouth Viseme PNGs/Vector Shapes** (`A–H + X` per Rhubarb standard) + **3 Eye States** (`Open`, `Half-Blink`, `Closed`).
2. Keep backgrounds (`masjid courtyard`, `fruit stall`, `living room`) as **separate layered plates** from character layers so characters never warp or shimmer behind speech.

### Step 3 — Record or Generate Separate Voiceovers (`WAV`)
1. Produce **`en_dialogue.wav`** and **`ur_dialogue.wav`** as clean mono/stereo `24-bit / 48 kHz` WAV files.
2. **Urdu Quality Check:** Listen specifically to *Bismillah*, *Alhamdulillah*, *SubhanAllah*, and character names. If synthetic TTS stumbles, splice a clean human pronunciation or adjust *A'rab* diacritics before moving to lip-sync.

### Step 4 — Generate Separate Lip-Sync Tracks (Never Reuse English Mouth Keys!)
- **Using Rhubarb Lip Sync (CLI / OpenToonz / Moho / Blender):**
  ```bash
  # English pass (with dialogue text for sharper phoneme alignment)
  rhubarb -f json -d script_en.txt -o mouths_en.json en_dialogue.wav

  # Urdu pass (always supply phonetic/transcript alignment & review bilabials P/B/M manually)
  rhubarb -f json -r phonetic -o mouths_ur.json ur_dialogue.wav
  ```
- **In Remotion / Blender / OpenToonz:** Drive mouth shape visibility directly from `mouths_en.json` inside the English timeline and `mouths_ur.json` inside the Urdu timeline (adding `15%–25%` visual reaction holds at shot tails so Urdu speech never clips).

### Step 5 — Layer Halal Soundscape & Loudness Normalization
1. Place `en_dialogue.wav` (or `ur_dialogue.wav`) on Track 1, natural Foley/SFX (`footsteps`, `breeze`, `scale clink`) on Track 2, and optional *a cappella* vocal hum (or *duff* if celebration) on Track 3 ducked **`-20 dB`** under speech.
2. Normalize final stereo masters locally with `ffmpeg` to **`-14 LUFS` / `-1.0 dBTP`**:
   ```bash
   ffmpeg -i master_raw.mp4 -af "loudnorm=I=-14:TP=-1.0:LRA=7" -c:v copy -c:a aac -b:a 256k master_normalized.mp4
   ```

### Step 6 — Render Separate Subtitles & Dual Masters
1. Create `subtitles_en.srt` (`LTR`) and `subtitles_ur.srt` (`UTF-8 RTL`, `<= 2` lines, `<= 16 CPS`, `Noto Nastaliq Urdu` `line-height: 1.6`).
2. Validate both `.srt` files via `scripts/check-bilingual-timing.mjs --srt ...` before final burn-in or YouTube upload.
3. Render `episode_en_1080p.mp4` and `episode_ur_1080p.mp4` independently—verify Nastaliq ligatures, safe-zone clearance, and lip-sync in a real media player before publishing.
