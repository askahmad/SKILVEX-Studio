# Edit Plan Gate, Multi-Take Matrix & Final-Render QA Checklist

Complete this sheet **before** burning final exports so every cut, caption fix, and safe-zone check is auditable.

---

## 1. Multi-Take Best-Line Selection (Raw Clips)
| Script Beat / Line | Source Clip(s) | Selected Take & Time Range | Reason (Energy / Cleanliness / Framing) |
| :--- | :--- | :--- | :--- |
| Hook (`0:00-0:03`) | `clip_01.mp4`, `clip_02.mp4` | `clip_02.mp4 [04.10 - 07.40]` | Crisp eye contact, zero filler |

## 2. Whisper / Transcript Correction Sheet (`fixes.json`)
| Misheard Token | Corrected On-Screen Text | Notes |
| :--- | :--- | :--- |
| `cloud` | `Claude` | Proper noun |
| `scale` | `skill` | Domain keyword |

## 3. Cut Plan & Caption Parameters
- **Aspect & Canvas:** `9:16 (1080x1920)` / `16:9 (1920x1080)` / `4:5 (1080x1350)`
- **Source HDR -> Rec.709 Needed?:** `Yes / No`
- **Silence Threshold / Breath Pad:** `0.25s / 0.08s` (`15ms` audio fades)
- **Punch-In Cap:** `<= 1.25x` (never exceed native source pixel ceiling)
- **Caption Preset:** `editorial-kinetic | bold-punch | karaoke-glow | depth-behind-subject | minimal-luxury`
- **SFX Gain Rule:** Subtle (`-16` to `-20 dB`), zero voice masking

## 4. Final-Render Proof Verification (From Final MP4 Only)
- [ ] `ffprobe` verified resolution, fps, `yuv420p`, `aac 48000 Hz`, exact duration
- [ ] 2-pass `loudnorm` / `ebur128` verified (`-14 LUFS`, `<= -1.0 dBTP`)
- [ ] Extracted QA frames checked visually: zero face obstruction, zero safe-zone overflow (`y <= 1470` on `9:16`), zero garbled characters
- [ ] Originals untouched; project deliverables written cleanly to output directory
