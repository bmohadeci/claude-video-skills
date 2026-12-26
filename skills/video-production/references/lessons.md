# Lessons from review rounds

What earlier films taught, kept as rules of thumb for every page. The first films were made for a travel brand (an Oktoberfest explainer, a Riyadh Season film in Arabic, a hackathon film); their brand-specific notes are left out. Add new rounds at the bottom: date, film, what was flagged, what changed.

## Openings

- An opening that starts with a little animation and a few pictures, then goes straight into history, isn't punchy. The table of contents arrived too late (0:46): show it right after the title.
- "I as the creator of this video don't want to watch it": a script is a reference, not an order to follow. Rewrite until you'd watch it.
- Narration as questions that spark curiosity; no "in the next 10 minutes".
- Records need names and dates, with faces when available.

## Visuals

- Long history told only with archive images, or a build chapter with only 3D visuals, gets boring: add real photos as postcards.
- Praised most: the mix of styles (isometric, 2D vector, overlays on stock photos), segments under ten seconds, relatable comparisons (Olympic pools), B-roll and composition, a table of contents up front, topic-matched music.
- Morphing cards, a cursor that clicks to trigger changes, rolling odometers, a dotted globe that dives into a place: a motion language that worked.
- "The visuals in this video are mostly illustrated rather than using image or footage": a pop-up map, icons, a drawn drone show, drawn flags, drawn aircraft and an empty postcard read as boring. Hence the imagery-priority rule (`art-direction.md`).
- Flags were redrawn and wrong (China's small stars, Mexico's emblem): flags come from Wikimedia Commons, never drawn. A blurred, over-zoomed background photo reads as low quality.
- A weather beat (coldest and hottest days) needed real pictures of the place behind the gauge: every number beat needs a visual of the place, not only a gauge.
- Prefer relatable, photogenic items over "weird" ones, and real photos over drawn stand-ins.
- "The screenshots look blurry": captures enlarged about 2.7x, film grain and drift on the UI, and a 720p review. Now: 2x+ captures, light theme when the product has one, no treatment on interfaces, 1080p review when the screens carry the story.

## Data

- A data chapter of numbers after numbers lost the viewer. Keep one comparison and show it with motion first (a wallet with notes popping out), a chart second (an animated line or bars with a rising arrow).
- A product demo with a slow cursor and slow typing was the weakest part of a film: make product moments fast, prefilled, and the brand big.
- A stat card overflowed ("1 IN 5 FROM ABROAD"): check every card at its longest value.

## Narration and timing

- A robotic local voice with no rising inflection on questions and a lag on numbers: move to a good ElevenLabs voice and keep one voice for the whole page.
- List items (names) appeared after the narrator said them: list timing must follow the audio (pause-based anchors), not character position.
- A counter anchored to the end of its line appeared as the scene changed: anchor numbers on the numeral, add a pause.
- In Arabic, a one-word voiced spelling of a brand name sounded like a different word: listen-check the page name in every new film.
- The opening named the brand although the rules said it mustn't: check the title line against `brand.md`.

## Structure and audience

- Framing a global topic around the brand's own markets reads as strange: use who actually goes (official data).
- Fact-check practical claims with the official wording and its hedges.
- "Which page?": a video isn't clickable, so the CTA must name a real, doable step.
- A chapter card that revealed the punchline before the narrator, over the same image as the previous shot, was redundant.
- "But the hotel prices..." had nothing to contrast with: every connective must be true.
- Pacing feedback works beat by beat, not as a global "make it faster"; abrupt transitions appeared exactly where the edit was compressed.
- Ending not on par with the rest: design the ending like the opening (a real next step, the lockup, a comment prompt). A mascot that appears nowhere else in the film doesn't belong in the ending.

## Sound

- A synthesized score "killed the mood"; a slow minor bed under an upbeat chapter sounded "like a funeral". Every chapter bed needs a pulse.
- An overused library track (already in an earlier film) felt cheap: see the freshness rule in `music-sound.md`.
- "The third music comes in very different, suddenly": different tracks are fine, an abrupt change is not.
- A real singing clip needed about 2.5 dB more than speech level to feel present.

## Layout and QA

- Footage ended before its narration (a freeze); text collided with a pill above it; two headline lines sat too close; a random circle on crowd footage; a CTA lockup held three seconds after the narration; a search form with two date ranges the real product doesn't have. All now in the shot rules.
- Four layout bugs reached a reviewer (a mark on its label, a label outside its card, an icon under a word, words over a busy photo). `render.mjs layout` now catches all four automatically.
- A clip was used twice: check the timeline for repeated footage.

- Music must outlast the chapter: check each track's length against the chapter (a 2:22 track under a 3:28 chapter went silent mid-way, noticed by the reviewer). When a chapter is longer, cross-fade (3 s) into a second steady track at a natural break, and check the new track has no near-silent passages (measure mean volume every few seconds).
- A news card's last shot must not run past the clip's last usable frame: clamp the clip time, or the next shot of the source (a face, a different scene) flashes in.
- Jump cuts inside one scene (from a long film): a scene split into several shots joined by hard cuts, each with its own push/zoom or drift, made the picture jump a few percent at every cut ("shapes jump a few pixels"). Fix used: `render.mjs seams <tag>` grabs the frames either side of every hard cut, `seams.py <tag>` finds cuts where the new frame is the old picture moved or scaled, and writes `out/match_<tag>.json`; `drawShot` then eases the camera across the cut (0.7 s). When writing shots, start a continuation shot from the previous shot's end framing, or use one shot with timed reveals.
- Portrait photos (a person, a statue) cover-cropped into 16:9 cut faces in half: put them in a framed photo card (`photoCard`) beside the text instead.
- "Quantum computer" should be shown with a real photo (e.g. IBM Q System One, IBM Research CC BY 2.0 on Commons), not a drawn chip.

## Chapter cards, music by mood, partial re-renders
- **Separate the chapters with a card.** A short silent card (about 4.6 s) between dark chapters reads as structure. One example: a bright paper frame, "Chapter N" bold, the title in light weight, a progress line with one node per chapter. Render it as its own part and let the join carry the chapter's first music track from the card into the chapter, with no restart.
- **Music follows the mood of each section, not the topic of the film.** Pick tracks per section (curious, news pulse, tension, hopeful). Check their brightness (spectral centroid, bass share) before trusting tags. High-pass the bed (about 110 Hz) so it never sounds deep under the voice.
- **Join reads the parts' own cues.** join_mix.py should use each part's timeline music cues shifted to film time, and merge touching cues of the same track. One track per part loses mood changes inside a chapter.
- **Re-render only changed shots.** `build/patch_render.mjs` renders shot ranges (plus the next shot's transition) and splices them into the previous video frame-exactly with one re-encode.
- **Real posts.** Show real post screenshots with names and avatars blurred and any Follow button covered. Turn the quoted words yellow as they are read (canvas `multiply` with the accent colour over white-on-black text). Claude in Chrome refuses reddit.com, so ask the user for Reddit screenshots.
