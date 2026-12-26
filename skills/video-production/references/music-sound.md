# Music and sound

## Music

Licensed Kevin MacLeod tracks (CC BY 4.0, credit line required in the description; tracks can trigger an automatic YouTube Content ID claim, which is disputed by citing the licence). Pick per chapter by mood and topic, change at chapter cards (0.7 s crossfade), and cut the music entirely for a big beat (the 17 knocks in the Oktoberfest hook played over silence and returned on the record).

The synthesized score of v1 and v2 was rejected ("kills the mood", "funeral music"). Upbeat, topic-matched tracks were praised ("Bavarian background music... another level of detail").

| Track | Mood | Used for |
|---|---|---|
| Meanwhile in Bavaria | bouncy polka | Oktoberfest hook and ending |
| Monkeys Spinning Monkeys | playful | history told lightly |
| Funky Chunk | driving funk | build / how it works |
| Glee Club Polka | festive polka | numbers chapter |
| Cipher | light electronic | data |
| Life of Riley | cheerful | tips |
| Carefree | easy ukulele | travel and wrap-up |

The `explainer-video` skill ships more moods in `assets/music/` (Hidden Agenda, Investigations, Lightless Dawn, Night Vigil, Wallpaper, Deliberate Thought, Inspired, Easy Lemon) for darker or neutral topics. Download new tracks into the project's `assets/music/` and log them in `music_log.json`.

### Freshness

- Don't reuse a track from an earlier film on the same page, and avoid the internet's most overused library tracks (Monkeys Spinning Monkeys, Carefree, Life of Riley, Funky Chunk, Sneaky Snitch, Investigations). Check `music_log.json` of every earlier project before picking.
- Changing music between sections is fine when the new section wants a different feel; the change itself must never be abrupt. Two ways that work:
  - A smooth transition: cross on a phrase ending or a downbeat, both tracks in a compatible tempo and key area, about 0.7 s.
  - A designed separation: a clear break between them, such as a chapter card, a beat of silence, a stinger or hit, or a real clip carrying its own sound (the Oktoberfest hook cut the music for the 17 knocks and brought it back on the record).
  What failed (Ground Truth, 1:39): jumping straight from a bed into the energetic end of a contrasting track with nothing in between. There is no fixed number of tracks or sections; choose per film.
- When a bed is simply the wrong length for its section, stay inside the same track instead of switching: `music(..., { splice: [at, jump] })` in `mix.py` jumps forward a whole number of bars (find the bar length and the best match by comparing spectra), nudges to the best waveform match and crossfades 40 ms. Ground Truth used a 12-bar jump so The Builder reached its real ending on the end card. Verify by numbers (spectral change at the splice should be no bigger than an ordinary bar) and ask a person to listen.
- ElevenLabs can also generate music and sound effects (`/v1/music`, `/v1/sound-generation`) on a key the person provides. Generated UI sounds replaced the synthesized pops, clicks and whooshes in Ground Truth; match their peaks to the sounds they replace so the approved balance holds.
- Prefer topic-matched, less familiar tracks (Middle-Eastern instrumentation for a Gulf topic, Persian instruments for an Iranian one). Slow, minor, ambient tracks under an upbeat chapter read as "funeral music": every chapter bed needs a clear pulse.

## Mix (engine/mix.py)

- Each track normalised to a per-chapter RMS target (about -27 to -29 dBFS before the master), then ducked under the voice (depth 0.7, fast attack, 0.35 s release).
- Sound effects for every motion: pop (things appear), click (cursor), morph (card changes), roll (odometers), whoosh/swish (transitions), ping (pins), stamp, paper (postcards), knock and strike (keg), ding (a reveal). Kinds are listed in `mix.py`; add new ones there.
- Ambience beds (crowd, tent) under footage scenes at low level.
- Real recordings play with music dipped to zero.
- Master: two-pass loudnorm to -14 LUFS, true peak -1.5 dBTP. The script prints "speech vs bed"; aim for 15 to 16 dB.
