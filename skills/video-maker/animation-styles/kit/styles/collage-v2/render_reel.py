#!/usr/bin/env python3
"""Plan and render the Blender picture layer of a collage-v2 reel.

  python3 blender/render_reel.py <slug> plan                      resolve word anchors -> shorts/<slug>/timeline-v2.json
  python3 blender/render_reel.py <slug> stills [--shots s01,s02]  one still per shot (at 60% of it) -> shorts/<slug>/stills-blender/ + sheet
  python3 blender/render_reel.py <slug> render [--shots ...] [--res 720|1080] [--jobs 3]
                                                                  frames -> assets/frames/<prefix>-<shot>/NNNN.jpg + <prefix>-manifest.json

Spec: blender/reels/<slug>.json. A shot starts at "from": "@word" (the word's start in words.json, cut 0.04 s before it),
"@word#n" (the n-th occurrence, 0-based) or a number in seconds; it ends where the next shot starts. The last shot ends at
the voice's end + "tail". Inside a shot, any time written "@word[#n][+offset]" becomes seconds from the shot's start.
"""
import json, os, re, subprocess, sys, concurrent.futures as cf
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BLENDER = os.environ.get('BLENDER', '/opt/homebrew/bin/blender')
nw = lambda s: re.sub(r'[^a-z0-9-]', '', s.lower())


def load(slug):
    spec = json.loads((ROOT / 'blender/reels' / f'{slug}.json').read_text())
    words = json.loads((ROOT / 'shorts' / slug / 'words.json').read_text())
    return spec, words


def word_time(words, ref):
    m = re.fullmatch(r'@(.+?)(?:#(\d+))?([+-]\d[\d.]*)?', ref)
    if not m: raise ValueError('bad anchor ' + ref)
    w, n, off = m.group(1), int(m.group(2) or 0), float(m.group(3) or 0)
    hits = [x for x in words['words'] if nw(x['w']) == nw(w)]
    if len(hits) <= n: raise ValueError(f'no word {w} #{n} in words.json')
    return hits[n]['s'] + off


def resolve(v, words, base):
    if isinstance(v, str) and v.startswith('@'): return round(word_time(words, v) - base, 3)
    if isinstance(v, dict): return {k: resolve(x, words, base) for k, x in v.items()}
    if isinstance(v, list): return [resolve(x, words, base) for x in v]
    return v


def plan(slug):
    spec, words = load(slug)
    shots, starts = spec['shots'], []
    end_all = round(words['duration'] + spec.get('tail', 0.35), 3)
    for i, s in enumerate(shots):
        fr = s.get('from', 0 if i == 0 else None)
        t = 0.0 if i == 0 else end_all if fr == 'end' else (word_time(words, fr) - 0.04 if isinstance(fr, str) else float(fr))
        starts.append(round(t, 3))
    out = []
    for i, s in enumerate(shots):
        st, en = starts[i], (starts[i + 1] if i + 1 < len(shots) else end_all + spec.get('end_card', 2.0))
        r = {k: resolve(v, words, st) for k, v in s.items() if k != 'from'}
        r.update(start=st, end=round(en, 3))
        out.append(r)
    tl = {**{k: v for k, v in spec.items() if k != 'shots'}, 'slug': slug, 'voice_end': end_all, 'duration': out[-1]['end'], 'shots': out}
    for k in ('hook', 'captions', 'fx'):   # page-level anchors resolve to absolute seconds
        if k in spec: tl[k] = resolve(spec[k], words, 0)
    p = ROOT / 'shorts' / slug / 'timeline-v2.json'; p.write_text(json.dumps(tl, indent=1))
    for s in out:
        d = s['end'] - s['start']
        flag = '  <-- under 2.5 s' if d < 2.5 and s is not out[-1] else ('  <-- over 4.5 s' if d > 4.5 and s is not out[-1] else '')
        print(f"{s['id']:<5}{s['start']:7.2f} {s['end']:7.2f}  {d:4.2f}s  {s.get('set', 'paper'):<8}{flag}")
    print('wrote', p)
    return tl


def run_shot(slug, sid, out, extra):
    cmd = [BLENDER, '-b', '--factory-startup', '--python-exit-code', '1', '-P', str(ROOT / 'blender/build_shot.py'), '--',
           str(ROOT / 'shorts' / slug / 'timeline-v2.json'), sid, str(out)] + extra
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT)
    if r.returncode:
        tail = '\n'.join((r.stdout + r.stderr).splitlines()[-25:])
        raise RuntimeError(f'{sid} failed:\n{tail}')
    return sid


def main():
    slug, mode = sys.argv[1], sys.argv[2]
    args = dict(zip(sys.argv[3::2], sys.argv[4::2]))
    tl = plan(slug)
    ids = args['--shots'].split(',') if '--shots' in args else [s['id'] for s in tl['shots']]
    jobs = int(args.get('--jobs', 3))
    if mode == 'plan': return
    if mode == 'stills':
        out = ROOT / 'shorts' / slug / 'stills-blender'; out.mkdir(exist_ok=True)
        todo = []
        for s in tl['shots']:
            if s['id'] in ids:
                t = round((s['end'] - s['start']) * float(args.get('--at', .6)), 2)
                todo.append((s['id'], ['--still', str(t), '--res', args.get('--res', '720'), '--samples', '16']))
        with cf.ThreadPoolExecutor(jobs) as ex:
            for sid in ex.map(lambda a: run_shot(slug, a[0], out, a[1]), todo): print('still', sid)
        files = sorted(out.glob('s*-*.jpg'))
        lst = out / 'list.txt'; lst.write_text(''.join(f"file '{f}'\n" for f in files))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-vf', 'scale=270:480,tile=6x2:padding=6:color=white', str(out / 'sheet-%d.jpg')])
        print('sheets in', out)
        return
    if mode == 'render':
        prefix = tl['prefix']; man_p = ROOT / 'assets/frames' / f'{prefix}-manifest.json'
        man = json.loads(man_p.read_text()) if man_p.exists() else {}
        todo = []
        for s in tl['shots']:
            if s['id'] not in ids: continue
            d = ROOT / 'assets/frames' / f"{prefix}-{s['id']}"
            if d.exists():
                for f in d.glob('*.jpg'): f.unlink()
            todo.append((s['id'], d))
        with cf.ThreadPoolExecutor(jobs) as ex:
            futs = {ex.submit(run_shot, slug, sid, d, ['--res', args.get('--res', '720'), '--samples', args.get('--samples', '24')]): (sid, d) for sid, d in todo}
            for fu in cf.as_completed(futs):
                sid, d = futs[fu]; fu.result()
                man[f'{prefix}-{sid}'] = len(list(d.glob('*.jpg'))); print('rendered', sid, man[f'{prefix}-{sid}'], 'frames', flush=True)
                man_p.write_text(json.dumps(dict(sorted(man.items())), indent=1))
        print('manifest', man_p)


if __name__ == '__main__':
    main()
