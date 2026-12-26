# Short craft: pictures

## Topic first

Decide the pictures and the look from the topic before opening `assets/` or any earlier video: write the beat list and this video's look (setting, palette within the brand, framing, mood) in `handoff.md` first. For each beat, check the library and earlier videos for a file that shows exactly that subject; reuse it only then, and find or make the rest new. A clip downloaded for another video, or a nice shot of something nearby, is not a match. Note in `handoff.md` which beats reuse a file and which are new.

## What to use, in order

1. Real footage of the thing: free stock first, then YouTube videos marked Creative Commons, then creator clips with written permission (save the permission with the rights log).
2. A real photo, archive image or map. Flags from Wikimedia Commons, never redrawn.
3. Code-drawn graphics only for numbers and maps, with real imagery inside. Never draw what can be photographed; no mascot. AI pictures only when the page's profile allows them (`ai_shots` in `brand.json`), through `video-ai-shots`, labelled as the profile says.

## Rights

- Only free-for-commercial or licensed material, from `sources.md` in its order (it gives a verdict per site).
- Clip rights, every channel: pop-culture references go in the words only. No footage from films, TV, streaming, sports or music videos, even when a reupload is marked Creative Commons, and no celebrity faces or voices.
- YouTube clips and CC BY pictures carry their credit on screen ("Video: <channel> / YouTube") and in the description; Pexels and Pixabay need none.
- Log every file in `rights-log.md` (URL, licence, date; for clips also the timestamps).

## Getting the files

- Pexels videos: read the clip list, authors and 1080×1920 file links from the search page's `__NEXT_DATA__` (opening many video pages quickly trips their bot check), download from videos.pexels.com into `assets/broll/`.
- YouTube (needs `yt-dlp`, optional): download only the part you use: `yt-dlp --download-sections "*<start>-<end>" -f "bv*[height<=1920]" -o "assets/broll/<name>.%(ext)s" <url>`.
- Cut clips with `node build/py.mjs build/frames_short.py`; vertical crops go into `shorts/<slug>/img/`.

## Screenshots of the account's own product (optional)

- **When.** Only if the brand has a site or app that plays a natural part in the story (a search, a timetable, a result the voice quotes): one or two screenshot scenes, placed where the voice says what they prove. Never force one in.
- **How.** Optional, only when the person wants it: a separate sub-agent on a fast, low-cost model captures the screens with `screen-capture.md`, so its browser screenshots stay out of this step.
- **Real only.** Results from a search run for this Short, matching `facts.md`, captured logged out. Never retype a price, edit a number or build a fake interface.
- **On screen.** At its real size (a ~800 px phone capture on a 700 to 900 px card), as a tilted card or a full-width crop over a blurred real photo, a ring on the key line, held at least 1.5 s. Credit "<site> search, <date>"; log it in `rights-log.md`.

## Evidence on screen (when the story stands on a study, ruling or official figure)

- Primary pages (the paper, the regulator's or government's release, an airline's or airport's notice) or a well-known news outlet (AP, Reuters, BBC, CNN, NBC). Never a blog, the brand's own blog, or a competitor's page or study; crop a competitor's name out of a news card.
- Show only the passage that supports the story.
- Capture the top of the page (logo, title, authors or date) and the one key passage with headless Chrome at 760 px wide and 3× scale, without clicking cookie banners; crop with ffmpeg. Show it as a white card over blurred footage, at least 900 px wide, held 1.5 s or more, an accent-colour ring on the title and the highlight colour on the key line. A foreign-language page gets an English pill with the line's meaning (translation in `facts.md`).
- Two sources, two cards, each with a pill saying what it is (ECONOMISTS, REGULATORS). Credit "Pages: <short URLs>", the full citation in the description, each capture in `rights-log.md` with its URL and date.
