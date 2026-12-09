/* The 3D flythrough sketch, part two: the page's diagrams as solid things that stand up from the road (2 Dec 2026,
   Dee: "need more 3D for the diagrams as well, not just text"). One more WebGL2 canvas, in front of the page, see-through,
   drawn with the same camera as the road. Every model is made here from plain shapes; the words on them are the words of
   the flat drawings (img/anita-scene.svg, img/ch/nenai-memory.svg). Curl is her own model and moves from Curl's site,
   packed by flythrough-curl-bake.mjs. No library, nothing loaded from outside. */
(() => {
'use strict';
const HERE = document.currentScript ? document.currentScript.src : document.baseURI;
window.FlySolids = function () {
const cv = document.createElement('canvas'); cv.className = 'fly-gl fly-front'; cv.setAttribute('aria-hidden', 'true');
const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' });
if (!gl) return null;

// ------------------------------------------------------------------ small matrix kit (column-major, as WebGL wants it)
const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const all = (...m) => m.reduce(mul);
const T = (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const S = (s, sy = s, sz = s) => [s, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1];
const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };   // RX(+a): a standing thing leans back, its face turns up to the reader
const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const RAD = Math.PI / 180, TAU = 6.283185, STAND = RX(-Math.PI / 2);           // STAND: a shape drawn lying (x, y) stands up, its top face to the reader
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

// colours
const CLAY = hex('#F0F1F5'), CLAY2 = hex('#C6CAD6'), INK = hex('#15161D'), INK2 = hex('#2A2C37'), CYAN = hex('#00D4FF'), AMBER = hex('#FFB15C'), PINK = hex('#FF4F9A'), VIO = hex('#8A6CFF'), AQUA = hex('#3FE0FF'), WHITE = [1, 1, 1];
const NENAI = (k) => { const s = [[0, AMBER], [.38, PINK], [.72, VIO], [1, AQUA]]; k = clamp(k); for (let i = 1; i < 4; i++) if (k <= s[i][0]) return blend(s[i - 1][1], s[i][1], (k - s[i - 1][0]) / (s[i][0] - s[i - 1][0])); return AQUA; };
const HEAT = (k) => { const s = [[0, hex('#1A78C9')], [.34, CYAN], [.66, AMBER], [1, hex('#FF5A52')]]; k = clamp(k); for (let i = 1; i < 4; i++) if (k <= s[i][0]) return blend(s[i - 1][1], s[i][1], (k - s[i - 1][0]) / (s[i][0] - s[i - 1][0])); return s[3][1]; };
const LIT = 0, GLOW = 1, PIC = 2, SCREEN = 3, GLOSS = 4, CLEAR = 5, POOL = 6, LIGHT = 7;  // how a surface is drawn

// ------------------------------------------------------------------ shapes
class Mesh {
  constructor() { this.d = []; this.m = I(); }
  at(M, f) { const o = this.m; this.m = mul(o, M); f(this); this.m = o; return this; }
  v(p, n, c, u = 0, w = 0, k = LIT) { const m = this.m, q = nrm([m[0] * n[0] + m[4] * n[1] + m[8] * n[2], m[1] * n[0] + m[5] * n[1] + m[9] * n[2], m[2] * n[0] + m[6] * n[1] + m[10] * n[2]]);
    this.d.push(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], q[0], q[1], q[2], c[0], c[1], c[2], u, w, k); }
  tri(a, b, c, n, col, k) { this.v(a, n, col, 0, 0, k); this.v(b, n, col, 0, 0, k); this.v(c, n, col, 0, 0, k); }
  quad(a, b, c, d, n, col, k = LIT, uv = [0, 0, 0, 0]) { const A = [uv[0], uv[1]], B = [uv[2], uv[1]], C = [uv[2], uv[3]], D = [uv[0], uv[3]]; const V = (p, t) => this.v(p, n, col, t[0], t[1], k); V(a, A); V(b, B); V(c, C); V(a, A); V(c, C); V(d, D); return this; }
  // a rounded box: plan w by d about (x, y), corner radius r, from z0 to z1, its top edge cut by c
  rbox(x, y, w, d, r, z0, z1, c, col, k = LIT, top = col) {
    const o = [], N = r > 3 ? 5 : 1; for (const [sx, sy, t0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= N; i++) { const a = (t0 + i / N) * Math.PI / 2; o.push([x + sx * (w / 2 - r), y + sy * (d / 2 - r), Math.cos(a), Math.sin(a)]); }
    const P = (q, z, R) => [q[0] + q[2] * R, q[1] + q[3] * R, z], n = o.length;
    for (let i = 0; i < n; i++) { const a = o[i], b = o[(i + 1) % n], na = [a[2], a[3], 0], nb = [b[2], b[3], 0], a0 = P(a, z0, r), b0 = P(b, z0, r), a1 = P(a, z1 - c, r), b1 = P(b, z1 - c, r), a2 = P(a, z1, r - c), b2 = P(b, z1, r - c);
      this.v(a0, na, col, 0, 0, k); this.v(b0, nb, col, 0, 0, k); this.v(b1, nb, col, 0, 0, k); this.v(a0, na, col, 0, 0, k); this.v(b1, nb, col, 0, 0, k); this.v(a1, na, col, 0, 0, k);
      const ca = [a[2], a[3], 1], cb = [b[2], b[3], 1]; this.v(a1, ca, col, 0, 0, k); this.v(b1, cb, col, 0, 0, k); this.v(b2, cb, col, 0, 0, k); this.v(a1, ca, col, 0, 0, k); this.v(b2, cb, col, 0, 0, k); this.v(a2, ca, col, 0, 0, k);
      this.tri([x, y, z1], a2, b2, [0, 0, 1], top, k); this.tri([x, y, z0], a0, b0, [0, 0, -1], col, k); }
    return this;
  }
  box(x0, y0, z0, x1, y1, z1, col, k = LIT) { return this.rbox((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, Math.min(2, (x1 - x0) / 3, (y1 - y0) / 3), z0, z1, Math.min(1.4, (x1 - x0) / 4, (y1 - y0) / 4, (z1 - z0) / 3), col, k); }
  cyl(x, y, z0, z1, r0, r1, col, n = 36, k = LIT, c = 1.5) {
    c = Math.min(c, r1 * .4, (z1 - z0) * .3); const sl = (r0 - r1) / Math.max(1e-3, z1 - z0); for (let i = 0; i < n; i++) { const A = i / n * TAU, B = (i + 1) / n * TAU, q = (t, r, z) => [x + Math.cos(t) * r, y + Math.sin(t) * r, z], na = [Math.cos(A), Math.sin(A), sl], nb = [Math.cos(B), Math.sin(B), sl], V = (p, m) => this.v(p, m, col, 0, 0, k);
      V(q(A, r0, z0), na); V(q(B, r0, z0), nb); V(q(B, r1, z1 - c), nb); V(q(A, r0, z0), na); V(q(B, r1, z1 - c), nb); V(q(A, r1, z1 - c), na); const ca = [na[0], na[1], 1], cb = [nb[0], nb[1], 1]; V(q(A, r1, z1 - c), ca); V(q(B, r1, z1 - c), cb); V(q(B, r1 - c, z1), cb); V(q(A, r1, z1 - c), ca); V(q(B, r1 - c, z1), cb); V(q(A, r1 - c, z1), ca);
      this.tri([x, y, z1], q(A, r1 - c, z1), q(B, r1 - c, z1), [0, 0, 1], col, k); this.tri([x, y, z0], q(A, r0, z0), q(B, r0, z0), [0, 0, -1], col, k); }
    return this;
  }
  sph(x, y, z, r, col, k = LIT, sx = 1, sy = 1, sz = 1, n = 18, m = 12) { const q = (i, j) => { const a = i / n * TAU, b = j / m * Math.PI; return [Math.sin(b) * Math.cos(a), Math.sin(b) * Math.sin(a), Math.cos(b)]; }, V = (u) => this.v([x + u[0] * r * sx, y + u[1] * r * sy, z + u[2] * r * sz], [u[0] / sx, u[1] / sy, u[2] / sz], col, 0, 0, k); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = q(i, j), b = q(i + 1, j), c = q(i + 1, j + 1), d = q(i, j + 1); V(a); V(b); V(c); V(a); V(c); V(d); } return this; }
  tube(pts, r, col, k = LIT, n = 10, shut = false, up = [0, 0, 1]) {
    const L = pts.length, fr = [], R = (i) => typeof r === 'function' ? r(i / (L - 1)) : r; for (let i = 0; i < L; i++) { const a = pts[shut ? (i - 1 + L) % L : Math.max(0, i - 1)], b = pts[shut ? (i + 1) % L : Math.min(L - 1, i + 1)], t = nrm(sub(b, a)); let s = crs(t, up); if (Math.hypot(...s) < .05) s = crs(t, [1, 0, 0]); s = nrm(s); fr.push([s, nrm(crs(s, t))]); }
    const q = (i, j) => { const a = j / n * TAU, [s, u] = fr[i], c = Math.cos(a), d = Math.sin(a), m = [s[0] * c + u[0] * d, s[1] * c + u[1] * d, s[2] * c + u[2] * d], p = pts[i], w = R(i); return [[p[0] + m[0] * w, p[1] + m[1] * w, p[2] + m[2] * w], m]; }, cl = (i) => typeof col === 'function' ? col(i / (L - 1)) : col;
    for (let i = 0; i < L - (shut ? 0 : 1); i++) { const e = (i + 1) % L, ca = cl(i), cb = cl(e); for (let j = 0; j < n; j++) { const a = q(i, j), b = q(e, j), c = q(e, j + 1), d = q(i, j + 1); this.v(a[0], a[1], ca, 0, 0, k); this.v(b[0], b[1], cb, 0, 0, k); this.v(c[0], c[1], cb, 0, 0, k); this.v(a[0], a[1], ca, 0, 0, k); this.v(c[0], c[1], cb, 0, 0, k); this.v(d[0], d[1], ca, 0, 0, k); } }
    return this;
  }
  ring(x, y, z, R, r, col, k = LIT, n = 48) { return this.tube([...Array(n)].map((_, i) => [x + Math.cos(i / n * TAU) * R, y + Math.sin(i / n * TAU) * R, z]), r, col, k, 8, true); }
  // a four-sided funnel: plan w0 by d0 at z0, w1 by d1 at z1 (no lids)
  funnel(x, y, z0, z1, w0, d0, w1, d1, col, k = LIT) { const a = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const p = a[i], q = a[(i + 1) % 4], A = [x + p[0] * w0 / 2, y + p[1] * d0 / 2, z0], B = [x + q[0] * w0 / 2, y + q[1] * d0 / 2, z0], C = [x + q[0] * w1 / 2, y + q[1] * d1 / 2, z1], D = [x + p[0] * w1 / 2, y + p[1] * d1 / 2, z1]; let n = nrm(crs(sub(B, A), sub(D, A))); if (n[0] * (p[0] + q[0]) + n[1] * (p[1] + q[1]) < 0) n = n.map((v) => -v); this.quad(A, B, C, D, n, col, k); } return this; }
  // a standing tape: a path on the ground given a height and a thickness; `cap(k)` colours its top edge
  tape(pts, z0, z1, th, col, cap) { const n = pts.length, N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], t = nrm([b[0] - a[0], b[1] - a[1], 0]); return [-t[1], t[0], 0]; }), o = (i, s) => [pts[i][0] + N[i][0] * th / 2 * s, pts[i][1] + N[i][1] * th / 2 * s];
    for (let i = 0; i < n - 1; i++) { for (const s of [1, -1]) { const a = o(i, s), b = o(i + 1, s), na = N[i].map((v) => v * s), nb = N[i + 1].map((v) => v * s); this.v([...a, z0], na, col); this.v([...b, z0], nb, col); this.v([...b, z1], nb, col); this.v([...a, z0], na, col); this.v([...b, z1], nb, col); this.v([...a, z1], na, col); }
      const c = cap ? cap(i / (n - 1)) : col, A = o(i, 1), B = o(i + 1, 1), C = o(i + 1, -1), D = o(i, -1); this.quad([...A, z1], [...B, z1], [...C, z1], [...D, z1], [0, 0, 1], c, cap ? GLOW : LIT); }
    for (const [i, s] of [[0, -1], [n - 1, 1]]) { const A = o(i, 1), B = o(i, -1), t = [N[i][1] * s, -N[i][0] * s, 0]; this.quad([...A, z0], [...B, z0], [...B, z1], [...A, z1], t, col); } return this; }
  make() { const b = gl.createBuffer(), a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.d), gl.STATIC_DRAW); for (const [i, n, o] of [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 3, 9]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o * 4); } gl.bindVertexArray(null); const n = this.d.length / 12; this.d = null; return { a, b, n }; }
}
const solid = (f) => { const m = new Mesh(); f(m); return m.make(); };

// ------------------------------------------------------------------ the words and screens on the models: one sheet of pictures
const AT = 2048, AH = 2560, page = document.createElement('canvas'), ink = page.getContext('2d'); page.width = AT; page.height = AH; let ax = 4, ay = 4, ah = 0;
const SANS = '-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Helvetica,Arial,sans-serif', MONO = '"SF Mono",ui-monospace,Menlo,Consolas,monospace';
function pic(w, h, f) { if (ax + w + 4 > AT) { ax = 4; ay += ah + 4; ah = 0; } const x = ax, y = ay; ink.save(); ink.translate(x, y); ink.beginPath(); ink.rect(0, 0, w, h); ink.clip(); f(ink, w, h); ink.restore(); ax += w + 4; ah = Math.max(ah, h); if (ay + ah > AH) console.error('solid: the sheet of pictures is full'); return { uv: [(x + 1) / AT, (y + 1) / AH, (x + w - 1) / AT, (y + h - 1) / AH], r: w / h, x, y, w, h }; }
const rr = (x, X, Y, W, H, R) => { x.beginPath(); x.roundRect(X, Y, W, H, R); };
const label = (txt, size, o = {}) => { ink.font = `${o.w || 600} ${size}px ${o.mono ? MONO : SANS}`; const w = Math.ceil(ink.measureText(txt).width) + 16; return pic(w, Math.ceil(size * 1.5), (x, W, H) => { x.font = `${o.w || 600} ${size}px ${o.mono ? MONO : SANS}`; x.fillStyle = o.col || '#fff'; x.textBaseline = 'middle'; x.fillText(txt, 8, H / 2); }); };
const face = (x, cx, cy, s, body = '#EEF0F6', vis = '#0A0B10') => { x.fillStyle = body; x.beginPath(); x.ellipse(cx, cy, s * .8, s * .9, 0, 0, 6.3); x.fill(); x.lineWidth = s * .2; x.lineCap = 'round'; x.strokeStyle = body; x.beginPath(); x.moveTo(cx - s * .05, cy - s * .75); x.quadraticCurveTo(cx + s * .1, cy - s * 1.35, cx + s * .42, cy - s * 1.1); x.stroke(); x.fillStyle = vis; rr(x, cx - s * .6, cy - s * .42, s * 1.2, s * .86, s * .38); x.fill(); x.fillStyle = '#7BEBFF'; for (const e of [-.24, .24]) { x.beginPath(); x.ellipse(cx + e * s, cy - s * .04, s * .1, s * .15, 0, 0, 6.3); x.fill(); } x.strokeStyle = '#7BEBFF'; x.lineWidth = s * .06; x.beginPath(); x.arc(cx, cy + s * .12, s * .12, .3, 2.84); x.stroke(); };
const A = {
  curl: pic(240, 480, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0B4B5E'); g.addColorStop(1, '#04141B'); x.fillStyle = g; x.fillRect(0, 0, w, h); face(x, w / 2, 210, 84); x.fillStyle = '#00D4FF'; rr(x, 30, 350, 180, 40, 20); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; rr(x, 30, 402, 130, 34, 17); x.fill(); x.textAlign = 'left'; }),
  lines: pic(240, 300, (x, w, h) => { x.fillStyle = '#F6F7FA'; x.fillRect(0, 0, w, h); x.fillStyle = '#15161D'; x.fillRect(22, 26, 150, 14); x.fillRect(22, 48, 110, 14); x.fillStyle = '#9A9CA9'; for (let i = 0; i < 11; i++) x.fillRect(22, 92 + i * 17, [196, 188, 200, 120, 196, 182, 200, 190, 90, 196, 150][i], 5); }),
  marked: pic(200, 250, (x, w, h) => { x.fillStyle = '#F6F7FA'; x.fillRect(0, 0, w, h); x.fillStyle = '#15161D'; x.fillRect(18, 22, 120, 12); for (let i = 0; i < 9; i++) { const on = [2, 4, 7].includes(i); if (on) { x.fillStyle = '#FFD9A8'; x.fillRect(12, 56 + i * 20 - 5, 176, 15); } x.fillStyle = on ? '#B4641A' : '#9A9CA9'; x.fillRect(18, 56 + i * 20, [160, 150, 164, 110, 160, 148, 164, 152, 80][i], 5); } }),
  signed: pic(200, 250, (x, w, h) => { x.fillStyle = '#F6F7FA'; x.fillRect(0, 0, w, h); x.fillStyle = '#15161D'; x.fillRect(18, 22, 120, 12); x.fillStyle = '#9A9CA9'; for (let i = 0; i < 6; i++) x.fillRect(18, 56 + i * 20, [160, 150, 164, 110, 160, 120][i], 5); x.strokeStyle = '#0B63D6'; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(26, 212); x.bezierCurveTo(50, 160, 58, 240, 78, 196); x.bezierCurveTo(88, 176, 92, 226, 112, 200); x.bezierCurveTo(126, 184, 130, 214, 160, 196); x.stroke(); x.fillStyle = '#15161D'; x.fillRect(18, 226, 160, 3); }),
  tablet: pic(260, 180, (x, w, h) => { x.fillStyle = '#0B0B10'; x.fillRect(0, 0, w, h); [210, 180, 196].forEach((L, i) => { const g = x.createLinearGradient(26, 0, 26 + L, 0); g.addColorStop(0, '#8A6CFF'); g.addColorStop(1, '#3FE0FF'); x.fillStyle = g; rr(x, 26, 30 + i * 46, L, 26, 6); x.fill(); }); }),
  ask: pic(340, 74, (x, w, h) => { x.fillStyle = '#0B0B10'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.strokeRect(2, 2, w - 4, h - 4); x.fillStyle = '#fff'; x.font = `500 22px ${MONO}`; x.textBaseline = 'middle'; x.fillText('when did they sign it?', 24, h / 2 + 1); }),
  nenai: pic(190, 56, (x, w, h) => { x.strokeStyle = '#FF8A5C'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.arc(22, 28, 12, 0, 4.4); x.stroke(); x.strokeStyle = '#8A6CFF'; x.beginPath(); x.arc(36, 28, 9, 2.2, 6.6); x.stroke(); x.fillStyle = '#15161D'; x.font = `600 38px "Avenir Next",Avenir,${SANS}`; x.textBaseline = 'middle'; x.fillText('nenai', 58, 29); }),
  tapeA: pic(620, 84, (x, w, h) => { x.fillStyle = '#5A5C69'; x.font = `500 17px ${MONO}`; x.fillText('1 Nov 2026, 9:00 am', 10, 30); x.fillStyle = '#15161D'; x.font = `600 25px ${SANS}`; x.fillText('I signed the lease for a flat in Baner yesterday.', 10, 62); }),
  tapeB: pic(420, 84, (x, w, h) => { x.fillStyle = '#5A5C69'; x.font = `500 17px ${MONO}`; x.fillText('28 Oct 2026, 8:14 pm', 10, 30); x.fillStyle = '#15161D'; x.font = `600 25px ${SANS}`; x.fillText('I just moved to Pune for work.', 10, 62); }),
  tick: pic(64, 64, (x, w, h) => { x.strokeStyle = '#04161B'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(17, 33); x.lineTo(28, 45); x.lineTo(48, 20); x.stroke(); }),
  cap: ['what people say, in their own words', 'kept in the order it was said', 'forgotten, on request', 'filed in that person’s drawer,', 'behind its day', 'found for a question', 'handed to your AI'].map((s) => label(s, 24, { mono: 1, w: 500, col: 'rgba(255,255,255,.9)' })),
  names: [['Curl', 'for people, on your phone'], ['Nenai', 'your life, remembered'], ['Agentic OS', 'for the office'], ['Engineering AI', 'the core calculations'], ['Physical AI', 'robots that run the factory floor'], ['Research', 'our thinking, in the open']].map(([a, b]) => [label(a, 34), label(b, 24, { mono: 1, w: 500, col: 'rgba(255,255,255,.85)' })]),
  users: [...Array(12)].map((_, i) => label('user_88' + String(i + 1).padStart(2, '0'), 20, { mono: 1, w: 500, col: '#4A4C58' })),
  sums: ['103 MPa', '10 kN', '6.5 mm'].map((s) => label(s, 30, { mono: 1, w: 600, col: '#fff' })),
  sign: ['reads', 'finds', 'writes'].map((what) => pic(128, 128, (x, w, h) => { x.fillStyle = '#08080C'; rr(x, 2, 2, 124, 124, 18); x.fill(); x.strokeStyle = '#5BE7FF'; x.lineWidth = 8; x.lineCap = 'round'; x.lineJoin = 'round'; const L = (...q) => { x.beginPath(); q.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
    if (what === 'reads') { for (const [a, b, c, d] of [[26, 26, 1, 1], [102, 26, -1, 1], [26, 102, 1, -1], [102, 102, -1, -1]]) L([a + c * 18, b], [a, b], [a, b + d * 18]); L([44, 48], [84, 48]); L([44, 64], [84, 64]); L([44, 80], [84, 80]); } else if (what === 'finds') { x.beginPath(); x.arc(56, 54, 25, 0, 6.3); x.stroke(); x.lineWidth = 11; L([75, 74], [100, 100]); } else { L([34, 78], [80, 32], [94, 46], [48, 92], [30, 96], [34, 78]); L([66, 101], [100, 101]); } })),
  jobs: label('OPEN JOBS', 24, { mono: 1, w: 600, col: 'rgba(255,255,255,.92)' }), cols: ['NEW', 'READING', 'MATCHING', 'DRAFTING', 'TO SIGN', 'SIGNED'].map((s) => label(s, 22, { mono: 1, w: 500, col: 'rgba(255,255,255,.72)' })),
  times: ['9:02', '9:03', '9:11', '10:40'].map((s) => label(s, 34)), office: ['an enquiry comes in', 'one agent reads it', 'one finds similar jobs', 'one writes the first draft', 'a person reads and signs'].map((s) => label(s, 24, { mono: 1, w: 500, col: 'rgba(255,255,255,.9)' })),
  facts: ['who', 'what', 'by when'].map((s) => label(s, 28, { mono: 1, w: 600, col: '#A9F2FF' })),
  nums: pic(300, 330, (x, w, h) => { x.fillStyle = '#F6F7FA'; x.fillRect(0, 0, w, h); x.textBaseline = 'middle'; [['load', '10 kN'], ['length', '2 m'], ['section', 'IPE 200'], ['steel', 'S235']].forEach(([a, b], i) => { const y = 84 + i * 56; x.font = `500 25px ${MONO}`; x.fillStyle = '#6A6C79'; x.textAlign = 'left'; x.fillText(a, 22, y); x.font = `600 27px ${MONO}`; x.fillStyle = '#15161D'; x.textAlign = 'right'; x.fillText(b, w - 22, y); x.fillStyle = '#D3D6DF'; x.fillRect(22, y + 24, w - 44, 2); }); x.textAlign = 'left'; x.fillStyle = '#15161D'; x.fillRect(22, 30, 110, 10); }),
  eng: ['the numbers go in', 'the core calculates', 'piece by piece, from the wall to the end', 'a first design', 'an engineer checks it'].map((s) => label(s, 24, { mono: 1, w: 500, col: 'rgba(255,255,255,.92)' })), ins: ['10 kN', '2 m', 'IPE 200', 'S235'].map((s) => label(s, 28, { mono: 1, w: 600, col: '#fff' })),
  print: ['first design', '2 000'].map((s) => label(s, 24, { mono: 1, w: 500, col: '#CFE4FF' })),
  days: ['28 OCT', '31 OCT', '1 NOV', '2 NOV'].map((s) => label(s, 20, { mono: 1, w: 600, col: '#15161D' })),
};
const tex = gl.createTexture();
function upload() { gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
// the app's own screen (sample data) for the phone beside Curl, once it has loaded
const appAt = pic(300, 652, (x, w, h) => { x.fillStyle = '#06181E'; x.fillRect(0, 0, w, h); });
upload();
{ const im = new Image(); im.src = new URL('../img/ch/app-home.webp', HERE).href; (im.decode ? im.decode() : Promise.reject()).then(() => { ink.drawImage(im, appAt.x, appAt.y, appAt.w, appAt.h); upload(); }).catch(() => {}); }
const decal = (m, p, w, x, y, z, k = PIC) => { const h = w / p.r; m.quad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], [0, 0, 1], WHITE, k, p.uv); };
// a picture standing up, facing the reader (+y), its middle at (x, z), on the plane y
const stand = (m, p, w, x, y, z, k = PIC, h = w / p.r) => m.quad([x - w / 2, y, z + h / 2], [x + w / 2, y, z + h / 2], [x + w / 2, y, z - h / 2], [x - w / 2, y, z - h / 2], [0, 1, 0], WHITE, k, p.uv);

// ------------------------------------------------------------------ the models (x right, y towards the reader, z up; in page pixels)
// something flat standing up: w wide, h high, th thick, its face on y = 0, its foot on z = 0
const slab = (m, w, h, r, th, col, k = LIT, c = 1.4) => m.at(all(T(0, 0, h / 2), STAND), (q) => q.rbox(0, 0, w, h, r, -th, 0, c, col, k));
const phone = (m, w, h, scr, th = 9, lean = 14) => m.at(RX(lean * RAD), (q) => { slab(q, w, h, w * .15, th, INK2, GLOSS, 1.6); const b = w * .05; stand(q, scr, w - 2 * b, 0, .6, h / 2, SCREEN, h - 2 * b); q.at(all(T(0, .9, h - b * 2.7), STAND), (s) => s.rbox(0, 0, w * .26, w * .07, w * .034, -.2, .4, 0, [0, 0, 0], GLOW)); });
const spiral = (r0, r1, turns, n, a0 = Math.PI / 2, cx = 0, cy = 0) => [...Array(n + 1)].map((_, i) => { const t = i / n, a = a0 + t * turns * TAU, r = mix(r1, r0, t); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const sack = (m, col = hex('#E9E4D8')) => { m.sph(0, 0, 0, 1, col, LIT, 58, 37, 17); for (const s of [-1, 1]) m.at(T(s * 54, 0, 0), (k) => k.rbox(0, 0, 14, 44, 5, -5, 5, 2, blend(col, WHITE, .25))); m.at(T(0, 0, 16.6), (q) => q.rbox(0, 0, 46, 16, 2, -1, 1, .3, CYAN)); };
const pen = (m, L, r, col) => m.at(RY(Math.PI / 2), (q) => { q.cyl(0, 0, 0, L * .84, r, r, col, 14); q.cyl(0, 0, L * .84, L * .97, r, r * .35, hex('#F3DFC3'), 14, LIT, .1); q.cyl(0, 0, L * .97, L, r * .35, .2, INK, 10, LIT, .05); q.cyl(0, 0, -L * .06, 0, r * 1.02, r * 1.02, CLAY2, 14); });
const stack = (m, w, d, n, top) => { for (let i = 0; i < n; i++) m.at(all(T(Math.sin(i * 2.3) * 2, Math.cos(i * 1.7) * 2, i * 3), RZ(Math.sin(i * 1.9) * .035)), (q) => q.rbox(0, 0, w, d, 2, 0, 2.6, .5, i % 2 ? CLAY : hex('#E2E5EC'))); const i = n - 1; m.at(all(T(Math.sin(i * 2.3) * 2, Math.cos(i * 1.7) * 2, n * 3), RZ(Math.sin(i * 1.9) * .035)), (q) => q.quad([-w * .46, -d * .46, 0], [w * .46, -d * .46, 0], [w * .46, d * .46, 0], [-w * .46, d * .46, 0], [0, 0, 1], WHITE, PIC, top.uv)); };
const M = {};
M.unit = solid((m) => m.quad([-.5, -1, 0], [.5, -1, 0], [.5, 0, 0], [-.5, 0, 0], [0, 0, 1], WHITE));
M.pool = solid((m) => m.quad([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [0, 0, 1], CYAN, POOL, [-1, -1, 1, 1]));
M.ball = solid((m) => m.sph(0, 0, 0, 1, WHITE, GLOW, 1, 1, 1, 14, 9));
// Curl's phone, the memory's roll, the office board, the papers: the top drawing's things
M.phone = solid((m) => m.at(RZ(-.2), (q) => phone(q, 88, 168, A.curl, 10, 16)));
M.rollBase = solid((m) => m.cyl(0, 0, 0, 7, 60, 59, INK, 60, GLOSS));
M.roll = solid((m) => { m.cyl(0, 0, 7, 54, 49, 49, hex('#B7B9C6'), 60); m.tape(spiral(7, 51, 5, 240), 7, 60, 4, CLAY, (k) => NENAI(k)); });
M.board = solid((m) => { for (const s of [-1, 1]) { m.box(s * 52 - 4, -24, 0, s * 52 + 4, 24, 5, CLAY2); m.box(s * 52 - 3, -4, 4, s * 52 + 3, 2, 20, CLAY2); } m.at(all(T(0, 0, 14), RX(12 * RAD)), (b) => { slab(b, 162, 116, 8, 9, INK, GLOSS, 1.6); for (let c = 0; c < 3; c++) for (let r = 0; r < 3 - c; r++) if (!(c === 1 && r === 1)) b.box(-70 + c * 48, 0, 86 - r * 28, -70 + c * 48 + 42, 6, 86 - r * 28 + 20, CLAY); for (const c of [1, 2]) b.box(-70 + c * 48 - 4, 0, 10, -70 + c * 48 - 2.6, 1.2, 108, hex('#4A4C58')); }); });
M.boardCard = solid((m) => m.box(-21, 0, -10, 21, 8, 10, CYAN, GLOW));
M.papers = solid((m) => { stack(m, 92, 112, 8, A.lines); m.at(all(T(-52, 34, 29), RZ(-.55)), (q) => pen(q, 112, 4.2, AMBER)); });
// a robot arm: its parts, drawn along +x, put together each frame
M.rBase = solid((m) => { m.cyl(0, 0, 0, 12, 62, 60, INK2, 48, GLOSS); m.cyl(0, 0, 12, 40, 46, 40, CLAY, 48); m.ring(0, 0, 42, 38, 2.4, AMBER, GLOW); });
M.rTurn = solid((m) => { m.cyl(0, 0, 44, 66, 38, 34, CLAY, 44); m.at(all(T(0, -24, 92), RX(-Math.PI / 2)), (q) => q.cyl(0, 0, 0, 48, 30, 30, CLAY, 40)); m.rbox(0, 0, 58, 46, 8, 62, 92, 3, CLAY); });
const link = (L, r0, r1, last) => solid((m) => { for (const s of [-1, 1]) m.at(all(RX(Math.PI / 2), T(0, 0, s > 0 ? 4 : -22)), (q) => { q.cyl(0, 0, 0, 18, r0, r0, CLAY, 36); q.cyl(L, 0, 0, 18, r1, r1, CLAY, 36); }); m.at(RX(Math.PI / 2), (q) => { const a = [[0, r0 * .82], [L, r1 * .82], [L, -r1 * .82], [0, -r0 * .82]]; for (const z of [20, -20]) q.quad([...a[0], z], [...a[1], z], [...a[2], z], [...a[3], z], [0, 0, Math.sign(z)], CLAY); q.quad([...a[0], -20], [...a[1], -20], [...a[1], 20], [...a[0], 20], nrm([r0 - r1, L, 0]), CLAY); q.quad([...a[3], -20], [...a[2], -20], [...a[2], 20], [...a[3], 20], nrm([r0 - r1, -L, 0]), CLAY2); for (const s of [-1, 1]) { q.at(T(0, 0, s > 0 ? 22 : -26), (k) => k.cyl(0, 0, 0, 4, r0 * .62, r0 * .62, AMBER, 30)); if (last) q.at(T(L, 0, s > 0 ? 22 : -26), (k) => k.cyl(0, 0, 0, 4, r1 * .6, r1 * .6, INK2, 30)); } }); });
const L1 = 190, L2 = 176, H0 = 92; M.rL1 = link(L1, 34, 26); M.rL2 = link(L2, 26.4, 18, true);
M.rHand = solid((m) => { m.cyl(0, 0, -34, 6, 15, 15, CLAY2, 28); m.rbox(0, 0, 104, 50, 8, -46, -34, 2, INK2, GLOSS); for (const x of [-44, 44]) m.box(x - 5, -20, -70, x + 5, 20, -46, AMBER); });
M.sack = solid((m) => sack(m));
M.pallet = solid((m) => { for (const y of [-92, -46, 0, 46, 92]) m.box(-132, y - 17, 16, 132, y + 17, 24, hex('#C9A273')); for (const x of [-112, 0, 112]) m.box(x - 12, -106, 0, x + 12, 106, 16, hex('#A98457')); });
M.hopper = solid((m) => { m.funnel(0, 0, 46, 168, 74, 74, 236, 236, CLAY); m.funnel(0, 0, 47, 168, 70, 70, 230, 230, CLAY2); for (const s of [-1, 1]) { m.box(-122, s * 118 - 5, 162, 122, s * 118 + 5, 176, CLAY); m.box(s * 118 - 5, -122, 162, s * 118 + 5, 122, 176, CLAY); for (const t of [-1, 1]) m.box(s * 106 - 6, t * 106 - 6, 0, s * 106 + 6, t * 106 + 6, 164, INK2); } for (let i = -4; i <= 4; i++) m.box(-114, i * 24 - 2, 160, 114, i * 24 + 2, 166, INK2); m.cyl(0, 0, 8, 48, 40, 40, INK2, 30); });
// a carton, and the conveyor that brings them to the robot (its pick point at (0, 0), its belt's top at CB)
const CB = 72, CARTON = hex('#C99A62');
M.carton = solid((m) => { m.rbox(0, 0, 104, 76, 3, -20, 20, 1.4, CARTON); m.box(-52.6, -7, 19.4, 52.6, 7, 20.8, hex('#E6C28C')); m.box(-30, 37.4, -6, 2, 38.6, 8, CYAN, GLOW); });
M.conveyor = solid((m) => { m.box(-56, -270, 0, 56, 76, 0.1, INK2); for (const x of [-60, 60]) m.box(x - 6, -266, 50, x + 6, 72, CB + 4, CLAY); m.box(-54, -262, CB - 8, 54, 68, CB, INK2, GLOSS); for (let y = -250; y < 60; y += 34) m.box(-52, y - 1, CB - .2, 52, y + 1, CB + .4, hex('#3A3D4A')); for (const y of [-246, 46]) for (const x of [-60, 60]) m.box(x - 6, y - 6, 0, x + 6, y + 6, 52, INK2); m.box(-72, -5, CB + 4, -64, 5, CB + 30, CYAN, GLOW); });
const POST = 196, LOOK = [3.16, .5];
M.post = solid((m) => { m.cyl(0, 0, 0, 6, 26, 26, INK2, 30); m.cyl(0, 0, 6, POST, 6, 6, CLAY2, 20); m.at(all(T(0, 0, POST), RZ(LOOK[0]), RY(LOOK[1])), (q) => { q.box(-14, -15, -13, 40, 15, 13, CLAY); q.at(all(T(40, 0, 0), RY(Math.PI / 2)), (k) => { k.cyl(0, 0, 0, 12, 11, 11, INK2, 24, GLOSS); k.cyl(0, 0, 12, 14, 7, 7, CYAN, 24, GLOW); }); }); });
M.cone = solid((m) => m.at(all(T(0, 0, POST), RZ(LOOK[0]), RY(LOOK[1])), (q) => { const L = 360, r = 118, n = 28; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; q.tri([54, 0, 0], [L, Math.cos(a) * r, Math.sin(a) * r], [L, Math.cos(b) * r, Math.sin(b) * r], [0, Math.cos(a), Math.sin(a)], CYAN, CLEAR); } }));
const SHEET = 132;
M.glass = solid((m) => m.quad([0, 236, 0], [0, 726, 0], [0, 726, SHEET], [0, 236, SHEET], [1, 0, 0], CYAN, CLEAR));
M.glassEdge = solid((m) => { m.box(-1.4, 4, 0, 1.4, 728, 3, CYAN, GLOW); m.tube([[0, 726, 0], [0, 726, SHEET], [0, 236, SHEET], [0, 236, 0]], 1.1, CYAN, GLOW, 6, false, [1, 0, 0]); });
M.person = solid((m) => { const skin = hex('#C08E68'), navy = hex('#27304A'), vest = hex('#FF9F45');
  for (const q of [-1, 1]) { m.rbox(q * 13, 4, 19, 34, 7, 0, 9, 3, INK); m.cyl(q * 13, 0, 6, 84, 10.5, 12.5, navy, 24); }
  m.rbox(0, 0, 54, 32, 14, 80, 100, 4, navy); m.rbox(0, 0, 62, 36, 16, 96, 156, 9, vest); m.box(-31.4, -18.4, 112, 31.4, 18.4, 118, CLAY); for (const q of [-1, 1]) m.box(q * 17 - 3, -18.6, 118, q * 17 + 3, 18.6, 150, CLAY);
  for (const q of [-1, 1]) { m.sph(q * 33, 0, 144, 11.5, navy); m.tube([[q * 33, 0, 144], [q * 38, 2, 126], [q * 35, 10, 112], [q * 22, 30, 112]], 8, navy, LIT, 14, false, [1, 0, 0]); m.sph(q * 20, 33, 112, 7.5, skin); }
  m.at(all(T(0, 38, 106), RX(40 * RAD)), (k) => { slab(k, 46, 32, 4, 4, INK2, GLOSS, 1); k.box(-19, 0, 4, 19, .8, 28, CYAN, GLOW); });
  m.cyl(0, 0, 154, 166, 8, 8, skin, 20); m.sph(0, 0, 182, 18, skin); m.sph(0, 2, 184, 21, CLAY, LIT, 1, 1.02, .92, 24, 16); m.rbox(0, 8, 45, 52, 21, 180, 184, 1.4, CLAY); m.sph(0, 13, 176, 11, skin, LIT, 1, .7, .95); });
// Nenai's memory: the tape of words, its roll, the cabinet, the open drawer, the cards, the question, the AI's tablet
const RX0 = 392, RY0 = 192, RR = 88;                                           // the roll: where, how big
M.nTape = solid((m) => { m.cyl(RX0, RY0, 0, 50, RR + 1, RR + 1, hex('#A79FC9'), 60); const y = (x) => RY0 + RR + 4 - 9 * Math.sin(clamp((x + 90) / (RX0 + 90)) * 3.14), in0 = [...Array(30)].map((_, i) => { const x = mix(-90, RX0, i / 29); return [x, y(x)]; }), coil = spiral(12, RR + 4, 5.2, 280, Math.PI / 2, RX0, RY0).slice(1).map(([x, q]) => [2 * RX0 - x, q]); m.tape([...in0, ...coil], 0, 56, 5, CLAY, (k) => NENAI(clamp((k - .06) / .94)));
  for (const [p, x0, w] of [[A.tapeA, -78, 280], [A.tapeB, 214, 168]]) { const n = 10; for (let i = 0; i < n; i++) { const a = x0 + w * i / n, b = x0 + w * (i + 1) / n, u = (k) => mix(p.uv[0], p.uv[2], k); m.quad([a, y(a) + 3, 50], [b, y(b) + 3, 50], [b, y(b) + 3, 10], [a, y(a) + 3, 10], [0, 1, 0], WHITE, PIC, [u(i / n), p.uv[1], u((i + 1) / n), p.uv[3]]); } } });
const CW = 68, CX = 692, CF = 205;                                             // the cabinet: a drawer's width, its left, its front
M.nCab = solid((m) => { m.rbox(CX + CW * 3 + 6, CF - 46, CW * 6 + 12, 92, 5, 0, 118, 3, CLAY); for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) { const x = CX + 8 + c * CW, z = 62 - r * 52; m.quad([x - 2, CF + .4, z + 50], [x + CW - 2, CF + .4, z + 50], [x + CW - 2, CF + .4, z - 2], [x - 2, CF + .4, z - 2], [0, 1, 0], INK2); if (c === 0 && r === 1) continue; m.box(x, CF, z, x + CW - 4, CF + 9, z + 48, hex('#E4E7EE')); stand(m, A.users[r === 1 && c === 5 ? 6 : r * 6 + c], 50, x + (CW - 4) / 2, CF + 9.6, z + 33); m.box(x + CW / 2 - 14, CF + 8, z + 11, x + CW / 2 + 10, CF + 15, z + 16, INK2); } m.at(T(0, 0, 118.5), (q) => decal(q, A.nenai, 112, CX + 80, CF - 44, 0)); });
M.nDrawer = solid((m) => { const x0 = CX + 9, x1 = CX + CW + 3, f = CF + 152; m.box(x0, CF, 10, x1, f, 13, CLAY2); m.box(x0, CF, 13, x0 + 4, f, 42, CLAY); m.box(x1 - 4, CF, 13, x1, f, 42, CLAY); m.box(x0 - 3, f - 4, 6, x1 + 3, f + 5, 54, hex('#E4E7EE')); stand(m, A.users[11], 52, (x0 + x1) / 2, f + 5.6, 38); m.box((x0 + x1) / 2 - 12, f + 4, 14, (x0 + x1) / 2 + 12, f + 11, 19, INK2); for (let i = 0; i < 11; i++) { if ([2, 5, 8].includes(i)) continue; const y = CF + 14 + i * 12.4; m.box(x0 + 7, y, 13, x1 - 7, y + 2.2, 50 + (i % 3) * 2, i % 4 === 1 ? CLAY : CLAY2); } });
M.nCard = solid((m) => { m.box(-28, -1.4, 0, 28, 1.4, 58, blend(AMBER, PINK, .45)); m.box(-28, -1.5, 38, 28, 1.5, 59, AMBER); m.box(2, -1.6, 58, 29, 1.6, 73, CLAY); for (const [z, w] of [[28, 42], [19, 34], [10, 40]]) m.box(-22, 1.2, z, -22 + w, 2.2, z + 3, WHITE, GLOW); });
M.nDays = A.days.map((d) => solid((m) => stand(m, d, 25, 15.5, 2, 65)));
M.nAsk = solid((m) => { slab(m, 176, 42, 4, 5, INK, GLOSS, 1); stand(m, A.ask, 172, 0, .7, 21, SCREEN, 38); });
M.nBin = solid((m) => { m.cyl(0, 0, 0, 4, 21, 21, INK2, 36); m.tape([...Array(37)].map((_, i) => [Math.cos(i / 36 * TAU) * 23, Math.sin(i / 36 * TAU) * 23]), 2, 40, 3, INK2, () => hex('#5A5C69')); m.at(all(T(3, 2, 12), RZ(.3), RX(-12 * RAD), RY(.14)), (q) => { q.box(-15, -1.3, 0, 15, 1.3, 44, blend(AMBER, PINK, .6)); for (const [z, w] of [[34, 20], [27, 16]]) q.box(-10, 1.1, z, -10 + w, 1.9, z + 2.4, WHITE, GLOW); }); });
M.nTablet = solid((m) => m.at(all(T(1196, 292, 0), RZ(-.1), RX(30 * RAD)), (q) => { slab(q, 152, 110, 9, 8, INK2, GLOSS, 2); stand(q, A.tablet, 138, 0, .8, 55, SCREEN, 96); }));
M.nTabletLeg = solid((m) => m.at(all(T(1196, 292, 0), RZ(-.1)), (q) => q.at(all(T(0, -62, 0), RX(-20 * RAD)), (k) => k.box(-22, -3, 0, 22, 3, 58, INK2))));
const LANE = [0, 1, 2].map((i) => { const p = [], y0 = CF + 46 + i * 34, y1 = 264 + i * 22; for (let k = 0; k <= 40; k++) { const t = k / 40, e = smooth(.1, .9, t); p.push([mix(CX + CW + 6, 1124, t), mix(y0, y1, e), 7 + 16 * Math.sin(t * 3.14)]); } return p; });
M.nLane = LANE.map((p) => solid((m) => m.tube(p, 1.8, (k) => blend(blend(AMBER, PINK, .5), VIO, k), GLOW, 6)));
M.nWords = solid((m) => { const put = (i, x, y, size = .46) => { const w = A.cap[i].w * size; decal(m, A.cap[i], w, x, y, .6); }; put(0, 104, 330, .5); put(1, RX0, 346); put(2, 586, 354, .44); put(3, 812, 386); put(4, 812, 404); put(5, 948, 340); put(6, 1198, 358); });
// the office's work: an enquiry's envelope, three similar jobs, the draft, the signed page
M.sEnv = solid((m) => m.at(RX(20 * RAD), (q) => { slab(q, 62, 42, 3, 5, CLAY, LIT, 1); for (const s of [-1, 1]) q.tube([[s * 29, 1.2, 40], [0, 1.2, 18]], 1.1, CLAY2); q.at(all(T(0, 1.6, 20), STAND), (k) => k.cyl(0, 0, -1, 2.2, 6, 6, PINK, 24)); }));
M.sJobs = solid((m) => { [[-9, -16, CLAY2], [0, -8, CLAY], [9, 0, CYAN]].forEach(([x, y, c]) => m.at(all(T(x, y, 0), RX(16 * RAD)), (q) => { slab(q, 54, 40, 3, 4, c, LIT, 1); q.box(-25, -4, 38, -5, 0, 46, c); })); });
M.sDraft = solid((m) => m.at(RX(16 * RAD), (q) => { slab(q, 44, 54, 2, 3, CLAY, LIT, .6); stand(q, A.marked, 41, 0, .5, 27, PIC, 51); }));
M.sPen = solid((m) => m.at(all(RZ(-.5), RY(-.8), T(44, 0, 0), RZ(Math.PI)), (q) => pen(q, 44, 2.2, CYAN)));   // its point at (0, 0, 0)
M.sDone = solid((m) => { m.at(RX(16 * RAD), (q) => { slab(q, 44, 54, 2, 3, CLAY, LIT, .6); stand(q, A.signed, 41, 0, .5, 27, PIC, 51); }); m.at(all(T(22, 6, 14), STAND), (q) => { q.cyl(0, 0, -2, 4, 12, 12, CYAN, 30, GLOW); q.quad([-9, -9, 4.4], [9, -9, 4.4], [9, 9, 4.4], [-9, 9, 4.4], [0, 0, 1], WHITE, PIC, A.tick.uv); }); });
// engineering software: a steel beam fixed in a wall, a load on its end, calculated piece by piece from the wall to the end
// (the numbers are a true sum: an IPE 200 beam, 2 m long, 10 kN on its end: 103 MPa at the wall, 6.5 mm at the end)
const EX = -150, EL = 360, EN = 20, EP = EL / EN, EW = 60, EH = 54, EZ = 66;   // where it leaves the wall, its length, pieces, a piece's length, width, height, how high its middle is
const DEEP = (k) => HEAT(k).map((v) => v ** 1.75);
const piece = (m, f) => { const l = EP - .7, t = 7, put = (y, d, z0, z1, c) => m.rbox(EP / 2, y, l, d, .5, z0, z1, .5, c); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) put(mix(-EW / 2, EW / 2, (j + .5) / 3), EW / 3 - .7, s > 0 ? EH / 2 - t : -EH / 2, s > 0 ? EH / 2 : -EH / 2 + t, f(1)); const e = (EH - 2 * t) / 4; for (let j = 0; j < 4; j++) { const z = -EH / 2 + t + e * j; put(0, 8, z + .3, z + e - .3, f(Math.abs(z + e / 2) / (EH / 2))); } };
M.ePlain = solid((m) => piece(m, () => hex('#DDE0E9'))); M.ePiece = [...Array(EN)].map((_, i) => solid((m) => piece(m, (h) => DEEP((1 - (i + .5) / EN) * h * 1.03))));
M.eWall = solid((m) => { m.rbox(0, 0, 440, 118, 5, 0, 7, 1.6, INK2, GLOSS); for (let x = EX + 24; x < 216; x += 24) m.box(x - .4, -55, 6.6, x + .4, 55, 7.3, hex('#474A5A'), GLOW); for (const y of [-36, -12, 12, 36]) m.box(EX + 4, y - .4, 6.6, 216, y + .4, 7.3, hex('#474A5A'), GLOW);
  m.rbox(EX - 27, 0, 50, 108, 4, 7, 116, 2.4, CLAY); for (const y of [54.2]) for (const z of [34, 61, 88]) m.box(EX - 50, y - .8, z, EX - 4, y, z + 1.4, CLAY2); m.box(EX - 2, -38, EZ - 40, EX + 4, 38, EZ + 40, INK2); for (const y of [-31, 31]) for (const z of [-33, 33]) m.at(all(T(EX + 4, y, EZ + z), RY(Math.PI / 2)), (q) => q.cyl(0, 0, 0, 4.6, 4.2, 3.8, CLAY2, 12));
  for (let i = 0; i < EN; i++) { const a = EX + 4 + i * (EL - 4) / EN, b = a + (EL - 4) / EN - 1.2, k = 1 - (i + .5) / EN; m.rbox((a + b) / 2, 54 - 11 * k, b - a, 22 * k, .3, 7, 8.6, .2, HEAT(k), GLOW); } });
M.eScan = solid((m) => m.tube([[0, -41, -38], [0, 41, -38], [0, 41, 38], [0, -41, 38]], 2, hex('#BFF6FF'), GLOW, 6, true, [1, 0, 0]));
M.eLoad = solid((m) => { m.cyl(0, 0, 0, 26, .4, 13, CLAY, 28, LIT, .1); m.cyl(0, 0, 25, 70, 5.4, 5.4, CLAY, 20); m.ring(0, 0, 70, 3.6, 1.8, CYAN, GLOW, 20); });
M.eSums = A.sums.map((p, i) => solid((m) => m.at(RX(22 * RAD), (q) => stand(q, p, p.w * .62, 0, 0, 0))));
const sag = (u) => u * u * (3 - u) / 2;
// the office, run by agents: five places along the one line (a block 1280 wide, 556 tall)
const OD = 244, OX = 150, OY = 384, OU = 128, OV = 80, OAT = (i) => OX + OD * i, oLine = (t) => [OX + OD * t / TAU - OU * Math.sin(t), OY - OV * Math.cos(t), 4.5];
M.oLine = solid((m) => { const p = [], t0 = -Math.PI, t1 = 4 * TAU + Math.PI, a = oLine(t0), b = oLine(t1); for (let i = 0; i < 10; i++) p.push([mix(a[0] - 70, a[0], i / 10), a[1], 4.5]); for (let i = 0; i <= 440; i++) p.push(oLine(mix(t0, t1, i / 440))); for (let i = 1; i <= 10; i++) p.push([mix(b[0], b[0] + 12, i / 10), b[1], 4.5]); m.tube(p, (k) => 3.4 * smooth(0, .016, k) * (1 - smooth(.984, 1, k)) + .15, WHITE, LIT, 8); });
const OB = [600, 246, 24], OC = 148, BOARD = all(T(...OB), RX(12 * RAD));      // the board of open jobs: where it stands, how wide a column is
M.oBoard = solid((m) => { for (const x of [-330, 330]) { m.box(OB[0] + x - 40, OB[1] - 20, 0, OB[0] + x + 40, OB[1] + 26, 6, CLAY2); m.box(OB[0] + x - 5, OB[1] - 8, 5, OB[0] + x + 5, OB[1] - 2, 40, CLAY2); } m.at(BOARD, (b) => { slab(b, OC * 6 + 26, 178, 8, 10, INK, GLOSS, 1.8); const put = (q, w, x, z) => stand(b, q, w, x + w / 2, .7, z); put(A.jobs, A.jobs.w * .5, -OC * 3 + 2, 160); [2, 1, 2, 1, 2, 3].forEach((n, c) => { const x = -OC * 3 + c * OC; put(A.cols[c], A.cols[c].w * .46, x + 1, 138); if (c) b.box(x - 4, 0, 12, x - 2.8, 1, 146, hex('#3A3C49')); for (let j = (c ? 0 : 1); j < n; j++) { const z = 103 - j * 31; b.box(x + 4, 0, z, x + OC - 12, 4.5, z + 24, CLAY2); b.box(x + 12, 4.4, z + 14.5, x + 74, 5, z + 16.5, INK2); b.box(x + 12, 4.4, z + 7, x + 54, 5, z + 9, hex('#7B7E8C')); } }); }); });
M.oCard = solid((m) => { m.box(0, 0, 0, OC - 16, 7, 24, CYAN, GLOW); m.box(8, 6.8, 14.5, 70, 7.6, 16.5, INK); m.box(8, 6.8, 7, 50, 7.6, 9, INK); });
M.oTray = solid((m) => { m.rbox(0, 0, 124, 92, 7, 0, 5, 1.4, INK2, GLOSS); for (const y of [-44, 44]) m.box(-60, y - 2, 4, 60, y + 2, 13, INK2, GLOSS); for (const x of [-60, 60]) m.box(x - 2, -44, 4, x + 2, 44, 13, INK2, GLOSS); m.at(T(0, 0, 5), (q) => stack(q, 92, 70, 3, A.lines)); });
M.oEnv = solid((m) => m.at(RX(16 * RAD), (q) => { slab(q, 92, 60, 4, 6, CLAY, LIT, 1.2); for (const s of [-1, 1]) q.tube([[s * 44, 1.2, 58], [0, 1.2, 27]], 1.2, hex('#AEB3C2')); q.at(all(T(0, 1.8, 28), STAND), (k) => k.cyl(0, 0, -1, 3, 8, 8, PINK, 26)); }));
const sheet = (m, w, d, z, q) => { m.rbox(0, 0, w, d, 2, z, z + 2.2, .6, CLAY); if (q) m.quad([-w * .47, -d * .47, z + 2.4], [w * .47, -d * .47, z + 2.4], [w * .47, d * .47, z + 2.4], [-w * .47, d * .47, z + 2.4], [0, 0, 1], WHITE, PIC, q.uv); };
M.oRead = solid((m) => { m.rbox(0, 0, 126, 98, 8, 0, 13, 2, INK2, GLOSS); m.at(T(-4, 0, 0), (q) => sheet(q, 74, 86, 13, A.lines)); });
M.oScan = solid((m) => m.box(-40, -1.6, 0, 40, 1.6, 2.6, CYAN, GLOW));
M.oFact = A.facts.map((q) => solid((m) => { m.at(T(0, 0, 0), (k) => { slab(k, 78, 22, 4, 4, hex('#04222B'), GLOSS, .8); stand(k, q, q.w * .5, 0, .6, 11); k.box(-39, -2, -1.4, 39, 0, .2, CYAN, GLOW); }); }));
M.agent = A.sign.map((q) => solid((m) => { m.rbox(0, 0, 58, 58, 9, -29, 29, 4, INK, GLOSS); stand(m, q, 50, 0, 29.5, 0, SCREEN); m.tube([[-24, -24, -30], [24, -24, -30], [24, 24, -30], [-24, 24, -30]], 1.5, CYAN, GLOW, 6, true); }));
M.oLight = solid((m) => { const n = 34, q = (a, r, z, u, N) => m.v([Math.cos(a) * r, Math.sin(a) * r, z], N, hex('#BDF4FF'), u, 0, LIGHT); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, na = [Math.cos(a), Math.sin(a), .25], nb = [Math.cos(b), Math.sin(b), .25]; q(a, .22, 0, 0, na); q(a, 1, -1, 1, na); q(b, 1, -1, 1, nb); q(a, .22, 0, 0, na); q(b, 1, -1, 1, nb); q(b, .22, 0, 0, nb); } });
const OF = [[4, 1], [9, 1], [6, 0]], oSpot = ([i, r]) => [-71 + i * 11.2, 10 + r * 54];   // the three folders that are found
M.oRack = solid((m) => { m.rbox(0, 0, 176, 52, 4, 0, 120, 2.4, CLAY); for (const r of [0, 1]) { const z = 9 + r * 54; m.quad([-80, 26.3, z + 48], [80, 26.3, z + 48], [80, 26.3, z], [-80, 26.3, z], [0, 1, 0], hex('#191A22')); for (let i = 0; i < 14; i++) { if (OF.some(([a, b]) => a === i && b === r)) continue; const h = 36 + (i * 7 + r * 5) % 9, c = [CLAY2, hex('#9AA3B8'), CLAY, hex('#7D88A3'), hex('#B4BBCB')][(i * 3 + r * 2) % 5]; m.box(-74 + i * 11.2 - 1.6, 10, z + 1, -74 + i * 11.2 + 7.6, 29, z + 1 + h, c); } } });
M.oFolder = solid((m) => { m.box(0, -34, 0, 9.4, 4, 42, CYAN); m.box(1.6, 4, 24, 7.8, 5, 36, WHITE, GLOW); });
M.oSweep = solid((m) => m.box(-1.3, 0, 6, 1.3, 2.6, 114, hex('#8FEFFF'), GLOW));
M.oWrite = solid((m) => { m.rbox(0, 0, 126, 98, 8, 0, 13, 2, INK2, GLOSS); sheet(m, 78, 88, 13); });
M.oInk = [hex('#4A4C58'), hex('#E08A1E')].map((c) => solid((m) => m.quad([0, -1.5, 0], [1, -1.5, 0], [1, 1.5, 0], [0, 1.5, 0], [0, 0, 1], c, GLOW)));
M.oDesk = solid((m) => { m.rbox(0, 0, 140, 66, 4, 44, 50, 1.6, CLAY); for (const x of [-62, 62]) m.box(x - 4, -28, 0, x + 4, 28, 44, CLAY2); m.box(-60, -24, 6, 60, -20, 42, CLAY2); m.at(T(-12, 4, 0), (q) => sheet(q, 60, 52, 50, A.lines)); });
const SIG = [...Array(15)].map((_, i) => [-32 + i * 2.9, 25.5 + 4.6 * Math.sin(i * 1.12) * (i > 12 ? .3 : 1), 53.2]); M.oSig = SIG.slice(1).map((b, i) => solid((m) => m.tube([SIG[i], b], 1.05, hex('#0B63D6'), GLOW, 6)));
M.oTick = solid((m) => m.at(STAND, (q) => { q.cyl(0, 0, -2.4, 4, 15, 15, CYAN, 34, GLOW); q.quad([-11, -11, 4.4], [11, -11, 4.4], [11, 11, 4.4], [-11, 11, 4.4], [0, 0, 1], WHITE, PIC, A.tick.uv); }));
M.clerk = solid((m) => { const skin = hex('#B98560'), shirt = hex('#E6E9F1'), navy = hex('#22304F'), hair = hex('#1D1715');
  for (const q of [-1, 1]) { m.cyl(q * 12, 0, 0, 84, 9.5, 12, navy, 22); m.rbox(q * 12, 4, 17, 32, 7, 0, 8, 3, INK); } m.rbox(0, 0, 52, 30, 13, 78, 100, 4, navy); m.rbox(0, 0, 60, 34, 15, 94, 156, 10, shirt);
  for (const q of [-1, 1]) m.sph(q * 31, 0, 145, 11, shirt); m.tube([[-31, 0, 145], [-40, 8, 124], [-38, 24, 102], [-30, 42, 88]], 8, shirt, LIT, 14, false, [1, 0, 0]); m.sph(-28, 46, 86, 7.2, skin); m.tube([[31, 0, 145], [40, 10, 124], [34, 28, 104], [18, 42, 90]], 8, shirt, LIT, 14, false, [1, 0, 0]); m.sph(15, 46, 88, 7.2, skin);
  m.cyl(0, 0, 154, 166, 8, 8, skin, 20); m.sph(0, 2, 182, 17.5, skin, LIT, 1, 1, 1.08); m.sph(0, -3, 188, 19.5, hair, LIT, 1, .96, .8, 24, 16); m.box(-3, 14, 140, 3, 18.4, 152, navy); });
M.oJob = solid((m) => m.at(RX(16 * RAD), (q) => { slab(q, 34, 42, 4, 5, CYAN, LIT, 1.2); for (const [z, w] of [[31, 20], [23, 24], [15, 16]]) q.box(-12, .2, z, -12 + w, 1, z + 3, WHITE, GLOW); }));
M.oWords = solid((m) => A.office.forEach((q, i) => { const x = OAT(i), n = A.times[[0, 0, 1, 2, 3][i]]; decal(m, n, n.w * .56, x, 492, .6); decal(m, q, q.w * .48, x, 515, .6); }));
// engineering: the numbers, the core, the first design (a block 1280 wide, 480 tall)
const GY = 262, GX = [82, 266, 592, 1036, 1206];
M.gSheet = solid((m) => m.at(all(T(GX[0], GY, 0), RZ(.12), RX(20 * RAD)), (q) => { slab(q, 148, 162, 7, 7, INK2, GLOSS, 1.6); stand(q, A.nums, 134, 0, .6, 75, PIC); q.box(-22, -2, 148, 22, 5, 164, CLAY2); }));
M.gCore = solid((m) => { m.ring(0, 0, 1.4, 96, 1.6, CYAN, GLOW, 70); m.rbox(0, 0, 122, 122, 12, 0, 96, 4, INK, GLOSS); for (let i = 0; i < 5; i++) { const z = 22 + i * 13, c = i % 2 ? CYAN : hex('#3A3C49'); m.box(-42, 60.6, z, 42, 62, z + 3.4, c, GLOW); m.box(60.6, -42, z, 62, 42, z + 3.4, hex('#3A3C49'), GLOW); } m.quad([-40, -40, 96.4], [40, -40, 96.4], [40, 40, 96.4], [-40, 40, 96.4], [0, 0, 1], hex('#06313D'), GLOW); m.tube([[-40, -40, 97], [40, -40, 97], [40, 40, 97], [-40, 40, 97]], 1.6, CYAN, GLOW, 6, true); });
M.gCube = solid((m) => { const e = 24, q = [-e, e]; for (const z of q) m.tube([[-e, -e, z], [e, -e, z], [e, e, z], [-e, e, z]], 1.9, hex('#9BF1FF'), GLOW, 6, true); for (const x of q) for (const y of q) m.tube([[x, y, -e], [x, y, e]], 1.9, hex('#9BF1FF'), GLOW, 6, false, [1, 0, 0]); m.rbox(0, 0, 22, 22, 2, -11, 11, 1.6, hex('#25D3FF')); });
M.gIns = A.ins.map((q) => solid((m) => m.at(RX(20 * RAD), (k) => stand(k, q, q.w * .56, 0, 0, 0))));
M.gPrint = solid((m) => m.at(all(T(GX[3], GY - 6, 0), RX(15 * RAD)), (q) => { slab(q, 214, 156, 5, 7, CLAY, LIT, 1.4); q.box(-101, 0, 6, 101, .9, 150, hex('#0E3F86'), GLOW); for (const x of [-70, 70]) q.box(x - 5, -10, -4, x + 5, -6, 60, CLAY2); }));
const INKY = hex('#E6F1FF'), PALE = hex('#9CC7FF'), gl2 = (m, x0, z0, x1, z1, c = INKY, w = 1.5) => m.box(Math.min(x0, x1) - w / 2, .9, Math.min(z0, z1) - w / 2, Math.max(x0, x1) + w / 2, 1.7, Math.max(z0, z1) + w / 2, c, GLOW);
M.gDraw = [(q) => { gl2(q, -66, 66, -66, 122, PALE); for (let k = 0; k < 6; k++) q.tube([[-67, 1.3, 120 - k * 10], [-76, 1.3, 111 - k * 10]], .7, PALE, GLOW, 5, false, [0, 1, 0]); }, (q) => { gl2(q, -66, 108, 70, 108, INKY, 2); gl2(q, -66, 84, 70, 84, INKY, 2); gl2(q, 70, 84, 70, 108, INKY, 2); gl2(q, -66, 103, 70, 103, PALE, 1); gl2(q, -66, 89, 70, 89, PALE, 1); }, (q) => { gl2(q, -66, 50, 70, 50, PALE, 1); for (const x of [-66, 70]) gl2(q, x, 44, x, 57, PALE, 1); stand(q, A.print[1], A.print[1].w * .46, 2, 1.4, 58); }, (q) => { for (const z of [14, 24, 34]) gl2(q, 36, z, 94, z, PALE, 1); gl2(q, 36, 14, 36, 34, PALE, 1); gl2(q, 94, 14, 94, 34, PALE, 1); stand(q, A.print[0], A.print[0].w * .5, -46, 1.4, 136); }].map((f) => solid((m) => m.at(all(T(GX[3], GY - 6, 0), RX(15 * RAD)), f)));
M.gFlow = solid((m) => { for (const [a, b] of [[160, 170], [330, 366], [822, 924]]) m.box(a, GY + 16.4, .4, b, GY + 17.6, 1.6, hex('#8FEFFF'), GLOW); });
M.gWords = solid((m) => A.eng.forEach((q, i) => decal(m, q, q.w * .48, [GX[0], GX[1], GX[2] - 2, GX[3], GX[4] + 4][i], 418, .6)));
// the tiles' small scenes
M.tRoll = solid((m) => { m.cyl(0, 0, 0, 39, 50, 50, hex('#B09BC4'), 60); const r = 50, yy = (x) => r + 3 - 4 * Math.sin(clamp((x + 206) / 206) * 3.14); const in0 = [...Array(20)].map((_, i) => { const x = mix(-196, 0, i / 19); return [x, yy(x)]; }); m.tape([...in0, ...spiral(7, r + 3, 4.2, 200).slice(1).map(([x, y]) => [-x, y])], 0, 44, 4, CLAY, (k) => NENAI(clamp((k - .1) / .9))); const p = A.tapeB, x0 = -186, w = 160; for (let i = 0; i < 8; i++) { const a = x0 + w * i / 8, b = x0 + w * (i + 1) / 8, u = (k) => mix(p.uv[0], p.uv[2], k); m.quad([a, yy(a) + 2.6, 40], [b, yy(b) + 2.6, 40], [b, yy(b) + 2.6, 6], [a, yy(a) + 2.6, 6], [0, 1, 0], WHITE, PIC, [u(i / 8), p.uv[1], u((i + 1) / 8), p.uv[3]]); } });
M.tTray = [A.lines, A.marked, A.signed].map((top, i) => solid((m) => { m.rbox(0, 0, 92, 84, 5, 0, 5, 1.4, INK2, GLOSS); m.at(T(0, -2, 5), (q) => stack(q, 66, 70, 4 + i * 2, top)); m.at(T(0, 40, 2), (q) => q.sph(0, 0, 3, 4.2, [CYAN, AMBER, WHITE][i], GLOW)); }));
M.tBook = solid((m) => { m.rbox(0, 0, 176, 108, 4, 0, 4, 1, hex('#3B2A86')); for (const s of [-1, 1]) m.at(all(T(s * 43, 0, 5), RY(s * 4.5 * RAD)), (q) => { for (let i = 0; i < 4; i++) q.rbox(-s * i * .8, 0, 82, 100, 2, i * 2.4, i * 2.4 + 2.1, .4, i % 2 ? CLAY : hex('#DADDE6')); q.quad([-37, -46, 10], [37, -46, 10], [37, 46, 10], [-37, 46, 10], [0, 0, 1], WHITE, PIC, s < 0 ? A.lines.uv : A.marked.uv); }); m.at(all(T(40, 36, 22), RZ(-.5)), (q) => pen(q, 92, 3.4, AMBER)); });
M.app = solid((m) => phone(m, 150, 318, appAt, 15, 18));
M.arc = solid((m) => m.tube([...Array(22)].map((_, i) => { const a = mix(-.72, .72, i / 21); return [Math.cos(a), 0, Math.sin(a)]; }), .045, hex('#6FEAFF'), GLOW, 8, false, [0, 1, 0]));
// what works today: full, half, being made, planned
const cube = (m, z1, c) => m.rbox(0, 0, 13, 13, .9, 0, z1, .7, c, LIT);
const frame = (m, c, z0 = .8, z1 = 13) => { for (const z of [z0, z1]) m.tube([[-6, -6, z], [6, -6, z], [6, 6, z], [-6, 6, z]], .8, c, GLOW, 5, true); for (const x of [-6, 6]) for (const y of [-6, 6]) m.box(x - .7, y - .7, z0, x + .7, y + .7, z1, c, GLOW); };
M.cWorks = solid((m) => cube(m, 14, hex('#33DEFF')));
M.cPart = solid((m) => { cube(m, 7, hex('#33DEFF')); frame(m, CYAN); });
M.cMaking = solid((m) => frame(m, CYAN)); M.cPlan = solid((m) => m.tube([[-6, -6, .8], [6, -6, .8], [6, 6, .8], [-6, 6, .8]], .9, hex('#A7A5B2'), GLOW, 5, true));
// the top drawing's line: one white tube that loops round each thing (the same curve as the flat drawing's), then runs off to the road's own line
const D = 200, X0 = 150, YC = 250, BU = 118, BN = 68;
const lineAt = (t) => [X0 + D * t / TAU - BU * Math.sin(t), YC - BN * Math.cos(t), 5];
let lineMesh = null;
function makeLine(ex, turn, end, left) {                                      // turn: where the corner is done, end: where the thin tail ends
  const p = [], t0 = -Math.PI, t1 = 5 * TAU + Math.PI, a = lineAt(t0), b = lineAt(t1), r = Math.min(110, (ex - b[0]) * .8, turn - b[1]);
  for (let i = 0; i < 12; i++) p.push([mix(left, a[0], i / 12), a[1], 5]); for (let i = 0; i <= 520; i++) p.push(lineAt(mix(t0, t1, i / 520))); for (let i = 1; i <= 8; i++) p.push([mix(b[0], ex - r, i / 8), b[1], 5]);
  for (let i = 1; i <= 22; i++) { const q = i / 22 * Math.PI / 2; p.push([ex - r + Math.sin(q) * r, b[1] + r - Math.cos(q) * r, mix(5, 3.4, i / 22)]); } const from = p.length - 1; for (let i = 1; i <= 10; i++) p.push([ex, mix(b[1] + r, end, i / 10), mix(3.4, 3, i / 10)]);
  if (lineMesh) { gl.deleteBuffer(lineMesh.b); gl.deleteVertexArray(lineMesh.a); } const n = p.length - 1; lineMesh = solid((m) => m.tube(p, (k) => mix(3.6, 1.5, smooth(from / n, 1, k)), WHITE, LIT, 10)); }
M.hWords = solid((m) => A.names.forEach(([a, b], i) => { const x = X0 + D * i; decal(m, a, Math.min(190, a.w * .56), x, 341, .8); decal(m, b, Math.min(192, b.w * .5), x, 365, .8); }));
// the robot cell's floor
M.floor = solid((m) => { for (let x = 0; x <= 1300; x += 65) m.box(x - .5, 6, 0, x + .5, 727, .5, [.34, .36, .42], GLOW); for (let y = 8; y <= 727; y += 65) m.box(4, y - .5, 0, 1299, y + .5, .5, [.34, .36, .42], GLOW); m.ring(650, 372, 1, 332, 1.6, AMBER, GLOW, 90); });

// ------------------------------------------------------------------ drawing
const PLACE = `uniform vec4 uF; uniform float uP; uniform mat4 uM; uniform vec3 uO, uY, uZ; uniform float uShadow, uGrow, uBase; uniform vec2 uBend; out vec3 vN, vW; out vec2 vL; out float vH;
void place(vec4 p, vec3 n){ p.z = uBase + (p.z - uBase) * uGrow; float h = p.z - uBase; vH = h;
  if (uShadow > 0.5) { p.xy += max(h, 0.0) * vec2(0.50, 0.25) * (uShadow > 1.5 ? 1.0 : 1.1); if (uShadow < 1.5) p.xy += vec2(1.6, 2.4); p.z = uBase + 0.5; }
  vL = p.xy; if (uBend.x > 1e-6) { float f = (p.y - uBend.y) * uBend.x; p.z += (1.0 - cos(f)) / uBend.x; p.y = uBend.y + sin(f) / uBend.x; } vec3 w = uO + vec3(p.x, 0.0, 0.0) + uY * p.y + uZ * p.z; n.z /= max(uGrow, 0.05); vN = vec3(n.x, 0.0, 0.0) + uY * n.y + uZ * n.z; vW = w;
  float N = uP * 0.05, K = uP * 12.0, d = uP - w.z, q = d / uP; vec2 s = w.xy - uF.zw * (w.z / uP); gl_Position = vec4(s.x / uF.x * 2.0 - q, q - s.y / uF.y * 2.0, ((K + N) * d - 2.0 * K * N) / (K - N) / uP, q); }`;
const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aU; out vec3 vC, vU;
${PLACE}
void main(){ vC = aC; vU = aU; place(uM * vec4(aP, 1.0), mat3(uM) * aN); }`;
const FS = `#version 300 es
precision highp float;
in vec3 vN, vW, vC, vU; in vec2 vL; in float vH; out vec4 oC; uniform sampler2D uX; uniform vec3 uE, uZ, uGround; uniform vec4 uClip; uniform float uShadow, uAlpha, uSplit;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  bool sim = vW.x > uSplit;
  if (uShadow > 0.5) { if (vL.x < uClip.x || vL.y < uClip.y || vL.x > uClip.z || vL.y > uClip.w) discard; float s = uShadow > 1.5 ? 0.36 : 0.17; oC = vec4(sim ? vec3(0.0, 0.10, 0.13) * s : vec3(0.0), s) * uAlpha; return; }
  float k = floor(vU.z + 0.5); vec3 base = vC; float a = uAlpha;
  if (k > 6.5) { float f = 1.0 - vU.x, r = (0.30 * f * f + 0.05 * f) * smoothstep(0.0, 0.55, abs(dot(normalize(vN), normalize(uE - vW)))); oC = vec4(base * r, r * 0.12) * a; return; }
  if (k > 5.5) { float r = max(0.0, 1.0 - length(vU.xy)); r *= r; oC = vec4(base * r * 0.55, r * 0.12) * a; return; }
  if (k > 1.5 && k < 3.5) { vec4 t = texture(uX, vU.xy); if (t.a < 0.02) discard; if (k > 2.5) base = t.rgb; else { a *= t.a; base = t.rgb / max(t.a, 0.001); } }
  vec3 N = normalize(vN), V = normalize(uE - vW), L = normalize(vec3(-0.46, -0.72, 0.56)); if (dot(N, V) < 0.0) N = -N;
  float nv = clamp(dot(N, V), 0.0, 1.0), hl = max(dot(N, normalize(L + V)), 0.0);
  if (sim) { float r = pow(1.0 - nv, 1.6); vec3 g = abs(fract(vec3(vL, vH) / 13.0 + 0.37) - 0.5); float w = 1.0 - smoothstep(0.0, 0.09, 0.5 - max(g.x, max(g.y, g.z))); vec3 c = vec3(0.0, 0.09, 0.12) + vec3(0.0, 0.83, 1.0) * (0.13 + r * 0.85 + 0.26 * w + 0.16 * max(dot(N, L), 0.0)); if (k == 1.0) c = vec3(0.0, 0.42, 0.5) + base * vec3(0.1, 0.3, 0.3); oC = vec4(c * a, a) * (k == 5.0 ? 0.14 : 0.95); return; }
  if (k == 5.0) { float r = 0.07 + 0.12 * pow(1.0 - nv, 2.0); oC = vec4(base * r, r * 0.35) * a; return; }
  vec3 c;
  if (k == 1.0 || k == 3.0) { c = base; if (k == 3.0) c += vec3(1.0) * pow(hl, 60.0) * 0.25; }
  else {
    vec3 b = pow(base, vec3(2.2)); float d = max(dot(N, L), 0.0), up = dot(N, uZ) * 0.5 + 0.5, ao = mix(0.60, 1.0, smoothstep(0.0, 42.0, vH));
    c = b * ((mix(uGround * 0.5 + 0.07, vec3(0.42, 0.46, 0.54), up) + nv * 0.17) * ao + vec3(1.0, 0.965, 0.91) * d * 1.02);
    c += (k == 4.0 ? 0.42 : 0.07) * pow(hl, k == 4.0 ? 46.0 : 24.0) + (k == 4.0 ? vec3(0.20, 0.22, 0.26) : vec3(0.05)) * pow(1.0 - nv, 3.0);
    c = pow(aces(c), vec3(1.0 / 2.2));
  }
  oC = vec4(c * a, a);
}`;
// Curl: her own points, bones and look (the pearl, the light at her outline, the glowing curl, the points of light), as on her site
const VC = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aX; layout(location=3) in vec2 aT; layout(location=4) in vec4 aJ; layout(location=5) in vec4 aW;
uniform vec4 uB[33]; uniform float uK; out vec4 vX; out vec2 vT; out vec3 vR;
${PLACE}
void main(){ vec3 r = aP * uK; vec4 r4 = vec4(r, 1.0); vec3 p = vec3(0.0), n = vec3(0.0);
  for (int i = 0; i < 4; i++) { float w = aW[i]; if (w < 0.002) continue; int j = int(aJ[i] + 0.5) * 3; vec4 a = uB[j], b = uB[j + 1], c = uB[j + 2]; p += w * vec3(dot(a, r4), dot(b, r4), dot(c, r4)); n += w * vec3(dot(a.xyz, aN), dot(b.xyz, aN), dot(c.xyz, aN)); }
  vX = aX; vT = aT; vR = r; place(uM * vec4(p.x, p.z, p.y, 1.0), mat3(uM) * vec3(n.x, n.z, n.y)); }`;
const FC = `#version 300 es
precision highp float; precision highp int;
in vec3 vN, vW, vR; in vec4 vX; in vec2 vT, vL; in float vH; out vec4 oC; uniform sampler2D uX; uniform vec4 uFace, uClip; uniform vec3 uE; uniform float uShadow, uAlpha, uTime, uTall;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 env(vec3 d){ return mix(vec3(0.05, 0.08, 0.14), vec3(0.94, 0.97, 1.0), smoothstep(-0.45, 0.85, -d.y)); }
ivec2 sh2(ivec2 v){ v = v * 1664525 + 1013904223; v.x += v.y * 1664525; v.y += v.x * 1664525; v = v ^ (v >> 16); v.x += v.y * 1664525; v.y += v.x * 1664525; return v; }
ivec3 sh3(ivec3 v){ v = v * 1664525 + 1013904223; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v = v ^ (v >> 16); v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v; }
float lights(vec3 rest, float tip){ vec3 b = vec3(rest.x, -rest.z, rest.y), d = normalize(b - vec3(0.0, 0.0, 0.40 * uTall)); vec2 co = vec2(atan(d.x, -d.y), d.z) * 3.7, fl = floor(co), f = co - fl; ivec2 cell = ivec2(fl), own = cell; float near = 1.0e9;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { ivec2 k = cell + ivec2(i, j); float e = distance(vec2(float(i), float(j)) + vec2(sh2(k) & 0x7fffffff) * (1.0 / float(0x7fffffff)), f); if (e < near) { near = e; own = k; } }
  vec3 dice = vec3(sh3(ivec3(own, 0)) & 0x7fffffff) * (1.0 / float(0x7fffffff)); float tw = 0.82 + 0.18 * sin(uTime * (0.5 + dice.z * 1.2) + dice.z * 40.0);
  return (1.0 - smoothstep(0.0, 0.058, near)) * (dice.x > 0.6 ? 1.0 : 0.0) * pow(dice.y, 2.6) * 16.0 * tw * (1.0 - smoothstep(0.45 * uTall, 0.80 * uTall, b.z)) * (1.0 - smoothstep(0.0, 0.10, tip)) * (1.0 - smoothstep(0.27 * uTall, 0.315 * uTall, abs(b.x))) * smoothstep(0.09 * uTall, 0.14 * uTall, b.z); }
void main(){
  if (uShadow > 0.5) { if (vL.x < uClip.x || vL.y < uClip.y || vL.x > uClip.z || vL.y > uClip.w) discard; oC = vec4(0.0, 0.0, 0.0, uShadow > 1.5 ? 0.36 : 0.17) * uAlpha; return; }
  vec3 N = normalize(vN), V = normalize(uE - vW); if (dot(N, V) < 0.0) N = -N; vec3 Lk = normalize(vec3(-0.5, -0.83, 0.72)), Lf = normalize(vec3(0.75, -0.55, 0.6)), R = reflect(-V, N);
  float nv = clamp(dot(N, V), 0.0, 1.0), F = 0.04 + 0.96 * pow(1.0 - nv, 5.0), tip = clamp(vX.x, 0.0, 1.0), open = clamp(vX.y, 0.0, 1.0); vec3 c, spec = env(R); float hk = max(dot(N, normalize(Lk + V)), 0.0), hf = max(dot(N, normalize(Lf + V)), 0.0);
  if (vX.z < 0.25) {
    vec3 b = mix(vec3(0.84, 0.86, 0.87), vec3(0.36, 0.84, 0.93), pow(tip, 1.25));
    c = b * (env(N) * 0.50 * mix(1.0, open, 0.8) + vec3(1.0, 0.98, 0.96) * max(dot(N, Lk), 0.0) * 0.62 + vec3(0.9, 0.95, 1.0) * max(dot(N, Lf), 0.0) * 0.16);
    c += spec * F * 0.30 * open + vec3(1.0) * (pow(hk, 60.0) * 0.16 + pow(hk, 420.0) * 0.9) + vec3(0.8, 0.95, 1.0) * pow(hf, 160.0) * 0.16;
    c += vec3(0.2, 0.82, 1.0) * (pow(1.0 - nv, 5.0) * 2.2 * open * open * open + pow(tip, 2.4) * 1.25) + vec3(0.45, 0.93, 1.0) * lights(vR, tip);
  } else if (vX.z < 0.75) c = vec3(0.09, 0.10, 0.115) * (env(N) * 0.6 + spec * 1.1) + vec3(1.0) * pow(hk, 90.0) * 0.35;
  else { vec3 f = pow(texture(uX, mix(uFace.xy, uFace.zw, vT)).rgb, vec3(2.2)); c = vec3(0.004, 0.006, 0.009) + spec * F * 0.28 + vec3(1.0) * pow(hk, 320.0) * 0.5 + f * 2.3; }
  oC = vec4(pow(aces(c), vec3(1.0 / 2.2)), 1.0) * uAlpha;
}`;
function program(vs, fs, names) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('solid shader', gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error('solid link', gl.getProgramInfoLog(p)); const U = { p }; for (const n of names) U[n] = gl.getUniformLocation(p, n); return U; }
const COMMON = ['uBend', 'uF', 'uP', 'uM', 'uO', 'uY', 'uZ', 'uShadow', 'uGrow', 'uBase', 'uX', 'uE', 'uAlpha', 'uClip'];
const PA = program(VS, FS, [...COMMON, 'uGround', 'uSplit']), PC = program(VC, FC, [...COMMON, 'uB', 'uK', 'uFace', 'uTime', 'uTall']);

// ------------------------------------------------------------------ Curl, from her own packed file
const curl = { ready: false, face: {} };
fetch(new URL('flythrough-curl.bin', HERE)).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(new Error('flythrough-curl.bin ' + r.status))).then((buf) => {
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n;
  const vb = new Uint8Array(buf, o, h.verts * h.stride); o += vb.length; const ib = new Uint8Array(buf, o, h.index * 2); o += ib.length; curl.bones = new Int16Array(buf.slice(o)); curl.h = h;
  curl.a = gl.createVertexArray(); gl.bindVertexArray(curl.a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ib, gl.STATIC_DRAW);
  for (const [i, k, t, norm, at] of [[0, 3, gl.SHORT, true, 0], [1, 3, gl.BYTE, true, 8], [2, 4, gl.UNSIGNED_BYTE, true, 12], [3, 2, gl.UNSIGNED_SHORT, true, 16], [4, 4, gl.UNSIGNED_BYTE, false, 20], [5, 4, gl.UNSIGNED_BYTE, true, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, t, norm, 28, at); } gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
  faces(h.faces); upload(); curl.ready = true;
}).catch((e) => console.warn('Curl stays a picture:', e.message));
// her faces, drawn from her own shapes (faces.json) the way her site draws them
function faces(f) {
  const w = 256, hgt = Math.round(w * f.screen.height / f.screen.width), blank = () => { const c = document.createElement('canvas'); c.width = w; c.height = hgt; return c; }, [r, g, b] = f.colour, hot = (c) => Math.round(c + (255 - c) * .3);
  const shape = (x, s, centre, flip, k) => { const asp = w / hgt, at = ([a, c]) => [(centre[0] + (flip ? -a : a) * k) * w, (1 - (centre[1] + c * k * asp)) * hgt]; x.globalCompositeOperation = s.cut ? 'destination-out' : 'source-over'; if (s.w) x.lineWidth = s.w * k * w; x.beginPath();
    if (s.t === 'line') { s.p.forEach((p, i) => (i ? x.lineTo(...at(p)) : x.moveTo(...at(p)))); x.stroke(); } else if (s.t === 'curve') { const [p0, c, p1] = s.p.map(at); x.moveTo(...p0); x.quadraticCurveTo(...c, ...p1); x.stroke(); }
    else if (s.t === 'path') { s.p.forEach((p, i) => { if (i === 0) x.moveTo(...at(p)); else if (p.length === 2) x.lineTo(...at(p)); else x.quadraticCurveTo(...at(p.slice(0, 2)), ...at(p.slice(2))); }); if (s.fill) { x.closePath(); x.fill(); } if (s.w) x.stroke(); } else if (s.t === 'ellipse') { x.ellipse(...at(s.c), s.r[0] * k * w, s.r[1] * k * w, 0, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; };
  const paint = (eye, mouth) => { const mask = blank(), m = mask.getContext('2d'); m.fillStyle = m.strokeStyle = '#fff'; m.lineCap = m.lineJoin = 'round'; for (const side of [-1, 1]) for (const s of f.eyes[eye].shapes) shape(m, s, [.5 + side * f.eye.dx, f.eye.v], side === 1 && f.eyes[eye].mirror !== false, f.size.eyes); for (const s of f.mouths[mouth]) shape(m, s, [f.mouth.u, f.mouth.v], false, f.size.mouth);
    const core = blank(), c = core.getContext('2d'); c.drawImage(mask, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = `rgb(${hot(r)},${hot(g)},${hot(b)})`; c.fillRect(0, 0, w, hgt); const out = blank(), x = out.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, hgt); x.globalCompositeOperation = 'lighter';
    for (const [spread, strength] of [[.045, .16], [.016, .42]]) { x.save(); x.shadowColor = `rgba(${r},${g},${b},${strength})`; x.shadowBlur = 2 * spread * w; x.shadowOffsetX = 4 * w; x.drawImage(mask, -4 * w, 0); x.restore(); } x.globalCompositeOperation = 'source-over'; x.drawImage(core, 0, 0); return out; };
  for (const [name, eye, mouth] of [['content', 'oval', 'small_smile'], ['blink', 'line', 'small_smile'], ['happy', 'caret', 'smile'], ['listen', 'oval', 'dot'], ['talkA', 'oval', 'talk_small'], ['talkB', 'oval', 'talk_open'], ['giggle', 'caret', 'laugh']]) { const im = paint(eye, mouth); curl.face[name] = pic(w, hgt, (x) => x.drawImage(im, 0, 0)); }
}
const poseA = new Float32Array(132), poseB = new Float32Array(132);
function pose(out, name, t) { const m = curl.h.moves[name], f = clamp(t, 0, m.s) * curl.h.fps, i = Math.min(m.n - 1, Math.floor(f)), k = f - i, a = (m.at + i) * 132, b = (m.at + Math.min(m.n - 1, i + 1)) * 132, B = curl.bones, q = 1 / curl.h.full; for (let c = 0; c < 132; c++) { const u = B[a + c] + (B[b + c] - B[a + c]) * k; out[c] = u * (c % 4 === 3 ? q / curl.h.move : q); } return out; }
// what she is doing: her moves one after another (name, how long), from the moment she came up; each melts into the next
function act(seq, t, loopFrom = 0) {
  let i = 0, at = t; const first = seq.slice(0, loopFrom).reduce((s, q) => s + q[1], 0), round = seq.slice(loopFrom).reduce((s, q) => s + q[1], 0); if (at > first && round > 0) at = first + (at - first) % round;
  while (i < seq.length - 1 && at >= seq[i][1]) { at -= seq[i][1]; i++; } const name = seq[i][0], s = curl.h.moves[name].s, loops = name !== 'hop' && name !== 'hello'; pose(poseA, name, loops ? at % s : at);
  if (at < .22 && t > .3) { const pv = i === (t > first ? loopFrom : 0) ? seq[seq.length - 1] : seq[Math.max(0, i - 1)], s2 = curl.h.moves[pv[0]].s; pose(poseB, pv[0], pv[0] === 'hop' || pv[0] === 'hello' ? Math.min(pv[1] + at, s2) : (pv[1] + at) % s2); const k = smooth(0, .22, at); for (let c = 0; c < 132; c++) poseA[c] = mix(poseB[c], poseA[c], k); }
  const blink = (t % 3.3) < .13; return { name, face: name === 'hello' || name === 'hop' ? 'happy' : name === 'giggle' ? 'giggle' : blink ? 'blink' : name === 'listen' ? 'listen' : name === 'talk' ? ((t * 6 | 0) % 2 ? 'talkA' : 'talkB') : 'content' };
}

// ------------------------------------------------------------------ this frame's list
let list = [];
const WIDE = [-1e9, -1e9, 1e9, 1e9];
// fr: the block's place in the world {x, y0, z0, cs, sn}; m: its own matrix; o: grow, base (the height it stands on), shadow, clear, ground, split, alpha, clip (where its shadow may fall)
const add = (mesh, fr, m, o) => { if (mesh) list.push({ mesh, fr, m, grow: 1, base: 0, shadow: true, clear: false, alpha: 1, split: 1e9, ground: [0, 0, 0], clip: WIDE, ...o }); };
const pop = (k) => { k = clamp(k); const c = 1.4; return k <= 0 ? .001 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };   // rises with a small overshoot
function putCurl(fr, x, y, tall, yaw, seq, loopFrom, since, now, o) { if (!curl.ready) return null; const s = act(seq, Math.max(0, (now - since) / 1000), loopFrom); list.push({ curl: true, fr, m: all(T(x, y, o.base || 0), RZ(yaw), RX(o.lean || 0), S(tall / curl.h.height)), bones: poseA.slice(), face: curl.face[s.face], grow: 1, base: 0, alpha: 1, clip: WIDE, ...o }); return s; }

function robot(fr, M0, now, o, how = {}) {
  const t = (now / 1000) * (how.pace || .16) + (how.phase || 0), k = t - Math.floor(t), simple = how.simple, HANG = 92; let n, from, to, keys;
  if (simple) {                                                              // two small stacks of cartons; one goes over, the next round it comes back
    n = Math.floor(t) % 2; from = [n ? 132 : -132, 22]; to = [-from[0], 22]; const up = 270, dn = 100 + HANG; keys = [[0, 30, 120, up], [.15, ...from, up], [.28, ...from, dn], [.38, ...from, up], [.62, ...to, up], [.74, ...to, dn], [.84, ...to, up], [1, 30, 120, up]];
  } else {                                                                   // cartons come down the conveyor; the arm stacks them on the pallet, two layers of four
    const pal = how.pal || [-300, 70], hop = how.hop || [312, 64], c8 = Math.floor(t) % 8, SX = [-60, 60, -60, 60], SY = [-44, -44, 40, 40], top = (l) => 24 + 20 + l * 40, up = 270;
    n = c8; from = hop; to = [pal[0] + SX[c8 & 3], pal[1] + SY[c8 & 3]]; const side = [(hop[0] + to[0]) * .25, 190], drop = top(c8 >> 2) + HANG;
    keys = [[0, ...side, up], [.14, ...from, up], [.27, ...from, CB + 20 + HANG], [.36, ...from, up], [.58, ...to, up], [.66, ...to, drop], [.76, ...to, drop], [.88, ...to, up], [1, ...side, up]];
    add(M.pallet, fr, all(M0, T(pal[0], pal[1], 0)), o); for (let c = 0; c < 8; c++) { if (c > c8 || (c === c8 && k < .70)) continue; add(M.carton, fr, all(M0, T(pal[0] + SX[c & 3], pal[1] + SY[c & 3], top(c >> 2))), o); }
    add(M.conveyor, fr, all(M0, T(hop[0], hop[1], 0)), o); const run = smooth(.40, .95, k);
    if (k < .27) add(M.carton, fr, all(M0, T(hop[0], hop[1], CB + 20)), o); for (let b = 0; b < 2; b++) { const y = hop[1] - 120 * (b + 1) + 120 * run; if (y > hop[1] - 250) add(M.carton, fr, all(M0, T(hop[0], y, CB + 20)), o); }
  }
  let i = 0; while (i < keys.length - 2 && k > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], e = smooth(a[0], b[0], k), polar = (q) => [Math.atan2(q[2], q[1]), Math.hypot(q[1], q[2])], A0 = polar(a), B0 = polar(b); let d = B0[0] - A0[0]; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  const yaw = A0[0] + d * e, rad = clamp(mix(A0[1], B0[1], e), 112, 338), z = mix(a[3], b[3], e), w = clamp(Math.hypot(rad, z - H0), 60, L1 + L2 - 4), g = Math.acos(clamp((L1 * L1 + w * w - L2 * L2) / (2 * L1 * w), -1, 1)), th = Math.atan2(z - H0, rad) + g, ex = Math.cos(th) * L1, ez = H0 + Math.sin(th) * L1, t2 = Math.atan2(z - ez, rad - ex), R = all(M0, RZ(yaw));
  add(M.rBase, fr, M0, o); add(M.rTurn, fr, R, o); add(M.rL1, fr, all(R, T(0, 0, H0), RY(-th)), o); add(M.rL2, fr, all(R, T(ex, 0, ez), RY(-t2)), o); const H = all(R, T(rad, 0, z)); add(M.rHand, fr, H, o);
  if (simple) { for (const s of [-1, 1]) { const full = (from[0] < 0) === (s < 0), gone = k > .28, here = full ? (gone ? 2 : 3) : (k > .74 ? 3 : 2); for (let l = 0; l < here; l++) add(M.carton, fr, all(M0, T(s * 132, 30, 20 + l * 40), RZ(l % 2 ? .04 : -.03)), o); } if (k > .28 && k < .74) add(M.carton, fr, all(H, T(0, 0, -HANG)), o); return; }
  if (k > .27 && k < .70) add(M.carton, fr, all(H, T(0, 0, -HANG)), o);
}

function beam(fr, M0, now, o, how = {}) {
  const c = (now / 1000 + (how.phase || 0)) % 10, at = how.at, run = at ? at.run : smooth(.7, 4.2, c), off = at ? at.off : smooth(8.4, 9.5, c), push = (at ? at.push : smooth(.2, .8, c)) * (1 - off), on = Math.min(run, 1 - off), A = (24 + 1.4 * Math.sin(now * .003) * on) * on, z = (u) => EZ - A * sag(u), X = (u) => EX + 4 + u * EL, tip = 1 - 15 / EL;
  add(M.eWall, fr, M0, o);
  for (let i = 0; i < EN; i++) { const a = i / EN, b = (i + 1) / EN; add(a < run - .001 && a >= off - .001 ? M.ePiece[i] : M.ePlain, fr, all(M0, T(X(a), 0, z(a)), RY(Math.atan2(z(a) - z(b), EP))), o); }
  const u = run > .001 && run < 1 ? run : off > 0 && off < 1 ? off : -1; if (u >= 0) add(M.eScan, fr, all(M0, T(X(u), 0, z(u)), RY(Math.atan2(z(u) - z(u + .01), EL * .01))), { ...o, shadow: false, alpha: .999 });
  add(M.eLoad, fr, all(M0, T(X(tip), 0, z(tip) + EH / 2 + 1 + 20 * (1 - push))), { ...o, shadow: false });
  if (how.sums) { const k = push, s = smooth(.94, 1, run) * (1 - off), put = (i, x, y, h, a) => { if (a > .01) add(M.eSums[i], fr, all(M0, T(x, y, h)), { ...o, shadow: false, alpha: a * .999 }); }; put(1, X(1) + 42, 0, z(1) + EH / 2 + 52, k); put(0, EX + 78, -34, EZ + EH / 2 + 34, s); put(2, X(1) + 52, 22, z(1) - 4, s); }
}

const api = {
  cv, pop, curl, size(w, h, dpr) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }, line: makeLine,
  // a page card that stands up: hidden here (it is the page's own), but it hides what is behind it and throws a shadow
  card(p, x, y, w, len, ang, base, clip, ground) { add(M.unit, p, all(T(x, y, base), RX(-ang), S(w, len, 1)), { mask: true, base, clip, ground, grow: 1 }); },
  // the top drawing: its six things on the road
  hero(p, t, now, ground, bend) { const k = p.w / 1303, B = S(k), G = (i) => pop(clamp((t - .10 - i * .04) / .42)), o = (i, x = {}) => ({ grow: G(i), ground, ...x }), at = (i, s = 1, y = 0) => all(B, T(X0 + D * i, YC + y, 0), S(s));
    add(lineMesh, p, B, { grow: smooth(.06, .2, t), ground, bend }); add(M.hWords, p, B, { shadow: false, alpha: smooth(.2, .5, t) });
    add(M.phone, p, at(0, 1.18, 8), o(0)); add(M.rollBase, p, at(1, 1.12), o(1)); add(M.roll, p, all(at(1, 1.12), RZ(now * .0004)), o(1)); add(M.board, p, all(at(2, 1.08, -2), RZ(.08)), o(2));
    const c = (now / 1000 % 5) / 5, cx = mix(-1, 47, smooth(.15, .4, c) - smooth(.8, 1, c)), cz = mix(68, 96, smooth(.15, .4, c) - smooth(.8, 1, c)); add(M.boardCard, p, all(at(2, 1.08, -2), RZ(.08), T(0, 0, 14), RX(12 * RAD), T(cx, 1 + 10 * Math.sin(3.14 * smooth(.15, .4, c)), cz)), o(2, { shadow: false }));
    beam(p, all(at(3, .40, 4), RZ(-.10)), now, o(3), { phase: 2 });
    robot(p, at(4, .42, 2), now, o(4), { simple: 1, pace: .13 }); add(M.papers, p, all(at(5, 1.06, -2), RZ(.16)), o(5)); },
  // Nenai's memory, working: the tape comes in and winds up, three cards rise for the question, their words run to the AI
  nenai(p, t, rise, now, ground) { const k = p.w / 1280, B = S(k), o = (d, x = {}) => ({ grow: pop(clamp(rise * 1.8 - d)), ground, ...x });
    add(M.nWords, p, B, { shadow: false, alpha: smooth(.3, .7, t) * smooth(.3, .7, rise) }); add(M.nTape, p, B, o(0)); add(M.nCab, p, B, o(.2)); add(M.nDrawer, p, B, o(.35)); add(M.nBin, p, all(B, T(586, 308, 0)), o(.3)); add(M.nTablet, p, B, o(.5)); add(M.nTabletLeg, p, B, o(.5));
    const cyc = (now / 1000) % 9, up = (i) => smooth(.8 + i * .35, 1.5 + i * .35, cyc) * (1 - smooth(7.6, 8.4, cyc)), cy = (c) => CF + 15 + c * 12.4, cx = CX + CW / 2 + 6;
    [2, 5, 8].forEach((c, i) => { const m = all(B, T(cx, cy(c), 13 + 38 * up(i))); add(M.nCard, p, m, o(.45)); add(M.nDays[i], p, m, o(.45, { shadow: false })); });
    const ask = smooth(.1, .7, cyc) * (1 - smooth(7.8, 8.6, cyc)), zq = 138 + 4 * Math.sin(now * .0016); if (ask > .02) { add(M.nAsk, p, all(B, T(586, 262, zq), RX(22 * RAD), S(ask)), o(.5)); for (let j = 0; j < 8; j++) { const u = (j + now * .0011 % 1) / 8, v = 1 - u; add(M.ball, p, all(B, T(v * v * 606 + 2 * v * u * 648 + u * u * (cx - 14), v * v * 276 + 2 * v * u * 330 + u * u * cy(6), v * v * (zq - 2) + 2 * v * u * 84 + u * u * 74), S(1.9)), o(.5, { shadow: false, alpha: ask * Math.sin(u * 3.14) })); } }
    LANE.forEach((l, i) => { const on = up(i); add(M.nLane[i], p, B, o(.5, { alpha: .22 + .78 * on })); if (on > .4) for (let j = 0; j < 3; j++) { const u = ((now * .00032 + j / 3 + i * .11) % 1) * 40, a = l[Math.floor(u)], b = l[Math.min(40, Math.floor(u) + 1)], f = u % 1; add(M.ball, p, all(B, T(mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)), S(4.2)), o(.5, { shadow: false, alpha: on })); } }); },
  // the office: one enquiry goes along the one line; an agent reads it, one finds similar jobs, one writes the first draft, a person signs
  agents(p, t, rise, now, ground) { const B = S(p.w / 1280), G = (d) => pop(clamp(rise * 1.9 - d)), o = (d, x = {}) => ({ grow: G(d), ground, ...x }), at = (i, x = 0, y = 0, z = 0) => all(B, T(OAT(i) + x, OY + y, z));
    const u = (now / 1000 % 18) / 18, s = mix(-Math.PI, 4 * TAU + Math.PI, clamp((u - .02) / .84)), end = 1 - smooth(.955, .995, u), on = (i, a, b) => smooth(a, b, s - i * TAU) * end, bob = (i) => 3 * Math.sin(now * .0021 + i * 1.7);
    add(M.oWords, p, B, { shadow: false, alpha: smooth(.3, .7, t) * smooth(.3, .7, rise) }); add(M.oLine, p, B, { grow: smooth(.05, .25, rise), ground });
    add(M.oBoard, p, B, o(0)); const cp = [1, 2, 3, 4].reduce((q, j) => q + smooth(j * TAU - 3.9, j * TAU - 2.7, s), 0) + smooth(4 * TAU + 1.9, 4 * TAU + 2.9, s), f = cp - Math.floor(cp); add(M.oCard, p, all(B, BOARD, T(-OC * 3 + 4 + cp * OC, 1 + 16 * Math.sin(f * 3.14), 103)), o(.1, { shadow: false, alpha: .999 * smooth(0, .03, u) * end }));
    // 1 it comes in
    add(M.oTray, p, at(0), o(.1)); add(M.oEnv, p, at(0, 0, 10, 14 + 26 * (1 - smooth(0, .05, u)) * smooth(0, .01, u)), o(.15));
    // 2 one reads it
    add(M.oRead, p, at(1), o(.2)); const sc = clamp((s - TAU + 2.2) / 4.0), reads = on(1, -2.7, -2.1) * (1 - smooth(1.9, 2.6, s - TAU)); if (reads > .01) add(M.oScan, p, at(1, -4, mix(-42, 42, sc), 15.6), o(.2, { shadow: false, alpha: .999 * reads }));
    for (let j = 0; j < 3; j++) { const k = on(1, -1.4 + j * 1.15, -.7 + j * 1.15); if (k > .01) add(M.oFact[j], p, all(at(1, 84, 18, 76 - j * 32), RX(14 * RAD), S(pop(k))), o(.2, { shadow: false })); }
    // 3 one finds three similar jobs
    add(M.oRack, p, at(2, 0, -8), o(.3)); const fi = clamp((s - 2 * TAU + 2.2) / 3.6), finds = on(2, -2.7, -2.1) * (1 - smooth(1.5, 2.2, s - 2 * TAU)); if (finds > .01) add(M.oSweep, p, at(2, mix(-80, 80, fi), 22), o(.3, { shadow: false, alpha: .999 * finds }));
    OF.forEach((q, j) => { const [x, z] = oSpot(q), k = on(2, [-1.0, .75, -.1][j] - .25, [-1.0, .75, -.1][j] + .55); add(M.oFolder, p, at(2, x - 4.2, 16 + 24 * k, z), o(.3, { shadow: false })); });
    // 4 one writes the first draft
    add(M.oWrite, p, at(3), o(.4)); const wr = clamp((s - 3 * TAU + 2.3) / 4.2) * 7, LN = [.5, .9, .84, .92, .66, .9, .4]; let pen = [-24, -32]; for (let j = 0; j < 7; j++) { const k = clamp(wr - j) , y = -32 + j * 10.6; if (k > 0 && end > .02) add(M.oInk[j === 2 || j === 5 ? 1 : 0], p, all(at(3, -31, y, 15.8), S(62 * LN[j] * k, 1, 1)), o(.4, { shadow: false, alpha: .999 * end })); if (wr >= j && wr < j + 1) pen = [-31 + 62 * LN[j] * k, y]; } const writes = on(3, -2.6, -2.1) * (1 - smooth(1.8, 2.5, s - 3 * TAU)); if (wr >= 7) pen = [46, 30];
    add(M.sPen, p, all(at(3, mix(46, pen[0], writes), mix(30, pen[1], writes), 16 + (1 - writes) * 4), S(1.25)), o(.4, { shadow: false }));
    // 5 a person reads and signs
    add(M.clerk, p, all(at(4, 4, -50), S(.72)), o(.5)); add(M.oDesk, p, at(4), o(.5)); const sg = clamp((s - 4 * TAU + 1.5) / 2.4) * SIG.length; M.oSig.forEach((q, j) => { if (sg > j + 1 && end > .02) add(q, p, at(4, -12, -6), o(.5, { shadow: false, alpha: .999 * end })); }); const j = Math.min(SIG.length - 1, Math.floor(sg)), hold = on(4, -2.3, -1.7) * (1 - smooth(1.2, 1.9, s - 4 * TAU)); add(M.sPen, p, all(at(4, mix(34, SIG[j][0] - 12, hold), mix(22, SIG[j][1] - 6, hold), mix(54, 54, hold)), S(1.05)), o(.5, { shadow: false }));
    const tk = on(4, 1.0, 1.8); if (tk > .01) add(M.oTick, p, all(at(4, 46, 16, 82), RX(14 * RAD), S(pop(tk))), o(.5, { shadow: false }));
    // the three agents, and their light on the work
    [[1, -2, -52, 98, reads, 36, 34, .70, 84], [2, 0, 6, 164, finds, 78, 20, .34, 66], [3, 0, -52, 98, writes, 38, 34, .70, 84]].forEach(([i, x, y, z, a, rx, ry, lean, L], k) => { const m = at(i, x, y, z + bob(i)); add(M.agent[k], p, all(m, RX(16 * RAD), RZ(.05 * Math.sin(now * .0012 + i))), o(.15 + i * .1)); if (a > .01) add(M.oLight, p, all(m, T(0, 10, -27), RX(lean), S(rx, ry, L)), o(.15 + i * .1, { shadow: false, clear: true, alpha: a })); });
    // the job itself, going along the line
    if (u > .01 && u < .9) { const q = oLine(s); add(M.oJob, p, all(B, T(q[0], q[1], 6), S(pop(smooth(.01, .04, u)) * (1 - smooth(.87, .9, u)))), o(0)); } },
  // engineering: the numbers go in, the core calculates, the beam is worked out piece by piece, a first design comes out, an engineer checks it
  engineering(p, t, rise, now, ground) { const B = S(p.w / 1280), G = (d) => pop(clamp(rise * 1.9 - d)), o = (d, x = {}) => ({ grow: G(d), ground, ...x }), c = now / 1000 % 15, end = 1 - smooth(13.9, 14.7, c), run = smooth(3.2, 7.2, c), off = smooth(13.6, 14.8, c);
    add(M.gWords, p, B, { shadow: false, alpha: smooth(.3, .7, t) * smooth(.3, .7, rise) }); add(M.gFlow, p, B, { shadow: false, grow: G(.1), alpha: .8 }); add(M.gSheet, p, B, o(0)); add(M.gCore, p, all(B, T(GX[1], GY, 0)), o(.1));
    const busy = smooth(.6, 1.6, c) * (1 - smooth(7.0, 8.2, c)); add(M.gCube, p, all(B, T(GX[1], GY, 152 + 5 * Math.sin(now * .002)), RZ(now * .0007 + busy * now * .0000001), RX(.5 + .2 * Math.sin(now * .0011)), RY(now * .0005)), o(.2, { shadow: false }));
    M.gIns.forEach((q, i) => { const k = clamp((c - .5 - i * .55) / 1.3); if (k <= 0 || k >= 1) return; const e = smooth(0, 1, k); add(q, p, all(B, T(mix(GX[0] + 30, GX[1], e), mix(GY + 20, GY, e), mix(120 - i * 22, 128, e) + 70 * Math.sin(e * 3.14)), S(mix(1, .5, smooth(.7, 1, k)))), o(0, { shadow: false, alpha: .999 * smooth(0, .12, k) * (1 - smooth(.86, 1, k)) })); });
    for (let j = 0; j < 4; j++) { const k = (now * .0007 + j / 4) % 1, live = smooth(2.6, 3.2, c) * (1 - smooth(7.2, 7.8, c)); if (live > .02) add(M.ball, p, all(B, T(mix(GX[1] + 66, 368, k), GY + 17, 8), S(3.4)), o(.1, { shadow: false, alpha: .999 * live * Math.sin(k * 3.14) })); const lk = smooth(7.0, 7.6, c) * (1 - smooth(9.4, 10, c)); if (lk > .02) add(M.ball, p, all(B, T(mix(822, 924, k), GY + 17, 8), S(3.4)), o(.1, { shadow: false, alpha: .999 * lk * Math.sin(k * 3.14) })); }
    beam(p, all(B, T(GX[2], GY, 0), S(1.02)), now, o(.2), { sums: 1, at: { run, off, push: smooth(2.6, 3.2, c) } });
    add(M.gPrint, p, B, o(.4)); M.gDraw.forEach((q, i) => { const k = smooth(7.6 + i * .6, 8.3 + i * .6, c) * end; if (k > .01) add(q, p, B, o(.4, { shadow: false, alpha: .999 * k })); });
    add(M.person, p, all(B, T(GX[4], GY + 18, 0), RZ(.62), S(.82)), o(.5)); const tk = smooth(10.4, 11, c) * end; if (tk > .01) add(M.oTick, p, all(B, T(GX[3] + 92, GY + 4, 176), RX(14 * RAD), S(1.15 * pop(tk))), o(.4, { shadow: false })); },
  // the six tiles: what stands in front of each card
  tile(i, p, b, base, g, since, now, ground) { const s = b.w / 413, B = all(T(b.x, b.y, base), S(s)), o = { grow: g, base, ground, clip: [b.x, b.y, b.x + b.w, b.y + b.h] }, at = (x, y, k = 1) => all(B, T(x, y, 0), S(k));
    if (i === 0) { if (curl.ready) { add(M.pool, p, at(318, 356, 74), { ...o, shadow: false, clear: true }); putCurl(p, b.x + 318 * s, b.y + 362 * s, 116 * s, -.32, [['hop', 1.25], ['hello', 2.5], ['idle', 4], ['look_around', 5], ['hop', 1.25]], 1, since, now, { base, grow: g, clip: o.clip, lean: .30 }); } else add(M.phone, p, at(318, 366, .7), o); }
    else if (i === 1) add(M.tRoll, p, at(304, 350), o);
    else if (i === 2) { [86, 206, 326].forEach((x, j) => add(M.tTray[j], p, at(x, 350), o)); const w = now * .004; add(M.sPen, p, all(B, T(80 + 16 * Math.sin(w), 342 + 12 * Math.sin(w * .23), 19), S(1.3)), { ...o, shadow: false }); }
    else if (i === 3) beam(p, at(208, 366, .56), now, o, { phase: 5 });
    else if (i === 4) robot(p, at(206, 350, .31), now, o, { pal: [-268, 60], hop: [272, 30], phase: .5 });
    else add(M.tBook, p, all(at(206, 344), RZ(-.06)), o); },
  // Curl beside the phone she lives in; she hops up, waves, listens, answers
  curlAt(p, b, base, g, since, now, ground) { const s = b.w / 617, clip = [b.x, b.y, b.x + b.w, b.y + b.h], o = { base, grow: g, ground, clip }, at = (x, y, z = 0) => all(T(b.x, b.y, base), S(s), T(x, y, z));
    const foot = b.h / s; add(M.pool, p, all(at(204, foot - 108), S(220)), { ...o, shadow: false, clear: true }); const st = putCurl(p, b.x + 204 * s, b.y + b.h - 86 * s, 250 * s, .16, [['hop', 1.25], ['hello', 2.5], ['idle', 2], ['listen', 3], ['talk', 4], ['idle', 2], ['look_around', 5], ['hop', 1.25]], 1, since, now, { base, grow: g, clip, lean: .40 });
    add(M.app, p, all(at(492, foot - 68), RZ(.2 + .04 * Math.sin(now * .0007)), S(.76)), o); const say = st && st.name === 'talk' ? 1 : st && st.name === 'listen' ? -1 : 0; if (say) for (let j = 0; j < 3; j++) { const u = ((now * .0007 + j / 3) % 1), x = say > 0 ? 300 + u * 60 : 410 - u * 60; add(M.arc, p, all(at(x, foot - 82, 132), RZ(0), S(say * (20 + u * 44), 1, 20 + u * 44)), { ...o, shadow: false, alpha: Math.sin(u * 3.14) * .95 }); }
    return !!st; },
  // the office's steps: an enquiry comes in, similar jobs are found, a draft is written, a person signs
  steps(p, rows, lifts, t, g, now, ground) { const N = [M.sEnv, M.sJobs, M.sDraft, M.sDone], pts = []; rows.forEach((r, i) => { const base = lifts[i] * t + 1.2, room = r.to - r.from, k = clamp(room / 270, .55, 1), x = Math.min(r.to - 40 * k, Math.max(r.from + 44 * k, r.x + r.w * (.47 + i * .105))), y = r.y + r.h - 9, o = { base, grow: pop(clamp(g * 1.6 - i * .16)), ground, clip: [r.x, r.y, r.x + r.w, r.y + r.h] }; add(N[i], p, all(T(x, y, base), RZ(-.12), S(k)), o); if (i === 2) { const w = now * .005; add(M.sPen, p, all(T(x + 16 + 7 * Math.sin(w), y + 5, base + 20 + 8 * Math.sin(w * .21)), S(1)), { ...o, shadow: false }); } pts.push([x, y - 6, base + 62]); });
    const c = (now / 1000 % 7) / 7 * 4.4, i = Math.floor(c), f = c - i; if (i < 4 && g > .95) { const a = i ? pts[i - 1] : [pts[0][0] - 90, pts[0][1], pts[0][2]], b = pts[i], k = smooth(0, .55, f); add(M.ball, p, all(T(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k) + 34 * Math.sin(k * 3.14) + 6), S(5.5)), { shadow: false, alpha: i === 3 ? 1 - smooth(.8, 1, f) : 1 }); } },
  // the beam being calculated, standing on its card
  beam(p, r, base, g, now, ground, clip) { const s = r.w / 372 * .58; beam(p, all(T(r.x + r.w * .41, r.y + r.h * .70, base), S(s)), now, { grow: g, base, ground, clip }, { sums: 1 }); },
  // the robot cell, left of the divider as designed, right of it in simulation
  cell(p, b, base, split, g, now) { const s = b.w / 1303, B = all(T(b.x, b.y, base), S(s)), sx = p.x + b.x + b.w * split, o = { base, ground: [.06, .07, .08], split: sx, grow: g, clip: [b.x, b.y, b.x + b.w, b.y + b.h] }; add(M.floor, p, B, { ...o, shadow: false, grow: 1 }); robot(p, all(B, T(650, 372, 0)), now, o);
    add(M.post, p, all(B, T(1226, 404, 0)), o); add(M.cone, p, all(B, T(1226, 404, 0)), { ...o, shadow: false, clear: true }); add(M.person, p, all(B, T(124, 430, 0), RZ(-.5)), o); const G = all(B, T(b.w / s * split, 0, 0)); add(M.glass, p, G, { ...o, split: 1e9, shadow: false, clear: true }); add(M.glassEdge, p, G, { ...o, split: 1e9, shadow: false, alpha: .75 }); },
  cubes(p, marks, t, g, ground) { for (const q of marks) add({ works: M.cWorks, part: M.cPart, making: M.cMaking, plan: M.cPlan }[q.kind], p, all(T(q.x, q.y, .5), S(q.s)), { grow: g, ground, shadow: q.kind !== 'plan' }); },
  draw(C) {
    const { W, H, cx, cy, P, now } = C; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!list.length) return 0;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.enable(gl.DEPTH_TEST);
    for (const U of [PA, PC]) { gl.useProgram(U.p); gl.uniform4f(U.uF, W, H, cx, cy); gl.uniform1f(U.uP, P); gl.uniform3f(U.uE, cx, cy, P); gl.uniform1i(U.uX, 0); if (U.uTime) gl.uniform1f(U.uTime, now / 1000); } if (curl.ready) { gl.uniform1f(PC.uK, curl.h.size); gl.uniform1f(PC.uTall, curl.h.height); }
    let using = null;
    const go = (q, sh) => { const f = q.fr, U = q.curl ? PC : PA; if (using !== U) { using = U; gl.useProgram(U.p); } gl.uniformMatrix4fv(U.uM, false, q.m); gl.uniform3f(U.uO, f.x, f.y0, f.z0); gl.uniform3f(U.uY, 0, f.cs, f.sn); gl.uniform3f(U.uZ, 0, -f.sn, f.cs); gl.uniform1f(U.uGrow, q.grow); gl.uniform1f(U.uBase, q.base); gl.uniform1f(U.uShadow, sh); gl.uniform1f(U.uAlpha, q.alpha); gl.uniform4f(U.uClip, ...q.clip); gl.uniform2f(U.uBend, q.bend ? q.bend[0] : 0, q.bend ? q.bend[1] : 0);
      if (q.curl) { gl.uniform4fv(U.uB, q.bones); gl.uniform4f(U.uFace, ...q.face.uv); gl.bindVertexArray(curl.a); gl.drawElements(gl.TRIANGLES, curl.h.index, gl.UNSIGNED_SHORT, 0); } else { gl.uniform1f(U.uSplit, q.split); gl.uniform3f(U.uGround, ...q.ground); gl.bindVertexArray(q.mesh.a); gl.drawArrays(gl.TRIANGLES, 0, q.mesh.n); } };
    gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(false, false, false, false); for (const q of list) if (q.mask) go(q, 0); gl.colorMask(true, true, true, true);
    gl.depthMask(false); for (const sh of [1, 2]) for (const q of list) if ((q.shadow || q.curl || q.mask) && q.grow > .01 && q.alpha > .5) go(q, sh);
    gl.enable(gl.BLEND); gl.depthMask(true); for (const q of list) if (!q.clear && !q.mask && q.alpha >= 1) go(q, 0);
    gl.depthMask(false); for (const q of list) if (!q.mask && (q.clear || q.alpha < 1)) go(q, 0); gl.depthMask(true); gl.bindVertexArray(null); const n = list.length; list = []; return n;
  },
};
return api;
};
})();
