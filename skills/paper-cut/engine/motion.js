// Paper-cut motion engine: several lit 3D sets, one camera feel.
// Every output frame is N sub-frames averaged, which gives real motion blur (time jitter), real depth of field
// (aperture jitter with a fixed focus plane) and anti-aliasing (pixel jitter) in one pass.
// Sets join through circular portals: the next set is seen inside a projected circle of the current one.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (name) => gsap.parseEase(name);
export const ramp = (t, a, b, e = 'power2.inOut') => ease(e)(clamp((t - a) / (b - a)));

// keys: [[time, {channel: value}], ...]; smooth through every key, so the camera never stops and restarts
export function track(keys) {
  const names = Object.keys(keys[0][1]);
  const full = [];
  keys.forEach(([t, v]) => full.push([t, { ...(full.length ? full[full.length - 1][1] : {}), ...v }]));
  const slope = (i, k) => {
    if (i === 0 || i === full.length - 1) return 0;
    const [a, A] = full[i - 1], [b, B] = full[i], [c, C] = full[i + 1];
    const l = (B[k] - A[k]) / (b - a), r = (C[k] - B[k]) / (c - b);
    return l * r <= 0 ? 0 : 2 / (1 / l + 1 / r);      // harmonic mean: smooth, no overshoot
  };
  const m = full.map((_, i) => Object.fromEntries(names.map(k => [k, slope(i, k)])));
  return (t) => {
    if (t <= full[0][0]) return { ...full[0][1] };
    if (t >= full[full.length - 1][0]) return { ...full[full.length - 1][1] };
    let i = 0;
    while (t > full[i + 1][0]) i++;
    const [a, A] = full[i], [b, B] = full[i + 1], d = b - a, p = (t - a) / d, out = {};
    for (const k of names) out[k] = (2 * p ** 3 - 3 * p * p + 1) * A[k] + (p ** 3 - 2 * p * p + p) * d * m[i][k] + (-2 * p ** 3 + 3 * p * p) * B[k] + (p ** 3 - p * p) * d * m[i + 1][k];
    return out;
  };
}

export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export async function image(url) { const i = new Image(); i.src = url; await i.decode(); return i; }

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

export function texture(src, srgb = true) {
  const t = new THREE.Texture(src);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

export function tint(img, colour) {
  const [c, x] = canvas(img.width, img.height);
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height);
  return c;
}

// flat type that lives in the set. height = cap line height in world units; maxW squeezes the size down to fit.
export function type(text, { font, colour = '#F3EBDD', height = .5, maxW = 99, bg = null, pad = .12, lit = false, shadow = false } = {}) {
  const px = 260, [m, mx] = canvas(8, 8);
  const face = font.startsWith('italic ') ? `italic ${px}px ${font.slice(7)}` : `${px}px ${font}`;
  mx.font = face;
  const p = px * pad, tw = Math.ceil(mx.measureText(text).width + p * 2), th = Math.ceil(px * 1.16);
  const [c, x] = canvas(tw, th);
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, tw, th); }
  if (shadow) { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 22; x.shadowOffsetY = 8; }
  x.font = face; x.fillStyle = colour; x.textBaseline = 'middle'; x.fillText(text, p, th * .54);
  let h = height, w = h * tw / th;
  if (w > maxW) { h *= maxW / w; w = maxW; }
  const M = lit ? THREE.MeshLambertMaterial : THREE.MeshBasicMaterial;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new M({ map: texture(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  mesh.renderOrder = 5;
  return mesh;
}

// paper cut-out: torn cream edge, printed halftone, optional red blindfolds, hinged on its bottom edge
export function cutout(img, height, { mono = true, warm = '#E7D3B4', folds = [], crop = 1, seed = 1, glow = .12 } = {}) {
  const R = rng(seed), sh = img.height * crop, k = 1100 / sh, w = Math.round(img.width * k), h = 1100, pad = 34;
  const [c, x] = canvas(w + pad * 2, h + pad);
  const [pic, p] = canvas(w, h);
  p.filter = mono ? 'grayscale(1) contrast(1.5) brightness(.94)' : 'contrast(1.08) saturate(1.1)';
  p.drawImage(img, 0, 0, img.width, sh, 0, 0, w, h);
  p.filter = 'none';
  p.globalCompositeOperation = 'source-atop';
  if (mono) { p.globalAlpha = .28; p.fillStyle = warm; p.fillRect(0, 0, w, h); }
  p.globalAlpha = .22; p.fillStyle = '#100806';
  for (let y = 0, row = 0; y < h; y += 7, row++) for (let X = row % 2 ? 3.5 : 0; X < w; X += 7) { p.beginPath(); p.arc(X, y, 1.7, 0, TAU); p.fill(); }
  p.globalAlpha = 1;
  const edge = tint(pic, '#F1E7D5');
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r = 5 + R() * 6; x.drawImage(edge, pad + Math.cos(a) * r, pad + Math.sin(a) * r); }
  x.drawImage(pic, pad, pad);
  for (const [x0, x1, y, rot = 0, tail = 1] of folds) {
    const L = (x1 - x0) * w, bh = Math.max(24, L * .27);
    x.save(); x.translate(pad + (x0 + x1) / 2 * w, pad + y * h); x.rotate(rot);
    const g = x.createLinearGradient(0, -bh / 2, 0, bh / 2);
    g.addColorStop(0, '#8E0B12'); g.addColorStop(.35, '#F0262C'); g.addColorStop(.6, '#C4161C'); g.addColorStop(1, '#6E070C');
    x.fillStyle = g;
    x.beginPath(); x.moveTo(-L / 2, -bh / 2); x.quadraticCurveTo(0, -bh * .65, L / 2, -bh / 2);
    x.lineTo(L / 2, bh / 2); x.quadraticCurveTo(0, bh * .68, -L / 2, bh / 2); x.closePath(); x.fill();
    if (tail) {
      const e = tail * L / 2;
      x.beginPath(); x.moveTo(e, -bh * .2); x.lineTo(e + tail * bh * 1.3, bh * .5); x.lineTo(e + tail * bh * 1.1, bh * 1.2); x.lineTo(e - tail * bh * .1, bh * .4); x.fill();
    }
    x.restore();
  }
  const map = texture(c), g = new THREE.PlaneGeometry(height * c.width / c.height, height);
  g.translate(0, height / 2, 0);
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow, alphaTest: .5, side: THREE.DoubleSide }));
  mesh.castShadow = true;
  return mesh;
}

export function shadows(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

// crimped bottle cap, face up
export function cap(radius, colour, face = null) {
  const g = new THREE.Group();
  const s = new THREE.CylinderGeometry(radius * .93, radius, radius * .42, 168, 3, true), P = s.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), low = clamp(.5 - P.getY(i) / (radius * .42)), k = 1 + .075 * low * Math.cos(Math.atan2(x, z) * 21);
    P.setX(i, x * k); P.setZ(i, z * k);
  }
  s.computeVertexNormals();
  const metal = new THREE.MeshPhysicalMaterial({ color: colour, metalness: .55, roughness: .27, clearcoat: 1, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(s, metal));
  const top = new THREE.Mesh(new THREE.CircleGeometry(radius * .935, 72), face ? new THREE.MeshPhysicalMaterial({ map: texture(face), roughness: .3, clearcoat: 1 }) : metal);
  top.rotation.x = -Math.PI / 2; top.position.y = radius * .212; g.add(top);
  return shadows(g);
}

export class Film {
  constructor() {
    const [out, ctx] = canvas(W, H); this.out = out; this.ctx = ctx;
    const r = this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = .98;
    const gl = r.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    this.gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown';
    this.env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
    const rt = (depthBuffer) => new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer });
    this.A = rt(true); this.B = rt(true); this.sum = rt(false);
    this.quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    const quad = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); return s; };
    this.mixU = { a: { value: null }, b: { value: null }, c: { value: new THREE.Vector2() }, rad: { value: 0 }, w: { value: 1 }, rim: { value: new THREE.Color(0xffffff) } };
    this.mix = quad(new THREE.ShaderMaterial({
      uniforms: this.mixU, vertexShader, depthTest: false, depthWrite: false, transparent: true, toneMapped: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      fragmentShader: `uniform sampler2D a, b; uniform vec2 c; uniform float rad, w; uniform vec3 rim; varying vec2 vUv;
        void main(){
          vec3 col = texture2D(a, vUv).rgb;
          if (rad > 0.) {
            float d = length(vUv * vec2(${W}., ${H}.) - c);
            if (d < rad) col = texture2D(b, vUv).rgb;
            float band = max(3., rad * .035);
            col = mix(col, rim, (1. - smoothstep(0., band, abs(d - rad))) * .9);
          }
          gl_FragColor = vec4(col * w, w);
        }`,
    }));
    this.finU = { src: { value: this.sum.texture }, time: { value: 0 }, ca: { value: 0 } };
    this.fin = quad(new THREE.ShaderMaterial({
      uniforms: this.finU, vertexShader, depthTest: false,
      fragmentShader: `uniform sampler2D src; uniform float time, ca; varying vec2 vUv;
        float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        void main(){
          vec2 d = vUv - .5, o = d * dot(d, d) * ca;
          vec3 col = vec3(texture2D(src, vUv + o).r, texture2D(src, vUv).g, texture2D(src, vUv - o).b);
          col *= 1. - .30 * smoothstep(.30, .78, length(d * vec2(.95, 1.)));
          gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb += (hash(gl_FragCoord.xy + floor(time * 30.) * 17.) - .5) * .028;
        }`,
    }));
  }

  set(scene, bg, fog = 0, env = .35) {
    scene.background = new THREE.Color(bg);
    if (fog) scene.fog = new THREE.FogExp2(bg, fog);
    scene.environment = this.env; scene.environmentIntensity = env;
    return scene;
  }

  // v: px py pz tx ty tz roll(deg) fov ap(erture radius)
  aim(cam, v, lens, jitter) {
    cam.fov = v.fov; cam.aspect = W / H; cam.near = .03; cam.far = 80; cam.updateProjectionMatrix();
    cam.position.set(v.px, v.py, v.pz); cam.up.set(...(v.up || [0, 1, 0])).normalize(); cam.lookAt(v.tx, v.ty, v.tz); cam.rotateZ(v.roll * Math.PI / 180); cam.updateMatrixWorld();
    const focus = Math.hypot(v.px - v.tx, v.py - v.ty, v.pz - v.tz), e = cam.projectionMatrix.elements, dx = lens[0] * v.ap, dy = lens[1] * v.ap;
    cam.position.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), dx);
    cam.position.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), dy);
    e[8] += -e[0] * dx / focus + 2 * jitter[0] / W;
    e[9] += -e[5] * dy / focus + 2 * jitter[1] / H;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
  }

  // state(t) -> {a: {scene, cam, v}, b?: the same, portal?: {point, radius, rim}}
  frame(t, n, state, overlay) {
    const r = this.r, u = this.mixU;
    r.setRenderTarget(this.sum); r.setClearColor(0x000000, 0); r.clear();
    const halton = (i, b) => { let f = 1, o = 0; while (i) { f /= b; o += f * (i % b); i = Math.floor(i / b); } return o - .5; };
    let speed = 0;
    for (let i = 0; i < n; i++) {
      const ts = Math.max(0, t + ((i + .5) / n - .5) * .55 / 30);      // 200 degree shutter
      const k = (i * 7) % n, rad = Math.sqrt((k + .5) / n), ang = k * 2.39996;
      const lens = [Math.cos(ang) * rad, Math.sin(ang) * rad], jit = [halton(i + 1, 2), halton(i + 1, 3)];
      const s = state(ts);
      this.aim(s.a.cam, s.a.v, lens, jit);
      r.setRenderTarget(this.A); r.render(s.a.scene, s.a.cam);
      u.a.value = this.A.texture; u.w.value = 1 / n; u.rad.value = 0;
      if (s.b && (s.portal.radius > 0 || s.portal.px > 0)) {
        this.aim(s.b.cam, s.b.v, lens, jit);
        r.setRenderTarget(this.B); r.render(s.b.scene, s.b.cam);
        const p = s.portal.point.clone().project(s.a.cam), right = new THREE.Vector3().setFromMatrixColumn(s.a.cam.matrixWorld, 0);
        const q = s.portal.point.clone().addScaledVector(right, s.portal.radius || 0).project(s.a.cam);
        u.b.value = this.B.texture; u.c.value.set((p.x + 1) / 2 * W, (p.y + 1) / 2 * H);
        u.rad.value = s.portal.px ?? Math.hypot((q.x - p.x) / 2 * W, (q.y - p.y) / 2 * H); u.rim.value.set(s.portal.rim);
      }
      r.autoClear = false; r.setRenderTarget(this.sum); r.render(this.mix, this.quadCam); r.autoClear = true;
      speed = s.whip || 0;
    }
    this.finU.time.value = t; this.finU.ca.value = .003 + speed * .012;
    r.setRenderTarget(null); r.render(this.fin, this.quadCam);
    this.ctx.drawImage(r.domElement, 0, 0);
    if (overlay) overlay(this.ctx, t);
    return this.out.toDataURL('image/jpeg', .96).split(',')[1];
  }
}
