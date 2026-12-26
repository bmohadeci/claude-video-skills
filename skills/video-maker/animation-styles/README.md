# Animation styles package

Seven picture styles for videos (vertical or horizontal: explainers, presentation clips, Shorts and Reels), drawn in code or rendered in Blender by Claude, scene by scene, timed to the voice or the on-screen text: line art, paper cut-out, vintage travel poster, risograph print, watercolour sketchbook, low-poly 3D diorama and photo collage.

**How to use it**

1. Open `styles-contact-sheet.jpg` and the sample videos in `kit/styles/<style>/sample/` (or the finished videos in `<video-maker skill>/examples/`) and pick a style.
2. Tell Claude, for example: "Make an explainer video in the <style> style." The package ships inside the video-maker skill, so Claude finds it there.
3. Claude checks your brand profile's colours and fonts (or asks you), shows you one test scene, and builds the rest after your yes.

**What you need on your computer:** Node 22.18 or newer, ffmpeg and Google Chrome. The two Blender styles (3D diorama and collage) also need Blender 5.3 or newer. Claude installs the two small local packages it needs inside the project.

**What's inside**

- `GUIDE.md`: the instructions for Claude.
- `styles-contact-sheet.jpg`: six of the styles at a glance (the photo collage has no bundled sample).
- `kit/`: the open-source line-art animation kit (MIT licence, see `kit/LICENSE`) with the capture and jump-check tools, the frames page for the skill's engine, and `styles/`, one folder per style with its code and a `STYLE.md`.
- Fonts are under the SIL Open Font License (licence files beside them).
