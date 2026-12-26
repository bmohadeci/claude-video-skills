---
name: "instagram-reels"
description: "Posts finished Reels to the Instagram account of one of the person's pages through Meta's official API, and reads views, reach, watch time and comments for it. Use when the person wants to upload, post, publish or schedule a reel on Instagram, check how their reels are doing, prepare a weekly views check-in, or read and answer comments. Works with reels made by video-short; each page (video-profile) has its own Instagram account."
---

# Instagram Reels

**First use on this computer:** if `~/.claude/video-skills/setup.json` does not exist, run the `video-setup` skill first (it checks the tools and lets the person pick what to install). A tool missing later: send the person to `video-setup` for just that tool.

`ig.py` (next to this file) talks to one page's own Instagram account. Run it as `python -I "<this skill>/ig.py" --profile <page id> <command>` (on Windows set `PYTHONUTF8=1` first so Farsi and Arabic captions are read correctly, or run it through `node build/py.mjs` from a video project). It needs no extra packages.

Each page has its own credentials file: `%USERPROFILE%\.config\video-skills\instagram-<page id>.env` with `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_USER_ID` (the environment variables win if set). Never print, paste or log the token. If the file is missing, that page's account isn't connected yet: walk the person through `setup.md`.

Pick the page first (`video-profile` lists them); never post one page's reel to another page's account. If unsure which page a reel belongs to, ask.

| Command | What it does |
|---|---|
| `check` | Account name, followers, posts so far today against the daily limit |
| `upload <mp4> --caption-file <txt> [--thumb-offset <ms>]` | Uploads the reel and its caption; it stays private and expires after 24 h unless published |
| `publish <container>` | Makes an uploaded reel public and returns its link |
| `insights [--days 7]` | Per reel and in total: views, reach, likes, comments, shares, saves, average watch time |
| `comments [--media <id>] [--last 5]` | Comments on recent reels |
| `reply <comment_id> "<text>"` | Replies to a comment as the account |

- Upload whenever a reel is final. Publish only after the person says yes to that reel in chat; one yes can cover a batch with times ("post these three, one a day at 18:00").
- The caption is the one in the reel's `package.md` (save it as a UTF-8 `.txt` for `--caption-file`); the cover frame is `--thumb-offset` in milliseconds (pick the frame of the chosen thumbnail).
- Replies: draft them in chat in the page's tone and language, and post only the ones the person approves.
- Weekly check-in: `insights --days 7`, then a short table (reel, views, reach, average watch time) and one line on what the best hook did; add that line to the page's profile notes.
- Reading a retention graph (YouTube Studio "Audience retention", or the person's screenshot): cliff in the first 2 s = weak hook or slow first frame (new hook line, best frame first); flat then drop mid-way = low-energy middle, cuts too far apart; bump near the end = viewers loop (shorten, tighten the loop); spike at one moment = re-watched beat (lead with it next time). A steady gentle slope is normal. Fix the hook first; aim for 70%+ average view-through.
- The API can't add Instagram's music library, edit the profile, or like and follow; tell the person to do those in the app.
