# Setup on Windows

## Install the skill

- **Claude Code:** the skill is installed with this plugin; nothing to copy.
- **Claude desktop or web app:** upload the zip on the Skills page in settings. Good for scripts, hooks and shot plans; rendering needs Claude Code.

## Tools

Ask before installing. In PowerShell:

```powershell
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg
winget install Google.Chrome
```

Chrome is optional, since Edge works too. Open a new terminal afterwards, then run `node "<skill>/engine/check.mjs"`.

## ElevenLabs voice

Only for voiceover reels. The person sets the key themselves and never pastes it in chat or in a file. Windows: Start, "Edit environment variables for your account", New, name `ELEVENLABS_API_KEY`. Reopen Claude Code. Then they pick a calm, dry voice in their own ElevenLabs account and its id goes in `script.txt`.

## Fixes

- **ffmpeg not found after installing:** open a new terminal.
- **Browser not found:** set the environment variable `CHROME` to the full path of `chrome.exe`.
- **"npm.ps1 cannot be loaded":** run npm as `npm.cmd`.
- **npm install fails or is very slow:** move the project out of OneDrive, to a short path such as `C:\Projects\Layover`.
- **Page never became ready:** the scene file has an error; the message below it says where.
