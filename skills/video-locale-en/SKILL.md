---
name: "video-locale-en"
description: "English language rules for a video made with video-script, video-production, video-short or explainer-video (spelling, units, numbers in captions vs narration, layout, fonts, captions). Load only when the video's language is English (\"lang\": \"en\" in script.json or \"# lang: en\" in script.txt); not needed for other languages."
---

# Locale: English (en)

- Narrator: the page's English voice from its profile (`brand.json` `voices.en`). One voice for the whole page so viewers recognise it by ear; never pick a new narrator per video. A change of voice applies to every new video of that page.
- Spelling: British or American, consistently per video (and per page, if the profile says so).
- Units: metric unless the audience is US-specific; the currency of the place in the story. Write "€320" in captions (`text`) and "three hundred and twenty euros" in the narration (`say`). Spell out every number in `say`.
- Abbreviations the voice might spell out: write them in full in `say` ("United States") unless the letters are the point.
- Questions end with "?" so the voice rises. Short questions inflect better than long ones.
- Layout: left to right. Long film: headlines left-aligned at x ≈ 110 px, safe area 72 px from edges, sources bottom-left, credits bottom-right.
- Fonts: the profile's headline and label fonts (defaults: Clash Display for headlines and numbers, Epilogue for labels and sources).
- Captions: `build/srt.py` (long film) writes SRT from `lines.json` `text`, splitting at 84 characters. Shorts captions come from `words.json`.
- Pronunciation: the profile's `pronunciation.en` pairs plus topic words per video (`# say: Word=Alias` in a Short's `script.txt`, `RULES` in `tts_elevenlabs.py` for a long film).
