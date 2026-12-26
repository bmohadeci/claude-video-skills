# Assets and rights

Free or licensed material first. Credit everything that requires it, under the picture, and repeat it in the YouTube description. Log every file in `rights-log.md` (file, source URL, licence, author, where used).

**Source order** (the person's rule): 1. free footage (Pexels, Pixabay, Wikimedia Commons, public-domain archives such as NASA); 2. free-to-use YouTube clips (Creative Commons Attribution); 3. up to **4 seconds** of any other YouTube video, as a short excerpt (one excerpt per source video, never its audio unless the sound is the point, credited on screen as "Video: <channel> / YouTube" and in the description, logged in `rights-log.md` with URL and start-end timestamps); 4. still images (free photos, Commons, archive), animated in the engine; 5. code-drawn graphics; 6. AI or 3D shots (`video-ai-shots`) only when nothing real shows the moment or the person asks. AI shots take the cheapest route that can look right: Gemini first for a photoreal hero object (free for the person), Blender for diagrams and stylised objects (free), then Sume (paid, $5 total for everything); never generate images or video with ElevenLabs unless the person says so. YouTube clips: download only the excerpt with `yt-dlp --download-sections "*<start>-<end>" -f "bv*[height<=1080]+ba/b" -o assets/broll/yt-<name>.%(ext)s <url>` (if `yt-dlp` is missing: `uv tool install yt-dlp`, ask first), then cut with `the `CLIPS` table in `build/frames.py``.

## Sources that work

| Source | Licence | How to fetch | Credit |
|---|---|---|---|
| Wikimedia Commons | PD, CC0, CC BY, CC BY-SA | API (`commons.wikimedia.org/w/api.php`, `imageinfo` with `extmetadata` gives author and licence) and direct `upload.wikimedia.org` URLs with curl | required for CC BY/BY-SA: "Photo: Author · Licence · Wikimedia Commons" |
| Pexels photos and video | Pexels licence | search through a browser page (Pexels blocks curl on search, read `#__NEXT_DATA__`), download with curl from `images.pexels.com` and `videos.pexels.com` | not required; credit when shown as a postcard |
| Freesound | CC0 only | API or page | not required |
| incompetech.com (Kevin MacLeod) | CC BY 4.0 | direct mp3 URL `incompetech.com/music/royalty-free/mp3-royaltyfree/<Title>.mp3` | required: full credit line in the description |
| OpenStreetMap tiles | ODbL | small one-off tile fetch, stitched locally, cached in `assets/maps/` | "© OpenStreetMap contributors" on the map |
| Natural Earth (world-atlas npm) | public domain | npm package | none |
| The page's own data or product | own | whatever the page has (exports, its own site, screenshots of its product) | method line on screen |

Not usable: Sentinel-2 cloudless imagery (needs a paid commercial licence), Pixabay via curl (blocked), anything with burned-in logos or watermarks, third-party logos as decoration (blur them in photos). On Windows, `curl.exe` is built in; in PowerShell call it as `curl.exe` (plain `curl` is an alias for Invoke-WebRequest).

## Picking

- Look at a contact sheet before choosing (one frame every second for clips). Prefer clean frames with no captions, no logos, faces not cropped.
- Clips: cut 4 to 10 s, extract to JPEG frames at 30 fps with `engine/frames.py` (it writes `assets/frames/manifest.json`).
- Archive paintings and maps are good for history, but history told only with old images felt slow: mix in a live recreation (isometric, map, kinetic type) and a modern photo of the same place.
- For a real recording with sound (a song, a crowd), check the licence covers the audio, keep it under ten seconds, and label place and year on screen.

## Rights log entry

```
| px38683328_taps2.mp4 | pexels.com/video/... | Pexels licence | K | Ch 3: six breweries |
```

Flag anything that a human must clear before publishing (third-party footage, logos in frame, people as the main subject) in the delivery note.
