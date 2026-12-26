# Pictures

**Source order** (the person's rule; a preference, not a law when something clearly works better):
1. Free footage: Pexels, Pixabay, Wikimedia Commons, public-domain archives (NASA).
2. Creative Commons YouTube clips, credited.
3. Up to 4 s of any other YouTube video: one excerpt per source, no audio unless the sound is the point, credited on screen "Video: <channel> / YouTube", logged with URL and timestamps.
4. Still images (free photos, Commons), animated in the engine.
5. Code-drawn graphics, only for numbers and diagrams, with real imagery inside. Ready-made animated shots (number curve, 3D "what's inside" teardown, map route, flat space scale): `../inserts/README.md`, at most one per Short.
6. AI or 3D shots via `video-ai-shots`.

Never generate images or video with ElevenLabs.

**How:**
- **Pexels:** read the clip list, authors and 1080×1920 links from the search page's `__NEXT_DATA__` (opening many video pages trips their bot check). Download from videos.pexels.com into `assets/broll/` with `curl.exe`.
- **YouTube:** download only the excerpt: `yt-dlp --download-sections "*<start>-<end>" -f "bv*[height<=1080]+ba/b" -o assets/broll/yt-<name>.%(ext)s <url>`. If yt-dlp is missing, `uv tool install yt-dlp` (ask first).
- **Cutting:** clips go through `node build/py.mjs build/frames_short.py <name> <file> <start> <dur> [speed]`. Vertical crops go into `shorts/<slug>/img/`.
- **Check:** each frame must show what its line says (the right object, place, people). Nothing that reads as generic stock where the story is specific.
- **Credits:** CC pictures are credited on screen. Pexels and Pixabay need no credit. Log every file in `rights-log.md`.
