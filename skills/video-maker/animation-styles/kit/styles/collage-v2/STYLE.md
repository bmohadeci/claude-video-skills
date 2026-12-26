# Collage v2 (Blender, real photos)

A 2.5D documentary collage built in Blender. Its elements: off-white grainy paper, colour photos hung in frames on a plastered gallery wall under spotlights, black-and-white cut-outs with soft shadows, yellow torn-tape labels, thin line icons, red radio waves, small serif words, film grain and a vignette.

**Suits:** stories that need real places or real objects on screen (a real hotel, a real receipt, a real airport) and still want a designed, crafted look. It's the only style here built on photos, so every photo must be real or licensed (Pexels, Unsplash, Wikimedia Commons, credited in the caption) and logged in the rights log.

## Files

- `README.md`: the full how-to, shot plan fields and item types (adapt the paths to your project).
- `collage_kit.py`, `build_shot.py`, `render_reel.py`: the library, the one-shot builder and the reel renderer (Blender 5.3, headless).
- `page-v2.html`, `thumbs-v2.html`: the engine pages that play the frames and make thumbnails.
- `example-shot-plan.json`: an illustrative shot plan that uses every field and item type.

## Setup

These scripts expect to live in `<project>/blender/`, next to `<project>/assets/fonts/`, `<project>/shorts/<slug>/` and `<project>/assets/frames/` (`ROOT` is the folder above `blender/`). Copy the folder there, put the four fonts it names in `assets/fonts/` (Instrument Serif, Bricolage Grotesque, Space Mono, all under the SIL Open Font License), or edit the `FONTS` paths at the top of `collage_kit.py`.

## Render cost and pitfalls

- About 1 to 3 minutes per shot at 1080 with `--jobs 3`, depending on how many frames are on the wall.
- The mix has been landing 2 to 3 dB under −14 LUFS, so raise it in the upload copy.
- Photos carry the beauty: a dull photo in a gold frame is still dull. Apply the same "would someone screenshot it?" test to every framed photo.
