# The look

Target: 7 out of 10 or better on every shot, judged against `samples/barcelona-shots.jpg`.

## Brand

| Name | Colour | Used for |
|---|---|---|
| Sun | #FFD23F | the hero object, fact tags, the spoken word in captions, the follow pill |
| Tangerine | #FF6A13 | costs, surprises, small accents |
| Cobalt | #2340FF | rare accents; panels |
| Ink | #101114 | text |
| Paper | #F5EFE3 | cards and light panels |
| Outline | #3A3630 | every drawn line, never pure black |
| Warning red | #E5482D | only for "no" and "closed" |

Fonts, in `assets/fonts/` (all SIL Open Font License): **Bricolage Grotesque** for headlines and captions, **Space Mono Bold** for tags and labels, **Instrument Serif italic** for one word or line in the hook.

Each reel gets its own soft palette from its place (dusk Barcelona: peach to blue, honey stone, terracotta). Always bright, golden or dusk, never dim. Sun yellow stays reserved for the hero and the tags.

## Screen layout

Canvas is 540x960 units, which is 1080x1920 px.

- **Handle tag:** units x 28 to 178, y 75 to 135. Keep it calm there.
- **Hook words:** units y 190 to 400.
- **Fact tags:** units y 260 to 640.
- **Captions:** centred on y 740 units (1480 px). Leave empty ground, floor, water or sky from y 700 to 780. Never legs, hands, faces or the hero.
- **Subject:** in the upper two thirds. Instagram's own buttons cover the top 150 px and bottom 260 px.
- **One extra piece of text at a time** besides captions: a tag with the number, or a short label.

**Frame 0 is the cover.** It carries the hook in big words over the reel's best picture, and the picture moves from the second frame. Never hold a still, never open on a dark frame, a logo or a title card.

**End card:** the last picture softens, then the white logo and a yellow "FOLLOW @YOURPAGE" pill. The page adds both.

## Drawing detail

**Line and colour**

- Main outlines about 1.5 units, inner detail about 0.75 (seams, folds, panel joins, hair strands), tinted towards the fill.
- Two tones per shape: the base and a slightly darker shadow side. No shape is one flat fill.
- Soft contact shadow under every foot, seat, bag and object.
- Things behind the subject fade to about 40 to 60%.

**People**

- Small: a fifth to a third of the frame height. Never more than half.
- Head: hair as a shape with strand lines, an ear, a dot eye, a short brow, a nose that breaks the profile, a small mouth. Visible neck and collar.
- Clothes with folds at the elbow and knee, hems at wrist and ankle.
- Two arms per person, each one connected shape from shoulder to hand.
- Hands: four fingers and a thumb, counted. Every held object sits in a visible hand.
- Shoes with a sole and toe, flat on the floor.
- Seated: back on the seat back, thighs on the cushion, knees at its front edge. Draw the seat first and fit the person into it.
- Nothing covers a face: no bites, no cups raised.
- Different hair, skin tone, age and clothes per person, inside the palette.

**Objects**

- Built from their real parts, the same in every shot and every view.
- Whole. Never slice a car, bus or plate of food with a mask. Cutaways are fine for buildings, stations and aircraft cabins.

**True scale**

Draw in metres. Set pixels per metre for each depth plane at the top of the scene file.

- Adult 1.6 to 1.8 m standing, 1.3 m seated, head 0.23 m.
- Door 2.1 to 2.4 m, storey 3 to 3.5 m, café table 0.75 m.
- Car 4.5 m long and 1.5 m tall, suitcase 0.55 to 0.75 m, paper cup 9 to 12 cm.
- Check every prop against the nearest head and every person against the nearest door. Fix anything more than 20% off.

**Real places** must be recognisable: look at photos for the layout and landmarks, then draw your own. Never trace or ship the photo.

## Staging

- **Explain the line with the picture**, even with the sound off: a path that grows, a red X that draws on, a gate that locks, a clock arc that fills.
- **Flat views first:** side elevation, straight top-down plan, cutaway. Three-quarter views only for wide shots with nobody near the camera.
- **A new picture for every idea.** 1.5 to 3 s a shot, cut on the first word of the idea.
- **Vary the view:** never more than three shots in a row from the same setup.
- **One hero** in sun yellow means "you" (a scarf, a seat, a bag) and is the same in every shot.
- **Something moves by 0.5 s** in every shot, with easing, plus one slow camera move across the whole shot.
- **Every frame should be worth a screenshot.** Filler is cut.

For reels set in the Middle East: no alcohol, and never show cups or glasses clinked in a toast. Share food or a phone instead.

## Frame review

Check the first, middle and last frame of each shot, zoomed in on every person and the key object:

1. Does the picture explain the line with the sound off?
2. Is the view flat wherever people or seats matter?
3. Is the hero there, in yellow, and the same as before?
4. Is the palette restrained?
5. Is the caption band empty?
6. Does something move by 0.5 s?
7. Is it a different setup from the two shots before?
8. Are scale, arms, fingers, held objects and shadows right?
9. Score it 1 to 10 against the sample, with one line on what holds it back. Under 7 gets redrawn.
