# Diorama 3D (Blender, low-poly miniature)

A toy-like island or town on a little plinth, as if someone built the destination as a collectible miniature and photographed it with a tilt-shift lens. Faceted low-poly forms with flat shading, a bright warm palette, a low golden-hour sun with soft shadows and gentle ambient occlusion, a cut side showing soil bands and a teal water cross-section, strong blur at the top and bottom of the frame, and tiny things moving: a long-tail boat crossing, palms and parasols swaying, people walking and typing, a flag fluttering, a scooter passing, clouds drifting. One slow camera move spans the whole shot.

**Suits:** one dream place per reel (a cove, an island, a beach café, an old town square, a rooftop bar), "what $X gets you" money stories, a remote worker's day, and covers. It reads instantly as "a whole place in one picture", so it is strongest as frame 0 and for a reel's establishing beats. **Less suited:** close-ups of faces or hands, receipts and screens (the people are tiny), and real landmarks that must be recognisable at a glance.

## Files

- `diorama_kit.py`: the library. Palette slots, scene reset and render settings, materials, mesh builders, per-frame animation helpers, world, sun, tilt-shift camera, camera moves, the tilt-shift compositor band, plinth, terrain, strata wall, water, karsts, palms, bushes, clouds, huts, loungers, parasols, flags, string lights, people (walk, sit, type, wave), the long-tail boat and its wake, the scooter, and the 3D price sign.
- `build_shot.py`: builds one named scene from scratch and renders its frames. Holds the two sample scenes (`scene_cove`, `scene_cafe`) as worked examples.
- `fonts/`: Bricolage Grotesque (variable) and Space Mono Bold with their SIL OFL licences, used for the price sign.
- `sample/`: `cove.mp4`, `cafe.mp4` and three stills per scene (`-1` start, `-2` middle, `-3` end; the cove middle still is frame 70, just after the sign has popped at 2.0 s).

Run (from this folder):

```
blender -b --factory-startup --python-exit-code 1 -P build_shot.py -- --scene cove --dur 4 --out sample/cove-frames [--res 1080|540] [--tag '$35|a night'] [--tag-t 2.0]
```

It writes `ceil(dur*30)+2` frames, `0001.jpg`, `0002.jpg` and so on, always 1080×1920. `--res 540` renders at 540×960 and upscales each frame with ffmpeg (lanczos). `--still 2.0` renders one frame to `<out>/still.jpg` for checks. `--tag` sets the price sign text (`|` splits the big line from the small one; `''` turns it off). Debug options: `--samples`, `--fstop`, `--lens`, `--dist`, `--view`, `--post 0` (no tilt-shift band), `--save x.blend`. When a scene has a tag, the script prints where the sign lands on screen (`@@TAG board y ...`).

## Palette slots

All colour lives in `PALETTE` at the top of `diorama_kit.py` (sRGB hex; the kit converts to linear). An account re-themes the style by swapping values there and nothing else:

- Brand: `sun`, `tang`, `cobalt`, `paper`, `ink` (parasol stripes, shirts, canopies, the sign board and its text).
- Sky and light: `sky_top`, `sky_mid`, `sky_low` (the background gradient), `ambient` (the cool fill in the shadows), `sun_light` (the warm key), `cloud`.
- Water: `water` (the see-through surface), `water_side` (the cross-section on the cut edge), `seabed_shallow`, `seabed_mid`, `seabed_deep` (seen through the water, by depth).
- Land: `sand`, `sand_dark`, `grass`, `grass_dark`, `leaf`, `leaf_dark`, `rock`, `rock_dark`, `rock_stain`, `trunk`, `trunk_dark`, `earth`, `earth_dark`, `thatch`, `wood`, `wood_dark`.
- Base: `plinth`, `plinth_trim`.
- People and props: `skin`, `skin_dark`, `hair`, `straw`, `road`, `metal`, `screen`, `bulb`, `white`.

For a night version, swap the sky slots to dusk blues, lower `golden_sun(strength=...)`, and raise the `bulb` emission in `string_lights`.

## Signature techniques

- **Faceted low-poly look:** every mesh is built from vertex lists (`mesh_obj`, `loft`, `blob`) with flat shading. Terrain vertices are jittered in XY with a seeded RNG before triangulation, so facets look hand-cut (`terrain`). Colour is a per-face attribute read by one material (`mat_vcol`), so sand speckle, grass, rock streaks and striped parasols cost no textures.
- **Diorama base:** `plinth` (a 14-sided slate puck or a square block with a paper trim line), `terrain` (a heightfield over a disc or a square from `hfun(x, y)` and `cfun(x, y, z)`), and `strata_wall`, which closes the cut side with soil bands and a teal water section wherever the seabed is below the water line.
- **Water:** a jittered triangle disc with dithered alpha, so the seabed's depth colours show through and the surface still writes depth for the lens blur. Two Displace modifiers driven by slowly moving empties make gentle faceted waves; a vertex group pins the rim to the wall (`water`, `mat_water`).
- **Golden hour:** `world_gradient` shows a vertical sky gradient to the camera (by ray direction, so it holds still while the camera orbits) and lights the set with one cool ambient colour; `golden_sun` is a low warm sun with a 4° soft shadow; `rim_light` adds a warm edge. EEVEE's screen-space ray tracing and fast GI give the soft contact occlusion. View transform Standard (AgX washed the toy colours out).
- **Tilt-shift:** two layers. A real lens blur (`tilt_shift_camera`: f/0.12 on a 58 mm lens at about 5 to 9 m, focus on the hero spot, jittered bokeh over the samples) blurs by depth, and `tilt_shift_post` adds a compositor band that blurs the top and bottom of the frame more and more away from a sharp band between 30% and 72% of the height (from the bottom). The band keeps the hook zone soft and the caption zone calm whatever the depth.
- **Motion:** every animated value is keyed on every frame from a function of time (`animate(obj, 'location', lambda t: ...)`), with linear interpolation, so the curve is exactly the function and the result is deterministic. Palms sway from the base and the crown (`palm`), parasols rock on the pole top (`umbrella`), the flag uses a Wave modifier pinned at the pole (`flag`), people swing limbs on pivot empties (`person`, `walk`, `sit`, `wave_arm`), the boat bobs, pitches and rolls along its line (`build_shot.py`, `scene_cove`).
- **Camera:** `camera_move` puts the camera on a boom under a pivot empty: `orbit` turns the pivot (az0 to az1), `push` shortens the boom, `pedestal` changes the elevation. The ease is mostly smoothstep but keeps half its speed at frame 1 (`ease`), so the camera is already moving on the first frames.
- **Price tag:** `price_sign` is a 3D board on a post: big line in Bricolage Grotesque, small line in Space Mono Bold caps, ink edge frame. It springs out of the ground at `t0` with a back-ease overshoot and a damped wobble (`pop_in`).

## Motion and layout rules

- Something visibly moves by 0.5 s: the camera starts at half speed, waves, palms and people move from frame 1.
- One slow camera move over the whole shot: an orbit of about 15 to 20°, or a push of about 12%. Never cut or change direction inside a shot.
- Leave the hook zone (top 15 to 40%) to sky, clouds and blurred cliff tops; keep the set in the lower-middle with `shift_y` 0.1 to 0.13.
- Keep the top-left logo area (x 56 to 356, y 150 to 220 px) to plain sky: no bright cloud there.
- Nothing essential in the caption band (y 1480 to 1720 px): that is where the blurred plinth and cut side sit.
- Tags between y 520 and 1280 px: check the `@@TAG` line, and move the sign or raise `post_h` if it is out.
- People are 0.12 to 0.16 units tall on a 2.4-unit set: tiny is the charm, but keep the hero figure inside the sharp band and clear of parasols (the camera at 33 to 36° can't see under a canopy, so hero tables have no parasol).

## Render cost

Measured on this computer (Apple Silicon, Blender 5.3, EEVEE, 2026-12-09), for a 4 s shot (122 frames):

- **1080×1920, 40 samples:** about 3 min 50 s to 4 min 10 s per shot (cove 3:48 and 4:08, café 3:59 and 4:10), roughly 2 s a frame. The samples in `sample/` are rendered at 1080.
- **540×960, 32 samples, upscaled to 1080:** about 1 min 15 s per shot. Good for blocking and timing; the lens blur hides most of the softness, but text on the sign is visibly softer, so render final shots at 1080.
- A single check frame (`--still`) takes about 4 s at 540 and 5 s at 1080, Blender start-up included.

Render beats one after another, not in parallel: EEVEE uses the GPU, and two at once are not faster.

## Pitfalls hit and fixes

- **No visible blur at f/1.4.** Lens blur scales with the real size of the set, and a 2.4 m diorama seen from 8 m barely blurs. Fixed with f/0.12 plus the compositor band (`tilt_shift_post`), which also gives exact control over where the sharp band sits.
- **Washed-out colours under AgX.** The toy palette went grey and flat; Standard view with a weaker sun (2.7 to 3.0) and ambient 0.5 keeps the colours as picked.
- **Walkers going backwards.** Figures face −Y, so a walk heading is `atan2(dy, dx) + π/2`. The same applies to anyone parented to a vehicle (boat driver, scooter rider: `+π/2` in the vehicle's frame).
- **Parasols hiding the people.** From 33° up, a canopy hides everything up to about half a metre behind it. Hero tables have no parasol; parasols go in the back row.
- **The sign hidden behind a palm or a roof.** Check the middle still before rendering, and place the sign in open ground in front of the thing it prices (the bungalow).
- **Thickened text blobs.** `offset` on the font curve made the Bricolage digits merge; leave it at 0.
- **Karsts reading as boulders.** Sheer sides with only a slight bulge, an undercut notch, per-column orange and grey streaks and a rounded green cap read as limestone towers; jungle bushes around the bases add the Krabi green.

## Making a reel from it

1. Write the script and get `words.json` as usual (voice or `--silent`). Plan one scene per voice beat (2.5 to 4.5 s each).
2. Make a reel file next to `build_shot.py`, for example `reel_<slug>.py`, that imports `diorama_kit as D` and defines one function per beat, built new for that beat's subject in the shape of `scene_cove` and `scene_cafe`: build the set, the life, the sign if the beat carries a number, then `D.tilt_shift_camera` and `D.camera_move` over the beat's length. Register them in a `SCENES` dict and reuse `build_shot.py`'s bottom half (or import it) so the CLI stays the same.
3. Render each beat to `assets/frames/<prefix>-<id>/` with `--dur` set to the beat's length (the extra 2 frames cover rounding at the cut).
4. Check the first, middle and last frame of every beat, then encode a quick look with ffmpeg and run `python3 ../../tools/check_jumps.py <mp4>`.
5. Copy `kit/frames-page/page.html` into the reel folder (it reads the project's `brand.json`) and run the video-maker engine (`build/render_short.mjs <slug> layout`, `stills`, `video --final`, then `mix_short.py`). The page plays the frame folders under the hook, the word captions, the corner logo, the footnote pill and the end card.
