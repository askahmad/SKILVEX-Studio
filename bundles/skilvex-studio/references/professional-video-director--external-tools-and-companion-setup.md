# Local Video Rendering Engines & Companion Ecosystem Setup

SKILVEX Studio stays **zero-dependency and portable** across hosted web chats and local CLIs. For full end-to-end automated video editing on your local machine, configure these **5 core rendering engines** probed automatically by `node scripts/verify-and-review.mjs --check-env`:

---

## 1. The 5 Core Local Rendering Engines

| # | Engine | Role in `professional-video-director` | Install Command |
| :--- | :--- | :--- | :--- |
| **1** | **FFmpeg + `ffprobe` (`libass`)** | Video slicing, jump cuts, HDR->Rec.709 tone-map, background noise removal (`afftdn`/`agate`), quality enhance (`hqdn3d`/`unsharp`), `xfade` transitions, 2-pass `-14 LUFS` mastering, ASS burn-in, frame QA | Windows: `winget install --id Gyan.FFmpeg -e` · macOS: `brew install ffmpeg` · Linux: `sudo apt install -y ffmpeg` |
| **2** | **Whisper (`faster-whisper` / `WhisperX` / `whisper.cpp`)** | Local, offline word-level timestamped transcription & caption syncing (auto-invoked by `run-video-pipeline.mjs` whenever `--transcript` is omitted) | `pip install faster-whisper` (lightweight CPU/GPU) or `pip install whisperx` (adds `pyannote` diarization) or `whisper-cli` (`whisper.cpp`) |
| **3** | **`yt-dlp`** | Downloading high-resolution authorized reference clips, public-domain/CC footage, and user-owned channel videos (`yt-dlp -f "bv*+ba/b" --merge-output-format mp4`) | Windows: `winget install --id yt-dlp.yt-dlp -e` or `pip install yt-dlp` · macOS: `brew install yt-dlp` |
| **4** | **Remotion (`@remotion/captions`)** | Programmatic React kinetic captions, titles, `<TransitionSeries>`, and spring motion graphics (paired with `assets/professional-video-director--remotion-reel-starter.md`) | `npx create-video@latest` (Node.js `>= 20` + `npx`) |
| **5** | **HyperFrames / Local Chrome CDP (`render-html-motion.mjs` + `render-css-captions.mjs`)** | Styled HTML/CSS video overlays, 3D glass/paper graphic cards, and transparent RGBA CSS3 captions piped frame-accurately into FFmpeg with zero npm dependencies | Built into `scripts/` — automatically detects local Google Chrome, Edge, or Chromium |

---

## 2. Companion Open-Source Tools & Skills (Optional)

| Tool / Repository | Best For |
| :--- | :--- |
| https://github.com/remotion-dev/skills | Official Remotion React rules (`/remotion-create`, `/remotion-captions`, `/remotion-best-practices`) |
| https://github.com/heygen-com/hyperframes | HTML/CSS/GSAP programmatic video skill |
| https://github.com/kajisho5/ffmpeg-skill | Python + MCP local FFmpeg workbench (`40+` tools) |
| https://github.com/WyattBlue/auto-editor | Standalone silence/low-motion rough cutter exporting Premiere/Resolve/FCP timelines |
| https://github.com/AcademySoftwareFoundation/OpenTimelineIO | Open JSON timeline interchange consumed by DaVinci Resolve / Premiere workflows |

Verify all 5 engines anytime with:
```text
node scripts/verify-and-review.mjs --check-env
```
*(In hosted web environments without shell access, skip external installs and use the pure-Markdown workflows plus offline spec outputs.)*
