/* Steady frames for option 2's page on any computer or phone (Divya, 11 Dec 2026: "smoothness when I scroll is very,
   very important, the highest priority"; "it should work on any size of system or phone").

   Measured on an ordinary laptop (Intel Iris Xe, 1920 x 1080): Curl's own stage spends 7.7 ms of every frame on its
   finish alone (4x smoothing of edges, then her glow, at the full size of the window) before anything is drawn in it.
   Here, without changing her own files (../3d/curl/ stay copies of the app's): edges smoothed 2x, which on these fine
   lines looks the same; the glow worked out at half size, which, being a blur, looks the same; and how sharp the whole
   picture is drawn is chosen from the size of the screen, then lowered a step (at most three times, never raised
   again, so it never see-saws) if the computer still cannot keep up.

   (12 Dec, very last: "smooth movement inside her house is affected, some lag". On that laptop her rooms took 11 to 16
   ms of the 16.7 there are between frames just to draw: nothing to spare, so every so often a frame was missed, a
   judder in her walk, while the average still looked well enough that nothing was lowered.) So where the browser can
   say how long the drawing itself takes (Chrome, Edge), that is what is watched: when most frames take more than three
   quarters of the time there is for one, the picture is drawn a step less sharp. Elsewhere, frames that come a beat
   late are counted. A frame held up by something being loaded (much longer) is not counted: being less sharp would not
   help it. */
import { MeshDepthMaterial, BasicDepthPacking, Mesh, PlaneGeometry, Scene, BufferAttribute, IntType } from "three";

/* (12 Dec, very last, the same ask.) The first time a new kind of surface is drawn (her friends' clothes, her letters,
   the flying saucer, the rooms of her house, the app's own Curls), the computer must first work out how to draw it, and
   on an ordinary laptop the whole page stood still while it did: up to half a second, in the middle of her name coming.
   prep(thing) has each worked out ahead, in the background (the browser can do that alongside, without stopping), as
   soon as it exists and long before it is seen: as her stage draws it (into its own picture first, so it is the very
   same way of drawing), and the way it is drawn into her soft shadow too (as three.js's shadow makes it: a depth
   material taking the surface's sides, cut-outs and pictures; kept, never thrown away, as throwing one away would throw
   its way of drawing away with it). upload(thing) hands its pictures to the screen one a frame (step(), each frame),
   never all in one. */
/* (and the same ask) Which bone moves each point of her, and her colours, come in her files as small whole numbers
   (bytes); on Windows the browser's drawing layer then works out a second way of drawing her, for those, the first time
   she is drawn, and the page stops while it does (a sixth of a second for each of her clothes, the first time each was
   seen). Made ordinary numbers as she is made ready, the way already worked out is the one used. Kept as it was:
   anything joined to others in one array, and whole numbers meant as whole numbers. */
export function floats(obj) {
  obj.traverse((o) => {
    const g = o.isMesh && o.geometry;
    if (!g || g.userData.floats) return;
    g.userData.floats = true;
    for (const [k, a] of Object.entries(g.attributes)) {
      if (!a || a.isInterleavedBufferAttribute || !a.array || a.array instanceof Float32Array || a.gpuType === IntType) continue;
      const n = a.count * a.itemSize, f = new Float32Array(n), max = a.normalized ? { Uint8Array: 255, Int8Array: 127, Uint16Array: 65535, Int16Array: 32767, Uint32Array: 4294967295, Int32Array: 2147483647 }[a.array.constructor.name] || 1 : 1;
      for (let i = 0; i < n; i++) f[i] = a.normalized ? Math.max(-1, a.array[i] / max) : a.array[i];
      const b = new BufferAttribute(f, a.itemSize, false); b.name = a.name; b.usage = a.usage;
      g.setAttribute(k, b);
    }
  });
}

export function prepper(stage, camera) {
  const r = stage.renderer, kept = [], upQ = [], seen = new WeakSet();
  const depthOf = (n) => {
    const d = new MeshDepthMaterial({ depthPacking: BasicDepthPacking });
    d.side = n.shadowSide != null ? n.shadowSide : n.side; d.alphaMap = n.alphaMap || null; d.alphaTest = n.alphaToCoverage === true ? 0.5 : n.alphaTest || 0; d.map = n.map || null;
    d.displacementMap = n.displacementMap || null; d.displacementScale = n.displacementScale ?? 1; d.displacementBias = n.displacementBias ?? 0;
    d.clipShadows = !!n.clipShadows; d.clippingPlanes = n.clippingPlanes || null; d.clipIntersection = !!n.clipIntersection; d.wireframe = !!n.wireframe;
    kept.push(d); return d;
  };
  return {
    prep(obj) {
      if (!obj) return Promise.resolve();
      floats(obj);
      const was = r.getRenderTarget(), all = [], swap = [];
      try {
        r.setRenderTarget(stage.composer.readBuffer);
        all.push(r.compileAsync(obj, camera, stage.scene));
        obj.traverse((o) => { if (o.isMesh && (o.castShadow || o.receiveShadow) && o.material && !Array.isArray(o.material)) { swap.push([o, o.material]); o.material = o.customDepthMaterial || depthOf(o.material); } });
        if (swap.length) all.push(r.compileAsync(obj, camera, stage.scene));
      } catch (e) { console.warn(e); }
      for (const [o, m] of swap) o.material = m;
      r.setRenderTarget(was);
      return Promise.all(all).catch(() => {});
    },
    upload(obj) {
      if (obj) obj.traverse((o) => { for (const m of o.material ? [].concat(o.material) : []) for (const k in m) { const t = m[k]; if (t && t.isTexture && t.image && !t.isRenderTargetTexture && !t.isVideoTexture && !seen.has(t)) { seen.add(t); upQ.push(t); } } });
    },
    // the stage's own finishing steps (her glow, worked out into pictures; the last step, onto the window), likewise
    prepPasses() {
      const g = stage.glow, f = stage.final, quad = new PlaneGeometry(2, 2), into = new Scene(), onto = new Scene(), was = r.getRenderTarget(), all = [];
      if (g) for (const m of [g.materialHighPassFilter, ...(g.separableBlurMaterials || []), g.compositeMaterial]) if (m) into.add(new Mesh(quad, m));
      if (f && f.material) onto.add(new Mesh(quad, f.material));
      try {
        r.setRenderTarget(stage.composer.readBuffer); all.push(r.compileAsync(into, camera));
        r.setRenderTarget(null); all.push(r.compileAsync(onto, camera));
      } catch (e) { console.warn(e); }
      r.setRenderTarget(was);
      return Promise.all(all).catch(() => {});
    },
    uploadTexture(t) { if (t && !seen.has(t)) { seen.add(t); upQ.push(t); } },
    step() { if (upQ.length) { const t = upQ.shift(); try { r.initTexture(t); } catch (e) {} } },
    get waiting() { return upQ.length; },
  };
}

export function lighten(stage, { budget = 3.2e6 } = {}) {
  const r = stage.renderer, dpr = Math.min(devicePixelRatio || 1, 2);
  for (const rt of [stage.composer.renderTarget1, stage.composer.renderTarget2]) if (rt && rt.samples > 2) { rt.samples = 2; rt.dispose(); }
  const resize0 = stage.resize.bind(stage);
  stage.resize = () => {
    resize0();
    const w = stage.canvas.clientWidth || 1, h = stage.canvas.clientHeight || 1, p = r.getPixelRatio();
    if (stage.glow) stage.glow.setSize(Math.max(2, Math.round(w * p * 0.5)), Math.max(2, Math.round(h * p * 0.5)));
  };
  let ratio = Math.min(dpr, Math.max(1, Math.sqrt(budget / Math.max(1, innerWidth * innerHeight))));
  const set = () => { r.setPixelRatio(ratio); stage.resize(); };
  set();
  new ResizeObserver(set).observe(stage.canvas);
  // how long each frame's drawing takes the graphics chip, where the browser can tell (a few frames later)
  const gl = r.getContext(), ext = gl.getExtension("EXT_disjoint_timer_query_webgl2"), gpu = [];
  if (ext) {
    const pend = [], draw = stage.render.bind(stage);
    stage.render = function (...a) {
      const q = pend.length < 6 ? gl.createQuery() : null;
      if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
      const out = draw(...a);
      if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q); }
      while (pend.length && gl.getQueryParameter(pend[0], gl.QUERY_RESULT_AVAILABLE)) {
        const p = pend.shift(), ns = gl.getQueryParameter(p, gl.QUERY_RESULT);
        gl.deleteQuery(p);
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT) && gpu.length < 600) gpu.push(ns / 1e6);
      }
      return out;
    };
  }
  // watch: two seconds at a time, after the first four; a step down (to 88%, at most three times, not below 0.8) only
  // after two heavy stretches running. (The time there is for a frame: this screen's own, but never less than a
  // sixtieth of a second: on a faster screen, sixty a second is smooth enough, and it is not chased any further.)
  let t = 0, steps = 0, settle = 4, slow = 0;
  const dts = [];
  return function watch(dt) {
    if (steps >= 3 || document.hidden) { gpu.length = 0; return; }
    if ((settle -= dt) > 0) { gpu.length = 0; dts.length = 0; return; }
    t += dt; dts.push(dt * 1000);
    if (t < 2) return;
    const s = dts.slice().sort((a, b) => a - b), beat = Math.max(1000 / 60, s[Math.floor(s.length * 0.1)] || 0);
    let heavy;
    if (gpu.length >= 20) { const g = gpu.slice().sort((a, b) => a - b); heavy = g[Math.floor(g.length * 0.75)] > 0.75 * beat; }
    else {
      const late = dts.filter((d) => d > 1.4 * beat && d < 2.8 * beat).length, avg = dts.reduce((a, b) => a + b, 0) / dts.length;
      heavy = late / dts.length > 0.06 || avg > 1.2 * beat;
    }
    t = 0; dts.length = 0; gpu.length = 0;
    slow = heavy ? slow + 1 : 0;
    if (slow >= 2 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.88); steps++; slow = 0; settle = 2; set(); }
  };
}
