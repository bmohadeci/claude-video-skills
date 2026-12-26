# Line-art parts library

Shared people and aircraft-seat parts for every line-art reel, drawn to section 0 of `references/look.md`: warm dark grey outlines (#3A3630), about 1.5 scene units for main shapes and 0.75 for inner detail, two tones per filled shape and soft contact shadows. Every part is drawn in metres inside a group placed at `x`, `y` (the floor point, in scene units) and scaled by `ppm` (pixels per metre), so people and seats always share one real scale. Colours are options with defaults; nothing here imports from a reel.

Common options on every part: `x`, `y`, `ppm`, `line` (main line width in scene units, default 1.5), `out` (outline colour).

**Seats** (`seat.ts`)

- `seatSide(target, defs, opts)`: economy seat in side view (legs, crossbar, rail, reclined back with headrest cover, thick cushion, armrest). `target` is an element or `{ back, front }` so a seated person goes between the two. Options: `kind` (`base`, `hero`, `warn`), `pal`, `fade` ([colour, amount]), `recline` (degrees), `dir` (1 or -1), `shadow`. Returns `{ G, pal, warn(u), at(x, y) }`.
- `seatRowFront(target, defs, { x, y, ppm, kinds[], empty? })`: a block of seats in front view with shared armrests and beam; `x` is the block's left edge. Seat backs have shaded side edges and stitching, a life-vest pouch under each cushion, armrest joint lines and a recline button on the aisle armrest. `empty[i]` drapes the two seatbelt halves and buckle across that cushion (an empty seat). Returns seat centres `cx[]`, `width`, palettes (`pal[i].belt`, `.buckle`) and a `warn[]` setter per warn seat. `seatFront` draws one seat.
- `seatTop(parent, defs, opts)`: seat from above with headrest cover at the back (+y), cushion contour, armrests and seatbelt arcs to a buckle. Extra options: `rot`, `belt`.
- `SEAT_BASE`, `SEAT_HERO`, `seatPal(kind, over, fade)`, `SEAT_W` (0.45 m), `ARM_W` (0.05 m).
- `warn` seats get a tangerine outline and glow along their own shapes; drive the strength 0 to 1 with the returned setter.

**People** (`people.ts`)

- `Look`: `skin`, `hair`, `style` (`short`, `buzz`, `bun`, `ponytail`, `bob`, `curly`, `long`, `hijab`), `top`, `bottom`, `shoes`, `sleeve`, `collar` (`crew`, `shirt`, `v`), `eyes` (`open`, `closed`), `mouth`, `kid`.
- `seatedFront({ body, arms }, defs, { x, y, ppm, look, gaze, up, tilt, lean, hands, arms, build, shrug, knees, belt, pillow, prop })`: seated in front view, fitted to a `seatRowFront` seat centre. Torso and upper arms share one outline (shoulders slope into the sleeves, inner arm line from the armpit, no seam at the elbow), with collar (`crew`, `v`, `shirt` with placket and buttons), waist, hem and sleeve folds; thighs foreshortened into a lap band with knee shadows, shins with creases and hems, shoes with toe caps, laces and soles; a person shadow on the seat back. `build` widens the body (1.2 = big), `shrug` 0..1 lifts and narrows the shoulders (squeezed), `knees` `together`/`apart`/`wide`, `belt: [strap, buckle]` buckles a lap belt. Arm poses (`hands` for both, or `arms: { left, right }`): `armrest` (default; hand over the armrest front), `spread` (elbow out over the shared armrest, hand on the belly), `belly`, `tuck` (elbows in, hands clasped low), `lap`; `fold` and `phone` still read weakly in front view. `look.mouth: 'open'` gives a sleeping open mouth. Returns `upper` (the upper-body group, pivot at the hips, for breathing and leaning) and `setHead({ tilt, dy })`.
- `seatedProfile({ body, arms, far }, defs, { x, y, ppm, look, dir, hands, prop, headTilt, lookBack })`: seated in profile in the `seatSide` frame; `lookBack` turns the head to look behind. `hands`: `lap`, `armrest`, `phone`, `book`.
- `standingProfile(parent, defs, { x, y, ppm, look, dir, pose, lean, headTilt, step, prop })`: standing adult (1.72 m). `pose`: `clasp`, `side`, `phone`, `offer` (open palm held out). Returns groups (`upper`, ...) for motion.
- `personTop(parent, defs, { x, y, ppm, look, rot, hands, prop })`: seated person from above, fitted to `seatTop`. `hands`: `lap`, `armrest`, `plane`, `phone`.
- `headProfile`, `headFront`: heads on their own (hair shape and strands, ear, dot eye, brow, nose, mouth).

**Hands** (`hands.ts`)

- `hand(parent, ctx, { pose, at, ang, skin, flip, scale, prop, far })`. Poses: `rest` (on an armrest), `lap`, `clasp` (hands together), `phone`, `book`, `front`, `frontClasp`, `top`, `hang`. Thumbs always; finger splits when large.

**Helpers** (`core.ts`)

`metreGroup`, `shape` (two-tone fill with outline), `detail`, `contactShadow`, `linGrad`, `radGrad`, `layers`, `tube` (limb outlines), `spline`, `rr`, `rr2`, `ell`, `poly`, `mix`, `shadeOf`, `lightOf`.

**Gallery**

`parts/gallery/index.html?debug` shows every part at 2× (`node engine/shot.mjs --gallery` saves it as a picture).
