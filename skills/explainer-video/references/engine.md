# Engine reference

## Contents
1. How it works
2. Chapter skeleton
3. API
4. Gotchas (read before building)
5. Checking a chapter

## 1. How it works

Each chapter is an HTML page. The engine builds 3D scenes in the browser and puts every animation on one paused GSAP timeline (`E.tl`). `render.mjs` opens the page in headless Chrome, seeks the timeline frame by frame and pipes screenshots to ffmpeg. Because rendering is frame by frame, anything not on the timeline (CSS animations, timers, `Math.random`) breaks it.

Times come from `timing.json`, written by `tts.mjs` from the narration: `E.at('b3')` is when line b3 starts, `E.end('b3')` when it ends. The chapter's duration is its narration plus `tail`.

## 2. Chapter skeleton

Start from `chapters/_template.html` (copied into every new project). The head must load, in order: `../engine/engine.css`, gsap, d3-array, d3-geo, topojson-client (all from `../engine/node_modules/...`), then `../engine/engine.js`.

```js
(async () => {
  await E.init('ch2', { tone: 'neutral', tail: 0 });
  const { at, end, tl, C } = E;
  // sets, camera, elements, all placed with at()/end()
  await E.finish();
})();
```

## 3. API

**Timing and control**
- `E.init(id, { tone, lead, tail })`: tone is `'light' | 'neutral' | 'sombre'`.
- `E.at(line, offset)`, `E.end(line, offset)`: absolute seconds.
- `E.tl`: the GSAP timeline. Anything custom: `E.tl.to(obj, { ..., duration }, time)`.
- `E.onSeek(t => ...)`: per-frame updater for procedural animation (flight radar dots, flipping letters, waveforms). Must be a pure function of `t`.
- `E.seeded(n)`: deterministic random generator. `E.heat(0..1)`: green to red scale.
- `E.sfx(t, name, gain)`: sound events (`whoosh pop tick key drop slide marker stamp draw hit boom riser`). Many helpers add their own.

**Sets and camera**
- `const S = E.set({ bg })`: `bg` is `'var(--sea)'` for maps, `E.darkBG` for dark stages, any CSS background. `S.show(t, 'cut'|'fade')`, `S.hide(t)`.
- `S.cam.set({ x, y, zoom, tilt, roll, lift, sx })` then `S.camTo(t, {...}, duration, ease)`. x, y are the look-at point on the set's plane; tilt 0 is straight down; 18 to 46 looks cinematic.
- `S.put(element, { x, y, z, rot, scale })`: place any element on the plane, centred on x,y, lifted by z. Returns it with `.in/.out/.to`.
- Transitions: `E.whip(t, from, to, { dir, d })` (lateral push, centred on t + d), `E.dip(t, from, to, { color, d })`, `E.zoomThrough(t, from, to, { x, y })`, `E.dissolve(t, from, to, { d })`.
- `E.dofTo(t, top, bottom, d)`: tilt-shift depth of field in px of blur. `E.leakAt(t, d)`: warm light leak. `E.shake(t, amp)`.

**Elements on a set**
- `E.label(S, text, { x, y, z, year, big, dark, s })`: Vox label; `s` scales it.
- `E.place(S, html, {...})`: italic serif place name. `E.badge(S, img, name, {...})`: round portrait with name bar.
- `E.print(S, 'img/file.jpg', { x, y, z, w, h, rot, bw, cap, polaroid, pos })`: photo print with shadow.
- `E.doc(S, html, { x, y, w, h, rot })`: aged paper document; use classes `mast`, `date`, `head`, `body`, `type` inside; `==text==` marks highlights, then `.highlight(t)`.
- `E.stamp(S, 'SOLD', { x, y, rot, color, size })` then `.in(t, 'stamp')`.
- `E.ticket(S, { from, to, flight, date, seat, cls, price, color, seller, header })`: boarding pass.
- `E.desk(S, { tone: 'walnut'|'oak'|'slate' })`: wooden surface for the set.
- `E.map(S, { scale, center, projection: 'naturalEarth'|'mercator'|'orthographic', sea, land, paper })` returns `M` with `M.pt([lon, lat])` (plane coords), `M.fill(t, 'Country Name', color)`, `M.route(t, a, b, { d, color, width, arc, plane, dashed })`, `M.dot(t, ll, { r, color })`, `M.zone(t, ll, { r, color, pulses })`. Country names follow world-atlas (for example 'United States of America', 'United Kingdom', 'Nepal').
- `E.aircraft(S, { x, y, scale })` returns `AC` with `AC.seats`, `AC.paint(t, list, color|fn, { stagger })`, `AC.setColor(list, color)`, `AC.tag(t, seatIndex, text, { color, hide })`, `AC.seatXY(i)`.
- `E.clip(S | null, id, { x, y, z, w, h, frames, fps, style: 'film'|'modern' })` then `.in(t)` and `.play(t)`. `frames` comes from the manifest.
- `E.timeline({ from, to, labels })`: Vox timeline bar; `.show(t)`, `.go(t, year, 'LABEL')`, `.place(year, label)` (instant, for continuing across chapters), `.hide(t)`.

**Screen layer (does not move with the camera)**
- `E.overlay(html, { x, y, w, cls, style })`: anything in screen space. Inside it, `.lbl`, `.lbl.big`, `.lbl.dark` and `.kin` (big display type) are ready-made classes.
- `E.kinetic(text, { x, y, w, size, align, color })`: words rise out of masks; `.in(t)`, `.highlight(t)`, `.out(t)`. `==several words==` highlights across words.
- `E.quote(text, { who, when, portrait, x, y, w, size })`: navy quote card.
- `E.count(node, t, { from, to, d, fmt, prefix, suffix })`: animated number.
- `E.scrim(t0, t1, { k })`: darken the set behind screen text.
- `E.source(text, t0, t1)`: small source line, bottom left (bottom right when a timeline bar is showing).

**Illustration kit** (return elements; place with `S.put` or append into an overlay)
- `E.icon(name, { size, color })`: plane, passport, suitcase, briefcase, calendar, clock, globe, pin, warning, money, ticket, hotel, train, ship, mountain, wave, fire, storm, quake, gavel, bank, person, fingerprint.
- `E.person({ prop: 'plain'|'suitcase'|'briefcase'|'child', color, size })`, `E.pictogram({ n, cols, size })` (returns `{ el, figs }` for "46 in 100" graphics), `E.seatIcon(color, size)`.

**Finishing**
- `E.endCard(t, { title, credit, sources, music, d })`: standard end card with the page's logo (from the project's `brand.json`; its handle as a text mark when there is no logo file; nothing when its presence is `none`); add `tail` to the last chapter's `E.init` to make room (5.5 s works).
- `E.finish()`: always last.

**Entrances and exits:** `.in(t, how, duration)` with `fade | pop | drop | rise | slide | slideL | wipe | stamp`; `.out(t, 'fade'|'up'|'shrink')`; `.to(t, props, duration, ease)`.

## 4. Gotchas (read before building)

1. **SVG colours** set by CSS classes must be tweened as CSS (`{ fill: '#f00' }`), not `attr`. Aircraft seats are the exception (they use attributes; use `AC.paint`).
2. **`gsap.set` vs timeline.** Initial hidden states use `gsap.set`; everything that happens is `E.tl.to(..., time)`. A `set.show(0)` after a `gsap.set(opacity 0)` wins, because the timeline runs last.
3. **Screen overlays don't move with sets.** Take kinetic type and cards out (`.out`) before the next shot starts, or they float over the transition.
4. **Kinetic exits** take about half a second; call `.out(end(line, -.3))` when a cut follows immediately.
5. **Centred labels in overlays:** wrap them in a full-width overlay with `style: { textAlign: 'center' }`; the CSS makes `.lbl` inline there.
6. **Standing elements.** Things rotated upright (rotateX -90) on a floor can be clipped by the floor in Chrome. Keep floor-level things flat, or put light cones and backdrops behind the floor.
7. **Busy backgrounds under text** need `E.scrim` or a dark panel behind the text.
8. **Long pages load slowly.** Hundreds of elements are fine; thousands of DOM nodes with filters are not. Use one SVG for many small shapes (the flight-radar pattern: one `<g>` of circles updated in `E.onSeek`).
9. **Timeline across chapters.** Each chapter creates its own bar; start it with `.place(lastYear, 'Label')` so it continues seamlessly.
10. **Images and clips** must be under the project's `assets/` and listed in the manifest; a missing file logs `img fail` or `clip frame missing` when you snapshot.

## 5. Checking a chapter

```bash
node engine/snap.mjs chapters/ch3.html qa/ch3 --every 3 --sheet      # contact sheet, prints cue times
node engine/snap.mjs chapters/ch3.html qa/ch3 --at 12.5,40.2          # close-ups of key moments
```
Look at the sheet and the close-ups yourself (Read the jpg). Fix empty frames, collisions, text too small, things off-screen, anything that looks like a slide, then look again. Stills can't show motion; the rendered video goes to the critic (`references/qa.md`).
