# Set up by hand (accounts and keys)

The person does every login and pastes every key. Claude never asks for a key or token in chat, never prints one, and never writes one into a file. Where a key file is needed, Claude creates the file with an empty line and opens it for the person (`notepad "<file>"` on Windows, `open -e "<file>"` on macOS).

The secrets file is `~/.config/claude-secrets/.env` (Windows: `%USERPROFILE%\.config\claude-secrets\.env`); `check --json` prints its path as `secretsFile`. Create the folder and file if missing.

## voice

ElevenLabs records the narration. Two ways; the first is preferred:
1. **Connector:** in Claude, Settings → Connectors → add ElevenLabs and sign in. Restart Claude, then run the check again.
2. **API key:** at elevenlabs.io, Profile → API keys → create a key (Text to Speech access is enough). Add `ELEVENLABS_API_KEY=` to the secrets file, open it for the person, they paste the key after `=` and save.

A paid ElevenLabs plan is needed for commercial use of the voices. Each page's voice is picked later, in its profile (`video-profile`).

## hf-token

Optional, for the free image-to-3D route in `blender-video-shots`. At huggingface.co, create a free account → Settings → Access Tokens → New token, type **Read**. Add `HF_TOKEN=` to the secrets file, open it, they paste and save.

## sume

Optional and paid (sume.com). In Claude, Settings → Connectors → add Sume and sign in. Then set the total the person allows for AI clips: `node "<video-ai-shots skill>/aishot.mjs" spend budget <usd>`. Every paid clip is still priced and approved first.

## instagram

Optional. One account per page, about 15 minutes. Follow `instagram-reels/setup.md` with the person once they have a page profile (`video-profile`), since the credentials file is named after the page id.
