# Sound and (on request) thumbnails

## Sound

- **Music:** an upbeat licensed bed from `assets/music/`, logged with its credit line in `assets/music/music_log.json`. It sits 20 dB under the voice and rises after the last word.
- **Sound cues:** few, only on moments that matter. A thud on the 2-3 big landings, a real recording under its footage. Whooshes only on the 2-3 biggest turns (about −9 dB), never on every cut or card slide. About 10-15 cues per 30 s, at most one in the first 5 s besides the hook. Real recordings go in `assets/sfx/<name>.wav`.
- **Mix:** `node build/py.mjs build/mix_short.py <slug> <music> [offset]` mixes to −14 LUFS and −1.5 dBTP. It writes `<slug>.mp4` at 1080p, or the 720p file with `--draft`.

## Thumbnails (only when the person asks)

Copy `<video-short skill>/engine/thumbs.html` to `shorts/<slug>/thumbs.html` if it isn't there, fill it, then `node build/thumbs_short.mjs <slug>`. Output: `thumbs/thumb-<id>.png` and `thumbs/shelf.jpg`.
- **Photoreal hero Shorts:** `OPTIONS_DARK` (`DARK` pictures, `DARKCOPY` words): full-bleed photo, top gradient, white line one, big accent line two, optional alert tag.
- **Otherwise:** the three template layouts (A Reaction, B Proof, C Evidence). Change only `SRC` and `COPY`.
- **Words:** 3-6, a question or claim the Short pays off. Never the answer, never a number not in `facts.md`.
- **Check at shelf size** (`shelf.jpg`, 200 px wide). Cut words that don't read there.
