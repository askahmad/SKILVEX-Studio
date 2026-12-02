# Scripting, Storyboarding & Retention Pacing Reference

Use this reference during **Phases 2, 3, and 4** when writing production scripts, designing shot lists, and specifying audio targets.

---

## 1. Narrative Architecture & Retention Cadence

| Segment | Typical Share | Objective | Editorial Trigger |
| :--- | :--- | :--- | :--- |
| **Hook** | First `5%–10%` (`0–3s` short / `0–15s` long) | State concrete stakes or visual contrast immediately | Pattern interrupt + bold first frame; zero fade-ins |
| **Setup / Tension** | `15%–20%` | Show why current workflow/status quo fails | Concrete visual proof (screen capture, chart, physical demo) |
| **Core Payoff** | `55%–65%` | Deliver step-by-step insight or product transformation | Visual change every `3–6s` (short) or `10–20s` (long) |
| **Resolution / CTA** | Final `10%–15%` | Summarize key takeaway + single focused next step | Clean end card leaving `1.5–2s` visual hold |

---

## 2. Shot Grammar & Continuity Rules

- **Shot Scale Progression:** Avoid cutting directly between nearly identical framing (`MS` -> `MS` of the same locked camera angle) unless executing an intentional micro-punch (`>= 15–20%` crop jump) or inserting B-roll between takes.
- **30-Degree Rule:** When cutting between two angles of the same subject on set, shift camera angle by at least `30 degrees` (or change focal length/shot size decisively) so the cut feels deliberate rather than accidental.
- **180-Degree Axis Rule:** Keep left-right screen direction consistent across speaker eyelines and physical motion unless a visible camera move or cutaway resets orientation.

---

## 3. Platform Safe-Zone Specifications

| Format | Canvas Size | Critical Hazard Zones to Keep Clear |
| :--- | :--- | :--- |
| **9:16 Vertical** (Reels / TikTok / Shorts) | `1080 x 1920` | Top `220px` (status/back icons), Bottom `380–440px` (captions/handle/CTA), Right `140px` (like/comment/share rail), Left `60px` margin |
| **16:9 Widescreen** (YouTube / Web) | `1920 x 1080` or `3840 x 2160` | Keep essential titles inside inner `90%` action-safe / `85%` title-safe rectangle; reserve bottom-right corner clear of player scrub/watermark controls |
| **4:5 Feed** (LinkedIn / Instagram Feed) | `1080 x 1350` | Keep captions inside central `88%` width and clear of top/bottom `110px` crop bands |

---

## 4. Audio Mixing & Loudness Baseline

- **Capture Spec:** `48 kHz / 24-bit` WAV (matches standard video clock; avoids `44.1 kHz` drift).
- **Dialogue Levels:** Target dialogue peaks around `-6 dBFS` to `-3 dBFS`, average conversational presence clear above background.
- **Integrated Loudness Targets:**
  - Web / YouTube / Social: **`-14 LUFS`** integrated (acceptable range `-15` to `-13 LUFS`), True Peak **`<= -1.0 dBTP`**.
  - Mobile / Podcast-style Speech: **`-16 LUFS`** integrated stereo (`-19 LUFS` mono) when strictly spoken-word focused.
- **Transitions:** Prefer `100ms–300ms` **J-cuts** (incoming audio starts early) and **L-cuts** (outgoing audio trails over next shot) over abrupt simultaneous audio+video cuts; always place `2–4` frame crossfades on dialogue edits to eliminate clicks.
