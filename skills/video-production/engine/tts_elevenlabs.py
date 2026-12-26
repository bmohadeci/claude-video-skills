# ElevenLabs narration with a hard credit budget, a pronunciation dictionary and per-character timings.
# usage:
#   node build/py.mjs build/tts_elevenlabs.py make-dictionary
#   node build/py.mjs build/tts_elevenlabs.py sample <budget> "<text>" name=voice_id [name=voice_id ...]
#   node build/py.mjs build/tts_elevenlabs.py narrate [voice_id] <budget> [--dry]   (no voice_id: script.json voice, else the page's voice for its lang from brand.json)
#     --mcp-plan  default route: writes out/vo/el_<voice>/mcp-plan.json, one ElevenLabs MCP call per changed line; then run narrate again (no key needed)
#     --api       fallback when the MCP is unavailable: synthesises the changed lines through the API with exact timestamps (needs a key)
# make-dictionary and sample always use the API; on the MCP route the dictionary aliases go into the text instead.
# The language comes from script.json "lang" (en, ar, fa); each language has the page's voice (brand.json voices) and its own pronunciation dictionary.
# Pronunciation rules: brand.json "pronunciation" (page name, recurring words) plus script.json "pronunciation" (this film's topic words), as [word, alias] pairs.
import base64, hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request
import numpy as np, soundfile as sf

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
VO = os.path.join(ROOT, "out", "vo")
LOG = os.path.join(VO, "credit-log.json")
MODEL = "eleven_v4"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}
TAG = re.compile(r"\[[^\]]+\]\s*")
GAP, CARD, LEAD = 0.42, 4.0, 0.30
SCRIPT = json.load(open(os.path.join(ROOT, "script.json"), encoding="utf-8")) if os.path.exists(os.path.join(ROOT, "script.json")) else {}
LANG = (SCRIPT.get("lang") or "en").split("-")[0]
BRAND = json.load(open(os.path.join(ROOT, "brand.json"), encoding="utf-8")) if os.path.exists(os.path.join(ROOT, "brand.json")) else {}
MODEL = (BRAND.get("tts") or {}).get("model") or MODEL
VOICES = {k: v.get("voice_id") for k, v in (BRAND.get("voices") or {}).items() if isinstance(v, dict) and v.get("voice_id")}
RULES = [tuple(x) for x in (BRAND.get("pronunciation") or {}).get(LANG, [])] + [tuple(x) for x in (SCRIPT.get("pronunciation") or [])]
SLUGNAME = re.sub(r"[^a-z0-9-]", "-", (BRAND.get("id") or "page").lower())
DICT = os.path.join(VO, f"elevenlabs-dictionary-{LANG}.json")


def _junction(cur, out):
    """Windows: a directory junction (no admin rights needed)."""
    src, dst = os.path.abspath(out), os.path.abspath(cur)
    try:
        import _winapi; _winapi.CreateJunction(src, dst)
    except Exception:
        subprocess.run(["cmd", "/c", "mklink", "/J", dst, src], check=True, capture_output=True)


def point_current(cur, out):
    """Point out/vo/current at the voice folder just narrated: a symlink on macOS and Linux, a junction on Windows (no admin rights needed)."""
    if os.path.islink(cur): os.remove(cur)
    elif os.path.isdir(cur) and os.name == "nt": os.rmdir(cur)   # an old junction (removes the link, not the folder it points to)
    if os.path.exists(cur): return
    if os.name == "nt": _junction(cur, out)
    else: os.symlink(os.path.basename(out), cur)


def key():
    if os.environ.get("ELEVENLABS_API_KEY"): return os.environ["ELEVENLABS_API_KEY"]
    p = os.path.expanduser(os.environ.get("ELEVENLABS_ENV", "~/.config/claude-secrets/.env"))
    for ln in open(p):
        if ln.lower().startswith("elevenlabs") and "=" in ln:
            return ln.split("=", 1)[1].strip().strip("'\"")
    sys.exit("ElevenLabs key not found in " + p)


def api(path, body=None, query=""):
    req = urllib.request.Request("https://api.elevenlabs.io" + path + query, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": key(), "Content-Type": "application/json"}, method="POST" if body is not None else "GET")
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.load(r), dict(r.headers)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read()[:400].decode(errors='ignore')}")


def log():
    return json.load(open(LOG)) if os.path.exists(LOG) else {"used": 0, "requests": []}


def spend(n, budget, what):
    lg = log()
    if lg["used"] + n > budget:
        sys.exit(f"budget stop: {what} needs {n} characters, {lg['used']} already used of {budget}")
    return lg


def record(lg, n, what, headers):
    lg["used"] += n
    lg["requests"].append({"t": time.strftime("%Y-%m-%d %H:%M:%S"), "chars": n, "what": what, "cost_header": headers.get("character-cost") or headers.get("Character-Cost")})
    os.makedirs(VO, exist_ok=True)
    json.dump(lg, open(LOG, "w"), indent=1)


def dictionary():
    if not os.path.exists(DICT):
        sys.exit("run make-dictionary first")
    d = json.load(open(DICT))
    return [{"pronunciation_dictionary_id": d["id"], "version_id": d["version_id"]}]


def tts(voice, text, prev="", nxt="", seed=7):
    body = {"text": text, "model_id": MODEL, "voice_settings": SETTINGS, "seed": seed, "pronunciation_dictionary_locators": dictionary()}
    if prev: body["previous_text"] = prev
    if nxt: body["next_text"] = nxt
    js, hd = api(f"/v1/text-to-speech/{voice}/with-timestamps", body, "?output_format=mp3_44100_128")
    return base64.b64decode(js["audio_base64"]), js.get("alignment") or {}, hd


def to_wav(mp3, wav):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "48000", wav], check=True)


def trim_points(wav):
    # leading/trailing silence in seconds (threshold -45 dB)
    out = subprocess.run(["ffmpeg", "-v", "info", "-i", wav, "-af", "silencedetect=noise=-45dB:d=0.08", "-f", "null", "-"], capture_output=True, text=True).stderr
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav], capture_output=True, text=True).stdout)
    starts = [float(l.split("silence_start: ")[1].split()[0]) for l in out.splitlines() if "silence_start" in l]
    ends = [float(l.split("silence_end: ")[1].split()[0]) for l in out.splitlines() if "silence_end" in l]
    lead = ends[0] if starts and starts[0] <= 0.02 and ends else 0.0
    tail = dur
    if starts and (not ends or starts[-1] > ends[-1] or ends[-1] >= dur - 0.03):
        tail = starts[-1]
    return max(0, lead - 0.02), min(dur, tail + 0.06), dur


def pauses(a, sr, thr=0.0126, minlen=0.06):
    hop = int(sr * 0.01); n = len(a) // hop
    rms = np.sqrt(np.array([np.mean(a[i * hop:(i + 1) * hop] ** 2) for i in range(n)]) + 1e-12)
    out, i = [], 0
    while i < n:
        if rms[i] < thr:
            j = i
            while j < n and rms[j] < thr: j += 1
            if (j - i) * 0.01 >= minlen: out.append([round(i * 0.01, 3), round(j * 0.01, 3)])
            i = j
        else: i += 1
    return out


def make_dictionary():
    rules = [{"type": "alias", "string_to_replace": a, "alias": b} for a, b in RULES]
    js, _ = api("/v1/pronunciation-dictionaries/add-from-rules", {"name": f"{SLUGNAME}-{LANG}", "rules": rules, "description": "Long videos: page name and topic words"})
    json.dump({"id": js["id"], "version_id": js["version_id"], "rules": RULES}, open(DICT, "w"), indent=1)
    print("dictionary", js["id"], js["version_id"], len(rules), "rules")


def sample(budget, text, pairs):
    os.makedirs(os.path.join(VO, "samples"), exist_ok=True)
    for pr in pairs:
        name, voice = pr.split("=")
        lg = spend(len(text), budget, "sample " + name)
        audio, _, hd = tts(voice, text)
        p = os.path.join(VO, "samples", f"{name}.mp3")
        open(p, "wb").write(audio)
        record(lg, len(text), "sample " + name, hd)
        print("wrote", p, "| used", log()["used"], "| cost header", hd.get("character-cost") or hd.get("Character-Cost"))


def aliased(t):
    # the MCP takes no pronunciation dictionary, so the aliases go into the text it is sent
    for a, b in RULES: t = re.sub(r"(?<!\w)" + re.escape(a) + r"(?!\w)", b, t)
    return t


def approx_align(text, a, sr, db=-40, bridge=0.12):
    # the MCP returns no timestamps: spread the characters over the voiced parts of the clip, tags take no time
    win = int(0.01 * sr); n = len(a) // win
    loud = np.sqrt((a[:n * win].reshape(n, win) ** 2).mean(axis=1) + 1e-12) >= 10 ** (db / 20)
    segs, i = [], 0
    while i < n:
        if loud[i]:
            j = i
            while j < n and loud[j]: j += 1
            if segs and i * 0.01 - segs[-1][1] < bridge: segs[-1][1] = j * 0.01
            else: segs.append([i * 0.01, j * 0.01])
            i = j
        else: i += 1
    segs = segs or [[0.0, len(a) / sr]]; V = sum(s1 - s0 for s0, s1 in segs)
    def at(v):
        for s0, s1 in segs:
            if v <= s1 - s0: return s0 + v
            v -= s1 - s0
        return segs[-1][1]
    w, intag = [], False
    for c in text:
        if c == "[": intag = True
        w.append(0.0 if intag else (0.5 if c == " " else 1.0))
        if c == "]": intag = False
    W, cum, st, en = sum(w) or 1.0, 0.0, [], []
    for x in w:
        st.append(round(at(cum / W * V), 3)); cum += x; en.append(round(at(cum / W * V), 3))
    return {"characters": list(text), "character_start_times_seconds": st, "character_end_times_seconds": en}


def mcp_plan(voice, out, flat, says, todo, budget):
    need = sum(len(aliased(says[i])) for i, _ in todo)
    lg = spend(need, budget, "narration batch via MCP")
    items = [{"id": flat[i][2]["id"], "send": aliased(says[i]), "file": os.path.relpath(mp3, ROOT)} for i, mp3 in todo]
    json.dump({"tool": "ElevenLabs connector creative_generate_speech, one call per line, generations_count 1", "generations_count": 1, "voice_id": voice, "voice": (SCRIPT.get("voice") or {}).get("name", ""), "model_id": MODEL,
               "voice_settings": SETTINGS, "output_format": "mp3_44100_128", "items": items}, open(os.path.join(out, "mcp-plan.json"), "w"), indent=1, ensure_ascii=False)
    if need: record(lg, need, "narration batch via MCP (planned)", {})
    print(f"MCP plan: {len(items)} lines, {need} characters -> {os.path.relpath(os.path.join(out, 'mcp-plan.json'), ROOT)}")
    for it in items: print(f"  {it['id']}: save to {it['file']}  text: {it['send']}")
    print("Then run narrate again without --mcp-plan.")


def narrate(voice, budget, dry=False, mode=""):
    S = SCRIPT
    flat = []
    for ci, ch in enumerate(S["chapters"]):
        for li, ln in enumerate(ch["lines"]):
            flat.append((ci, li, ln))
    out = os.path.join(VO, "el_" + voice)
    os.makedirs(os.path.join(out, "cache"), exist_ok=True)
    says = [ln.get("say_el") or ln.get("say", ln["text"]) for _, _, ln in flat]
    todo = []
    for i, (ci, li, ln) in enumerate(flat):
        h = hashlib.sha1(json.dumps([says[i], voice, MODEL, SETTINGS, RULES]).encode()).hexdigest()[:12]
        mp3 = os.path.join(out, "cache", f"{ln['id']}_{h}.mp3")
        if not os.path.exists(mp3): todo.append((i, mp3))
    need = sum(len(says[i]) for i, _ in todo)
    print(f"{len(flat)} lines, {len(todo)} to synthesise, {need} characters; used so far {log()['used']} of {budget}")
    if dry: return
    if mode == "mcp-plan": return mcp_plan(voice, out, flat, says, todo, budget)
    if todo and mode != "api":
        sys.exit(f"{len(todo)} lines have no voice yet: the default route is the ElevenLabs MCP. Run narrate with --mcp-plan, make each listed clip "
                 "with the MCP, then run narrate again. Use --api only when the MCP is unavailable and a key is set.")
    spend(need, budget, "narration batch")
    for i, mp3 in todo:
        prev = says[i - 1] if i > 0 else ""
        nxt = says[i + 1] if i + 1 < len(says) else ""
        audio, align, hd = tts(voice, says[i], prev, nxt)
        open(mp3, "wb").write(audio)
        json.dump(align, open(mp3[:-4] + ".align.json", "w"))
        lg = log(); record(lg, len(says[i]), flat[i][2]["id"], hd)
        print("  ", flat[i][2]["id"], len(says[i]), "chars, cost", hd.get("character-cost") or hd.get("Character-Cost"), flush=True)
    # lay out the timeline
    meta, t = [], LEAD
    for i, (ci, li, ln) in enumerate(flat):
        h = hashlib.sha1(json.dumps([says[i], voice, MODEL, SETTINGS, RULES]).encode()).hexdigest()[:12]
        mp3 = os.path.join(out, "cache", f"{ln['id']}_{h}.mp3")
        wav = os.path.join(out, ln["id"] + ".wav")
        to_wav(mp3, wav)
        a, b, _ = trim_points(wav)
        tw = wav[:-4] + "_t.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-af", "afade=t=in:d=0.01,areverse,afade=t=in:d=0.03,areverse", tw], check=True)
        os.replace(tw, wav)
        d = b - a
        if i > 0:
            t += (CARD if li == 0 and S["chapters"][ci].get("card", True) else GAP) + flat[i - 1][2].get("pause", 0)   # "card": false = no chapter card, no gap
        x, sr = sf.read(wav)
        if os.path.exists(mp3[:-4] + ".align.json"):
            al = json.load(open(mp3[:-4] + ".align.json"))
        else:   # MCP clip: timings estimated on the untrimmed audio, so the trim offset below applies as for API timings
            to_wav(mp3, wav[:-4] + "_full.wav"); full, fsr = sf.read(wav[:-4] + "_full.wav"); os.remove(wav[:-4] + "_full.wav")
            al = approx_align(says[i], full if full.ndim == 1 else full.mean(axis=1), fsr)
        chars = al.get("characters", [])
        st, en = al.get("character_start_times_seconds", []), al.get("character_end_times_seconds", [])
        meta.append({"id": ln["id"], "chapter": S["chapters"][ci]["id"], "start": round(t, 3), "end": round(t + d, 3), "dur": round(d, 3),
                     "text": ln["text"], "say": TAG.sub("", says[i]).strip(), "file": os.path.relpath(wav, ROOT),
                     "align_text": "".join(chars),
                     "align_start": [round(min(d, max(0.0, v - a)), 3) for v in st],
                     "align_end": [round(min(d, max(0.0, v - a)), 3) for v in en],
                     "pauses": pauses(x if x.ndim == 1 else x.mean(axis=1), sr)})
        t += d
    json.dump(meta, open(os.path.join(out, "lines.json"), "w"), indent=1, ensure_ascii=False)
    cur = os.path.join(VO, "current")
    point_current(cur, out)
    print(f"total {t:.1f} s ({t/60:.2f} min); credits used {log()['used']} of {budget}")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "make-dictionary": make_dictionary()
    elif cmd == "sample": sample(int(sys.argv[2]), sys.argv[3], sys.argv[4:])
    elif cmd == "narrate":
        args = [x for x in sys.argv[2:] if not x.startswith("--")]
        voice = args[0] if len(args) > 1 else (SCRIPT.get("voice") or {}).get("voice_id") or VOICES.get(LANG)
        if not voice: sys.exit(f"no voice for lang {LANG}: add it to the page's profile (brand.json voices.{LANG}) or pass a voice_id")
        narrate(voice, int(args[-1]), "--dry" in sys.argv, "mcp-plan" if "--mcp-plan" in sys.argv else "api" if "--api" in sys.argv else "")
