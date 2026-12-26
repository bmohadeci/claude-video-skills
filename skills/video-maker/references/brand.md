# Brand profile (`brand.json`)

Everything that makes a Short look and sound like one account lives in `brand.json` at the project root. `new_short.mjs` copies the skill's placeholder profile (`brand/brand.json`, with a "YOUR LOGO" mark) into a new project; fill it in with the person once, the first time, and every Short in that project uses it.

## Fields

- `name`: the brand as written (end card when there's no logo). `spoken_name`: how the voice or a drawn style should say it, if different.
- `handle`: the account handle, shown when `corner` is `handle`.
- `corner`: the small mark on every frame. `logo` uses the logo files, `handle` writes the handle, `none` shows nothing.
- `logo.light` / `logo.dark`: PNGs with a transparent background, light for dark pictures and dark for light ones, under `assets/brand/` in the project. Wide lockups work best (around 5:1).
- `cta` / `spoken_cta`: the end-card button text and the closing words of the script. Leave both empty for no ask.
- `colors`: `accent` (pills, rings, proof tiles), `accent2`, `alert` (stickers, warnings), `highlight` (the caption's current word, highlighter marks), `ink` and `paper` (text and light cards), `grey`, `panel` (dark cards). Hex values.
- `fonts`: `headline`, `label`, `serif` (italic accents), `arabic`. Each is a list of `[file, weight range]` under `assets/`. Only use fonts whose licence allows embedding and redistribution. The placeholder's headline font is the bundled Bricolage Grotesque (SIL OFL), as are the other bundled fonts. A page profile may name its own fonts (Clash Display from Fontshare, `local:<system font>`); `new_short.mjs --profile` copies them in.
- `mention`: `in_script` true adds one brand mention to the middle of each script (`script.md`); `footnote` is a small line the drawn styles can show under a scene.
- `voice`: `mode` (`elevenlabs`, `kokoro`, `piper`, `say` or `none`), `voice_id` per language and `model` (ElevenLabs), `pace` (speed-up after recording, 1 = natural), `budget_chars` (the most characters one project may send to ElevenLabs), `say` (spoken spellings, `{"Word": "Pro-nun-ci-ation"}`), and `local` (settings for the free voices: Kokoro's model folder, voice and language per script language; Piper's voice file per language; the Mac voice per language; `transcribe_model`, the mlx-whisper model that times the words). See `voice.md`.
- `silent`: `words_per_second` and `beat_gap` (seconds between beats) for Shorts without a voice.

## First-time setup

Ask for the logo files, the handle, the CTA, two or three brand colours and the fonts (or keep the bundled ones). Write them in, copy the logos to `assets/brand/`, render the `layout` check of the first Short and send one still so the person sees the brand on a real frame before going on.
