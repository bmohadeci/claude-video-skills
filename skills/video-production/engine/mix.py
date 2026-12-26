# Licensed music + sound design + narration mix, driven by timeline.json (written by render.mjs).
# Writes out/music.wav, out/sfx.wav, out/vo.wav, out/mix.wav (-14 LUFS, -1.5 dBTP)
import json, os, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, resample_poly, butter, sosfilt

ROOT = os.path.dirname(os.path.abspath(__file__))
P = lambda *a: os.path.join(ROOT, "..", *a)
SR = 48000
TLD = json.load(open(os.path.join(ROOT, "timeline.json")))
LN = TLD["lines"]; SHOTS = {s["id"]: s for s in TLD["shots"]}
DUR = TLD["duration"]; N = int(DUR * SR) + SR
rng = np.random.default_rng(7)
def buf(): return np.zeros((N, 2), np.float32)
MUS, SFX, VERB, AMB = buf(), buf(), buf(), buf()

def place(dst, x, t, g=1.0, pan=0.0):
    if x.ndim == 1: x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    n = min(len(x), N - i)
    if n > 0: dst[i:i + n] += (x[:n] * g).astype(np.float32)
def tt(d): return np.arange(max(1, int(d * SR))) / SR
def env(d, a=0.01, r=0.1): t = tt(d); return np.clip(np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4)), 0, 1)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind='low', order=2):
    f = np.atleast_1d(f) / (SR / 2); return sosfilt(butter(order, f if len(f) > 1 else f[0], kind, output='sos'), x, axis=0)
lp = lambda x, f: filt(x, f, 'low'); hp = lambda x, f: filt(x, f, 'high'); bp = lambda x, a, b: filt(x, [a, b], 'band')
noise = lambda d: rng.standard_normal(len(tt(d)))

# ---------------- instruments ----------------
def brass(m, d, g=0.2, att=0.12, bright=1.0, vib=1.0):
    t = tt(d); f = mtof(m); e = env(d, att, min(0.5, d * 0.4)); br = np.clip(t / (att * 1.6), 0, 1) ** 0.7 * bright; out = np.zeros_like(t)
    vb = 1 + 0.004 * vib * np.sin(2 * np.pi * 5.1 * t) * np.clip(t - 0.25, 0, 1)
    for det in (-0.0025, 0, 0.0031):
        ph = 2 * np.pi * f * (1 + det) * np.cumsum(vb) / SR
        for n in range(1, 13):
            if f * n > 9000: break
            out += (1 / n ** 1.15) * np.exp(-(n - 1) * (1.7 - 1.25 * br)) * np.sin(n * ph)
    return (out * e * g / 3).astype(np.float32)
def pluck(m, d=0.6, g=0.15, dec=6.0):
    t = tt(d); f = mtof(m); e = np.minimum(1, t * 900) * np.exp(-t * dec)
    return ((np.sin(2 * np.pi * f * t) + 0.45 * np.sin(4 * np.pi * f * t) * np.exp(-t * 14) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 22)) * e * g).astype(np.float32)
def marimba(m, d=0.7, g=0.14):
    t = tt(d); f = mtof(m); e = np.minimum(1, t * 1500)
    return ((np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.12 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 60)) * e * g).astype(np.float32)
def piano(m, d=1.6, g=0.12):
    t = tt(d); f = mtof(m); e = np.minimum(1, t * 800) * np.exp(-t * 2.2)
    v = sum((1 / n ** 1.4) * np.sin(2 * np.pi * f * n * (1 + 0.0004 * n * n) * t) * np.exp(-t * (1 + n * 0.6)) for n in range(1, 7))
    return (v * e * g).astype(np.float32)
def glock(m, d=1.4, g=0.1):
    t = tt(d); f = mtof(m)
    return ((np.sin(2 * np.pi * f * t) * np.exp(-t * 2.5) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 11)) * np.minimum(1, t * 2000) * g).astype(np.float32)
def tuba(m, d=0.32, g=0.25): return lp(brass(m, d, g, att=0.03, bright=0.45, vib=0), 900)
def pad(ms, d, g=0.06, att=0.8, rel=1.0, dark=1800, saw=False):
    t = tt(d); e = np.minimum(1, t / att) * np.clip((d - t) / rel, 0, 1); v = np.zeros_like(t)
    for k, m in enumerate(ms):
        f = mtof(m)
        for det in (-0.004, 0.004):
            ph = 2 * np.pi * f * (1 + det) * t
            v += (np.sin(ph) + 0.5 * np.sin(2 * ph + k) + 0.33 * np.sin(3 * ph) + 0.25 * np.sin(4 * ph)) if saw else (np.sin(ph) + 0.4 * np.sin(2 * ph + k) + 0.18 * np.sin(3 * ph + 2 * k))
    return (lp(v, dark) * e * g / len(ms)).astype(np.float32)
def drone(ms, d, g=0.1, att=1.5, rel=1.5):
    t = tt(d); e = np.minimum(1, t / att) * np.clip((d - t) / rel, 0, 1); v = np.zeros_like(t)
    for k, m in enumerate(ms): f = mtof(m); v += np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.11 * t + k)) + 0.25 * np.sin(4 * np.pi * f * t + k)
    return ((v / len(ms) + lp(rng.standard_normal(len(t)), 300) * 0.5) * e * g).astype(np.float32)
def thump(g=0.5, f0=58, d=0.6, click=0.25):
    t = tt(d); f = f0 + 70 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return ((np.sin(ph) * np.exp(-t * 7) + click * lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 60)) * g).astype(np.float32)
def kick(g=0.4): return thump(g, 48, 0.4, 0.15)
def snare(g=0.2):
    t = tt(0.25); return ((bp(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t * 22) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)) * g).astype(np.float32)
def clap(g=0.2):
    t = tt(0.25); e = np.exp(-t * 25) + 0.6 * (t < 0.03) * np.exp(-((t * 1000) % 10) * 0.4)
    return (bp(rng.standard_normal(len(t)), 900, 5000) * e * g * 1.6).astype(np.float32)
def hat(g=0.05, d=0.05): t = tt(d * 3); return (hp(rng.standard_normal(len(t)), 7000) * np.exp(-t / d * 3) * g).astype(np.float32)
def shaker(g=0.04): return hat(g, 0.03)
def tick(g=0.12, f=2400): t = tt(0.03); return ((np.sin(2 * np.pi * f * t) * np.exp(-t * 260) + 0.5 * hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 500)) * g).astype(np.float32)
def sweep(d, f0, f1, g, q=0.5):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); sl = 1024
    for i in range(0, n, sl):
        c = i / n; f = f0 * (f1 / f0) ** c; out[i:i + sl] = bp(x[i:i + sl], max(60, f * (1 - q)), min(20000, f * (1 + q)))
    e = np.sin(np.pi * np.arange(n) / n) ** 1.5; return (out * e * g).astype(np.float32)
def whoosh(d=0.5, g=0.25, up=True):
    x = sweep(d, 300 if up else 4000, 4000 if up else 300, g); t = np.arange(len(x)) / len(x)
    return np.stack([x * (1 - 0.5 * t), x * (0.5 + 0.5 * t)], 1).astype(np.float32)
def riser(d=1.5, g=0.2): x = sweep(d, 300, 6000, g, 0.4); t = np.arange(len(x)) / len(x); return (x * t ** 1.5 * 2 + np.sin(2 * np.pi * np.cumsum(220 + 660 * t ** 2) / SR) * 0.12 * t ** 2 * g).astype(np.float32)
def cymbal(d=2.5, g=0.12, swell=False): t = tt(d); x = hp(rng.standard_normal(len(t)), 5000); e = (t / d) ** 2 if swell else np.exp(-t * 1.6); return (x * e * g).astype(np.float32)
def bell(f=1318, d=2.0, g=0.18):
    t = tt(d); return ((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 8)) * np.exp(-t * 2.2) * g).astype(np.float32)
def reverb_ir(d=2.4, decay=3.2):
    n = int(d * SR); t = np.arange(n) / SR; ir = rng.standard_normal((n, 2)) * np.exp(-t * decay)[:, None]; ir = lp(ir, 5200)
    ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]; return (ir / np.sqrt((ir ** 2).sum(0))).astype(np.float32)

# ---------------- samples ----------------
def load(name):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", P("assets", "sfx", name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
WOOD, GAVEL = load("fs676730_woodimpacts"), load("fs798872_gavel")
TENT, TENT2 = load("fs239538_beertent2000"), load("fs239524_beertent")
CHEER, POUR, SHUT = load("fs397434_cheer"), load("fs428334_pour"), load("fs271010_shutter")
def cut(x, t0, d, fade=0.01):
    y = x[int(t0 * SR): int((t0 + d) * SR)].copy(); f = int(fade * SR); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f * 4:] *= np.linspace(1, 0, f * 4)[:, None]; return y
def onset(x, t0, win=0.15): seg = np.abs(x[int(t0 * SR): int((t0 + win) * SR)]).sum(1); return t0 + max(0, np.argmax(seg > seg.max() * 0.3) - 40) / SR
norm = lambda x, pk=0.9: x * (pk / (np.abs(x).max() + 1e-9))
HEAVY = [norm(cut(WOOD, onset(WOOD, t - 0.05), 0.7)) for t in (5.02, 6.53, 16.03)]
GAV = [norm(cut(GAVEL, onset(GAVEL, t - 0.05), 0.45)) for t in (0.41, 0.79, 4.07, 5.23, 8.01, 10.39, 12.59, 13.13, 15.40, 18.04, 23.54)]

# ---------------- ElevenLabs sound effects (assets/sfx/el, used only when the files exist) ----------------
# kind -> (file, seconds to keep, peak level): peaks match the synthesized sounds they replace, so the approved balance holds
EL_FX = {'pop': ('pop', 0.2, 0.24), 'click': ('click', 0.08, 0.3), 'whoosh': ('whoosh', 0.75, 0.22), 'swish': ('swish', 0.5, 0.15),
         'check': ('check', 0.7, 0.16), 'ding': ('ding', 1.0, 0.16), 'title': ('title', 2.0, 0.45), 'stamp': ('stamp', 0.5, 0.42), 'zap': ('zap', 0.4, 0.1)}
def load_el(name, keep):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", P("assets", "sfx", "el", name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy(); a = np.abs(x).max(1); x = x[max(0, np.argmax(a > a.max() * 0.05) - 48):]
    x = x[:int(keep * SR)]; f = int(0.02 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None]; return x / (np.abs(x).max() + 1e-9)
EL = {k: (load_el(f, keep), pk) for k, (f, keep, pk) in EL_FX.items() if os.path.exists(P("assets", "sfx", "el", f + ".mp3"))}

# ---------------- sound effects by kind ----------------
def fx(kind, t, g, pan):
    if kind in EL:
        x, pk = EL[kind]; y = x * pk * g
        if pan: y = y * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32)
        place(SFX, y, t)
        if kind in ('ding', 'title'): place(VERB, y * 0.5, t)
        return
    if kind == 'boom': place(SFX, thump(0.9 * g, 36, 1.4, 0.3), t); place(SFX, cymbal(1.2, 0.05 * g), t); place(VERB, thump(0.4 * g, 36, 1.2, 0.2), t)
    elif kind == 'pop': f = 520 + rng.random() * 200; x = tt(0.09); place(SFX, (np.sin(2 * np.pi * (f + 900 * np.exp(-x * 40)) * x) * np.exp(-x * 40) * 0.22 * g).astype(np.float32), t, 1, pan)
    elif kind == 'click': place(SFX, tick(0.3 * g, 1800), t, 1, pan); place(SFX, thump(0.18 * g, 140, 0.08, 0.1), t)
    elif kind == 'morph': x = tt(0.4); place(SFX, (np.sin(2 * np.pi * np.cumsum(260 * np.exp(-x * 3)) / SR) * np.sin(np.pi * x / 0.4) * 0.12 * g).astype(np.float32), t); place(SFX, whoosh(0.4, 0.07 * g, False), t)
    elif kind in ('roll', 'rollBack', 'rollUp'):
        for k in range(14): place(SFX, tick(0.06 * g, 2600 + (k * 40 if kind != 'rollBack' else -k * 40)), t + k * 0.04 * (1 + k * 0.05), 1, pan)
    elif kind == 'tick': place(SFX, tick(0.08 * g, 3000), t, 1, pan)
    elif kind == 'whoosh': place(SFX, whoosh(0.55, 0.2 * g), t)
    elif kind == 'swish': place(SFX, whoosh(0.3, 0.14 * g), t)
    elif kind == 'ping': place(SFX, glock(88, 1.2, 0.07 * g), t, 1, pan); place(VERB, glock(88, 1.2, 0.06 * g), t)
    elif kind in ('strike', 'strikeClean'):
        place(SFX, HEAVY[0], t, 0.85 * g); place(SFX, GAV[3], t + 0.002, 0.45 * g); place(SFX, thump(0.6 * g, 52, 0.5, 0.05), t); place(VERB, HEAVY[0], t, 0.4 * g)
    elif kind == 'knock': k = int(rng.integers(0, len(GAV))); place(SFX, GAV[k], t, 0.7 * g, pan); place(SFX, thump(0.22 * g, 70, 0.25, 0), t)
    elif kind == 'title': place(SFX, thump(0.55 * g, 40, 1.3, 0.3), t); place(SFX, cymbal(3.0, 0.06 * g), t)
    elif kind == 'wipe': place(SFX, whoosh(0.8, 0.2 * g), t); [place(SFX, glock(m, 1.2, 0.04 * g), t + 0.08 + j * 0.06, 1, (j - 2) * 0.3) for j, m in enumerate([86, 90, 93, 98])]
    elif kind == 'chime': [place(MUS, glock(m, 1.6, 0.05 * g), t + j * 0.07) for j, m in enumerate([74, 78, 81, 86])]
    elif kind == 'paper': x = noise(0.35); place(SFX, (bp(x, 1500, 8000) * np.exp(-tt(0.35) * 9) * 0.12 * g).astype(np.float32), t, 1, pan)
    elif kind == 'stamp': place(SFX, thump(0.55 * g, 70, 0.4, 0.5), t); place(SFX, GAV[6], t, 0.3 * g)
    elif kind == 'hooves':
        for k in range(18): base = t + (k // 3) * 0.42 + (k % 3) * 0.09; place(SFX, (bp(noise(0.05), 600, 2500) * np.exp(-tt(0.05) * 70) * 0.18 * g).astype(np.float32), base); place(SFX, thump(0.08 * g, 110, 0.12, 0), base)
    elif kind == 'rain': d = 6.0; x = bp(rng.standard_normal((int(d * SR), 2)), 800, 9000); e = np.clip(tt(d) / 1.0, 0, 1) * np.clip((d - tt(d)) / 1.5, 0, 1); place(SFX, (x * e[:, None] * 0.05 * g).astype(np.float32), t)
    elif kind == 'shimmer': [place(SFX, glock(m + (12 if j % 2 else 0), 1.4, 0.035 * g), t + j * 0.05, 1, (rng.random() - 0.5)) for j, m in enumerate([86, 88, 90, 93, 95, 98, 100, 102])]
    elif kind == 'clock': [place(SFX, tick(0.16 * g, 2100 if k % 2 else 2500), t + k * 0.5) for k in range(4)]
    elif kind == 'check': place(SFX, tick(0.12 * g, 2200), t); place(SFX, glock(91, 0.8, 0.05 * g), t + 0.05)
    elif kind == 'cheer': c = CHEER[int(0.5 * SR): int(5.0 * SR)]; place(SFX, c * np.linspace(1, 0, len(c))[:, None] ** 1.5, t, 0.45 * g)
    elif kind == 'zap': x = tt(0.35); place(SFX, (np.sign(np.sin(2 * np.pi * 120 * x)) * bp(noise(0.35), 200, 3000) * np.exp(-x * 8) * 0.08 * g).astype(np.float32), t)
    elif kind == 'rewind': x = tt(1.2); place(SFX, (np.sin(2 * np.pi * np.cumsum(300 + 2500 * x ** 2 + 200 * np.sin(x * 60)) / SR) * np.sin(np.pi * x / 1.2) * 0.07 * g).astype(np.float32), t); place(SFX, whoosh(1.2, 0.12 * g, False), t)
    elif kind == 'pour': c = POUR[int(0.3 * SR): int(3.0 * SR)]; place(SFX, c, t, 0.45 * g)
    elif kind == 'fill': place(SFX, sweep(2.2, 300, 2400, 0.08 * g, 0.3), t)
    elif kind == 'sizzle': d = 2.5; x = hp(noise(d), 3000) * (rng.random(len(tt(d))) > 0.97) * 3 + hp(noise(d), 5000) * 0.3; place(SFX, (x * env(d, 0.3, 0.8) * 0.05 * g).astype(np.float32), t)
    elif kind == 'clink': x = tt(0.5); place(SFX, ((np.sin(2 * np.pi * 2650 * x) + 0.6 * np.sin(2 * np.pi * 3970 * x) + 0.3 * np.sin(2 * np.pi * 5310 * x)) * np.exp(-x * 9) * 0.06 * g).astype(np.float32), t, 1, pan)
    elif kind == 'register': place(SFX, bell(2093, 1.4, 0.1 * g), t); place(SFX, thump(0.2 * g, 90, 0.2, 0.3), t + 0.05)
    elif kind == 'ding': place(SFX, bell(1318, 2.0, 0.12 * g), t); place(VERB, bell(1318, 2.0, 0.08 * g), t)
    elif kind == 'key': place(SFX, tick(0.1 * g, 1600 + rng.random() * 600), t, 1, pan)
    elif kind == 'scatter': [place(SFX, tick(0.04 * g, 2500 + rng.random() * 1500), t + rng.random() * 1.2, 1, rng.random() - 0.5) for _ in range(40)]
    elif kind == 'train':
        d = 3.2; x = lp(rng.standard_normal((int(d * SR), 2)), 600) * 0.5 + sweep(d, 400, 2500, 0.6)[:, None]; e = np.sin(np.pi * tt(d) / d) ** 2
        for k in range(10): place(SFX, thump(0.12 * g, 80, 0.15, 0.2), t + 0.6 + k * 0.18)
        place(SFX, (x * e[:, None] * 0.12 * g).astype(np.float32), t)
    else: print("unknown fx", kind)
for e in TLD["fx"]: fx(e["kind"], e["t"], e["g"], e["pan"])

# ---------------- score: licensed tracks (Kevin MacLeod, incompetech.com, CC BY 4.0) ----------------
def load_track(name):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", P("assets", "music", name + ".mp3"), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    lead = np.argmax(np.abs(x).max(1) > 0.01); return x[lead:]
TRACKS = {}
def track(name):
    if name not in TRACKS: TRACKS[name] = load_track(name)
    return TRACKS[name]
def spliced(x, at, jump, xf=0.04):
    # jump forward inside the same track (bar-aligned), nudged +-15 ms to the best waveform match, equal-power crossfade
    a, j, w, n = int(at * SR), int(jump * SR), int(0.1 * SR), int(xf * SR)
    ref = x[a:a + w].mean(1); best, bj = -1e9, j
    for d in range(-int(0.015 * SR), int(0.015 * SR) + 1, 4):
        c = float(np.dot(ref, x[a + j + d:a + j + d + w].mean(1)))
        if c > best: best, bj = c, j + d
    fo = np.cos(np.linspace(0, np.pi / 2, n))[:, None]; fi = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
    mid = x[a:a + n] * fo + x[a + bj:a + bj + n] * fi
    print(f"splice at {at:.2f}s, jump {bj / SR:.3f}s")
    return np.concatenate([x[:a], mid, x[a + bj + n:]]).astype(np.float32)
TARGET = {'hook': -27.0, 'history': -28.0, 'build': -28.0, 'numbers': -28.0, 'data': -29.0, 'tips': -28.0, 'world': -28.5, 'finale': -27.5}
XF = 0.7
def gain_ramp(n, pts):
    # pts: list of (sample, gain) breakpoints, linear between
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; return np.interp(np.arange(n), xs, ys).astype(np.float32)
for m in TLD["music"]:
    t0, t1, style = m["t0"], m["t1"], m["style"]; d = t1 - t0 + XF
    src = track(m["track"]); n = int(d * SR)
    if 'splice' in m: src = spliced(src, *m["splice"])
    off = m.get("offset", 0)
    if style == 'finale': off = max(0, len(src) / SR - d - 0.2)
    y = src[int(off * SR): int(off * SR) + n].copy()
    if len(y) < n: y = np.concatenate([y, np.zeros((n - len(y), 2), np.float32)])
    rms = 20 * np.log10(np.sqrt((y[np.abs(y).max(1) > 1e-4] ** 2).mean()) + 1e-12); y *= 10 ** ((TARGET[style] - rms) / 20)
    fi = 0.05 if style == 'hook' else XF
    pts = [(0, 0), (int(fi * SR), 1), (n - int(XF * SR), 1), (n - 1, 0)]
    g = gain_ramp(n, pts)
    if 'stop' in m:  # hard cut for the 17 swings, back in on the record
        a0, a1 = int((m["stop"] - t0) * SR), int((m["resume"] - t0) * SR)
        g[a0 - int(0.08 * SR): a0] *= np.linspace(1, 0, int(0.08 * SR)); g[a0:a1] = 0
        k = int(0.35 * SR); g[a1:a1 + k] *= np.linspace(0, 1, k)
    if 'dipStart' in m:  # let the real Ein Prosit clip carry its own music
        a0, a1 = int((m["dipStart"] - t0) * SR), int((m["dipEnd"] - t0) * SR); k = int(0.4 * SR)
        dip = np.ones(n, np.float32); dip[a0:a1] = 0.0; dip[a0:a0 + k] = np.linspace(1, 0, k); dip[a1 - k:a1] = np.linspace(0, 1, k); g *= dip
    place(MUS, y * g[:, None], t0)
    print(f"music {style:8s} {m['track']:26s} {t0:7.2f}-{t1:7.2f} offset {off:6.1f}s")

# ---------------- real clip audio (Ein Prosit, Bielsko-Biała 2024) ----------------
CLIP = buf()
for c in TLD.get("clips", []):
    a, sr = sf.read(P("assets", "sfx", c["file"]), dtype="float32")
    if a.ndim == 1: a = np.stack([a, a], 1)
    a = resample_poly(a, SR, sr, axis=0).astype(np.float32) if sr != SR else a
    y = a[int(c["from"] * SR): int((c["from"] + c["dur"]) * SR)].copy(); n = len(y)
    e = np.clip(np.arange(n) / (0.15 * SR), 0, 1) * np.clip((n - np.arange(n)) / (0.5 * SR), 0, 1)
    rms = 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-12); y *= 10 ** ((-16.0 - rms) / 20) * c.get("g", 1)
    place(CLIP, y * e[:, None], c["t"])

# ---------------- ambience beds ----------------
def bed(src, off, t0, t1, g):
    n = int((t1 - t0) * SR); y = src[int(off * SR): int(off * SR) + n].copy()
    if len(y) < n: y = np.concatenate([y, src[:n - len(y)]])
    e = np.clip(np.arange(n) / (0.6 * SR), 0, 1) * np.clip((n - np.arange(n)) / (0.8 * SR), 0, 1)
    place(AMB, y * e[:, None], t0, g)
sh = SHOTS
bed(TENT2, 5, sh['hook_crowd']['start'], sh['hook_swings']['end'], 0.3)
bed(TENT, 12, sh['c3_people']['start'], sh['c3_people']['end'], 0.3)
bed(TENT2, 20, sh['c2_measure']['start'], sh['c2_measure']['end'], 0.18)
bed(TENT, 40, sh['c5_walk']['start'], sh['c5_table']['end'], 0.18)
bed(TENT, 30, sh['c6_toast']['start'], sh['c6_toast']['end'], 0.22)

# ---------------- narration ----------------
VO = buf()
for l in json.load(open(P("out", "vo", "current", "lines.json"))):
    a, sr = sf.read(P(l["file"]), dtype="float32")
    a = resample_poly(a, SR, sr).astype(np.float32); place(VO, np.stack([a, a], 1), l["start"], 1.0)
VO = hp(VO, 70).astype(np.float32)

# ---------------- mix ----------------
IR = reverb_ir()
rv = np.stack([fftconvolve(VERB[:, c], IR[:, c])[:N] for c in range(2)], 1).astype(np.float32)
mrv = np.stack([fftconvolve(MUS[:, c], IR[:, c] * 0.25)[:N] for c in range(2)], 1).astype(np.float32)
MUS = MUS + rv * 0.5 + mrv * 0.35
envv = np.abs(VO).max(1); win = int(0.03 * SR); envv = np.convolve(envv, np.ones(win) / win, 'same')
def smooth(g, att=0.02, rel=0.35):
    out = np.empty_like(g); a = np.exp(-64 / (att * SR)); r = np.exp(-64 / (rel * SR)); y = 1.0
    for i in range(0, len(g), 64):
        x = g[i]; c = a if x < y else r; y = c * y + (1 - c) * x; out[i:i + 64] = y
    return out
dm = smooth(1 - 0.7 * np.clip(envv / 0.05, 0, 1)); ds = smooth(1 - 0.45 * np.clip(envv / 0.05, 0, 1))
music = MUS * dm[:, None] * 1.7; sfx = SFX * ds[:, None] * 1.25; amb = AMB * ds[:, None] * 1.2
mix = music + sfx + amb + CLIP + VO * 1.6
fe = int((DUR - 1.2) * SR); mix[fe:] *= np.linspace(1, 0, N - fe)[:, None] ** 2
L = int(DUR * SR); mix = mix[:L]
for name, x in (("music", music), ("sfx", sfx + amb + CLIP), ("vo", VO)): sf.write(P("out", name + ".wav"), x[:L], SR, subtype="FLOAT")
sf.write(P("out", "mix_raw.wav"), mix, SR, subtype="FLOAT")
print("peak raw", float(np.abs(mix).max()))
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", P("out", "mix_raw.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
js = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P("out", "mix_raw.wav"), "-af", af + ",aresample=48000", "-c:a", "pcm_s16le", P("out", "mix.wav")], check=True)
print("input LUFS", js["input_i"], "-> -14; wrote out/mix.wav")
act = np.abs(VO).max(1) > 0.02
dbf = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print("speech vs bed (dB):", round(dbf(VO[:L][act[:L]] * 1.6) - dbf((music + sfx + amb)[:L][act[:L]]), 1))
