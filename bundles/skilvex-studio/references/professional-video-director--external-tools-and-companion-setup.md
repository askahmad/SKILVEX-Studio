# Optional External Tools & Companion Ecosystem Setup

SKILVEX Studio stays **zero-dependency and portable** across hosted web chats and local CLIs. When you want full heavy-media execution on your local machine, pair these verified open-source tools with `scripts/professional-video-director--run-video-pipeline.mjs`:

---

## 1. Core Local Binaries (Recommended)

| Tool | Role | Source / Install Note |
| :--- | :--- | :--- |
| **FFmpeg + `ffprobe` (with `libass`)** | Video cutting, HDR->Rec.709 tone-map, voice polish, 2-pass `loudnorm`, ASS burn-in, frame QA | Windows: `winget install --id Gyan.FFmpeg -e` · macOS: `brew install ffmpeg` · Linux: `sudo apt install -y ffmpeg` |
| **WhisperX** | Fast ASR + wav2vec2 word-level forced alignment (`~10–20ms`) + `pyannote` speaker diarization | https://github.com/m-bain/whisperX (`pip install whisperx`) |
| **Auto-Editor** | Alternate silence/low-motion rough cutter exporting Premiere/Resolve/FCP timelines | https://github.com/WyattBlue/auto-editor |
| **OpenTimelineIO (OTIO)** | Open JSON timeline interchange consumed by DaVinci Resolve / Premiere workflows | https://github.com/AcademySoftwareFoundation/OpenTimelineIO |

---

## 2. Companion Agent Skills (Optional Power-Ups)

| Repository | Best For |
| :--- | :--- |
| https://github.com/remotion-dev/skills | Official Remotion React rules (`/remotion-create`, `/remotion-captions`, `/remotion-best-practices`) |
| https://github.com/kajisho5/ffmpeg-skill | Python + MCP local FFmpeg workbench (`40+` tools) |
| https://github.com/kajisho5/remotion-ffmpeg-skill | Integrated FFmpeg measure -> Remotion draw -> FFmpeg verify workflow |
| https://github.com/louisedesadeleer/cut-video | Transcript-driven long-form cutting with Montreal Forced Aligner (MFA) |

Verify your local setup anytime with:
```text
node scripts/verify-and-review.mjs --check-env
```
*(In hosted web environments without shell access, skip external installs and use the pure-Markdown workflows plus offline spec outputs.)*
