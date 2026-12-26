# Narration

## The page's narrator

Each page uses one voice per language, so viewers recognise it by ear. The voices live in the page's profile (`brand.json` `voices`, e.g. `"en": { "voice_id": "...", "name": "..." }`), set up with `video-profile`. Never pick a new narrator per video; changing a page's voice changes it for every new video in that language.

`script.json` may carry `voice`: `{ "provider": "elevenlabs", "voice_id": "<id>", "name": "<name>", "model": "<model>" }` to override for one film. `tts_elevenlabs.py narrate` reads it, and otherwise uses the page's voice for the script's `lang` from `brand.json`. No voice for the language: stop and ask (or offer to audition voices), never guess.

`engine/tts_kokoro.py` is a free local option (`kokoro_onnx` with `kokoro-v1.0.onnx` and `voices-v1.0.bin` in `~/kokoro-models`, or `KOKORO_MODELS`; speed 0.92; hand-written IPA for foreign words). It sounds more robotic and has no rising inflection on yes/no questions; use it only if the person chooses it for a page, never as a silent fallback when ElevenLabs fails.

## How to reach ElevenLabs: MCP first, API second, else ask

The default route is the person's own ElevenLabs MCP connector; an API key is only the fallback. Go in this order and say in one line which route you used:

1. **ElevenLabs MCP (default).** The connector makes speech with a tool like `creative_generate_speech` or `text_to_speech` (find it with ToolSearch "elevenlabs speech"). Run `node build/py.mjs build/tts_elevenlabs.py narrate <budget> --mcp-plan`: it checks the budget, logs the characters and writes `out/vo/<voice>/mcp-plan.json`, one item per changed line with the exact text to send and the file to save it as. Call the tool once per item with one generation (set `generations_count: 1` if the tool has it; a default of 2 doubles the cost) and the plan's `voice_id`, `model_id`, `voice_settings` and `output_format` (pass whichever the tool accepts), then move each clip the tool saves to the item's `file` path. Then run `narrate <budget>` again: it lays out the timeline with no key.
2. **API (fallback).** Only when the MCP is not connected, its call fails, or it can't take the voice or model. Do a quick check for a key (`ELEVENLABS_API_KEY` in the environment, or an `ElevenLabs_API_KEY=` line in `%USERPROFILE%\.config\claude-secrets\.env`; check that the line exists, never print it). If there is one, run `narrate <budget> --api`.
3. **Neither works: stop and tell the person.** Say what failed (MCP not connected, or the MCP's error) and that there's no key, and ask them to connect their ElevenLabs connector or add a key to that file themselves. Never fall back to Kokoro or another voice on your own.

What the MCP route changes:

- No timestamps: the MCP returns audio only, so `narrate` estimates per-character timings from each clip's voiced parts. Animation anchors (`at(id, phrase)`) land close but not exactly on the word; check the stills at anchored beats and nudge with an offset where one is early or late.
- No pronunciation dictionary or `previous_text` / `next_text`: the script puts the aliases straight into the text it plans to send, while captions keep the real spelling.
- Clips share the API cache (`out/vo/<voice>/cache/<line>_<hash>.mp3`), so only changed lines are re-made on either route. The credit log records MCP characters when the plan is written; if a call fails and you re-plan, those lines are counted twice, so note it.

## ElevenLabs

- Key (API route only): `ELEVENLABS_API_KEY` in the environment, or a line `ElevenLabs_API_KEY=...` in a local `.env` that `ELEVENLABS_ENV` points at (default `%USERPROFILE%\.config\claude-secrets\.env`). Never store it in a synced folder, a skill or a profile, never print it, never put it in a URL. The person adds it themselves.
- Track credits locally: `tts_elevenlabs.py` logs every request's characters to `out/vo/credit-log.json` and refuses to exceed the budget you pass (a restricted key may not be able to read the account balance).
- Plan: library voices and commercial use need a paid plan; the free tier returns 402 `paid_plan_required` for library voices over the API. A 7-minute film is about 5,000 characters; budget one full pass plus about 15% for re-takes of changed lines.
- Model: the page's `brand.json` `tts.model` (default `eleven_v4`). It reads audio tags such as `[excited]`: put them in an optional `say_el` field (the `say` text plus tags), never in `say`, and use them sparingly (about six in a whole film). `lines.json` stores `say` without tags. For Farsi, check the model supports Persian (`video-locale-fa`).
- Settings that worked: stability 0.5, similarity_boost 0.8, style 0, speaker boost on, speed 1.0, `seed` fixed per line, `previous_text` / `next_text` set to the neighbouring lines for continuous prosody (API route only). Output `mp3_44100_128`.
- Arabic and Farsi: audio tags work; write the tag in English in square brackets and the text after it. Follow the language sub-skill for numbers and diacritics.
- If ElevenLabs rejects a request (plan, voice, model or language), stop and tell the person. Never switch voice or model on your own, on either route.
- Questions: end the `say` text with "?" (Arabic and Farsi "؟"); keep question lines short. ElevenLabs rises naturally on questions.
- To audition voices for a page, make two or three short lines (MCP, or `sample` on the API route) that include a question, a number, the page name and the hardest foreign word, and let the person choose. Save the choice in the profile.

## Pronunciation

Rules are `[word, alias]` pairs from two places: the page's `brand.json` `pronunciation.<lang>` (the page name, recurring words) and the film's `script.json` `pronunciation` (topic words). On the API route, create the dictionary once per page and language with `node build/py.mjs build/tts_elevenlabs.py make-dictionary`; the script passes its id and version on every request. Alias rules work on all models (phoneme rules don't work on multilingual v2). On the MCP route no dictionary is needed: the same rules are written into the text sent.

Examples of rules that earned their place: a brand said "wee-go" needed the alias "Weego"; "Wiesn" → "Veezn"; "Theresienwiese" → "Teh-ray-zee-en-vee-zeh"; an Arabic brand name needed a two-syllable voiced spelling in `say`, because the one-word alias was misheard.

After synthesis, check durations: a line that comes out much longer than words / 2.6 s often hides a mispronunciation or a stray pause; listen-check is the person's job, so list the risky words in the delivery note.

## Timing

`lines.json` holds, per line: `id`, `text`, `say`, `start`, `end`, `file`, `pauses` (measured silences) and per-character timings (`align_text`, `align_start`, `align_end`): exact from the API, estimated on the MCP route. `out/vo/current` points to the voice folder in use (a junction on Windows, a symlink elsewhere); `video.html`, `srt.py` and `mix.py` read from it, and both narration scripts point it at the voice they last narrated. Lines are laid out with a gap of about 0.4 s plus each line's `pause`; chapter cards add 4 s of silence before their first line. Scenes anchor to `at(id, phrase)` on `text`, so captions and animation stay in sync even when the voice changes.
