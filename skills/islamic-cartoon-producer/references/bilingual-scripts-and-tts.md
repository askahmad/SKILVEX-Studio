# Bilingual English & Urdu Scripting, TTS & Timing Reference

Use this reference during **Phases 2 and 4** to produce **two separate, culturally natural scripts** (never awkward translated dubs) with accurate speaking rates and TTS pronunciation.

---

## 1. Why English & Urdu Must Be Scripted Separately

| Factor | English Track (`EN`) | Urdu Track (`UR`) | Impact on Production |
| :--- | :--- | :--- | :--- |
| **Storytelling Cadence** | `130 – 145 WPM` (crisp, direct clauses) | `115 – 130 WPM` (warm, expressive *tehzeeb* phrasing) | Urdu needs gentler pauses for warmth and comprehension |
| **Sentence Expansion** | Baseline (`1.00x`) | **`1.15x – 1.25x` longer spoken time** | Urdu voiceovers overflow fixed English scene cuts unless padded |
| **Honorifics & Tone** | `"Uncle, wait!"` | `"چچا جان، ذرا رکیے!"` (*Aap* / *Jaan* respect markers) | Literal translation loses authentic Muslim family warmth |
| **Script Format** | Clean UTF-8 Latin (`LTR`) | Native **Urdu Unicode script** (`RTL`, never Roman Urdu!) | Roman Urdu breaks neural Urdu TTS cadence and caption readers |

### Side-by-Side Example (Bad Literal Translation vs True Dual Scripting)
- **Bad Literal Urdu:** `"چچا، انتظار کرو! سیب ہلکے ٹپ ہوئے ہیں!"` *(Awkward anglicized grammar; wrong register)*
- **Proper Native English (`~3.8s`):** `"Wait, Uncle! The scale tipped light—let's add one more apple."`
- **Proper Native Urdu (`~4.9s`):** `"چچا جان، ذرا رکیے! پلڑا تھوڑا ہلکا ہے—ایک اور سیب رکھ دیں تاکہ تول بالکل پورا رہے۔"`

---

## 2. Timing Budgets & Scene Padding Rules

1. **Build Separate Cue Sheets:** Never lock camera cuts to English audio length alone. Add **`15%–25%` visual hold room** (reaction blink, ambient breeze, character smile hold, B-roll detail) at the tail of dialogue shots so `episode_ur` breathes naturally without speeding up speech.
2. **Lip-Sync Retiming:** Keep wide/back shots flexible; re-run phoneme detection (`Rhubarb` or visual key swap) separately on `ur_dialogue.wav` for every `MCU` / `CU` talking shot.

---

## 3. Urdu TTS & Arabic Islamic Phrase Pronunciation Playbook

Neural TTS engines trained on standard Urdu news text frequently stumble on classical Arabic phrases (*Bismillah*, *Alhamdulillah*, *SubhanAllah*, *Assalamu Alaikum*) or flatten heavy Arabic consonants (`ح`, `ص`, `ط`, `ع`, `ق`).

1. **Use Strategic Unicode Diacritics (*A'rab*):** Add *zabar*, *zer*, *pesh*, and *tashdeed* on key Islamic phrases:
   - `"اَلسَّلَامُ عَلَيْكُمْ، بچوں!"`
   - `"بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"`
   - `"اَلْحَمْدُ لِلّٰهِ"` / `"سُبْحَانَ ٱللَّٰهِ"` / `"إِنْ شَاءَ ٱللَّٰهُ"`
2. **Isolate Arabic Phrases with Punctuation:** Surround Arabic expressions with commas (`،`) or pause cues (`<break time="0.5s"/>` if supported) so the voice synthesizer separates Arabic pronunciation cleanly from surrounding Urdu words.
3. **Children's Storyteller Prosody:**
   - Set speech speed around **`0.85x – 0.90x`** with warm storytelling expression rather than flat newsreader delivery.
   - Avoid cramming multiple difficult clauses between pauses; keep spoken subtitle chunks under **8–10 words** per card.
4. **Splicing Fallback:** If TTS still mispronounces an Arabic phrase or *tashdeed*, record or source one verified clean audio clip (`bismillah_clean.wav`) and splice it cleanly in your DAW with `15ms` crossfades.
