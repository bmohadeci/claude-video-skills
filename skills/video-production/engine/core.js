// Shared design system, primitives and components. Every scene draws through these.
const W = 1920, H = 1080, FPS = 30;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');

// ---------- right-to-left (Arabic) ----------
// Scenes are always authored in the normal left-to-right layout. For an RTL film (`RTL = true`, set from script.json "lang")
// the whole frame is drawn mirrored: headlines, lists, timelines, arrows, cards and the corner logo swap sides. What must
// never read backwards is un-mirrored where it is drawn: text, photos, footage, maps, globes, logos and numbers.
let RTL = false, FLIP = false;
// draw fn() with the mirror undone around x = cx: the content keeps its place on screen but reads left to right
function ltrAbout(cx, fn) {
  if (!FLIP) return fn();
  ctx.save(); ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); FLIP = false;
  try { return fn(); } finally { FLIP = true; ctx.restore(); }
}
async function mirrored(fn) {
  if (!RTL) return fn();
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); FLIP = true;
  try { return await fn(); } finally { FLIP = false; ctx.restore(); }
}
const _fillText = ctx.fillText.bind(ctx), _drawImage = ctx.drawImage.bind(ctx);
ctx.fillText = function (s, x, y, mw) {
  if (!FLIP) return _fillText(s, x, y, mw);
  const w = ctx.measureText(s).width; let a = ctx.textAlign;
  if (a === 'start') a = ctx.direction === 'rtl' ? 'right' : 'left'; else if (a === 'end') a = ctx.direction === 'rtl' ? 'left' : 'right';
  ltrAbout(a === 'right' ? x - w / 2 : a === 'center' ? x : x + w / 2, () => _fillText(s, x, y, mw));
};
ctx.drawImage = function (img, ...a) {
  if (!FLIP) return _drawImage(img, ...a);
  const dx = a.length >= 8 ? a[4] : a[0], dw = a.length >= 8 ? a[6] : (a[2] ?? img.width);
  ltrAbout(dx + dw / 2, () => _drawImage(img, ...a));
};
// palette: the defaults below are replaced by the page's brand.json colours in applyBrand() (video.html calls it before buildTimeline)
const C = {
  paper: '#F3F0EA', paper2: '#E9E4DA', ink: '#1E2326', ink2: '#464545', mute: '#717F81',
  sky: '#4E8507', skyD: '#3C6805', skyL: '#B5DC4A', amber: '#E17D00', amberL: '#FFDD00', beer: '#E8A317',
  brown: '#7A4A22', red: '#FF4814', navy: '#323E48', green: '#99CC00', greenD: '#4E8507', white: '#FFFFFF', cream: '#F7F4EE',
  teal: '#9ADADA', slate: '#323E48', grey: '#464545'
};

// brand.json roles -> palette keys used by the primitives: accent -> green (and its glow), accentDark -> greenD / sky (chapter cards, labels),
// alert -> red, highlight -> amberL, panel -> navy / slate, ink, paper, cream
let BRAND = {};
function hexA(hex, a) { const n = parseInt(String(hex).slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function applyBrand(b) {
  BRAND = b || {}; const c = BRAND.colors || {};
  const map = { green: c.accent, greenD: c.accentDark, sky: c.accentDark, red: c.alert, amberL: c.highlight, navy: c.panel, slate: c.panel, ink: c.ink, paper: c.paper, cream: c.cream };
  for (const [k, v] of Object.entries(map)) if (v) C[k] = v;
  if (c.accent) C.skyL = c.accent;
}

// ---------- math / easing ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const lerp3 = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
const E = {
  outExpo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
  outCubic: x => 1 - Math.pow(1 - x, 3),
  outQuint: x => 1 - Math.pow(1 - x, 5),
  inQuad: x => x * x, inCubic: x => x * x * x,
  inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  inOutSine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  outBack: x => { const a = 1.70158, b = a + 1; return 1 + b * Math.pow(x - 1, 3) + a * Math.pow(x - 1, 2); },
  outBackBig: x => { const a = 3.2, b = a + 1; return 1 + b * Math.pow(x - 1, 3) + a * Math.pow(x - 1, 2); },
  spring: x => x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(10 * x),
};
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fmt = n => Math.round(n).toLocaleString('en-US');
const bump = p => Math.sin(Math.PI * clamp(p));          // 0 -> 1 -> 0, for blur during morphs

// ---------- assets ----------
const IMG = {};
function loadImg(k, src) { return new Promise((res) => { const i = new Image(); i.onload = () => { IMG[k] = i; res(); }; i.onerror = () => { console.error('missing image', src); res(); }; i.src = src; }); }
let CLIPS = {};
const fcache = new Map();
async function frame(name, lt) {
  const n = CLIPS[name]; if (!n) { console.error('no clip', name); return null; }
  const i = Math.max(1, Math.min(n, Math.floor(lt * FPS) + 1));
  const k = name + i;
  if (fcache.has(k)) return fcache.get(k);
  const b = await fetch(`../assets/frames/${name}/${String(i).padStart(4, '0')}.jpg`).then(r => r.blob()).then(createImageBitmap);
  fcache.set(k, b);
  if (fcache.size > 120) { const o = fcache.keys().next().value; fcache.get(o).close(); fcache.delete(o); }
  return b;
}
// media: photo key ('p:name') or clip ('v:name'); lt = local time for clips
async function media(src, lt = 0) { return src.startsWith('v:') ? await frame(src.slice(2), lt) : IMG[src.slice(2)]; }

const GRAIN = []; let LOZ;
function buildGrain() {
  for (let g = 0; g < 6; g++) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.floor(rnd(i * 0.37 + g * 999) * 255); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); GRAIN.push(ctx.createPattern(c, 'repeat'));
  }
  const c = document.createElement('canvas'); c.width = 120; c.height = 80; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 120, 80); x.fillStyle = C.sky;
  const dia = (cx, cy) => { x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx + 60, cy); x.lineTo(cx, cy + 40); x.lineTo(cx - 60, cy); x.closePath(); x.fill(); };
  dia(0, 0); dia(120, 0); dia(0, 80); dia(120, 80); dia(60, 40);
  LOZ = ctx.createPattern(c, 'repeat');
}

// ---------- primitives ----------
function cover(img, o = {}) {
  if (!img) return () => [0, 0];
  const z = o.zoom ?? 1, fx = o.fx ?? 0.5, fy = o.fy ?? 0.5;
  const iw = img.width, ih = img.height;
  const s = Math.max(W / iw, H / ih) * z, dw = iw * s, dh = ih * s;
  const x = (W - dw) * fx + (o.dx || 0), y = (H - dh) * fy + (o.dy || 0), flip = FLIP;
  ltrAbout(W / 2, () => {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; if (o.filter) ctx.filter = o.filter;
    if (o.rot) { ctx.translate(W / 2, H / 2); ctx.rotate(o.rot); ctx.translate(-W / 2, -H / 2); }
    ctx.drawImage(img, x, y, dw, dh); ctx.restore();
  });
  return (ix, iy) => { const px = x + ix / iw * dw; return [flip ? W - px : px, y + iy / ih * dh]; };   // where to draw an overlay so it lands on that image point
}
function coverRect(img, rx, ry, rw, rh, o = {}) {
  if (!img) return;
  const z = o.zoom ?? 1, fx = o.fx ?? 0.5, fy = o.fy ?? 0.5;
  const s = Math.max(rw / img.width, rh / img.height) * z, dw = img.width * s, dh = img.height * s;
  ltrAbout(rx + rw / 2, () => {
    ctx.save(); if (o.r !== undefined) { rrect(rx, ry, rw, rh, o.r); ctx.clip(); } else { ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.clip(); }
    ctx.globalAlpha *= o.alpha ?? 1; if (o.filter) ctx.filter = o.filter;
    ctx.drawImage(img, rx + (rw - dw) * fx, ry + (rh - dh) * fy, dw, dh); ctx.restore();
  });
  lbox('photo', rx, ry, rw, rh);
}
function font(size, weight = 600, fam = 'Clash') { ctx.font = `${weight} ${size}px ${fam}`; }
// Arabic strings switch to Cairo, right-to-left shaping and no tracking (tracking breaks the joins)
const AR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
function pickScript(s, fam, track) { const ar = AR.test(s); ctx.direction = ar ? 'rtl' : 'ltr'; ctx.letterSpacing = (ar ? 0 : track || 0) + 'px'; return ar ? 'Cairo' : fam; }
// ---------- layout log: `node render.mjs layout` samples frames and checks what overlaps what ----------
// While LAYOUT is an array, text(), card(), checkCircle(), coverRect() and brandLogo() record their screen boxes.
// Custom marks drawn with raw ctx calls (a team logo, an icon) should call lbox('icon', x, y, w, h) too.
let LAYOUT = null;
function lbox(kind, x, y, w, h, extra = {}) {
  if (!LAYOUT || ctx.globalAlpha < 0.6) return;
  const m = ctx.getTransform(), pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
  LAYOUT.push({ kind, x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0, ...extra });
}
function ltext(s, x, y, k = 1) {
  if (!LAYOUT) return;
  const m = ctx.measureText(s), w = m.width * k, al = ctx.textAlign, rtl = ctx.direction === 'rtl';
  const x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end' || (al === 'start' && rtl)) ? x - w : x;
  lbox('text', x0, y - m.actualBoundingBoxAscent, w, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, { s });
}
function text(s, x, y, o = {}) {
  ctx.save();
  font(o.size || 40, o.weight || 600, pickScript(s, o.fam || 'Clash', o.track));
  ctx.fillStyle = o.color || C.cream; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  ctx.globalAlpha *= o.alpha ?? 1;
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = o.shadow / 4; }
  if (o.maxW) { const w = ctx.measureText(s).width; if (w > o.maxW) { const k = o.maxW / w; ctx.translate(x, y); ctx.scale(k, 1); ltext(s, 0, 0); ctx.fillText(s, 0, 0); ctx.restore(); return; } }
  ltext(s, x, y); ctx.fillText(s, x, y); ctx.restore();
}
function measure(s, size, weight = 600, fam = 'Clash', track = 0) { ctx.save(); font(size, weight, pickScript(s, fam, track)); const w = ctx.measureText(s).width; ctx.restore(); return w; }
function reveal(s, x, y, p, o = {}) {
  if (p <= 0) return;
  if (AR.test(s)) return revealWords(s, x, y, p, o);
  const size = o.size || 80, n = s.length, st = o.stagger ?? 0.06, span = 1 + st * n;
  ctx.save();
  font(size, o.weight || 700, o.fam || 'Clash'); ctx.letterSpacing = (o.track || 0) + 'px';
  const total = ctx.measureText(s).width;
  const cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  ltrAbout(cx + total / 2, () => {
    ctx.beginPath(); ctx.rect(cx - 60, y - size * 1.1, total + 120, size * 1.45); ctx.clip();
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    let acc = '';
    for (let i = 0; i < n; i++) {
      const lp = E.outQuint(clamp(p * span - i * st));
      const off = ctx.measureText(acc).width; acc += s[i];
      ctx.globalAlpha = (o.alpha ?? 1) * clamp(lp * 1.4);
      ctx.fillStyle = (o.colorAt && o.colorAt(i)) || o.color || C.cream;
      if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = 6; }
      ctx.fillText(s[i], cx + off, y + (1 - lp) * size * 1.0);
    }
  });
  ctx.restore();
}
// Arabic: letters join, so reveal word by word from the right; colorAt gets the word index
function revealWords(s, x, y, p, o = {}) {
  const size = o.size || 80, words = s.split(' '), n = words.length, st = (o.stagger ?? 0.06) * 4, span = 1 + st * n;
  ctx.save();
  font(size, o.weight || 700, 'Cairo'); ctx.direction = 'rtl'; ctx.letterSpacing = '0px';
  const total = ctx.measureText(s).width, sp = ctx.measureText(' ').width;
  const right = o.align === 'center' ? x + total / 2 : o.align === 'right' ? x : x + total;
  ltrAbout(right - total / 2, () => {
    ctx.beginPath(); ctx.rect(right - total - 60, y - size * 1.3, total + 120, size * 1.8); ctx.clip();
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'right';
    let off = 0;
    for (let i = 0; i < n; i++) {
      const lp = E.outQuint(clamp(p * span - i * st));
      ctx.globalAlpha = (o.alpha ?? 1) * clamp(lp * 1.4);
      ctx.fillStyle = (o.colorAt && o.colorAt(i)) || o.color || C.cream;
      if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = 6; }
      ctx.fillText(words[i], right - off, y + (1 - lp) * size * 1.0);
      off += ctx.measureText(words[i]).width + sp;
    }
  });
  ctx.restore();
}
// several lines, each revealing in turn; returns nothing
function revealLines(lines, x, y, p, o = {}) {
  const lh = o.lh || (o.size || 80) * 1.12, n = lines.length;
  lines.forEach((ln, i) => reveal(ln, x, y + i * lh, clamp(p * (1 + 0.25 * (n - 1)) - i * 0.25), o));
}
function rrect(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function shade(top = 0.0, bottom = 0.55, from = 0.45) {
  const g = ctx.createLinearGradient(0, H * from, 0, H); g.addColorStop(0, `rgba(5,8,14,${top})`); g.addColorStop(1, `rgba(5,8,14,${bottom})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function sideShade(a = 0.6, side = 'left', w = 0.6) {
  const g = side === 'left' ? ctx.createLinearGradient(0, 0, W * w, 0) : ctx.createLinearGradient(W, 0, W * (1 - w), 0);
  g.addColorStop(0, `rgba(5,8,14,${a})`); g.addColorStop(1, 'rgba(5,8,14,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function dim(a) { if (a > 0) { ctx.fillStyle = `rgba(5,8,14,${a})`; ctx.fillRect(0, 0, W, H); } }
function grain(t, amt = 0.07) {
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = amt;
  const fi = Math.floor(t * FPS); ctx.fillStyle = GRAIN[fi % GRAIN.length];
  ctx.translate(rnd(fi) * 256, rnd(fi + 3) * 256); ctx.fillRect(-256, -256, W + 512, H + 512); ctx.restore();
}
function vignette(a = 0.55) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function source(s, a = 1, dark = true) {
  if (a <= 0 || !s) return;
  ctx.save(); ctx.globalAlpha = a;
  const col = dark ? 'rgba(247,244,238,.88)' : 'rgba(18,18,18,.7)';
  ctx.fillStyle = C.amber; ctx.fillRect(72, H - 66, 10, 10);
  text('SOURCE', 94, H - 56, { size: 16, weight: 700, fam: 'Epi', track: 2.5, color: col });
  text(s, 94 + measure('SOURCE', 16, 700, 'Epi', 2.5) + 12, H - 56, { size: 17, weight: 400, fam: 'Epi', color: col });
  ctx.restore();
}
function credit(s, a = 1, x = W - 72, y = H - 56, align = 'right', dark = true) {
  if (a <= 0 || !s) return;
  text(s, x, y, { size: 16, weight: 400, fam: 'Epi', align, color: dark ? 'rgba(247,244,238,.8)' : 'rgba(18,18,18,.62)', alpha: a, shadow: dark ? 6 : 0 });
}
function chyron(s, a, x = 72, y = 92, dark = true) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = C.sky; ctx.fillRect(x, y - 15, 4, 18);
  text(s, x + 16, y, { size: 18, weight: 600, fam: 'Epi', track: 4, color: dark ? C.cream : C.ink, shadow: dark ? 8 : 0 });
  ctx.restore();
}
function callout(px, py, lx, ly, label, p, o = {}) {
  if (p <= 0) return;
  const lp = E.outCubic(seg(p, 0.15, 0.6)), tp = seg(p, 0.45, 1);
  const col = o.dark === false ? 'rgba(18,18,18,.9)' : 'rgba(247,244,238,.92)';
  ctx.save(); ctx.globalAlpha = (o.alpha ?? 1);
  const r = 9 * E.outBack(clamp(p * 4));
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, r * 0.55, 0, 7); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, r * 1.5, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(lerp(px, lx, lp), lerp(py, ly, lp)); ctx.stroke();
  if (tp > 0) {
    const dir = lx < px ? -1 : 1, len = (measure(label, 24, 700, 'Epi', 4) + 24) * E.outCubic(tp);
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + dir * len, ly); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(dir > 0 ? lx : lx - len, ly - 44, len, 44); ctx.clip();
    text(label, dir > 0 ? lx + 12 : lx - 12, ly - 14, { size: 24, weight: 700, fam: 'Epi', track: 4, align: dir > 0 ? 'left' : 'right', shadow: o.dark === false ? 0 : 10, color: o.dark === false ? C.ink : C.cream });
    ctx.restore();
  }
  ctx.restore();
}

// ---------- light-world UI kit (morphing cards, pills, cursor, odometers) ----------
function paperBG(t, tint = 0) {
  ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.5, H * 0.42, 100, W * 0.5, H * 0.5, W * 0.75);
  g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(1, `rgba(190,180,165,${0.28 + tint})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function softShadow(a = 1) { ctx.shadowColor = `rgba(40,30,20,${0.16 * a})`; ctx.shadowBlur = 60; ctx.shadowOffsetY = 26; }
// a card (box = {x,y,w,h,r}) with optional fill; content drawn by fn inside clip
function card(b, fill, o = {}) {
  ctx.save();
  if (o.shadow !== 0) softShadow(o.shadow ?? 1);
  ctx.fillStyle = fill; rrect(b.x, b.y, b.w, b.h, b.r); ctx.fill(); lbox('card', b.x, b.y, b.w, b.h);
  ctx.restore();
  if (o.stroke) { ctx.save(); ctx.strokeStyle = o.stroke; ctx.lineWidth = 1.5; rrect(b.x, b.y, b.w, b.h, b.r); ctx.stroke(); ctx.restore(); }
}
function clipBox(b, fn) { ctx.save(); rrect(b.x, b.y, b.w, b.h, b.r); ctx.clip(); fn(); ctx.restore(); }
const box = (cx, cy, w, h, r) => ({ x: cx - w / 2, y: cy - h / 2, w, h, r });
function mixBox(a, b, p) { return { x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p), r: lerp(a.r, b.r, p) }; }
function mixColor(h1, h2, p) {
  const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16);
  return `rgb(${Math.round(lerp(a >> 16, b >> 16, p))},${Math.round(lerp(a >> 8 & 255, b >> 8 & 255, p))},${Math.round(lerp(a & 255, b & 255, p))})`;
}
// content cross-fade with blur (the reference's liquid morph feel)
function withBlurFade(alpha, blurPx, fn) {
  if (alpha <= 0.001) return;
  ctx.save(); ctx.globalAlpha *= alpha; if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`; fn(); ctx.restore();
}
function pill(cx, cy, label, o = {}) {
  const size = o.size || 26, fam = o.fam || 'Epi', wt = o.weight || 700, track = o.track ?? 3;
  const tw = measure(label, size, wt, fam, track), padX = o.padX ?? size * 0.95, h = o.h || size * 2.1;
  const w = tw + padX * 2 + (o.dot ? size * 1.1 : 0);
  const sc = o.scale ?? 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha *= o.alpha ?? 1;
  card({ x: -w / 2, y: -h / 2, w, h, r: h / 2 }, o.fill || C.ink, { shadow: o.shadow ?? 0.8 });
  let tx = -w / 2 + padX;
  if (o.dot) { ctx.fillStyle = o.dot; ctx.beginPath(); ctx.arc(tx + size * 0.32, 0, size * 0.32, 0, 7); ctx.fill(); tx += size * 1.1; }
  text(label, tx, size * 0.36, { size, weight: wt, fam, track, color: o.color || C.cream });
  ctx.restore();
  return w;
}
function cursor(x, y, press = 0, a = 1) {
  if (a <= 0) return;
  if (FLIP) return ltrAbout(x, () => cursor(x, y, press, a));
  ctx.save(); ctx.translate(x, y); const s = 1.45 * (1 - 0.18 * press); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 30); ctx.lineTo(7.5, 23); ctx.lineTo(12.5, 34); ctx.lineTo(17.5, 31.5); ctx.lineTo(12.5, 21); ctx.lineTo(22, 21); ctx.closePath();
  ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 1.8; ctx.strokeStyle = '#111'; ctx.stroke();
  ctx.restore();
}
// cursor path: list of [t, x, y]; clicks: list of t. Returns {x,y,press,a}
function cursorAt(t, path, clicks = [], fadeIn = 0.2) {
  let x = path[0][1], y = path[0][2];
  for (let i = 0; i < path.length - 1; i++) {
    const [t0, x0, y0] = path[i], [t1, x1, y1] = path[i + 1];
    if (t >= t0 && t <= t1) { const p = E.inOut(seg(t, t0, t1)); const bx = (x0 + x1) / 2 + (y1 - y0) * 0.15, by = (y0 + y1) / 2 - (x1 - x0) * 0.08; x = (1 - p) * (1 - p) * x0 + 2 * (1 - p) * p * bx + p * p * x1; y = (1 - p) * (1 - p) * y0 + 2 * (1 - p) * p * by + p * p * y1; }
    else if (t > t1) { x = x1; y = y1; }
  }
  let press = 0; for (const c of clicks) { const d = t - c; if (d > -0.06 && d < 0.18) press = Math.max(press, 1 - Math.abs(d - 0.04) / 0.14); }
  const a = seg(t, path[0][0], path[0][0] + fadeIn) * (1 - seg(t, path[path.length - 1][0] - 0.05, path[path.length - 1][0] + 0.25));
  return { x, y, press: clamp(press), a };
}
// Odometer: continuous value with fixed digit layout, digits roll with motion blur.
function odometer(v, x, y, size, o = {}) {
  const digits = o.digits || Math.max(1, String(Math.floor(o.max ?? v)).length);
  const comma = o.comma !== false;
  ctx.save(); font(size, o.weight || 700, 'Clash');
  const dw = ctx.measureText('0').width * 0.96, cw = ctx.measureText(',').width * 0.9;
  const pre = o.prefix || '', suf = o.suffix || '';
  const pw = pre ? ctx.measureText(pre).width + size * 0.04 : 0;
  let cols = []; for (let k = digits - 1; k >= 0; k--) { cols.push({ k }); if (comma && k > 0 && k % 3 === 0) cols.push({ comma: k }); }
  const total = pw + cols.reduce((s, c) => s + (c.comma ? cw : dw), 0) + (suf ? ctx.measureText(suf).width + size * 0.05 : 0);
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  const col = o.color || C.ink;
  const x0 = cx;
  const drawDigits = () => {
  ctx.fillStyle = col; ctx.textBaseline = 'alphabetic'; ctx.globalAlpha *= o.alpha ?? 1;
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = o.shadow; ctx.shadowOffsetY = 8; }
  if (pre) { ctx.textAlign = 'left'; ctx.fillText(pre, cx, y); cx += pw; }
  const vel = Math.abs(o.vel || 0);
  const lineH = size * 1.0;
  for (const c of cols) {
    if (c.comma !== undefined) {
      const vis = clamp((v - Math.pow(10, c.comma) * 0.95) / (Math.pow(10, c.comma) * 0.05));
      if (o.lead !== false && vis <= 0) { cx += cw; continue; }
      ctx.save(); ctx.globalAlpha *= o.lead === false ? 1 : vis; ctx.textAlign = 'center'; ctx.fillText(',', cx + cw / 2, y); ctx.restore(); cx += cw; continue;
    }
    const k = c.k, p10 = Math.pow(10, k);
    let d = (v / p10) % 10; if (d < 0) d += 10;
    // classic odometer: lower columns roll continuously, higher ones snap near the carry
    const below = (v % p10) / p10;
    if (k > 0 && o.snap !== false) { const base = Math.floor(v / p10) % 10, band = Math.min(0.15, Math.max(1 / p10, Math.abs(o.vel || 0) / FPS / p10 * 2)); const carry = below > 1 - band ? E.inOut((below - (1 - band)) / band) : 0; d = base + carry; }
    const vis = k === 0 || o.lead === false ? 1 : clamp((v - p10 * 0.95) / (p10 * 0.05));
    if (vis <= 0) { cx += dw; continue; }
    const b0 = Math.floor(d) % 10, f = d - Math.floor(d);
    const blur = Math.min(10, (vel / p10) * 0.18);
    ctx.save(); ctx.beginPath(); ctx.rect(cx - 4, y - size * 0.98, dw + 8, size * 1.18); ctx.clip();
    ctx.globalAlpha *= vis; if (blur > 0.4) ctx.filter = `blur(${blur.toFixed(1)}px)`;
    ctx.textAlign = 'center';
    ctx.fillText(String(b0), cx + dw / 2, y - f * lineH);
    ctx.fillText(String((b0 + 1) % 10), cx + dw / 2, y + (1 - f) * lineH);
    ctx.restore();
    cx += dw;
  }
  if (suf) { ctx.textAlign = 'left'; ctx.fillText(suf, cx + size * 0.05, y); }
  };
  ltrAbout(x0 + total / 2, drawDigits);
  ctx.restore();
  return total;
}
// value animated between a and b over [t0,t1] with easing, plus velocity for blur
function countVal(t, t0, t1, a, b, ease = E.outExpo) {
  const p = seg(t, t0, t1), v = lerp(a, b, ease(p)), dt = 1 / FPS;
  const v2 = lerp(a, b, ease(seg(t + dt, t0, t1)));
  return { v, vel: (v2 - v) / dt };
}
// a stat card: big odometer + label, springs in
function statCard(cx, cy, w, h, t, t0, o) {
  const sp = E.spring(seg(t, t0, t0 + 0.7));
  if (sp <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(0.85, 1, sp), lerp(0.85, 1, sp)); ctx.globalAlpha *= clamp(sp * 2);
  card(box(0, 0, w, h, 34), o.fill || C.white);
  const cvv = countVal(t, t0 + 0.15, t0 + (o.dur || 1.4), o.from || 0, o.value, o.ease || E.outExpo);
  odometer(cvv.v, -w / 2 + 48, (o.numY ?? 26), o.size || 96, { digits: o.digits, prefix: o.prefix, suffix: o.suffix, color: o.color || C.ink, vel: cvv.vel, comma: o.comma });
  if (o.label) text(o.label, -w / 2 + 52, h / 2 - 36, { size: 22, weight: 700, fam: 'Epi', track: 4, color: o.labelColor || C.sky });
  if (o.top) text(o.top, -w / 2 + 52, -h / 2 + 50, { size: 20, weight: 600, fam: 'Epi', track: 3, color: C.mute });
  ctx.restore();
}

// ---------- check mark / spinner (reference style) ----------
function checkCircle(cx, cy, r, p, o = {}) {
  ctx.save(); ctx.translate(cx, cy); lbox('icon', -r, -r, 2 * r, 2 * r);
  ctx.fillStyle = o.fill || C.ink; softShadow(0.8); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
  if (p < 0.5) {
    const a = p * 2 * Math.PI * 4; ctx.strokeStyle = o.color || C.cream; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, a, a + Math.PI * 1.2); ctx.stroke();
  } else {
    const q = E.outCubic(seg(p, 0.5, 0.85));
    ctx.strokeStyle = o.color || C.cream; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pts = [[-0.38, 0.02], [-0.1, 0.3], [0.42, -0.28]];
    ctx.beginPath(); ctx.moveTo(pts[0][0] * r, pts[0][1] * r);
    const L1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), L2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1]);
    const d = q * (L1 + L2);
    if (d <= L1) ctx.lineTo(lerp(pts[0][0], pts[1][0], d / L1) * r, lerp(pts[0][1], pts[1][1], d / L1) * r);
    else { ctx.lineTo(pts[1][0] * r, pts[1][1] * r); const e = (d - L1) / L2; ctx.lineTo(lerp(pts[1][0], pts[2][0], e) * r, lerp(pts[1][1], pts[2][1], e) * r); }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- film look ----------
function filmFX(t, amt = 1) {
  const fi = Math.floor(t * FPS);
  ctx.save(); ctx.globalAlpha = 0.5 * amt;
  for (let k = 0; k < 3; k++) if (rnd(fi * 3 + k) > 0.55) { ctx.fillStyle = 'rgba(255,245,220,.55)'; ctx.fillRect(rnd(fi * 7 + k) * W, 0, 1 + rnd(fi + k) * 1.5, H); }
  for (let k = 0; k < 14; k++) { ctx.fillStyle = rnd(k + fi) > .5 ? 'rgba(20,12,4,.6)' : 'rgba(255,245,220,.5)'; ctx.beginPath(); ctx.arc(rnd(fi * 11 + k) * W, rnd(fi * 13 + k) * H, rnd(fi * 5 + k) * 2.4, 0, 7); ctx.fill(); }
  ctx.restore();
}
function stamp(s, x, y, p, rot = -0.08, col = '#B0302A', size = 150) {
  if (p <= 0) return;
  const sc = lerp(1.5, 1, E.outQuint(clamp(p)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(p * 3) * 0.92;
  const w = measure(s, size, 700) + size * 0.47, hh = size * 1.27;
  ctx.strokeStyle = col; ctx.lineWidth = size * 0.047; rrect(-size * 0.23, -size, w, hh, size * 0.09); ctx.stroke();
  ctx.lineWidth = size * 0.017; rrect(-size * 0.15, -size * 0.91, w - size * 0.17, hh - size * 0.18, size * 0.06); ctx.stroke();
  text(s, 0, size * 0.013, { size, weight: 700, color: col });
  ctx.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 140; k++) { ctx.fillStyle = `rgba(0,0,0,${0.3 + rnd(k) * 0.6})`; ctx.beginPath(); ctx.arc(-size * 0.23 + rnd(k * 3) * w, -size + rnd(k * 7) * hh, rnd(k * 11) * size * 0.027, 0, 7); ctx.fill(); }
  ctx.restore();
}
function tally(n, x, y, o = {}) {
  ctx.save(); ctx.strokeStyle = o.color || C.cream; ctx.lineCap = 'round'; ctx.lineWidth = o.w || 11; ctx.globalAlpha *= o.alpha ?? 1;
  const gw = o.gw || 150, sp = o.sp || 26, hh = o.h || 110;
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / 5), k = i % 5, gx = x + g * gw;
    const pp = o.prog ? clamp(o.prog(i)) : 1; if (pp <= 0) continue;
    ctx.beginPath();
    if (k < 4) { const xx = gx + k * sp, j = (rnd(i * 3) - .5) * 8; ctx.moveTo(xx + j * .3, y); ctx.lineTo(xx + j * 0.5 + (rnd(i) - .5) * 6, y - hh * pp); }
    else { ctx.moveTo(gx - 16, y - hh * 0.18); ctx.lineTo(lerp(gx - 16, gx + 3 * sp + 16, pp), lerp(y - hh * 0.18, y - hh * 0.82, pp)); }
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- 3D keg ----------
const STRIKE_FOR = tapIn => Math.asin((-0.07 - tapIn) / 1.8);
function keg(st, o = {}) {
  const cvs = window.Keg.render(st);
  ctx.save(); if (o.filter) ctx.filter = o.filter; ctx.globalAlpha = o.alpha ?? 1;
  if (o.zoom) { ctx.translate(W / 2, H / 2); ctx.scale(o.zoom, o.zoom); ctx.translate(-W / 2, -H / 2); }
  ctx.drawImage(cvs, 0, 0); ctx.restore();
}
function shakeAt(t, times, amp = 0.05, dur = 0.35) {
  let sx = 0, sy = 0;
  for (const tt of times) { const d = t - tt; if (d >= 0 && d < dur) { const k = Math.exp(-d * 14) * amp; sx += Math.sin(d * 90) * k; sy += Math.cos(d * 77) * k * 0.7; } }
  return [sx, sy];
}
function swingAngle(t, strikes, ampMax = 0.75, ampMin = 0.34, tapPer = 0.0025, base = 0.05) {
  let n = 0; for (const s of strikes) if (t >= s) n++;
  const tapIn = base + n * tapPer, sA = STRIKE_FOR(tapIn);
  if (n === 0) {
    const s0 = strikes[0], wind = ampMax + 0.25;
    if (t < s0 - 0.5) return [0.5 + Math.sin(t * 2) * 0.015, tapIn, n];
    if (t < s0 - 0.16) return [lerp(0.5, wind, E.inOutSine(seg(t, s0 - 0.5, s0 - 0.2))), tapIn, n];
    return [lerp(wind, sA, E.inCubic(seg(t, s0 - 0.16, s0))), tapIn, n];
  }
  const prev = strikes[n - 1], next = strikes[n];
  if (next === undefined) { const d = t - prev; return [sA + 0.1 * Math.exp(-d * 5) * Math.abs(Math.sin(d * 9)), tapIn, n]; }
  const gap = next - prev, ph = (t - prev) / gap, amp = lerp(ampMin, ampMax, clamp((gap - 0.07) / 0.18)), up = 0.55;
  return [ph < up ? sA + amp * E.outCubic(ph / up) : sA + amp * (1 - E.inCubic((ph - up) / (1 - up))), tapIn, n];
}
const ARCH = { cam: [4.6, 0.3, 3.7], target: [-0.15, -0.38, 1.0] }, ARCH2 = { cam: [4.3, 0.15, 3.4], target: [-0.05, -0.42, 0.95] };

// ---------- dotted globe / maps ----------
const GEO = { world: [], europe: [], de: [], deOutline: [] };
function ringsOf(geom) { return geom.type === 'Polygon' ? [geom.coordinates] : geom.type === 'MultiPolygon' ? geom.coordinates : []; }
function rasterize(features, w, h, lon0, lon1, lat0, lat1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#fff';
  const px = lon => (lon - lon0) / (lon1 - lon0) * w, py = lat => (lat1 - lat) / (lat1 - lat0) * h;
  for (const f of features) for (const poly of ringsOf(f.geometry)) {
    for (const off of [-360, 0, 360]) {
      x.beginPath();
      for (const ring of poly) {
        let prev = null;
        ring.forEach((pt, i) => { let lon = pt[0]; if (prev !== null) { while (lon - prev > 180) lon -= 360; while (lon - prev < -180) lon += 360; } prev = lon; const X = px(lon + off), Y = py(pt[1]); i ? x.lineTo(X, Y) : x.moveTo(X, Y); });
        x.closePath();
      }
      x.fill('evenodd');
    }
  }
  const d = x.getImageData(0, 0, w, h).data;
  return (lon, lat) => { const X = Math.floor(px(lon)), Y = Math.floor(py(lat)); if (X < 0 || Y < 0 || X >= w || Y >= h) return false; return d[(Y * w + X) * 4] > 128; };
}
async function buildGeo() {
  const land = await (await fetch('node_modules/world-atlas/land-50m.json')).json();
  const lf = topojson.feature(land, land.objects.land).features;
  const isLand = rasterize(lf, 4096, 2048, -180, 180, -90, 90);
  for (let lat = -58; lat <= 82; lat += 1.35) { const st = 1.35 / Math.max(0.2, Math.cos(lat * Math.PI / 180)); for (let lon = -180; lon < 180; lon += st) if (isLand(lon, lat)) GEO.world.push([lon, lat]); }
  for (let lat = 35; lat <= 62; lat += 0.42) { const st = 0.42 / Math.cos(lat * Math.PI / 180); for (let lon = -12; lon < 32; lon += st) if (isLand(lon, lat)) GEO.europe.push([lon, lat]); }
  const cs = await (await fetch('node_modules/world-atlas/countries-50m.json')).json();
  const de = topojson.feature(cs, cs.objects.countries).features.filter(f => f.id === '276');
  const isDE = rasterize(de, 2000, 2000, 5, 16, 47, 55.5);
  GEO.deOutline = de.flatMap(f => ringsOf(f.geometry)).flat();
  for (let lat = 47.2; lat <= 55.2; lat += 0.13) { const st = 0.13 / Math.cos(lat * Math.PI / 180); for (let lon = 5.8; lon < 15.2; lon += st) if (isDE(lon, lat)) GEO.de.push([lon, lat]); }
}
// orthographic projection
function ortho(lon, lat, v) {
  const r = Math.PI / 180, l = (lon - v.lon) * r, p = lat * r, p0 = v.lat * r;
  const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  const x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
  return [v.cx + (FLIP ? -1 : 1) * v.R * x, v.cy - v.R * y, cosc];
}
// v = {lon, lat, R, cx, cy}; o = {dot, color, europe, de, alpha, sphere}
function globe(v, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  if (o.sphere !== false) {
    ctx.save(); softShadow(1.2);
    const g = ctx.createRadialGradient(v.cx - v.R * 0.35, v.cy - v.R * 0.4, v.R * 0.1, v.cx, v.cy, v.R);
    g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, o.sphereEdge || '#E4DFD6');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(v.cx, v.cy, v.R, 0, 7); ctx.fill(); ctx.restore();
  }
  const sets = [[GEO.world, 1 - (o.europe || 0) * 0.85]];
  if (o.europe) sets.push([GEO.europe, o.europe]);
  if (o.de) sets.push([GEO.de, o.de]);
  for (const [pts, a] of sets) {
    if (a <= 0.01) continue;
    const deg = pts === GEO.world ? 1.35 : pts === GEO.europe ? 0.42 : 0.13;
    const rr = o.dot ? o.dot : clamp(v.R * deg * 0.01745 * 0.17, 1.1, 9);
    ctx.fillStyle = o.color || '#2B2B2B';
    for (const [lon, lat] of pts) {
      const [x, y, c] = ortho(lon, lat, v);
      if (c <= 0.02 || x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      ctx.globalAlpha = (o.alpha ?? 1) * a * clamp(c * 2.5) * 0.9;
      const s = rr * (0.55 + 0.45 * c);
      ctx.fillRect(x - s, y - s, s * 2, s * 2);
    }
  }
  ctx.restore();
}
function geoOutline(rings, v, o = {}) {
  ctx.save(); ctx.strokeStyle = o.color || 'rgba(18,18,18,.55)'; ctx.lineWidth = o.w || 3; ctx.lineJoin = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
  if (o.fill) ctx.fillStyle = o.fill;
  for (const ring of rings) { ctx.beginPath(); ring.forEach(([lon, lat], i) => { const [x, y] = ortho(lon, lat, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); if (o.fill) ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function geoPin(lon, lat, v, t, o = {}) {
  const [x, y, c] = ortho(lon, lat, v); if (c <= 0) return [x, y, c];
  const col = o.color || C.sky, a = (o.alpha ?? 1) * clamp(c * 3);
  ctx.save(); ctx.globalAlpha = a;
  for (let k = 0; k < 2; k++) { const ph = ((t * 0.8 + k * 0.5) % 1); ctx.strokeStyle = col; ctx.globalAlpha = a * (1 - ph) * 0.7; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, (o.r || 10) + ph * (o.ring || 46), 0, 7); ctx.stroke(); }
  ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, o.r || 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  return [x, y, c];
}
// great-circle arc drawn with altitude bump, progress p
function geoArc(a, b, v, p, o = {}) {
  const r = Math.PI / 180, toV = ([lon, lat]) => [Math.cos(lat * r) * Math.cos(lon * r), Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r)];
  const A = toV(a), B = toV(b), dot = A[0] * B[0] + A[1] * B[1] + A[2] * B[2], om = Math.acos(clamp(dot, -1, 1));
  const n = 80, pts = [];
  for (let i = 0; i <= n * p; i++) {
    const f = i / n, s1 = Math.sin((1 - f) * om) / Math.sin(om), s2 = Math.sin(f * om) / Math.sin(om);
    const P = [A[0] * s1 + B[0] * s2, A[1] * s1 + B[1] * s2, A[2] * s1 + B[2] * s2];
    const lat = Math.asin(P[2]) / r, lon = Math.atan2(P[1], P[0]) / r;
    const [x, y, c] = ortho(lon, lat, v);
    const lift = 1 + (o.lift ?? 0.18) * Math.sin(Math.PI * f);
    pts.push([v.cx + (x - v.cx) * lift, v.cy + (y - v.cy) * lift, c]);
  }
  ctx.save(); ctx.strokeStyle = o.color || C.amber; ctx.lineWidth = o.w || 4; ctx.lineCap = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
  ctx.beginPath(); let on = false;
  for (const [x, y, c] of pts) { if (c > -0.05) { on ? ctx.lineTo(x, y) : ctx.moveTo(x, y); on = true; } else on = false; }
  ctx.stroke(); ctx.restore();
  return pts.length ? pts[pts.length - 1] : null;
}

// ---------- chapter card (lozenge wipe) ----------
function lozengeWipe(lt, dur = 0.75, col1 = C.greenD, col2 = C.green) {
  const cell = 120, cols = Math.ceil(W / cell) + 2, rows = Math.ceil(H / 40) + 2, wp = lt / dur;
  ctx.save();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = c * cell + (r % 2 ? cell / 2 : 0), cy = r * 40;
    const s = E.outCubic(clamp((wp - ((cx / W) * 0.55 + rnd(r * 31 + c) * 0.12)) / 0.35));
    if (s <= 0) continue;
    ctx.fillStyle = (r + c) % 2 ? col1 : col2;
    ctx.beginPath(); ctx.moveTo(cx, cy - 40 * s); ctx.lineTo(cx + 60 * s, cy); ctx.lineTo(cx, cy + 40 * s); ctx.lineTo(cx - 60 * s, cy); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function chapterCard(num, title, lt, dur) {
  lozengeWipe(lt);
  const fillA = E.inOut(seg(lt, 0.55, 0.95));
  ctx.fillStyle = C.greenD; ctx.globalAlpha = fillA; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  ctx.save(); ctx.globalAlpha = 0.12 * fillA; ctx.fillStyle = LOZ; ctx.fillRect(0, H - 60, W, 60); ctx.restore();
  brandLogo(W / 2, 318, 190, { white: true, align: 'center', alpha: E.outCubic(seg(lt, 0.8, 1.3)) });
  reveal(`CHAPTER ${num}`, W / 2, 455, seg(lt, 0.85, 1.4), { size: 28, weight: 700, fam: 'Epi', track: 12, align: 'center', stagger: 0.03, color: C.white });
  reveal(title, W / 2, 600, seg(lt, 0.95, 1.7), { size: 112, weight: 700, align: 'center', stagger: 0.018, color: C.white });
  // exit: card shrinks into a pill and blurs away
  const ex = seg(lt, dur - 0.45, dur);
  if (ex > 0) { ctx.fillStyle = `rgba(0,0,0,${E.inCubic(ex)})`; ctx.fillRect(0, 0, W, H); }
}

// ---------- timeline + sound cue registry ----------
const TL = { shots: [], fx: [], music: [] };
function fx(t, kind, g = 1, pan = 0) { TL.fx.push({ t: +t.toFixed(3), kind, g, pan: RTL ? -pan : pan }); }
function music(t0, t1, style, o = {}) { TL.music.push({ t0: +t0.toFixed(3), t1: +t1.toFixed(3), style, ...o }); }

// ---------- postcards (real photos and clips popping in) ----------
function postcard(img, cx, cy, w, h, rot, p, o = {}) {
  if (p <= 0 || !img) return;
  const sp = E.spring(clamp(p)), out = o.out ?? 0;
  const sc = lerp(0.55, 1, sp) * (1 - 0.15 * out);
  ctx.save(); ctx.translate(cx, cy + (1 - clamp(p * 1.6)) * 70 - out * 40); ctx.rotate(rot * lerp(2.2, 1, clamp(sp))); ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(p * 3) * (1 - out) * (o.alpha ?? 1);
  const b = o.border ?? 14, capH = o.caption ? 46 : 0;
  softShadow(1.4); ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b + capH); ctx.shadowColor = 'transparent';
  coverRect(img, -w / 2, -h / 2, w, h, { zoom: (o.zoom ?? 1.06) + 0.05 * clamp(p), fx: o.fx, fy: o.fy, filter: o.filter });
  if (o.caption) text(o.caption, -w / 2, h / 2 + b + 30, { size: 19, weight: 700, fam: 'Epi', track: 2, color: C.ink, maxW: w });
  if (o.credit) text(o.credit, w / 2 + b, h / 2 + b + capH + 24, { size: 14, weight: 500, fam: 'Epi', align: 'right', color: o.dark ? 'rgba(247,244,238,.85)' : 'rgba(18,18,18,.62)', shadow: o.dark ? 6 : 0, maxW: w + 2 * b });
  ctx.restore();
}

// ---------- real map (stitched OpenStreetMap tiles, Web Mercator) ----------
const MAPS = {};
async function loadMap(k) { const meta = await (await fetch(`../assets/maps/${k}.json`)).json(); await loadImg('map_' + k, `../assets/maps/${k}.png`); MAPS[k] = { meta, img: IMG['map_' + k] }; }
function mercPx(m, lon, lat) {
  const n = 2 ** m.meta.z, x = (lon + 180) / 360 * n, r = lat * Math.PI / 180, y = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n;
  return [(x - m.meta.x0) * 256, (y - m.meta.y0) * 256];
}
// draws the map so (camLon, camLat) sits at screen point (sx, sy) at scale s; returns lon/lat -> screen
function drawMap(m, camLon, camLat, s, o = {}) {
  const flip = FLIP, [mx, my] = mercPx(m, camLon, camLat), sx = flip ? W - (o.sx ?? W / 2) : (o.sx ?? W / 2), sy = o.sy ?? H / 2, ox = sx - mx * s, oy = sy - my * s;
  ltrAbout(W / 2, () => {
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; if (o.filter) ctx.filter = o.filter;
    ctx.fillStyle = '#EDEAE3'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(m.img, ox, oy, m.img.width * s, m.img.height * s); ctx.restore();
  });
  return (lon, lat) => { const [px, py] = mercPx(m, lon, lat), X = ox + px * s; return [flip ? W - X : X, oy + py * s]; };   // where to draw a pin so it lands on that place
}
function mapPin(x, y, t, o = {}) {
  const col = o.color || C.red, a = o.alpha ?? 1, r = o.r || 13;
  ctx.save(); ctx.globalAlpha = a;
  for (let k = 0; k < 2; k++) { const ph = ((t * 0.8 + k * 0.5) % 1); ctx.strokeStyle = col; ctx.globalAlpha = a * (1 - ph) * 0.6; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + ph * 50, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = a; softShadow(0.8); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
}

// ---------- the page's brand (brand.json) ----------
// logo files: IMG.logo (dark, for light backgrounds) and IMG.logoW (light, for dark or busy ones), loaded by video.html from brand.json.
// No logo file: the handle (or name) as a text mark. presence "none": nothing.
function brandLogo(x, y, w, o = {}) {
  if (BRAND.presence === 'none') return 0;
  const img = o.white ? (IMG.logoW || IMG.logo) : (IMG.logo || IMG.logoW);
  const lx0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  if (!img) {
    const s = BRAND.handle || BRAND.name || ''; if (!s) return 0;
    const size = Math.min(w * 0.3, w * 0.3 * w / Math.max(1, measure(s, w * 0.3, 700)));
    text(s, o.align === 'center' ? x : o.align === 'right' ? x : x, y + size * 0.85, { size, weight: 700, align: o.align || 'left', color: o.white ? '#fff' : C.ink, alpha: o.alpha ?? 1 });
    lbox('icon', lx0, y, w, size * 1.1, { s: 'brand mark' }); return size * 1.1;
  }
  const h = w * img.height / img.width;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.drawImage(img, lx0, y, w, h); lbox('icon', lx0, y, w, h, { s: 'brand logo' }); ctx.restore();
  return h;
}
// corner mark: picks the white or dark logo from the luminance behind it
function brandBug(a = 1) {
  if (a <= 0) return;
  const w = 150, x = W - 64 - w, y = 46, d = ctx.getImageData(FLIP ? W - x - w : x, y, w, 64).data;
  let L = 0; for (let i = 0; i < d.length; i += 16) L += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; L /= d.length / 16;
  const dark = clamp((L - 0.5) / 0.2);
  if (dark < 1) brandLogo(x, y, w, { white: true, alpha: a * 0.9 * (1 - dark) });
  if (dark > 0) brandLogo(x, y, w, { alpha: a * 0.9 * dark });
}

// ---------- handwriting, dashed arrows, circled labels ----------
function hand(s, x, y, o = {}) { text(s, x, y, { size: o.size || 54, weight: 600, fam: 'Hand', color: o.color || C.ink, align: o.align, alpha: o.alpha, shadow: o.shadow }); }
function dashedArrow(pts, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = o.color || C.ink; ctx.lineWidth = o.w || 4; ctx.setLineDash([14, 11]); ctx.lineCap = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
  const n = 40, q = []; for (let i = 0; i <= n * clamp(p); i++) { const u = i / n, a = 1 - u; q.push([a * a * pts[0][0] + 2 * a * u * pts[1][0] + u * u * pts[2][0], a * a * pts[0][1] + 2 * a * u * pts[1][1] + u * u * pts[2][1]]); }
  ctx.beginPath(); q.forEach((v, i) => i ? ctx.lineTo(...v) : ctx.moveTo(...v)); ctx.stroke(); ctx.setLineDash([]);
  if (p >= 0.98 && q.length > 2) { const [x1, y1] = q[q.length - 1], [x0, y0] = q[q.length - 3], ang = Math.atan2(y1 - y0, x1 - x0); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(ang + 2.6) * 22, y1 + Math.sin(ang + 2.6) * 22); ctx.lineTo(x1, y1); ctx.lineTo(x1 + Math.cos(ang - 2.6) * 22, y1 + Math.sin(ang - 2.6) * 22); ctx.stroke(); }
  ctx.restore();
}
function scribbleOval(cx, cy, rx, ry, p, o = {}) {
  if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = o.color || C.ink; ctx.lineWidth = o.w || 3.5; ctx.lineCap = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
  ctx.beginPath(); const n = 90, turns = 1.85;
  for (let i = 0; i <= n * clamp(p); i++) { const u = i / n, a = -0.6 + u * Math.PI * 2 * turns, wob = 1 + 0.035 * Math.sin(u * 23 + (o.seed || 0)); const px = cx + Math.cos(a) * rx * wob * (1 + 0.04 * u), py = cy + Math.sin(a) * ry * wob * (1 - 0.05 * u); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke(); ctx.restore();
}

// ---------- desk props: wallet and euro notes ----------
function deskBG(t) {
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#8FCFCF'); g.addColorStop(1, '#6FB3B6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#2E5E61'; for (let x = 40; x < W; x += 60) for (let y = 40; y < H; y += 60) { ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); } ctx.restore();
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,40,45,.35)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
const NOTE = { 10: ['#E8A39B', '#B5574D'], 20: ['#8FB7DB', '#3F6E99'], 50: ['#F2B36B', '#B36A16'], 100: ['#9ACB86', '#3E7E2C'], 200: ['#F0D67A', '#A88A1E'] };
function euroNote(cx, cy, w, val, rot = 0, o = {}) {
  const [f, d] = NOTE[val] || NOTE[50], h = w * 0.52;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.globalAlpha *= o.alpha ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = f; rrect(-w / 2, -h / 2, w, h, 8); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = d; ctx.lineWidth = 3; rrect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 5); ctx.stroke();
  ctx.globalAlpha *= 0.35; ctx.fillStyle = d; ctx.beginPath(); ctx.arc(w * 0.18, 0, h * 0.28, 0, 7); ctx.fill(); ctx.globalAlpha /= 0.35;
  text('€' + val, -w / 2 + 22, h / 2 - 22, { size: h * 0.36, weight: 700, color: d });
  text(String(val), w / 2 - 20, -h / 2 + h * 0.34, { size: h * 0.22, weight: 700, color: d, align: 'right' });
  ctx.restore();
}
// top-down bifold wallet; open (0..1) lifts the top flap so notes can come out
function wallet(cx, cy, w, o = {}) {
  const h = w * 0.7;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot || 0);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#7B3A22'); g.addColorStop(1, '#4E2213');
  ctx.fillStyle = g; rrect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(240,200,160,.55)'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 7]); rrect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 18); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,.06)'; rrect(-w / 2 + 10, -h / 2 + 10, w - 20, h * 0.3, 18); ctx.fill();
  ctx.restore();
}

// ---------- booking-style date picker (two months) ----------
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function datePicker(b, t, st) {
  card(b, '#fff');
  const pad = 46, top = b.y + 150, colW = (b.w - pad * 3) / 2, cell = colW / 7, rowH = Math.min(cell * 0.82, 64);
  brandLogo(b.x + pad, b.y + 40, 190);
  if (st.chips) st.chips.forEach((c, i) => { const x = b.x + b.w - pad - (st.chips.length - i) * 250 + 10; ctx.fillStyle = '#F1F3EE'; rrect(x, b.y + 46, 236, 58, 29); ctx.fill(); text(c, x + 118, b.y + 84, { size: 22, weight: 600, fam: 'Epi', align: 'center', color: C.ink }); });
  const pos = {};
  st.months.forEach(([yy, mm], k) => {
    const x0 = b.x + pad + k * (colW + pad);
    text(`${MONTHS[mm - 1]} ${yy}`, x0 + colW / 2, top + 6, { size: 30, weight: 700, align: 'center', color: C.ink });
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => text(d, x0 + cell * (i + 0.5), top + 52, { size: 18, weight: 700, fam: 'Epi', align: 'center', color: C.mute }));
    const first = (new Date(Date.UTC(yy, mm - 1, 1)).getUTCDay() + 6) % 7, nd = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
    for (let d = 1; d <= nd; d++) { const i = first + d - 1, cx = x0 + cell * (i % 7 + 0.5), cy = top + 96 + Math.floor(i / 7) * rowH; pos[`${yy}-${mm}-${d}`] = [cx, cy]; }
  });
  const key = a => `${a[0]}-${a[1]}-${a[2]}`, ord = a => Date.UTC(a[0], a[1] - 1, a[2]);
  const inR = (a, r) => ord(a) >= ord(r[0]) && ord(a) <= ord(r[1]);
  const days = Object.keys(pos).map(k => k.split('-').map(Number));
  if (st.fest) for (const a of days) if (inR(a, st.fest)) { const [cx, cy] = pos[key(a)]; ctx.fillStyle = `rgba(225,125,0,${0.16 * (st.festA ?? 1)})`; ctx.fillRect(cx - cell / 2, cy - rowH / 2 + 2, cell, rowH - 4); }
  for (const s of st.sel || []) {
    if (s.p <= 0) continue;
    const span = days.filter(a => inR(a, [s.from, s.to])).sort((u, v) => ord(u) - ord(v)), n = Math.max(1, Math.ceil(span.length * clamp(s.p)));
    ctx.fillStyle = s.light || hexA(C.green, .35);
    span.slice(0, n).forEach(a => { const [cx, cy] = pos[key(a)]; ctx.fillRect(cx - cell / 2, cy - 26, cell, 52); });
    [span[0], span[n - 1]].forEach(a => { const [cx, cy] = pos[key(a)]; ctx.fillStyle = s.color || C.greenD; ctx.beginPath(); ctx.arc(cx, cy, 27, 0, 7); ctx.fill(); });
  }
  for (const a of days) { const [cx, cy] = pos[key(a)], sel = (st.sel || []).some(s => s.p > 0 && (key(a) === key(s.from) || (s.p >= 1 && key(a) === key(s.to)))); text(String(a[2]), cx, cy + 9, { size: 24, weight: 600, fam: 'Epi', align: 'center', color: sel ? '#fff' : C.ink }); }
  if (st.fest && (st.festA ?? 1) > 0) { const a = days.find(d => inR(d, st.fest)); const [cx, cy] = pos[key(a)]; text('OKTOBERFEST', cx - cell / 2 + 4, cy - rowH / 2 - 4, { size: 15, weight: 700, fam: 'Epi', track: 2, color: C.amber, alpha: st.festA ?? 1 }); }
  for (const s of st.sel || []) if (s.price && s.priceP > 0) { const span = days.filter(a => inR(a, [s.from, s.to])), a = span[Math.floor(span.length / 2)], [cx, cy] = pos[key(a)]; pill(cx, cy + 62, s.price, { size: 24, fam: 'Clash', weight: 700, track: 0, scale: E.outBack(clamp(s.priceP)), fill: s.priceFill || C.ink, color: s.priceColor || C.white }); }
  return a => pos[key(a)] || [b.x + b.w / 2, b.y + b.h / 2];
}

// ---------- neon bars on a dark stage ----------
function neonBars(vals, x0, y0, w, h, p, o = {}) {
  const n = vals.length, bw = w / n, mx = o.max || Math.max(...vals);
  ctx.save(); ctx.shadowColor = o.glow || hexA(C.green, .9); ctx.shadowBlur = 14;
  for (let i = 0; i < n; i++) { const q = clamp(p * 1.4 - i / n * 0.4); if (q <= 0) continue; const bh = vals[i] / mx * h * E.outCubic(q); ctx.fillStyle = i / n > 0.5 ? (o.hot || '#B5E61D') : (o.cold || '#5E9E1A'); ctx.globalAlpha = 0.55 + 0.45 * q; ctx.fillRect(x0 + i * bw + bw * 0.18, y0 - bh, bw * 0.64, bh); }
  ctx.restore();
}
function glowArrow(pts, p, o = {}) {
  if (p <= 0) return;
  const n = 60, q = []; for (let i = 0; i <= n * clamp(p); i++) { const u = i / n, a = 1 - u; q.push([a * a * pts[0][0] + 2 * a * u * pts[1][0] + u * u * pts[2][0], a * a * pts[0][1] + 2 * a * u * pts[1][1] + u * u * pts[2][1]]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [wd, col, bl] of [[34, hexA(C.green, .25), 40], [16, C.green, 18], [5, '#F2FFD0', 0]]) { ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.shadowColor = C.green; ctx.shadowBlur = bl; ctx.beginPath(); q.forEach((v, i) => i ? ctx.lineTo(...v) : ctx.moveTo(...v)); ctx.stroke(); }
  if (q.length > 3) { const [x1, y1] = q[q.length - 1], [xa, ya] = q[q.length - 4], ang = Math.atan2(y1 - ya, x1 - xa); ctx.fillStyle = C.green; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(x1 + Math.cos(ang) * 40, y1 + Math.sin(ang) * 40); ctx.lineTo(x1 + Math.cos(ang + 2.3) * 40, y1 + Math.sin(ang + 2.3) * 40); ctx.lineTo(x1 + Math.cos(ang - 2.3) * 40, y1 + Math.sin(ang - 2.3) * 40); ctx.fill(); }
  ctx.restore();
  return q[q.length - 1];
}
