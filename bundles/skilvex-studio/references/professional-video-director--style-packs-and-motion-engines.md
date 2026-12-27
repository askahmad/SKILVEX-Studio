# One-Command Reel Style Packs, Viral Auto-Clipper & HTML Motion Renderer

This reference documents the **8 Unified Reel Style Packs**, the **Long-to-Short Viral Auto-Clipper**, and the **Zero-Dependency HTML/CSS-to-MP4 Motion Graphics Engine** introduced in `professional-video-director` v0.8.0.

---

## 1. The 8 Unified One-Command Style Packs (`scripts/professional-video-director--style-packs.mjs`)

Pass `--style <name>` (with or without leading `/`) to `run-video-pipeline.mjs`, `plan-video-edit.mjs`, `generate-kinetic-captions.mjs`, `extract-viral-clips.mjs`, or `render-html-motion.mjs`. Each pack locks together **color grade + caption typography & pill/outline style + cut pacing + punch-in cadence + procedural SFX + HTML theme tokens**:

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

> **Urdu / Arabic RTL Safety:** All 8 Style Packs automatically detect Urdu/Arabic Unicode, switch to `Noto Nastaliq Urdu`, disable uppercase/italic distortion, and preserve full RTL ligatures while retaining the chosen pack's color palette and pill styling. Pass `--fonts-dir ./fonts` to bundle custom `.ttf` files into libass.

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
