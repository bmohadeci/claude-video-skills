// Runs a whiteboard script with the skill's Python env in isolated UTF-8 mode (the engine prints Chinese on Windows).
// usage: node wb.mjs <command> [args...]
//   render   engine/render_stream_whiteboard.py <image> <annotation.json> <out.mp4> [--ink-path skeleton] ...
//   check    engine/annotation_schema.py <annotation.json>
//   regions  tools/check_drawable_regions.py <image> <annotation.json> --report <json>
//   boxes    engine/render_annotation_preview.py <image> <annotation.json> <out.png>
//   srt      engine/parse_srt.py <file.srt> --target-sec 8 --min-sec 4 --max-sec 12
//   merge    engine/merge_scenes.py --inputs a.mp4 b.mp4 --output all.mp4
//   finish   tools/finalize_stroke_video.py --manifest m.json --ffmpeg <path> --output final.mp4
//   sheet    tools/boundary_contact_sheet.py --video v.mp4 --checks c.json --output sheet.jpg
//   canvas   tools/canvas.py <in.png> <out.png> [--size 1080x1920] [--box x,y,w,h]  (picture onto a full video frame)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const map = {
  render: 'engine/render_stream_whiteboard.py', check: 'engine/annotation_schema.py',
  regions: 'tools/check_drawable_regions.py', boxes: 'engine/render_annotation_preview.py',
  srt: 'engine/parse_srt.py', merge: 'engine/merge_scenes.py',
  finish: 'tools/finalize_stroke_video.py', sheet: 'tools/boundary_contact_sheet.py', canvas: 'tools/canvas.py',
};
const [cmd, ...rest] = process.argv.slice(2);
if (!map[cmd]) { console.error(`Commands: ${Object.keys(map).join(', ')}`); process.exit(2); }
const venv = process.env.WHITEBOARD_VENV || path.join(os.homedir(), '.venv', 'whiteboard');
const py = path.join(venv, process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python3');
if (!fs.existsSync(py)) { console.error(`No env yet. Run: node "${path.join(here, 'setup.mjs')}"`); process.exit(1); }
const r = spawnSync(py, ['-I', '-X', 'utf8', path.join(here, map[cmd]), ...rest], { stdio: 'inherit' });
process.exit(r.status ?? 1);
