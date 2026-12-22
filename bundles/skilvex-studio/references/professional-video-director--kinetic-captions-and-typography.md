# Pro Kinetic Captions, Safe Zones & Retention Typography (2027)

Replaces flat, boring default subtitles with **editorial, broadcast-grade kinetic captions** tuned for mobile watch time and zero UI collisions.

---

## 1. Exact Safe-Zone Geometry & Face Clearance (`9:16` `1080x1920`)

| Boundary | Exact Pixel Limit | Why It Exists |
| :--- | :--- | :--- |
| **Top** | Keep clear `y < 220` | Status bar, Reels/Shorts back button & search icon |
| **Bottom** | Keep clear `y > 1470` (`MarginV >= 450`; script defaults to `480`) | Caption box, handle, audio marquee, progress scrub |
| **Sides** | `>= 35px` left/right outer margin (`script defaults to 70px left`) | Edge crop across tall Android / iPhone viewports |
| **Right Rail** | Keep clear `>= 100–140px` from `y = 1155` downward | Like, comment, share, remix & profile avatar rail |
| **Face Box** | Never place captions or cards over eyes/mouth | Destroys speaker trust and visual connection |

**Behind-the-Head Depth Formula (`depth-behind-subject` preset):**
- Layer order: `1. Base Video -> 2. Oversized Display Type -> 3. Subject Cutout Alpha Matte`.
- Position the word baseline across upper shoulder/crown height so **at least `~70%` of every letterform remains readable** outside the subject silhouette. Use short 1–2 word punchlines only (`<= 1.8s` hold).

---

## 2. Five Curated Caption Presets (`scripts/professional-video-director--generate-kinetic-captions.mjs`)

| Preset ID | Aesthetic & Best Fit | Typography & Motion Signature |
| :--- | :--- | :--- |
| `editorial-kinetic` | Tech explainers, YouTube docs, founder notes | `Inter` bold mixed-case, warm white `#F8FAFC`, cyan/amber pivot words (`#38BDF8`/`#FBBF24`), soft blur shadow, restrained `108%` active scale |
| `bold-punch` | High-retention Reels, Shorts, TikTok hooks | `Montserrat Black` uppercase, 2–3 words/beat, crisp dark outline, snappy overshoot (`88% -> 106% -> 100%` over `130ms`), yellow/green pivots |
| `karaoke-glow` | Fast talking-head storytelling & podcasts | Native libass **`\kf` smooth left-to-right color wipe** synced to exact word durations inside `Montserrat Black` phrases |
| `depth-behind-subject` | Hero hook lines (paired with subject matte) | Oversized `Anton` (`168px` on `9:16`), center alignment (`\an5`), 1–2 words behind the speaker |
| `minimal-luxury` | Design portfolios, premium SaaS & brand films | `Instrument Sans` mixed-case, off-white `#F5F5F4` + subtle gold `#E7C873`, clean fade (`\fad(110,70)`), zero bulky border |

---

## 3. Transcript Hygiene & Chunking Rules

1. **Zero Boring Walls of Text:** Cap phrases at `2–4` words (`<= 22` chars on `9:16`, `<= 34` chars on `16:9`). Break on silence gaps `>= 220ms` or terminal punctuation (`.`, `?`, `!`, `؟`, `۔`).
2. **Prevent Orphan Words:** Keep trailing articles/prepositions (`a`, `the`, `to`, `of`, `in`, `and`, `for`) attached to the phrase they introduce when space allows.
3. **Selective Pivot Emphasis (No Rainbow Spam):** Highlight **numbers/metrics** (`$10k`, `3x`, `2027`), **contrast words** (`never`, `stop`, `only`, `secret`), and explicit `--keywords`. Avoid random emojis on every sentence.
4. **Whisper Mishearing Fix Sheet:** Fix technical jargon before rendering (`"cloud"` -> `"Claude"`, `"scale"` -> `"skill"`, `"emotion"` -> `"Remotion"`, `"next js"` -> `"Next.js"`). Strip jarring **em-dashes (`—`)** from short-form on-screen lines.
5. **RTL / Urdu / Arabic Protection:** `generate-kinetic-captions.mjs` auto-detects Arabic/Urdu Unicode, switches font to `Noto Nastaliq Urdu`, disables uppercase/scale-pop ligature breaking, and emits an RTL warning (coordinate Islamic kids content rules with `islamic-cartoon-producer`).
