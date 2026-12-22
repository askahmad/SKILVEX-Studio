# Post-Production, Color Pipeline & Delivery Specification Reference

Use this reference during **Phases 5 and 6** to produce clean edit blueprints, avoid technical export degradation, and synchronize handoffs with motion designers.

---

## 1. Editorial Assembly & Cut Hygiene

1. **Tighten Spoken Pauses Without Clipping Breath Energy:** Trim dead air exceeding `~200–300ms` between thoughts while preserving natural human cadence on emphasis beats.
2. **4K-to-1080p Punch-In Ceiling:** When reframing `3840 x 2160` source footage inside a `1920 x 1080` timeline, `100%` timeline scale (`1:1` 1080p) equals a `200%` crop relative to a scaled-to-fit 4K frame—never push beyond `100%` native source pixels (`> 200%` on 1080p fit) without accepting softness.
3. **Screen Capture Clarity:** Record software UI demos at native resolution (or `2x` HiDPI scaled cleanly) matching timeline integer frame rates (`30 fps` or `60 fps`), hiding noisy OS desktop clutter and notifications beforehand.

---

## 2. Color & Delivery Encoding Matrix

| Delivery Target | Resolution & Frame Rate | Color Space | Video Codec & Profile | Audio Codec |
| :--- | :--- | :--- | :--- | :--- |
| **Master Archive** | Timeline native (`3840x2160` / `1920x1080`) | Rec.709 Gamma 2.4 / sRGB web target | Apple ProRes 422 (or 422 HQ) `.mov` | Uncompressed PCM `24-bit / 48 kHz` |
| **YouTube / Web Player (`16:9`)** | `3840x2160` or `1920x1080` (`24/30/60 fps`) | Rec.709 | H.264 High Profile (`20–45 Mbps` 1080p / `45–80 Mbps` 4K, 2-pass VBR) | AAC-LC `320 kbps / 48 kHz` |
| **Social Vertical (`9:16`)** | `1080x1920` (`30` or `60 fps`) | Rec.709 (avoid un-tonemapped HDR iPhone HLG leaks!) | H.264 High@L4.2 (`12–18 Mbps` CBR/VBR) | AAC-LC `256–320 kbps / 48 kHz` |

### Common Color Trap — HDR Mobile Footage in SDR Timelines
Shooting iPhone/Android HDR (`HLG` / `Dolby Vision`) and dropping it straight onto an SDR `Rec.709` timeline without color-space conversion produces blown-out highlights and washed-out skin tones. Always specify explicit Color Space Transform (`Rec.2020 HLG -> Rec.709`) in the edit sheet.

---

## 3. Timecoded Handoff Contract (`motion-graphics-expert`)

When an edit requires custom animated graphics, supply a deterministic cue sheet per slot:

| Cue ID | In Timecode | Out Timecode | Duration | Safe Zone | Content & Motion Intent |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GFX-01` | `00:00.20` | `00:03.00` | `2.8s` | Center 9:16 safe | Kinetic 6-word hook callout; punchy entrance, static hold for reading |
| `GFX-02` | `00:16.00` | `00:21.50` | `5.5s` | Upper-center third | Lower-overhead UI callout badge pointing to metric delta |

Every handoff must freeze:
- Exact timeline `fps` (`24`, `29.97`, `30`, `60`)
- Exact canvas dimensions (`1080x1920`, `1920x1080`, `3840x2160`)
- Alpha channel format if delivered separately (ProRes 4444 Straight/Unmatted Alpha or PNG/WebM sequence)

---

## 4. Studio Audio Chain, Procedural SFX & Subtle Color Looks

### Voice Polish Filterchain (`--voice-polish` in `scripts/professional-video-director--plan-video-edit.mjs`)
- `highpass=f=80` (sub-rumble cut) -> `afftdn=nf=-25` (light denoise) -> `deesser=i=0.35` -> `acompressor=threshold=-18dB:ratio=3:attack=5:release=80:makeup=2` -> `alimiter=limit=-1.0dB`.
- For background music, apply **sidechain ducking** (`sidechaincompress=threshold=0.02:ratio=6:attack=25:release=250` via `--music bg.mp3`) so music automatically dips beneath speech and recovers smoothly in pauses.

### Subtle Skin-Tone-Safe Color Presets (`--color` in `scripts/professional-video-director--plan-video-edit.mjs`)
| Preset | Best For | Look Profile |
| :--- | :--- | :--- |
| `clean-creator` | Talking-head tech & SaaS reels | Gentle contrast (`1.06`), mild crispness (`unsharp`), natural skin tones |
| `warm-editorial` | Founders, lifestyle, storytelling | Slight warm shadows/midtones, crisp highlights, restrained saturation |
| `moody-contrast` | Cinematic hooks & night/desk setups | Deeper blacks (`1.14` contrast), cool shadows, desaturated neon clutter |

### Zero-Download Procedural SFX (`lavfi`)
When no licensed SFX library is present locally, `plan-video-edit.mjs` emits offline `ffmpeg -f lavfi` synthesis commands for `subtle-whoosh` (`-18 dB`), `soft-pop` (`-20 dB`), and `hook-hit` (`-16 dB`) — zero downloads, zero copyright risk.
