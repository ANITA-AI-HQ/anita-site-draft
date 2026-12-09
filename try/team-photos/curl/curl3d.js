/* Curl, alive on her site, jumping from part to part (Dee, 25 Nov 2026: "I don't want this glass photo, I need alive
   Curl jumping inside the website", then "I need this Curl to jump from page to page!").
   Her own 3D model, moves and look, drawn by her own code, copied unchanged from her site concept (3d/curl/companion.js
   and her files beside it, from projects/anita-app/curl-site/curl/; three.js r182 in 3d/three/).
   - Her stage is the black space under the words, out to the window's right edge (Dee: "I don't need this bg blue
     version, ask it to pop out from the side of the screen into the black space as Tolan is doing!"): she peeks in
     from the side, leaning, then pops out, big, with part of her still past the edge, and does her ta-da. Now and then
     she looks about or hops; she turns towards the mouse; a click or a tap on her (or her button, from the keyboard)
     makes her hop.
   - As you scroll, she hops along with the scroll (Dee: "it should jump along with the scroll so it looks live!"): her
     feet ride a line across the window, one hop for every stretch of scrolling, her own jump held at the moment the
     scroll has reached, and she lands on each part's heading (over the last word of its first line) just as it reaches
     her. When the scroll stops she finishes her hop, settles on the nearest heading in view and does that part's move.
     Scroll back up and she hops back, all the way to her stage.
   - Her canvas is a small square inside a layer as big as the page that clips (she can never make the page scroll
     sideways). Standing on a heading, the canvas is placed in the page, so she scrolls with it and never lags behind
     the words; riding the scroll, it is placed in the window. A move moves the canvas (scaled down, never up); her
     squash and her turn are in 3D.
   Computers and phones; never for visitors who turn motion off, or without WebGL 2: they keep the still picture. She
   makes no sound here. If anything fails, the still picture comes back and the page reads the same.
   Plan and light check: design/egm_lite_checklist.md. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Companion, Stage } from "./3d/curl/companion.js";

const root = document.documentElement;
const hero = document.querySelector(".hero");
const main = document.querySelector("main");
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)");
const WIDE = matchMedia("(min-width: 1080px)");
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const backOut = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);   // past the mark a little, and back
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const still = () => { root.dataset.curl = "still"; };
// the frames of her own clips where her feet leave the ground and land again (the "wee"/"hup" and "pat" in companion.json)
const AIR = { jump: [7, 25], hop: [5, 17] };
// how far the drawing on her face may slide when her eyes follow the mouse (shares of her face screen)
const EYES = { x: 0.05, y: 0.04 };
// what she does on each part's heading
const DOES = { talk: ["talk", 2.4], day: ["excited", 2], memory: ["nod"], map: ["think", 2.6], import: ["idea"], life: ["dance", 2.6], replies: ["listen", 2.4], know: ["nod"], last: ["tada"] };

function canDraw() {
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; }
}

if (REDUCE.matches || !hero || !main || !canDraw()) still();
else alive().catch((e) => { console.warn("Curl stays a picture:", e); root.dataset.curlWhy = (String((e && e.message) || e) + " " + String((e && e.stack) || "").split("\n").slice(0, 2).join(" < ")).slice(0, 300); still(); });

// a move from another file, made one of hers (as her site concept does with her ta-da)
function bind(c, clip, name, faces) {
  try {
    clip.name = name;
    clip.tracks = clip.tracks.filter((tr) => c.bones[tr.name.split(".")[0]]);
    const a = c.mixer.clipAction(clip, c.root);
    a.setLoop(THREE.LoopOnce, 1);
    a.clampWhenFinished = true;
    c.actions[name] = a;
    c.clips[name] = { frames: Math.round(clip.duration * c.fps), loop: false, faces, blinks: [], glow: [], straight: [], marks: [], sounds: [], then: null, leave: null };
  } catch (e) { console.warn("no " + name, e); }
}

function json(url) {
  return fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
}

async function alive() {
  const FOLDER = "./3d/curl/";
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const [gltf, info, faces, marks, tada] = await Promise.all([
    loader.loadAsync(FOLDER + "companion.glb"),
    json(FOLDER + "companion.json"),
    json(FOLDER + "faces.json"),
    json(FOLDER + "marks.json"),
    loader.loadAsync(FOLDER + "move_tada.glb").catch(() => null),
  ]);
  if (REDUCE.matches) return still();                                     // turned on while she loaded
  const c = new Companion(gltf, info, faces, marks, null, FOLDER);          // no sounds on her site
  if (tada && tada.animations[0]) bind(c, tada.animations[0], "tada", [[0, "joy"]]);

  // the layer over the page that holds her canvas and the button over her
  const layer = document.createElement("div");
  layer.className = "curl-layer";
  const canvas = document.createElement("canvas");
  canvas.className = "curl-live";
  canvas.setAttribute("aria-hidden", "true");
  const hit = document.createElement("button");
  hit.type = "button";
  hit.className = "curl-hit";
  hit.setAttribute("aria-label", "Make Curl jump");
  layer.append(canvas, hit);
  document.body.appendChild(layer);
  const bye = new AbortController(), on = { signal: bye.signal };          // every listener of hers, to take them all away
  const docRect = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left + scrollX, top: r.top + scrollY, right: r.right + scrollX, bottom: r.bottom + scrollY, width: r.width, height: r.height };
  };

  // her stage: her own framing on a square canvas, where her height is SPAN of the canvas; the canvas is made as big
  // as she is where she stands (sharp, and no bigger than needed), its buffer never over 1600 pixels a side on
  // computers, 1024 on phones
  const stage = new Stage(canvas, { background: "navy", controls: false });
  let S = 0, SPAN = 0.58, FX = 0.5, FY = 0.85;
  function sizeFor(tall, growOnly = false) {
    const s = Math.ceil(tall / SPAN);
    if (Math.abs(s - S) < 2 || (growOnly && s <= S)) return;
    S = s;
    canvas.style.width = canvas.style.height = S + "px";
    stage.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, (WIDE.matches ? 1600 : 1024) / S));
    if (stage.companion) stage.resize();
  }

  // her places: her stage, then one for each part
  let perches = [], at = null, move = null, mode = "drop";
  function firstLine(h) {
    const range = document.createRange();
    range.selectNodeContents(h);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0);
    if (!rects.length) return null;
    const top = rects[0].top, line = rects.filter((r) => Math.abs(r.top - top) < 4);
    return { left: Math.min(...line.map((r) => r.left)) + scrollX, right: Math.max(...line.map((r) => r.right)) + scrollX, top: top + scrollY };
  }
  function measure() {
    const wide = WIDE.matches, r = docRect(hero), m = docRect(main);
    // on her stage (beside the top words on computers, under them on phones): big, at its right edge (the window's,
    // except on very wide windows, where it ends beside the words) with a fifth of her past it, as if popping in from
    // the side, never wider than her stage; feet near its foot. She keeps it until the page has scrolled 40 px.
    // and never over the words beside her: arms out she is about 0.45 of her height either side of her middle
    let words = 0;                                                       // where the top words really end (their lines, not their boxes)
    if (wide) for (const el of hero.parentElement.querySelectorAll(":scope > h1, :scope > p, :scope > .acts > *")) {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const q of range.getClientRects()) if (q.width > 0) words = Math.max(words, q.right + scrollX);
    }
    const ht = wide ? Math.min(r.height * 0.95, (r.right - words - 12) / 0.65, innerHeight * 0.6, 560) : Math.min(r.height * 0.9, innerHeight * 0.48, 400);
    const list = [{ id: "top", el: hero, x: r.right - ht * 0.2, y: r.bottom - r.height * 0.03, tall: ht, s: 40 }];
    for (const sec of main.querySelectorAll(":scope > section")) {
      if (sec.classList.contains("top")) continue;
      const h = sec.querySelector("h2");
      if (!h) continue;
      const id = sec.id || (sec.classList.contains("last") ? "last" : "");
      // she keeps her size from the top (Dee, 25 Nov: "don't reduce the size, let it be same as it's in the home!"):
      // that big, standing on the heading would cover the words being read, so she stands where she stood at the top,
      // at the page's right edge (partly past it, a little more on phones, where the words run full width), level
      // with the heading: her feet on the line its first line sits on
      const line = firstLine(h);
      if (!line) continue;
      const fs = parseFloat(getComputedStyle(h).fontSize) || 32;
      list.push({ id, el: h, x: r.right - ht * (wide ? 0.2 : 0.02), y: line.top + fs * 1.02, tall: ht });
    }
    perches = list;
    const same = (p) => p && (perches.find((q) => q.id === p.id) || perches[0]);
    at = same(at);
    if (move) move.to = same(move.to);
    if (at && !move && mode === "perched") sizeFor(at.tall);
  }

  // following the scroll: between two places, where she is comes from how far the page has scrolled from the first
  // place reaching the line (LINE of the window down) to the next one reaching it; her feet ride the line and she hops
  // once for every stretch of scrolling, landing on each place just as it reaches the line
  const LINE = 0.6;
  const hopPx = () => (WIDE.matches ? 240 : 190);
  const lastPlace = () => perches[perches.length - 1];
  // the scroll at which she is on a place (a place's own `s`, or when it reaches the line), and where her feet then are
  // in the window
  // each stretch between two places gets at least MINSEG of scrolling, so no hop is ever squeezed into a few pixels
  // (with the gap closed, the first heading starts just under her stage); a place it pushes later meets her higher up
  const MINSEG = () => (WIDE.matches ? 280 : 220);
  function trig(p) {
    let t = -Infinity;
    for (const q of perches) {
      t = Math.max(q.s !== undefined ? q.s : q.y - LINE * innerHeight, t + MINSEG());
      if (q === p) return t;
    }
    return t;
  }
  const lineY = (p) => p.y - trig(p);
  function track(s) {
    const n = perches.length;
    if (n < 2 || s <= trig(perches[0])) return { kind: "before" };
    if (s >= trig(perches[n - 1])) return { kind: "after" };
    let i = 0;
    while (i < n - 2 && s >= trig(perches[i + 1])) i++;
    const a = perches[i], b = perches[i + 1], s0 = trig(a), s1 = trig(b);
    const p = clamp((s - s0) / Math.max(1, s1 - s0), 0, 1), q = p * Math.max(1, Math.round((s1 - s0) / hopPx()));
    return { kind: "between", a, b, p, phase: q - Math.floor(q) };
  }
  // the place nearest to her (window coordinates) with all of her in view, or none
  function nearestInView(x, y) {
    const H = innerHeight;
    let best = null, bd = Infinity;
    for (const p of perches) {
      const sy = p.y - scrollY;
      if (sy < p.tall * 0.6 || sy > H * 0.97) continue;
      const d = Math.abs(sy - y) + 0.35 * Math.abs(p.x - x);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  // her body: feet (and squash) > facing > her model
  const her = new THREE.Group(), turn = new THREE.Group();
  stage.scene.add(her);
  her.add(turn);
  measure();
  sizeFor(perches[0].tall);
  stage.add(c);
  turn.add(c.root);                                                        // after add(), which puts her in the scene
  const floor = stage.floor, shadow = floor.material.opacity;
  {                                                                        // where her feet and head fall on the canvas
    stage.camera.updateMatrixWorld();
    const f = new THREE.Vector3(0, 0, 0).project(stage.camera), h = new THREE.Vector3(0, c.height, 0).project(stage.camera);
    FX = (f.x + 1) / 2; FY = (1 - f.y) / 2; SPAN = FY - (1 - h.y) / 2;
  }
  measure();
  sizeFor(perches[0].tall);                                                // again, with her real share of the canvas

  // her faces: her own code draws each one once, with its soft glow, and keeps it; that first drawing is slow (it cost
  // a frame the first time she jumped), so she draws them ahead, one at a time, while she stands still; the ones her
  // jumps and hops use first
  const warm = [];
  {
    const first = ["excited", "happy", "content", "joy"], all = Object.entries(faces.faces || {});
    all.sort((a, b) => (first.includes(b[0]) ? 1 : 0) - (first.includes(a[0]) ? 1 : 0));
    for (const [, f] of all) {
      const pair = Array.isArray(f.eyes) ? f.eyes : [f.eyes, f.eyes];
      warm.push([pair, f.mouth]);
      if (faces.blinking && pair.every((e) => faces.blinking.open.includes(e))) warm.push([[faces.blinking.eyes, faces.blinking.eyes], f.mouth]);
    }
  }
  function warmOne() {
    while (warm.length) {
      const [pair, mouth] = warm.shift(), key = pair[0] + "|" + pair[1] + "|" + mouth;
      if (c.face.cache.has(key)) continue;
      c.face.cache.set(key, c.face._paint(pair, mouth));
      return;
    }
  }

  // her state: `mode` is drop (her first coming), leap (a timed jump to a place), perched (standing on a place, in
  // page coordinates) or follow (riding the scroll, in window coordinates); `move` is the timed move under way
  let squash = 0, squashV = 0, yaw = 0, yawWant = 0, pointerAt = -1e9, mx = 0, my = 0;
  const look = { x: 0, y: 0 };                                             // where her eyes look, -1 to 1 each way
  let nextIdle = 0, doLater = null, landedOnce = false;
  let hopT = 0, standing = false, standT = 1, restAt = 0, lastS = scrollY, lastMove = -1e9, dir = 1, fadeIn = 0, fitAt = 0;
  let sS = scrollY, warmAt = 0;                                            // her own softened copy of the scroll
  const vel = { x: 0, y: 0, tall: 0 };                                     // how fast she is moving while she rides
  const cur = { x: 0, y: 0, tall: 0 };

  // a move of hers: a lasting one only from a lasting state, for its seconds; a one-off once she is back to herself.
  // True when done (or not hers), false to try again a moment later.
  function act([name, seconds]) {
    const cue = c.clips[name];
    if (!cue || !c.actions[name]) return true;
    if (cue.loop) return c.aside(name, seconds || 2);
    if (c.current !== c.info.start || c.busy) return false;
    c.play(name);
    return true;
  }
  // how high an arc goes above the straight line: up the page, at least her height over the place she lands on, so she
  // comes down onto its words, never through them; down the page, a small hop, then she drops onto it (in view)
  const peakFor = (p) => (p.y < cur.y ? Math.abs(p.y - cur.y) / 2 : 0) + 0.3 * Math.max(cur.tall, p.tall);
  // a leap: her clip's crouch, then her feet leave the ground as the arc begins and land as it ends (her clip slowed or
  // sped to the arc)
  function leap(kind, p, now, dur) {
    const [up, down] = AIR[kind];
    const ts = (down - up) / c.fps / (dur / 1000);
    const a = c.actions[kind];
    if (c.current === kind && a && a.paused) { a.paused = false; a.time = 0; }   // held there while riding: from its start
    else c.play(kind);
    if (c.actions[kind]) c.actions[kind].timeScale = ts;
    const tall = Math.max(cur.tall, p.tall);
    move = { kind, from: { ...cur }, to: p, t0: now + (up / c.fps / ts) * 1000, dur, peak: kind === "hop" ? 0.45 * cur.tall : peakFor(p) };
    sizeFor(tall, true);                                                   // big enough for both ends: only scaled down in the air
  }
  function leapTo(p, now) {
    const dist = Math.hypot(p.x - cur.x, p.y - cur.y);
    leap("jump", p, now, clamp(600 + dist * 0.35, 650, 1200));
    yawWant = clamp((p.x - cur.x) / 300, -0.6, 0.6);
    mode = "leap";
    at = p;
  }
  // where she is, in page coordinates (standing on the page's words) or window coordinates (riding the scroll); her
  // canvas itself always stays fixed to the window (switching it between the two cost a slow frame), placed each
  // frame from these
  let placed = "page";
  function place(where) {
    if (where === placed) return;
    cur.y += where === "window" ? -scrollY : scrollY;
    placed = where;
    hit.hidden = where === "window";
  }
  // standing on a place: her button back over her, and that part's move in a moment
  function arrive(p, now, bump = 0.7) {
    place("page");
    mode = "perched";
    at = p;
    squash = Math.max(squash, bump); squashV = 0;
    fitAt = now + 1200;                                                    // her canvas fitted to her once she has stood a moment
    letGo(c.info.start);
    const first = !landedOnce;
    landedOnce = true;
    doLater = { from: now + 300, until: now + 4000, what: first && c.actions.tada ? ["tada"] : p.id === "top" ? ["hello"] : DOES[p.id] || ["hello"] };
    nextIdle = now + 7000 + Math.random() * 5000;
  }
  function follow(tr) {
    place("window");
    mode = "follow";
    vel.x = vel.y = vel.tall = 0;
    hopT = tr.phase;
    standing = false;
    restAt = 0;
    doLater = null;
  }
  // her own jump, held at one moment of it: 0 her feet leave the ground, 1 they land. She fades into it from what
  // she was doing (her own play(), never a cut), and the clip is held still at that moment
  function holdJump(t) {
    const a = c.actions.jump;
    if (!a) return;
    if (c.current !== "jump") c.play("jump");
    a.paused = true;
    a.time = (AIR.jump[0] + (AIR.jump[1] - AIR.jump[0]) * t) / c.fps;
  }
  // out of a held jump: the clip runs again, and she fades into `name`
  function letGo(name) {
    const a = c.actions.jump;
    if (a && a.paused) { a.paused = false; c.play(name); return true; }
    return false;
  }

  // her eyes follow the mouse, with a slight tilt, never her whole body (Dee, 25 Nov: "I need only its eyes and slight
  // tilt, not the whole body"); a click, a tap or Enter on her button makes her hop
  hit.addEventListener("click", () => {
    if (move || mode !== "perched" || dead) return;
    leap("hop", at, performance.now(), (AIR.hop[1] - AIR.hop[0]) / c.fps * 1000);
  }, on);
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointerAt = performance.now();
    mx = e.clientX; my = e.clientY;
  }, { passive: true, signal: bye.signal });

  // one drawing loop, never two; it always works out her place, and draws only while she can be seen or is moving
  let onScreen = true, dead = false, shown = false, raf = 0, last = performance.now();
  const io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; });
  io.observe(canvas);
  const ro = new ResizeObserver(() => { if (!dead) measure(); });
  ro.observe(main);
  addEventListener("resize", () => { if (!dead) measure(); }, on);
  const schedule = () => { if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { last = performance.now(); schedule(); } }, on);
  function stop() {
    if (dead) return;
    dead = true;
    bye.abort();
    io.disconnect();
    ro.disconnect();
    if (raf) cancelAnimationFrame(raf);
    try { stage.renderer.dispose(); } catch (e) { /* gone already */ }
    layer.remove();
    still();
  }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); }, on);
  REDUCE.addEventListener("change", (e) => { if (e.matches) stop(); }, on);

  // first: she drops onto her stage (from its top edge), or onto the last place, or rides in where the page is
  canvas.style.opacity = "0";
  {
    const tr = track(scrollY);
    if (tr.kind === "between") {
      const e = ease(tr.p);
      Object.assign(cur, { x: lerp(tr.a.x, tr.b.x, e), y: scrollY + LINE * innerHeight - 160, tall: lerp(tr.a.tall, tr.b.tall, e) });
      follow(tr);
    } else if (tr.kind === "after") {                                     // opened at the end: she drops onto the last place
      const p = lastPlace();
      Object.assign(cur, { x: p.x, y: p.y - 300, tall: p.tall });
      sizeFor(p.tall);
      move = { kind: "drop", from: { ...cur }, to: p, t0: last, dur: 520 };
      at = p;
    } else {                                                               // her stage: she pops in from the side of the screen
      const p = perches[0];
      Object.assign(cur, { x: innerWidth + p.tall * 0.75, y: p.y, tall: p.tall });   // past the window's edge
      sizeFor(p.tall);
      move = { kind: "pop", from: { ...cur }, to: p, t0: last + 250, dur: 1800, hopped: false };
      at = p;
      yawWant = -0.45;
    }
  }

  function frame(now) {
    raf = 0;
    if (dead || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const s = scrollY;
    if (Math.abs(s - lastS) > 0.5) { dir = s > lastS ? 1 : -1; lastS = s; lastMove = now; }
    // smooth (Dee, 25 Nov: "make it smooth"): she follows a softened copy of the scroll, so a mouse wheel's steps flow
    // into one movement, and a pause between two steps is not taken for the end of the scroll
    sS += (s - sS) * (1 - Math.exp(-dt * 10));
    if (Math.abs(s - sS) < 0.5) sS = s;
    const moving = now - lastMove < 240 || Math.abs(s - sS) > 2;
    const tr = track(sS);
    if (fadeIn < 1) { fadeIn = Math.min(1, fadeIn + dt * 3.5); canvas.style.opacity = String(fadeIn); }

    if (move) {                                                            // a timed move: her first drop, a leap, a hop
      const p = move.to, k = clamp((now - move.t0) / move.dur, 0, 1), e = ease(k);
      if (move.kind === "pop") {                                           // a peek in from the side, a look, then out she pops
        const peekX = innerWidth + p.tall * 0.22;                             // just her face in, at the window's edge
        let lean;
        if (k < 0.28) { const u = easeOut(k / 0.28); cur.x = lerp(move.from.x, peekX, u); cur.y = p.y; lean = 0.3 * u; }
        else if (k < 0.55) { cur.x = peekX; cur.y = p.y - Math.sin(((k - 0.28) / 0.27) * Math.PI) * 0.025 * p.tall; lean = 0.3; }
        else {
          const u = (k - 0.55) / 0.45;
          cur.x = lerp(peekX, p.x, backOut(u));
          cur.y = p.y - Math.sin(Math.PI * Math.min(1, u * 1.15)) * (0.2 * p.tall + 0.12 * Math.abs(peekX - p.x));   // a longer way, a higher hop
          lean = 0.3 * (1 - easeOut(u));
        }
        if (!move.hopped && k > 0.43) { move.hopped = true; c.play("hop"); }   // her hop's crouch, timed to the pop
        cur.tall = p.tall;
        her.rotation.z = lean;
      } else if (move.kind === "drop") {
        cur.x = p.x; cur.tall = p.tall; cur.y = lerp(move.from.y, p.y, k * k);
      } else {
        cur.x = lerp(move.from.x, p.x, e); cur.tall = lerp(move.from.tall, p.tall, e);
        cur.y = lerp(move.from.y, p.y, e) - Math.sin(Math.PI * k) * move.peak;
      }
      if (move.kind !== "pop") floor.material.opacity = shadow * (move.kind === "drop" ? k : 1 - Math.sin(Math.PI * k));   // no shadow in the air
      if (k >= 1) {
        const kind = move.kind;
        move = null;
        floor.material.opacity = shadow;
        her.rotation.z = 0;
        if (kind === "hop") { squash = 0.5; squashV = 0; } else arrive(p, now);
      }
    } else if (mode === "perched") {
      cur.x = at.x; cur.y = at.y; cur.tall = at.tall;                      // standing on her place, scrolling with it
      if (tr.kind === "before" && at !== perches[0]) leapTo(perches[0], now);
      else if (tr.kind === "after" && at !== lastPlace()) leapTo(lastPlace(), now);
      else if (tr.kind === "between" && moving) follow(tr);
      else {
        if (fitAt && now > fitAt) { fitAt = 0; sizeFor(at.tall); }
        else if (warm.length && now > warmAt) { warmAt = now + 150; warmOne(); }
        if (doLater && now > doLater.from && (act(doLater.what) || now > doLater.until)) doLater = null;
        if (!doLater && now > nextIdle) {                                  // now and then, a little life of her own
          nextIdle = now + 6500 + Math.random() * 6000;
          act(pick([["look_around", 3], ["hop"], ["tail_wag", 1.6], ["giggle", 1.4], ["idea"]]));
        }
      }
    } else if (mode === "follow") {
      if (tr.kind !== "between") {                                         // the page brought her stage or the last place to her
        const p = tr.kind === "before" ? perches[0] : lastPlace();
        place("page");
        if (Math.hypot(p.x - cur.x, p.y - cur.y) < 12) arrive(p, now, 0.45); else leapTo(p, now);
      } else {
        if (moving) {                                                      // her hop goes with the scroll, either way
          let d = tr.phase - hopT;
          if (d > 0.5) d -= 1; else if (d < -0.5) d += 1;
          d = clamp(d, -dt * 3.2, dt * 3.2);                                 // never more than about three hops a second
          const t = hopT + d;
          if (t >= 1 || t < 0) { squash = 0.45; squashV = 0; }             // her feet touched the line
          hopT = t - Math.floor(t);
          standing = false;
          restAt = 0;
        } else if (hopT > 0) {                                             // the scroll stopped: she finishes this hop
          hopT = hopT < 0.5 ? Math.max(0, hopT - dt * 2.4) : hopT + dt * 2.4;
          if (hopT >= 1) { hopT = 0; squash = 0.45; squashV = 0; }
        }
        const e = ease(tr.p), tall = lerp(tr.a.tall, tr.b.tall, e);
        // standing with no place in view: a little hop aside, to the right edge of the words, out of the reader's way
        if (standing && standT < 1) standT = Math.min(1, standT + dt * 2);
        const tx = lerp(tr.a.x, tr.b.x, e);
        const ty = lerp(lineY(tr.a), lineY(tr.b), e) - Math.sin(Math.PI * hopT) * Math.min(0.55 * tall, 120) - (standing ? Math.sin(Math.PI * Math.max(0, standT)) * 0.4 * tall : 0);
        // she moves like something with weight: a spring that speeds up and slows down smoothly (critically damped),
        // however suddenly the scroll moves her place
        for (let n = 0, h = dt / 2; n < 2; n++) {
          for (const [key, goal] of [["x", tx], ["y", ty], ["tall", tall]]) {
            vel[key] += (121 * (goal - cur[key]) - 22 * vel[key]) * h;
            cur[key] += vel[key] * h;
          }
        }
        sizeFor(Math.max(tr.a.tall, tr.b.tall), true);
        floor.material.opacity = shadow * (1 - Math.sin(Math.PI * hopT));
        yawWant = clamp((tr.b.x - tr.a.x) / 500, -0.5, 0.5) * dir;
        if (moving || hopT > 0) holdJump(hopT);
        else if (!standing) {                                              // still, feet on the line: settle in a moment
          if (!restAt) restAt = now;
          if (now - restAt > 650) {
            const p = nearestInView(cur.x, cur.y);
            if (p) {
              place("page");
              if (Math.hypot(p.x - cur.x, p.y - cur.y) < 12) arrive(p, now, 0.45); else leapTo(p, now);
            } else { standing = true; standT = -0.42; if (!letGo("hop")) c.play("hop"); }   // no place in view: she hops aside
          }
        }
      }
    }

    // her squash, a spring; her turn, eased; the mouse's pull fades when it rests
    squashV += (-70 * squash - 11 * squashV) * dt;
    squash += squashV * dt;
    her.scale.set(1 + 0.12 * squash, 1 - 0.2 * squash, 1 + 0.12 * squash);
    if (mode === "perched" && !move) yawWant *= Math.exp(-dt * 1.5);      // after a jump she turns back to face you
    // her eyes: the drawing on her face slides a little towards the mouse (back to the middle when it rests); with it,
    // a slight tilt and the smallest turn
    let gx = 0, gy = 0;
    if (now - pointerAt < 4000) {
      const r = canvas.getBoundingClientRect();
      gx = clamp((mx - (r.left + FX * r.width)) / (innerWidth * 0.45), -1, 1);
      gy = clamp((my - (r.top + (FY - SPAN * 0.55) * r.height)) / (innerHeight * 0.45), -1, 1);
    }
    const g = 1 - Math.exp(-dt * 7);
    look.x += (gx - look.x) * g; look.y += (gy - look.y) * g;
    c.face.texture.offset.set(-look.x * EYES.x, look.y * EYES.y);
    yaw += (yawWant + look.x * 0.08 - yaw) * (1 - Math.exp(-dt * 4));
    turn.rotation.y = yaw;
    if (!move || move.kind !== "pop") her.rotation.z = -look.x * 0.06;

    // the canvas to her place: her feet at (x, y), her height `tall`; the button over her body
    const k = cur.tall / (SPAN * S), wy = cur.y - (placed === "page" ? scrollY : 0);
    canvas.style.transform = `translate3d(${(cur.x - FX * S * k).toFixed(1)}px, ${(wy - FY * S * k).toFixed(1)}px, 0) scale(${k.toFixed(4)})`;
    if (mode === "perched") {
      hit.style.transform = `translate3d(${(cur.x - cur.tall * 0.4).toFixed(1)}px, ${(cur.y - cur.tall).toFixed(1)}px, 0)`;
      hit.style.width = (cur.tall * 0.8).toFixed(1) + "px";
      hit.style.height = cur.tall.toFixed(1) + "px";
    }

    if (onScreen || move || mode === "follow") {
      stage.render(dt);
      if (!shown) { shown = true; root.dataset.curl = "live"; }
    }
    schedule();
  }
  schedule();
}
