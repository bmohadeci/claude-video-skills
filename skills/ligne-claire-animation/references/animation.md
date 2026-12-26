# Animating ligne-claire stills

Goal: it should feel like real 2D animation, not a slideshow. Each shot has a camera move, 1 character action
told in smoothly in-betweened poses, and 2-3 small secondary motions. Everything else stays still (the reference is calm).

## Layers (per shot, all edited from the approved key frame with `codex_image` + `reference_images`)
- `plate.png`: the scene with everything that moves removed and the gap filled naturally.
- Mover layers, transparent: the character (with whatever they hold), separate props that move on their own.
- Optional depth layers for parallax: sky/far scenery, midground, foreground crop (ask for each as
  transparent "only the X, same framing").
- 2-5 key poses per action (`char_a.png`, `char_b.png`, ...): "same character drawn identically, feet in
  exactly the same place, now <pose>". Composite each over the plate and check contact points; shift the
  layer if feet or hands drift.
- The image tool returns about 992x1586. Scale to 1080 wide and extend the top (sky or wall) to reach 1920,
  or design the shot so the extra top area is calm sky.

## Smooth, natural motion: the #1 thing to get right
Characters that barely move, or moves that jump in one frame (a hand snapping to the eye), are what make this style fail. So:
- Before animating, study the reference motion frame by frame: extract your reference ad (and 1-2 more
  animations) at 12-24 fps for the action you need (a reach, a lean, a turn, a walk), count how many frames
  each move takes, and note the ease-in/ease-out and overlap (head leads, hand trails, cloth settles).
  Match those frame counts.
- No move happens in one frame. A reach or lean takes ~10-18 frames at 24 fps (0.4-0.75 s); small gestures
  6-10 frames. Ease in and out; add a little anticipation and overshoot-settle.
- Never change pose with a cut or a cross-dissolve. Either generate real in-between drawings (3-6 per
  action, same character and contact points) or move body parts as separate layers (forearm, hand, head,
  torso) with eased rotation about their joints, or combine both; the in-betweens must show the path.
- Each character shot has a visible, readable action, not just breathing. Keep secondary motion going
  during holds so nothing freezes.
- QA: step through every pose change at full frame rate (not only a 2 fps sheet) and reject any frame
  where a limb jumps more than ~1/6 of its length.

## Timing (24 fps master)
- Character drawings on twos (12 fps) are fine, but the move itself spans many drawings (see above).
- Fast hand moves may go on ones. Background loops 6-12 fps.
- Typical shot 2-4 s; science close-up 1.5-3 s; establishing 2-3 s.
- Small "settle" after a pose lands (move 3-5 px and back over ~0.3 s).

## Camera
- Slow eased push of 2-4% over the shot, centred on the action; lock the camera during the key science
  moment. Multiplane parallax when depth layers exist (far layer moves ~30% of the near layer).
- Cut on action between shots; match cuts (same shape or colour) are the style's main transition.

## Secondary motion (choose 2-3)
Breathing (0.4% vertical scale from the feet, 2.5 s cycle), blinks, awning/cloth sway, 2-3 alternating
foliage drawings, cloud drift, steam, lamp glow flicker, water shimmer, contact shadows following objects.

## Cel boil
Characters and organic shapes only, never architecture, hero objects or diagrams. 2-3 alternating tiny
offsets/warps (max ~0.6 px at 1080) switched at 8 fps.

## Finish
Warm light flicker ±1.5% at ~0.3 Hz (optional), then monochrome fine grain ~1.5% regenerated every frame,
applied last. Export H.264 yuv420p CRF 18, 1080x1920, 24 fps.

## Headline
White bold condensed sans caps with a soft 2 px shadow, pops in at ~0.2 s (scale 0.9 -> 1.0 with overshoot,
0.25 s); a #F4D03F tag with black bold-italic serif slides in from the left ~0.3 s later.

## Compositor
`scripts/example_shot_build.py` is the working 5 s test (plate + two poses, sky extension, push, breathing,
pose change on twos, boil, flicker, grain, headline). Copy it per shot and change the layer names, crop box,
timings and text, or have Codex write the per-shot version from this file. Run with
`uv run --with pillow --with numpy python build.py` (system Python has no Pillow); ffmpeg is on PATH.
For a whole video, render shots separately and join them with ffmpeg concat, then add voice, captions and
music as in the video-short skill.
