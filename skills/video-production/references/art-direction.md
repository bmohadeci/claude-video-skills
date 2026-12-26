# Art direction (default house style; the page's profile can override it)

## Imagery priority

Pick the visual for every beat in this order, and only drop to the next level when the one above truly doesn't exist under a usable licence:
1. Real footage of the actual place or thing.
2. A real photo of it.
3. Other real images (paintings, archive prints, maps, official documents).
4. High-quality illustration (designed motion graphics, the pop-up or isometric sets).
5. Generated illustration.

When a beat stands on research (a study, a regulator's finding, an official figure), consider showing the primary source page itself as a sharp screenshot with its key line highlighted, instead of only saying it. Use it when it fits, not on every claim. Respect the page's never list (competitors, sources it won't show). Method: capture the top of the page and the key passage with headless Chrome at 760 px wide and 3x scale, show it as a white card over blurred footage, ring the title and highlight the key line, hold 1.5 s or more, credit "Pages: <short URLs>" and log it in `rights-log.md`.

- A whole film of animated shapes reads as cheap, however polished. Illustration may carry a beat only when it explains something footage can't (a number becoming a thing, a map changing), and even then put real imagery inside it: photo cut-outs on the pop-up pieces, footage in a postcard next to the chart, a real photo behind the counter.
- Never draw something that can be photographed: aircraft, flags, pavilions, crowds, stadiums. Flags come from Wikimedia Commons (public domain SVG), never redrawn; a wrong or simplified flag is a sensitive error.
- No decorative overlays that don't point at something real (a circle drawn at a random spot on crowd footage). An overlay must mark a real thing in the frame or not exist.
- Free libraries (Wikimedia Commons, Pexels) rarely have event-specific material under a commercial licence. When they don't, tell the person what's missing; if they have a stock subscription (note it in the profile), search it (standard commercial licence only, never "Editorial use only") and send them the links; they download and supply the files.

## What the reviewers praised (keep doing it)

- The mix: "One is isometric, another one is 2D vector, and another one is an overlay over stock photos." No segment longer than about ten seconds; the style keeps changing "like how music videos keep you hooked".
- Motion language from the revid.ai reference: cards that morph into other cards (box interpolation plus a blur cross-fade), a cursor that clicks to trigger changes, rolling odometers, a dotted globe that dives into a place, spring easing, soft shadows on a paper background.
- Real photos as postcards (white border, slight rotation, spring in, credit under them) popping in while the narrator talks, over isometric or paper scenes.
- Relatable comparisons drawn as things: beer filling Olympic pools, a table of ten guests.
- Faces in circles for named people, real maps with pins for places, a real recording with its own sound for a song.
- Topic-matched music (Bavarian polka for Oktoberfest) and a sound for every motion.

## What failed (don't repeat)

- Slow product demos. A search box with a cursor slowly approaching and typing lost the reviewer: "not interesting to look at... the pacing does not gel". Product UI is prefilled, the cursor moves across the page quickly and purposefully, the hero is the thing that matters (the dates), and the brand is clearly visible.
- Number dumps. Dot-distribution charts with medians, thresholds and counts one after another. Keep one comparison and make it physical (a wallet spilling notes, a neon line or bars with a rising arrow); the chart is secondary to the motion.
- Small or hidden branding; a UI colour that isn't the page's.
- Abrupt transitions where the edit was compressed (a reviewer flagged two in one draft: a painting dimming into a card, a dot chart hard-cutting to night footage). Use a morph, a match cut or a zoom-through when the pace changes.
- Redundancy: a chapter card that gives the answer followed by a narrator saying it, on the same image as the previous shot.
- A flat end card. The ending must be as designed as the opening.
- Text overflowing its card (check every card at its longest value).

## Shot rules

- Footage must cover its whole shot. Check every clip's usable length against the shot (with its rate) before rendering; a clip that ends early freezes on screen. Use a longer cut, a second clip, or a slower rate, and if none fits, tighten the beat so the narration and the footage end together.
- Line height: Arabic (Cairo) needs at least 1.45× the font size between lines, Latin 1.25×; leave at least 0.35× the font size of clear space between a text block and any box, pill or card near it. Check every multi-line headline and every label sitting under a pill (a "2020" pill on top of "لا نسخة" failed).
- When the narration ends, the shot ends: no lockup, card or end page holds more than about 0.6 s of silence before the next beat, except a designed beat of silence called for in the script.
- App screenshots (the standard since Ground Truth, Oct 2026, after "the screenshots look blurry"):
  - Capture the live product, in its light theme when it has one, at 2x pixel density or more of the area that will fill the frame. A screenshot is only ever scaled down in the film, never up: a 1,552 px capture zoomed into a 1,740 px window was enlarged about 2.7x and looked soft.
  - How, when the terminal can't capture windows (no Screen Recording permission) and injecting a library into a signed-in page is not allowed: in the person's Chrome, set CSS zoom 1.5 on the page (a 1,920 px window then lays out like 1,280 px and every layout pixel is about 2.9 device pixels), take the extension's zoom captures in 640 x 340 tiles (each comes back at 1,512 x 803), and stitch them by scroll offset. Scroll positions under CSS zoom are in zoomed pixels: divide by the zoom when stitching. Expand a panel that scrolls on its own (set it to full height) so it stitches as one strip. Put the person's theme setting back afterwards.
  - Measure every focus and highlight rectangle on the stitched image (a gridded preview helps), and frame real UI in a browser window whose chrome matches the theme.
  - No film treatment on a real interface: no grain, no frame drift beyond a hair, no colour grade. Interfaces stay clean and steady; texture belongs to photos and paper.
  - When the film's argument rests on reading the screens, review at 1080p, not the 720p draft.
- Product UI shows only what the real product does (no invented controls such as two date ranges in one search form). To compare two dates, show a calendar with both highlighted instead of a fake search form.
- One idea per shot, two or three elements on screen, headline type 70 to 230 px, labels 20 px minimum.
- Safe area 72 px from every edge; nothing important under y = 1000 except sources and credits.
- Camera always drifts (zoom 1.02 to 1.06 and a slow pan) so nothing is static for more than two seconds; QA flags freezes over six seconds.
- Credits sit under the picture they belong to (white, 16 px, bottom-right of the photo or frame), sources bottom-left with a SOURCE tag.
- Dark stages for weight (big numbers, neon charts), paper for explanation, footage for feeling. Alternate.

## Data beats (the pattern that replaced the dot charts)

1. A product moment with real data (if the page has a product or real data): a prefilled date picker or search, two options selected quickly, the value on each.
2. A physical metaphor: top-down desk (light teal paper with a faint grid), a wallet; notes spring out of it as the price rises; dashed arrows draw to hand-written circled labels with rolling numbers.
3. A dark neon chart: thin bars or a line drawing itself, a glowing arrow rising to the peak, a single big multiplier ("×2").
4. One method line on screen, small: what was searched, when.

## The ending (a pattern that worked)

1. The real next step the viewer can take, shown fast (a product shot if the page has one, or the place, or the thing to try).
2. The page's lockup (its series title "<series> <Topic>" if it has one, or its logo/name) holds on its own for about 2.5 seconds, with the doable CTA pill from the profile.
3. A comment prompt to lift comments: the narrator asks one easy question ("What should we explain next? Tell us in the comments."). The lockup shrinks to the top, a comment box types an example answer and posts it, and three or four suggestion chips pop in ("+ your idea" in the accent colour).
4. No mascot unless it plays a real part throughout the film. Keep it simple: one question, one example answer, a few chips.
Give the YouTube description and a pinned comment the same question. If the page's presence is `none`, end on the story's payoff and the question instead of a lockup.

## Transitions

Morph (card to card), whip (lateral, with motion blur), zoom-through (scale the outgoing shot up with blur while the next fades in), match cut (same shape or position), dissolve (calm), dip (weight). Never the same one three times in a row. Chapter cards use a lozenge or brand-pattern wipe in the page's accent colours.

## Keeping videos different

Each film needs its own visual thesis and its own cold-open device. The Oktoberfest film's thesis was the 3D keg and mallet (17 swings vs 2). Don't reuse it for another topic; reuse techniques, not shots.
