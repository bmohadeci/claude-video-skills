// Makes a video-maker brand.json from one of the person's page profiles (~/.claude/video-profiles/<id>/brand.json).
// usage: node brand_from_profile.mjs <profile id> <out brand.json>
// Keeps the profile's name, handle, CTA, colours, fonts, logo and ElevenLabs voices; fills the rest with video-maker defaults.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [id, out] = process.argv.slice(2);
if (!id || !out) { console.error('usage: node brand_from_profile.mjs <profile id> <out brand.json>'); process.exit(1); }
const SK = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PROFILES = process.env.VIDEO_PROFILES || path.join(os.homedir(), '.claude', 'video-profiles');
const p = JSON.parse(fs.readFileSync(path.join(PROFILES, id, 'brand.json'), 'utf8'));
const b = JSON.parse(fs.readFileSync(path.join(SK, 'brand', 'brand.json'), 'utf8'));
b.name = p.name || b.name; b.spoken_name = p.spoken_name || ''; b.handle = p.handle || '';
const cta = p.cta || {};
b.cta = typeof cta === 'string' ? cta : (cta.card || ''); b.spoken_cta = typeof cta === 'string' ? '' : (cta.spoken || '');
b.logo = { light: p.logo?.light || '', dark: p.logo?.dark || '' };
b.corner = p.presence === 'none' ? 'none' : (b.logo.light || b.logo.dark) ? 'logo' : 'handle';
b.colors = { ...b.colors, ...(p.colors || {}) };
const f = p.fonts || {};
for (const k of ['headline', 'label', 'serif']) if (f[k]) b.fonts[k] = f[k].map(([file, w]) => [file, String(w)]);
if (f.rtl || f.arabic) b.fonts.arabic = (f.arabic || f.rtl).map(([file, w]) => [file, String(w)]);
const voices = p.voices || {};
b.voice.voice_id = Object.fromEntries(Object.entries(voices).filter(([k]) => /^[a-z]{2}$/.test(k)).map(([k, v]) => [k, v.voice_id || '']));
if (Object.values(b.voice.voice_id).some(Boolean)) b.voice.mode = 'elevenlabs';
if (p.tts?.model) b.voice.model = p.tts.model;
if (p.tts?.shorts_pace) b.voice.pace = p.tts.shorts_pace;
const pr = p.pronunciation?.en || [];
b.voice.say = Object.fromEntries(pr);
b.profile = id;
b.ai_shots = p.ai_shots || { allowed: false };
fs.writeFileSync(out, JSON.stringify(b, null, 1));
console.log(`brand.json from profile ${id}: ${b.name} ${b.handle}, corner ${b.corner}, voice ${b.voice.mode}`);
