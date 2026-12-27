# One-Command Reel Style Packs, Viral Auto-Clipper & HTML Motion Renderer

This reference documents the **14 Unified Pinterest Reel Style Packs**, the **Long-to-Short Viral Auto-Clipper**, the **Zero-Dependency HTML/CSS-to-MP4 Motion Graphics Engine**, and the **Pinterest Raw-to-Edit Before/After Showcase Generator** (`professional-video-director` v1.3.0).

---

## 1. The 14 Unified One-Command Style Packs (`scripts/professional-video-director--style-packs.mjs`)

Pass `--style auto` (for Zero-Prompt Autopilot via `auto-director.mjs`) OR `--style <name>` (with or without leading `/`) to `run-video-pipeline.mjs`, `plan-video-edit.mjs`, `generate-kinetic-captions.mjs`, `extract-viral-clips.mjs`, `render-css-captions.mjs`, or `render-html-motion.mjs`. Each pack locks together **color grade / 35mm film grain + caption typography (incl. Pinterest mixed Sans + Luxury Italic Serif pivots & paper cutouts) + cut pacing + punch-in cadence + procedural SFX + HTML theme tokens**:

| Style Pack | Look & Typography | Cut & Punch-In Pacing | Best Use Case |
| :--- | :--- | :--- | :--- |
| **`acid-night`** (`/acid-night`) | Dark cyber grade, obsidian caption pill (`BorderStyle=3`), electric neon-lime (`#A3E635`) active word | `0.20s` trim, `3.5s` punch-ins (`1.22x`), `soft-pop` + `subtle-whoosh` | AI demos, tech hooks, dev reels, viral explainers |
| **`copper-luxe`** (`/copper-luxe`) | Warm copper-amber grade, refined Georgia/Serif typography, warm gold (`#E7C873`) active word | `0.28s` trim, `5.5s` punch-ins (`1.15x`), warm `subtle-whoosh` | Founder stories, luxury brands, essays |
| **`tech-flash`** (`/tech-flash`) | High-clarity crisp grade, bright white product pill cards (`#FFFFFF` pill / `#0F172A` text / `#0284C7` active) | `0.20s` trim, `3.0s` punch-ins (`1.18x`), `ui-click` SFX | SaaS launches, app showcases, GitHub repo promos |
| **`hot-mic`** (`/hot-mic`) | Broadcast podcast grade, multi-speaker framing switches + speaker-colored captions (Cyan/Amber/Emerald/Rose) | `0.20s` trim, `4.0s` punch-ins (`1.20x`), mic-safe voice polish | Podcasts, interviews, 2-speaker clips |
| **`money-motion`** (`/money-motion`) | Deep emerald-gold grade, stacked bold green (`#22C55E`) & gold (`#FACC15`) pills + numeric pivot highlights | `0.22s` trim, `3.5s` punch-ins (`1.20x`), `cash-hit` + `hook-hit` | Revenue breakdowns, SaaS metrics, finance reels |
| **`mindset-cut`** (`/mindset-cut`) | Moody high-contrast grade, giant center-screen (`Alignment=5`) ALL-CAPS white + fiery orange (`#F97316`) impact | `0.18s` trim, `2.5s` rapid jump-cuts (`1.24x`), deep `hook-hit` | Motivation, discipline reels, intense manifesto hooks |
| **`glass-vox`** (`/glass-vox`) | Clean editorial Vox grade, translucent frosted-glass obsidian pills (`BorderStyle=3`) + sky glow (`#38BDF8`) | `0.25s` trim, `4.5s` punch-ins (`1.16x`), tactile `subtle-whoosh` | Educational breakdowns, journalism, case studies |
| **`cine-yellow`** (`/cine-yellow`) | Anamorphic teal-orange cinema grade, iconic italic bold yellow (`#FACC15`) subtitles with deep drop shadow | `0.30s` trim, `6.0s` measured push-ins (`1.12x`), subtle `hook-hit` | Short films, travel reels, YouTube essays |
| **`quiet-luxury`** (`/quiet-luxury`) | Pinterest #1 aesthetic: warm off-white & charcoal, **mixed Editorial Sans + *Italic Luxury Serif* pivots**, subtle 35mm grain (`noise=alls=5`) & soft halation | `0.30s` trim, `6.0s` calm push-ins (`1.12x`), whisper `subtle-whoosh` | Lifestyle, luxury brands, founders, calm vlogs |
| **`film-35mm`** (`/film-35mm`) | Kodak/Fuji teal-shadow + golden-highlight film emulation, authentic **35mm film grain (`noise=alls=8`)**, warm halation serif captions | `0.32s` trim, `6.5s` cinematic push-ins (`1.12x`), organic `subtle-whoosh` | Travel reels, slow-living B-roll, poetic short films |
| **`paper-editorial`** (`/paper-editorial`) | Ali Abdaal + Vox Pinterest cutout aesthetic: warm newsprint cards (`#FAF7F2`), charcoal ink, terracotta (`#C2410C`) & *Italic Serif* pivots | `0.24s` trim, `4.2s` crisp jump-cuts (`1.16x`), `ui-click` + `subtle-whoosh` | Video essays, explainers, tutorials, productivity |
| **`crimson-noir`** (`/crimson-noir`) | Pinterest dark-studio raw-to-edit look: moody charcoal-crimson grade, `[ • REC ]` viewfinder HUD, crisp white bold sans + vivid crimson (`#EF4444`) italic accents, 3-tier stacked hero captions & dark frosted crimson alert pills | `0.20s` trim, `3.2s` punch-ins (`1.22x`), `hook-hit` + `subtle-whoosh` | High-retention podcast intros, dark studio talking heads, warning/problem hooks, raw-to-edit reels |
| **`cobalt-studio`** (`/cobalt-studio`) | Pinterest viral creator electric blue-glow studio grade with 3-tier stacked kinetic hierarchy (context -> glowing cobalt/ice italic emphasis -> punch) | `0.22s` trim, `3.6s` punch-ins (`1.20x`), `soft-pop` + `subtle-whoosh` | Personal brand reels, Nexcut-style raw-to-edit transformations, creator authority hooks |
| **`amber-authority`** (`/amber-authority`) | Warm amber-keylight & deep-shadow raw-to-studio transformation, alabaster + warm gold (`#F59E0B`) captions & circular glowing golden stat emblems | `0.24s` trim, `4.0s` punch-ins (`1.18x`), `cash-hit` + `hook-hit` | Coaching & authority reels, client proof milestones, warm studio before/after edits |

---

## 0. Zero-Prompt 20-Year Creative Director Autopilot (`scripts/professional-video-director--auto-director.mjs`)

When the user simply says *"edit this video"* without naming a style, font, or color grade, run `auto-director.mjs` directly:

```sh
# Inspects video + transcript -> picks best of 14 Style Packs + CSS3/ASS engine + 0.5s hook badge -> executes complete edit!
node scripts/auto-director.mjs --video raw.mp4 --transcript words.json --work ./auto_edit --execute
```

> **Urdu / Arabic RTL Safety:** All 14 Style Packs automatically detect Urdu/Arabic Unicode, switch to `Noto Nastaliq Urdu`, disable uppercase/italic/stacked distortion, and preserve full RTL ligatures while retaining the chosen pack's color palette and pill styling. Pass `--fonts-dir ./fonts` to bundle custom `.ttf` files into libass.

---

## 2. Viral Long-to-Short Auto-Clipper (`scripts/professional-video-director--extract-viral-clips.mjs`)

Turns a long podcast, interview, or YouTube video transcript (`.json` or `.srt`) into the **Top N highest-retention 20–55s vertical Shorts**:

```sh
# 1. Discover & rank Top 5 viral moments + emit per-clip remapped words.json & render commands
node scripts/extract-viral-clips.mjs \
  --input podcast_words.json \
  --video podcast_4k.mp4 \
  --top 5 --min 22 --max 52 \
  --style hot-mic --aspect 9:16 \
  --write-dir ./viral_clips

# 2. Add --execute to automatically trim, reframe, grade, mix SFX, master -14 LUFS & burn captions for all 5 clips
node scripts/extract-viral-clips.mjs \
  --input podcast_words.json --video podcast_4k.mp4 \
  --top 5 --style hot-mic --write-dir ./viral_clips --execute
```

**Deterministic 5-Factor Viral Score (`0–100`):**
1. **Hook Power (`0–32`):** Question hooks (`?`/`؟`), curiosity triggers (`stop`, `secret`, `mistake`, `why`, `how`), or concrete numbers in the opening `3.5s`.
2. **Pivot & Stat Density (`0–24`):** Concentration of high-retention pivot words and numbers per 10 seconds.
3. **Pacing & Fluency (`0–18`):** Sweet-spot `130–195 WPM` spoken cadence.
4. **Multi-Speaker Energy (`0–12`):** Bonus for dynamic back-and-forth speaker turns.
5. **Shape & Clean Ending (`0–14`):** Ideal short-form runtime with clean sentence-boundary start and end (never mid-sentence) + Non-Maximum Suppression (`<= 15%` overlap).

---

## 3. Zero-Dependency HTML/CSS-to-MP4 Motion Engine (`scripts/professional-video-director--render-html-motion.mjs`)

Programmatic motion graphics (`Hyperframes` / `OpenMotion` / `Brag` pattern) with **zero npm dependencies** and **zero outbound network calls**. Uses local Chrome/Edge/Chromium CDP over `127.0.0.1` stepping `window.__setTime(t)` deterministically and piping raw PNG frames directly into FFmpeg:

```sh
# 1. Scaffold a 3D glass motion reel / product launch promo in any of the 8 Style Packs
node scripts/render-html-motion.mjs \
  --scaffold ./my_promo --style acid-night --aspect 9:16 --title "My App Launch"

# 2. Preview key frames as PNGs first (instant visual safe-zone verification)
node scripts/render-html-motion.mjs \
  --html ./my_promo/index.html --aspect 9:16 --sample 0.5,4.0,7.2 --out ./my_promo/samples

# 3. Render frame-accurate 30fps H.264 MP4 muxed with mastered -14 LUFS audio
node scripts/render-html-motion.mjs \
  --html ./my_promo/index.html --duration 30 --fps 30 --aspect 9:16 \
  --audio ./master_audio.wav --out ./final_promo.mp4
```

**Voiceover Tip:** For broadcast-grade narration in English or Urdu (`ur-PK`), avoid robotic system TTS—prefer studio neural TTS (e.g., Gemini TTS `Charon` / `Kore` or recorded mic audio), align captions tightly to actual speech islands, and master to `-14.0 LUFS / -1.0 dBTP`.

---

## 4. Transparent CSS3 Kinetic Caption Compositor (`scripts/professional-video-director--render-css-captions.mjs`)

Inspired by `pycaps` and Remotion — renders **genuine CSS3 frosted-glass rounded pills, neon active-word glow, spring scale-pop, top progress bar, and RTL Urdu Nastaliq support** on a 100% transparent RGBA background via Chrome CDP (`omitBackground: true`) and composites directly onto real video via FFmpeg `overlay=0:0:shortest=1`:

```sh
# Standalone CSS3 caption burn-in over any raw video (zero npm deps)
node scripts/render-css-captions.mjs \
  --video rough.mp4 --transcript words.json \
  --style acid-night --aspect 9:16 --out final_css_captioned.mp4

# Or directly inside the one-command pipeline:
node scripts/run-video-pipeline.mjs \
  --video raw.mp4 --transcript subs.srt --style glass-vox --caption-engine css --work ./edit_work
```

---

## 5. Transcript-Free Waveform Auto-Editor & FCPXML v1.10 (`scripts/professional-video-director--auto-cut-waveform.mjs`)

Inspired by `WyattBlue/auto-editor` — works **even without Whisper or any transcript file** by detecting dead air directly via FFmpeg `silencedetect`, cutting with `80ms` breath pads + `15ms` audio fades + motivated punch-ins + Style Pack color grade, and exporting native **Final Cut Pro `.fcpxml` v1.10** (compatible with Final Cut Pro and DaVinci Resolve Free):

```sh
node scripts/auto-cut-waveform.mjs \
  --video raw.mp4 --style hot-mic --noise -32 --min-silence 0.35 \
  --write-fcpxml edit.fcpxml --out cut.mp4 --execute
```

---

## 6. Multi-Clip Montage, B-Roll Cutaways, Speed Ramps & BPM Beat-Sync (`scripts/professional-video-director--compose-timeline.mjs`)

Inspired by `OpenMontage`, `video-shotcraft`, and `video-editing-skill` — compiles declarative multi-clip edits with FFmpeg `xfade` + `acrossfade` transitions, full-screen or Picture-in-Picture B-roll cutaways (preserving A-roll audio underneath for true L/J-cuts), chained `atempo` speed ramps (`0.25x–4.0x`), and exact **BPM Beat-Sync** cut grids:

```sh
# Quick beat-synced montage with smooth transitions
node scripts/compose-timeline.mjs \
  --clips clip1.mp4,clip2.mp4,clip3.mp4 \
  --transition smoothleft --bpm 124 --style tech-flash --aspect 9:16 --out montage.mp4 --execute

# Or from a declarative timeline.json with B-roll PiP/cutaways & speed ramps
node scripts/compose-timeline.mjs --spec timeline.json --execute
```

---

## 7. Pinterest Raw-to-Edit Before/After Showcase Generator (`scripts/professional-video-director--render-before-after.mjs`)

Composites any raw clip and its edited master into a viral Pinterest **`RAW -> PRO EDIT`** showcase reel featuring floating elevated cards, textured backdrops (`dark-topo`, `cream-paper`, `amber-glow`, `cobalt-glow`), dashed arrow connector, pill headers, and a live animated multi-track **NLE Timeline** visualizer strip:

```sh
# Standalone Before/After showcase reel (zero npm deps; supports --dry-run)
node scripts/render-before-after.mjs \
  --raw raw.mp4 --edited final_captioned.mp4 \
  --style crimson-noir --theme dark-topo --aspect 9:16 \
  --out before_after_showcase.mp4

# Or trigger automatically at the end of the main pipeline:
node scripts/run-video-pipeline.mjs \
  --video raw.mp4 --transcript words.json --style cobalt-studio --caption-engine css --before-after --work ./edit_work
```


