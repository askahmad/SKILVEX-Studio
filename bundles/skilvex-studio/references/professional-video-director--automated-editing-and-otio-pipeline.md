# Automated Video Editing, Multi-Take Cutting & OpenTimelineIO Pipeline

Synthesizes battle-tested engineering patterns from open-source local editing agents (`ffmpeg-skill`, `cut-video`, `video-agent-skills`, and `remotion-ffmpeg-skill`) into one deterministic, cross-platform workflow.

---

## 1. Environment Probe & Binary Checklist (Measure Phase)

Before touching media in a CLI workspace, check available tools and record exact paths:

| Tool | Purpose | Common Check |
| :--- | :--- | :--- |
| `ffmpeg` + `ffprobe` | Probe streams, silence detect, trim/concat, HDR tone-map, 2-pass `loudnorm`, libass burn-in | `ffmpeg -version` & `ffmpeg -filters \| findstr ass` (or `grep ass`) |
| `whisperx` / `faster-whisper` | Word-level transcription + wav2vec2 forced alignment (`~10–20ms` precision) | `whisperx --help` |
| **Remotion** (optional) | React/TS spring-physics captions, animated UI cards, `<TransitionSeries>` | `npx remotion --version` |
| **SAM 2 / RVM / MediaPipe** (optional) | Alpha subject cutout for 3-layer Text-Behind-Subject depth matting | Local Python venv check |

> **Rule:** On Apple Silicon (`CoreML`), matting runs fast locally. On CPU-only Windows/Linux boxes, run matting in the background while building the cut plan and captions, and tell the user clearly.

---

## 2. Step-by-Step Pipeline (`Measure -> Plan -> Draw -> Render -> Verify`)

### Step A — Media Probe & HDR Detection
```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,color_transfer,sample_rate,channels -of json raw.mp4
```
- If `color_transfer` is `arib-std-b67` (iPhone HLG) or `smpte2084` (PQ HDR), pass `--hdr` to `scripts/professional-video-director--plan-video-edit.mjs` so `zscale` + `hable` tone-maps cleanly to `Rec.709` SDR before grading or burning captions.

### Step B — Word-Level Alignment & Transcript Correction
```bash
whisperx raw.mp4 --model large-v3 --compute_type int8 --output_format json --output_dir ./work
```
- **Multi-take selection:** When multiple raw clips cover the same script, compare each take's transcript, pacing, and energy. Keep the single cleanest take per sentence; reject false starts and stumbles.
- **Mishearing fix pass:** Build `fixes.json` (e.g., `{"cloud":"Claude","scale":"skill","emotion":"Remotion"}`) and pass it to `scripts/generate-kinetic-captions.mjs --fixes fixes.json` before generating subtitles.

### Step C — Cut Plan Gate (`scripts/professional-video-director--plan-video-edit.mjs`)
Generate the deterministic rough-cut manifest, FFmpeg `filter_complex`, and OpenTimelineIO (`.otio`) interchange **before** encoding:
```bash
node scripts/plan-video-edit.mjs --input work/raw.json --video raw.mp4 --out out/rough.mp4 --aspect 9:16 --src-w 2160 --src-h 3840 --fps 30 --write-plan work/plan.json --write-otio out/timeline.otio
```
- Dead air `> 0.25s` collapses while keeping `0.08s` (`80ms`) breath pads on both ends.
- Every kept clip gets `15ms` `afade` in/out to kill edit clicks and pops.
- Punch-ins toggle cleanly (`1.0x <-> 1.2x`, eye-line crop at `32%` height) without exceeding native pixel resolution (`maxCrispScale`).
- Subtle SFX (`subtle-whoosh`, `soft-pop`) sit at `-18 dB` only on visual shifts.

### Step D — Two-Pass Broadcast `loudnorm` (Never Single-Pass!)
1. **Pass 1 (Measure):**
   ```bash
   ffmpeg -i out/rough.mp4 -vn -af "loudnorm=I=-14:LRA=11:tp=-1.0:print_format=json" -f null -
   ```
2. **Pass 2 (Linear Apply — plug exact JSON numbers from Pass 1):**
   ```bash
   ffmpeg -y -i out/rough.mp4 -c:v copy -af "loudnorm=I=-14:LRA=11:tp=-1.0:measured_I=<I>:measured_LRA=<LRA>:measured_tp=<TP>:measured_thresh=<THRESH>:offset=<OFFSET>:linear=true" -ar 48000 -c:a aac -b:a 256k out/master_audio.mp4
   ```

### Step E — Cross-Platform `ass` Path Escaping Trap (Windows / macOS / Linux)
FFmpeg's filter parser breaks on Windows drive colons and backslashes (`C:\work\captions.ass`). Always format paths using forward slashes and escaped colons:
```text
-vf "ass='C\:/work/captions.ass'"
```
`scripts/professional-video-director--generate-kinetic-captions.mjs` handles this automatically via `escapeFfmpegFilterPath()`.

### Step F — Final-Render Proof Verification (Mandatory)
Never trust intermediate drafts or logs alone. On the **final rendered MP4**:
1. Run `ffprobe` to verify exact width, height, fps, `yuv420p`, `aac 48000 Hz`, and duration delta.
2. Run the `verifyCommands` emitted by `plan-video-edit.mjs` to dump PNG stills at the first frame, every punch-in cut, and the final frame:
   ```bash
   ffmpeg -y -ss 0.15 -i out/final_captioned.mp4 -vframes 1 out/qa_frame_01.png
   ```
3. Visually inspect those frames (if vision tools exist) or list them for user sign-off, verifying zero clipped heads, zero safe-zone collisions, zero garbled glyphs, and clean color tone.
