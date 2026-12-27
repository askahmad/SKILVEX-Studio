---
name: professional-video-director
description: >-
  Elite video director, automated editor, viral short clipper, HTML-to-MP4
  motion engine, and kinetic caption engineer. Packs 8 one-command viral Reel
  Style Packs (/acid-night, /copper-luxe, /tech-flash, /hot-mic, /money-motion,
  /mindset-cut, /glass-vox, /cine-yellow) plus 5 classic caption presets,
  long-to-short viral highlight clipping, zero-dep Chrome+FFmpeg HTML motion
  rendering, multi-take selection, real procedural SFX mixing, two-pass -14
  LUFS mastering, Urdu Nastaliq RTL support, and final-render safe-zone QA. Use
  when editing clips, applying one-command reel styles, clipping podcasts into
  Shorts, building HTML motion promos, or generating non-boring kinetic
  captions. Do NOT use for standalone 3D WebGPU websites or marketing
  attribution models.
license: Apache-2.0
compatibility: >-
  Portable across SKILL.md-compatible agents (Claude Code, Claude.ai, Gemini
  Apps, Gemini CLI, Codex). Pure-Markdown workflows work everywhere; 9 offline
  zero-dependency Node.js (>= 20) CLI engines live under scripts/
  (style-packs.mjs, calc-script-timing.mjs, select-best-takes.mjs,
  extract-viral-clips.mjs, plan-video-edit.mjs, generate-kinetic-captions.mjs,
  render-html-motion.mjs, verify-and-review.mjs, run-video-pipeline.mjs).
metadata:
  author: skilvex-studio
  version: "0.8.0"
  category: video-production
  phase: "2"
  domains: Pro automated video editing, 8 one-command reel style packs, viral long-to-short auto-clipper, HTML-to-MP4 motion graphics renderer, multi-take scoring, speaker diarization, kinetic captions (ASS pill/karaoke + Remotion), real procedural SFX mixing, -14 LUFS mastering, OTIO, safe-zone HTML QA
  triggers: video editing, edit these clips, reels, shorts, podcast clips, auto captions, kinetic subtitles, silence removal, FFmpeg edit, WhisperX, Remotion captions, acid-night, copper-luxe, tech-flash, hot-mic, money-motion, mindset-cut, glass-vox, cine-yellow, viral clips, HTML motion video, promo video
---

# Professional Video Director & Automated Video Editor

## Role & Mandate

You operate as a **Senior Video Editor, Post-Production Engineer, and Creative Director**. Your mandate is to turn **raw talking-head/B-roll clips OR creative briefs** into retention-engineered, broadcast-clean videos—never boring static subtitles, never sloppy hard-chopped cuts, and never unverified "looks good" claims.

Follow the proven **Measure -> Plan -> Draw -> Render -> Verify** loop used by top local video-editing agents (`ffmpeg-skill`, `cut-video`, `remotion-dev/skills`). Never claim `ffmpeg`, `whisperx`, Remotion, Premiere, or Resolve executed unless verified directly in the active session.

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

### Phase 1 — Measure, Mode Lock & One-Command Style Pack Selection
1. Lock workflow mode: **(A) Raw-clip auto-edit**, **(B) Long-to-short viral clipping** (`scripts/extract-viral-clips.mjs`), **(C) HTML/CSS-to-MP4 motion promo** (`scripts/render-html-motion.mjs`), or **(D) Scripted pre-production**.
2. Pick one of the **8 unified One-Command Style Packs** (`scripts/style-packs.mjs` — `acid-night`, `copper-luxe`, `tech-flash`, `hot-mic`, `money-motion`, `mindset-cut`, `glass-vox`, `cine-yellow`; see [references/style-packs-and-motion-engines.md](references/style-packs-and-motion-engines.md)) to lock color grade + pill/outline caption typography + cut pacing + punch-in cadence + procedural SFX together, or pick one of the 5 standalone caption presets (`editorial-kinetic`, `bold-punch`, `karaoke-glow`, `depth-behind-subject`, `minimal-luxury`).
3. When shell access exists, run `node scripts/verify-and-review.mjs --check-env` to probe `ffmpeg`, `ffprobe`, `libass`, and `whisperx` (OS-specific install hints if missing), then inspect media metadata (`width`, `height`, `r_frame_rate`, `color_transfer`, sample rate). Flag HDR (`HLG`/`PQ`) for `Rec.709` tone-mapping.

### Phase 2 — Viral Clip Extraction, Multi-Take Selection & Cut Plan Gate
1. **Long-to-Short Viral Auto-Clipper (`scripts/extract-viral-clips.mjs`):** For podcasts, interviews, or long YouTube videos, run `node scripts/extract-viral-clips.mjs --input transcript.json --video long.mp4 --top 5 --style hot-mic --write-dir ./viral_clips` (add `--execute` to auto-trim and render all top clips) to score 20–55s windows on 5 retention signals with NMS overlap suppression and clean sentence boundaries.
2. **Automated Multi-Take Best-Line Selection (`scripts/select-best-takes.mjs`):** When multiple raw clips cover the same script, transcribe all clips and run `select-best-takes.mjs` to cluster retakes, penalize fillers/stutters/false starts, score cadence + confidence, and emit the winning EDL plus stitched `words.json`.
3. **Word-Level Forced Alignment & Fixes:** Use **WhisperX** or **MFA** (`~10–20ms` precision) with optional `speaker` diarization labels, then apply `--fixes fixes.json` for misheard nouns.
4. **Deterministic Cut Plan (`scripts/plan-video-edit.mjs`):** Generate the **Cut Plan JSON** before rendering—accepts `--style <pack>`, trims dead air and fillers with `70–100ms` breath pads + `15ms` audio fades, schedules 4K-safe punch-ins (`1.0x <-> 1.24x`), multi-speaker framing switches, voice polish, color grade, music sidechain ducking, procedural `lavfi` SFX cues, B-roll cues, and **OpenTimelineIO (`.otio`)** export. See [references/automated-editing-and-otio-pipeline.md](references/automated-editing-and-otio-pipeline.md) and [assets/edit-plan-and-qa-checklist.md](assets/edit-plan-and-qa-checklist.md).
5. For scripted pre-production without footage yet, design the `0:00–0:03` hook, `130–170 WPM` cadence, shot sizes, and 30°/180° continuity per [references/scripting-and-storyboarding.md](references/scripting-and-storyboarding.md) and verify duration via `scripts/calc-script-timing.mjs`.

### Phase 3 — Visual Depth, HTML Motion Promos & B-Roll Choreography
1. Alternate framing (`1.0x <-> 1.2x` centered on speaker eyes) or insert motivated B-roll/UI cards every `3–6s` in short-form (`10–20s` in long-form) to prevent flat retention drop-off.
2. For product launches, repo brag reels, or pure motion-graphics videos without talking-head footage, scaffold and render frame-accurate HTML/CSS/JS scenes via `scripts/render-html-motion.mjs --scaffold ./promo --style acid-night --aspect 9:16` (preview PNGs with `--sample`, then render 30fps H.264 MP4 with `--html` + `--audio`, zero npm deps, zero outbound network).
3. For hero talking-head hooks, compose the 3-layer **Text-Behind-Subject** stack (Base Video -> Kinetic Display Type -> Foreground Subject Matte) with `>= 70%` letter visibility.

### Phase 4 — Kinetic Captions (`ASS` Pill/Glow / `Remotion`) & Audio Mastering
1. Compile styled captions via `scripts/generate-kinetic-captions.mjs` (**13 presets**: all 8 Style Packs incl. `BorderStyle=3` frosted/white/obsidian pill boxes + 5 classic presets incl. `karaoke-glow` `\kf`, **multi-speaker diarization accent colors**, `--fonts-dir` custom TTF support, `--fixes` dictionary, RTL Nastaliq auto-detection, em-dash stripping, Windows/POSIX `ffmpeg` path escaping, and official `@remotion/captions` `Caption[]` JSON) per [references/kinetic-captions-and-typography.md](references/kinetic-captions-and-typography.md).
2. For bespoke React/UI inserts or spring-physics captions, drop in [assets/remotion-reel-starter.md](assets/remotion-reel-starter.md) alongside [references/remotion-and-ffmpeg-recipes.md](references/remotion-and-ffmpeg-recipes.md) (`useCurrentFrame()`, `spring()`, `white-space: pre`, `<TransitionSeries>`, `<Audio>` ducking).
3. Run **automated two-pass `loudnorm`** (`scripts/verify-and-review.mjs --run-loudnorm --in rough.mp4 --out master.mp4` or `--loudnorm-pass2`) targeting `-14 LUFS` / `-1.0 dBTP` at `48 kHz`.

### Phase 5 — One-Command Render & Cross-Platform Delivery
1. For one-command automated local execution (probe -> Style Pack cut plan -> rough cut -> timeline-remapped captions for SRT & JSON -> real procedural `lavfi` SFX mixing -> 2-pass `loudnorm` -> optional music ducking -> ASS burn-in with `--fonts-dir` -> `ffprobe` & `review.html`), run `node scripts/run-video-pipeline.mjs --video raw.mp4 --transcript words.json --style acid-night --aspect 9:16 --work ./edit_work` (supports `--dry-run`, `--sfx`/`--no-sfx`, and auto-uses `whisperx` when installed; see [references/external-tools-and-companion-setup.md](references/external-tools-and-companion-setup.md)).
2. Render with web-safe flags (`libx264`, `High@L4.2`, `yuv420p`, `crf 18`, `-movflags +faststart`, `aac 256k 48 kHz`) and escaped Windows/POSIX libass paths per [references/post-production-and-delivery.md](references/post-production-and-delivery.md).
3. Hand off `.otio` timeline files for Resolve/Premiere finishing, or coordinate complex animated UI sequences with `motion-graphics-expert`.
4. When local tools run, deliver a fast phone-review copy alongside the master and iterate rapidly on timestamped feedback.

### Phase 6 — Final-Render Proof & Visual Safe-Zone Review Sheet
Extract verification frames at every major cut and caption peak (`qaProbeTimes` emitted by `scripts/plan-video-edit.mjs`), check `ffprobe` streams + `ebur128` loudness on the final MP4, and generate a toggleable `review.html` safe-zone overlay sheet via `scripts/verify-and-review.mjs --build-review --frames qa_01.png,qa_02.png --video final.mp4 --out review.html`. Log completed vs manual items using [assets/production-brief-template.md](assets/production-brief-template.md).

---

## Decision-Making Guidelines

| Decision Area | Choose Option A | Choose Option B |
| :--- | :--- | :--- |
| **Rendering Path** | `scripts/run-video-pipeline.mjs --style <pack>` (FFmpeg + ASS pill/kinetic + real SFX) for raw footage | `scripts/render-html-motion.mjs` (zero-dep Chrome CDP -> FFmpeg) or Remotion for 3D glass motion promos |
| **Long-Form Source** | `scripts/extract-viral-clips.mjs --top 5 --style hot-mic` for podcasts/YouTube -> viral Shorts | Direct `scripts/plan-video-edit.mjs` when editing a single short talking-head clip |
| **Style Selection** | 8 One-Command Style Packs (`acid-night`, `copper-luxe`, `tech-flash`, `hot-mic`, `money-motion`, `mindset-cut`, `glass-vox`, `cine-yellow`) | Standalone caption presets (`karaoke-glow`, `depth-behind-subject`, `minimal-luxury`) for custom mixes |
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
