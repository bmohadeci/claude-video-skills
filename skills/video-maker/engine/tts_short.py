# Voice for a Short: one ElevenLabs take, pauses tightened, sped up with ffmpeg (pitch kept), word timings written for the page.
# Or a free voice that runs on this computer (--local kokoro|piper|say), or no voice at all (--silent): the script becomes on-screen text timed at a reading pace.
# Voice settings (voice per language, model, pace, budget, pronunciations) come from the project's brand.json "voice" block.
# usage:
#   node build/py.mjs build/tts_short.py <slug> --local [kokoro|piper|say]  free voice on this computer (default engine: brand.json voice.mode, else kokoro); a changed script gets a new take
#   node build/py.mjs build/tts_short.py <slug> --silent             no narration: words.json timed to the script, no key or credits needed
#   node build/py.mjs build/tts_short.py <slug> --approve            after the person approves the script; nothing that spends credits runs without it
#   node build/py.mjs build/tts_short.py <slug> --mcp-plan           ElevenLabs connector route: writes shorts/<slug>/mcp/plan.json, ONE call for the whole script (+ its transcription)
#   node build/py.mjs build/tts_short.py <slug>                      after the connector's take exists: word timings from its transcription (or estimated)
#   node build/py.mjs build/tts_short.py <slug> --api                API route: one call with exact timestamps (needs ELEVENLABS_API_KEY in the environment)
#   node build/py.mjs build/tts_short.py <slug> --fix a,b            remake only beats a and b (plan for the connector, or add --api), then run again to splice them in
#   add --pace 1.2 to change the speed-up; --pace 1 leaves the voice at its natural speed
# Reads shorts/<slug>/script.txt: optional "# lang: en|ar", "# voice: <voice_id>" and "# say: Word=Alias" header lines, then one beat per line "id | [tag] text".
# Writes take1-raw.mp3 (+ align), voice-1x.wav (tightened), voice.wav (tightened and sped up), words.json ({duration, pace, words:[{w,s,e,line}], lines}).
# Spending is capped per project by brand.json voice.budget_chars and logged in out/vo/credit-log.json.
import base64, difflib, hashlib, io, json, os, re, shutil, subprocess, sys, time, urllib.error, urllib.request
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, ".."))
LOG = os.path.join(ROOT, "out", "vo", "credit-log.json")
BRAND = json.load(open(os.path.join(ROOT, "brand.json"))) if os.path.exists(os.path.join(ROOT, "brand.json")) else {}
VC = BRAND.get("voice", {})
MODEL = VC.get("model", "eleven_v4")
VOICES = {k: v for k, v in VC.get("voice_id", {}).items() if v}
SETTINGS = {"stability": 0.4, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True, "speed": 1.0}
PACE = float(VC.get("pace", 1.15))   # some models ignore voice_settings.speed, so the pace comes from ffmpeg atempo
BUDGET = int(VC.get("budget_chars", 5000))
BASE_RULES = list(VC.get("say", {}).items())
TAG = re.compile(r"\[[^\]]+\]")


def key():
    if os.environ.get("ELEVENLABS_API_KEY"): return os.environ["ELEVENLABS_API_KEY"]
    p = os.path.expanduser(os.environ.get("ELEVENLABS_ENV", "~/.config/claude-secrets/.env"))   # the person's keys file (never copied into a project)
    if os.path.exists(p):
        for line in open(p, encoding="utf-8"):
            if line.lower().replace("_", "").startswith("elevenlabs") and "=" in line: return line.split("=", 1)[1].strip().strip("'\"")
    sys.exit("ELEVENLABS_API_KEY is not set: export it in your shell, use the ElevenLabs connector (--mcp-plan), or make the Short without a voice (--silent)")


def api(path, body, query=""):
    req = urllib.request.Request("https://api.elevenlabs.io" + path + query, data=json.dumps(body).encode(), headers={"xi-api-key": key(), "Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=180) as r: return json.load(r), dict(r.headers)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read()[:400].decode(errors='ignore')}")


def log():
    return json.load(open(LOG)) if os.path.exists(LOG) else {"used": 0, "requests": []}


def dictionary(lang, rules):
    h = hashlib.sha1(json.dumps([lang, rules]).encode()).hexdigest()[:10]
    p = os.path.join(HERE, f"elevenlabs-dictionary-{lang}-{h}.json")
    if not os.path.exists(p):
        js, _ = api("/v1/pronunciation-dictionaries/add-from-rules", {"name": f"short-{lang}-{h}", "description": "Shorts: brand and topic words",
                                                                      "rules": [{"type": "alias", "string_to_replace": a, "alias": b} for a, b in rules]})
        json.dump({"id": js["id"], "version_id": js["version_id"], "rules": rules}, open(p, "w"), indent=1, ensure_ascii=False)
    d = json.load(open(p))
    return [{"pronunciation_dictionary_id": d["id"], "version_id": d["version_id"]}]


def aliased(t, rules):
    # the MCP takes no pronunciation dictionary, so the aliases go into the text it is sent
    for a, b in rules: t = re.sub(r"(?<!\w)" + re.escape(a) + r"(?!\w)", b, t)
    return t


def read_audio(p, sr=48000):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(sr), "-f", "wav", "-"], check=True, capture_output=True).stdout
    return sf.read(io.BytesIO(pcm))[0], sr


def quiet_db(a):
    # pauses are judged against the take's own loudness, so a quiet local voice isn't read as one long pause
    peak = 20 * np.log10(max(float(np.max(np.abs(a))) if len(a) else 0.0, 1e-6))
    return max(-60.0, min(-40.0, peak - 38))


def voiced(a, sr, db=None, bridge=0.12):
    db = quiet_db(a) if db is None else db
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
    return segs or [[0.0, len(a) / sr]]


def approx_align(text, a, sr):
    # the MCP returns no timestamps: spread the characters over the voiced parts of the clip, tags take no time
    segs = voiced(a, sr); V = sum(s1 - s0 for s0, s1 in segs)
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


def joined(lines): return " ".join(t for _, t in lines)


def spans(lines):
    out, pos = {}, 0
    for lid, t in lines: out[lid] = (pos, pos + len(t)); pos += len(t) + 1
    return out


def spoken(text):
    m, intag = [], False
    for c in text:
        if c == "[": intag = True
        m.append(not intag and not c.isspace())
        if c == "]": intag = False
    return m


def norm(w): return re.sub(r"[^\w]", "", w.lower())


def spend(n, what, budget):
    lg = log()
    if lg["used"] + n > budget: sys.exit(f"budget stop: {n} characters needed, {lg['used']} already used of {budget}")
    lg["used"] += n; lg["requests"].append({"t": time.strftime("%Y-%m-%d %H:%M:%S"), "chars": n, "what": what})
    os.makedirs(os.path.dirname(LOG), exist_ok=True); json.dump(lg, open(LOG, "w"), indent=1)


def stt_align(p, text, total):
    # word timings from the connector's speech-to-text JSON, matched to the script's words; None when there is nothing usable
    if not os.path.exists(p): return None
    def find(o):
        if isinstance(o, list) and o and all(isinstance(x, dict) for x in o) and any("start" in x or "start_time" in x for x in o): return o
        for x in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else []):
            r = find(x)
            if r: return r
        return None
    heard = []
    for x in find(json.load(open(p))) or []:
        if x.get("type", "word") != "word": continue
        w, s, e = x.get("text") or x.get("word") or "", x.get("start", x.get("start_time")), x.get("end", x.get("end_time"))
        if norm(w) and s is not None and e is not None: heard.append((norm(w), float(s), float(e)))
    toks = [(m.start(), m.end(), norm(m.group())) for m in re.finditer(r"\[[^\]]+\]|\S+", text) if not m.group().startswith("[")]
    if not heard or not toks: return None
    times = [None] * len(toks)
    for a0, b0, n in difflib.SequenceMatcher(None, [t[2] for t in toks], [h[0] for h in heard], autojunk=False).get_matching_blocks():
        for k in range(n): times[a0 + k] = heard[b0 + k][1:]
    if sum(t is not None for t in times) < 0.6 * len(toks): return None   # transcript too far from the script to trust
    k = 0
    while k < len(times):   # unmatched words (numbers, aliases) share the gap between matched neighbours
        if times[k] is None:
            j = k
            while j < len(times) and times[j] is None: j += 1
            lo = times[k - 1][1] if k else 0.0; hi = times[j][0] if j < len(times) else total; step = (hi - lo) / (j - k)
            for q in range(k, j): times[q] = (lo + step * (q - k), lo + step * (q - k + 1))
            k = j
        else: k += 1
    st, en, last, at = [0.0] * len(text), [0.0] * len(text), 0.0, {}
    for (i, j, _), (s, e) in zip(toks, times):
        for c in range(i, j): at[c] = (s + (e - s) * (c - i) / (j - i), s + (e - s) * (c - i + 1) / (j - i))
    for c in range(len(text)):
        if c in at: st[c], en[c] = at[c]; last = en[c]
        else: st[c] = en[c] = last
    return {"characters": list(text), "character_start_times_seconds": [round(v, 3) for v in st], "character_end_times_seconds": [round(v, 3) for v in en]}


def mcp_plan(d, slug, lang, rules, lines, voice, budget):
    # the whole script in ONE call, so the delivery stays even; fix single beats later with --fix
    p = os.path.join(d, "mcp", "plan.json"); os.makedirs(os.path.dirname(p), exist_ok=True)
    send = aliased(joined(lines), rules); f = os.path.join(d, "mcp", "take1.mp3")
    old = json.load(open(p)) if os.path.exists(p) else {}
    if os.path.exists(f) and old.get("send") != send: os.rename(f, f[:-4] + time.strftime("-stale-%Y%m%d-%H%M%S.mp3"))
    if not os.path.exists(f): spend(len(send), f"short {slug} via MCP, one take (planned)", budget)
    json.dump({"tool": "ElevenLabs connector creative_generate_speech: ONE call with the whole text, generations_count 1", "generations_count": 1, "voice_id": voice, "voice": voice,
               "model_id": MODEL, "voice_settings": SETTINGS, "output_format": "mp3_44100_128", "lines": lines, "send": send, "file": "mcp/take1.mp3",
               "transcribe": {"tool": "creative_transcribe_audio", "audio": "mcp/take1.mp3", "save_json_to": "mcp/take1-stt.json"}}, open(p, "w"), indent=1, ensure_ascii=False)
    print(f"MCP plan: one take, {len(send)} characters, voice {voice} ({voice}), model {MODEL}, settings {json.dumps(SETTINGS)}")
    print(f"  1. make it in ONE call (generations_count 1) and save to shorts/{slug}/mcp/take1.mp3\n     text: {send}")
    print(f"  2. transcribe that file with creative_transcribe_audio and save its full JSON reply to shorts/{slug}/mcp/take1-stt.json (exact word timings; skip only if the tool is missing)")
    print("Then run this script again without --mcp-plan.")


def from_mcp(d, lines):
    plan = json.load(open(os.path.join(d, "mcp", "plan.json")))
    if "beats" in plan: sys.exit("mcp/plan.json is from the old one-call-per-beat route: run --mcp-plan again")
    if [tuple(x) for x in plan["lines"]] != lines: sys.exit("script.txt changed since the MCP plan: run --mcp-plan again")
    f = os.path.join(d, plan["file"])
    if not os.path.exists(f): sys.exit(f"MCP take missing: make {plan['file']} with the ElevenLabs MCP first (one call, the plan's text)")
    a, sr = read_audio(f); text = joined(lines)
    al = stt_align(os.path.join(d, "mcp", "take1-stt.json"), text, len(a) / sr); how = "from the transcription"
    if not al: al, how = whisper_align(d, f, text, len(a) / sr, None), "from a local transcription"
    if not al: al, how = approx_align(text, a, sr), "estimated from the audio (no usable mcp/take1-stt.json)"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-b:a", "192k", os.path.join(d, "take1-raw.mp3")], check=True)
    json.dump(al, open(os.path.join(d, "take1-align.json"), "w"))
    json.dump({"voice_id": plan["voice_id"], "voice": plan["voice"], "model": plan["model_id"], "settings": plan["voice_settings"], "source": f"elevenlabs-mcp, one take, word timings {how}", "lines": lines},
              open(os.path.join(d, "take1-voice.json"), "w"), indent=1, ensure_ascii=False)
    print(f"MCP take ready; word timings {how}")


def level(z):
    loud = z[np.abs(z) > 10 ** (-40 / 20)]
    return float(np.sqrt((loud ** 2).mean())) if len(loud) else 0.0


def splice(d, took, items):
    # cut each fixed beat out of the take in the middle of the pauses around it and drop the new clip in, level-matched; timings after it shift
    raw, ap = os.path.join(d, "take1-raw.mp3"), os.path.join(d, "take1-align.json")
    a, sr = read_audio(raw); al = json.load(open(ap)); cur = list(took)
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    if "".join(chars) != joined(cur): sys.exit("the take's timings don't match its text, so a beat can't be cut out safely; ask the person before making a new full take")
    stamp = time.strftime("%Y%m%d-%H%M%S"); bak = os.path.join(d, f"take1-before-fix-{stamp}")
    shutil.copy(raw, bak + ".mp3"); shutil.copy(ap, bak + ".align.json")
    for x in items:
        text = joined(cur); m = spoken(text); i0, i1 = spans(cur)[x["id"]]
        idx = [k for k in range(i0, i1) if m[k]]; before = [k for k in range(i0) if m[k]]; after = [k for k in range(i1, len(text)) if m[k]]
        t0, t1 = st[idx[0]], en[idx[-1]]
        c0 = (en[before[-1]] + t0) / 2 if before else max(0.0, t0 - 0.05)
        c1 = (t1 + st[after[0]]) / 2 if after else len(a) / sr
        clip, _ = read_audio(os.path.join(d, x["file"]), sr); segs = voiced(clip, sr)
        q0, q1 = max(0.0, segs[0][0] - 0.03), min(len(clip) / sr, segs[-1][1] + 0.05); clip = clip[int(q0 * sr):int(q1 * sr)]
        ex = os.path.join(d, x["file"][:-4] + ".align.json"); ca = json.load(open(ex)) if os.path.exists(ex) else {}
        if "".join(ca.get("characters", [])) == x["text"]:
            cs, ce = [v - q0 for v in ca["character_start_times_seconds"]], [v - q0 for v in ca["character_end_times_seconds"]]
        else:
            ca = approx_align(x["text"], clip, sr); cs, ce = ca["character_start_times_seconds"], ca["character_end_times_seconds"]
        cl = len(clip) / sr; cs, ce = [min(max(v, 0.0), cl) for v in cs], [min(max(v, 0.0), cl) for v in ce]   # the API stretches a final "." into the trimmed silence
        clip = clip * float(np.clip(level(a[int(t0 * sr):int(t1 * sr)]) / max(level(clip), 1e-6), 0.5, 2.0))
        fd = min(int(0.01 * sr), len(clip) // 2); ramp = np.linspace(0, 1, fd); clip[:fd] *= ramp; clip[len(clip) - fd:] *= ramp[::-1]
        lead, tail = np.zeros(int(max(0.0, t0 - c0 - 0.03) * sr)), np.zeros(int(max(0.0, c1 - t1 - 0.05) * sr))
        ins = np.concatenate([lead, clip, tail]); off = c0 + len(lead) / sr; delta = len(ins) / sr - (c1 - c0)
        a = np.concatenate([a[:int(c0 * sr)], ins, a[int(c1 * sr):]])
        chars = chars[:i0] + list(x["text"]) + chars[i1:]
        st = st[:i0] + [round(v + off, 3) for v in cs] + [round(v + delta, 3) for v in st[i1:]]
        en = en[:i0] + [round(v + off, 3) for v in ce] + [round(v + delta, 3) for v in en[i1:]]
        cur = [(l, x["text"] if l == x["id"] else t) for l, t in cur]
        print(f"spliced beat {x['id']}: {t1 - t0:.2f}s of speech replaced with {len(clip) / sr:.2f}s, level matched")
    wav = os.path.join(d, "take1-spliced.wav"); sf.write(wav, a, sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-b:a", "192k", raw], check=True); os.remove(wav)
    json.dump({"characters": chars, "character_start_times_seconds": st, "character_end_times_seconds": en}, open(ap, "w"))
    vj = os.path.join(d, "take1-voice.json"); v = json.load(open(vj)); v["lines"] = cur
    v.setdefault("fixes", []).append({"t": stamp, "beats": [x["id"] for x in items], "backup": os.path.basename(bak) + ".mp3"})
    json.dump(v, open(vj, "w"), indent=1, ensure_ascii=False)
    print(f"take updated; the take before the fix is kept as {os.path.basename(bak)}.mp3")


def fix(d, slug, lang, rules, lines, voice, budget, ids, use_api):
    # remake only the listed beats; returns True when the MCP clips still have to be made
    took = [tuple(x) for x in json.load(open(os.path.join(d, "take1-voice.json"))).get("lines", [])]
    if not took: sys.exit("this take predates line logging, so its beats can't be located; ask the person before making a new full take")
    if [l for l, _ in took] != [l for l, _ in lines]: sys.exit("beats were added, removed or reordered since the take: ask the person before making a new full take")
    cur = dict(lines); bad = [i for i in ids if i not in cur]
    if bad: sys.exit(f"no beat called {', '.join(bad)} in script.txt")
    other = [l for (l, t), (_, t2) in zip(took, lines) if t != t2 and l not in ids]
    if other: sys.exit(f"script.txt also changed in {', '.join(other)}: add them to --fix or undo those edits")
    items = [{"id": i, "text": cur[i], "send": aliased(cur[i], rules), "file": f"mcp/fix-{i}.mp3"} for i in ids]
    n = sum(len(x["send"]) for x in items); os.makedirs(os.path.join(d, "mcp"), exist_ok=True)
    if use_api:
        spend(n, f"short {slug} fix {','.join(ids)} via API", budget); order = [l for l, _ in lines]
        for x in items:
            k = order.index(x["id"])
            body = {"text": x["text"], "model_id": MODEL, "voice_settings": SETTINGS, "seed": 11, "pronunciation_dictionary_locators": dictionary(lang, rules)}
            if k: body["previous_text"] = cur[order[k - 1]]
            if k + 1 < len(order): body["next_text"] = cur[order[k + 1]]
            js, _ = api(f"/v1/text-to-speech/{voice}/with-timestamps", body, "?output_format=mp3_44100_128")
            open(os.path.join(d, x["file"]), "wb").write(base64.b64decode(js["audio_base64"]))
            json.dump(js.get("alignment") or {}, open(os.path.join(d, x["file"][:-4] + ".align.json"), "w"))
        splice(d, took, items); return False
    spend(n, f"short {slug} fix {','.join(ids)} via MCP (planned)", budget)
    json.dump({"tool": "ElevenLabs connector creative_generate_speech: one call per item, generations_count 1", "generations_count": 1, "voice_id": voice, "voice": voice,
               "model_id": MODEL, "voice_settings": SETTINGS, "output_format": "mp3_44100_128", "items": items}, open(os.path.join(d, "mcp", "fix-plan.json"), "w"), indent=1, ensure_ascii=False)
    print(f"fix plan: {len(items)} beat(s), {n} characters")
    for x in items: print(f"  {x['id']}: save to shorts/{slug}/{x['file']}  text: {x['send']}")
    print("Then run this script again without --fix to splice them into the take.")
    return True


LOCAL = ("kokoro", "piper", "say")
VPY = os.path.expanduser(os.environ.get("SHORT_VOICES_PY", "~/.venv/video-maker-voices/Scripts/python.exe" if os.name == "nt" else "~/.venv/video-maker-voices/bin/python3"))


def whisper_align(d, audio, text, total, lang):
    # exact-enough word timings without a paid service: transcribe the take on this computer (mlx-whisper) and match the heard words to the script
    if not os.path.exists(VPY): return None
    out = os.path.join(d, "take1-stt.json")
    cfg = {"model": VC.get("local", {}).get("transcribe_model", "mlx-community/whisper-small-mlx"), "lang": lang}
    r = subprocess.run([VPY, os.path.join(HERE, "local_tts.py"), "whisper", audio, out, json.dumps(cfg)], capture_output=True, text=True)
    if r.returncode: return None
    return stt_align(out, text, total)


def local_take(d, lang, rules, lines, eng):
    # free voices that run on this computer: no key, no credits. Word timings are estimated from the audio, as for a connector take without a transcription.
    lc = VC.get("local", {}).get(eng, {})
    text = joined(lines)
    say = re.sub(r"\s+", " ", TAG.sub("", aliased(text, rules))).strip()
    say = re.sub(r"\b[A-Z]{4,}\b", lambda m: m.group().lower(), say)   # CAPS emphasis is an ElevenLabs habit; local voices would spell it out
    tmp = os.path.join(d, "take1-local.wav")
    if eng in ("kokoro", "piper") and not os.path.exists(VPY):
        sys.exit(f"free voices aren't set up yet: run node build/setup.mjs --voices (asks before installing), or use --local say for a draft, or --silent")
    if eng == "kokoro":
        m = lc.get("models") or os.environ.get("KOKORO_MODELS", "~/.cache/kokoro")
        if not os.path.exists(os.path.join(os.path.expanduser(m), "voices-v1.0.bin")): sys.exit(f"Kokoro model files missing in {m}: run node build/setup.mjs --voices")
        vname = lc.get("voice", {}).get(lang) or {"en": "af_heart"}.get(lang)
        klang = lc.get("lang", {}).get(lang) or {"en": "en-us"}.get(lang)
        if not (vname and klang): sys.exit(f"no Kokoro voice set for '{lang}': set voice.local.kokoro.voice.{lang} and .lang.{lang} in brand.json, or use piper or --silent")
        cfg = {"models": m, "voice": vname, "lang": klang, "lang2": lang, "speed": lc.get("speed", 1.0)}
    elif eng == "piper":
        model = lc.get("model", {}).get(lang)
        if not model: sys.exit(f"set voice.local.piper.model.{lang} in brand.json to a Piper voice file (.onnx, with its .onnx.json beside it)")
        vname = os.path.basename(model); cfg = {"model": model, "lang2": lang}
    if eng in ("kokoro", "piper"):
        tf = tmp[:-4] + ".txt"; open(tf, "w", encoding="utf-8").write(say)
        subprocess.run([VPY, os.path.join(HERE, "local_tts.py"), eng, tf, tmp, json.dumps(cfg)], check=True); os.remove(tf)
    elif eng == "say":
        if sys.platform != "darwin": sys.exit("--local say needs macOS; on Windows use --local kokoro (or piper), or --silent")
        vname = lc.get("voice", {}).get(lang) or {"ar": "Majed"}.get(lang, "Samantha")
        aiff = tmp[:-4] + ".aiff"
        subprocess.run(["say", "-v", vname, "-o", aiff, say], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", aiff, tmp], check=True); os.remove(aiff)
    else:
        sys.exit(f"unknown local voice '{eng}': use one of {', '.join(LOCAL)}")
    raw = os.path.join(d, "take1-raw.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-b:a", "192k", raw], check=True); os.remove(tmp)
    a, sr = read_audio(raw)
    al, how = whisper_align(d, raw, text, len(a) / sr, lang), "matched to a transcription of the take"
    if not al: al, how = approx_align(text, a, sr), "estimated from the audio"
    json.dump(al, open(os.path.join(d, "take1-align.json"), "w"))
    json.dump({"voice": f"{eng}:{vname}", "source": f"local {eng}, one take, word timings {how}", "lines": lines},
              open(os.path.join(d, "take1-voice.json"), "w"), indent=1, ensure_ascii=False)
    print(f"local take: {eng} voice {vname}, {len(a) / sr:.2f}s, no credits used; word timings {how}")


def silent(d, lang, lines):
    # no narration: every word gets a slot at a reading pace, beats are separated by a short gap, so captions and on-screen text can be timed like a voice
    sc = BRAND.get("silent", {}); wps = float(sc.get("words_per_second", 2.3)); gap = float(sc.get("beat_gap", 0.35))
    words, t = [], 0.4
    for lid, txt in lines:
        for w in TAG.sub("", txt).split():
            dur = max(0.28, (1 + 0.04 * max(0, len(w) - 6)) / wps) + (0.25 if w.endswith(("...", "…")) else 0.12 if w[-1] in ".!?\"؟" else 0.0)
            words.append({"w": w, "s": round(t, 3), "e": round(t + dur * 0.85, 3), "line": lid}); t += dur
        t += gap
    dur = round(t - gap + 0.3, 3)
    for f in ("voice.wav", "voice-1x.wav"):
        if os.path.exists(os.path.join(d, f)): os.remove(os.path.join(d, f))
    json.dump({"lang": lang, "voice": "none", "silent": True, "duration": dur, "pace": 1.0, "words": words, "lines": [l for l, _ in lines]}, open(os.path.join(d, "words.json"), "w"), indent=1, ensure_ascii=False)
    print(f"silent: {len(words)} words timed at {wps} words/s over {dur:.2f}s (no voice; captions carry the script)")
    if dur > 59: print("note: over 59 s, too long for a Short or Reel (fine for a professional video)")


def approval(lines): return hashlib.sha1(json.dumps(lines, ensure_ascii=False).encode()).hexdigest()[:10]


def approve(slug):
    p = os.path.join(ROOT, "shorts", slug, "script.txt")
    keep = [l for l in open(p, encoding="utf-8") if not re.match(r"\s*#\s*approved\s*:", l)]
    lines = [(a.strip(), b.strip()) for a, b in (l.strip().split("|", 1) for l in keep if "|" in l and not l.strip().startswith("#"))]
    open(p, "w", encoding="utf-8").write(f"# approved: {approval(lines)} {time.strftime('%Y-%m-%d %H:%M')}\n" + "".join(keep))
    print(f"script approved ({len(lines)} beats); editing it later needs a new approval")


def main(slug, flags):
    budget = BUDGET
    d = os.path.join(ROOT, "shorts", slug)
    lang, rules, lines, voice, approved = "en", [], [], None, None
    for raw in open(os.path.join(d, "script.txt"), encoding="utf-8"):
        s = raw.strip()
        if not s: continue
        if s.startswith("#"):
            m = re.match(r"#\s*lang\s*:\s*(\w+)", s)
            if m: lang = m.group(1).lower()[:2]
            m = re.match(r"#\s*say\s*:\s*(.+?)\s*=\s*(.+)$", s)
            if m: rules.append((m.group(1), m.group(2)))
            m = re.match(r"#\s*voice\s*:\s*(\w+)", s)
            if m: voice = m.group(1)
            m = re.match(r"#\s*approved\s*:\s*(\w+)", s)
            if m: approved = m.group(1)
            continue
        if "|" in s:
            a, b = s.split("|", 1); lines.append((a.strip(), b.strip()))
    if not lines: sys.exit("script.txt has no 'id | text' lines")
    rules = BASE_RULES + rules
    if "--silent" in flags: return silent(d, lang, lines)
    eng = None
    if "--local" in flags:
        i = flags.index("--local"); eng = flags[i + 1] if i + 1 < len(flags) and not flags[i + 1].startswith("--") else None
        eng = eng or (VC.get("mode") if VC.get("mode") in LOCAL else "kokoro")
    elif VC.get("mode") in LOCAL and not {"--api", "--mcp-plan", "--fix"} & set(flags): eng = VC["mode"]
    if eng:
        raw = os.path.join(d, "take1-raw.mp3"); vj = os.path.join(d, "take1-voice.json")
        old = json.load(open(vj)) if os.path.exists(vj) else {}
        if os.path.exists(raw) and old.get("source", "").startswith("local") and ([tuple(x) for x in old.get("lines", [])] != lines or old.get("voice", "").split(":")[0] != eng):
            os.remove(raw)   # local takes are free, so a changed script simply gets a new take
        if not os.path.exists(raw): local_take(d, lang, rules, lines, eng)
        voice = "local"
    voice = voice or VOICES.get(lang) or sys.exit(f"no voice for lang {lang}: set voice.voice_id.{lang} in brand.json, add a '# voice: <voice_id>' line to script.txt, or use --silent")
    text = " ".join(t for _, t in lines)
    raw = os.path.join(d, "take1-raw.mp3")
    if ("--mcp-plan" in flags or "--fix" in flags or ("--api" in flags and not os.path.exists(raw))) and approved != approval(lines):
        sys.exit("script not approved" + (" since its last edit" if approved else "") + ": show the person script.txt and, once they approve it, run tts_short.py " + slug + " --approve")
    if os.path.exists(raw):
        vinfo = json.load(open(os.path.join(d, "take1-voice.json"))) if os.path.exists(os.path.join(d, "take1-voice.json")) else {}
        fp = os.path.join(d, "mcp", "fix-plan.json")
        if "--fix" in flags:
            ids = [x for x in flags[flags.index("--fix") + 1].split(",") if x] if flags.index("--fix") + 1 < len(flags) else []
            if not ids: sys.exit("--fix needs beat ids, for example --fix hook,end")
            if fix(d, slug, lang, rules, lines, voice, budget, ids, "--api" in flags): return
        elif os.path.exists(fp):
            items = json.load(open(fp))["items"]; cur = dict(lines)
            miss = [x["file"] for x in items if not os.path.exists(os.path.join(d, x["file"]))]
            if miss: sys.exit("fix clips missing (make them with the ElevenLabs MCP first): " + ", ".join(miss))
            if any(cur.get(x["id"]) != x["text"] for x in items): sys.exit("script.txt changed since the fix plan: run --fix again")
            splice(d, [tuple(x) for x in vinfo["lines"]], items); os.remove(fp)
        else:
            took = [tuple(x) for x in vinfo.get("lines", [])]
            if took and took != lines:
                changed = [l for l, t in lines if dict(took).get(l) != t]
                sys.exit(f"script.txt changed since the take (beats: {', '.join(changed) or 'order'}). Remake only those with --fix {','.join(changed)}, "
                         "or ask the person before making a new full take")
            print("take1-raw.mp3 exists: one take per Short, not re-recording; using it")
    elif "--mcp-plan" in flags:
        return mcp_plan(d, slug, lang, rules, lines, voice, budget)
    elif os.path.exists(os.path.join(d, "mcp", "plan.json")) and "--api" not in flags:
        from_mcp(d, lines)
    elif "--api" not in flags:
        sys.exit("no voice yet: run with --local (free voice on this computer), --api (needs ELEVENLABS_API_KEY), --mcp-plan (ElevenLabs connector), or --silent for no voice")
    else:
        lg = log()
        if lg["used"] + len(text) > budget: sys.exit(f"budget stop: {len(text)} characters needed, {lg['used']} already used of {budget}")
        body = {"text": text, "model_id": MODEL, "voice_settings": SETTINGS, "seed": 11, "pronunciation_dictionary_locators": dictionary(lang, rules)}
        js, hd = api(f"/v1/text-to-speech/{voice}/with-timestamps", body, "?output_format=mp3_44100_128")
        open(raw, "wb").write(base64.b64decode(js["audio_base64"]))
        json.dump(js.get("alignment") or {}, open(os.path.join(d, "take1-align.json"), "w"))
        lg["used"] += len(text); lg["requests"].append({"t": time.strftime("%Y-%m-%d %H:%M:%S"), "chars": len(text), "what": "short " + slug, "cost_header": hd.get("character-cost")})
        os.makedirs(os.path.dirname(LOG), exist_ok=True); json.dump(lg, open(LOG, "w"), indent=1)
        json.dump({"voice_id": voice, "voice": voice, "model": MODEL, "settings": SETTINGS, "source": "elevenlabs-api, one take, exact timestamps", "lines": lines},
                  open(os.path.join(d, "take1-voice.json"), "w"), indent=1, ensure_ascii=False)
        print("synthesised", len(text), "chars with", voice, "; characters used", lg["used"], "of", budget)
    al =json.load(open(os.path.join(d, "take1-align.json")))
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    s = "".join(chars)
    words = []
    for m in re.finditer(r"\[[^\]]+\]|\S+", s):
        if m.group().startswith("["): continue
        words.append({"w": m.group(), "s": st[m.start()], "e": en[m.end() - 1]})
    pos = 0
    for lid, t in lines:
        n = len(TAG.sub("", t).split())
        for k in range(n):
            if pos + k < len(words): words[pos + k]["line"] = lid
        pos += n
    wav = os.path.join(d, "take1-raw.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-ac", "1", "-ar", "48000", wav], check=True)
    a, sr = sf.read(wav)
    # tighten: shrink every silent run (under -40 dBFS) to a short beat; keep more after "..." and sentence ends
    win = int(0.01 * sr); rms = np.sqrt(np.convolve(a ** 2, np.ones(win) / win, "same") + 1e-12)
    quiet = rms < 10 ** (quiet_db(a) / 20)
    runs, i = [], 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            runs.append((i / sr, j / sr)); i = j
        else: i += 1
    ends = [(w["e"], w["w"]) for w in words]
    def keep_for(t0):
        prev = [w for e, w in ends if e <= t0 + 0.15]
        if not prev: return 0.0
        w = prev[-1]
        return 0.36 if w.endswith("...") else (0.2 if w[-1] in ".!?\"؟" else 0.09)
    cuts = [(0.0, max(0.0, words[0]["s"] - 0.05))]
    for r0, r1 in runs:
        if r0 < words[0]["s"] or r0 > words[-1]["e"]: continue
        k = keep_for(r0)
        if r1 - r0 > k + 0.03: cuts.append((r0 + k / 2, r1 - k / 2))
    cuts.append((words[-1]["e"] + 0.12, len(a) / sr))
    keep = np.ones(len(a), bool)
    for c0, c1 in cuts: keep[int(c0 * sr):int(c1 * sr)] = False
    def remap(t): return round(t - sum(min(c1, t) - c0 for c0, c1 in cuts if c0 < t), 3)
    out = a[keep]
    pace = float(flags[flags.index("--pace") + 1]) if "--pace" in flags else PACE
    if not 1.0 <= pace <= 1.3: sys.exit("--pace must be between 1.0 and 1.3")
    slow = os.path.join(d, "voice-1x.wav"); sf.write(slow, out, sr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", slow, "-filter:a", f"atempo={pace}", "-ar", str(sr), os.path.join(d, "voice.wav")], check=True)
    dur = sf.info(os.path.join(d, "voice.wav")).duration
    ratio = (len(out) / sr) / dur   # measured, not the nominal pace, so captions don't drift
    for w in words: w["s"], w["e"] = round(remap(w["s"]) / ratio, 3), round(remap(w["e"]) / ratio, 3)
    vj = os.path.join(d, "take1-voice.json"); vinfo = json.load(open(vj)) if os.path.exists(vj) else {"voice": "unknown (take predates voice logging)"}
    json.dump({"lang": lang, "voice": vinfo["voice"], "duration": round(dur, 3), "pace": pace, "words": words, "lines": [l for l, _ in lines]}, open(os.path.join(d, "words.json"), "w"), indent=1, ensure_ascii=False)
    print(f"{slug}: voice {vinfo['voice']}, raw {len(a)/sr:.2f}s -> tight {len(out)/sr:.2f}s -> {pace}x {dur:.2f}s, {len(words)} words, {len(words)/dur:.2f} words/s (aim for 2.5 or more)")
    if dur > 59: print("note: over 59 s, too long for a Short or Reel (fine for a professional video)")


if __name__ == "__main__":
    if "--approve" in sys.argv: approve(sys.argv[1])
    else: main(sys.argv[1], sys.argv[2:])
