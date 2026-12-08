/* ANITA's home page as a 3D world you fly along as you scroll. A SKETCH to look at (2 Dec 2026, Dee: "i need this 3d
   page flythrough for our website"), not part of the site.

   The page itself is the real page: every block ("plate") is the same HTML, laid by one matrix onto a road that runs
   away from the reader and curves up at the far end; so words stay words, links stay links, and it works in Safari,
   on iPhone and in Firefox too (the Chrome-only "HTML in canvas" of the video is not needed). Behind the page one WebGL2
   canvas draws the world: the road in each product's colour, the kolam's dots, the one white line that loops round each
   product's dot, the raised edges and shadows of the cards and the big words. A second canvas,
   in front of the page, draws the diagrams as solid things (flythrough-solid.js).
   Nothing is loaded from anywhere, no library. Reduced motion, narrow screens and browsers without WebGL2 get the page
   as it is. */
(() => {
'use strict';
const html = document.documentElement, main = document.querySelector('main');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ask = new URLSearchParams(location.search);
// Light or dark (Dee, 2 Dec: "give me white bg option", then "option to black and white change, dark mode icon sun and moon"):
// a sun/moon button at the top right; the pick is remembered on this computer; ?light or ?dark in the address wins.
let LIGHT = ask.has('light') || (!ask.has('dark') && localStorage.getItem('anita-theme') === 'light'), INK = LIGHT ? [.10, .10, .13] : [1, 1, 1];
const PAPER = [246, 244, 239];
document.documentElement.classList.toggle('light', LIGHT);
{ const b = document.createElement('button'); b.className = 'theme-sw'; b.type = 'button';
  const show = () => { b.setAttribute('aria-label', LIGHT ? 'Dark page' : 'White page'); b.title = b.getAttribute('aria-label');
    b.innerHTML = LIGHT
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>'; };
  show(); document.body.append(b);
  b.addEventListener('click', () => { LIGHT = !LIGHT; INK = LIGHT ? [.10, .10, .13] : [1, 1, 1]; try { localStorage.setItem('anita-theme', LIGHT ? 'light' : 'dark'); } catch (e) {}
    document.documentElement.classList.toggle('light', LIGHT); show(); dispatchEvent(new Event('anita-theme')); }); }
if (!main || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(min-width: 1081px)').matches) return;

const cv = document.createElement('canvas');
cv.className = 'fly-gl'; cv.setAttribute('aria-hidden', 'true');
const gl = cv.getContext('webgl2', { alpha: false, antialias: true, depth: false, powerPreference: 'high-performance' });
if (!gl) return;
document.body.prepend(cv);
const solids = window.FlySolids ? window.FlySolids() : null;
if (solids) document.body.append(solids.cv);

// ------------------------------------------------------------------ what is on the road
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const SECTIONS = [
  { el: '.top',         col: '#00688C', word: 'ANITA' },
  { el: '#what',        col: '#00688C' },
  { el: '#curl',        col: '#0A7F7C', word: 'Curl',        tag: ['Curl', 'for people'] },
  { el: '#nenai',       col: '#5B34C4', word: 'Nenai',       tag: ['Nenai', 'your life, remembered'] },
  { el: '#agents',      col: '#1F3FBF', word: 'Agentic OS',  tag: ['Agentic OS', 'for the office'] },
  { el: '#engineering', col: '#B8561E', word: 'Engineering', tag: ['Engineering AI', 'the core calculations'] },
  { el: '#physical-ai', col: '#1F86C9', word: 'Physical AI', tag: ['Physical AI', 'robots that run the factory floor'] },
  { el: '#research',    col: '#B0213F', word: 'Research',    tag: ['Research', 'for everyone'] },
  { el: '#today',       col: '#15171D' },
  { el: '#talk',        col: '#0A0A0C' },
].map((s) => ({ ...s, node: $(s.el), rgb: hex(s.col) })).filter((s) => s.node);
const endCol = () => { const e = SECTIONS[SECTIONS.length - 1]; if (e.el === '#talk') e.rgb = LIGHT ? PAPER.map((v) => v / 255) : hex('#0A0A0C'); };
endCol(); addEventListener('anita-theme', () => { endCol(); if (typeof wake === 'function') wake(); });

const PLATES = [                                                          // [selector, raised whole, raised part]
  ['.top > h1, .top > .say, .top > .more, .top > .acts, .top > .stage', 0],
  ['.top > .band', 0, 'ul'],
  ['section.col > h2.s, section.col > .lead, section.col > .small, section.col > .acts, section.col > .stage', 0],
  ['.six > div', 0, '.tile'],
  ['.split, .build > .box', 1],
  ['section.col > .nmoment', 0],
  ['.night .col > h2.s, .night .col > .lead, .life > li, .night .col > .nmoment, .night .col > .small, .night .col > .acts', 0],
  ['.night .bc', 0, '.bc-pics'],
  ['#research > .rows > li, #research > .shelf > article, #research > .rtiles > div', 0],
  ['#about .tm, #about > .nowh', 0],
  ['.board > ul', 0],
  ['.last > h2, .last > p, .last > .acts, footer', 0],
];
const plates = [];
for (const [sel, whole, part] of PLATES) for (const el of $$(sel, main)) {
  if (plates.some((p) => p.el === el)) continue;
  const up = part ? $(':scope > ' + part, el) : null;
  el.classList.add('pl');
  if (up) { el.classList.add('deep'); up.classList.add('up'); }
  plates.push({ el, up, whole: !!whole, lift: el.matches('.band') ? 12 : whole || up ? 30 : 0 });
}
for (const im of $$('img[loading=lazy]', main)) im.loading = 'eager';

// ------------------------------------------------------------------ the shape of the road
// `s` runs along the page from the row the camera looks at (below it: nearer). Near the reader the road is a floor
// tilted by TH; from S1 upwards it bends, over the length L, until it stands almost upright (TE). All of it is scaled
// by the tilt t (0 = today's flat page, 1 = the whole world), so it tilts without a jump.
const TH = 56 * Math.PI / 180, TE = 3 * Math.PI / 180;
let W = 0, H = 0, dpr = 1, P = 1000, cx = 0, cy = 0, L = 1, S1 = 0, A0 = 0, A1 = 0, ZA = 0, half = 600, mid = 0, colR = 0, docH = 0;
const C = { t: 0, th: 0, te: 0, k: 1, sin: 0, cos: 1, ya: 0, za: 0, y1: 0, z1: 0, cam: 0 };
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
function bend(t, scroll) {
  C.t = t; C.th = TH * t; C.te = TE * t; C.k = Math.max((C.th - C.te) / L, 2e-6); C.sin = Math.sin(C.th); C.cos = Math.cos(C.th);
  C.ya = mix(A0, A1, t); C.za = ZA * t; C.y1 = C.ya + S1 * C.cos; C.z1 = C.za + S1 * C.sin; C.cam = scroll + A0;
}
const o = { y: 0, z: 0, th: 0 };
function at(row) {
  const s = row - C.cam;
  if (s >= S1) { o.th = C.th; o.y = C.ya + s * C.cos; o.z = C.za + s * C.sin; return o; }
  const d = Math.min(S1 - s, L), a = C.th - C.k * d;
  o.th = a; o.y = C.y1 - (C.sin - Math.sin(a)) / C.k; o.z = C.z1 - (Math.cos(a) - C.cos) / C.k;
  const rest = S1 - s - d;
  if (rest > 0) { o.y -= rest * Math.cos(a); o.z -= rest * Math.sin(a); }
  return o;
}
const scr = (x, y, z) => { const q = 1 - z / P; return [(x - cx * z / P) / q, (y - cy * z / P) / q, q]; };
// a point on (or `lift` above) the road, in the world
function on(x, row, lift = 0) { const c = at(row); return [x, c.y - lift * Math.sin(c.th), c.z + lift * Math.cos(c.th)]; }

// ------------------------------------------------------------------ the world's drawing programs
const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform vec4 uF;                              // width, height, centre x, centre y
uniform vec4 uA;                              // anchor y, anchor z, S1, L
uniform vec4 uB;                              // th, k, perspective, camera row
uniform float uT;
vec4 proj(vec3 w){ float q = 1.0 - w.z / uB.z; vec2 p = w.xy - uF.zw * (w.z / uB.z); return vec4(p.x / uF.x * 2.0 - q, q - p.y / uF.y * 2.0, 0.0, q); }
vec3 place(float x, float row, float lift){
  float s = row - uB.w, sn = sin(uB.x), cs = cos(uB.x), y, z, a;
  if (s >= uA.z) { a = uB.x; y = uA.x + s * cs; z = uA.y + s * sn; }
  else { float y1 = uA.x + uA.z * cs, z1 = uA.y + uA.z * sn, d = min(uA.z - s, uA.w); a = uB.x - uB.y * d;
    y = y1 - (sn - sin(a)) / uB.y; z = z1 - (cos(a) - cs) / uB.y; float r = uA.z - s - d; y -= r * cos(a); z -= r * sin(a); }
  return vec3(x, y - lift * sin(a), z + lift * cos(a));
}
`;
const FR = `#version 300 es
precision highp float; precision highp int;
`;
function prog(vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, HEAD + vs], [gl.FRAGMENT_SHADER, FR + fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error('shader', gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error('link', gl.getProgramInfoLog(p));
  const u = new Map();
  return { p, u: (n) => { if (!u.has(n)) u.set(n, gl.getUniformLocation(p, n)); return u.get(n); } };
}
const NS = SECTIONS.length;
const road = prog(`
uniform vec3 uR; uniform float uHalf, uMid; out vec2 vP;      // uR: top row, bottom row, steps
void main(){ int i = gl_VertexID; float v = float(i / 2) / uR.z, side = float(i % 2) * 2.0 - 1.0; float row = mix(uR.x, uR.y, v);
  vP = vec2(side * uHalf, row); gl_Position = proj(place(uMid + side * uHalf, row, 0.0)); }`, `
in vec2 vP; out vec4 oC; uniform float uTilt, uHalf, uCam, uH; uniform float uRow[${NS}]; uniform vec3 uCol[${NS}]; uniform vec3 uEdge[${NS}]; uniform vec3 uBg;
float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  float ay = fwidth(vP.y) + 0.001, ax = fwidth(vP.x) + 0.001, ln = 0.0; vec3 c = uCol[0], e = uEdge[0];
  for (int i = 1; i < ${NS}; i++) { float k = smoothstep(-ay, ay, vP.y - uRow[i]); c = mix(c, uCol[i], k); e = mix(e, uEdge[i], k);
    if (length(uCol[i] - uCol[i - 1]) > 0.01) ln = max(ln, 1.0 - smoothstep(0.6, 0.6 + 1.5 * ay, abs(vP.y - uRow[i]))); }
  float back = clamp((uCam - vP.y) / (2.3 * uH), 0.0, 1.0);
  c *= mix(1.1, 0.6, smoothstep(0.0, 1.0, back));
  c += c * 0.16 * (1.0 - smoothstep(0.0, 1.0, abs(vP.x) / uHalf)) * (1.0 - back);
  vec2 g = mod(vP + 33.0, 66.0) - 33.0; float dd = length(g / vec2(ax, ay)) * 1.0; float r = 1.5 / max(ax, 0.2);
  float dots = (1.0 - smoothstep(r - 0.6, r + 0.6, length(g) / max(max(ax, ay) , 0.2))) * (1.0 - smoothstep(0.25, 0.85, back));
  c = mix(c, vec3(1.0), dots * 0.17);
  c = mix(c, vec3(1.0), ln * 0.55);
  float ed = 1.0 - smoothstep(1.2, 1.2 + 1.6 * ax, uHalf - abs(vP.x));
  c = mix(c, e, ed * 0.9);
  c += (rnd(gl_FragCoord.xy) - 0.5) / 128.0;
  oC = vec4(mix(uBg, c, uTilt), 1.0);
}`);
const dots = prog(`
uniform vec4 uG; uniform float uHalf, uMid, uDpr; uniform float uTop; out float vA;       // columns, spacing, rows
void main(){ int n = int(uG.x); float i = float(gl_VertexID % n) - floor(uG.x * 0.5), j = float(gl_VertexID / n);
  float x = i * uG.y, row = uTop + j * uG.y; vec3 w = place(uMid + x, row, -14.0); gl_Position = proj(w);
  float q = gl_Position.w; gl_PointSize = clamp(3.4 * uDpr / max(q, 0.05), 1.0, 9.0);
  float off = abs(x) - uHalf; vA = off < 6.0 ? 0.0 : (1.0 - smoothstep(500.0, 3400.0, off)) * 0.5 * uT; if (q < 0.05) vA = 0.0; }`, `
uniform vec3 uDot; in float vA; out vec4 oC; void main(){ float d = length(gl_PointCoord - 0.5); float a = vA * (1.0 - smoothstep(0.3, 0.5, d)); oC = vec4(uDot * a, a); }`);
const quad = prog(`
layout(location=0) in vec3 aP; layout(location=1) in vec4 aC; layout(location=2) in vec4 aU; out vec4 vC, vU;
void main(){ vC = aC; vU = aU; gl_Position = proj(aP); }`, `
in vec4 vC, vU; out vec4 oC;                       // vU: position from the middle, half size (z < 0: plain)
void main(){ float a = vC.a;
  if (vU.z < -1.5) { float r = length(vU.xy), f = fwidth(r); a *= vU.z < -2.5 ? pow(max(0.0, 1.0 - r), 1.6) : 1.0 - smoothstep(1.0 - 1.5 * f, 1.0, r); }
  else if (vU.z > 0.0) { vec2 d = abs(vU.xy) - (vU.zw - 46.0); float s = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); a *= 1.0 - smoothstep(-34.0, 46.0, s); }
  oC = vec4(vC.rgb * a, a); }`);
const line = prog(`
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in float aW; layout(location=3) in vec4 aC; out vec4 vC; out vec2 vD;
void main(){ vec4 a = proj(aA), b = proj(aB); vec2 hf = uF.xy * 0.5, sa = a.xy / a.w * hf, sb = b.xy / b.w * hf; vec2 d = sb - sa; float l = length(d); d = l > 1e-4 ? d / l : vec2(1.0, 0.0);
  float e = float(gl_VertexID / 2), side = float(gl_VertexID % 2) * 2.0 - 1.0; vec4 p = e < 0.5 ? a : b;
  float w = aW < 0.0 ? -aW / p.w : aW; float r = w * 0.5 + 0.9; vec2 n = vec2(-d.y, d.x);
  p.xy += (n * side * r + d * (e * 2.0 - 1.0) * 0.35) / hf * p.w; vC = aC; vD = vec2(side * r, w * 0.5); gl_Position = p; }`, `
in vec4 vC; in vec2 vD; out vec4 oC; void main(){ float a = vC.a * (1.0 - smoothstep(vD.y - 0.5, vD.y + 0.7, abs(vD.x))); oC = vec4(vC.rgb * a, a); }`);
const word = prog(`
uniform vec3 uO; uniform vec4 uS; uniform float uLift, uN, uBase; out vec2 vT; out float vI;      // uS: width, height, cos, sin
void main(){ vec2 c = vec2(float(gl_VertexID % 2), float(gl_VertexID / 2)); vI = uN > 1.0 ? float(gl_InstanceID) / (uN - 1.0) : 0.0;
  float u = c.x * uS.x, v = c.y * uS.y, w = uBase + uLift * vI; vT = c;
  gl_Position = proj(vec3(uO.x + u, uO.y + v * uS.z - w * uS.w, uO.z + v * uS.w + w * uS.z)); }`, `
in vec2 vT; in float vI; out vec4 oC; uniform sampler2D uX; uniform float uAlpha, uShade; uniform vec3 uTint, uFace;
void main(){
  if (uShade > 0.5) { float s = textureLod(uX, vT, 5.0).r * 0.6 + textureLod(uX, vT, 6.0).r * 0.4; float a = s * 0.55 * uAlpha; oC = vec4(0.0, 0.0, 0.0, a); return; }
  float a = texture(uX, vT).r, f = fwidth(a) * 0.7 + 0.02; float m = smoothstep(0.5 - f, 0.5 + f, a);
  vec2 px = 5.0 / vec2(textureSize(uX, 0)); float gx = textureLod(uX, vT + vec2(px.x, 0.0), 2.5).r - textureLod(uX, vT - vec2(px.x, 0.0), 2.5).r, gy = textureLod(uX, vT + vec2(0.0, px.y), 2.5).r - textureLod(uX, vT - vec2(0.0, px.y), 2.5).r;
  vec2 n = vec2(-gx, -gy); float l = length(n); n = l > 0.02 ? n / l : vec2(0.0);
  float li = 0.5 + 0.5 * dot(n, normalize(vec2(-0.55, 0.85)));
  vec3 side = mix(uTint * 0.55, mix(vec3(0.80, 0.83, 0.88), uFace * 0.85, step(uFace.r + uFace.g + uFace.b, 2.99)), li * 0.85) * mix(0.55, 0.98, vI);
  vec3 c = vI > 0.985 ? uFace : side; m *= uAlpha; oC = vec4(c * m, m); }`);

// buffers: free quads and lines, filled afresh for each frame
const QN = 11, LN = 11, Qmax = 1800, Lmax = 16000;
const qd = new Float32Array(Qmax * 6 * QN), ld = new Float32Array(Lmax * LN); let qn = 0, ln = 0;
const qb = gl.createBuffer(), lb = gl.createBuffer(), qv = gl.createVertexArray(), lv = gl.createVertexArray(), nv = gl.createVertexArray();
gl.bindVertexArray(qv); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, qd.byteLength, gl.DYNAMIC_DRAW);
for (const [i, n, at] of [[0, 3, 0], [1, 4, 3], [2, 4, 7]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, QN * 4, at * 4); }
gl.bindVertexArray(lv); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferData(gl.ARRAY_BUFFER, ld.byteLength, gl.DYNAMIC_DRAW);
for (const [i, n, at] of [[0, 3, 0], [1, 3, 3], [2, 1, 6], [3, 4, 7]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, LN * 4, at * 4); gl.vertexAttribDivisor(i, 1); }
gl.bindVertexArray(null);
const near = () => P * 0.93;
function seg(a, b, w, r, g, bl, al) {
  if (ln >= Lmax || al < 0.004 || a[2] > near() || b[2] > near()) return;
  const k = ln++ * LN; ld[k] = a[0]; ld[k + 1] = a[1]; ld[k + 2] = a[2]; ld[k + 3] = b[0]; ld[k + 4] = b[1]; ld[k + 5] = b[2]; ld[k + 6] = w; ld[k + 7] = r; ld[k + 8] = g; ld[k + 9] = bl; ld[k + 10] = al;
}
function vert(p, c, u) { const k = qn++ * QN; qd[k] = p[0]; qd[k + 1] = p[1]; qd[k + 2] = p[2]; qd[k + 3] = c[0]; qd[k + 4] = c[1]; qd[k + 5] = c[2]; qd[k + 6] = c[3]; qd[k + 7] = u[0]; qd[k + 8] = u[1]; qd[k + 9] = u[2]; qd[k + 10] = u[3]; }
const PLAIN = [0, 0, -1, -1];
function face(a, b, c, d, ca, cb, ua = PLAIN, ub = PLAIN, uc = PLAIN, ud = PLAIN) {  // a b = one edge (colour ca), d c = the other (cb)
  if (qn + 6 > Qmax * 6 || Math.max(a[2], b[2], c[2], d[2]) > near()) return;
  vert(a, ca, ua); vert(b, ca, ub); vert(c, cb, uc); vert(a, ca, ua); vert(c, cb, uc); vert(d, cb, ud);
}
function disc(x, row, r, c, al, soft = false, lift = 3) {
  const k = soft ? -3 : -2, col = [c[0], c[1], c[2], al];
  face(on(x - r, row - r, lift), on(x + r, row - r, lift), on(x + r, row + r, lift), on(x - r, row + r, lift), col, col, [-1, -1, k, 0], [1, -1, k, 0], [1, 1, k, 0], [-1, 1, k, 0]);
}
function flushQuads() { if (!qn) return; gl.useProgram(quad.p); common(quad); gl.bindVertexArray(qv); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, qd, 0, qn * QN); gl.drawArrays(gl.TRIANGLES, 0, qn); qn = 0; }
function flushLines() { if (!ln) return; gl.useProgram(line.p); common(line); gl.bindVertexArray(lv); gl.bindBuffer(gl.ARRAY_BUFFER, lb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ld, 0, ln * LN); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, ln); ln = 0; }
function common(g) {
  gl.uniform4f(g.u('uF'), W, H, cx, cy); gl.uniform4f(g.u('uA'), C.ya, C.za, S1, L); gl.uniform4f(g.u('uB'), C.th, C.k, P, C.cam); gl.uniform1f(g.u('uT'), C.t);
}

// ------------------------------------------------------------------ kolams: the logo beside ANITA, and kolams drawn on the ground beside the road
// They are the logo's own files (../logo/kolam-*-dark.svg): one line, Q curves, and the dots. (The logo beside ANITA's big word is off: Dee wants the logo in the menu, 2 Dec.)
const LOGO = { 1: 'diamond', 4: 'lthick', 8: 'yantra' }[ask.get('logo')] || 'lthick';
// each part has its own kolam beside it (Dee, 2 Dec): made by tools/side-kolams.mjs into options/kolams/; the six things get the logo's diamond
const SIDE = { '#what': '../logo/kolam-diamond-dark', '#curl': 'kolams/curl', '#nenai': 'kolams/nenai', '#agents': 'kolams/agents', '#engineering': 'kolams/engineering', '#physical-ai': 'kolams/physical-ai', '#research': 'kolams/research', '#about': 'kolams/research' };
const kolam = {};
async function loadKolam(n) {
  try {
    const t = await (await fetch(`${n}.svg`)).text(), vb = t.match(/viewBox="([^"]+)"/)[1].trim().split(/\s+/).map(Number), S = Math.max(vb[2], vb[3]);
    const X = (x) => (x - vb[0] - vb[2] / 2) / S, Y = (y) => (y - vb[1] - vb[3] / 2) / S, tok = t.match(/ d="([^"]+)"/)[1].match(/[A-Za-z]|-?[\d.]+/g), pts = []; let i = 0, c = 'M', cur = [0, 0];
    while (i < tok.length) {
      if (/[A-Za-z]/.test(tok[i])) { c = tok[i++]; if (c === 'Z' || c === 'z') { if (pts.length) pts.push(pts[0]); } continue; }
      if (c === 'M' || c === 'L') { cur = [+tok[i], +tok[i + 1]]; i += 2; pts.push([X(cur[0]), Y(cur[1])]); }
      else if (c === 'Q') { const a = [+tok[i], +tok[i + 1]], e = [+tok[i + 2], +tok[i + 3]]; i += 4; for (let k = 1; k <= 3; k++) { const u = k / 3, v = 1 - u; pts.push([X(v * v * cur[0] + 2 * v * u * a[0] + u * u * e[0]), Y(v * v * cur[1] + 2 * v * u * a[1] + u * u * e[1])]); } cur = e; }
      else i++;
    }
    const dots = [...t.matchAll(/<circle cx="([-\d.]+)" cy="([-\d.]+)"/g)].map((m) => [X(+m[1]), Y(+m[2])]);
    kolam[n] = { pts, dots };
  } catch (e) { console.error('kolam ' + n + ' did not load', e); }
}
let sides = [];
// the kolam border (Dee, 2 Dec: the side kolams "don't look nice", try a border): along both edges of the road, like a sari's
// woven edge: a row of dots, two lines weaving round them, and a small loop out to the side at every fourth dot. Drawn as far
// as you have come, like the white line.
function drawBorder(top, bot, t, tip) {
  const s = 62, A = 21, start = SECTIONS[1].row, end = talk.row, al = smooth(0.3, 0.8, t);
  if (al < .01 || window.__wide) return;   // phones: no border, the road alone (Dee, 4 Dec)
  for (const side of [-1, 1]) {
    const ex = mid + side * (half + 40);
    const r0 = Math.max(start, Math.floor((top - start) / s) * s + start), r1 = Math.min(end, bot, tip);
    for (const w of [1, -1]) { let a = null; for (let r = r0; r <= r1; r += s / 8) { const b = on(ex + w * A * Math.sin(Math.PI * (r - start) / s), r, 2); if (a) seg(a, b, -2.8, ...INK, .8 * al); a = b; } }
    for (let r = r0 + s / 2 - ((r0 - start) % s); r <= r1; r += s) {
      const k = Math.round((r - start - s / 2) / s), sec = SECTIONS.findLast((q) => q.row <= r) || SECTIONS[1], dot = sec.rgb.map((v) => mix(v, LIGHT ? 0 : 1, LIGHT ? .1 : .5));
      disc(ex, r, 4.4, dot, al, false, 2);
      if (k % 4 === 0) { const cx = ex + side * (A + 18); let a = null; for (let i = 0; i <= 24; i++) { const u = i / 24 * 2 * Math.PI, b = on(cx + side * 13 * Math.cos(u) - side * 13, r + 15 * Math.sin(u), 2); if (a) seg(a, b, -2.6, ...INK, .7 * al); a = b; } disc(cx, r, 3.6, dot, al, false, 2); }
    }
  }
}
function drawKolams(top, bot, now, t) {
  for (const q of sides) {
    const k = kolam[q.n]; if (!k || q.row + q.size < top || q.row - q.size > bot) continue;
    if (!q.at && q.row > top + H * 0.6 && q.row < bot - H * 0.2) q.at = now;
    const f = q.at ? clamp((now - q.at) / 3200, 0, 1) : 0, e = 1 - (1 - f) * (1 - f) * (1 - f), n = Math.floor(e * (k.pts.length - 1)), al = smooth(0.3, 0.8, t);
    for (const d of k.dots) disc(q.x + d[0] * q.size, q.row + d[1] * q.size, q.size * .012, q.dot, al * .95, false, 1);
    let a = null;
    for (let i = 0; i <= n; i++) { const b = on(q.x + k.pts[i][0] * q.size, q.row + k.pts[i][1] * q.size, 2); if (a) { seg(a, b, -9, ...INK, (LIGHT ? .05 : .07) * al); seg(a, b, -2.4, ...(LIGHT ? INK : [.95, .94, .92]), .85 * al); } a = b; }
    if (f > 0 && f < 1 && a) disc(q.x + k.pts[n][0] * q.size, q.row + k.pts[n][1] * q.size, q.size * .03, INK, al, true, 2);
  }
}

// ------------------------------------------------------------------ the big words
const words = [];
const ready = (im) => im.decode ? im.decode().catch(() => {}) : new Promise((r) => { im.onload = im.onerror = r; });
async function makeWords() {
  const mark = new Image(); mark.src = $('.side .mark img.wm').src; await ready(mark);
  const font = getComputedStyle(document.body).getPropertyValue('--serif') || 'Georgia, serif';
  for (const s of SECTIONS) if (s.word) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), px = 220, pad = 40; x.font = `700 ${px}px ${font}`;
    const w = Math.ceil(x.measureText(s.word).width); c.width = w + pad * 2; c.height = Math.ceil(px * 1.1) + pad * 2;
    const own = s.word === 'ANITA' && mark.naturalWidth > 0, lg = own && kolam[LOGO], L = c.height - pad * 2, gap = lg ? Math.round(L * .22) : 0, lw = lg ? L + gap : 0; if (own) c.width = Math.round(L * .7 * mark.naturalWidth / mark.naturalHeight) + pad * 2 + lw;
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.font = `700 ${px}px ${font}`; x.textBaseline = 'alphabetic';
    if (lg) { const k = kolam[LOGO], P = (q) => [pad + L / 2 + q[0] * L * 1.04, pad + L / 2 + q[1] * L * 1.04]; x.strokeStyle = '#fff'; x.lineWidth = L * .026; x.lineJoin = x.lineCap = 'round'; x.beginPath(); k.pts.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(q))); x.stroke(); for (const d of k.dots) { x.beginPath(); x.arc(...P(d), L * .011, 0, 2 * Math.PI); x.fill(); } }
    if (own) x.drawImage(mark, pad + lw, pad + (L - L * .7) / 2, c.width - pad * 2 - lw, (c.width - pad * 2 - lw) * mark.naturalHeight / mark.naturalWidth); else x.fillText(s.word, pad, pad + px * 0.82);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    words.push({ s, tex, k: 1 / px, w: c.width, h: c.height, pad, x: 0, row: 0, size: 150 });
  }
}

// ------------------------------------------------------------------ measuring the page as it is laid out, flat
let loops = [], path = [], lineX = 0;
const D = 190, B = 92, N = 40, loopAt = (row, u) => [lineX - N * (1 + Math.cos(u)), row + D * u / (2 * Math.PI) - B * Math.sin(u)];
function measure() {
  html.classList.remove('fly', 'tilted'); document.body.style.minHeight = '';
  for (const p of plates) { p.el.style.transform = ''; p.el.style.visibility = ''; p.see = undefined; }
  cv.style.display = on3d ? '' : 'none';
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); if (window.__wide) dpr = Math.min(dpr, Math.max(1, screen.width * (devicePixelRatio || 1) / innerWidth));   // a shrunk page on a phone: no bigger picture than the screen shows
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const sy = scrollY; docH = html.scrollHeight;
  for (const p of plates) {
    const r = p.el.getBoundingClientRect(); Object.assign(p, { x: r.left, row: r.top + sy, w: r.width, h: r.height });
    const u = (p.up || (p.whole ? p.el : null)); if (u) { const b = u.getBoundingClientRect(); p.box = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height }; } else p.box = null;
  }
  for (const s of SECTIONS) { const r = s.node.getBoundingClientRect(); s.row = r.top + sy; s.end = r.bottom + sy; const h = $('h1, h2', s.node).getBoundingClientRect(); s.head = h.top + sy; s.headH = h.height; }
  SECTIONS[0].row = -1e6;
  const col = $('.top h1').parentElement.getBoundingClientRect(), colL = col.left; colR = Math.min(col.right, W - 24);
  mid = (colL + colR) / 2; half = (colR - colL) / 2 + Math.min(110, Math.max(64, W * 0.05));
  P = H * 1.3; cx = mix(mid, W / 2, 0.35); cy = H * 0.36; A0 = H * 0.66; A1 = H * 0.79; ZA = -P * 0.36; S1 = -H * 0.10; L = H * 1.75;
  for (const w of words) {
    const s = w.s, top = s.el === '.top', own = [...s.node.querySelectorAll(top ? 'h1, .say' : 'h2.s, .lead')].slice(0, 2).map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; });
    const room = colR - 78 - (Math.max(...own) + 44), wide = (w.w - 2 * w.pad) * w.k; w.size = clamp(room / wide, 40, Math.min(top ? 240 : 190, half * (top ? .34 : .27)));
    const k = w.size * w.k; w.pw = w.w * k; w.ph = w.h * k; w.x = colR - 78 - (w.w - w.pad) * k; w.row = top ? $('.top .say').getBoundingClientRect().bottom + sy + 4 - w.size * .34 : s.head + Math.max(58, w.size * .40);
  }
  // the one white line: down the right edge of the road, with a kolam's loop round each product's dot
  loops = SECTIONS.filter((s) => s.tag).map((s) => ({ s, row: s.row + 6 })); path = [];
  const lx = mid + half - Math.min(54, (half - (colR - mid)) * 0.5); let r = -H * 0.4;
  const st = $('.top .stage').getBoundingClientRect(); r = st.bottom + sy + (solids ? 72 : 10);
  lineX = lx;
  for (const q of loops) { while (r < q.row - D / 2 - 6) { path.push([lx, r, r]); r += 22; } for (let i = 0; i <= 64; i++) { const u = (i / 64 * 2 - 1) * Math.PI; path.push([...loopAt(q.row, u), q.row + D * u / (2 * Math.PI)]); } r = q.row + D / 2 + 22; q.x = lx - N; }
  for (; r < SECTIONS[NS - 1].row; r += 22) path.push([lx, r, r]);
  // kolams on the ground beside each part, its own design, left and right in turn; a tall part gets one on each side
  { const size = clamp(W * 0.15, 200, 330), X = (left) => left ? mid - half - 70 - size / 2 : mid + half + 340 + size / 2; sides = []; let left = true;
    for (const s of (window.__wide ? [] : SECTIONS)) { const n = SIDE[s.el]; if (!n) continue; const tall = s.end - s.row > H * 1.6, dot = s.rgb.map((v) => mix(v, 1, .55));
      sides.push({ n, size, dot, row: s.row + Math.min(H * 0.5, (s.end - s.row) * 0.35), x: X(left) });
      if (tall) sides.push({ n, size, dot, row: s.row + (s.end - s.row) * 0.78, x: X(!left) });
      left = !left; } }
  measureSolids(sy);
  if (on3d) { document.body.style.minHeight = docH + 'px'; html.classList.add('fly'); }
}

// the flat drawings that give way to solid things, and where those stand on their blocks
const flats = [], D3 = { tiles: [], beam: null, parts: [], cubes: [] }, STAND = 54 * Math.PI / 180, STEPS = [44, 33, 22, 11];
const FOOT = [.71, .66, .66, .66, .66, .64], SIZE = [.8, 1, 1, .72, 1, 1];    // the six tiles: where each card's foot stands, and its size standing
function measureSolids(sy) {
  if (!solids) return;
  solids.size(W, H, dpr); solids.cv.style.display = on3d ? '' : 'none'; flats.length = 0;
  const plateOf = (el) => plates.find((p) => p.el.contains(el)), rect = (el, p) => { const r = el.getBoundingClientRect(), b = p.el.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };
  const hero = $('.top > .stage'), nen = $('#nenai > .stage'); D3.hero = plates.find((p) => p.el === hero); D3.nenai = plates.find((p) => p.el === nen); D3.parts = ['agents', 'engineering'].map((id) => { const el = $('#' + id + ' > .stage'); if (el) flats.push($('img', el)); return { id, p: plates.find((q) => q.el === el) }; });
  if (D3.hero) { flats.push($('img', hero)); const k = D3.hero.w / 1303; solids.line((lineX - D3.hero.x) / k, (D3.hero.h + 62) / k, (D3.hero.h + 150) / k, (mid - half - D3.hero.x) / k); }
  if (D3.nenai) flats.push($('img', nen));
  D3.tiles = $$('.six > div', main).map((el, i) => { const p = plateOf(el), tile = $('.tile', el), card = $('.card', tile), b = rect(tile, p), c = rect(card, p), dy = b.y + b.h * FOOT[i] - (c.y + c.h), sc = Math.min(SIZE[i], b.h * FOOT[i] * .74 / c.h); card.style.setProperty('--dy', dy.toFixed(1) + 'px'); card.style.setProperty('--sc', sc.toFixed(3)); return { p, i, b, c, dy, sc, since: 0 }; });
  const spec = $('.box .spec svg', main); D3.beam = null; if (spec) { const p = plateOf(spec); flats.push(spec); D3.beam = { p, r: rect(spec, p) }; }
  const rows = $$('.box.big .list > div', main); D3.steps = null; if (rows.length === 4) { const p = plateOf(rows[0]); D3.steps = { p, rows: rows.map((e) => { const r = rect(e, p), a = rect(e.firstElementChild, p), z = rect(e.lastElementChild, p); return { ...r, from: a.x + a.w, to: z.x }; }) }; }
  const bc = $('.bc-pics'); D3.cell = null; if (bc) { const p = plateOf(bc); flats.push(...$$('.bc-design, .bc-sim', bc)); D3.cell = { p, r: rect(bc, p), el: bc }; }
  const left = $('.split .left'); D3.curl = null; if (left) { const p = plateOf(left); D3.curl = { p, r: rect(left, p), pic: $('img', left), since: 0 }; }
  D3.cubes = $$('.board > ul', main).map((el) => { const p = plateOf(el); return { p, marks: $$('.st', el).map((q) => { const i = $('i', q), r = rect(i, p); flats.push(i); return { x: r.x + r.w / 2, y: r.y + r.h / 2, s: r.w / 9, kind: ['works', 'part', 'making', 'plan'].find((k) => q.classList.contains(k)) }; }) }; });
}
const rgbAt = (row) => (SECTIONS.findLast((q) => q.row <= row + 1) || SECTIONS[0]).rgb;
const rise = (row, a = .34, b = .14) => clamp((C.cam + H * a - row) / (H * (a + b)));   // 0 while it is at the window's foot, 1 once it has come up
let flatOp = -1, frontOp = -1;
function drawSolids(t, now) {
  if (!solids) return; const op = 1 - smooth(0.015, 0.08, t), fr = smooth(0.075, 0.17, t), show = smooth(0.12, 0.5, t);   // the flat drawings go first, then the solid ones come up
  if (op !== flatOp) { flatOp = op; for (const el of flats) el.style.opacity = op >= 1 ? '' : op.toFixed(3); }
  if (D3.curl) { const q = solids.curl.ready ? op : 1; if (q !== D3.curl.op) { D3.curl.op = q; D3.curl.pic.style.opacity = q >= 1 ? '' : q.toFixed(3); } }
  if (fr !== frontOp) { frontOp = fr; solids.cv.style.opacity = fr >= 1 ? '' : fr.toFixed(3); }
  if (t < 0.03) { if (D3.drawn) { solids.draw({ W, H, cx, cy, P, now }); D3.drawn = false; } for (const q of D3.tiles) q.since = 0; if (D3.curl) D3.curl.since = 0; return; }
  D3.drawn = true; const vis = (p) => p && p.see, g = (p) => rgbAt(p.row), pop = solids.pop, from = (q, up) => { if (up < .25) q.since = 0; else if (!q.since) q.since = now; return q.since || now; };
  if (vis(D3.hero)) { const p = D3.hero, w = on(0, p.row + p.h + 110), s = p.h / 2 + 110, up = (w[2] - p.z0) * p.cs - (w[1] - p.y0) * p.sn; solids.hero(p, t, now, g(p), [Math.max(0, 2 * up / s / s), p.h / 2]); }   // the line's end lies on the road, however it bends
  for (const q of D3.tiles) if (vis(q.p)) {
    const up = rise(q.p.row + q.b.h * .5) * show, base = q.p.lift * t + 1, clip = [q.b.x, q.b.y, q.b.x + q.b.w, q.b.y + q.b.h], k = mix(1, q.sc, t);
    solids.card(q.p, q.c.x + q.c.w / 2, q.c.y + q.c.h + q.dy * t, q.c.w * k, q.c.h * k, STAND * t, base, clip, [.1, .12, .2]);
    solids.tile(q.i, q.p, q.b, base, pop(up * 1.15), from(q, up), now, g(q.p));
  } else q.since = 0;
  if (D3.curl) { if (solids.curl.ready && vis(D3.curl.p)) { const up = rise(D3.curl.p.row + D3.curl.r.h * .6) * show; solids.curlAt(D3.curl.p, D3.curl.r, 1, pop(up * 1.2), from(D3.curl, up), now, [.02, .10, .12]); } else D3.curl.since = 0; }
  if (vis(D3.nenai)) solids.nenai(D3.nenai, t, rise(D3.nenai.row, .30, .24) * show, now, g(D3.nenai));
  for (const q of D3.parts) if (vis(q.p)) solids[q.id](q.p, t, rise(q.p.row, .30, .24) * show, now, g(q.p));
  if (D3.steps && vis(D3.steps.p)) solids.steps(D3.steps.p, D3.steps.rows, STEPS, t, rise(D3.steps.p.row + D3.steps.rows[0].y) * show, now, [.05, .05, .08]);
  if (D3.beam && vis(D3.beam.p)) solids.beam(D3.beam.p, D3.beam.r, 1, pop(rise(D3.beam.p.row + D3.beam.r.y) * show * 1.15), now, [.05, .05, .08], [0, 0, D3.beam.p.w, D3.beam.p.h]);
  if (D3.cell && vis(D3.cell.p)) solids.cell(D3.cell.p, D3.cell.r, D3.cell.p.lift * t + 1, (parseFloat(D3.cell.el.style.getPropertyValue('--split')) || 50) / 100, pop(rise(D3.cell.p.row + D3.cell.r.h * .35) * show * 1.15), now);
  for (const q of D3.cubes) if (vis(q.p)) solids.cubes(q.p, q.marks, t, pop(rise(q.p.row + 60) * show * 1.2), g(q.p));
  solids.draw({ W, H, cx, cy, P, now });
}

// ------------------------------------------------------------------ labels, the switch
const tags = SECTIONS.filter((s) => s.tag).map((s) => { const el = document.createElement('div'); el.className = 'fly-tag'; el.setAttribute('aria-hidden', 'true'); const b = document.createElement('b'), i = document.createElement('span'); b.textContent = s.tag[0]; i.textContent = s.tag[1]; el.append(b, i); document.body.append(el); return { s, el, vis: false }; });
const sw = document.createElement('button'); sw.type = 'button'; sw.className = 'fly-sw';
sw.innerHTML = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.5 15.5 5v8L9 16.5 2.5 13V5zM2.5 5 9 8.6 15.5 5M9 8.6v7.9" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg><span></span>';
document.body.append(sw);
let on3d = true, pow = 1;                                                  // pow eases to 0 for the flat page
const say = () => { sw.lastChild.textContent = on3d ? 'Read it flat' : 'See it in 3D'; sw.setAttribute('aria-pressed', String(on3d)); };
sw.addEventListener('click', () => { on3d = !on3d; say(); if (on3d) { measure(); } wake(); });
const nav = $$('.side nav a[href^="#"]').map((a) => ({ a, s: a.getAttribute('href') === '#top' ? SECTIONS[0] : SECTIONS.find((q) => q.el === a.getAttribute('href')) }));

// ------------------------------------------------------------------ the flight
let cur = 0, last = 0, awake = false, fly = null, stat = { n: 0, ms: 0, max: 0, gap: 0, worst: 0, lastAt: 0 };
const talk = SECTIONS[NS - 1];
function tilt(y) {
  const up = smooth(0, H * 0.48, y), down = 1 - smooth(talk.row - H * 1.02, talk.row - H * 0.3, y);
  return up * down * pow;
}
function wake() { if (!awake) { awake = true; last = 0; requestAnimationFrame(frame); } }
function frame(now) {
  const t0 = performance.now(), dt = last ? Math.min(60, now - last) : 16; if (last) { stat.gap += now - last; stat.worst = Math.max(stat.worst, now - last); } last = now;
  if (fly) { const k = clamp((now - fly.at) / fly.ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; scrollTo(0, mix(fly.from, fly.to, e)); cur = mix(fly.from, fly.to, e); if (k >= 1) fly = null; }
  const want = clamp(scrollY, 0, Math.max(0, docH - H)), d = want - cur;
  cur = Math.abs(d) < 0.2 ? want : cur + d * (1 - Math.exp(-dt / 80));
  const goal = on3d ? 1 : 0; pow = Math.abs(goal - pow) < 0.004 ? goal : pow + (goal - pow) * (1 - Math.exp(-dt / 190));
  if (!on3d && pow === 0) { flat(); return; }
  const t = tilt(cur); bend(t, cur); lay(t); draw(t, now); drawSolids(t, now);
  stat.n++; const ms = performance.now() - t0; stat.ms += ms; stat.max = Math.max(stat.max, ms);
  if (!document.hidden) requestAnimationFrame(frame); else awake = false;
}
function flat() { awake = false; html.classList.remove('fly', 'tilted'); document.body.style.minHeight = ''; cv.style.display = 'none'; if (solids) { solids.cv.style.display = 'none'; for (const el of flats) el.style.opacity = ''; if (D3.curl) { D3.curl.pic.style.opacity = ''; D3.curl.op = 1; } flatOp = frontOp = -1; } for (const p of plates) { p.el.style.transform = ''; p.el.style.visibility = ''; p.see = undefined; } for (const g of tags) { g.vis = false; g.el.style.opacity = 0; } }

function lay(t) {
  html.classList.toggle('tilted', t > 0.45);
  const q = 1 / P;
  for (const p of plates) {
    const c = at(p.row + p.h / 2), cs = Math.cos(c.th), sn = Math.sin(c.th); let z0 = c.z - p.h / 2 * sn, y0 = c.y - p.h / 2 * cs;
    if (p.whole) { y0 -= p.lift * t * sn; z0 += p.lift * t * cs; }
    p.y0 = y0; p.z0 = z0; p.cs = cs; p.sn = sn;
    const yt = scr(0, y0, z0), zb = z0 + p.h * sn, yb = scr(0, y0 + p.h * cs, zb), see = yt[2] > 0.05 && yt[1] < H + 60 && (yb[2] < 0.05 || yb[1] > -60);
    if (see !== p.see) { p.see = see; p.el.style.visibility = see ? '' : 'hidden'; }
    if (!see) continue;
    const ax = p.x - cx, ay = p.row - cy;
    p.el.style.transform = `matrix3d(1,0,0,0,${ax * q * sn},${cs + ay * q * sn},${sn},${-q * sn},${ax * q * cs},${-sn + ay * q * cs},${cs},${-q * cs},${ax * q * z0},${y0 - cy * q * z0 - p.row * (1 - q * z0)},${z0},${1 - q * z0})`;
    if (p.lift && p.setT !== t) { p.setT = t; p.el.style.setProperty('--lift', (p.lift * t).toFixed(2) + 'px'); p.el.style.setProperty('--k', t.toFixed(4)); }
  }
  const mark = C.cam + H * 0.04; let here = nav[0]; for (const n of nav) n.r = undefined; nav[0].r = -Infinity;
  for (const n of nav) { if (!n.s && n.p === undefined) { const t = $(n.a.getAttribute('href')); n.p = (t && plates.find((q) => t.contains(q.el))) || null; }
    const row = n.s ? n.s.row : n.p ? n.p.row - H * 0.3 : Infinity; if (row <= mark && row >= (here.r ?? -Infinity)) { here = n; n.r = row; } }
  if (here !== lay.here) { lay.here = here; for (const n of nav) n.a.classList.toggle('here', n === here); }
}

const vec = (p, u, v, w) => [p.x + u, p.y0 + v * p.cs - w * p.sn, p.z0 + v * p.sn + w * p.cs];
function draw(t, now) {
  gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
  const bg = LIGHT ? PAPER.map((v) => v / 255) : [mix(10, 5, t) / 255, mix(10, 5, t) / 255, mix(12, 8, t) / 255]; gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
  if (t < 0.002) { for (const g of tags) if (g.vis) { g.vis = false; g.el.style.opacity = 0; } return; }
  const top = C.cam - H * 3.1, bot = C.cam + H * 0.95;
  // the road
  gl.bindVertexArray(nv); gl.useProgram(road.p); common(road); gl.uniform3f(road.u('uR'), top, bot, 240); gl.uniform1f(road.u('uHalf'), half); gl.uniform1f(road.u('uMid'), mid); gl.uniform1f(road.u('uTilt'), smooth(0.0, 0.55, t)); gl.uniform1f(road.u('uCam'), C.cam); gl.uniform1f(road.u('uH'), H); gl.uniform3f(road.u('uBg'), ...bg);
  gl.uniform1fv(road.u('uRow'), SECTIONS.map((s) => s.row)); gl.uniform3fv(road.u('uCol'), SECTIONS.flatMap((s) => s.rgb)); gl.uniform3fv(road.u('uEdge'), SECTIONS.flatMap((s) => s.edge ? hex(s.edge) : s.rgb.map((v) => mix(v, 1, .72))));
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 482);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  // the kolam's dots, all round
  const sp = 74, cols = 121, rows = Math.ceil((bot - top) / sp); gl.useProgram(dots.p); common(dots); gl.uniform4f(dots.u('uG'), cols, sp, rows, 0); gl.uniform1f(dots.u('uHalf'), half); gl.uniform1f(dots.u('uMid'), mid); gl.uniform1f(dots.u('uDpr'), dpr); gl.uniform1f(dots.u('uTop'), Math.floor(top / sp) * sp); gl.uniform3f(dots.u('uDot'), ...(LIGHT ? [.30, .31, .37] : [.62, .66, .74])); gl.drawArrays(gl.POINTS, 0, cols * rows);
  // long lines beside the road, so its curve is seen
  for (const k of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) { const x = mid + Math.sign(k) * (half + 90 + (Math.abs(k) - 1) * 330); let a = null; for (let i = 0; i <= 34; i++) { const b = on(x, mix(top, bot, i / 34), -14); if (a) seg(a, b, 1, ...(LIGHT ? [.25, .27, .33] : [.7, .76, .86]), (LIGHT ? .22 : .15) * t * (1 - Math.abs(k) / 7)); a = b; } }
  // the white line: drawn as far as you have come
  const tip = C.cam + H * 0.2; let a = null, ra = 0;
  for (const [x, row, key] of path) { if (row < top - 200 || row > tip + 400) { a = null; continue; } const b = on(x, row, 3); if (a && key < tip && Math.abs(row - ra) < 200) { seg(a, b, -15, 1, 1, 1, 0.10 * t); seg(a, b, -4.2, 1, 1, 1, smooth(0, .5, t)); } a = b; ra = row; }
  flushLines();
  for (const q of loops) if (q.row > top && q.row < bot) { const on1 = smooth(q.row - 40, q.row + 120, tip); disc(q.x, q.row, 44, [1, 1, 1], .30 * t * on1, true); disc(q.x, q.row, 15, [1, 1, 1], t); disc(q.x, q.row, mix(11, 5, on1), q.s.rgb, t); }
  if (tip > path[0][1] && tip < path[path.length - 1][1]) { const q = loops.find((l) => Math.abs(tip - l.row) < D / 2), [x, y] = q ? loopAt(q.row, (tip - q.row) / D * 2 * Math.PI) : [lineX, tip]; disc(x, y, 46, [1, 1, 1], .5 * t, true); disc(x, y, 9, [1, 1, 1], t); }
  drawBorder(top, bot, t, C.cam + H * 0.2);
  flushQuads(); flushLines();
  // shadows, then the raised cards' edges
  const seen = plates.filter((p) => p.see && p.box && p.lift);
  for (const p of seen) { const b = p.box, m = 46, l = p.whole ? -p.lift * t : 0, dx = 26 * t, dy = 30 * t, cX = b.w / 2 + m, cY = b.h / 2 + m, c = [0, 0, 0, 0.5 * t];
    face(vec(p, b.x - m + dx, b.y - m + dy, l), vec(p, b.x + b.w + m + dx, b.y - m + dy, l), vec(p, b.x + b.w + m + dx, b.y + b.h + m + dy, l), vec(p, b.x - m + dx, b.y + b.h + m + dy, l), c, c, [-cX, -cY, cX, cY], [cX, -cY, cX, cY], [cX, cY, cX, cY], [-cX, cY, cX, cY]); }
  flushQuads();
  for (const p of seen) { const b = p.box, hi = p.whole ? 0 : p.lift * t, lo = hi - p.lift * t, s = SECTIONS.findLast((q) => q.row <= p.row + 1) || SECTIONS[0], cA = s.rgb.map((v) => mix(v, 1, .34)), cB = s.rgb.map((v) => v * .62), A = [...cA, t], B = [...cB, t], A2 = [...s.rgb.map((v) => v * .8), t], B2 = [...s.rgb.map((v) => v * .4), t];
    const x0 = b.x, x1 = b.x + b.w, y0 = b.y, y1 = b.y + b.h;
    face(vec(p, x0, y0, hi), vec(p, x0, y1, hi), vec(p, x0, y1, lo), vec(p, x0, y0, lo), A2, B2); face(vec(p, x1, y0, hi), vec(p, x1, y1, hi), vec(p, x1, y1, lo), vec(p, x1, y0, lo), A2, B2); face(vec(p, x0, y1, hi), vec(p, x1, y1, hi), vec(p, x1, y1, lo), vec(p, x0, y1, lo), A, B);
    seg(vec(p, x0, y1, lo), vec(p, x1, y1, lo), 1, 1, 1, 1, .3 * t); seg(vec(p, x0, y1, hi), vec(p, x1, y1, hi), 1, 1, 1, 1, .5 * t); seg(vec(p, x0, y1, hi), vec(p, x0, y1, lo), 1, 1, 1, 1, .35 * t); seg(vec(p, x1, y1, hi), vec(p, x1, y1, lo), 1, 1, 1, 1, .35 * t); }
  flushQuads(); flushLines();
  // the big words, standing on the road
  const rise = smooth(0.15, 0.95, t); gl.useProgram(word.p); common(word); gl.bindVertexArray(nv); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(word.u('uX'), 0);
  for (const w of words) { const c = at(w.row), cs = Math.cos(c.th), sn = Math.sin(c.th), y0 = c.y - w.ph / 2 * cs, z0 = c.z - w.ph / 2 * sn; if (z0 + w.ph * sn > near() || scr(0, y0, z0)[1] > H + 200 || w.row < top) continue;
    gl.bindTexture(gl.TEXTURE_2D, w.tex); gl.uniform4f(word.u('uS'), w.pw, w.ph, cs, sn); gl.uniform1f(word.u('uAlpha'), smooth(0.1, 0.4, t)); gl.uniform3f(word.u('uTint'), ...w.s.rgb); gl.uniform3f(word.u('uFace'), ...(w.s.face ? hex(w.s.face) : [1, 1, 1])); gl.uniform1f(word.u('uBase'), 0);
    gl.uniform1f(word.u('uShade'), 1); gl.uniform1f(word.u('uN'), 1); gl.uniform1f(word.u('uLift'), 0); gl.uniform3f(word.u('uO'), w.x + 34 * rise, y0 + 22 * rise * cs, z0 + 22 * rise * sn); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
    const deep = w.size * 0.36 * rise, shells = Math.round(clamp(deep / scr(0, y0, z0)[2] * sn * dpr / 1.5, 10, 64));
    gl.uniform1f(word.u('uShade'), 0); gl.uniform1f(word.u('uN'), shells); gl.uniform1f(word.u('uLift'), deep); gl.uniform3f(word.u('uO'), w.x, y0, z0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, shells); }
  // a fine line from the menu to the first card of the part you are over
  const here = lay.here, r = here && here.a.getBoundingClientRect();
  if (r && here.s && !window.__wide) for (const p of plates) { if (!p.see || p.row < here.s.row || p.row > here.s.end) continue; const bx = p.box || { x: 0, y: 0 }, e = vec(p, bx.x, bx.y, p.box ? (p.whole ? 0 : p.lift * t) : 0), s = scr(...e); if (s[2] < .1 || s[1] < 40 || s[1] > H * 0.98) continue;
    const x0 = r.right + 10, y0 = (r.top + r.bottom) / 2, x1 = s[0], y1 = s[1]; let m = null; for (let i = 0; i <= 26; i++) { const k = i / 26, j = 1 - k, X = j * j * j * x0 + 3 * j * j * k * (x0 + 110) + 3 * j * k * k * (x1 - 130) + k * k * k * x1, Y = j * j * j * y0 + 3 * j * j * k * y0 + 3 * j * k * k * y1 + k * k * k * y1, b = [X, Y, 0]; if (m) seg(m, b, 1, ...INK, .42 * t); m = b; } seg([x1, y1, 0], [x1 + .1, y1, 0], 5, ...INK, .9 * t); break; }
  // the labels beside the road, with their lines
  for (const g of tags) { const q = loops.find((l) => l.s === g.s), p = on(q.x, q.row, 3), s = scr(...p), e = scr(...on(mid + half, q.row, 3)), ok = s[2] > .2 && s[1] > 60 && s[1] < H * 0.86 && e[0] + 30 < W - 190, k = 1 / Math.max(s[2], .2), f = ok ? t * smooth(0.36, 0.5, k) * smooth(40, 120, s[1]) : 0;
    if (f < .02) { if (g.vis) { g.vis = false; g.el.style.opacity = 0; } continue; }
    const X = Math.min(e[0] + 60, W - 190), Y = s[1] - 46; g.vis = true; g.el.style.opacity = f.toFixed(3); g.el.style.transform = `translate3d(${X.toFixed(1)}px,${(Y - 24).toFixed(1)}px,0)`;
    seg([s[0], s[1], 0], [X - 34, Y + 14, 0], 1, ...INK, .7 * f); seg([X - 34, Y + 14, 0], [X + 150, Y + 14, 0], 1, ...INK, .35 * f); }
  flushLines();
}

// ------------------------------------------------------------------ getting about
function flyTo(s) { const to = clamp(s === SECTIONS[0] ? 0 : s === talk ? docH : s.head - H * 0.30, 0, docH - H); fly = { from: scrollY, to, at: performance.now(), ms: clamp(700 + Math.abs(to - scrollY) * 0.28, 900, 3200) }; wake(); }
addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || !on3d) return; const h = a.getAttribute('href'); let s = h === '#top' ? SECTIONS[0] : SECTIONS.find((q) => q.el === h);
  if (!s) { const t = $(h), p = t && plates.find((q) => t.contains(q.el)); if (!p) return; s = { head: p.row + H * 0.22 }; }   // a part with no road colour of its own (About, 4 Dec)
  e.preventDefault(); flyTo(s); history.replaceState(null, '', h === '#top' ? location.pathname + location.search : h); });
for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, () => { fly = null; }, { passive: true });
main.addEventListener('focusin', (e) => { if (!on3d || !e.target.matches(':focus-visible')) return; const p = plates.find((q) => q.el.contains(e.target)); if (p && !p.see) scrollTo(0, clamp(p.row - H * 0.5, 0, docH - H)); });
addEventListener('scroll', wake, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && on3d) wake(); });
let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (on3d) { measure(); cur = scrollY; wake(); } }, 120); });
addEventListener('load', () => { if (on3d) { measure(); wake(); } });
if (document.fonts) document.fonts.ready.then(() => { if (on3d) { measure(); wake(); } });

say(); measure(); cur = scrollY; wake();
Promise.all(Object.values(SIDE).map(loadKolam)).then(makeWords).then(() => { if (on3d) { measure(); wake(); } });
window.__fly = { set(y) { fly = null; scrollTo(0, y); cur = y; wake(); }, go: (id) => flyTo(SECTIONS.find((s) => s.el === id) || SECTIONS[0]), info: () => JSON.stringify({ W, H, docH, half, mid, t: C.t, n: plates.length, rows: SECTIONS.map((s) => Math.round(s.row)), heads: SECTIONS.map((s) => Math.round(s.head)), gl: gl.getError(), ...stat, avg: +(stat.ms / Math.max(1, stat.n)).toFixed(2), gapAvg: +(stat.gap / Math.max(1, stat.n)).toFixed(2) }), zero() { stat = { n: 0, ms: 0, max: 0, gap: 0, worst: 0 }; } };
})();

// opening the page at a part's link (#about, #nenai…) flies there in 3D too (4 Dec)
addEventListener('load', () => setTimeout(() => { if (!document.documentElement.classList.contains('fly') || !location.hash) return; const a = document.querySelector('.side nav a[href="' + location.hash + '"]'); if (a) a.click(); }, 700));
