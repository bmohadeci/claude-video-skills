# Gemini routes (by hand, desktop app, proven recipe)

Only when the person wants a shot made in Gemini, or a shot is far beyond Sume's models.

## Gemini by hand (free for the person)

The person makes these shots themselves in the Gemini app (Veo video and image generation; needs a Gemini plan that includes them). Claude prepares everything; nothing is sent from here.
1. Write `<project>/ai/<name>/brief.md`:
   - **Paste into Gemini:** one prompt, ready to copy (rules below), saying 9:16 or 16:9, the length, "no text, no music".
   - **Attach:** the reference files, already saved in `<project>/ai/<name>/` (a start frame rendered by the engine or Blender, a real photo for look, the last frame of the previous shot), with what each one is for.
   - **Check:** what a good result looks like and the usual failures to watch for.
   - **Save as:** where to drop the result (`<project>/ai/<name>/in/`) and the file name.
2. Show the person the prompt in chat too, and the brief's path, then wait.
3. When they say it's there: `node "<this skill>/aishot.mjs" fetch "<project>/ai/<name>/in/<file>" "<project>/assets/broll/ai-<name>.mp4" --via "Gemini (by hand)" --model veo --prompt "<prompt>"`, then continue from step 4 of the SKILL.md workflow (check, hand to the engine).
4. A still from Gemini works the same way. Animate it in the engine (push-in, parallax), or use it as the start frame for the next shot.

**Claude can also run the Gemini desktop app itself** (about 1.5 min per image) when the person asks and is at the PC, using computer use. Each prompt still needs their go-ahead. Steps that worked:
- `request_access` for both "Gemini" and `gemini.exe`.
- Restore the window and move it to (0,0) with PowerShell (Win32 `ShowWindow`/`SetWindowPos`).
- Computer-use screenshots came back blank, so capture the screen with PowerShell `CopyFromScreen` instead.
- Type the prompt into "Ask Gemini"; it takes about 30 s.
- Hover the image, click download, then Ctrl+A, the full path, Enter. Gemini saves JPEG.

Gemini app pitfalls:
- **Switching chats while a video renders STOPS it** ("You stopped this task"). Stay on that chat until it's done (~5 min). Run image prompts in another chat only after the video is done.
- "Sorry, something went wrong" on a video: the retry icon → "Try again" worked.
- A new chat can keep the previous prompt as a draft: Ctrl+A, Delete before typing.
- The aspect-ratio selector only shows in a fresh Create-video chat, and resets to Landscape each time: pick Portrait (9:16) every time.
- Video download: the "…" under the player → "Download video" (there's no hover icon). Image download: hover → top-right download icon.
- The Save As dialog opens a few seconds late; type the path only once it's visible (otherwise the text goes nowhere). Retry once if the file isn't there.
- Computer-use screenshots stay blank: capture with PowerShell CopyFromScreen and crop the Gemini window (moved to 0,0 at 1216x1040). If the computer-use coordinate frame differs from the real screen size, scale coordinates read from a full-size capture.
- Video output: 10 s, 720x1280, 24 fps, with an audio track (strip it). No length control: trim afterwards.

Use the "by hand" route above when the person isn't at the PC.

### Proven recipe for a photoreal hero

Three prompts, each building on the last, so the object looks the same in every shot:
1. **P1, still:** photoreal extreme macro of the object **intact** (the BEFORE state), its natural colours spelled out ("natural yellow-orange, slightly translucent, pale whitish tip; not golden, not metallic, not cracked"), dark charcoal background, warm amber rim light, soft key from the left, a few golden dust specks, 9:16, no text.
2. **P2, video:** Create video → Portrait → upload P1 → "high-speed slow-motion macro, locked-off camera; the intact <object> trembles, then <one continuous physical action>...; no text, no music, no camera cut". The kernel burst at ~1.9 s and had settled by ~4.5 s of the 10 s clip; note those seconds for the engine.
3. **P3, still:** attach P1 and say "using the attached image for the exact look", then describe the cut-away or detail. The popcorn cross-section came out accurate.

In the Short, join these shots to real footage with the rules in `video-short/references/page.md` "Joining AI shots and real footage".

If it comes back wrong, write a revised prompt saying what to change. Rerolls cost the person nothing but time.

