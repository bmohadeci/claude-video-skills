# Claude video skills

Make Shorts, Reels and long explainer films by talking to [Claude Code](https://claude.com/claude-code). One install gives you 37 visual styles and the tools around them: scripts, voice, captions, 3D, sound and posting.

**Every picture below is a real clip or still, 5 seconds at most.** Most move; smooth `.mp4` versions are in [`examples/`](examples).

## Install

In Claude Code:

```
/plugin marketplace add bmohadeci/claude-video-skills
/plugin install video-skills@claude-video-skills
```

Restart Claude Code, then say:

> set up the video tools

Claude checks what your computer already has, lists what's missing with a one-line reason each, and installs only what you pick. Then say `set up a new page` to give your videos a name, colours and voice.

To update later: `/plugin marketplace update claude-video-skills`.

### What you need

| | |
|---|---|
| Always | Claude Code, Node.js 18+, ffmpeg, Chrome or Edge, Python 3.9+ |
| For narration | An ElevenLabs account (connector or your own API key), or the free local voices in `video-maker` |
| For 3D shots | Blender 5.2+ (free) |
| For the reel styles | The style kit (`video-setup` installs it) |
| For ligne claire | An image generator; it was built around Codex on a ChatGPT plan |

Built and used on Windows 11. macOS is supported by the scripts but less tested.

## Use it

Just ask, and name the style if you have one in mind:

> Make a watercolour video about a hidden beach

> Make a stick figure reel about how credit works

Not sure which one? Say `show me the video styles`.

## Styles

### Editorial and explainer looks

<table>
<tr>
<td width="25%" valign="top"><img src="examples/ligne-claire-animation.webp" alt="Ligne claire example" width="200"><br><b>Ligne claire</b><br><code>ligne-claire-animation</code><br>Premium European editorial drawing: fine outlines, flat muted colour, calm characters.</td>
<td width="25%" valign="top"><img src="examples/layover-office-reels.webp" alt="Detailed line art example" width="200"><br><b>Detailed line art</b><br><code>layover-office-reels</code><br>Layover Office style: dense line art, bright skies, a white headline with a yellow tag.</td>
<td width="25%" valign="top"><img src="examples/paper-cut.webp" alt="Paper cut example" width="200"><br><b>Paper cut</b><br><code>paper-cut</code><br>People cut out of real photos and old ads, in lit 3D rooms with one moving camera.</td>
<td width="25%" valign="top"><img src="examples/video-short.webp" alt="Real footage + overlays example" width="200"><br><b>Real footage + overlays</b><br><code>video-short</code><br>Fast vertical explainer with real clips, labels that track the picture and word-timed captions.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/blender-video-shots.webp" alt="Photoreal 3D shots example" width="200"><br><b>Photoreal 3D shots</b><br><code>blender-video-shots</code><br>Cinematic Blender shots with overlays.</td>
<td width="25%" valign="top"><img src="examples/anatomy.jpg" alt="Isometric cut-away example" width="200"><br><b>Isometric cut-away</b><br><code>anatomy</code><br>Very detailed technical drawings of a real object, still or moving.</td>
<td width="25%" valign="top"><img src="examples/whiteboard-video.webp" alt="Whiteboard example" width="200"><br><b>Whiteboard</b><br><code>whiteboard-video</code><br>A hand draws the picture stroke by stroke as the voice tells the story.</td>
<td width="25%" valign="top"><img src="examples/video-production.webp" alt="Long explainer film example" width="200"><br><b>Long explainer film</b><br><code>video-script, then video-production</code><br>10 to 25 minute films: script, storyboard, voice, motion graphics, music.</td>
</tr>
</table>

### Made entirely in code (code-animation)

<table>
<tr>
<td width="25%" valign="top"><img src="examples/code-animation-oil-paint.webp" alt="Living Oil Paint example" width="200"><br><b>Living Oil Paint</b><br><code>code-animation</code><br>Thick brush strokes that keep moving.</td>
<td width="25%" valign="top"><img src="examples/code-animation-folk-art.webp" alt="Folk Art example" width="200"><br><b>Folk Art</b><br><code>code-animation</code><br>Embroidered flowers and birds that grow in symmetry.</td>
<td width="25%" valign="top"><img src="examples/code-animation-woodblock.webp" alt="Living Woodblock example" width="200"><br><b>Living Woodblock</b><br><code>code-animation</code><br>Japanese print with ink lines and paper grain.</td>
<td width="25%" valign="top"><img src="examples/code-animation-light-painting.webp" alt="Light Painting example" width="200"><br><b>Light Painting</b><br><code>code-animation</code><br>Long-exposure light trails in the dark.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/code-animation-clockwork-macro.jpg" alt="Clockwork Macro example" width="200"><br><b>Clockwork Macro</b><br><code>code-animation</code><br>Watch parts under a macro lens.</td>
<td width="25%" valign="top"><img src="examples/code-animation-claymation.jpg" alt="Claymation example" width="200"><br><b>Claymation</b><br><code>code-animation</code><br>Clay characters moved on twos.</td>
<td width="25%" valign="top"><img src="examples/code-animation-tiny-world.jpg" alt="Tiny World example" width="200"><br><b>Tiny World</b><br><code>code-animation</code><br>A miniature block of land.</td>
<td width="25%" valign="top"><img src="examples/code-animation-pop-up-book.jpg" alt="Pop-Up Book example" width="200"><br><b>Pop-Up Book</b><br><code>code-animation</code><br>Paper scenes that unfold.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/code-animation-blown-glass.jpg" alt="Blown Glass example" width="200"><br><b>Blown Glass</b><br><code>code-animation</code><br>Coloured glass with real refraction.</td>
<td width="25%" valign="top"><img src="examples/code-animation-knitted-world.jpg" alt="Knitted World example" width="200"><br><b>Knitted World</b><br><code>code-animation</code><br>Everything made of wool.</td>
</tr>
</table>

### Drawn, professional and motion-design looks (video-maker)

<table>
<tr>
<td width="25%" valign="top"><img src="examples/video-maker-line-art.webp" alt="Line art example" width="200"><br><b>Line art</b><br><code>video-maker</code><br>Ink lines with one or two flat colours.</td>
<td width="25%" valign="top"><img src="examples/video-maker-paper-cut.webp" alt="Paper landscape example" width="200"><br><b>Paper landscape</b><br><code>video-maker</code><br>Layered paper with soft shadows.</td>
<td width="25%" valign="top"><img src="examples/video-maker-travel-poster.webp" alt="Travel poster example" width="200"><br><b>Travel poster</b><br><code>video-maker</code><br>Vintage poster shapes and a big sun.</td>
<td width="25%" valign="top"><img src="examples/video-maker-risograph.webp" alt="Risograph example" width="200"><br><b>Risograph</b><br><code>video-maker</code><br>Halftone dots and off-register ink.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/video-maker-watercolour.webp" alt="Watercolour example" width="200"><br><b>Watercolour</b><br><code>video-maker</code><br>Washes on rough paper.</td>
<td width="25%" valign="top"><img src="examples/video-maker-diorama-3d.webp" alt="3D diorama example" width="200"><br><b>3D diorama</b><br><code>video-maker</code><br>A small 3D island on a stand.</td>
<td width="25%" valign="top"><img src="examples/video-maker-collage.webp" alt="Photo collage example" width="200"><br><b>Photo collage</b><br><code>video-maker</code><br>Framed photos, cut-outs and tape on a wall (Blender).</td>
<td width="25%" valign="top"><img src="examples/video-maker-professional.webp" alt="Professional example" width="200"><br><b>Professional</b><br><code>video-maker</code><br>Clean titles, stat cards and charts.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/video-maker-motion-design.webp" alt="Motion design example" width="200"><br><b>Motion design</b><br><code>video-maker</code><br>Kinetic type, rolling numbers, colour wipes.</td>
</tr>
</table>

### Ready-made reel styles

<table>
<tr>
<td width="25%" valign="top"><img src="examples/stick-figure.webp" alt="Stick figure example" width="200"><br><b>Stick figure</b><br><code>stick-figure</code><br>Stick people act out the explanation.</td>
<td width="25%" valign="top"><img src="examples/zach-d-films.webp" alt="3D cartoon "what if" example" width="200"><br><b>3D cartoon "what if"</b><br><code>zach-d-films (also zach-3d-films)</code><br>Cartoon people and objects in 3D, one surprising fact.</td>
<td width="25%" valign="top"><img src="examples/kurzgesagt.webp" alt="Flat space example" width="200"><br><b>Flat space</b><br><code>kurzgesagt</code><br>Glowing planets and flat vector shapes.</td>
<td width="25%" valign="top"><img src="examples/low-poly.webp" alt="Low-poly example" width="200"><br><b>Low-poly</b><br><code>low-poly</code><br>PS1-era 3D with pixel textures.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/minecraft.webp" alt="Blocky voxels example" width="200"><br><b>Blocky voxels</b><br><code>minecraft</code><br>A world built block by block.</td>
<td width="25%" valign="top"><img src="examples/map-route.webp" alt="Map route example" width="200"><br><b>Map route</b><br><code>map-route</code><br>A route runs through a clean 3D city.</td>
<td width="25%" valign="top"><img src="examples/graph.webp" alt="Line graph example" width="200"><br><b>Line graph</b><br><code>graph</code><br>One smooth line and a rolling number.</td>
<td width="25%" valign="top"><img src="examples/breakdown.webp" alt="Exploded view example" width="200"><br><b>Exploded view</b><br><code>breakdown</code><br>A phone comes apart into its layers.</td>
</tr>
<tr>
<td width="25%" valign="top"><img src="examples/dan-koe.webp" alt="Black and white growth example" width="200"><br><b>Black and white growth</b><br><code>dan-koe</code><br>Thin white line art with one idea per clip.</td>
<td width="25%" valign="top"><img src="examples/minimalistic-graphics.webp" alt="Minimal line graphics example" width="200"><br><b>Minimal line graphics</b><br><code>minimalistic-graphics</code><br>A dot climbs bars, orbits and grids.</td>
</tr>
</table>

## Everything else in the package

| Need | Skill |
|---|---|
| Check the computer and install what's missing | `video-setup` |
| Your page: name, colours, fonts, voice, handle | `video-profile` |
| One AI-generated or 3D shot | `video-ai-shots` |
| Long films with more research and review rounds | `explainer-video` |
| English, Arabic or Farsi rules | `video-locale-en`, `video-locale-ar`, `video-locale-fa` |
| Post a Reel and read its numbers | `instagram-reels` |
| HTML-to-video: launch films, charts, captions, slides, copying an existing video | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `slideshow`, `reverse-any-video`, `remotion-to-hyperframes`, `figma`, `media-use` |
| Series templates (needs a paid HyperFrames plan) | `style-sampling` |
| Blender rules: materials, light, rendering, physics, weather and more | 14 `blender-*` skills |
| Remotion videos | not bundled; `video-setup` can fetch Remotion's own skills |

## Good to know

- **Skills use context.** The package has 54 skills. If you only want a few, disable the plugin and copy those folders from `skills/` into `~/.claude/skills/` (the reel styles also need `kit/` at `~/.claude/kit`).
- **Your keys stay yours.** No keys are included, and the skills never write them into projects.
- **Paid services are optional** (ElevenLabs, Sume, Seedance, HyperFrames Pro).
- **Some styles are named after the creators who inspired them.** They are not affiliated with or endorsed by Kurzgesagt, Dan Koe, Zack D. Films, Mojang or Vox. Make your own characters, stories and branding.
- Check the rights of any footage, music and photos you use.

## Credits and licences

This package stands on other people's open-source work. [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) lists every source and licence, and the credits for the example clips. The rest is [MIT](LICENSE).
