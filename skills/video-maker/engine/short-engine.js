// Short engine, shared by every page.html (new_short.mjs copies it to build/). Every frame is a pure function of time:
// renderAt(t) draws one frame at the canvas size (1080x1920 vertical, 1920x1080 horizontal); render_short.mjs steps t at 30 fps. Nothing may depend on wall-clock time, timers, CSS animation or Math.random.
// The page defines CAP_Y, IMG, END, RTL and optionally LOOK ('social', the default: hard cuts, punch-ins, big word-by-word captions; 'pro': crossfades, calm subtitles) before loading this file, then its scenes, sEnd, buildFx and setup(), then calls startShort(setup).
// Colours, fonts, logo, handle and CTA come from the project's brand.json (BR); the palette names below are filled from it at start.

const c = document.getElementById('c'), W = c.width, H = c.height, WIDE = W > H, FPS = 30;
const PRO = typeof LOOK !== 'undefined' && LOOK === 'pro', XF = PRO ? .45 : 0;   // XF: crossfade length between scenes in the pro look
let ctx = c.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pr = (t, a, d) => clamp((t - a) / d, 0, 1), lerp = (a, b, p) => a + (b - a) * p;
const eo = x => 1 - Math.pow(1 - x, 3), eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eob = x => { const k = 1.7; return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };   // overshoot
const cut = x => x - .04;   // cuts sit just before their word
const cache = new Map();
const load = u => { if (!cache.has(u)) cache.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i)); i.onerror = () => no(new Error('missing ' + u)); i.src = u; })); return cache.get(u); };
let WD, BR, IM = {}, T = {}, SC = [], CAPS = [], SHAKES = [], NOCAP = [], MAN = {}, DUR = 0;
let ACCENT, ACCENT2, ALERT, HIGHLIGHT, INK, PAPER, GREY, PANEL;
const Wt = (w, n = 0) => { const h = WD.words.filter(x => x.w === w); if (!h[n]) throw new Error('no word ' + w + ' #' + n + ' in words.json'); return h[n].s; };   // start time of the n-th occurrence of a spoken word

// ---------- drawing helpers ----------
function cover(im, x, y, w, h, fx = .5, fy = .5, z = 1) {   // fill a box with an image, focus point fx/fy (0..1), zoom z
  const r = Math.max(w / im.width, h / im.height) * z, iw = im.width * r, ih = im.height * r;
  const ix = x + clamp(w / 2 - fx * iw, w - iw, 0), iy = y + clamp(h / 2 - fy * ih, h - ih, 0);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(im, ix, iy, iw, ih); ctx.restore();
}
// layout log for `render_short.mjs <slug> layout`: text, filled boxes and the logo record their screen boxes while LAYOUT is an array
let LAYOUT = null;
function lbox(kind, x, y, w, h, extra = {}) {
  if (!LAYOUT || ctx.globalAlpha < 0.6) return;
  const m = ctx.getTransform(), p = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  LAYOUT.push({ kind, x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0, ...extra });
}
function rr(x, y, w, h, r, fill, stroke, lw = 4) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); lbox('card', x, y, w, h); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
const OUTLINE = 8;   // text outline lineWidth: half sits under the fill, so the visible outline is 4 px; a soft shadow keeps text readable on photos
const font = o => `${o.italic ? 'italic ' : ''}${o.weight || 700} ${o.size || 60}px ${o.font || (RTL ? 'Arabic' : 'Head')}`;
function text(s, x, y, o = {}) {
  ctx.save(); ctx.font = font(o); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = (o.track || 0) + 'px'; if (RTL) ctx.direction = 'rtl';
  if (o.stroke) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 3; ctx.lineJoin = 'round'; ctx.lineWidth = Math.min(o.stroke, OUTLINE); ctx.strokeStyle = o.strokeColor || INK; ctx.strokeText(s, x, y); ctx.restore(); }
  if (LAYOUT) { const m = ctx.measureText(s), w = m.width, al = ctx.textAlign, x0 = al === 'center' ? x - w / 2 : (al === 'right' || (al === 'start' && RTL)) ? x - w : x; lbox('text', x0, y - m.actualBoundingBoxAscent, w, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, { s, cap: !!o.cap }); }
  ctx.fillStyle = o.color || '#fff'; ctx.fillText(s, x, y); ctx.restore();
}
function measure(s, o = {}) { ctx.save(); ctx.font = font(o); ctx.letterSpacing = (o.track || 0) + 'px'; const w = ctx.measureText(s).width; ctx.restore(); return w; }
function pill(s, x, y, o = {}) {   // rounded label; align left/right/center on x
  const pad = o.pad || 26, h = o.h || (o.size || 40) * 1.75, w = measure(s, o) + pad * 2, x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  rr(x0, y - h / 2, w, h, h / 2, o.bg || ACCENT); text(s, x0 + w / 2, y + (o.dy ?? 2), { ...o, align: 'center', color: o.color || INK }); return w;
}
function shadow(b = 40, col = 'rgba(0,0,0,.35)', oy = 12) { ctx.shadowColor = col; ctx.shadowBlur = b; ctx.shadowOffsetY = oy; }
function headline(s, x, y, t0, t, o = {}) {   // big stroked word that lands on its word (scale overshoot), optional pill background
  if (t < t0) return; const p = eob(pr(t, t0, .28)); ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(lerp(o.from ?? 1.8, 1, p), lerp(o.from ?? 1.8, 1, p)); ctx.globalAlpha = pr(t, t0, .07);
  if (o.bg) { const w = measure(s, o) + (o.size || 100) * .8; ctx.save(); shadow(30, 'rgba(0,0,0,.4)', 10); rr(-w / 2, -(o.size || 100) * .75, w, (o.size || 100) * 1.5, 30, o.bg); ctx.restore(); text(s, 0, (o.size || 100) * .06, { ...o, color: o.color || INK }); }
  else text(s, 0, 0, { stroke: OUTLINE, ...o });
  ctx.restore();
}
function counter(v0, v1, t0, t1, t, x, y, o = {}) {   // a number rolling up to its value, with a bump when it lands
  const land = t1, v = lerp(v0, v1, eo(pr(t, t0, land - t0))), bump = t >= land ? 1 + .1 * Math.sin(Math.PI * pr(t, land, .3)) : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(bump, bump); text((o.fmt || (n => Math.round(n).toLocaleString('en-US')))(v), 0, 0, { size: 180, stroke: OUTLINE, ...o }); ctx.restore();
}
function stamp(cx, cy, s, size, col, t0, t, rot = -.15) {   // "RECORD", "x2": slams in, rotated
  if (t < t0) return; const p = eob(pr(t, t0, .28)), sc = lerp(2.2, 1, p);
  ctx.save(); ctx.globalAlpha = pr(t, t0, .07); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
  const w = measure(s, { size }) + size * 1.1, h = size * 1.6;
  ctx.save(); shadow(30, 'rgba(0,0,0,.45)', 10); rr(-w / 2, -h / 2, w, h, 18, col); ctx.restore();
  rr(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 12, null, 'rgba(255,255,255,.9)', 6); text(s, 0, size * .07, { size, color: '#fff' }); ctx.restore();
}
function circleImg(im, x, y, r, border = 8) {
  ctx.save(); shadow(24, 'rgba(0,0,0,.4)', 8); ctx.beginPath(); ctx.arc(x, y, r + border, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.drawImage(im, x - r, y - r, r * 2, r * 2); ctx.restore();
}
function credit(s, dark = false, y = WIDE ? Math.round(H * .95) - 14 : 1392) { text(s, WIDE ? Math.round(W * .05) : 40, y, { font: 'Label', weight: 500, size: 18, color: dark ? 'rgba(14,17,22,.55)' : 'rgba(255,255,255,.7)', align: 'left' }); }
function shake(t) { let x = 0, y = 0; for (const [a, amp, d] of SHAKES) if (t >= a && t < a + d) { const p = 1 - (t - a) / d; x += amp * p * Math.sin((t - a) * 95); y += amp * p * Math.cos((t - a) * 77); } return [x, y]; }
async function clip(name, t, a, speed = 1, pingpong = true) {   // a frame of assets/frames/<name>/ (cut with frames_short.py), looping
  const count = MAN[name]; if (!count) throw new Error('no frames for clip ' + name + ' (run frames_short.py)');
  let k = Math.floor((t - a) * FPS * speed); if (pingpong) { const m = k % (2 * count - 2); k = m < count ? m : 2 * count - 2 - m; } else k %= count;
  return load(`../../assets/frames/${name}/${String(k + 1).padStart(4, '0')}.jpg`);
}

// ---------- pro look helpers: calm entrances (fade and a short rise), clean type, simple charts ----------
const rise = (t, t0, d = .6) => eo(pr(t, t0, d));
function title(s, x, y, t0, t, o = {}) {   // clean headline: fades in and rises 24 px, no outline
  if (t < t0) return; const p = rise(t, t0, o.d || .6);
  ctx.save(); ctx.globalAlpha = p * (o.alpha ?? 1); text(s, x, y + 24 * (1 - p), { weight: 700, size: WIDE ? 84 : 92, color: INK, align: 'left', ...o }); ctx.restore();
}
function kicker(s, x, y, t0, t, o = {}) {   // small uppercase label above a title, with an accent rule
  if (t < t0) return; const p = rise(t, t0, .5), al = o.align || 'left', w = measure(s.toUpperCase(), { font: 'Label', weight: 700, size: o.size || 30, track: 3 });
  ctx.save(); ctx.globalAlpha = p; const x0 = al === 'center' ? x - w / 2 : x;
  rr(x0, y - (o.size || 30) * 1.25, 64 * p, 6, 3, o.rule || ACCENT);
  text(s.toUpperCase(), x, y, { font: 'Label', weight: 700, size: o.size || 30, track: 3, color: o.color || GREY, align: al }); ctx.restore();
}
function lowerThird(name, role, t0, t1, t, o = {}) {   // name bar, bottom left; slides in and out
  if (t < t0 || t > t1 + .5) return; const p = rise(t, t0, .5) * (1 - pr(t, t1, .4));
  const x = WIDE ? W * .05 : 60, y = o.y || (WIDE ? H * .74 : 1180), nw = measure(name, { weight: 700, size: 50 }), rw = measure(role, { font: 'Label', weight: 500, size: 32 }), w = Math.max(nw, rw) + 72;
  ctx.save(); ctx.globalAlpha = p; ctx.translate(-40 * (1 - p), 0);
  rr(x, y, w, 140, 10, 'rgba(255,255,255,.96)'); rr(x, y, 10, 140, 4, ACCENT);
  text(name, x + 40, y + 50, { weight: 700, size: 50, color: INK, align: 'left' }); text(role, x + 40, y + 102, { font: 'Label', weight: 500, size: 32, color: GREY, align: 'left' }); ctx.restore();
}
function bars(rows, x, y, w, t0, t, o = {}) {   // horizontal bar chart: rows = [[label, value], ...]; bars grow in turn; o.hi = index to highlight, o.fmt formats values
  const max = o.max || Math.max(...rows.map(r => r[1])), bh = o.bh || 54, gap = o.gap || 34, lw = o.labelW || w * .3, fmt = o.fmt || (v => Math.round(v).toLocaleString('en-US'));
  rows.forEach(([lab, v], i) => {
    const a = t0 + i * (o.step ?? .18), p = eio(pr(t, a, .9)); if (t < a) return; const yy = y + i * (bh + gap), bw = (w - lw - 160) * v / max * p;
    ctx.save(); ctx.globalAlpha = pr(t, a, .25);
    text(lab, x + lw - 24, yy + bh / 2, { font: 'Label', weight: 600, size: o.size || 34, color: o.ink || INK, align: 'right' });
    rr(x + lw, yy, Math.max(bw, 2), bh, 8, i === o.hi ? (o.hiColor || ACCENT) : (o.barColor || 'rgba(14,17,22,.18)'));
    text(fmt(v * p), x + lw + bw + 20, yy + bh / 2 + 2, { weight: 700, size: o.size || 34, color: o.ink || INK, align: 'left' }); ctx.restore();
  });
}
function statCard(value, label, x, y, w, h, t0, t, o = {}) {   // big number counting up on a card, label under it
  if (t < t0) return; const p = rise(t, t0, .6), v = typeof value === 'number' ? lerp(o.from || 0, value, eo(pr(t, t0 + .1, o.count || 1.1))) : value;
  ctx.save(); ctx.globalAlpha = p; ctx.translate(0, 30 * (1 - p));
  ctx.save(); shadow(40, 'rgba(14,17,22,.12)', 14); rr(x, y, w, h, 18, o.bg || '#fff'); ctx.restore(); rr(x, y, w, 8, 4, o.rule || ACCENT);
  text(typeof v === 'number' ? (o.fmt || (n => Math.round(n).toLocaleString('en-US')))(v) : v, x + w / 2, y + h * .44, { weight: 700, size: o.size || 110, color: o.color || INK });
  text(label, x + w / 2, y + h * .78, { font: 'Label', weight: 500, size: o.labelSize || 32, color: GREY }); ctx.restore();
}
function bullets(items, x, y, t0, step, t, o = {}) {   // list that reveals one line at a time, each with an accent dot
  items.forEach((s, i) => {
    const a = t0 + i * step; if (t < a) return; const p = rise(t, a, .5), yy = y + i * (o.lh || 96);
    ctx.save(); ctx.globalAlpha = p; ctx.translate(30 * (1 - p), 0);
    ctx.beginPath(); ctx.arc(x + 12, yy, 11, 0, 7); ctx.fillStyle = o.dot || ACCENT; ctx.fill();
    text(s, x + 48, yy + 2, { font: 'Label', weight: 500, size: o.size || 44, color: o.color || INK, align: 'left' }); ctx.restore();
  });
}
function scrim(dir = 'left', a = .7, col = '14,17,22') {   // dark gradient so text reads on a photo
  const g = dir === 'left' ? ctx.createLinearGradient(0, 0, W * .75, 0) : ctx.createLinearGradient(0, H, 0, H * .35);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

// ---------- motion helpers: springs, type that rises out of a mask, rolling digits, shapes and wipes, a 3D camera over a large board ----------
// Motion blur for every look: set MBLUR (sub-frames per frame, 4 to 8) on the page; SHUTTER is the share of a frame the shutter stays open.
const spring = (p, k = 9, z = 5.5) => p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-z * p) * Math.cos(k * p);   // overshoots about 15%, then settles
const pop = (t, t0, d = .7) => spring(pr(t, t0, d));
function kinetic(words, x, y, t0, t, o = {}) {   // a line whose words rise out of a mask one after another, sharpening as they land; returns its width
  const ws = typeof words === 'string' ? words.split(' ') : words, size = o.size || 96, f = { font: o.font || 'Head', weight: o.weight || 700, size, italic: o.italic }, gap = size * (o.gap ?? .26);
  const wid = ws.map(w => measure(w, f)), total = wid.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  ws.forEach((w, i) => {
    const a = t0 + i * (o.step ?? .09), p = eo(pr(t, a, o.d || .55)), out = o.out != null ? eio(pr(t, o.out + i * .04, .35)) : 0;
    if (t >= a && out < 1) {
      const lay = LAYOUT; if (p < 1 || out > 0) LAYOUT = null;   // the layout check sees words once they have landed
      ctx.save();
      if (o.mask !== false) { ctx.beginPath(); ctx.rect(cx - size, y - size * .95, wid[i] + size * 2, size * 1.35); ctx.clip(); }
      ctx.globalAlpha = (o.mask === false ? p : 1) * (1 - out); const b = 10 * (1 - p) + 12 * out; if (b > .3) ctx.filter = `blur(${b.toFixed(1)}px)`;
      text(w, cx, y + size * (o.mask === false ? .25 : 1.05) * (1 - p) - size * .9 * out, { ...f, color: (o.colors && o.colors[i]) || o.color || INK, align: 'left' });
      ctx.restore(); LAYOUT = lay;
    }
    cx += wid[i] + gap;
  });
  return total;
}
function roll(v, x, y, o = {}) {   // odometer number: each digit is a wheel that turns as the one to its right rolls over; leading digits appear as the number grows; o.to is the final value that sets the layout
  const dec = o.dec || 0, to = o.to ?? v, s = (o.pre || '') + to.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (o.post || '');
  const size = o.size || 120, f = { font: o.font || 'Head', weight: o.weight || 700, size }, dw = measure('0', f) * 1.02, col = o.color || INK;
  const V = Math.round(Math.abs(v) * Math.pow(10, dec) * 1e4) / 1e4, vel = Math.abs(o.vel || 0) * Math.pow(10, dec);   // value and speed in units of the last digit
  const ch = [...s], cw = ch.map(c => /\d/.test(c) ? dw : measure(c, f)), nd = (s.match(/\d/g) || []).length;
  let di = 0; const cols = ch.map(c => { if (!/\d/.test(c)) return null; const place = Math.pow(10, nd - 1 - di++); return { place, show: place === 1 || place <= Math.pow(10, dec) ? 1 : clamp((V - place * .9) / (place * .1), 0, 1) }; });
  const lead = []; let k = ch.findIndex(c => /\d/.test(c)), hid = 0;   // digits and commas in front of the number fade and close up until it reaches them
  for (let i = k; i >= 0 && i < ch.length; i++) { const sh = cols[i] ? cols[i].show : (cols[i - 1] ? cols[i - 1].show : 1); if (sh >= 1) break; lead[i] = sh; hid += cw[i] * (1 - sh); }
  const total = cw.reduce((a, b) => a + b, 0) - hid;
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  ctx.save(); ctx.beginPath(); ctx.rect(cx - 10, y - size * .62, total + 20, size * 1.2); ctx.clip();
  ch.forEach((c, i) => {
    const sh = lead[i] ?? 1, wv = cw[i] * sh;
    if (sh > .01) {
      ctx.save(); ctx.globalAlpha = sh;
      if (cols[i]) {
        const { place } = cols[i], rest = V % place, turn = place === 1 ? rest % 1 : clamp(rest - (place - 1), 0, 1);
        const pos = Math.floor(V / place) % 10 + (place === 1 ? 0 : turn), base = Math.floor(pos + 1e-6), fr = pos - base, speed = vel / place;
        if (speed > 14) { ctx.filter = `blur(${Math.min(5, speed / 40).toFixed(1)}px)`; text(String(base % 10), cx + wv / 2, y, { ...f, color: col }); }
        else for (const [d, dy] of [[base, -fr], [base + 1, 1 - fr]]) text(String(d % 10), cx + wv / 2, y + dy * size * 1.05, { ...f, color: col });
      } else text(c, cx + wv / 2, y, { ...f, color: o.sepColor || col });
      ctx.restore();
    }
    cx += wv;
  });
  ctx.restore(); return total;
}
function rollTo(v0, v1, t0, d, t, x, y, o = {}) {   // roll() counting from v0 to v1 over d seconds from t0, easing out
  const e = x => 1 - Math.pow(1 - clamp(x, 0, 1), 4), p = pr(t, t0, d), v = lerp(v0, v1, e(p)), vel = (v1 - v0) * 4 * Math.pow(1 - clamp(p, 0, 1), 3) / d;
  return roll(v, x, y, { ...o, to: v1, vel });
}
function glow(x, y, r, col, a = .5) {   // soft light behind an object
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace(')', `,${a})`).replace('rgb(', 'rgba(')); g.addColorStop(1, col.replace(')', ',0)').replace('rgb(', 'rgba('));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function card(x, y, w, h, o = {}) {   // soft UI card: white, rounded, a deep blurred shadow
  ctx.save(); shadow(o.blur ?? 60, o.shadow || 'rgba(20,30,40,.14)', o.oy ?? 24); rr(x, y, w, h, o.r ?? 28, o.bg || '#fff'); ctx.restore();
}
function peakWipe(p, col, cx = W / 2) {   // a curved peak that rises from the bottom and floods the frame (p 0..1)
  if (p <= 0) return; const top = lerp(H * 1.05, -H * 1.1, eio(p)), sp = W * (.18 + 1.4 * eio(p));
  ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - sp * 2, H + 10);
  ctx.bezierCurveTo(cx - sp * .7, H, cx - sp * .25, top + (H - top) * .25, cx, top); ctx.bezierCurveTo(cx + sp * .25, top + (H - top) * .25, cx + sp * .7, H, cx + sp * 2, H + 10);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function circleWipe(x, y, p, col) { if (p <= 0) return; ctx.save(); ctx.beginPath(); ctx.arc(x, y, Math.hypot(W, H) * eio(p), 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function checkMark(x, y, r, p, col = '#fff', lw = r * .2) {   // tick drawn on (p 0..1)
  if (p <= 0) return; const pts = [[-.45, .02], [-.12, .34], [.5, -.32]].map(([a, b]) => [x + a * r, y + b * r]), l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash([l1 + l2, l1 + l2]); ctx.lineDashOffset = (l1 + l2) * (1 - p);
  ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.stroke(); ctx.restore();
}
function sheet(w, h) { const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }); return cv; }   // an offscreen canvas to draw a board or card on
function onSheet(cv, fn) { const main = ctx; ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); const lay = LAYOUT; LAYOUT = null; try { fn(); } finally { ctx = main; LAYOUT = lay; } return cv; }
// plane3d: draws a board (any canvas or image) as a flat sheet seen by a 3D camera, with perspective and mipmapped sharpness.
// cam = { x, y: the board point at the centre of the frame, z: zoom (1 = one board pixel per screen pixel), rx, ry, rz: tilt, turn and roll in degrees, dx, dy: screen offset }
let GL = null;
function plane3d(src, cam, o = {}) {
  if (!GL) {
    const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
    const sh = (type, s) => { const x = gl.createShader(type); gl.shaderSource(x, s); gl.compileShader(x); return x; }, pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec4 p;in vec2 u;out vec2 v;void main(){gl_Position=p;v=u;}'));
    gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;in vec2 v;uniform sampler2D s;uniform float a;out vec4 o;void main(){o=texture(s,v)*a;}'));
    gl.linkProgram(pg); gl.useProgram(pg);
    const tex = gl.createTexture(), af = gl.getExtension('EXT_texture_filter_anisotropic');
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const lp = gl.getAttribLocation(pg, 'p'), lu = gl.getAttribLocation(pg, 'u');
    gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 24, 16);
    GL = { cv, gl, la: gl.getUniformLocation(pg, 'a') };
  }
  const { cv, gl } = GL, d = Math.PI / 180, D = o.depth || 2400, f = D * (cam.z || 1);
  const [cx, sx, cy, sy, cz, sz] = [Math.cos((cam.rx || 0) * d), Math.sin((cam.rx || 0) * d), Math.cos((cam.ry || 0) * d), Math.sin((cam.ry || 0) * d), Math.cos((cam.rz || 0) * d), Math.sin((cam.rz || 0) * d)];
  const proj = (bx, by) => {   // board pixel -> [clip x*w, clip y*w, 0, w] and screen point
    let X = bx - cam.x, Y = by - cam.y, Z = 0;
    [X, Y] = [X * cz - Y * sz, X * sz + Y * cz];
    [Y, Z] = [Y * cx - Z * sx, Y * sx + Z * cx];
    [X, Z] = [X * cy + Z * sy, -X * sy + Z * cy];
    const w = D + Z, px = f * X / w + (cam.dx || 0), py = f * Y / w + (cam.dy || 0);
    return { c: [px / (W / 2) * w, -py / (H / 2) * w, 0, w], s: [W / 2 + px, H / 2 + py] };
  };
  const bw = src.width, bh = src.height, P = [proj(0, 0), proj(bw, 0), proj(0, bh), proj(bw, bh)];
  if (o.shadow !== false) {   // soft shadow under the sheet, drawn on the 2D canvas first
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.filter = `blur(${o.shadowBlur || 40}px)`; ctx.fillStyle = o.shadowColor || 'rgba(20,30,40,.16)'; ctx.beginPath();
    const off = o.shadowOffset || 30; [0, 1, 3, 2].forEach((k, i) => ctx[i ? 'lineTo' : 'moveTo'](P[k].s[0], P[k].s[1] + off)); ctx.fill(); ctx.restore();
  }
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([...P[0].c, 0, 0, ...P[1].c, 1, 0, ...P[2].c, 0, 1, ...P[3].c, 1, 1]), gl.DYNAMIC_DRAW);
  gl.uniform1f(GL.la, o.alpha ?? 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  ctx.drawImage(cv, 0, 0);
  return (bx, by) => proj(bx, by).s;   // maps a board point to the screen, to pin labels and callouts to the board
}

// ---------- captions: 2 to 4 words at a time, the spoken word lights up; hidden inside the NOCAP time ranges ----------
const capText = s => s.replace(/"/g, '').replace(/\.\.\./g, '…').replace(/[.,،]$/, '').toUpperCase();
function captions(t, y) {
  if (NOCAP.some(([a, b]) => t >= a && t < b)) return;
  for (let i = 0; i < CAPS.length; i++) {
    const cp = CAPS[i], a = cp[0].s - .04, b = CAPS[i + 1] ? CAPS[i + 1][0].s - .04 : cp[cp.length - 1].e + .8;
    if (t < a || t >= b) continue;
    if (PRO) { subtitle(cp, t, y); return; }
    const size = WIDE ? 64 : 84, words = cp.map(x => capText(x.w)), gap = 22, ws = words.map(w => measure(w, { size }));
    const total = ws.reduce((p, q) => p + q, 0) + gap * (words.length - 1), sc = Math.min(1, (WIDE ? W * .6 : 860) / total) * (0.9 + 0.1 * eob(pr(t, a, .18)));
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc);
    let x = RTL ? total / 2 : -total / 2;
    cp.forEach((wd, j) => {
      const on = t >= wd.s - .03, now = on && (j === cp.length - 1 || t < cp[j + 1].s - .03), k = on ? .82 + .18 * eob(pr(t, wd.s - .03, .16)) : 1;
      const cx = RTL ? x - ws[j] / 2 : x + ws[j] / 2;
      ctx.save(); ctx.translate(cx, 0); ctx.scale(k, k); ctx.globalAlpha = on ? 1 : .45;
      text(words[j], 0, 0, { size, color: now ? HIGHLIGHT : '#fff', stroke: OUTLINE, cap: true }); ctx.restore();
      x += RTL ? -(ws[j] + gap) : ws[j] + gap;
    });
    ctx.restore(); return;
  }
}
function subtitle(cp, t, y) {   // pro look: one calm line in sentence case on a soft dark band, no word pop
  const size = WIDE ? 46 : 56, s = cp.map(x => x.w.replace(/"/g, '')).join(' ').replace(/\.\.\./g, '…'), w = Math.min(measure(s, { size, font: 'Label', weight: 600 }), W * .86);
  const a = pr(t, cp[0].s - .04, .15); ctx.save(); ctx.globalAlpha = a;
  rr(W / 2 - w / 2 - 28, y - size * .9, w + 56, size * 1.8, 14, 'rgba(14,17,22,.62)');
  const k = Math.min(1, W * .86 / measure(s, { size, font: 'Label', weight: 600 })); ctx.translate(W / 2, y); ctx.scale(k, k);
  text(s, 0, size * .04, { size, font: 'Label', weight: 600, color: '#fff', cap: true }); ctx.restore();
}
function logo(kind) {   // corner mark on every frame, top-left: brand.json "corner" = "logo" (light on photos and dark scenes, 'd' = dark on light scenes), "handle" or "none"
  if (BR.corner === 'handle' && BR.handle) { text(BR.handle, WIDE ? Math.round(W * .05) : 56, WIDE ? Math.round(H * .08) : 180, { font: 'Label', weight: 800, size: 34, align: 'left', color: kind === 'd' ? INK : '#fff', stroke: kind === 'd' ? 0 : 6 }); return; }
  const im = kind === 'd' ? IM.logoD : IM.logoW; if (BR.corner !== 'logo' || !im) return;
  const lw = WIDE ? 190 : 220, lh = lw * im.height / im.width, lx = WIDE ? Math.round(W * .05) : 56, ly = WIDE ? Math.round(H * .06) : 150;
  ctx.save(); if (kind !== 'd') { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; } ctx.drawImage(im, lx, ly, lw, lh); lbox('icon', lx, ly, lw, lh, { s: 'corner logo' }); ctx.restore();
}

// ---------- start: load words, pictures and fonts, run the page's setup(), split the captions ----------
async function startShort(setup) {
  WD = await (await fetch('words.json')).json();
  BR = await (await fetch('../../brand.json')).json();
  ({ accent: ACCENT, accent2: ACCENT2, alert: ALERT, highlight: HIGHLIGHT, ink: INK, paper: PAPER, grey: GREY, panel: PANEL } = BR.colors);
  for (const [fam, key] of [['Head', 'headline'], ['Label', 'label'], ['Serif', 'serif'], ['Arabic', 'arabic']])
    for (const [src, weight] of BR.fonts[key] || []) document.fonts.add(await new FontFace(fam, String(src).startsWith("local:") ? `local("${String(src).slice(6)}")` : `url("../../${encodeURI(src)}")`, { weight: String(weight), style: fam === 'Serif' ? 'italic' : 'normal' }).load());
  if (BR.corner === 'logo' && BR.logo) { IMG.logoW = IMG.logoW || '../../' + BR.logo.light; IMG.logoD = IMG.logoD || '../../' + BR.logo.dark; }
  try { MAN = await (await fetch('../../assets/frames/manifest.json')).json(); } catch (e) { MAN = {}; }
  if (END.mode === 'film') IMG.thumb = END.thumb;
  for (const [k, u] of Object.entries(IMG)) IM[k] = await load(u);
  DUR = +(WD.duration + .9).toFixed(3);
  setup();
  const maxcFor = () => (PRO ? (WIDE ? 48 : 30) : 17) + 10;
  CAPS = []; let cur = [];
  WD.words.forEach((x, i) => {
    const maxc = PRO ? (WIDE ? 48 : 30) : 17, maxw = PRO ? 9 : 4;   // pro subtitles carry a phrase; social captions 2 to 4 words
    if (cur.length && (cur.map(q => q.w).join(' ') + ' ' + x.w).length > maxc) { CAPS.push(cur); cur = []; }
    cur.push(x); const nx = WD.words[i + 1], txt = cur.map(q => q.w).join(' ');
    if (!nx || /[.?!…؟]"?$/.test(x.w) || (/[,:;،]"?$/.test(x.w) && (!PRO || cur.length >= 3)) || cur.length >= maxw || txt.length >= maxc - 2 || nx.s - x.e > (PRO ? .5 : .3)) { CAPS.push(cur); cur = []; }
  });
  if (PRO) for (let i = 1; i < CAPS.length; i++) {   // a lone word joins the subtitle before it when they belong to one sentence
    const pv = CAPS[i - 1];
    if (CAPS[i].length === 1 && !/[.?!…؟]"?$/.test(pv[pv.length - 1].w) && pv.map(q => q.w).join(' ').length + CAPS[i][0].w.length < maxcFor()) { pv.push(CAPS[i][0]); CAPS.splice(i--, 1); }
  }
  window.TIMELINE = { duration: DUR, fx: buildFx(), scenes: SC.map(s => [+s[0].toFixed(3), +s[1].toFixed(3), s[2].name]) };
}

let OFF = null;
async function drawScene(s, t) {
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const k = 1 + (s[4] && !PRO ? .06 : 0) * (1 - eo(pr(t, s[0], .22))), [sx, sy] = shake(t);   // social look: small punch-in on every cut
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2);
  await s[2](t, s[0], s[1]);
  ctx.restore();
}
async function frame(t) {
  const i = SC.findIndex(s => t >= s[0] - 1e-6 && t < s[1] - 1e-6), s = SC[i < 0 ? SC.length - 1 : i];
  if (XF && i > 0 && t < s[0] + XF) {   // pro look: the new scene fades in over the end of the last one
    await drawScene(SC[i - 1], t);
    OFF = OFF || Object.assign(document.createElement('canvas'), { width: W, height: H });
    const main = ctx; ctx = OFF.getContext('2d'); await drawScene(s, t); ctx = main;
    ctx.save(); ctx.globalAlpha = eio(pr(t, s[0], XF)); ctx.drawImage(OFF, 0, 0); ctx.restore();
  } else await drawScene(s, t);
  return s;
}
let ACC = null;
window.renderAt = async t => {
  const n = typeof MBLUR !== 'undefined' && !LAYOUT ? MBLUR : 1, sh = typeof SHUTTER !== 'undefined' ? SHUTTER : .5; let s;
  if (n > 1) {   // motion blur: average n sub-frames spread over the open shutter
    ACC = ACC || Object.assign(document.createElement('canvas'), { width: W, height: H }); const a = ACC.getContext('2d');
    for (let k = 0; k < n; k++) { s = await frame(clamp(t + (k / (n - 1) - .5) * sh / FPS, 0, DUR - 1e-3)); a.globalAlpha = 1 / (k + 1); a.drawImage(c, 0, 0); }
    ctx.drawImage(ACC, 0, 0);
  } else s = await frame(t);
  captions(t, WIDE ? Math.round(H * .87) : s[2] === sEnd ? (END.mode === 'film' ? 1170 : 1120) : (CAP_Y ?? 1300));
  if (!(s[2] === sEnd && END.mode !== 'film')) logo(s[3]);
};
