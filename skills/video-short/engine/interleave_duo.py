# Interleave a duo narration: one take per voice (all of that voice's lines, in order), cut into its lines by the transcription's
# word timings, then laid out in script order. Writes shorts/<slug>/mcp/take1.mp3 + take1-stt.json for tts_short.py.
# Each line is cut at the quietest 10 ms point between words and gets 10 ms sine fades, so no click or neighbour's tail is left.
# The transcription JSON must hold only words: drop scribe 'spacing' tokens (keep type == 'word').
# usage: node build/py.mjs build/interleave_duo.py <slug> <turn gap s> h=a.mp3,a-stt.json,<gain dB> j=b.mp3,b-stt.json,<gain dB>
#   script.txt line ids start with the speaker key (h1, h2, j1 ...). Tags in [brackets] are not words.
import io, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); slug, gap = sys.argv[1], float(sys.argv[2]); SR = 48000
d = os.path.join(HERE, '..', 'shorts', slug); m = os.path.join(d, 'mcp')
spk = {}
for a in sys.argv[3:]:
    k, v = a.split('=', 1); f, stt, g = v.split(',')
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(m, f), '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'], capture_output=True, check=True).stdout
    audio = sf.read(io.BytesIO(pcm))[0] * 10 ** (float(g) / 20)
    words = [w for w in json.load(open(os.path.join(m, stt), encoding='utf-8'))['words'] if w.get('type', 'word') == 'word' and not w['text'].startswith('[')]
    spk[k] = {'a': audio, 'w': words, 'i': 0}
def quiet(a, lo, hi):
    w = int(0.01 * SR); lo_i, hi_i = max(0, int(lo * SR)), min(len(a) - w, int(hi * SR))
    if hi_i <= lo_i: return (lo + hi) / 2
    e = np.convolve(a[lo_i:hi_i + w] ** 2, np.ones(w) / w, 'valid')
    return (lo_i + int(np.argmin(e)) + w // 2) / SR
lines = []
for l in open(os.path.join(d, 'script.txt'), encoding='utf-8'):
    if '|' in l and not l.strip().startswith('#'):
        lid, t = [x.strip() for x in l.split('|', 1)]; lines.append((lid, re.sub(r'\[[^\]]+\]', '', t).split()))
segs = []
for lid, toks in lines:
    s = spk[lid[0]]; ws = s['w']; i0 = s['i']; last = (i0 + len(toks) >= len(ws)) or all(l2[0][0] != lid[0] for l2 in lines[lines.index((lid, toks)) + 1:])
    i1 = len(ws) if last else i0 + len(toks); s['i'] = i1
    mine = ws[i0:i1]
    # cut at the QUIETEST 10 ms point between the two words (not a fixed offset), so no tail/onset of a neighbour line is left
    prev_end = ws[i0 - 1]['end'] if i0 else 0.0
    t0 = quiet(s['a'], prev_end - 0.03, mine[0]['start'] + 0.02) if i0 else max(0.0, mine[0]['start'] - 0.06)
    t1 = quiet(s['a'], mine[-1]['end'] - 0.02, ws[i1]['start'] + 0.03) if i1 < len(ws) else len(s['a']) / SR
    db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9))
    print(f"{lid}: cut {t0:.2f}-{t1:.2f}s  start {db(s['a'][int(t0*SR):int(t0*SR)+480])} / {db(s['a'][int(t0*SR):int(t0*SR)+1440])} dB, end {db(s['a'][int(t1*SR)-480:int(t1*SR)])} / {db(s['a'][int(t1*SR)-1440:int(t1*SR)])} dB (10/30 ms)")
    segs.append((lid, s['a'][int(t0 * SR):int(t1 * SR)], [(w['text'], w['start'] - t0, w['end'] - t0) for w in mine]))
out, words, pos, prev = [], [], 0.0, None
for lid, a, ws in segs:
    if prev is not None:
        g = gap if lid[0] != prev else 0.12
        out.append(np.zeros(int(g * SR))); pos += g
    r = min(len(a) // 2, int(.010 * SR)); a = a.copy(); f = np.sin(np.linspace(0, np.pi / 2, r)) ** 2; a[:r] *= f; a[len(a) - r:] *= f[::-1]
    out.append(a); words += [{'text': t, 'type': 'word', 'start': round(s0 + pos, 3), 'end': round(e0 + pos, 3)} for t, s0, e0 in ws]
    pos += len(a) / SR; prev = lid[0]
wav = os.path.join(m, 'take1.wav'); sf.write(wav, np.concatenate(out), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-b:a', '192k', os.path.join(m, 'take1.mp3')], check=True); os.remove(wav)
json.dump({'words': words, 'source': 'interleaved duo: ' + ' '.join(a for a in sys.argv[3:])}, open(os.path.join(m, 'take1-stt.json'), 'w', encoding='utf-8'), indent=1)
print(f'take1.mp3 {pos:.2f}s, {len(segs)} lines, {len(words)} words: ' + ' '.join(f'{l}:{len(w)}' for l, _, w in segs))
