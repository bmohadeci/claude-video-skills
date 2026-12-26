/* Explainer engine: cinematic 2.5D motion graphics rendered frame by frame in headless Chrome.
 *
 * A chapter is one HTML page in <project>/chapters/. It loads ../engine/engine.css + engine.js
 * (see references/engine.md for the full API and the page skeleton). Timing comes from
 * <project>/timing.json (narration line starts/ends written by tts.mjs), so every scene is cut
 * to the voice:
 *
 *   await E.init('ch0', { tone: 'neutral' });   // tone: 'light' | 'neutral' | 'sombre'
 *   const { at, end, tl } = E;                  // at('a3', .2) = 0.2 s after line a3 starts
 *   const S = E.set({ bg: 'var(--sea)' }).show(0);
 *   const M = E.map(S, { scale: 2200, center: [-38, 47] });
 *   S.cam.set({ x: 0, y: 0, zoom: .8, tilt: 36 }); S.camTo(at('a2'), { zoom: 1.2 }, 3);
 *   E.label(S, 'London', { x, y, z: 60, big: true, s: 1.8 }).in(at('a1', .3), 'pop');
 *   await E.finish();
 *
 * Rules the renderer depends on: everything is a tween on E.tl placed at an absolute time;
 * no Math.random (use E.seeded), no CSS animations/transitions, no requestAnimationFrame.
 */
(function () {
  const E = {}; window.E = E;
  const NS = 'http://www.w3.org/2000/svg';
  const pending = [];
  E.ROOT = document.currentScript.src.replace(/engine\.js.*$/, '');   // <project>/engine/
  E.PROJECT = E.ROOT + '../';
  E.ASSETS = E.PROJECT + 'assets/';
  const el = (tag, cls, parent, style) => { const e = document.createElement(tag); if (cls) e.className = cls; if (style) Object.assign(e.style, style); if (parent) parent.appendChild(e); return e; };
  const svg = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  E.el = el; E.svg = svg;
  E.seeded = s => { let seed = s || 1; return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; };
  const src = s => /^(\w+:\/\/|\/|\.)/.test(s) ? s : E.ASSETS + s;
  E.img = (s, parent, cls) => { const i = el('img', cls, parent); i.decoding = 'sync'; i.src = src(s); pending.push(i.decode().catch(() => console.error('img fail ' + s))); return i; };
  E.C = { sea: '#D9E7E5', land: '#EBDDB6', ink: '#16191C', slate: '#323E48', navy: '#1B4F9C', red: '#D7322B', coral: '#FF4814', orange: '#E17D00', green: '#7FB800', greenDeep: '#4E8507', yellow: '#FFDD00', teal: '#9ADADA', grey: '#6F7B7D', paper: '#F4EEDF' };
  // cheap (0) -> expensive (1) colour scale; also works for any good (0) -> bad (1) scale
  E.heat = t => { const s = ['#4E8507', '#7FB800', '#F2C500', '#E17D00', '#E0341E']; t = Math.max(0, Math.min(1, t)); const i = Math.min(3, Math.floor(t * 4)); return gsap.utils.interpolate(s[i], s[i + 1], t * 4 - i); };
  // wrap ==marked text== in highlighter spans (works across several words)
  const hl = (html, style = '') => html.replace(/==(.+?)==/g, `<span class="hl"${style ? ` style="${style}"` : ''}>$1</span>`);

  // ---------------- init / timing ----------------
  const QUIET = { sombre: ['pop', 'stamp', 'hit', 'boom', 'marker', 'key', 'tick'], neutral: [], light: [] };
  E.init = async function (chapterId, { lead = 0, tail = 0, tone = 'neutral' } = {}) {
    const timing = await (await fetch(E.PROJECT + 'timing.json')).json();
    const T = timing[chapterId]; if (!T) throw new Error('timing.json has no chapter ' + chapterId);
    E.T = T; E.chapter = chapterId; E.tone = tone;
    try { E.BRAND = await (await fetch(E.PROJECT + 'brand.json')).json(); } catch (e) { E.BRAND = {}; }
    const bc = E.BRAND.colors || {};
    Object.assign(E.C, Object.fromEntries(Object.entries({ green: bc.accent, greenDeep: bc.accentDark, coral: bc.alert, yellow: bc.highlight, slate: bc.panel, ink: bc.ink }).filter(([, v]) => v)));
    document.body.innerHTML = ''; document.body.classList.add('tone-' + tone);
    E.stage = el('div', '', document.body); E.stage.id = 'stage';
    E.view = el('div', '', E.stage); E.view.id = 'view';
    E.dofEl = el('div', '', E.stage); E.dofEl.id = 'dof';
    E.screen = el('div', '', E.stage); E.screen.id = 'screen';
    E.grade = el('div', '', E.stage); E.grade.id = 'grade';
    E.ui = el('div', '', E.stage); E.ui.id = 'ui';
    E.leak = el('div', 'leak', E.grade); el('div', 'vig', E.grade); E.grainEl = el('div', 'grain', E.grade);
    // tilt-shift depth of field: blurred bands at the top and bottom of frame
    E.dofTop = el('div', 'band', E.dofEl, { top: 0, height: '520px', WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, rgba(0,0,0,.6) 45%, transparent 100%)' });
    E.dofBot = el('div', 'band', E.dofEl, { bottom: 0, height: '360px', WebkitMaskImage: 'linear-gradient(to top, #000 0%, rgba(0,0,0,.5) 45%, transparent 100%)' });
    E.dof = { top: 0, bottom: 0 };
    E.tl = gsap.timeline({ paused: true });
    E.sets = []; E.clips = []; E.sfxList = []; E.updaters = [];
    E.duration = T.duration + lead + tail; E.lead = lead;
    E._lastT = null;
    return E;
  };
  E.at = (id, off = 0) => { const l = E.T.lines[id]; if (!l) throw new Error('no line ' + id); return l[0] + E.lead + off; };
  E.end = (id, off = 0) => { const l = E.T.lines[id]; if (!l) throw new Error('no line ' + id); return l[1] + E.lead + off; };
  E.sfx = (t, name, gain = 1) => { if ((QUIET[E.tone] || []).includes(name)) return; E.sfxList.push({ t, name, gain }); };
  E.onSeek = fn => E.updaters.push(fn);

  E.finish = async function () {
    E.tl.set({}, {}, E.duration);
    await document.fonts.ready;
    await Promise.all(pending);
    window.__duration = E.duration;
    window.__cues = Object.entries(E.T.lines).map(([id, [s, e]]) => ({ id, start: s + E.lead, end: e + E.lead, text: '' }));
    window.__sfx = E.sfxList;
    window.__seek = E.seek;
    E.seek(0); window.__ready = true;
  };
  E.seek = function (t) {
    const sequential = E._lastT != null && t > E._lastT && t - E._lastT < .07;   // true while rendering, false for stills
    E.tl.totalTime(t, false);
    for (const s of E.sets) s.apply(sequential);
    for (const u of E.updaters) u(t);
    const r = E.seeded(Math.round(t * 60) + 7);
    E.grainEl.style.transform = `translate(${Math.round(r() * 80 - 40)}px,${Math.round(r() * 80 - 40)}px)`;
    E.dofTop.style.backdropFilter = E.dof.top > .2 ? `blur(${E.dof.top.toFixed(1)}px)` : 'none';
    E.dofBot.style.backdropFilter = E.dof.bottom > .2 ? `blur(${E.dof.bottom.toFixed(1)}px)` : 'none';
    E._lastT = t;
    const waits = []; for (const c of E.clips) { const p = c.update(t); if (p) waits.push(p); }
    return waits.length ? Promise.all(waits) : undefined;
  };
  E.dofTo = (t, top, bottom = top * .6, d = 1.5, ease = 'power2.inOut') => E.tl.to(E.dof, { top, bottom, duration: d, ease }, t);
  // warm light leak drifting across the frame
  E.leakAt = (t, d = 3, { x = 20, color = 'rgba(255,170,90,.55)' } = {}) => {
    E.leak.style.background = `radial-gradient(ellipse 45% 70% at var(--lx) 30%, ${color}, transparent 70%)`;
    const o = { lx: x, op: 0 };
    E.tl.to(o, { op: 1, duration: d * .35, ease: 'sine.inOut', onUpdate: () => { E.leak.style.opacity = o.op * .6; E.leak.style.setProperty('--lx', o.lx + '%'); } }, t);
    E.tl.to(o, { lx: x + 50, duration: d, ease: 'none', onUpdate: () => E.leak.style.setProperty('--lx', o.lx + '%') }, t);
    E.tl.to(o, { op: 0, duration: d * .4, ease: 'sine.inOut', onUpdate: () => { E.leak.style.opacity = o.op * .6; } }, t + d * .6);
  };

  // ---------------- sets & camera ----------------
  // A set is a 3D space with its own camera. Camera: look-at (x, y) on the plane, zoom,
  // tilt (deg, 0 = straight down), roll (deg), lift (screen offset y), sx (screen offset x).
  E.set = function ({ bg = 'var(--sea)', perspective, motionBlur = true } = {}) {
    const wrap = el('div', '', E.view, { position: 'absolute', inset: 0, background: bg, opacity: 0 });
    if (perspective) wrap.style.perspective = perspective + 'px';
    wrap.style.perspectiveOrigin = '960px 540px';
    const rig = el('div', 'rig', wrap); const plane = el('div', 'plane', rig);
    const S = { wrap, rig, plane, cam: { x: 0, y: 0, zoom: 1, tilt: 0, roll: 0, lift: 0, sx: 0 } };
    let prev = null;
    S.cam.set = o => Object.assign(S.cam, o);
    S.camTo = (t, o, d = 3, ease = 'power2.inOut') => { E.tl.to(S.cam, Object.assign({ duration: d, ease }, o), t); return S; };
    S.apply = (sequential) => {
      const c = S.cam;
      rig.style.transform = `translate3d(${960 + c.sx}px,${540 + c.lift}px,0) rotateX(${c.tilt}deg) rotateZ(${c.roll}deg) scale(${c.zoom}) translate3d(${-c.x}px,${-c.y}px,0)`;
      // velocity-based motion blur: only on fast camera moves while rendering in sequence
      if (motionBlur) {
        let b = 0;
        if (sequential && prev) {
          const sp = Math.hypot((c.x - prev.x) * c.zoom, (c.y - prev.y) * c.zoom) + Math.abs(c.zoom - prev.zoom) * 900 + Math.abs(c.tilt - prev.tilt) * 18 + Math.abs(c.roll - prev.roll) * 18;
          b = Math.min(4, Math.max(0, (sp - 18) / 22));
        }
        wrap.style.filter = b > .25 ? `blur(${b.toFixed(2)}px)` : '';   // on the wrap, so 3D depth inside is kept
      }
      prev = { x: c.x, y: c.y, zoom: c.zoom, tilt: c.tilt, roll: c.roll };
    };
    S.show = (t, how = 'cut', d = .6) => { if (how === 'cut') E.tl.set(wrap, { opacity: 1 }, t); else E.tl.to(wrap, { opacity: 1, duration: d, ease: 'sine.inOut' }, t); return S; };
    S.hide = (t, how = 'cut', d = .6) => { if (how === 'cut') E.tl.set(wrap, { opacity: 0 }, t); else E.tl.to(wrap, { opacity: 0, duration: d, ease: 'sine.inOut' }, t); return S; };
    // put an element on the plane at x,y (its centre), elevation z
    S.put = (e, { x = 0, y = 0, z = 0, rot = 0, scale = 1 } = {}) => { e.classList.add('item'); plane.appendChild(e); gsap.set(e, { left: 0, top: 0, xPercent: -50, yPercent: -50, x, y, z, rotation: rot, scale }); return anim(e); };
    E.sets.push(S); S.apply(false);
    return S;
  };
  // push transition: outgoing and incoming sets slide together, centred on t + d
  E.whip = function (t, from, to, { dir = 1, d = .4 } = {}) {
    E.tl.set(to.wrap, { opacity: 1, x: dir * 1920 }, t);
    E.tl.to(from.wrap, { x: -dir * 1920, duration: d * 2, ease: 'expo.inOut' }, t);
    E.tl.to(to.wrap, { x: 0, duration: d * 2, ease: 'expo.inOut' }, t);
    E.tl.set(from.wrap, { opacity: 0, x: 0 }, t + d * 2);
    E.tl.to(E.stage, { filter: 'blur(5px)', duration: d * .9, ease: 'power2.in' }, t + d * .2);
    E.tl.to(E.stage, { filter: 'blur(0px)', duration: d * .9, ease: 'power2.out' }, t + d * 1.1);
    E.sfx(t + d * .6, 'whoosh', .8);
    return t + d;
  };
  // dip to a colour (black for weight, white for a flash) and cut sets underneath
  E.dip = function (t, from, to, { color = '#000', d = .3 } = {}) {
    const f = el('div', '', E.ui, { position: 'absolute', inset: 0, background: color, opacity: 0 });
    E.tl.to(f, { opacity: 1, duration: d, ease: 'power2.in' }, t);
    if (from) E.tl.set(from.wrap, { opacity: 0 }, t + d); if (to) E.tl.set(to.wrap, { opacity: 1 }, t + d);
    E.tl.to(f, { opacity: 0, duration: d * 1.2, ease: 'power2.out' }, t + d);
    return t + d;
  };
  // dive the camera into a point of the outgoing set, flash, and land in the next set
  E.zoomThrough = function (t, from, to, { x, y, d = .8, color = '#fff' } = {}) {
    E.tl.to(from.cam, { x, y, zoom: from.cam.zoom * 5, tilt: 0, roll: 0, duration: d, ease: 'expo.in' }, t);
    E.sfx(t + d * .5, 'whoosh', .9);
    return E.dip(t + d * .75, from, to, { color, d: .22 });
  };
  // cross-dissolve between sets
  E.dissolve = function (t, from, to, { d = .8 } = {}) {
    E.tl.set(to.wrap, { opacity: 0 }, t); E.tl.to(to.wrap, { opacity: 1, duration: d, ease: 'sine.inOut' }, t);
    E.tl.to(from.wrap, { opacity: 0, duration: d, ease: 'sine.inOut' }, t);
    return t + d / 2;
  };

  // ---------------- animation helpers on any element ----------------
  function anim(e) {
    e.in = (t, how = 'fade', d, extra = {}) => {
      if (E.tone === 'sombre' && (how === 'pop' || how === 'stamp')) how = how === 'pop' ? 'fade' : 'rise';
      if (how === 'fade') { gsap.set(e, { opacity: 0 }); E.tl.to(e, Object.assign({ opacity: 1, duration: d || .6, ease: 'sine.out' }, extra), t); }
      if (how === 'pop') { const s0 = gsap.getProperty(e, 'scale') || 1; gsap.set(e, { opacity: 0, scale: s0 * .2 }); E.tl.to(e, Object.assign({ opacity: 1, scale: s0, duration: d || .55, ease: 'back.out(2.4)' }, extra), t); E.sfx(t, 'pop', .45); }
      if (how === 'drop') { // falls from above onto the plane
        const z0 = gsap.getProperty(e, 'z') || 0; const r0 = gsap.getProperty(e, 'rotation') || 0;
        gsap.set(e, { opacity: 0, z: z0 + 900, rotation: r0 - 12 });
        E.tl.to(e, { opacity: 1, duration: .12 }, t);
        E.tl.to(e, Object.assign({ z: z0, rotation: r0, duration: d || .8, ease: 'expo.out' }, extra), t); E.sfx(t + .08, 'drop', .6);
      }
      if (how === 'rise') { gsap.set(e, { opacity: 0, y: '+=60' }); E.tl.to(e, Object.assign({ opacity: 1, y: '-=60', duration: d || .8, ease: 'expo.out' }, extra), t); }
      if (how === 'slide') { gsap.set(e, { opacity: 0, x: '+=260' }); E.tl.to(e, Object.assign({ opacity: 1, x: '-=260', duration: d || .9, ease: 'expo.out' }, extra), t); E.sfx(t, 'slide', .4); }
      if (how === 'slideL') { gsap.set(e, { opacity: 0, x: '-=260' }); E.tl.to(e, Object.assign({ opacity: 1, x: '+=260', duration: d || .9, ease: 'expo.out' }, extra), t); E.sfx(t, 'slide', .4); }
      if (how === 'wipe') { gsap.set(e, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }); E.tl.to(e, Object.assign({ clipPath: 'inset(0 0% 0 0)', duration: d || .7, ease: 'expo.inOut' }, extra), t); }
      if (how === 'stamp') { gsap.set(e, { opacity: 0, scale: 2.4 }); E.tl.to(e, Object.assign({ opacity: 1, scale: 1, duration: d || .28, ease: 'power4.in' }, extra), t); E.sfx(t + .25, 'stamp', .9); E.shake(t + .26, 6); }
      return e;
    };
    e.out = (t, how = 'fade', d = .45) => {
      if (how === 'fade') E.tl.to(e, { opacity: 0, duration: d, ease: 'sine.in' }, t);
      if (how === 'up') E.tl.to(e, { opacity: 0, z: '+=600', duration: d + .2, ease: 'expo.in' }, t);
      if (how === 'shrink') E.tl.to(e, { opacity: 0, scale: .5, duration: d, ease: 'power3.in' }, t);
      return e;
    };
    e.to = (t, props, d = 1, ease = 'power2.inOut') => { E.tl.to(e, Object.assign({ duration: d, ease }, props), t); return e; };
    e.highlight = e.highlight || ((t, dd = .6) => { e.querySelectorAll('.hl').forEach((h, k) => E.tl.to(h, { backgroundSize: '100% 100%', duration: dd, ease: 'power2.inOut' }, t + k * .3)); E.sfx(t, 'marker', .45); return e; });
    return e;
  }
  E.anim = anim;
  E.shake = (t, amp = 8, d = .35) => { if (E.tone === 'sombre') return; const o = { k: 0 }; E.tl.to(o, { k: 1, duration: d, ease: 'none', onUpdate: () => { const a = amp * (1 - o.k); E.view.style.transform = `translate(${Math.sin(o.k * 60) * a}px,${Math.cos(o.k * 47) * a}px)`; } }, t); E.tl.set(E.view, { transform: 'none' }, t + d + .01); };

  // ---------------- building blocks on a set ----------------
  // Vox-style label. s = scale so it stays readable at the camera's distance (1.2 to 2.4 typical).
  E.label = (S, text, { x, y, z = 20, year, dark, big, rot = 0, s = 1 } = {}) => {
    const d = el('div', 'lbl' + (dark ? ' dark' : '') + (big ? ' big' : ''));
    d.innerHTML = text + (year ? `<span class="yr">${year}</span>` : '');
    const e = S.put(d, { x, y, z, rot, scale: s }); gsap.set(e, { opacity: 0 }); return e;
  };
  E.place = (S, html, { x, y, z = 4, size, dark, rot = 0 } = {}) => {
    const d = el('div', 'place' + (dark ? ' dark' : '')); d.innerHTML = html; if (size) d.style.fontSize = size + 'px';
    const e = S.put(d, { x, y, z, rot }); gsap.set(e, { opacity: 0 }); return e;
  };
  E.badge = (S, img, name, { x, y, z = 60, size = 230, pos = '50% 30%' } = {}) => {
    const d = el('div', 'badge', null, { width: size + 'px', height: size + 'px' });
    const disc = el('div', 'disc', d); const i = E.img(img, disc); i.style.objectPosition = pos;
    if (name) el('div', 'name', d).textContent = name;
    const e = S.put(d, { x, y, z }); gsap.set(e, { opacity: 0 }); return e;
  };
  E.print = (S, img, { x, y, z = 10, w = 700, h = 480, rot = 0, bw = false, cap, polaroid = false, pos = '50% 50%' } = {}) => {
    const d = el('div', 'print' + (bw ? ' bw' : '') + (polaroid ? ' polaroid' : ''), null, { width: w + 'px', height: h + 'px' });
    el('div', 'shadow', d); const i = E.img(img, d); i.style.objectPosition = pos; el('div', 'sheen', d);
    if (cap) el('div', 'cap', d).innerHTML = cap;
    const e = S.put(d, { x, y, z, rot }); gsap.set(e, { opacity: 0 }); return e;
  };
  E.doc = (S, html, { x, y, z = 5, w = 1100, h, rot = 0 } = {}) => {
    const d = el('div', 'doc', null, { width: w + 'px', height: h ? h + 'px' : undefined }); d.innerHTML = hl(html);
    const e = S.put(d, { x, y, z, rot }); gsap.set(e, { opacity: 0 }); return e;
  };
  E.stamp = (S, text, { x, y, z = 80, rot = -12, color = '#D7322B', size = 130 } = {}) => {
    const d = el('div', 'stampbox', null, { color, borderColor: color, fontSize: size + 'px' }); d.textContent = text;
    const e = S.put(d, { x, y, z, rot }); gsap.set(e, { opacity: 0 }); return e;
  };

  // ---------------- screen-space layer (not affected by the camera) ----------------
  E.overlay = (html, { x = 0, y = 0, w, cls = '', style = {} } = {}) => {
    const d = el('div', cls, E.screen, Object.assign({ position: 'absolute', left: x + 'px', top: y + 'px', width: w ? w + 'px' : undefined }, style));
    d.innerHTML = hl(html);
    gsap.set(d, { opacity: 0 });
    return anim(d);
  };
  // big kinetic type: words rise out of masks. ==several words== can be highlighted together.
  E.kinetic = (text, { x = 120, y = 380, size = 170, color, stagger = .07, align = 'left', w = 1680, font } = {}) => {
    const d = el('div', 'kin', E.screen, { left: x + 'px', top: y + 'px', width: w + 'px', fontSize: size + 'px', textAlign: align, whiteSpace: 'normal' });
    if (color) d.style.color = color; if (font) d.style.fontFamily = font;
    let on = false; const words = [];
    for (const raw of text.split(' ')) {
      let wd = raw; const starts = wd.startsWith('=='); const ends = wd.endsWith('==') && wd.length > 2;
      wd = wd.replace(/^==/, '').replace(/==$/, '');
      if (starts) on = true; const lit = on || (wd.includes('==')); wd = wd.replace(/==/g, '');
      const m = el('span', 'mask', d); const s = el('span', 'w', m);
      s.innerHTML = lit ? `<span class="hl">${wd}</span>` : wd; d.appendChild(document.createTextNode(' ')); words.push(s);
      if (ends) on = false;
    }
    gsap.set(words, { yPercent: 140 });
    d.in = (t) => { words.forEach((s, k) => E.tl.to(s, { yPercent: 0, duration: .75, ease: 'expo.out' }, t + k * stagger)); E.sfx(t, 'slide', .35); return d; };
    d.out = (t) => { words.forEach((s, k) => E.tl.to(s, { yPercent: -140, duration: .32, ease: 'expo.in' }, t + k * stagger * .3)); E.tl.to(d, { opacity: 0, duration: .15 }, t + .2 + words.length * stagger * .3); return d; };
    d.highlight = (t) => { d.querySelectorAll('.hl').forEach((h, k) => E.tl.to(h, { backgroundSize: '100% 100%', color: '#111', duration: .5, ease: 'power2.inOut' }, t + k * .12)); E.sfx(t, 'marker', .45); return d; };
    return d;
  };
  // darken behind screen text when the set underneath is busy
  E.scrim = (t0, t1, { k = .62 } = {}) => { const d = el('div', '', E.screen, { position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 55% at 50% 50%, rgba(8,10,12,${k}), rgba(8,10,12,${k * .55}))`, opacity: 0 }); E.screen.insertBefore(d, E.screen.firstChild); E.tl.to(d, { opacity: 1, duration: .5 }, t0); E.tl.to(d, { opacity: 0, duration: .5 }, t1); return d; };
  E.count = (node, t, { from = 0, to, d = 1.4, fmt = v => Math.round(v).toLocaleString('en-US'), prefix = '', suffix = '', ease = 'expo.out' }) => {
    const o = { v: from }; const put = () => { node.innerHTML = prefix + fmt(o.v) + suffix; }; put();
    E.tl.to(o, { v: to, duration: d, ease, onUpdate: put }, t); E.sfx(t, 'tick', .3);
    return node;
  };
  E.quote = (text, { who, when, x = 200, y = 300, w = 1520, portrait, size } = {}) => {
    const q = el('div', 'qcard', E.screen, { left: x + 'px', top: y + 'px', width: w + 'px' });
    if (portrait) { q.style.paddingLeft = '300px'; const p = el('div', '', q, { position: 'absolute', left: '50px', top: '50%', marginTop: '-110px', width: '220px', height: '220px', borderRadius: '50%', overflow: 'hidden', border: '7px solid #fff' }); const i = E.img(portrait, p); Object.assign(i.style, { width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.1)' }); }
    const t = el('div', 'q', q); t.innerHTML = '“' + hl(text) + '”'; if (size) t.style.fontSize = size + 'px';
    if (who) el('div', 'who', q).textContent = who; if (when) el('div', 'when', q).textContent = when;
    gsap.set(q, { opacity: 0 }); anim(q);
    q.highlight = (tt) => { q.querySelectorAll('.hl').forEach((h, k) => E.tl.to(h, { backgroundSize: '100% 100%', color: '#111', duration: .55, ease: 'power2.inOut' }, tt + k * .25)); E.sfx(tt, 'marker', .45); return q; };
    return q;
  };
  E.source = (text, t0, t1) => { const s = el('div', 'src', E.ui); s.textContent = text; gsap.set(s, { opacity: 0 }); E.tl.to(s, { opacity: 1, duration: .5 }, t0); E.tl.to(s, { opacity: 0, duration: .4 }, t1); return s; };

  // ---------------- maps ----------------
  let worldP;
  E.world = () => worldP || (worldP = (() => { const p = fetch(E.ROOT + 'node_modules/world-atlas/countries-50m.json').then(r => r.json()); pending.push(p); return p; })());
  E.map = function (S, { scale = 2600, center = [0, 30], w = 9000, h = 6000, projection = 'naturalEarth', paper = true, sea, land } = {}) {
    const wrap = el('div', 'map', S.plane, { position: 'absolute', left: -w / 2 + 'px', top: -h / 2 + 'px', width: w + 'px', height: h + 'px' });
    const s = svg('svg', { width: w, height: h, viewBox: `0 0 ${w} ${h}` }, wrap);
    const proj = (projection === 'mercator' ? d3.geoMercator() : projection === 'orthographic' ? d3.geoOrthographic().rotate([-center[0], -center[1]]) : d3.geoNaturalEarth1()).scale(scale).translate([w / 2, h / 2]);
    if (projection !== 'orthographic') proj.center(center);
    const path = d3.geoPath(proj);
    const seaR = svg('rect', { x: 0, y: 0, width: w, height: h, class: 'sea' }, s); if (sea) seaR.style.fill = sea;
    const gLand = svg('g', {}, s); const gHi = svg('g', {}, s); const gR = svg('g', {}, s); const gTop = svg('g', {}, s);
    if (paper) { el('div', '', wrap, { position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: .28, pointerEvents: 'none', backgroundImage: `url(${E.ROOT}tex/paper_old6.jpg)`, backgroundSize: '100% 100%', filter: 'saturate(.5)' }); el('div', '', wrap, { position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 40% 45% at 50% 50%, rgba(255,255,255,.18), rgba(0,0,0,.06) 100%)' }); }
    const M = { wrap, svg: s, proj, path, countries: {}, gR, gTop, gHi };
    M.pt = ll => { const p = proj(ll); return [p[0] - w / 2, p[1] - h / 2]; };   // lon/lat -> set plane coords
    E.world().then(topo => {
      const fc = topojson.feature(topo, topo.objects.countries);
      for (const f of fc.features) { const p = svg('path', { d: path(f) || '', class: 'land' }, gLand); if (land) p.style.fill = land; M.countries[f.properties.name] = p; }
    });
    // fill a country (world-atlas names, e.g. 'United States of America', 'Nepal', 'United Kingdom')
    M.fill = (t, name, color, d = .8) => { E.world().then(() => { const p = M.countries[name]; if (!p) return console.error('no country ' + name); const c = p.cloneNode(); c.setAttribute('class', 'land'); c.style.fill = color; c.style.stroke = 'rgba(255,255,255,.7)'; c.style.opacity = 0; gHi.appendChild(c); E.tl.to(c, { opacity: 1, duration: d, ease: 'sine.inOut' }, t); }); return M; };
    // great-circle route with glow and an optional travelling plane
    M.route = (t, a, b, { d = 2, color = E.C.red, width = 6, plane = true, arc = 1, dashed = false } = {}) => {
      const interp = d3.geoInterpolate(a, b);
      const pts = d3.range(0, 1.0001, .01).map(k => proj(interp(k)));
      const p0 = pts[0], p1 = pts[pts.length - 1]; const nx = -(p1[1] - p0[1]), ny = p1[0] - p0[0]; const L = Math.hypot(nx, ny) || 1;
      const lifted = pts.map((p, k) => { const s2 = Math.sin(Math.PI * k / (pts.length - 1)) * .08 * arc * L; return [p[0] - nx / L * s2, p[1] - ny / L * s2]; });
      const dStr = 'M' + lifted.map(p => p.map(v => v.toFixed(1)).join(',')).join('L');
      const glow = svg('path', { d: dStr, class: 'route' }, gR); glow.style.stroke = color; glow.style.strokeWidth = width * 3.2; glow.style.opacity = dashed ? 0 : .16;
      const main = svg('path', { d: dStr, class: 'route' }, gR); main.style.stroke = color; main.style.strokeWidth = width;
      const len = main.getTotalLength();
      let pl = null;
      if (dashed) { main.style.strokeDasharray = '16 14'; gsap.set(main, { opacity: 0 }); E.tl.to(main, { opacity: 1, duration: d }, t); }
      else {
        for (const p of [glow, main]) { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; }
        const o = { k: 0 };
        E.tl.to(o, { k: 1, duration: d, ease: 'power2.inOut', onUpdate: () => { const off = len * (1 - o.k); main.style.strokeDashoffset = off; glow.style.strokeDashoffset = off; if (pl) { const q = main.getPointAtLength(o.k * len), q2 = main.getPointAtLength(Math.min(len, o.k * len + 3)); pl.setAttribute('transform', `translate(${q.x},${q.y}) rotate(${Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI}) scale(${width / 2.2})`); } } }, t);
        if (plane) { pl = svg('path', { d: E.PLANE_PATH, fill: '#16191C', opacity: 0 }, gTop); E.tl.to(pl, { opacity: 1, duration: .15 }, t); E.tl.to(pl, { opacity: 0, duration: .3 }, t + d + .2); }
      }
      E.sfx(t, 'draw', .3);
      return main;
    };
    M.dot = (t, ll, { r = 12, color = E.C.ink, ring = true } = {}) => {
      const [x, y] = proj(ll); const g = svg('g', { transform: `translate(${x},${y})` }, gTop);
      const rg = ring ? svg('circle', { r: 0, fill: 'none', stroke: color, 'stroke-width': 3, opacity: .8 }, g) : null;
      const c = svg('circle', { r: 0, fill: color, stroke: '#fff', 'stroke-width': 4 }, g);
      E.tl.to(c, { attr: { r }, duration: .45, ease: 'back.out(3)' }, t);
      if (rg) { E.tl.to(rg, { attr: { r: r * 4 }, opacity: 0, duration: 1.4, ease: 'expo.out' }, t + .1); }
      return g;
    };
    // pulsing area (epicentre, storm, closure zone): radius in plane px
    M.zone = (t, ll, { r = 200, color = E.C.red, d = 1.2, pulses = 3 } = {}) => {
      const [x, y] = proj(ll); const g = svg('g', { transform: `translate(${x},${y})` }, gTop);
      const core = svg('circle', { r: 0, fill: color, opacity: .28 }, g);
      E.tl.to(core, { attr: { r }, duration: d, ease: 'expo.out' }, t);
      for (let k = 0; k < pulses; k++) { const ring = svg('circle', { r: 0, fill: 'none', stroke: color, 'stroke-width': 5, opacity: .9 }, g); E.tl.to(ring, { attr: { r: r * 1.6 }, opacity: 0, duration: 1.6, ease: 'expo.out' }, t + k * .45); }
      return g;
    };
    return M;
  };
  E.PLANE_PATH = 'M-9,0 C-9,-1 -7,-1.4 -5,-1.4 L1,-1.4 L6,-9 L8,-9 L5,-1.4 L9,-1.2 C11,-1 12,-.5 12,0 C12,.5 11,1 9,1.2 L5,1.4 L8,9 L6,9 L1,1.4 L-5,1.4 C-7,1.4 -9,1 -9,0 Z M-8,-1 L-11,-5 L-9.5,-5 L-6,-1 Z M-8,1 L-11,5 L-9.5,5 L-6,1 Z';

  // ---------------- film clip (JPG sequence in assets/clips/<id>/0001.jpg) ----------------
  E.clip = (S, id, { x, y, z = 10, w = 1200, h = 675, fps = 24, frames, style = 'film', rot = 0, start = 0, loop = true } = {}) => {
    const f = el('div', 'film' + (style === 'modern' ? ' modern' : ''), null, { width: w + 'px', height: h + 'px' });
    const win = el('div', 'win', f); const im = el('img', '', win); im.decoding = 'sync'; el('div', 'burn', win);
    const n = frames || 96; const name = k => `${E.ASSETS}clips/${id}/${String(k).padStart(4, '0')}.jpg`;
    im.src = name(1 + start); pending.push(im.decode().catch(() => console.error('clip frame missing ' + id)));
    const e = S ? S.put(f, { x, y, z, rot }) : (E.screen.appendChild(f), Object.assign(f.style, { left: x + 'px', top: y + 'px' }), anim(f));
    gsap.set(e, { opacity: 0 });
    let t0 = null, cur = -1; e.play = t => { t0 = t; return e; };
    E.clips.push({ update(t) { if (t0 == null || t < t0) return null; let k = Math.floor((t - t0) * fps) + start; k = loop ? k % n : Math.min(k, n - 1); if (k === cur) return null; cur = k; im.src = name(k + 1); return im.decode().catch(() => {}); } });
    return e;
  };

  // ---------------- timeline bar (history chapters) ----------------
  E.timeline = ({ from = 1935, to = 2030, labels = [1950, 1975, 2000] } = {}) => {
    const b = el('div', 'tlb', E.ui); el('div', 'line', b); document.body.classList.add('has-tl'); const yrs = el('div', 'yrs', b);
    const W = 1800; const X = yr => (yr - from) / (to - from) * W;
    const s1 = el('span', 'end', yrs); s1.textContent = from; s1.style.left = '0px'; s1.style.transform = 'none';
    const s2 = el('span', 'end', yrs); s2.textContent = to; s2.style.right = '0px'; s2.style.transform = 'none';
    for (const l of labels) { const s = el('span', '', yrs); s.textContent = l; s.style.left = X(l) + 'px'; }
    const mk = el('div', 'mk', b); const ev = el('div', 'ev', b); ev.innerHTML = '<div class="y"></div><div class="t"></div>';
    const evX = yr => Math.max(250, Math.min(1670, 60 + X(yr)));
    gsap.set(mk, { left: 60 + X(from) }); gsap.set(ev, { left: evX(from), opacity: 0 });
    b.show = t => { E.tl.to(b, { opacity: 1, duration: .6 }, t); return b; };
    b.hide = t => { E.tl.to(b, { opacity: 0, duration: .6 }, t); return b; };
    b.go = (t, year, label, d = 1.4) => {
      E.tl.to(mk, { left: 60 + X(year), duration: d, ease: 'power3.inOut' }, t);
      E.tl.to(ev, { opacity: 0, duration: .15 }, t);
      E.tl.set(ev, { left: evX(year), innerHTML: `<div class="y">${year}</div>` + (label ? `<div class="t">${label}</div>` : '') }, t + .16);
      E.tl.to(ev, { opacity: 1, duration: .3 }, t + d * .55);
      E.sfx(t, 'tick', .3); return b;
    };
    b.place = (year, label) => { gsap.set(mk, { left: 60 + X(year) }); gsap.set(ev, { left: evX(year), opacity: 1, innerHTML: `<div class="y">${year}</div>` + (label ? `<div class="t">${label}</div>` : '') }); return b; };
    return b;
  };

  // ---------------- surfaces ----------------
  E.desk = (S, { w = 9000, h = 6000, tone = 'walnut' } = {}) => {
    const filt = { walnut: 'sepia(.85) saturate(1.5) hue-rotate(-12deg) brightness(.42) contrast(1.15)', oak: 'sepia(.6) saturate(1.2) brightness(.62)', slate: 'grayscale(1) brightness(.32) contrast(1.2)' }[tone] || tone;
    const d = el('div', '', S.plane, { position: 'absolute', left: -w / 2 + 'px', top: -h / 2 + 'px', width: w + 'px', height: h + 'px',
      backgroundImage: `url(${E.ROOT}tex/wood_table_seamless.jpg)`, backgroundSize: '10000px auto', backgroundPosition: `${w / 2 - 2500}px ${h / 2 - 1667}px`, filter: filt });
    el('div', '', S.plane, { position: 'absolute', left: -w / 2 + 'px', top: -h / 2 + 'px', width: w + 'px', height: h + 'px', background: 'radial-gradient(ellipse 22% 30% at 50% 50%, rgba(255,210,150,.16), rgba(0,0,0,.35) 100%)' });
    return d;
  };
  E.darkBG = 'radial-gradient(ellipse at 50% 45%, #2a333b, #11161a 75%)';

  // generic ticket / boarding pass. price optional; any fields can be overridden.
  E.ticket = (S, { x, y, z = 4, rot = 0, from = 'LHR', to = 'JFK', flight = 'XX 000', date = '', seat = '', cls = 'ECONOMY', price, color = '#16191C', seller = 'PAID', header = 'BOARDING PASS' } = {}) => {
    const d = el('div', '', null, { width: '640px', height: '250px', display: 'flex', filter: 'drop-shadow(0 16px 20px rgba(0,0,0,.45))' });
    const f = (k, v) => `<div><div style="font:600 12px Inter;color:#888;letter-spacing:.12em">${k}</div>${v}</div>`;
    d.innerHTML = `
      <div style="flex:1;background:#FBFAF6;border-radius:14px 0 0 14px;position:relative;overflow:hidden;font-family:Inter">
        <div style="height:46px;background:#1d2a36;color:#fff;font:800 19px/46px Inter;letter-spacing:.22em;padding-left:26px">${header}</div>
        <div style="padding:16px 26px 0;display:flex;gap:26px;align-items:flex-end">
          <div><div style="font:600 13px Inter;color:#888;letter-spacing:.12em">FROM</div><div style="font:900 58px/1 'Inter Tight';letter-spacing:-.02em">${from}</div></div>
          <div style="font:700 34px/1.2 Inter;color:#9aa;padding-bottom:6px">&#9992;</div>
          <div><div style="font:600 13px Inter;color:#888;letter-spacing:.12em">TO</div><div style="font:900 58px/1 'Inter Tight';letter-spacing:-.02em">${to}</div></div>
        </div>
        <div style="padding:14px 26px 0;display:flex;gap:30px;font:700 18px Inter;color:#333">${f('FLIGHT', flight)}${date ? f('DATE', date) : ''}${seat ? f('SEAT', seat) : ''}${f('CLASS', cls)}</div>
      </div>
      <div style="width:190px;background:#FBFAF6;border-left:3px dashed #cfcac0;border-radius:0 14px 14px 0;display:flex;flex-direction:column;justify-content:center;align-items:center;font-family:Inter">
        <div style="font:700 13px Inter;letter-spacing:.14em;color:#888">${seller}</div>
        ${price != null ? `<div class="pp" style="font:900 50px/1.05 'Inter Tight';letter-spacing:-.03em;color:${color}">$${Number(price).toLocaleString('en-US')}</div>` : ''}
        <div style="margin-top:12px;width:130px;height:34px;background:repeating-linear-gradient(90deg,#222 0 2px,transparent 2px 5px,#222 5px 6px,transparent 6px 9px)"></div>
      </div>`;
    const e = S.put(d, { x, y, z, rot }); gsap.set(e, { opacity: 0 }); return e;
  };
  E.pass = E.ticket;

  // ---------------- illustration kit ----------------
  // Flat, bold pictograms in the house style. All return a DOM element; place with S.put(el, {...})
  // or append to an overlay. Colours default to ink.
  E.ICONS = {
    plane: '<path d="M50 6c4 0 6 4 6 9v24l36 20v9l-36-10v20l10 8v7l-16-4-16 4v-7l10-8V58L8 68v-9l36-20V15c0-5 2-9 6-9z"/>',
    passport: '<rect x="18" y="6" width="64" height="88" rx="8"/><circle cx="50" cy="42" r="16" fill="none" stroke="#fff" stroke-width="5"/><path d="M34 42h32M50 26c-6 5-6 27 0 32M50 26c6 5 6 27 0 32" fill="none" stroke="#fff" stroke-width="4"/><rect x="32" y="70" width="36" height="6" rx="3" fill="#fff"/>',
    suitcase: '<rect x="12" y="30" width="76" height="58" rx="10"/><path d="M36 30V18a6 6 0 016-6h16a6 6 0 016 6v12" fill="none" stroke="currentColor" stroke-width="8"/><rect x="30" y="40" width="7" height="40" rx="3" fill="#fff" opacity=".5"/><rect x="63" y="40" width="7" height="40" rx="3" fill="#fff" opacity=".5"/>',
    briefcase: '<rect x="8" y="30" width="84" height="58" rx="8"/><path d="M36 30v-9a5 5 0 015-5h18a5 5 0 015 5v9" fill="none" stroke="currentColor" stroke-width="8"/><rect x="8" y="52" width="84" height="6" fill="#fff" opacity=".35"/>',
    calendar: '<rect x="10" y="16" width="80" height="76" rx="10"/><rect x="10" y="16" width="80" height="22" rx="10" fill="#fff" opacity=".25"/><rect x="28" y="6" width="8" height="20" rx="4"/><rect x="64" y="6" width="8" height="20" rx="4"/><g fill="#fff"><rect x="22" y="48" width="12" height="10" rx="2"/><rect x="44" y="48" width="12" height="10" rx="2"/><rect x="66" y="48" width="12" height="10" rx="2"/><rect x="22" y="68" width="12" height="10" rx="2"/><rect x="44" y="68" width="12" height="10" rx="2"/></g>',
    clock: '<circle cx="50" cy="50" r="42"/><path d="M50 24v28l18 12" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
    globe: '<circle cx="50" cy="50" r="42"/><g fill="none" stroke="#fff" stroke-width="4"><ellipse cx="50" cy="50" rx="18" ry="42"/><path d="M8 50h84M14 30h72M14 70h72"/></g>',
    pin: '<path d="M50 94S16 58 16 36a34 34 0 0168 0c0 22-34 58-34 58z"/><circle cx="50" cy="36" r="13" fill="#fff"/>',
    warning: '<path d="M50 8l44 80H6z"/><rect x="45" y="36" width="10" height="28" rx="4" fill="#fff"/><circle cx="50" cy="75" r="6" fill="#fff"/>',
    money: '<rect x="6" y="24" width="88" height="52" rx="8"/><circle cx="50" cy="50" r="15" fill="#fff" opacity=".85"/><text x="50" y="58" text-anchor="middle" font-family="Inter" font-weight="900" font-size="24" fill="currentColor">$</text>',
    ticket: '<path d="M6 28h88v14a8 8 0 000 16v14H6V58a8 8 0 000-16z"/><path d="M64 30v40" stroke="#fff" stroke-width="3" stroke-dasharray="5 5"/>',
    hotel: '<rect x="16" y="14" width="68" height="80" rx="4"/><g fill="#fff"><rect x="26" y="26" width="12" height="12"/><rect x="44" y="26" width="12" height="12"/><rect x="62" y="26" width="12" height="12"/><rect x="26" y="46" width="12" height="12"/><rect x="44" y="46" width="12" height="12"/><rect x="62" y="46" width="12" height="12"/><rect x="42" y="70" width="16" height="24"/></g>',
    train: '<rect x="18" y="8" width="64" height="70" rx="14"/><rect x="28" y="20" width="44" height="22" rx="4" fill="#fff"/><circle cx="34" cy="60" r="6" fill="#fff"/><circle cx="66" cy="60" r="6" fill="#fff"/><path d="M30 78l-10 14M70 78l10 14" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>',
    ship: '<path d="M10 62h80l-12 26H22z"/><rect x="28" y="36" width="44" height="22"/><rect x="44" y="16" width="10" height="20"/><path d="M4 94c10-6 18-6 24 0s14 6 24 0 18-6 24 0 14 6 20 0" fill="none" stroke="currentColor" stroke-width="4"/>',
    mountain: '<path d="M4 90L36 30l16 26 12-18 32 52z"/><path d="M36 30l8 14-8 6-8-6z" fill="#fff" opacity=".8"/>',
    wave: '<path d="M6 70c14-30 34-44 58-38-12 6-16 18-10 28 8-8 22-10 38-2v32H6z"/>',
    fire: '<path d="M50 6c6 18 28 28 28 54a28 28 0 01-56 0c0-16 10-22 12-34 6 8 6 16 14 20-2-16 0-28 2-40z"/>',
    storm: '<path d="M26 60a20 20 0 010-40 26 26 0 0150 6 17 17 0 010 34z"/><path d="M52 58l-12 20h12l-8 18 22-26H54l8-12z" fill="#FFDD00"/>',
    quake: '<path d="M4 50h18l8-22 12 44 10-36 8 26 6-12h30" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>',
    gavel: '<rect x="44" y="10" width="40" height="22" rx="4" transform="rotate(35 64 21)"/><rect x="18" y="46" width="12" height="46" rx="4" transform="rotate(-55 24 69)"/><rect x="12" y="84" width="46" height="10" rx="3"/>',
    bank: '<path d="M8 36L50 10l42 26z"/><g><rect x="18" y="42" width="10" height="36"/><rect x="38" y="42" width="10" height="36"/><rect x="58" y="42" width="10" height="36"/><rect x="76" y="42" width="8" height="36"/></g><rect x="8" y="82" width="84" height="10"/>',
    person: '<circle cx="50" cy="20" r="14"/><path d="M26 44q24-10 48 0l-5 50H57l-2-28h-10l-2 28H31z"/>',
    fingerprint: '<g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M30 80c-6-10-8-22-6-34a26 26 0 0152 4c0 10 0 20-4 30"/><path d="M40 86c-6-12-8-24-6-36a16 16 0 0132 2c1 10-1 20-4 30"/><path d="M52 90c-4-12-6-24-4-38"/></g>'
  };
  E.icon = (name, { size = 120, color = '#16191C' } = {}) => {
    const d = el('div', 'icon', null, { width: size + 'px', height: size + 'px', color });
    d.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}" fill="currentColor" style="overflow:visible;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))">${E.ICONS[name] || E.ICONS.pin}</svg>`;
    return d;
  };
  // pictogram person with a prop: 'plain' | 'suitcase' | 'briefcase' | 'child'
  E.person = ({ prop = 'plain', color = '#6b757c', size = 220 } = {}) => {
    const props = {
      plain: '',
      suitcase: '<rect x="70" y="98" width="26" height="40" rx="5" fill="#E17D00"/><rect x="77" y="90" width="12" height="10" rx="2" fill="none" stroke="#E17D00" stroke-width="3"/>',
      briefcase: '<rect x="68" y="104" width="30" height="24" rx="3" fill="#16191C"/><rect x="77" y="98" width="12" height="8" rx="2" fill="none" stroke="#16191C" stroke-width="3"/>',
      child: '<g transform="translate(78 92) scale(.5)"><circle cx="20" cy="18" r="14" fill="currentColor"/><path d="M0 40q20-8 40 0l-5 50H5z" fill="currentColor"/></g>'
    };
    const d = el('div', 'person', null, { width: size * .6 + 'px', height: size + 'px', color });
    d.innerHTML = `<svg viewBox="0 0 100 170" width="${size * .6}" height="${size}" style="overflow:visible"><circle cx="50" cy="22" r="18" fill="currentColor"/><path d="M22 48 Q50 38 78 48 L72 110 L60 110 L58 168 L42 168 L40 110 L28 110 Z" fill="currentColor"/>${props[prop] || ''}</svg>`;
    return d;
  };
  // a chunky seat (front view) for "the seat itself" moments
  E.seatIcon = (color = '#7FB800', size = 170) => { const d = el('div', 'seaticon'); d.innerHTML = `<svg width="${size}" height="${size * 1.12}" viewBox="0 0 150 170"><rect x="20" y="0" width="110" height="120" rx="22" fill="${color}"/><rect x="20" y="0" width="110" height="40" rx="22" fill="#fff" opacity=".12"/><rect x="0" y="100" width="150" height="46" rx="16" fill="${color}"/><rect x="10" y="146" width="16" height="24" fill="${color}"/><rect x="124" y="146" width="16" height="24" fill="${color}"/></svg>`; return d; };
  // grid of people for "N in 100" statistics; returns { el, figs }
  E.pictogram = ({ n = 100, cols = 10, size = 60, color = '#6b757c' } = {}) => {
    const wrap = el('div', '', null, { display: 'grid', gridTemplateColumns: `repeat(${cols}, ${size * .6}px)`, gap: `${size * .12}px ${size * .18}px` });
    const figs = []; for (let k = 0; k < n; k++) { const p = E.person({ size, color }); wrap.appendChild(p); figs.push(p); }
    return { el: wrap, figs };
  };

  // ---------------- 3D object kit: top-down aircraft with seats ----------------
  // 30 rows x 6 (ABC | DEF). Nose at left. Seats: AC.seats[i], i = row * 6 + col.
  let acCount = 0;
  E.aircraft = (S, { x = 0, y = 0, z = 0, rows = 30, scale = 1 } = {}) => {
    const L = 2700, FW = 420;
    const d = el('div', 'cabin', null, { width: L + 'px', height: '1500px' });
    const s = svg('svg', { width: L, height: 1500, viewBox: `0 -750 ${L} 1500` }, d); s.style.overflow = 'visible';
    const defs = svg('defs', {}, s);
    const uid = 'ac' + (acCount++);
    const lg = svg('linearGradient', { id: uid + 'h', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [['0', '#d9dde0'], ['.18', '#ffffff'], ['.5', '#f7f8f8'], ['.82', '#ffffff'], ['1', '#cfd4d8']].forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, lg));
    const wg = svg('linearGradient', { id: uid + 'w', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    [['0', '#e6e9ec'], ['1', '#c9cfd4']].forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, wg));
    const sh = svg('filter', { id: uid + 's', x: '-20%', y: '-40%', width: '140%', height: '180%' }, defs);
    svg('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: 26 }, sh); svg('feOffset', { dx: 30, dy: 50, result: 'b' }, sh);
    const fc = svg('feComponentTransfer', {}, sh); svg('feFuncA', { type: 'linear', slope: .35 }, fc);
    const fm = svg('feMerge', {}, sh); svg('feMergeNode', {}, fm); svg('feMergeNode', { in: 'SourceGraphic' }, fm);
    const g = svg('g', { filter: `url(#${uid}s)` }, s);
    const wing = (sgn) => `M1020,${sgn * 196} L1520,${sgn * 720} L1640,${sgn * 720} L1450,${sgn * 196} Z`;
    for (const sg of [-1, 1]) svg('path', { d: wing(sg), fill: `url(#${uid}w)`, stroke: '#9aa3aa', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    for (const sgn of [-1, 1]) { svg('rect', { x: 1120, y: sgn * 430 - 36, width: 250, height: 72, rx: 34, fill: '#d7dce0', stroke: '#8f989f', 'stroke-width': 3 }, g); svg('rect', { x: 1110, y: sgn * 430 - 30, width: 26, height: 60, rx: 10, fill: '#6b757c' }, g); }
    const stab = (sgn) => `M2330,${sgn * 60} L2540,${sgn * 300} L2610,${sgn * 300} L2500,${sgn * 50} Z`;
    for (const sg of [-1, 1]) svg('path', { d: stab(sg), fill: `url(#${uid}w)`, stroke: '#9aa3aa', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    svg('path', { d: `M20,0 C30,-120 150,-${FW / 2} 330,-${FW / 2} L2150,-${FW / 2} C2380,-${FW / 2} 2560,-60 2720,-12 L2720,12 C2560,60 2380,${FW / 2} 2150,${FW / 2} L330,${FW / 2} C150,${FW / 2} 30,120 20,0 Z`, fill: `url(#${uid}h)`, stroke: '#a0a8ae', 'stroke-width': 3 }, g);
    svg('path', { d: 'M2300,-8 L2700,-3 L2700,3 L2300,8 Z', fill: '#b9c0c6' }, g);
    svg('path', { d: 'M92,-52 Q70,0 92,52 L128,40 Q114,0 128,-40 Z', fill: '#2f3a42' }, g);
    svg('rect', { x: 330, y: -FW / 2 + 26, width: 1990, height: FW - 52, rx: 16, fill: '#EEF0F1' }, g);
    svg('rect', { x: 330, y: -14, width: 1990, height: 28, fill: '#E1E5E8' }, g);
    const seats = []; const pitch = 64, x0 = 360, sw = 50, shH = 48;
    const colY = [-176, -124, -72, 24, 76, 128];
    const gS = svg('g', {}, g); const gT = svg('g', {}, s);
    for (let r = 0; r < rows; r++) for (let c = 0; c < 6; c++) {
      const sx = x0 + r * pitch, sy = colY[c];
      const seat = svg('g', { transform: `translate(${sx},${sy})` }, gS);
      const base = svg('rect', { x: 0, y: 0, width: sw, height: shH, rx: 10, fill: '#C9CED3' }, seat);
      const back = svg('rect', { x: sw - 14, y: 2, width: 14, height: shH - 4, rx: 6, fill: '#AEB5BB' }, seat);
      svg('rect', { x: 4, y: 4, width: sw - 22, height: shH - 8, rx: 6, fill: 'rgba(255,255,255,.18)' }, seat);
      seat.base = base; seat.back = back; seat.cx = sx + sw / 2; seat.cy = sy + shH / 2; seats.push(seat);
    }
    const e = S.put(d, { x, y, z, scale });
    e.seats = seats; e.gT = gT; e.L = L;
    e.seatXY = i => { const st = seats[i]; return [x + (st.cx - L / 2) * scale, y + st.cy * scale]; };   // seat centre in set coords
    const shade = (c, k) => gsap.utils.interpolate(c, '#000000', k);
    e.paint = (t, list, color, { stagger = 0, d = .3 } = {}) => { list.forEach((i, k) => { const c = typeof color === 'function' ? color(i, k) : color; E.tl.to(seats[i].base, { attr: { fill: c }, duration: d }, t + k * stagger); E.tl.to(seats[i].back, { attr: { fill: shade(c, .22) }, duration: d }, t + k * stagger); }); return t + list.length * stagger + d; };
    e.setColor = (list, color) => list.forEach((i, k) => { const c = typeof color === 'function' ? color(i, k) : color; seats[i].base.setAttribute('fill', c); seats[i].back.setAttribute('fill', shade(c, .22)); });
    e.tag = (t, i, text, { color = '#16191C', size = 34, hide } = {}) => {
      const st = seats[i]; const g2 = svg('g', { transform: `translate(${st.cx},${st.cy - 34})`, opacity: 0 }, gT);
      const wv = text.length * size * .6 + 30;
      svg('rect', { x: -wv / 2, y: -size - 22, width: wv, height: size + 20, rx: 8, fill: color }, g2);
      svg('path', { d: 'M-10,-3 L0,10 L10,-3 Z', fill: color }, g2);
      const tx = svg('text', { 'text-anchor': 'middle', y: -14, 'font-family': 'Inter', 'font-weight': 800, 'font-size': size, fill: '#fff' }, g2); tx.textContent = text;
      gsap.set(g2, { scale: .2, transformOrigin: '0px 0px' });
      E.tl.to(g2, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2.2)' }, t);
      if (hide != null) E.tl.to(g2, { opacity: 0, scale: .6, duration: .3 }, hide);
      E.sfx(t, 'pop', .3); return g2;
    };
    return e;
  };

  // ---------------- brand ----------------
  // the page's logo from its profile (brand.json logo.light on dark, logo.dark on light); no logo file = the handle as a text mark;
  // presence "none" = nothing drawn
  E.logo = (parent, { x, y, h = 48, white = false } = {}) => {
    const B = E.BRAND || {}, f = B.logo && (white ? B.logo.light : B.logo.dark);
    let i;
    if (B.presence === 'none') i = el('div', '', parent);
    else if (f) i = E.img(E.PROJECT + f, parent);
    else { i = el('div', '', parent, { font: `800 ${h * .8}px/1 'Inter Tight'`, color: white ? '#fff' : (E.C.ink || '#16191C'), whiteSpace: 'nowrap' }); i.textContent = B.handle || B.name || ''; }
    Object.assign(i.style, { position: 'absolute', left: x + 'px', top: y + 'px', height: h + 'px' });
    gsap.set(i, { opacity: 0 }); return anim(i);
  };
  // standard end card on its own dark set: title, credit, sources, music credit, logo
  E.endCard = (t, { title, credit = 'Research, script, animation and edit: Claude', sources = '', music = '', d = 5 } = {}) => {
    // a full-screen backdrop in the screen layer, above anything the chapter left on screen
    const S = el('div', '', E.screen, { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 40%, #1d242a, #0a0d0f 80%)', opacity: 0 });
    E.tl.to(S, { opacity: 1, duration: .8, ease: 'sine.inOut' }, t);
    const box = E.overlay(`<div style="width:1920px;text-align:center">
       <div style="font:900 84px/1 'Inter Tight';letter-spacing:-.03em;color:#fff">${hl(title)}</div>
       <div style="margin-top:34px;font:700 30px Inter;color:rgba(255,255,255,.9)">${credit}</div>
       <div style="margin:26px auto 0;width:1400px;font:500 21px/1.55 Inter;color:rgba(255,255,255,.6)">${sources}${music ? '<br>' + music : ''}</div></div>`, { x: 0, y: 340 });
    box.in(t + .4, 'rise'); box.highlight(t + 1.2);
    E.logo(E.screen, { x: 902, y: 800, h: 48, white: true }).in(t + 1.4, 'fade', .8);
    const black = el('div', '', E.ui, { position: 'absolute', inset: 0, background: '#000', opacity: 0 });
    E.tl.to(black, { opacity: 1, duration: 1 }, t + d - 1);
    return S;
  };
})();
