# Voice

**Route:** the ElevenLabs MCP connector (ToolSearch "elevenlabs speech"). Fallback only if the MCP fails: an API key (`ELEVENLABS_API_KEY`, or `ElevenLabs_API_KEY=` in `%USERPROFILE%\.config\claude-secrets\.env`) with `tts_short.py <slug> <budget> --api`. Neither works: tell the person; never switch to another voice, model or TTS engine.

1. `node build/py.mjs build/tts_short.py <slug> --approve`, then `node build/py.mjs build/tts_short.py <slug> <budget> --mcp-plan`. It writes `shorts/<slug>/mcp/plan.json` (text with aliases applied, `voice_id`, `model_id`, `voice_settings`, `output_format`).
2. ONE call for the whole text with those settings, one generation (`generations_count: 1` if the tool has it). Save to `mcp/take1.mp3`. Transcribe it and save the full JSON reply as `mcp/take1-stt.json` (captions use its word times).
3. `node build/py.mjs build/tts_short.py <slug> <budget>`: tightens pauses, applies pace, writes `voice.wav` and `words.json`.

## Duo pages

One MCP call per voice with ALL that voice's lines in script order, each transcribed (`mcp/a.mp3` + `a-stt.json`, `mcp/b.mp3` + `b-stt.json`). Then `node build/py.mjs build/interleave_duo.py <slug> 0.3 h=a.mp3,a-stt.json,<gain dB> j=b.mp3,b-stt.json,<gain dB>` writes `mcp/take1.mp3` + `take1-stt.json` (match loudness: one voice may need about +1.5 dB). Then step 3, and set `"voice"` in `take1-voice.json` to the duo label. (The v3 one-take dialogue route sounded flat; don't use it.)

## Fixing one beat

Edit the beat in `script.txt` if needed, run `tts_short.py <slug> <budget> --fix <beat>[,<beat>]`, make the clips `mcp/fix-plan.json` lists (one call each), run `tts_short.py` again.
