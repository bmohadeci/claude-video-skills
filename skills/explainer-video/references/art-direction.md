# Art direction

## Contents
1. The bar, and how the first attempt missed it
2. The visual thesis
3. Sets (the building blocks)
4. Shot design
5. Camera and motion
6. Type, labels and colour
7. Transitions and pacing
8. Locking the look (the style-frame gate)
9. Keeping videos different

## 1. The bar, and how the first attempt missed it

The benchmark is Vox's "How America became a superpower" (16M views) (look it up and study it; its frames are not in this package). What it does: one textured map fills the whole frame and the camera keeps moving over it; history is carried by archive photos cut out as prints, collaged in perspective with depth of field; bold flat symbols; strong colour against a pale base; a timeline bar at the bottom; one or two elements at a time.

The first version of a video that later met the bar with this engine was rejected as "rudimentary, laughably bad", for reasons worth remembering:
- **It was an infographic.** Small cards, tiny labels and dashboard charts floated on flat beige paper, three or four things at once.
- **Flat motion.** Everything faded, popped or slid in the same way, with no depth, no camera and no blur.
- **Captions carried the story** because there was no narration; ten minutes of subtitle boxes reads as a slideshow.
- **Seven builders, seven looks,** because nobody owned the art direction.
- **It was reviewed as stills.** Contact sheets say nothing about whether something feels expensive in motion.

The rebuilt version fixed each one: 3D sets with moving cameras and depth of field, big type, fewer elements, narration-driven cuts, one owner for the look, and critics who reviewed it in motion.

## 2. The visual thesis

Every video needs one image that only its story has, introduced in the cold open and returned to in most acts so the viewer learns to read it. It turns explanation into something the viewer can see.

- Airfare pricing: a top-down aircraft cabin whose seats fill with colours by price.
- Earthquake and tourism: the country's map where trekking routes, roads and airports light up or go dark as the story moves.
- A new entry fee: a passport that gathers stamps and receipts as costs pile up.
- Overtourism: a city's streets filling with dots, one per visitor, until they clog.
- Airspace closures: the globe with live flight dots that swerve around a red zone.

Test: could this image belong to a different video? If yes, keep looking.

## 3. Sets (the building blocks)

Every shot happens on a set: a 3D space with a camera. Mix several per video; which ones dominate should depend on the story.

| Set | Use it for | Engine |
|---|---|---|
| Map | geography, routes, spread, zones, "where" | `E.map`, `M.route`, `M.dot`, `M.zone`, `M.fill`, labels |
| Desk | documents, archive photos, tickets, evidence, "the record shows" | `E.desk`, `E.print`, `E.doc`, `E.ticket`, `E.stamp` |
| Object | the visual thesis as a 3D object (cabin, passport, city block) | `E.aircraft` or your own SVG/HTML put on a set |
| Dark stage | big numbers, quotes, kinetic type, charts, a single spotlit object | `E.set({ bg: E.darkBG })`, `E.kinetic`, `E.quote`, charts in `E.overlay` |
| Footage | archive film or modern B-roll, always framed (film or modern frame) | `E.clip` |
| Screen | retro terminal, a phone or browser mock, a departures board | HTML in an overlay or on a set |

Build new objects when the story needs them. The engine's kit (aircraft, tickets, icons, people, seats) is a starting point, not a boundary.

## 4. Shot design

- **One idea per shot.** If a line has two ideas, it gets two shots.
- **Big.** Headline type 110 to 260 px. Labels scaled (`s: 1.4` to `2.4`) so they read at the camera's distance. If you have to squint at a still, it's too small.
- **Few elements.** Two or three things on screen, rarely more. Space is what makes it look expensive.
- **Depth.** Tilt the camera 18 to 46 degrees, put things at different heights (z), use depth of field (`E.dofTo`, 5 to 8 on maps and desks). Flat, front-on layouts read as slides.
- **Safe zones.** Nothing important below y = 880 (sources and the timeline live there) or within 60 px of the edges.
- **Evidence over decoration.** A real document, a real photo, a real number beats an icon. Label invented diagram values "Illustrative".
- **Charts** are big and simple: one line or a few bars, thick strokes, the one number that matters called out large, a source line. No dashboards.

## 5. Camera and motion

- The camera is always moving: slow drifts under every shot (`S.camTo` with `power1.inOut` over the whole line), purposeful moves to reveal (`power2`/`expo`).
- Entrances are physical: prints and documents drop onto the desk (`'drop'`), labels pop on maps, type rises out of masks (`E.kinetic`). Vary them.
- Fast moves get motion blur automatically; keep them short.
- Hold the important frame for a beat after the key word. Motion should settle before the viewer reads.
- Don't animate everything at once. Stagger by 0.1 to 0.3 s so the eye has a path.

## 6. Type, labels and colour

- **Fonts:** Inter Tight (display), Inter (labels), Libre Caslon (quotes, dates, newspapers), Courier Prime (typewriter documents, terminals).
- **Vox labels:** white box, black uppercase bold, optional italic year or subtitle underneath (`E.label(..., { year })`). Dark variant for emphasis.
- **Highlighter** (`==words==` + `.highlight(t)`) for the one phrase that matters in a line or document.
- **Palette:** pale sea and sand for maps, deep navy for "the system" or incumbents, red or coral for danger, cost or loss, green for cheap or good, yellow only as highlighter. The page's accent colours (from its `brand.json`, mapped onto `E.C.green`, `greenDeep`, `coral`, `yellow`, `slate`) are available as accents; brand stays subtle (logo on the end card only).
- **Dark sets** for weight and emphasis; paper and map sets for explanation. Alternate them for rhythm.

## 7. Transitions and pacing

- A new shot every one to three narration lines, 5 to 12 seconds typical. Faster in the cold open, slower in sombre passages.
- Transitions: `E.whip` (energy, lateral push), `E.dip` to black (weight) or white (flash), `E.zoomThrough` (dive into a detail), `E.dissolve` (calm), and plain cuts on a hard beat. Don't use the same one three times in a row.
- Screen overlays (kinetic type, quotes) must leave before the next shot starts; they don't move with sets.
- Music changes by act (see `references/production.md`); big moments get one sound hit, not five.

## 8. Locking the look (the style-frame gate)

Before anyone builds the rest, build the cold open for real (it's the style frame for the whole film), snapshot it (`node engine/snap.mjs chapters/ch0.html qa/look --every 3 --sheet`), and put it in front of a fresh critic subagent with both reference-frame folders (see `references/qa.md`). Fix and repeat until it passes. Only then brief builders, and give them the passed cold open as the reference plus the locked decisions: sets, palette, type, the visual thesis and how it recurs, transitions, tone.

## 9. Keeping videos different

Each video should feel designed for its story. Before building, write down what will differ from the last video you remember: the structure, the visual thesis, the dominant sets, the palette accent, the cold-open device and the music plan. The examples folder shows technique only; copying its shots or structure is the fastest way back to "template".
