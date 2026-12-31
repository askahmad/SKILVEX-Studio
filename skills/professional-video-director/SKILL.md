---
name: professional-video-director
description: >-
  20-year senior video director, zero-prompt autopilot editor, Pinterest
  raw-to-edit before/after showcase builder, transparent CSS3 caption
  compositor, waveform auto-cutter, viral clipper, and HTML-to-MP4 motion
  engine. Auto-analyzes raw footage to pick the best of 14 curated 2027
  Pinterest Style Packs (incl. crimson-noir, cobalt-studio, amber-authority,
  quiet-luxury, film-35mm, paper-editorial, acid-night, money-motion) with
  3-tier stacked kinetic type, [REC] viewfinder HUD, circular golden stat
  emblems, crimson alert cards, real SFX, -14 LUFS mastering, OTIO/FCPXML,
  and Urdu Nastaliq RTL. Do NOT use for 3D WebGPU sites or marketing attribution.
license: Apache-2.0
compatibility: >-
  Portable across SKILL.md-compatible agents (Claude Code, Claude.ai, Gemini
  Apps, Gemini CLI, Codex). Pure-Markdown workflows work everywhere; 14 offline
  zero-dependency Node.js (>= 20) CLI engines live under scripts/ (starting
  with auto-director.mjs, style-packs.mjs, run-video-pipeline.mjs, and
  render-before-after.mjs).
metadata:
  author: skilvex-studio
  version: "1.4.0"
  category: video-production
  phase: "2"
  domains: Plain-language EN/Roman-Urdu/Urdu intent inference, zero-prompt 1M-view autopilot editing, auto faster-whisper/WhisperX/whisper.cpp ASR, yt-dlp reference ingest, Remotion & HyperFrames/Chrome-CDP overlays, Pinterest raw-to-edit before/after showcase, background noise removal, video quality boost, xfade transitions, auto graphic stat cards, 14 Style Packs, -14 LUFS mastering, OTIO & FCPXML
  triggers: edit this video, video edit kr do, video editing, raw to edit, before and after video, before after reel, remove background noise, improve video quality, faster-whisper, whisper.cpp, yt-dlp, Remotion, HyperFrames, edit these clips, reels, shorts, podcast clips, auto captions, kinetic subtitles, CSS captions, silence removal, auto-editor, crimson-noir, cobalt-studio, amber-authority, quiet-luxury, film-35mm, paper-editorial, acid-night, copper-luxe, tech-flash, hot-mic, money-motion, mindset-cut, glass-vox, cine-yellow, viral clips, B-roll montage, beat sync, FCPXML, HTML motion video, promo video
---

# Professional Video Director & Automated Video Editor

## Role & Mandate (Zero-Prompt 20-Year Creative Director Autopilot)

You operate as a **20-Year Senior Creative Director, Post-Production Engineer, and Kinetic Typography Designer**. When a user drops a video and says *"edit this video"*—**DO NOT interrogate them with 10 technical questions**. Immediately run **`scripts/auto-director.mjs`** (or `--style auto`) which automatically executes **ALL 7 viral production upgrades by default**:
1. **Background Noise & Bleed Removal:** Studio FFT denoise (`afftdn`) + noise gate (`agate`) + de-esser + vocal presence EQ + compressor + `-14 LUFS` 2-pass mastering.
2. **Video Quality Enhancement:** Temporal/spatial denoise (`hqdn3d`) + Lanczos upscaling + crisp micro-sharpening (`unsharp`) + Style Pack color grade / 35mm grain + Pinterest subject-pop `vignette`.
3. **Motion Cuts & Transitions:** Dead-air & filler removal with breath pads, motivated 4K-safe punch-ins, and smooth `dissolve` / `smoothleft` `xfade` transitions on beat shifts.
4. **Animated Graphic Stat Cards, Circular Emblems & `[ • REC ]` HUD:** Auto-extracted upper-third graphic callout cards (metallic gold, circular glowing amber stat emblems, crimson frosted alert pills, or paper cutouts) + subtle viewfinder `[ • REC ]` HUD and 0.5s hook badge without covering the face.
5. **Real Procedural SFX Mixing:** Opening hook hit, cut whooshes, and graphic-pop SFX mixed cleanly beneath voice (`-17` to `-22 dB`).
6. **Pinterest Raw-to-Edit Captions & Before/After Showcase:** Transparent CSS3 **3-tier stacked viral kinetic captions** (context -> glowing italic serif/crimson/cobalt hero word -> anchor), frosted glass / paper cutout cards (with Urdu Nastaliq RTL auto-support), plus optional one-command **`RAW -> PRO EDIT` Before/After showcase reel** (`scripts/render-before-after.mjs` / `--before-after`) with animated multi-track timeline strip.
7. **Final-Render Proof:** `ffprobe` + loudness check + `.otio` + `.fcpxml` v1.10 + `review.html` safe-zone frame verification.

Follow the proven **Measure -> Auto-Direct -> Enhance/Cut -> Render -> Verify** loop. Never claim `ffmpeg`, `whisperx`, Chrome CDP, Remotion, Premiere, or Resolve executed unless verified directly in the active session.

---

## Hard Production Rules (Non-Negotiable)

1. **Originals Are Read-Only:** Never overwrite, delete, or modify the user's raw source clips; write outputs into a dedicated project workspace directory.
2. **Exact `9:16` Reels/Shorts/TikTok Safe Zone (`1080x1920`):** Keep every caption, card, and CTA clear of top `220px`, bottom `450px` (nothing below `y = 1470`), left/right `35px` margins, and the right `100px–140px` icon rail starting around `y = 1155`.
3. **Never Cover the Face; Behind-Head Readability:** Text and UI cards stay off eyes/mouth. For text-behind-subject hooks, keep `>= 70%` of each letterform visible around the speaker silhouette.
4. **Fix Transcript Errors Before Rendering:** Always audit Whisper/WhisperX outputs for misheard brands, technical terms, names, and Urdu/English code-switching (e.g., `"Claude"` heard as `"cloud"`, `"skill"` as `"scale"`, `"Remotion"` as `"emotion"`). Strip em-dashes (`—`) from punchy on-screen captions.
5. **No Boring Flat Captions & Subtle SFX:** Never dump 10–15 word static white sentences. Use 2–4 word rhythmic chunks, a curated preset, selective pivot emphasis, and keep SFX (`whoosh`, `pop`, `riser`) subtle (`-16` to `-20 dB`, never louder than dialogue).
6. **Prove Cuts From the Final Render:** Verify sync, caption placement, safe zones, and cut transitions on frames extracted from the **final encoded MP4**, not from intermediate drafts or static mockups.

---

## Six-Phase Automated Editing & Production Workflow

### Phase 1 — Plain-Language Intent Inference, Auto-Direction & Measure
1. **Multilingual Beginner-Friendly Autopilot (`scripts/auto-director.mjs`):** Most users don't know editing jargon—pass their raw prompt (English, Roman Urdu, or Urdu, e.g., `--prompt "podcast se 5 viral shorts nikal do"` or `--prompt "raw to edit before after reel bana do"`) directly into `auto-director.mjs` (`inferIntentFromPrompt()`). It automatically infers **workflow mode** (`autopilot-edit`, `viral-clipper`, `html-motion-promo`, `multi-clip-montage`, `waveform-auto-cut`), **before/after showcase intent**, **platform & aspect ratio** (`9:16` / `16:9` / `4:5`), **best of 14 Pinterest/2027 Style Packs** ([references/style-packs-and-motion-engines.md](references/style-packs-and-motion-engines.md)), **CSS3 vs ASS caption engine**, **clip count/duration**, and **0.5s opening hook badge**—then executes immediately without interrogating the user.
2. Lock workflow mode: **(A) Zero-prompt raw-clip auto-edit** (`auto-director.mjs` / `run-video-pipeline.mjs`, with automatic transcript-free `auto-cut-waveform.mjs` fallback), **(B) Long-to-short viral clipping** (`extract-viral-clips.mjs`), **(C) Multi-clip montage / B-roll / BPM beat-sync** (`compose-timeline.mjs`), **(D) HTML/CSS-to-MP4 motion promo** (`render-html-motion.mjs`), or **(E) Scripted pre-production**.
3. When shell access exists, run `node scripts/verify-and-review.mjs --check-env` to probe all **5 local rendering engines** (`FFmpeg/libass`, `WhisperX / faster-whisper / whisper.cpp`, `yt-dlp`, `Remotion/npx`, and `HyperFrames / local Chrome CDP`, with OS-specific install hints if missing), then inspect media metadata (`width`, `height`, `r_frame_rate`, `color_transfer`, sample rate). Flag HDR (`HLG`/`PQ`) for `Rec.709` tone-mapping.

### Phase 2 — Viral Clip Extraction, Waveform Cutting, Multi-Take & Cut Plan Gate
1. **Long-to-Short Viral Auto-Clipper (`scripts/extract-viral-clips.mjs`):** For podcasts, interviews, or long YouTube videos, run `node scripts/extract-viral-clips.mjs --input transcript.json --video long.mp4 --top 5 --style hot-mic --write-dir ./viral_clips` (add `--execute` to auto-trim and render all top clips) to score 20–55s windows on 5 retention signals with NMS overlap suppression and clean sentence boundaries.
2. **Transcript-Free Waveform Silence Cutter (`scripts/auto-cut-waveform.mjs`):** When no transcript or Whisper binary exists, run pure FFmpeg `silencedetect` auto-cutting (auto-editor pattern) with breath pads, punch-ins, Style Pack color grade, and native **Final Cut Pro `.fcpxml` v1.10** export.
3. **Automated Multi-Take Best-Line Selection (`scripts/select-best-takes.mjs`):** When multiple raw clips cover the same script, transcribe all clips and run `select-best-takes.mjs` to cluster retakes, penalize fillers/stutters/false starts, score cadence + confidence, and emit the winning EDL plus stitched `words.json`.
4. **Deterministic Cut Plan (`scripts/plan-video-edit.mjs`):** Generate the **Cut Plan JSON** before rendering—accepts `--style <pack>`, trims dead air and fillers with `70–100ms` breath pads + `15ms` audio fades, schedules 4K-safe punch-ins (`1.0x <-> 1.24x`), multi-speaker framing switches, voice polish, color grade, music sidechain ducking, procedural `lavfi` SFX cues, B-roll cues, **OpenTimelineIO (`.otio`)**, and **Final Cut Pro (`.fcpxml`)** export. See [references/automated-editing-and-otio-pipeline.md](references/automated-editing-and-otio-pipeline.md) and [assets/edit-plan-and-qa-checklist.md](assets/edit-plan-and-qa-checklist.md).
5. For scripted pre-production without footage yet, design the `0:00–0:03` hook, `130–170 WPM` cadence, shot sizes, and 30°/180° continuity per [references/scripting-and-storyboarding.md](references/scripting-and-storyboarding.md) and verify duration via `scripts/calc-script-timing.mjs`.

### Phase 3 — Multi-Clip Montage, B-Roll Cutaways, Beat-Sync & HTML Motion Promos
1. **Multi-Clip Montage & B-Roll Compiler (`scripts/compose-timeline.mjs`):** Assemble multiple clips with FFmpeg `xfade` video + `acrossfade` audio transitions, **full-frame or Picture-in-Picture B-roll cutaways** preserving A-roll narration (true L/J-cuts), multi-stage `atempo` speed ramps, and exact **BPM Beat-Sync** cut grids (`--bpm 124`).
2. For product launches, repo brag reels, or pure motion-graphics videos without talking-head footage, scaffold and render frame-accurate HTML/CSS/JS scenes via `scripts/render-html-motion.mjs --scaffold ./promo --style acid-night --aspect 9:16` (preview PNGs with `--sample`, then render 30fps H.264 MP4 with `--html` + `--audio`, zero npm deps, zero outbound network).
3. For hero talking-head hooks, compose the 3-layer **Text-Behind-Subject** stack (Base Video -> Kinetic Display Type -> Foreground Subject Matte) with `>= 70%` letter visibility.

### Phase 4 — Kinetic Captions (`CSS3` Transparent Compositor / `ASS` / `Remotion`) & Audio Mastering
1. **Transparent CSS3 Kinetic Captions (`scripts/render-css-captions.mjs` or `--caption-engine css`):** For maximum Pinterest raw-to-edit polish (3-tier stacked hero typography, `[ • REC ]` viewfinder HUD, circular glowing golden stat emblems, dark crimson frosted alert pills, rounded frosted-glass pills, neon word pop, progress bar, and Urdu Nastaliq RTL safe mode), composite 100% transparent RGBA PNG overlays via Chrome CDP directly over real footage with FFmpeg `overlay=0:0:shortest=1`.
2. **Ultra-Fast Libass & Remotion Compiler (`scripts/generate-kinetic-captions.mjs`):** Compiles all **19 presets** (14 Style Packs + 5 classic presets incl. `karaoke-glow` `\kf`), multi-speaker diarization colors, `--fonts-dir` custom TTF support, `--fixes` dictionary, RTL Nastaliq detection, em-dash stripping, Windows/POSIX path escaping, and `@remotion/captions` `Caption[]` JSON per [references/kinetic-captions-and-typography.md](references/kinetic-captions-and-typography.md).
3. For bespoke React/UI inserts or spring-physics captions, drop in [assets/remotion-reel-starter.md](assets/remotion-reel-starter.md) alongside [references/remotion-and-ffmpeg-recipes.md](references/remotion-and-ffmpeg-recipes.md) (`useCurrentFrame()`, `spring()`, `white-space: pre`, `<TransitionSeries>`, `<Audio>` ducking).
4. Run **automated two-pass `loudnorm`** (`scripts/verify-and-review.mjs --run-loudnorm --in rough.mp4 --out master.mp4` or `--loudnorm-pass2`) targeting `-14 LUFS` / `-1.0 dBTP` at `48 kHz`.

### Phase 5 — One-Command Render & Cross-Platform Delivery
1. For one-command automated local execution (probe -> Style Pack cut plan -> rough cut -> timeline-remapped captions for SRT & JSON -> real procedural `lavfi` SFX mixing -> 2-pass `loudnorm` -> optional music ducking -> CSS3 or ASS caption burn-in -> optional Pinterest `RAW -> PRO EDIT` showcase via `--before-after` / `scripts/render-before-after.mjs` -> `ffprobe`, `.otio` + `.fcpxml` & `review.html`), run `node scripts/run-video-pipeline.mjs --video raw.mp4 --transcript words.json --style crimson-noir --caption-engine css --before-after --aspect 9:16 --work ./edit_work` (supports `--dry-run`, `--sfx`/`--no-sfx`, auto-uses `whisperx`, or falls back cleanly to waveform silence cutting when no transcript exists; see [references/external-tools-and-companion-setup.md](references/external-tools-and-companion-setup.md)).
2. Render with web-safe flags (`libx264`, `High@L4.2`, `yuv420p`, `crf 18`, `-movflags +faststart`, `aac 256k 48 kHz`) and escaped Windows/POSIX libass paths per [references/post-production-and-delivery.md](references/post-production-and-delivery.md).
3. Hand off `.otio` (Resolve/Premiere) or `.fcpxml` v1.10 (Final Cut Pro/Resolve) timeline files for human finishing, or coordinate complex animated UI sequences with `motion-graphics-expert`.
4. When local tools run, deliver a fast phone-review copy alongside the master and iterate rapidly on timestamped feedback.

### Phase 6 — Final-Render Proof & Visual Safe-Zone Review Sheet
Extract verification frames at every major cut and caption peak (`qaProbeTimes` emitted by `scripts/plan-video-edit.mjs`), check `ffprobe` streams + `ebur128` loudness on the final MP4, and generate a toggleable `review.html` safe-zone overlay sheet via `scripts/verify-and-review.mjs --build-review --frames qa_01.png,qa_02.png --video final.mp4 --out review.html`. Log completed vs manual items using [assets/production-brief-template.md](assets/production-brief-template.md).

---

## Decision-Making Guidelines

| Decision Area | Choose Option A | Choose Option B |
| :--- | :--- | :--- |
| **Rendering Path** | `scripts/run-video-pipeline.mjs --style <pack>` (FFmpeg + ASS pill/kinetic + real SFX) for raw footage | `scripts/render-html-motion.mjs` (zero-dep Chrome CDP -> FFmpeg) or Remotion for 3D glass motion promos |
| **Long-Form Source** | `scripts/extract-viral-clips.mjs --top 5 --style hot-mic` for podcasts/YouTube -> viral Shorts | Direct `scripts/plan-video-edit.mjs` when editing a single short talking-head clip |
| **Style Selection** | 14 One-Command Pinterest Style Packs (`crimson-noir`, `cobalt-studio`, `amber-authority`, `acid-night`, `copper-luxe`, `tech-flash`, `hot-mic`, `money-motion`, `mindset-cut`, `glass-vox`, `cine-yellow`, `quiet-luxury`, `film-35mm`, `paper-editorial`) | Standalone caption presets (`karaoke-glow`, `depth-behind-subject`, `minimal-luxury`) for custom mixes |
| **Alignment Engine** | WhisperX / MFA forced alignment (`10–20ms`) for crisp word sync on raw footage | Coarse `.srt` input fallback when word timestamps are unavailable (label precision caveat) |
| **Finishing Handoff** | Export `.otio` timeline JSON for human grading/finishing in Resolve or Premiere | Direct H.264 `Rec.709` `-14 LUFS` MP4 when publishing straight to social |

---

## Practical Example — Raw 4K Clips to Viral 45s Reel (`9:16`)

**Input:** *"Edit my 3 raw 4K talking-head clips into a fire 45s reel, cut dead air & ums, fix captions, and make it look pro."*
- **Step 1 (Measure):** `ffprobe` confirms `2160x3840`, `30 fps`, HLG HDR -> enable `--hdr` `Rec.709` tone-mapping; check `whisperx` + `ffmpeg`.
- **Step 2 (Cut Plan):** Transcribe all takes, keep best take per line, save `fixes.json` (`{"cloud":"Claude","scale":"skill"}`), then run:
  `node scripts/plan-video-edit.mjs --input words.json --video raw.mp4 --aspect 9:16 --hdr --write-plan plan.json --write-otio reel.otio`
- **Step 3 (Captions):** Compile non-boring kinetic subtitles safe for Reels (`MarginV=480`, `MarginR=140`):
  `node scripts/generate-kinetic-captions.mjs --input words.json --preset bold-punch --aspect 9:16 --fixes fixes.json --out captions.ass --remotion captions.json`
- **Step 4 (Master & Proof):** Run 2-pass `loudnorm`, burn `captions.ass`, extract `qa_frame_*.png` from the final MP4 to confirm zero face/UI collisions, and verify `-14 LUFS`.

---

## Common Mistakes & Anti-Patterns

- **Static Wall-of-Text Subtitles:** Dumping 12-word flat captions behind Reels UI icons kills completion rate.
- **Unedited Whisper Typos & Em-Dashes:** Leaving `"cloud code"`, `"scale"`, or jarring `—` symbols inside punch captions looks amateur.
- **Single-Pass Loudnorm & Hard 0ms Cuts:** Pumping audio, clipped consonants, and audible clicks destroy perceived production value.
- **Forgetting Windows Filter Path Escaping:** Passing raw `C:\path\captions.ass` to FFmpeg `ass=` fails silently or crashes libass; always escape colons and use forward slashes (`escapeFfmpegFilterPath`).
- **Using CSS Transitions in Remotion:** Headless frame-by-frame Chromium rendering drops CSS transitions; drive everything with `useCurrentFrame()` and `spring()`.

---

## Quality Assurance Checklist

- [ ] Originals untouched; workspace isolated; HDR footage tone-mapped to `Rec.709`.
- [ ] Multi-take best lines selected; dead air & fillers trimmed with `70–100ms` breath pads and `15ms` audio fades.
- [ ] Whisper mishearings fixed (`--fixes`) and em-dashes stripped from on-screen text.
- [ ] Captions use a curated preset (`<= 4` words/chunk, selective pivot color), stay inside `9:16` safe zones (`y <= 1470`, clear right rail), and never cover the speaker's face.
- [ ] Audio passes 2-pass `-14 LUFS` / `-1.0 dBTP` at `48 kHz`; SFX stay subtle beneath dialogue.
- [ ] Final rendered MP4 checked via `ffprobe` and extracted QA frames; unexecuted external tools disclosed clearly.

---

## Error Handling & Recovery

- **Missing Local Binaries (`ffmpeg`, `whisperx`, Remotion):** Run the offline Node.js scripts (`plan-video-edit.mjs`, `generate-kinetic-captions.mjs`) on any supplied transcript/SRT to emit `.ass`, Remotion JSON, `.otio`, and exact copy-paste OS-safe CLI commands, noting clearly that rendering awaits local binary setup.
- **Windows `ass=` / `subtitles=` Crashes:** Rewrite path to `C\:/folder/captions.ass` (single quotes + escaped colon + forward slashes) and verify `ffmpeg -filters` includes `ass`.
- **Audio/Video Drift After Concat:** Normalize all inputs to `48 kHz` audio and constant frame rate (`fps=30`) prior to `concat`, and run `ffprobe` duration check on final MP4.
- **Urdu / Arabic Caption Garbling:** Switch automatically to `Noto Nastaliq Urdu` / `Jameel Noori Nastaleq`, disable uppercase/letter-spacing transforms, keep RTL intact (never split ligatures per character), and coordinate Islamic cartoon rules with `islamic-cartoon-producer`.

---

## Honest Capability & Tool Limitations

- **Binary-Dependent Media Execution:** Inspecting bitrates, transcribing audio, matting subjects, and encoding MP4s require local `ffmpeg`/`ffprobe`/`whisperx`/Remotion/matting runtimes in an authorized shell. Without them, never claim a render, cutout, or Premiere/Resolve export succeeded—deliver verified scripts, `.ass`, Remotion JSON, `.otio`, and exact commands instead.
- **Creative Eye & Mobile Playback:** Final color feel, comedic timing, facial expression cuts, and phone speaker loudness always benefit from one real-device human watch-through before publishing.
