// node engine/voice.mjs <slug>            shows the character count, spends nothing
// node engine/voice.mjs <slug> --go       one ElevenLabs take of script.txt -> voice.wav + words.json (word times)
// node engine/voice.mjs <slug> --silent   text-only reel: reading-speed word times and a silent track, no account needed
// script.txt: "# voice: <id>", optional "# say: 5:30 pm=five thirty p m", then one beat per line "id | [tag] text".
import fs from 'node:fs';
import path from 'node:path';
import { reelDir, writeJson, ffmpeg, die } from './lib.mjs';
const PACE = 1.05, MODEL = 'eleven_v4';
const slug = process.argv[2], d = reelDir(slug), has = f => process.argv.includes(f);
const src = fs.readFileSync(path.join(d, 'script.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const head = k => src.filter(s => new RegExp(`^#\\s*${k}\\s*:`).test(s)).map(s => s.slice(s.indexOf(':') + 1).trim());
const say = head('say').map(s => { const i = s.indexOf('='); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; });
const beats = src.filter(s => !s.startsWith('#') && s.includes('|')).map(s => { const i = s.indexOf('|'); return { id: s.slice(0, i).trim(), text: s.slice(i + 1).trim() }; });
if (!beats.length) die('script.txt has no "id | text" lines');
const bare = t => t.replace(/\[[^\]]*\]/g, ' ').trim().split(/\s+/).filter(Boolean);
const wav = path.join(d, 'voice.wav');

if (has('--silent')) {
  const words = []; let t = 0.25;
  for (const b of beats) {
    const ws = bare(b.text), hold = Math.min(3.5, Math.max(1.2, 0.5 + ws.length / 3.2)), step = (hold - 0.5) / ws.length;
    ws.forEach((w, i) => words.push({ w, s: +(t + i * step).toFixed(3), e: +(t + (i + 1) * step).toFixed(3), line: b.id })); t += hold;
  }
  ffmpeg(['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', String(t + 0.3), wav]);
  writeJson(path.join(d, 'words.json'), { voice: 'none', duration: +(t + 0.3).toFixed(3), words });
  console.log(`${words.length} words, ${(t + 0.3).toFixed(1)} s, silent`); process.exit(0);
}

// Text sent to the voice: each caption word maps to one or more spoken words, so captions keep "5:30 pm" while the voice says "five thirty p m".
let sent = ''; const marks = [];
for (const b of beats) {
  let rest = b.text;
  while (rest) {
    const ws = rest.match(/^\s+/); if (ws) { rest = rest.slice(ws[0].length); continue; }
    const tag = rest.match(/^\[[^\]]*\]/); if (tag) { sent += tag[0] + ' '; rest = rest.slice(tag[0].length); continue; }
    const rule = say.find(([a]) => rest.toLowerCase().startsWith(a.toLowerCase()) && !/^[\p{L}\p{N}]/u.test(rest.slice(a.length)));
    let shown, spoken;
    if (rule) { const tail = rest.slice(rule[0].length).match(/^\S*/)[0]; shown = rest.slice(0, rule[0].length) + tail; spoken = rule[1] + tail; }
    else { shown = rest.match(/^\S+/)[0]; spoken = shown; }
    marks.push({ words: shown.split(/\s+/), line: b.id, from: sent.length, to: sent.length + spoken.length });
    sent += spoken + ' '; rest = rest.slice(shown.length);
  }
}
sent = sent.trim();
if (!has('--go')) { console.log(`${sent.length} characters, ${marks.length} words. Nothing spent. Once the script is approved, run again with --go.\n\n${sent}`); process.exit(0); }
if (fs.existsSync(wav) && !has('--again')) die('voice.wav exists; add --again to spend credits on a new take');
const voice = head('voice')[0];
if (!/^\w{15,}$/.test(voice || '')) die('put your ElevenLabs voice id in script.txt: "# voice: <id>"');
const key = process.env.ELEVENLABS_API_KEY || die('ELEVENLABS_API_KEY is not set');
const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
  method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: sent, model_id: MODEL, voice_settings: { stability: 0.4, similarity_boost: 0.8, style: 0, use_speaker_boost: true } }),
});
if (!res.ok) die(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 400)}`);
const js = await res.json(), al = js.alignment, raw = path.join(d, 'take.mp3');
fs.writeFileSync(raw, Buffer.from(js.audio_base64, 'base64')); writeJson(path.join(d, 'take-align.json'), al);
if (al.characters.join('') !== sent) die('take.mp3 is saved, but its word times do not match the script');
const S = al.character_start_times_seconds, E = al.character_end_times_seconds;
const t0 = Math.max(0, S[marks[0].from] - 0.05), t1 = E[marks.at(-1).to - 1] + 0.12, at = t => +(Math.max(0, t - t0) / PACE).toFixed(3);
ffmpeg(['-i', raw, '-af', `atrim=${t0}:${t1},asetpts=PTS-STARTPTS,atempo=${PACE}`, '-ac', '1', '-ar', '48000', wav]);
const words = marks.flatMap(m => { const a = S[m.from], z = E[m.to - 1], n = m.words.length; return m.words.map((w, i) => ({ w, s: at(a + (z - a) * i / n), e: at(a + (z - a) * (i + 1) / n), line: m.line })); });
writeJson(path.join(d, 'words.json'), { voice, duration: +((t1 - t0) / PACE).toFixed(3), pace: PACE, words });
console.log(`${words.length} words, ${((t1 - t0) / PACE).toFixed(1)} s. Listen to voice.wav before drawing.`);
