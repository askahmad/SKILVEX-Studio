# Automated Video Editing, Matting & OpenTimelineIO Pipeline (2027)

Use this reference whenever the user provides **raw video clips** and wants hands-on automated editing, dead-air removal, word-level auto-captioning, subject-depth layering, or non-destructive NLE export.

---

## 1. Environment Probe First (Honest Execution Gate)

Before running any editing command in a CLI workspace, check what binaries are installed:
- `ffmpeg` + `ffprobe` (video inspection, trimming, loudnorm, ASS caption burn-in, encoding)
- `whisperx` or `faster-whisper` or `whisper-cli` (audio transcription with **word-level millisecond timestamps**)
- Optional compositors: **Remotion** (`@remotion/captions`, React spring compositions) or **SAM 2 / Robust Video Matting (RVM)** for foreground subject cutouts

If local media binaries are unavailable (e.g., hosted web chat without shell), output the complete deterministic script, `.ass` subtitle file, `.otio` timeline blueprint, and exact copy-paste `ffmpeg` pipeline—never claim a render ran unless executed and observed.

---

## 2. Five-Stage Pro Automated Edit Pipeline

### Stage 1 — Media Audit & Color/Audio Normalization
1. Inspect source with `ffprobe` (`width`, `height`, `r_frame_rate`, `color_transfer`, `sample_rate`).
2. Detect iPhone/Android HDR (`arib-std-b67` HLG or `smpte2084` PQ) and explicitly tone-map to `Rec.709` SDR before grading or burning captions so skin tones and highlights never blow out.
3. Extract clean `48 kHz` mono PCM WAV for transcription while keeping original `48 kHz` stereo for mastering.

### Stage 2 — Intelligent Silence Removal, Filler Trimming & Best-Take Selection
1. Detect dead air via `ffmpeg -af silencedetect=noise=-32dB:d=0.25`.
2. **Never hard-chop vocal tails:** Keep a `70ms–100ms` lead-in/lead-out breath pad around every speech segment and apply `15ms` audio crossfades (`acrossfade`) so edits sound natural instead of robotic.
3. When multiple raw takes exist for the same line, transcribe all takes first, keep the cleanest/most energetic delivery, and discard false starts or filler-heavy retakes (`um`, `uh`, long stumbles).

### Stage 3 — Word-Level Forced Alignment (Exact Millisecond Sync)
- Standard SRT transcription produces sloppy 3–5 second blocks that feel boring and lag behind speech.
- Run **WhisperX** (wav2vec2 forced alignment) to produce word-level JSON (`[{ word, start, end, score }]`) accurate to `~20ms`.
- Feed that word-level JSON into `scripts/professional-video-director--generate-kinetic-captions.mjs` to automatically build phrase chunks, pivot-word emphasis, `.ass` kinetic subtitles, and Remotion caption JSON.

### Stage 4 — Retention Visual Choreography & Depth Layering
1. **4K-to-1080p Motivated Punch-Ins:** On sentence pivots or key takeaways (every `4–7s` in short-form), shift framing cleanly (`100% -> 118%–125%` crop centered on speaker eyes, keeping headroom consistent).
2. **Text-Behind-Subject Depth Matting (3-Layer Stack):**
   - `Layer 3 (Top)`: Subject foreground cutout with alpha mask (SAM 2 / RVM / MediaPipe)
   - `Layer 2 (Mid)`: Oversized kinetic hook word or stat typography
   - `Layer 1 (Base)`: Original talking-head footage
3. **Audio Mastering (2-Pass Broadcast Loudnorm):**
   - Run two-pass `ffmpeg` `loudnorm=I=-14:TP=-1.0:LRA=11` on final dialogue mix.
   - Duck background music `-18 dB` to `-24 dB` beneath voice; place subtle whooshes/risers/UI clicks only on visual transitions.

### Stage 5 — Non-Destructive Interchange (`OpenTimelineIO`) & Verification
- For collaborative or DaVinci Resolve / Premiere Pro finishing, emit **OpenTimelineIO (`.otio`)** JSON timelines capturing clip in/out points, J/L audio overlaps, and marker metadata without duplicating multi-gigabyte footage.
- **Frame-by-Frame QA Before Final Delivery:** Extract verification frames at key cuts and caption peaks (`ffmpeg -ss <time> -vframes 1`) to visually confirm zero safe-zone collisions, zero clipped text, and clean audio-video sync.
