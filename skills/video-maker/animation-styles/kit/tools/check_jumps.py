#!/usr/bin/env python3
"""Flag sudden jumps inside a shot (a page reload mid-capture, a pose that snaps, a prop that teleports).
   ${PY:-python} tools/check_jumps.py <frameDir> [<frameDir> ...]   or   ${PY:-python} tools/check_jumps.py <video.mp4>
Needs only ffmpeg. A frame whose change from the previous one is over 4x the shot's median (and over 3) is reported;
a price tag popping in can show up too, so look at the two frames before changing anything. In a whole video the planned cuts show up as well."""
import os, subprocess, sys, statistics

W, H = 135, 240

def frames_of(src):
    if os.path.isdir(src):
        cmd = ['ffmpeg', '-v', 'error', '-start_number', '1', '-i', os.path.join(src, '%04d.jpg')]
    else:
        cmd = ['ffmpeg', '-v', 'error', '-i', src]
    raw = subprocess.run(cmd + ['-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    n = W * H
    return [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)]

def main(src):
    fr = frames_of(src)
    diffs = [sum(abs(a - b) for a, b in zip(fr[i - 1], fr[i])) / (W * H) for i in range(1, len(fr))]
    if not diffs:
        print(f'{src}: fewer than 2 frames'); return 1
    med = statistics.median(diffs)
    bad = [(i + 2, d) for i, d in enumerate(diffs) if d > max(4 * med, 3)]
    if bad:
        for k, d in bad: print(f'{src}: JUMP into frame {k} (t={(k - 1) / 30:.2f}s), change {d:.1f} vs median {med:.2f}')
        return 1
    print(f'{src}: {len(fr)} frames, smooth (largest change {max(diffs):.2f}, median {med:.2f})')
    return 0

if __name__ == '__main__':
    sys.exit(max(main(s) for s in sys.argv[1:]) if len(sys.argv) > 1 else print(__doc__) or 2)
