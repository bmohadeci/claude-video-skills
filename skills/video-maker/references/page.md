# Short craft: page and stills

`page.html` holds the colours, `IMG`, `END`, the scenes and `setup()` (`T` word anchors, `SC` cut list, `NOCAP`). The drawing helpers are in `build/short-engine.js`; read it only to look up a helper.

## Checks, cheapest first

- `node build/render_short.mjs <slug> layout` first, and fix every line it prints: text crossing its box, text on the logo, text outside the safe area, top text repeating the spoken line. It looks at no pictures.
- Then `stills` at every cut and arrival. Check the contact sheets (`stills/sheet-N.jpg`, 12 per sheet) and open a single still only for a detail. After the first full pass, re-render only the times you changed.
- **Frame review.** Before the render, the conductor hands the sheets with `script.txt` to a fresh sub-agent on a fast, low-cost model. It checks each frame shows what the line says: the right place, people who fit the story, the right passport, flag or sign, nothing that looks like generic stock where the story is local. Replace what it flags.

## Scenes and motion

- One bold idea per scene, the subject mid-frame, big type. Vary shot size and angle; no two similar frames in a row.
- A hard cut every 2 to 5 s, each on a spoken word: anchor with `Wt('<word>')` and `cut()`. Build `T` first, then scenes. Nothing holds still for more than 2 s.
- Moving footage in every scene that isn't a screenshot or a number graphic. A still photo only when no footage of that thing exists; say so in `handoff.md`.
- Motion grows out of the content (a price rolling up, a level rising, a map line drawing), one per scene, landing on its stressed word. No stock pops, rings, spins or a label on every beat; no motif repeated scene after scene. A camera shake only on the two or three biggest landings.
- Colour shifts with the story: cold or neutral for the problem, the brand's accent for the fix, its alert colour for the cost.

## On-screen text

- Captions carry every spoken word, so sound-off viewers follow the whole Short. The top text shows only what the voice doesn't fully carry: a price card, a big number, a warning stamp, one or two words to emphasise. It never repeats the spoken line.
- The hook is the exception: its headline carries the hook line from frame 0 (also the shelf frame), and `NOCAP` hides the captions while the two say the same words.
- Text has its own outline and shadow, so pictures get no darkening layer. If a headline doesn't read on a busy shot, move it to a calmer part of the frame or give it a pill (`bg`).
- The title bar covers the top 300 px and the like/comment column the bottom 520 px; keep text out of both.

## Brand

- Fonts and colours come from the project's `brand.json` (`brand.md`): the headline font for headlines, captions and numbers, the label font for credits (the Arabic font in Arabic, `arabic.md`).
- `accent` and `accent2` for the brand's moments and good values, `alert` for cost and surprise, `highlight` only as a highlighter, `ink` and `grey` for text. No colours that read as another brand; a topic's own colours only as small accents.
- Logos as supplied: never recoloured, stretched or given effects. Don't oversaturate photos or crop faces.

## End card

Film Shorts show the long video's thumbnail with FULL VIDEO and two arrows pointing at the Related-video link; standalone Shorts show the brand's logo (or name) and its CTA from `brand.json` (`END.mode 'follow'`), or no end card (`END.mode 'none'`).
