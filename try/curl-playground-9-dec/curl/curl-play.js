/* Curl's site as a playground (a proposal: play.html; Divya, 7 Dec 2026). What she asked for, pass by pass:
   "the animation, the way the objects move around, the way it tells hi and pops up after some time"; "replicate the
   working style as shown in the recording ... remove the side panel, full page, Curl in the centre"; "make it fun and
   interactive ... each letter of Curl picked and dropped by each Curl character ... each Curl a different person";
   and, last: "the car should show up early and drive in slowly ... a second before the next letter ... a little
   slower ... pick three of the pop-up characters ... each on the letters a different emotion ... fit the letters to
   the screen ... give each a proper show"; and, the night of the 7th: "make the angle the way it looks everything
   cute and good, I feel it is very zoomed in ... each pop is very delayed ... the car needs some correction in its
   structure, like J developed". (The look stays Curl's own: her colours, her words, J's characters.)
   Built on curl3d.js: her own 3D model, moves and look, drawn by her own code (3d/curl/companion.js and her files
   beside it, unchanged; three.js r182 in 3d/three/). What happens here:
   - Her name is as wide as the window (play.css; each letter drawn wider than its font), and it is brought in, a
     letter each, one after another, by four of them: the C in the back of J's car (models/car.glb, his hero car,
     painted and lit after his film: rings of light round its wheels, the floor mirroring them), driving in slowly,
     Dash at the wheel; the u rolled in by Bop, rolling after it; the r pushed in by Zip on her
     roller skates; the l under Curl's feet, under her balloon. Each has a moment of her own when her letter is down,
     and a second passes before the next. Until then only the letters' outlines stand there. The round button in the
     corner plays it again. ?arrive=plain: her name drops in by itself and she floats down (what a slow first visit
     gets, when her friends or the car are not ready in 12 seconds).
   - Three of them live on her name, each her own person, in J's wardrobe (wear/, J's pieces and his wear.js,
     unchanged; kept out of 3d/, which the preview copies whole). As Divya set it on 9 Dec: Dash in the round of the
     C, waving (a cap worn backwards, a varsity jacket: the cool one), Zip in the cup of the u, skating from side to
     side (roller skates, a headband: the lively one), Bop at the r's foot, on its right, lying back against it
     (headphones: the happy one). Zip brings the u and Bop the r (the other way round in the lines above, and in
     notes further down that are older). Curl herself is on the l (the loving one). Their eyes follow the mouse; a click on one
     of them, on her letter, or that letter's key (c, u, r, l) makes the letter jump and gets her answer, her own way.
   - Then the show, round and round: three come by, in everyday clothes (a sage hoodie; J's Curl cap and Curl tee;
     a bucket hat and a tee), two and two, the first as soon as her name is whole: one leans in at the side of her
     name, and as soon as she is gone the next pops up from the bottom of the window in the far corner; each seen
     whole or from her feet up (never a close-up), turned and leaning to the middle of the page, clear of the words,
     quick in and quick out, saying hi her own way (on a phone both come from the bottom, under the words). Between
     one two and the next a quiet moment: nothing at all, or something small of Curl's on her letter (hearts, a wave
     to the others, shy, an idea, a nap). Nobody on the letters leaves for it. ?act=guest,hi,... plays those in turn
     (guest, edge, big, rest, hi, love, shy, think, nap; ?act=none: no acts).
   - Down the page the same three pop up, one place each, from behind a picture of the app: a wave, the mouse watched,
     that part's thing, and away when you move on. Curl stays on her name; her show waits while her name is out of
     view. Every canvas of theirs sits in the page, so all of them scroll with the words, never a frame behind.
   Never for visitors who turn motion off, or without WebGL 2: they see her name and her picture beside it. No sound.
   For checking: ?debug (slow frames in window.__slow, the acts and their times in window.__acts). */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Companion, Stage } from "./3d/curl/companion.js";
import { Wardrobe } from "./wear/wear.js";

const root = document.documentElement;
const word = document.querySelector(".word");
const probe = word && word.querySelector(".probe");
const letters = word ? [...word.querySelectorAll(".ch")] : [];
const main = document.querySelector("main");
const again = document.querySelector(".again") || { hidden: true, addEventListener() {} };   // "play it again", under her name
const Q = new URLSearchParams(location.search);
// the font of her name (play.css draws it; here its letters are measured)
const NAME_FONT = "Archivo", NAME_WEIGHT = 850;
const BOARD = false;                                                       // Zip on a skateboard (true), or on her roller skates (false)
// The u as a skate park's ramp (Divya, 9 Dec, with a picture of a concrete skate park: "modify only the U letter ...
// this is how a skating park U will look ... make it look like a u"): a flat deck at each top, a wide smooth bowl
// between them, a round belly under it; no tail. Drawn here (a mask over the letter's own colour: play.css, .ramp)
// in the font u's own box, and Zip skates the same curve. As shares of that box: L: each deck's width; F: the
// bowl's depth; n, m: how square the bowl and the belly are (2: an oval).
const RAMP = { L: 0.17, F: 0.68, n: 2.5, m: 4 };   // (a wider, shallower bowl than at first, 0.2 and 0.72: gentler walls to skate)
// the riding surface: how far down, at X across. A wave: it rolls over each deck's lip and into the bowl with no
// corner (level at the lip, steepest half way down, level again on the bowl's floor), so that she can skate over the
// lip in one smooth line. (At first the bowl's wall met the deck at a right angle, and she dropped off the lip as if
// she jumped: Divya, 9 Dec, "I feel like it's jumping instead of skating".)
const rampY = (X) => { const q = Math.abs((X - 0.5) / (0.5 - RAMP.L)); return q >= 1 ? 0 : (RAMP.F * (1 + Math.cos(Math.PI * Math.pow(q, 2.0)))) / 2; };
function rampMask() {
  const pts = ["M0,0", `L${RAMP.L * 1000},0`];
  for (let i = 1; i < 80; i++) { const X = RAMP.L + ((1 - 2 * RAMP.L) * i) / 80; pts.push(`L${(X * 1000).toFixed(1)},${(rampY(X) * 1000).toFixed(1)}`); }
  pts.push(`L${(1 - RAMP.L) * 1000},0`, "L1000,0");
  for (let i = 1; i < 80; i++) { const X = 1 - i / 80; pts.push(`L${(X * 1000).toFixed(1)},${(Math.pow(1 - Math.pow(Math.abs(X - 0.5) / 0.5, RAMP.m), 1 / RAMP.m) * 1000).toFixed(1)}`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="${pts.join(" ")}Z"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)");
const WIDE = matchMedia("(min-width: 1080px)");
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;
const backOut = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);   // past the mark a little, and back
const rand = (a, b) => a + Math.random() * (b - a);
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

if (REDUCE.matches || !word || !probe || letters.length !== 4 || !main || !canDraw()) still();
else alive().catch((e) => { console.warn("Curl stays a picture:", e); root.dataset.curlWhy = (String((e && e.message) || e) + " " + String((e && e.stack) || "").split("\n").slice(0, 2).join(" < ")).slice(0, 300); still(); });

// a move from another file, made one of hers (as her site concept does with her ta-da)
function bind(c, clip, name, faces, loop = false) {
  try {
    clip.name = name;
    clip.tracks = clip.tracks.filter((tr) => c.bones[tr.name.split(".")[0]]);
    const a = c.mixer.clipAction(clip, c.root);
    a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    a.clampWhenFinished = !loop;
    c.actions[name] = a;
    c.clips[name] = { frames: Math.round(clip.duration * c.fps), loop, faces, blinks: [], glow: [], straight: [], marks: [], sounds: [], then: null, leave: null };
  } catch (e) { console.warn("no " + name, e); }
}

function json(url) {
  return fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
}

// a soft ring of light (the glow round the ring of light on each of the car's wheels): the ring at 0.68 of the way out
function ringGlowTexture() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const g = cv.getContext("2d"), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [at, a] of [[0, 0], [0.5, 0], [0.6, 0.12], [0.655, 0.5], [0.68, 0.64], [0.705, 0.5], [0.77, 0.14], [0.9, 0], [1, 0]]) gr.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// a soft round light (the car's lamps, and its shadow)
function glowTexture() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.22, "rgba(255,255,255,.5)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

class Abort extends Error {}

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
    document.fonts.load(`${NAME_WEIGHT} 100px ${NAME_FONT}`).catch(() => null),           // her name's letters are measured below
  ]);
  if (REDUCE.matches) return still();                                     // turned on while she loaded
  const c = new Companion(gltf, info, faces, marks, null, FOLDER);          // (her sounds are given to her below: "sound")
  c.kept = "happy";                                                         // the face she keeps while nothing else is on it (the loving one)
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

  // ---------------------------------------------------------------- sound
  // Divya, 8 Dec: "for the Curl character's car entry make some sound effects ... add relevant sound effects to Curl's
  // website wherever it is needed". Two kinds:
  // - her own little noises, J's (sounds/*.mp3, from his curl-site/curl/sounds/, unchanged: his moves say when each is
  //   made, companion.json): her hello, her giggle, a boing, a gasp ... for Curl, her friends and the ones who pop up;
  // - the things on her name, made here by the browser (no files): the car's hum, the magnet's clink, a letter's
  //   thud, the r's slide, the balloon's pop.
  // A browser lets a page make sound only after a tap, a click or a key: until then the page is silent (so her name's
  // first arrival is, unless the visitor has clicked; "play it again" is heard). The round button at the top right
  // turns it off and on (kept while the tab is open). Not for visitors who turn motion off (nothing moves for them).
  const sound = { on: true, ctx: null, out: null, bytes: new Map(), buffers: new Map(), mouths: {}, mouthFps: 12, fetched: false, hiss: null, car: null, wokeAt: -1e9 };
  try { if (sessionStorage.getItem("curl-sound") === "off") sound.on = false; } catch (e) { /* no storage: on */ }
  const soundBtn = document.querySelector(".sound-btn");
  if (Q.has("debug")) window.__sound = sound;                             // (for checking)
  const heard = () => sound.on && !!sound.ctx && sound.ctx.state === "running";
  function soundShow() { if (soundBtn) soundBtn.setAttribute("aria-pressed", heard() ? "true" : "false"); }
  function soundDecode(name) {
    if (!sound.ctx || sound.buffers.has(name) || !sound.bytes.has(name)) return;
    const b = sound.bytes.get(name);
    sound.bytes.delete(name);
    sound.ctx.decodeAudioData(b).then((buf) => sound.buffers.set(name, buf)).catch(() => {});
  }
  function soundFetch() {                                                  // her noises, fetched ahead (half a megabyte in all)
    if (sound.fetched) return;
    sound.fetched = true;
    fetch("./sounds/mouths.json").then((r) => r.json()).then((m) => { sound.mouths = m.lines || {}; sound.mouthFps = m.fps || 12; }).catch(() => {});
    for (const name of info.sounds || []) {
      fetch("./sounds/" + name + ".mp3").then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); })
        .then((b) => { sound.bytes.set(name, b); soundDecode(name); }).catch(() => {});
    }
  }
  function soundWake() {                                                   // on a tap or a key
    if (!sound.on) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!sound.ctx) {
      sound.ctx = new Ctx();
      sound.out = sound.ctx.createGain();
      sound.out.gain.value = 0.8;
      sound.out.connect(sound.ctx.destination);
      sound.ctx.onstatechange = soundShow;
      soundFetch();
      for (const name of [...sound.bytes.keys()]) soundDecode(name);
    }
    if (sound.ctx.state !== "running") { sound.wokeAt = performance.now(); sound.ctx.resume().then(soundShow, () => {}); }
  }
  for (const type of ["pointerdown", "keydown"]) addEventListener(type, soundWake, { passive: true, signal: bye.signal });
  // one of her own noises
  function sfx(name, gain = 1) {
    const buffer = sound.buffers.get(name);
    if (!heard() || !buffer) return null;
    const source = sound.ctx.createBufferSource(), volume = sound.ctx.createGain();
    source.buffer = buffer;
    volume.gain.value = gain;
    source.connect(volume).connect(sound.out);
    source.start();
    return { source, volume, name, began: sound.ctx.currentTime, ends: sound.ctx.currentTime + buffer.duration };
  }
  // Her voices (her hello, her giggle, a gasp ...) against the small noises of things (a step, a pat, a ping). Divya,
  // 8 Dec: "while the letters are brought the sound is fine, but after that it is hi, hi, hi, repeated, and sounds
  // overlapping". So: never two voices at once; and once her name is whole, a breath between one voice and the next,
  // the same one not again for a quarter of a minute (her hello: half a minute); her friends on the letters are heard
  // only when you click them, and the ones who pop up not at all.
  const NOISES = new Set(["pat", "step", "pop_1", "pop_2", "pop_3", "ping_1", "ping_2", "ping_3", "pip_1", "pip_2", "plip", "plop", "servo_up", "servo_down", "servo_tick",
    "sparkle_1", "sparkle_2", "sparkle_3", "sparkle_4", "ding", "boing", "boop", "zip", "wind_up", "wind_down", "tweet"]);
  const spoken = { until: 0, last: -1e9, at: new Map() };
  const arriving = () => { try { return introOn; } catch (e) { return false; } };   // her name is on its way in
  function mayVoice(name) {
    if (NOISES.has(name)) return true;
    const now = performance.now();
    if (now < spoken.until) return false;
    if (!arriving() && (now - spoken.last < 1500 || now - (spoken.at.get(name) || -1e9) < (name === "hello" ? 30000 : 15000))) return false;
    return true;
  }
  // what one of them hears with (her model asks it for the noises of her moves): quieter for her friends, without
  // the noises in `skip` (four of them at once would be a din), and none at all while `quiet()` says so
  function voice(gain = 1, skip = [], quiet = null) {
    const mine = new Set();
    let said = null;
    return {
      get ctx() { return sound.ctx; },
      play(name, g = 1) {
        if (skip.includes(name) || (quiet && quiet()) || !mayVoice(name)) return null;
        const one = sfx(name, g * gain);
        if (!one) return null;
        if (!NOISES.has(name)) { const now = performance.now(); spoken.until = now + Math.min(one.ends - one.began, 2.5) * 900; spoken.last = now; spoken.at.set(name, now); }
        mine.add(one);
        one.source.onended = () => mine.delete(one);
        if (name in sound.mouths) said = one;
        return one;
      },
      mouth(lead = 0.04) {                                                 // how open her mouth is with what she says (as J's)
        if (!said || !mine.has(said)) return null;
        const track = sound.mouths[said.name], i = Math.floor((sound.ctx.currentTime - said.began + lead) * sound.mouthFps);
        return i < track.length ? track[i] : null;
      },
      hush(longerThan = 0.5, seconds = 0.15) {                             // a new move: the long noises of the old one die away
        if (!sound.ctx) return;
        const now = sound.ctx.currentTime;
        for (const one of mine) {
          if (one.ends - now <= longerThan) continue;
          one.volume.gain.setValueAtTime(one.volume.gain.value, now);
          one.volume.gain.linearRampToValueAtTime(0, now + seconds);
          one.source.stop(now + seconds + 0.02);
          mine.delete(one);
        }
      },
    };
  }
  c.sounds = voice(1, ["servo_up", "servo_down", "servo_tick"]);              // (without the little motor noises of her looking about: they came again and again)
  // the made ones: a note that slides and dies away; a breath of noise through a filter that slides
  function tone(from, to, dur, gain, type = "sine") {
    if (!heard()) return;
    const t = sound.ctx.currentTime, o = sound.ctx.createOscillator(), g = sound.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + dur);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g).connect(sound.out);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function hissBuffer() {
    if (!sound.hiss) {
      sound.hiss = sound.ctx.createBuffer(1, sound.ctx.sampleRate, sound.ctx.sampleRate);
      const d = sound.hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return sound.hiss;
  }
  function breath(dur, gain, from, to, q = 1, kind = "bandpass", swell = false) {
    if (!heard()) return;
    const t = sound.ctx.currentTime, n = sound.ctx.createBufferSource(), f = sound.ctx.createBiquadFilter(), g = sound.ctx.createGain();
    n.buffer = hissBuffer();
    n.loop = true;
    f.type = kind;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    if (swell) { g.gain.setValueAtTime(0.0008, t); g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.4); }
    else g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    n.connect(f).connect(g).connect(sound.out);
    n.start(t);
    n.stop(t + dur + 0.03);
  }
  const thud = (k = 1) => { tone(125, 40, 0.24, 0.55 * k); breath(0.13, 0.3 * k, 420, 110, 0.7, "lowpass"); };   // a letter lands
  const clink = () => { tone(2140, 2090, 0.34, 0.11); tone(3210, 3150, 0.24, 0.06); tone(5300, 5200, 0.1, 0.03); breath(0.03, 0.12, 4200, 3000, 2); };   // the magnet lets go
  const whoosh = (dur = 0.5, k = 1) => breath(dur, 0.2 * k, 420, 2300, 1.1, "bandpass", true);   // something goes by
  const snap = () => { breath(0.06, 0.55, 3400, 900, 0.6); tone(520, 90, 0.09, 0.25, "triangle"); };   // a balloon pops
  // the car: a low electric hum that rises with its speed, and its tyres on the floor; from the side it is on
  function carSound(v, x = 0.5) {
    if (!heard() || v <= 0) {
      const k = sound.car;
      if (k) {
        sound.car = null;
        try { const t = k.ctx.currentTime; k.g.gain.setTargetAtTime(0, t, 0.12); for (const n of k.nodes) n.stop(t + 0.7); } catch (e) { /* gone already */ }
      }
      return;
    }
    const t = sound.ctx.currentTime;
    if (!sound.car) {
      const ctx = sound.ctx, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(),
        ng = ctx.createGain(), g = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      o1.type = "sawtooth"; o2.type = "triangle";
      lp.type = "lowpass"; lp.Q.value = 0.8;
      n.buffer = hissBuffer(); n.loop = true;
      bp.type = "bandpass"; bp.Q.value = 0.6;
      g.gain.value = 0; ng.gain.value = 0;
      o1.connect(lp); o2.connect(lp); lp.connect(g);
      n.connect(bp).connect(ng).connect(g);
      if (pan) g.connect(pan).connect(sound.out); else g.connect(sound.out);
      o1.start(); o2.start(); n.start();
      sound.car = { ctx, o1, o2, lp, bp, ng, g, pan, nodes: [o1, o2, n] };
    }
    const k = sound.car, u = Math.min(v, 1.2);
    k.o1.frequency.setTargetAtTime(46 + 58 * u, t, 0.08);
    k.o2.frequency.setTargetAtTime((46 + 58 * u) * 2.01, t, 0.08);
    k.lp.frequency.setTargetAtTime(260 + 700 * u, t, 0.08);
    k.bp.frequency.setTargetAtTime(700 + 900 * u, t, 0.08);
    k.ng.gain.setTargetAtTime(0.25 + 0.5 * u, t, 0.08);
    k.g.gain.setTargetAtTime(0.05 + 0.075 * u, t, 0.1);
    if (k.pan) k.pan.pan.setTargetAtTime(clamp(x * 2 - 1, -0.9, 0.9), t, 0.1);
  }
  if (soundBtn) {
    soundBtn.hidden = false;
    soundBtn.addEventListener("click", () => {
      const justWoken = performance.now() - sound.wokeAt < 900;            // this very click woke it: it stays on
      if (sound.on && (heard() || !justWoken) && sound.ctx) { sound.on = false; carSound(0); for (const who2 of [c]) if (who2.sounds) who2.sounds.hush(0, 0.08); }
      else { sound.on = true; soundWake(); }
      try { sessionStorage.setItem("curl-sound", sound.on ? "on" : "off"); } catch (e) { /* no storage */ }
      soundShow();
      setTimeout(() => { soundShow(); sfx("plip", 0.7); }, 160);
    }, on);
    soundShow();
  }
  for (const [sel, name, gain] of [[".theme-btn", "plip", 0.6], [".menu-btn", "pip_1", 0.6], [".again", "ding", 0.6]]) {
    const el = document.querySelector(sel);
    if (el) el.addEventListener("click", () => sfx(name, gain), on);
  }

  // her stage: her own framing on a square canvas, with room above her (for a balloon and her marks), where her height
  // is SPAN of the canvas; the canvas is made as big as she is where she stands, its buffer never over CAP pixels a
  // side on computers (less while she is big: her hello from the corner), 1024 on phones
  const stage = new Stage(canvas, { background: "navy", controls: false });
  const ROOM = { tall: 2.15, aim: 0.78 };
  stage._place = function () {
    const Hh = this.H;
    const tall = Math.max(ROOM.tall * Hh, (1.5 * Hh) / this.camera.aspect);
    const distance = tall / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.aim = new THREE.Vector3(0, ROOM.aim * Hh, 0);
    this.camera.position.copy(this.aim).addScaledVector(this.view, distance);
    this.camera.lookAt(this.aim);
  };
  let S = 0, SPAN = 0.46, FX = 0.5, FY = 0.8, CAP = 1600;
  const ROOMY = { tall: 2.15, aim: 0.78 }, TIGHT = { tall: 1.4, aim: 0.62 };
  function frameFor(r) {                                                   // a new framing: where her feet and head now fall
    ROOM.tall = r.tall; ROOM.aim = r.aim;
    stage.resize();
    stage.camera.updateMatrixWorld();
    const f = new THREE.Vector3(0, 0, 0).project(stage.camera), h = new THREE.Vector3(0, c.height, 0).project(stage.camera);
    FX = (f.x + 1) / 2; FY = (1 - f.y) / 2; SPAN = FY - (1 - h.y) / 2;
    S = 0;                                                                 // the next sizeFor() makes the canvas again
  }
  function sizeFor(tall, growOnly = false) {
    const s = Math.ceil(tall / SPAN);
    if (Math.abs(s - S) < 2 || (growOnly && s <= S)) return;
    S = s;
    canvas.style.width = canvas.style.height = S + "px";
    stage.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, (WIDE.matches ? CAP : 1024) / S));
    if (stage.companion) stage.resize();
  }

  // ---------------------------------------------------------------- her name: where each letter's ink is
  // The page gives each letter's box (its advance); where its ink is comes from the font itself.
  const ink = document.createElement("canvas").getContext("2d");
  let G = [], base = 0, fs = 200, T = 100;
  const spots = { l: {}, r: {}, C: {}, u: {}, cave: {}, floor: {} };
  const cast = { ready: false, failed: false, shown: false, visible: true, quick: false, members: [] };   // her friends
  let popsBegun = false;                                                   // the ones who pop up are being made (once)
  // the framing of her friends' canvas down the page: roomy, with all of her in it (her glow fades out before its edge)
  const POP_ROOMY = { tall: 2.1, aim: 0.7 };
  const pops = { ready: false, anchors: [], who: {}, cur: null, want: null, wantAt: 0, state: "hidden", t0: 0, k: 0, from: 0, next: 0,
    S: 0, SPAN: 0.66, FX: 0.5, FY: 0.8, tall: 120, x: 0, edge: 0, look: { x: 0, y: 0 }, yaw: 0, cv: null, st: null, layer: null, ext: null,
    room: POP_ROOMY, top: false, ratio: 0, fine: 1, frames: 0, late: 0, lastT: 0, busy: false, failed: false, go: false };   // her friends down the page
  // Her curl by day. Her light is turned to a deep blue by day by turning her whole drawing's colours (play.css),
  // but the end of her curl is so bright that it stayed a pale neon whatever its colour (Divya, 8 Dec: "for each
  // Curl character the head curl is in neon: change that as well"). So by day her model's own light is made deeper
  // and its curl less bright (the numbers her pearl is drawn with: companion.js, pearlMaterial), for all of them;
  // at night they are J's again.
  function lookOf(m) {
    const p = m && m.pearl;
    if (!p || !p.uGlow) return;
    const glass = m.screen && m.screen.material;                           // her face: its light too (denim is not a bright colour)
    if (!p.night) p.night = { glow: p.uGlow.value.clone(), tint: p.uTint.value.clone(), tip: p.uTip.value.y, star: p.uStar.value.clone(), face: glass ? glass.emissiveIntensity : 1 };
    if (glass) glass.emissiveIntensity = p.night.face * (root.dataset.theme === "day" ? 0.8 : 1);
    if (root.dataset.theme === "day") {
      p.uGlow.value.setRGB(0.0, 0.72, 0.8);                                // (a sea green here: the page turns it to the deep blue: play.css)
      p.uTint.value.setRGB(0.0, 0.5, 0.58);
      p.uStar.value.setRGB(0.1, 0.8, 0.9);
      p.uTip.value.y = p.night.tip * 0.42;
    } else {
      p.uGlow.value.copy(p.night.glow); p.uTint.value.copy(p.night.tint); p.uStar.value.copy(p.night.star); p.uTip.value.y = p.night.tip;
    }
  }
  // the peach of Zip's skating shoes. By day the page turns the colours of every drawing (play.css: towards blue, and
  // stronger), which made peach a yellow: by day the paint is a soft pink that the page turns into the same peach.
  const skateMats = [];
  function skateLook() {
    const day = root.dataset.theme === "day";
    for (const p of skateMats) {
      if (day) { p.color.setHSL(297 / 360, 0.5, 0.6); p.emissive.setHSL(297 / 360, 0.5, 0.3); }
      else { p.color.setHex(0xff3d6e); p.emissive.setHex(0xff2a5c); }
    }
  }
  const themeWatch = new MutationObserver(() => { for (const m of [c, ...cast.members.map((q) => q.c), ...Object.values(pops.who).map((q) => q.c)]) lookOf(m); skateLook(); });
  themeWatch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  bye.signal.addEventListener("abort", () => themeWatch.disconnect());
  lookOf(c);
  let KX = 1;                                                              // how much wider each letter is drawn than its font has it
  const ghosts = letters.map((el) => {                                     // the letters' outlines, where each will land (play.css)
    const g = document.createElement("span");
    g.className = "ghost";
    g.textContent = el.dataset.ch;
    g.setAttribute("aria-hidden", "true");
    word.appendChild(g);
    return g;
  });
  function measureName() {
    const cs = getComputedStyle(letters[0]);
    fs = parseFloat(cs.fontSize) || 200;
    ink.font = `${cs.fontWeight} ${fs}px ${NAME_FONT}`;
    if ("fontStretch" in ink) ink.fontStretch = "expanded";             // 125%, as play.css sets
    // Her name fills the window from side to side (Divya: "fit the letters to the screen, increase its length"). The
    // font is at its widest already, so each letter is drawn wider still (KX, 1.4 at most; play.css draws it so),
    // with room made for it at its sides.
    const natural = letters.reduce((sum, el) => sum + el.offsetWidth, 0);
    KX = clamp((innerWidth * (WIDE.matches ? 0.86 : 0.9)) / natural, 1, 1.4);
    word.style.setProperty("--kx", KX.toFixed(4));
    for (const el of letters) el.style.marginInline = ((el.offsetWidth * (KX - 1)) / 2).toFixed(1) + "px";
    letters.forEach((el, i) => { const g = ghosts[i]; g.style.left = el.offsetLeft + "px"; g.style.top = el.offsetTop + "px"; g.style.width = el.offsetWidth + "px"; });
    const w = docRect(word);
    base = w.top + probe.offsetTop;
    G = letters.map((el) => {
      const m = ink.measureText(el.dataset.ch), x = w.left + el.offsetLeft, mid = x + el.offsetWidth / 2;
      const left = mid + (x - m.actualBoundingBoxLeft - mid) * KX, right = mid + (x + m.actualBoundingBoxRight - mid) * KX;
      return { left, right, top: base - m.actualBoundingBoxAscent, cx: (left + right) / 2 };
    });
    {                                                                      // the u's ramp: where the font's u has its ink, in the letter's own (unwidened) box
      const el = letters[1], m = ink.measureText("u");
      el.style.setProperty("--ux", (0.2 * fs - m.actualBoundingBoxLeft).toFixed(1) + "px");   // (its coloured face begins .2em before the letter: play.css)
      el.style.setProperty("--uy", (probe.offsetTop - el.offsetTop - m.actualBoundingBoxAscent).toFixed(1) + "px");
      el.style.setProperty("--uw", (m.actualBoundingBoxLeft + m.actualBoundingBoxRight).toFixed(1) + "px");
      el.style.setProperty("--uh", m.actualBoundingBoxAscent.toFixed(1) + "px");
      if (!el.style.getPropertyValue("--um")) el.style.setProperty("--um", rampMask());
      word.classList.add("ramp");
      const soft = document.querySelector("#curl-smooth feGaussianBlur");   // how round the letters' corners are: by their size
      // (only the very corners: Divya, 9 Dec, of a fuller rounding, fs * 0.028: "the font looks very bad: I asked
      // for a minute corner-edge smoothing". The cut is made as steep as keeps the edges one pixel soft.)
      const sd = Math.max(1.2, fs * 0.007), k = Math.max(3, 2.2 * sd), cut = document.querySelector("#curl-smooth feColorMatrix");
      if (soft) soft.setAttribute("stdDeviation", sd.toFixed(2));
      if (cut) cut.setAttribute("values", `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${k.toFixed(2)} ${(-(k - 1) / 2).toFixed(2)}`);
    }
    T = clamp(fs * 0.37, 60, 190);                                        // her height on her name (it is big: she is a third of a letter)
    const [C, u, r, l] = G;
    const edge = Math.min(innerWidth, docRect(main).right) - T * 0.6;
    Object.assign(spots.l, { x: l.cx, y: l.top, tall: T, letter: 3 });
    Object.assign(spots.r, { x: lerp(r.left, r.right, 0.34), y: r.top, tall: T, letter: 2 });
    Object.assign(spots.C, { x: lerp(C.left, C.right, 0.47), y: C.top, tall: T, letter: 0 });
    // inside the u, as in a cup (behind it: its sides and foot hide her), and inside the C, as in a little cave
    Object.assign(spots.u, { x: u.cx, y: base - fs * 0.17, tall: T * 0.84, letter: 1, behind: true });
    Object.assign(spots.cave, { x: lerp(C.left, C.right, 0.5), y: base - fs * 0.17, tall: T * 0.9, letter: 0, behind: true });
    // on the floor beside her name
    Object.assign(spots.floor, { x: Math.min(l.right + T * 0.75, edge), y: base, tall: T, letter: -1 });
  }

  // her places: the top (where she is on her name, while the show goes on), then one for each part
  let perches = [], at = null, move = null, mode = "drop";
  const top = { id: "top", spot: "l", x: 0, y: 0, tall: 0, s: 40 };
  function setTop(name) {
    const p = spots[name];
    top.spot = name; top.x = p.x; top.y = p.y; top.tall = p.tall;
  }
  function firstLine(h) {
    const range = document.createRange();
    range.selectNodeContents(h);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0);
    if (!rects.length) return null;
    const t = rects[0].top, line = rects.filter((r) => Math.abs(r.top - t) < 4);
    return { left: Math.min(...line.map((r) => r.left)) + scrollX, right: Math.max(...line.map((r) => r.right)) + scrollX, top: t + scrollY };
  }
  function measure() {
    measureName();
    setTop(top.spot);
    // she stays on her name (no more riding the scroll down the page, as on index.html: Divya, 7 Dec, "it is not a
    // smooth fall, I don't like it"); down the page, her friends pop up from behind its pictures instead
    perches = [top];
    const same = (p) => p && (perches.find((q) => q.id === p.id) || perches[0]);
    if (at && at !== top) at = same(at);
    if (move && move.to && move.to !== top && move.kind !== "path") move.to = same(move.to);
    if (at && at !== top && !move && mode === "perched") sizeFor(at.tall);
    if (typeof castLayout === "function" && cast.members.length) castLayout();
    if (typeof popMeasure === "function" && pops.ready) popMeasure();
  }

  // following the scroll (as curl3d.js): between two places, where she is comes from how far the page has scrolled
  // from the first place reaching the line (LINE of the window down) to the next one reaching it; her feet ride the
  // line and she hops once for every stretch of scrolling, landing on each place just as it reaches the line
  const LINE = 0.6;
  const hopPx = () => (WIDE.matches ? 240 : 190);
  const lastPlace = () => perches[perches.length - 1];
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
  function nearestInView(x, y) {
    const Hh = innerHeight;
    let best = null, bd = Infinity;
    for (const p of perches) {
      const sy = p.y - scrollY;
      if (sy < p.tall * 0.6 || sy > Hh * 0.97) continue;
      const d = Math.abs(sy - y) + 0.35 * Math.abs(p.x - x);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  // her body: feet (squash, lean) > spin (about her middle, for rolling) > facing > her model
  const her = new THREE.Group(), spin = new THREE.Group(), turn = new THREE.Group();
  stage.scene.add(her);
  her.add(spin);
  spin.add(turn);
  measure();
  sizeFor(top.tall);
  stage.add(c);
  turn.add(c.root);                                                        // after add(), which puts her in the scene
  const H = c.height, MID = 0.45 * H;
  spin.position.y = MID;
  turn.position.y = -MID;
  const floor = stage.floor, shadow = floor.material.opacity;
  {                                                                        // where her feet and head fall on the canvas
    stage.camera.updateMatrixWorld();
    const f = new THREE.Vector3(0, 0, 0).project(stage.camera), h = new THREE.Vector3(0, c.height, 0).project(stage.camera);
    FX = (f.x + 1) / 2; FY = (1 - f.y) / 2; SPAN = FY - (1 - h.y) / 2;
  }
  measure();
  sizeFor(top.tall);

  // her faces: drawn ahead, one at a time, while she stands still (the first drawing of each is slow)
  const warm = [];
  {
    const first = ["content", "happy", "look_right", "look_left", "joy", "surprised", "giggle", "excited", "love", "wink", "pleased", "dizzy", "asleep"], all = Object.entries(faces.faces || {});
    const rank = (n) => (first.includes(n) ? first.indexOf(n) : first.length);
    all.sort((a, b) => rank(a[0]) - rank(b[0]));                           // in the order above, then the rest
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

  // ---------------------------------------------------------------- her name gives under her
  // each letter is a spring: pressed down and squashed when she lands on it, rocked when she bumps into it
  // (and each can be carried: in someone's hands it is cx, cy from its place, turned by rot about a point piv over
  // its foot: how her name arrives, below)
  const springs = letters.map((el) => ({ el, y: 0, vy: 0, s: 0, vs: 0, r: 0, vr: 0, on: false, ready: false, carried: false, cx: 0, cy: 0, rot: 0, piv: 0 }));
  for (const p of springs) {
    const done = () => { if (!p.ready) { p.ready = true; p.el.style.animation = "none"; } };   // its arrival (play.css) is over
    p.el.addEventListener("animationend", done, { once: true, signal: bye.signal });
    setTimeout(done, 1600);
  }
  function kick(i, y = 0, s = 0, r = 0) {
    const p = springs[i];
    if (!p || !p.ready) return;
    p.vy += y * fs; p.vs += s; p.vr += r; p.on = true;
  }
  function letterDraw(p) {
    let t = "";
    if (p.carried) {
      t = `translate(${p.cx.toFixed(1)}px, ${(p.cy + p.y).toFixed(1)}px) `;
      if (p.rot) t += `translateY(${(-p.piv).toFixed(1)}px) rotate(${p.rot.toFixed(4)}rad) translateY(${p.piv.toFixed(1)}px) `;
    } else if (p.y) t = `translateY(${p.y.toFixed(2)}px) `;
    p.el.style.transform = t + `rotate(${p.r.toFixed(4)}rad) scale(${((1 + 0.6 * p.s) * KX).toFixed(4)},${(1 - p.s).toFixed(4)})`;   // (KX: drawn wider, as play.css has it at rest)
  }
  function springStep(dt) {
    for (const p of springs) {
      if (p.on) {
        for (let n = 0, h = dt / 2; n < 2; n++) {
          p.vy += (-260 * p.y - 12 * p.vy) * h; p.y += p.vy * h;
          p.vs += (-300 * p.s - 11 * p.vs) * h; p.s += p.vs * h;
          p.vr += (-220 * p.r - 8 * p.vr) * h; p.r += p.vr * h;
        }
        if (Math.abs(p.y) < 0.05 && Math.abs(p.vy) < 0.5 && Math.abs(p.s) < 2e-4 && Math.abs(p.vs) < 0.01 && Math.abs(p.r) < 2e-4 && Math.abs(p.vr) < 0.01) {
          p.y = p.vy = p.s = p.vs = p.r = p.vr = 0;
          p.on = false;
        }
      }
      if (p.on || p.carried) letterDraw(p);
      else if (p.el.style.transform) p.el.style.transform = "";
    }
  }
  // how far down the top of a letter has gone just now (she stands on it, so she goes with it)
  function give(i) {
    const p = springs[i];
    return p && p.on ? p.y + (base - G[i].top) * p.s : 0;
  }

  // her state: `mode` is drop, leap, perched (standing on a place) or follow (riding the scroll); `move` is the timed
  // move under way; at the top, `onSpot` says she stands on her spot of her name (and goes with the letter under her)
  let squash = 0, squashV = 0, yaw = 0, yawWant = 0, pointerAt = -1e9, mx = 0, my = 0, lean = 0, leanWant = 0;
  const look = { x: 0, y: 0 };
  let nextIdle = 0, doLater = null, onSpot = false, behind = false, yawHold = false, doorLine = null;
  let hopT = 0, standing = false, standT = 1, restAt = 0, lastS = scrollY, lastMove = -1e9, dir = 1, fadeIn = 0, fitAt = 0;
  let sS = scrollY, warmAt = 0, canvasCut = 0;
  const vel = { x: 0, y: 0, tall: 0 };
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
  const peakFor = (p) => (p.y < cur.y ? Math.abs(p.y - cur.y) / 2 : 0) + 0.3 * Math.max(cur.tall, p.tall);
  function leap(kind, p, now, dur) {
    const [up, down] = AIR[kind];
    const ts = (down - up) / c.fps / (dur / 1000);
    const a = c.actions[kind];
    if (c.current === kind && a && a.paused) { a.paused = false; a.time = 0; }
    else c.play(kind);
    if (c.actions[kind]) c.actions[kind].timeScale = ts;
    const tall = Math.max(cur.tall, p.tall);
    move = { kind, from: { ...cur }, to: p, t0: now + (up / c.fps / ts) * 1000, dur, peak: kind === "hop" ? 0.45 * cur.tall : peakFor(p) };
    sizeFor(tall, true);
  }
  function leapTo(p, now) {
    const dist = Math.hypot(p.x - cur.x, p.y - cur.y);
    leap("jump", p, now, clamp(600 + dist * 0.35, 650, 1200));
    yawWant = clamp((p.x - cur.x) / 300, -0.6, 0.6);
    mode = "leap";
    at = p;
  }
  let placed = "page";
  function place(where) {
    if (where === placed) return;
    cur.y += where === "window" ? -scrollY : scrollY;
    placed = where;
    hit.hidden = where === "window";
  }
  function arrive(p, now, bump = 0.7) {
    place("page");
    mode = "perched";
    at = p;
    squash = Math.max(squash, bump); squashV = 0;
    fitAt = now + 1200;
    letGo(c.info.start);
    if (p === top) {                                                       // back on her name: the show goes on
      onSpot = true;
      kick(spots[top.spot].letter, 0.45, 1.1);
      sizeFor(top.tall);
      startShow();
      return;
    }
    doLater = { from: now + 300, until: now + 4000, what: DOES[p.id] || ["hello"] };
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
  function holdJump(t) {
    const a = c.actions.jump;
    if (!a) return;
    if (c.current !== "jump") c.play("jump");
    a.paused = true;
    a.time = (AIR.jump[0] + (AIR.jump[1] - AIR.jump[0]) * t) / c.fps;
  }
  function letGo(name) {
    const a = c.actions.jump;
    if (a && a.paused) { a.paused = false; c.play(name); return true; }
    return false;
  }
  function setLayer(b) {                                                   // behind her name (in the u or the C), or in front
    if (b === behind) return;
    behind = b;
    layer.classList.toggle("behind", b);
  }

  // ---------------------------------------------------------------- her friends on her name
  // Three more of her live on her name, each her own person, dressed from J's wardrobe (wear/, his pieces and his
  // wear.js, unchanged) and with her own ways:
  //   Dash, on the C: a cap worn backwards and a varsity jacket. She drove the C in. Cool: a nod, a wink.
  //   Bop, in the u: headphones. She rolled the u in. All music: she dances, she giggles.
  //   Zip, on the r: roller skates and a headband. She pushed the r in. Never still: she glides, hops, spins.
  // (Curl herself, on the l, came down with it under her balloon.)
  // Each has a small canvas of her own, in the page (so it scrolls with her name), drawn with no lens (an
  // orthographic camera from Curl's own side), so a pixel of the page is a pixel of the canvas. Her canvas is moved as
  // a whole (and turned, when she rolls) to take her across the page: bringing her letter in, jumping up onto it.
  // Where each lives (Divya, 9 Dec: "in the C letter's curve I want the Curl character to wave hands. I want skating
  // Curl to skate from left to right in the U letter. R letter, right side, bottom, next to the letter: I want music
  // Curl to lie one side to the R letter"): Dash inside the round of the C, waving; Zip in the cup of the u, skating
  // from side to side on its round floor; Bop on the floor at the r's foot, on its right, lying back against it with
  // her music. (Before, each stood on top of her letter: Dash on the C, Bop on the u, Zip on the r.) Zip brings the
  // u now and Bop the r: each brings the letter she lives at.
  // Then, the same day (Divya: "in the U letter I want Curl to go from the top left of the U and then skate down and
  // then go to the right ... like a skater's curve; the C letter's Curl to pop up from the left side with half her
  // body, slanting, bending, and waving her hand; for the R it looks like Curl is sleeping: make it stand straight
  // and vibing to the music; all the Curls the same size as the balloon Curl"): Dash leans out from behind the C at
  // its left side, half of her, slanting, waving; Zip skates the u as a ramp, from the top of its left side down
  // through its cup and up to the top of its right side, and back; Bop stands at the r's foot, on its right,
  // dancing to her music; and all three are as tall as Curl on the l.
  const FRIENDS = [
    { id: "dash", spot: "C", letter: 0, base: "idle", mood: "pleased", look: [{ id: "hat_capback" }, { id: "top_varsity" }], every: [2600, 4400] },
    { id: "zip", spot: "u", letter: 1, base: "idle", mood: "excited", look: [{ id: "headband_curl" }], every: [4200, 7000] },
    { id: "bop", spot: "r", letter: 2, base: "listen", mood: "joy", look: [{ id: "headphones_black" }], every: [2400, 3800] },
  ];
  const FRIEND = 1;                                                        // their height, as a share of hers: the same (Divya, 9 Dec)
  const who = {};                                                          // each of them, by her name
  // The inside of each letter, from the font's own drawing (the page knows only each letter's box): the round of the
  // C at the column Dash stands in (its top and its floor), the cup of the u (its sides and its floor), the r's stem
  // (its right edge). As shares of each letter's ink box, measured once on a small drawing of it.
  let INSIDE = null;
  function insideOf() {
    if (INSIDE) return INSIDE;
    const px = 200, W = 560, Hh = 340, x0 = 80, y0 = 250, cv = document.createElement("canvas");
    cv.width = W; cv.height = Hh;
    const g = cv.getContext("2d", { willReadFrequently: true });
    const read = (ch) => {
      g.clearRect(0, 0, W, Hh);
      g.font = `${NAME_WEIGHT} ${px}px ${NAME_FONT}`;
      if ("fontStretch" in g) g.fontStretch = "expanded";
      g.fillStyle = "#000";
      g.fillText(ch, x0, y0);
      const m = g.measureText(ch), d = g.getImageData(0, 0, W, Hh).data;
      const L = x0 - m.actualBoundingBoxLeft, R = x0 + m.actualBoundingBoxRight, Tp = y0 - m.actualBoundingBoxAscent;
      return { L, R, Tp, w: R - L, h: y0 - Tp, ink: (x, y) => x >= 0 && x < W && y >= 0 && y < Hh && d[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 128 };
    };
    const out = { C: { at: 0.6, top: 0.3, foot: 0.72, edge: 0.3 }, u: { left: 0.32, right: 0.68, foot: 0.73 }, r: { stem: 0.48 } };   // (about right, if the drawing cannot be read)
    try {
      {                                                                    // C: down the column she stands in: its upper arm, the round, its lower arm
        const s = read("C"), x = s.L + out.C.at * s.w;
        let y = s.Tp - 4;
        while (y < y0 && !s.ink(x, y)) y++;
        while (y < y0 && s.ink(x, y)) y++;
        const a = y;
        while (y < y0 && !s.ink(x, y)) y++;
        if (y > a + 8 && y < y0) { out.C.top = (a - s.Tp) / s.h; out.C.foot = (y - s.Tp) / s.h; }
        const yr = (a + y) / 2;                                             // and the left side of its round, half way up it: Dash leans out from behind there
        let xe = s.L - 4;
        while (xe < s.R && !s.ink(xe, yr)) xe++;
        while (xe < s.R && s.ink(xe, yr)) xe++;
        if (xe < s.L + 0.6 * s.w) out.C.edge = (xe - s.L) / s.w;
      }
      {                                                                    // u: down its middle to the cup's floor; from its middle out to the cup's sides
        const s = read("u"), xm = (s.L + s.R) / 2, yr = s.Tp + 0.3 * s.h;
        let y = s.Tp + 2, a = xm, b = xm;
        while (y < y0 && !s.ink(xm, y)) y++;
        while (a > s.L && !s.ink(a, yr)) a--;
        while (b < s.R && !s.ink(b, yr)) b++;
        if (y < y0 - 4 && b - a > 8) { out.u.foot = (y - s.Tp) / s.h; out.u.left = (a - s.L) / s.w; out.u.right = (b - s.L) / s.w; }
      }
      {                                                                    // r: along its foot, to the end of its stem
        const s = read("r"), yr = y0 - 0.1 * s.h;
        let x = s.L - 2;
        while (x < s.R && !s.ink(x, yr)) x++;
        while (x < s.R + 4 && s.ink(x, yr)) x++;
        if (x > s.L + 8) out.r.stem = (x - s.L) / s.w;
      }
    } catch (e) { /* the shares above */ }
    out.u = { left: RAMP.L, right: 1 - RAMP.L, foot: RAMP.F };             // (the u is the ramp now, not the font's)
    INSIDE = out;
    return out;
  }
  const LEAN = 0.6;                                                        // how far Dash slants as she leans out from behind the C (a turn of her whole drawing: her head up and to the right)
  // where a friend's feet are (page), how tall she is, how high her floor is over the foot of her letter (she goes
  // with it when it gives; -1: not at all), how she is turned, whether she is behind her name, and Zip's ramp
  function friendSpot(F) {
    const I = insideOf(), size = T * FRIEND;
    if (F.spot === "u") {
      // the u as a skater's ramp: from the top of its left side (where she stands to begin with) down through its cup
      // and up to the top of its right side. pipe: how far across, and how far down
      const g = G[1], w = g.right - g.left, h = base - g.top, a = g.left + (I.u.left * w) / 2, b = g.left + ((1 + I.u.right) * w) / 2, foot = g.top + I.u.foot * h;
      return { x: a, y: g.top, size, up: h, lie: 0, behind: false, pipe: { across: b - a, down: foot - g.top } };
    }
    if (F.spot === "r") {                                                  // on the floor at the r's foot, on its right, under its arm: standing, to her music
      const g = G[2], stem = g.left + I.r.stem * (g.right - g.left);
      return { x: (stem + G[3].left) / 2, y: base, size, up: -1, lie: 0, behind: false, pipe: null };
    }
    // behind the C, leaning out into its round from its left side (Divya, 9 Dec, with a picture: the left of the
    // round circled, "this place I want the hi Curl"): her middle at the round's left edge, below its middle, so that
    // the upper half of her is seen inside the round, slanting up and to the right (her feet as if she stood: she is
    // turned about her middle)
    const g = G[0], w = g.right - g.left, h = base - g.top, ex = g.left + I.C.edge * w, top = g.top + I.C.top * h, foot = g.top + I.C.foot * h;
    return { x: ex + size * 0.4, y: lerp(top, foot, 0.62) + size * 0.45, size, up: -1, lie: LEAN, behind: true, pipe: null, hide: -(I.C.edge * w / 2 + size * 0.4) };   // (hide: how far to her left she is all behind the C's left side)
  }
  // Each is her own person (Divya: "each Curl on the letters should show a different emotion, character, behaviour"):
  //   Dash, the cool one, in the round of the C: a quiet smile always (mood), and she waves, again and again
  //   (Divya, 9 Dec); a wink, a nod between.
  //   Bop, the happy one, lying back against the r: eyes shut with joy over her music; a giggle, a little dance
  //   where she lies.
  //   Zip, the lively one, in the cup of the u: wide-eyed, never still: skating from side to side, hopping, turning.
  //   (Curl, the loving one, on the l: hearts, a wave to the others, shy now and then; see the show.)
  // idle: what she does now and then; poke: when she or her letter is clicked; guest: when someone comes by; cheer:
  // when there is something to cheer; show: her moment, when her letter is down and she is on it.
  const spinOf = (m) => { m.spin = performance.now(); };                   // Zip's turn on her skates
  const NATURE = {
    dash: {
      idle(m, r) { if (r < 0.7) m.c.play("hello"); else if (r < 0.86) m.c.showFace("wink", 1.6); else m.c.play("nod"); },
      poke(m) { if (!m.c.busy) m.c.play("boing"); else m.c.showFace("wink", 1.2); },
      guest(m) { m.c.play("hello"); },
      cheer(m) { m.c.play(m.c.actions.tada ? "tada" : "hello"); },
      show(m) { later(m, 0.25, () => m.c.play("hello")); later(m, 2.0, () => m.c.showFace("wink", 1.4)); },
    },
    bop: {
      idle(m, r) { if (r < 0.8) m.c.aside("dance", 3.6); else m.c.aside("giggle", 1.3); },   // (vibing to her music, nearly all the time: Divya, 9 Dec)
      poke(m) { m.c.showFace("surprised", 0.7); later(m, 0.5, () => m.c.aside("dance", 2.6)); },
      guest(m) { m.c.aside("giggle", 1.2); },
      cheer(m) { m.c.aside("dance", 2.8); },
      show(m) { later(m, 0.2, () => { m.c.play(m.base); }); later(m, 0.5, () => m.c.aside("dance", 3.2)); },
    },
    zip: {
      // (no hops and no turns of her own while she skates: on the ramp they looked like jumps. Only her face.)
      idle(m, r) { m.c.showFace(r < 0.5 ? "joy" : r < 0.8 ? "happy" : "wink", 1.6); },
      poke(m) { m.c.showFace("surprised", 0.8); later(m, 0.6, () => m.c.showFace("joy", 1.4)); },
      guest(m) { m.c.showFace("happy", 1.5); },
      cheer(m) { m.c.showFace("joy", 1.8); },
      show(m) { later(m, 0.3, () => m.c.showFace("joy", 1.8)); },
    },
  };
  let blobTex = null;
  async function addFriend(F, buf, moves) {
    const cv = document.createElement("canvas");
    cv.className = "cast";
    cv.setAttribute("aria-hidden", "true");
    cv.style.visibility = "hidden";
    word.parentElement.appendChild(cv);
    cv.style.width = cv.style.height = "64px";                             // (its size comes with castLayout())
    const st = new Stage(cv, { background: "navy", controls: false });
    st.renderer.shadowMap.enabled = false;                                 // she has a soft shadow of her own
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 20);
    st.camera = cam;                                                       // before add(): her marks and the picture use it
    st.ppu = 400;                                                          // canvas pixels for one unit of her world
    st._place = function () {
      const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1, u = 1 / this.ppu;
      cam.left = (-w / 2) * u; cam.right = (w / 2) * u; cam.top = (h / 2) * u; cam.bottom = (-h / 2) * u;
      cam.position.copy(this.view).multiplyScalar(5 * H);
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
    };
    const gltf = await loader.parseAsync(buf.slice(0), FOLDER);
    const ear = { loudUntil: 0 };                                          // once her name is whole she is heard only for a moment after a click on her
    const m2 = new Companion(gltf, info, faces, marks, voice(0.6, ["dance", "servo_up", "servo_down", "servo_tick", "snore"], () => !arriving() && performance.now() > ear.loudUntil), FOLDER);   // her noises, quieter, and no tune
    m2.face.cache = c.face.cache;                                          // her faces, drawn once for all of them
    if (tada && tada.animations[0]) bind(m2, tada.animations[0].clone(), "tada", [[0, "joy"]]);
    if (F.id === "zip" && moves.huff) bind(m2, moves.huff.clone(), "huff", [[0, "focused"]]);
    st.add(m2);
    st.floor.visible = false;
    const holder = new THREE.Group(), turn = new THREE.Group();
    holder.add(turn);
    turn.add(m2.root);
    st.scene.add(holder);
    if (!blobTex) blobTex = glowTexture();
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.95 * H, 0.95 * H), new THREE.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.003 * H;
    holder.add(blob);
    const w = new Wardrobe(m2, "./wear/");
    await w.show(F.look);
    if (F.id === "zip") {
      // Her skating shoes, made here (Divya, 9 Dec, with a picture of a quad roller skate: "look like a skating
      // shoe: the wheels a little visible, the shoe higher"; then "design the skating shoe better"). J's skates
      // are too small to read at her size on this page, so Zip wears a pair drawn for it: a dark boot with a dark
      // cuff, a toe cap and a strap in her cyan, a dark plate, and four big cyan wheels with pale hubs, a toe stop
      // in front. Each is tied to one of her foot bones, as J's stiff pieces are (wear.js), so it steps with her
      // foot; and she is lifted by the height of the wheels under her (LIFT, in her model's own units).
      const BIG = 1.5, R = 0.0115, LIFT = 0.022 * BIG;                      // (BIG: drawn half as big again as a shoe her foot's size, so that it is seen)
      let skel = null;
      m2.root.traverse((o) => { if (!skel && o.isSkinnedMesh && o.skeleton) skel = o.skeleton; });
      const paint = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...more });
      const white = paint(0xf4f7f9), dark = paint(0x15181d, { roughness: 0.7 }), hers = paint(0xff3d6e, { roughness: 0.35, emissive: 0xff2a5c, emissiveIntensity: 0.55 });   // a neon pink-red, near the pink of J's own skates' wheels (Divya, 9 Dec, of a peach: "like neon peach or red: some colour you gave earlier is preferred")   // peach (Divya, 9 Dec: "this shoe looks pretty: change the colour to peach"); it was her cyan, 0x19cdf6
      skateMats.push(hers);
      skateLook();
      const wheelG = new THREE.CylinderGeometry(R, R, 0.009, 24), hubG = new THREE.CylinderGeometry(R * 0.45, R * 0.45, 0.0098, 16), truckG = new THREE.BoxGeometry(0.02, 0.006, 0.006);
      wheelG.rotateZ(Math.PI / 2); hubG.rotateZ(Math.PI / 2);
      const plateG = new THREE.BoxGeometry(0.021, 0.004, 0.054), ballG = new THREE.SphereGeometry(1, 24, 16), cuffG = new THREE.CylinderGeometry(0.0138, 0.0125, 0.02, 20);
      const strapG = new THREE.BoxGeometry(0.032, 0.0055, 0.009), stopG = new THREE.CylinderGeometry(0.0045, 0.0055, 0.007, 14);
      let worn = 0;
      if (skel) for (const [name, sx] of [["foot_L", 1], ["foot_R", -1]]) {
        const bone = m2.bones[name], bi = skel.bones.indexOf(bone);
        if (!bone || bi < 0) continue;
        const g = new THREE.Group(), put = (geo, mat, x, y, z, scale = null, rx = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (scale) o.scale.set(...scale); o.rotation.x = rx; o.frustumCulled = false; g.add(o); };
        for (const z of [-0.016, 0.02]) {
          put(truckG, dark, 0, R, z);
          for (const x of [-0.0125, 0.0125]) { put(wheelG, hers, x, R, z); put(hubG, white, x, R, z); }
        }
        put(plateG, dark, 0, 2 * R + 0.001, 0.002);
        put(ballG, dark, 0, 0.036, 0.003, [0.0155, 0.0125, 0.03]);          // the boot: dark, so that it stands off her white
        put(ballG, hers, 0, 0.0335, 0.022, [0.0138, 0.0095, 0.0125]);       // its toe cap
        put(cuffG, dark, 0, 0.052, -0.008);                                  // its cuff, up her ankle
        put(strapG, hers, 0, 0.0465, 0.005, null, -0.5);                     // its strap
        put(stopG, hers, 0, 0.012, 0.036, null, 0.5);                        // its toe stop
        g.scale.setScalar(BIG);
        g.position.set(sx * 0.0414 * 1.12, -LIFT, 0.003);                          // where her foot is in her file, the wheels under it
        g.updateMatrix();
        g.matrix.premultiply(skel.boneInverses[bi]);
        g.matrix.decompose(g.position, g.quaternion, g.scale);
        bone.add(g);
        worn++;
      }
      if (worn) turn.position.y = LIFT * m2.root.scale.y;
    }
    m2.kept = F.mood;                                                      // the face she keeps while nothing else is on it: her own
    // tx, ty, rot: where her canvas is, from her place on her name (page pixels; a turn about her middle);
    // on: she stands on her letter (and goes with it when it gives); door: a line below which she is hidden (the car's)
    const m = { ...F, c: m2, w, cv, st, holder, turn, blob, ear, shown: false, on: false, tx: 0, ty: 0, rot: 0, door: null, cut: -1, z: "",
      squash: 0, squashV: 0, spin: 0, popAt: 0, popT: 1, nextIdle: 0, look: { x: 0, y: 0 }, yaw: 0, watch: null, timers: [],
      home: { x: 0, y: 0 }, face: { x: 0, y: 0 }, w2: 0, h2: 0, fx: 0, fy: 0, dt: 0,
      size: 0, up: 0, lie: 0, pipe: null, behind: false, onAt: 0, heading: 0, way: 0, at: { x: 0, y: 0, rot: 0 } };   // her own size and place (castLayout()); where her canvas is drawn just now
    // (Her skateboard is not used: Divya, 9 Dec, with a picture of a quad roller skate, "change to shoe skating for the U letter": she is on J's roller skates again. BOARD brings the board back.)
    if (BOARD && F.id === "zip") {
      // Zip's skateboard (Divya, 9 Dec: "the skating board: can you place it for our U Curl"): made here, a dark deck
      // with an edge in her cyan, on four pale wheels; under her feet while she is on the ramp, its length along
      // the way she goes (across the screen). She stands on it, so she is lifted by its height. (Her roller skates
      // are taken off: FRIENDS.)
      const board = new THREE.Group(), L = 0.74 * H, Wd = 0.25 * H, th = 0.04 * H, r = 0.052 * H, up = 0.115 * H;   // (shorter than at first, 0.92: Divya, 9 Dec)
      const sh = new THREE.Shape(), a = L / 2 - Wd / 2;
      sh.moveTo(-a, -Wd / 2);
      for (let i = 1; i <= 16; i++) sh.lineTo(-a + (2 * a * i) / 16, -Wd / 2);   // (points all along its sides, so that it can be bent)
      sh.absarc(a, 0, Wd / 2, -Math.PI / 2, Math.PI / 2, false);
      for (let i = 1; i <= 16; i++) sh.lineTo(a - (2 * a * i) / 16, Wd / 2);
      sh.absarc(-a, 0, Wd / 2, Math.PI / 2, (3 * Math.PI) / 2, false);
      const deckGeo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false, curveSegments: 16 });
      deckGeo.rotateX(-Math.PI / 2);
      {                                                                    // the classic shape (Divya, 9 Dec: "bend it round the corner past the wheels ... design it classically"): flat between its wheels, its nose and its tail curved up past them
        const pos = deckGeo.attributes.position, flat = L * 0.3 + 0.03 * H, k = (0.085 * H) / Math.pow(L / 2 - flat, 2);
        for (let i = 0; i < pos.count; i++) { const d = Math.max(0, Math.abs(pos.getX(i)) - flat); pos.setY(i, pos.getY(i) + k * d * d); }
        deckGeo.computeVertexNormals();
      }
      const deck = new THREE.Mesh(deckGeo, [new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.85 }), new THREE.MeshBasicMaterial({ color: 0x19cdf6 })]);
      deck.position.y = up;
      board.add(deck);
      const wheelGeo = new THREE.CylinderGeometry(r, r, 0.06 * H, 20), wheelMat = new THREE.MeshStandardMaterial({ color: 0xf2f6f8, roughness: 0.4 });
      const truckGeo = new THREE.BoxGeometry(0.05 * H, up - r, Wd * 0.8), truckMat = new THREE.MeshStandardMaterial({ color: 0x8f98a2, roughness: 0.4, metalness: 0.6 });
      wheelGeo.rotateX(Math.PI / 2);
      const hubGeo = new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.066 * H, 14), hubMat = new THREE.MeshBasicMaterial({ color: 0x19cdf6 });   // a hub in her cyan in each wheel
      hubGeo.rotateX(Math.PI / 2);
      for (const sx of [-1, 1]) {
        const truck = new THREE.Mesh(truckGeo, truckMat);
        truck.position.set(sx * L * 0.3, (up + r) / 2, 0);
        board.add(truck);
        for (const sz of [-1, 1]) { const wh = new THREE.Mesh(wheelGeo, wheelMat), hub = new THREE.Mesh(hubGeo, hubMat); wh.position.set(sx * L * 0.3, r, sz * Wd * 0.42); hub.position.copy(wh.position); board.add(wh, hub); }
      }
      const right = new THREE.Vector3().crossVectors(st.view.clone().negate(), new THREE.Vector3(0, 1, 0)).normalize();
      board.rotation.y = Math.atan2(-right.z, right.x);
      board.traverse((o) => { o.frustumCulled = false; });
      board.visible = false;
      holder.add(board);
      m.board = board;
      m.lift = up + th;
    }
    lookOf(m2);
    cast.members.push(m);
    who[F.id] = m;
    return m;
  }
  // each canvas: a box round her, with room for arms out, a wave and her marks above her; her feet at her place
  function castLayout() {
    const sr = docRect(word.parentElement);
    for (const m of cast.members) {
      const p = friendSpot(m), size = p.size, w = Math.ceil(size * 2.1), h = Math.ceil(size * 2.3);
      Object.assign(m, { size, up: p.up, lie: p.lie, pipe: p.pipe, behind: p.behind, hide: p.hide || 0 });
      m.blob.visible = !p.lie;                                             // (slanting, her shadow would lie askew with her)
      if (!arriving()) m.cv.classList.toggle("behind", p.behind);            // (while her name arrives she is in front until she is in her place)
      m.w2 = w; m.h2 = h; m.fx = Math.round(w / 2); m.fy = Math.round(h - size * 0.3);
      m.home.x = p.x; m.home.y = p.y;
      m.cv.style.left = Math.round(p.x - m.fx - sr.left) + "px";
      m.cv.style.top = Math.round(p.y - m.fy - sr.top) + "px";
      m.cv.style.width = w + "px"; m.cv.style.height = h + "px";
      m.cv.style.transformOrigin = `${m.fx}px ${(m.fy - size * 0.45).toFixed(1)}px`;   // her middle: she rolls about it
      m.st.ppu = size / H;
      m.st.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      m.st.resize();
      const up = new THREE.Vector3().setFromMatrixColumn(m.st.camera.matrixWorld, 1);
      m.holder.position.copy(up).multiplyScalar((h / 2 - m.fy) / m.st.ppu);    // her feet onto that point of her canvas
      m.face.x = p.x; m.face.y = p.y - size * 0.55;
    }
  }
  const castT = Q.has("debug") ? (window.__castT = []) : null;
  const castMark = (what, t0) => { if (castT) castT.push([what, Math.round(performance.now() - t0), Math.round(performance.now())]); };
  async function castLoad() {
    try {
      const buf = await fetch(FOLDER + "companion.glb").then((r) => { if (!r.ok) throw new Error("companion.glb " + r.status); return r.arrayBuffer(); });
      const carOn = !arrivedYet && !PLAIN ? carEarly() : null;                // the car is made meanwhile (it brings the C: it is wanted first)
      const [huff, shy] = await Promise.all([loader.loadAsync("./wear/move_huff.glb").catch(() => null), loader.loadAsync("./wear/move_shy.glb").catch(() => null)]);
      if (shy && shy.animations[0]) bind(c, shy.animations[0], "shy", [[0, "pleased"]]);   // Curl's own (J's move)
      for (const F of FRIENDS) {
        if (dead) return;
        const t0 = performance.now();
        const m = await addFriend(F, buf, { huff: huff && huff.animations[0] });
        castMark("friend " + F.id, t0);
        m.c.play(m.base);
      }
      castLayout();
      // their shaders made ahead, in the background, and one picture of each canvas drawn unseen (the first drawing is
      // slow); her balloon and the car too: so that nothing stutters when they come
      const t1 = performance.now();
      for (let i = 0; i < 12 && warm.length; i++) warmOne();               // the faces of her name's arrival, drawn now (the rest one by one, later)
      if (!arrivedYet) balloonEarly();
      for (const m of cast.members) {
        if (m.st.renderer.compileAsync) await m.st.renderer.compileAsync(m.st.scene, m.st.camera);
        if (dead) return;
        m.c.update(0);
        m.st.composer.render(0);
        await new Promise((r) => requestAnimationFrame(() => r()));
      }
      castMark("warm", t1);
      cast.quick = performance.now() < 6000;                               // a quick start: the browser has made these drawings before
      if (!popsBegun && (cast.quick || arrivedYet)) { popsBegun = true; popLoad(); }   // the ones who pop up, meanwhile (the car may still be on its way)
      if (carOn) await carOn;
      castMark("car", t1);
      cast.ready = true;
    } catch (e) {
      console.warn("Her friends stay away:", e);
      cast.failed = true;
      for (const m of cast.members) { try { m.st.renderer.dispose(); } catch (x) { /* gone */ } m.cv.remove(); }
      cast.members.length = 0;
    }
  }
  let landed = false;                                                      // her name is whole and she is on it (the arrival's big moments are over)
  // they pop in on their letters, one after another: from nothing, a little past her size, and back (when nobody
  // brought the letters in: the plain arrival, or back from down the page before they were ready)
  function castPop() {
    if (!cast.ready || cast.shown) return;
    cast.shown = true;
    const now = performance.now();
    cast.members.forEach((m, i) => {
      if (m.shown) return;
      Object.assign(m, { shown: true, on: true, tx: 0, ty: 0, rot: 0, popAt: now + i * 220, popT: 0 });
      m.nextIdle = m.popAt + rand(3000, 6000);
      m.timers.push([m.popAt + 120, () => m.c.showFace(pick(["joy", "happy"]), 1.6)]);
    });
  }
  // when something happens: they cheer (each her own way), turn to look at who comes by, start at a thud
  function castReact(what, at, ms = 0) {
    const now = performance.now();
    if (what === "landed") landed = true;
    for (const m of cast.members) {
      if (!m.shown || !m.on) continue;
      const d = 120 + Math.random() * 260;
      if (what === "landed" || what === "cheer") m.timers.push([now + d, () => NATURE[m.id].cheer(m)]);
      else if (what === "thud") m.timers.push([now + d * 0.4, () => m.c.showFace("surprised", 1.0)]);
      else if (what === "big" || what === "peek") {
        m.watch = { x: at.x, y: at.y, until: now + (ms || 3000) };
        m.timers.push([now + d, () => (what === "big" ? m.c.showFace("surprised", 1.1) : NATURE[m.id].guest(m))]);
      }
    }
  }
  function castWave(id, delay) {
    const m = who[id];
    if (m && m.shown && m.on) m.timers.push([performance.now() + delay * 1000, () => m.c.play("hello")]);
  }
  function friendStep(m, dt, now) {
    const c2 = m.c;
    if (m.popT < 1) {
      const k = clamp((now - m.popAt) / 520, 0, 1);
      m.popT = k;
      m.pop = Math.max(0.001, backOut(k));
    } else m.pop = 1;
    for (let i = m.timers.length - 1; i >= 0; i--) if (now >= m.timers[i][0]) m.timers.splice(i, 1)[0][1]();
    // back to what she was doing (her music, her skates) once a move of hers is over; now and then, a thing of her own
    if (m.on && !c2.busy && c2.current === c2.info.start && m.base !== c2.info.start) c2.play(m.base);
    if (m.on && m.popT >= 1 && now > m.nextIdle) { m.nextIdle = now + rand(m.every[0], m.every[1]); NATURE[m.id].idle(m, Math.random()); }
    // her squash, a spring (she lands; her letter lands under her)
    m.squashV += (-70 * m.squash - 11 * m.squashV) * dt;
    m.squash += m.squashV * dt;
    { const sq = m.squash + (m.on ? m.crouch || 0 : 0); m.holder.scale.set((1 + 0.12 * sq) * m.pop, (1 - 0.2 * sq) * m.pop, (1 + 0.12 * sq) * m.pop); }   // (crouch: Zip, with her speed on the ramp)
    // her eyes, and a little of her face, on the mouse, or on what she is watching
    let gx = 0, gy = 0, tx = null, ty = null;
    if (m.watch && now < m.watch.until) { tx = m.watch.x; ty = m.watch.y; }
    else if (now - pointerAt < 4000) { tx = mx; ty = my; }
    if (tx !== null) {
      gx = clamp((tx - (m.face.x + m.tx - scrollX)) / (innerWidth * 0.4), -1, 1);
      gy = clamp((ty - (m.face.y + m.ty - scrollY)) / (innerHeight * 0.4), -1, 1);
    }
    const g = 1 - Math.exp(-dt * 6);
    m.look.x += (gx - m.look.x) * g; m.look.y += (gy - m.look.y) * g;
    c2.face.texture.offset.set(-m.look.x * EYES.x, m.look.y * EYES.y);
    m.yaw += (m.look.x * 0.3 - m.yaw) * (1 - Math.exp(-dt * 4));
    m.way += (m.heading - m.way) * (1 - Math.exp(-dt * 7));               // Zip turns the way she skates
    if (m.board) { m.board.visible = m.on; m.turn.position.y = m.on ? m.lift : 0; }   // her skateboard: under her while she is on the ramp
    let turnY = m.yaw + m.way * (m.board ? 0.5 : 1.0);                    // (on a board she stands sideways to the way she goes: half turned to you)
    if (m.spin) {                                                          // a whole turn on her skates
      const k = clamp((now - m.spin) / 640, 0, 1);
      turnY += Math.PI * 2 * ease(k);
      if (k >= 1) m.spin = 0;
    }
    m.turn.rotation.y = turnY;
    c2.update(dt);
    m.w.step(dt);
  }
  // where her canvas is: her place, and what the show adds (her way across the page); she goes with her letter when
  // it gives under her. Zip skates in the cup of the u, from side to side on its round floor: up a little at each
  // side, leaning with the round, turned the way she goes (Divya, 9 Dec: "skate from left to right in the U letter");
  // Bop lies back against the r. Every frame (it costs nothing: only the canvas moves).
  function friendPlace(m, now) {
    let x = m.tx, y = m.ty, rot = m.rot;
    if (m.on) {
      if (!m.onAt) m.onAt = now;
      rot += m.lie;
      if (m.up >= 0) { const p = springs[m.letter]; if (p && p.on) y += p.y + m.up * p.s; }   // (her floor: this high over her letter's foot)
      if (m.hide) {
        // Dash hides and shows up (Divya, 9 Dec: "I want the C letter's Curl to hide and show up like that"): out in
        // the round for a few seconds, waving; then back behind the C's left side, all of her; a moment; and out
        // she pops again, with a wave
        const OUT = 3.4, IN = 1.3, t = (now - m.onAt) / 1000 + 0.5, P = 0.5 + OUT + 0.45 + IN, u = t % P, turn2 = Math.floor(t / P);
        const k = u < 0.5 ? backOut(u / 0.5) : u < 0.5 + OUT ? 1 : u < 0.95 + OUT ? 1 - easeIn((u - 0.5 - OUT) / 0.45) : 0;
        x += m.hide * (1 - k);
        const seen = clamp(k * 5, 0, 1).toFixed(2);                       // (the C's side is hardly wider than she is: gone from sight for the moment she is behind it)
        if (m.cv.style.opacity !== seen) m.cv.style.opacity = seen;
        if (turn2 !== m.peekN) { if (m.peekN !== undefined && turn2 > 0) m.c.play("hello"); m.peekN = turn2; }
      }
      if (m.pipe) {
        // the ramp: she swings like a weight on a string, slow at each top and quick through the cup; a moment on
        // the top of the left side first. th: -90 degrees at the top left, 0 in the cup, 90 at the top right
        // (Divya, 9 Dec: "give a second's wait at both the left and the right extreme, then skate": WAIT at each top,
        // then RUN across)
        const WAIT = 1.0, RUN = 3.8,   /* (RUN was 1.65, then 2.5; Divya, 9 Dec: "reduce the speed of skating ... a little slow") */ t = (now - m.onAt) / 1000, n = Math.floor(t / (WAIT + RUN)), q = clamp((t - n * (WAIT + RUN) - WAIT) / RUN, 0, 1), way = n % 2 ? -1 : 1;
        // her feet ride the ramp's own curve (rampY: from the middle of one deck, over its lip, down through the
        // bowl and up to the middle of the other), and she stands square to it: turned by its slope about her
        // middle, and moved so that her feet stay on it
        // (Divya, 9 Dec: "I still feel like it's falling down: it didn't feel like skating". She went evenly from
        // side to side, so on the walls, which are steep, she dropped nearly straight down, upright, facing you. Now
        // she goes evenly ALONG the ramp (its length is measured: arc), gathering speed down into the bowl and
        // losing it up the other wall; she is turned side-on, the way she goes, and crouches with her speed.)
        const g = G[m.letter], w = g.right - g.left, h = base - g.top, X0 = RAMP.L / 2, e = 0.012;
        let arc = m.pipe.arc;
        if (!arc || arc.w !== w || arc.h !== h) {
          arc = m.pipe.arc = { w, h, xs: [X0], ls: [0] };
          for (let i = 1; i <= 240; i++) {
            const Xa = X0 + ((1 - 2 * X0) * (i - 1)) / 240, Xb = X0 + ((1 - 2 * X0) * i) / 240;
            arc.xs.push(Xb);
            arc.ls.push(arc.ls[i - 1] + Math.hypot((Xb - Xa) * w, (rampY(Xb) - rampY(Xa)) * h));
          }
        }
        const go = (1 - Math.cos(Math.PI * q)) / 2, want0 = (way > 0 ? go : 1 - go) * arc.ls[240];
        let i = 1;
        while (i < 240 && arc.ls[i] < want0) i++;
        const X = lerp(arc.xs[i - 1], arc.xs[i], clamp((want0 - arc.ls[i - 1]) / Math.max(1e-6, arc.ls[i] - arc.ls[i - 1]), 0, 1)), drop = rampY(X);
        m.crouch = 0.45 * Math.sin(Math.PI * q);
        const want = clamp(Math.atan(((rampY(X + e) - rampY(X - e)) * h) / (2 * e * w)), -1.2, 1.2);
        m.tilt = (m.tilt || 0) + (want - (m.tilt || 0)) * 0.3;
        const d = m.size * 0.45;
        x += (X - X0) * w + d * Math.sin(m.tilt);
        y += drop * h + d * (1 - Math.cos(m.tilt));
        rot += m.tilt;
        m.heading = way * Math.sin(Math.PI * q);
        const p = springs[m.letter];
        if (p && p.on) y -= drop * h * p.s;                                // (her floor is lower in the bowl: it gives less there)
      }
    } else { m.onAt = 0; m.heading = 0; if (m.hide && m.cv.style.opacity) m.cv.style.opacity = ""; }
    m.at.x = x; m.at.y = y; m.at.rot = rot;
    m.cv.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` + (rot ? ` rotate(${rot.toFixed(4)}rad)` : "");
    // the car's door hides her below it while she sits in it
    const cut = m.door === null ? 0 : Math.max(0, Math.round(m.home.y - m.fy + m.h2 + y - m.door));
    if (cut !== m.cut) { m.cut = cut; m.cv.style.clipPath = cut ? `inset(0 0 ${cut}px 0)` : ""; }
    const vis = m.shown ? "" : "hidden";
    if (m.cv.style.visibility !== vis) m.cv.style.visibility = vis;
  }
  // Each canvas is a drawing of its own, and many in one frame are too many for a laptop's graphics (Divya's, at its
  // 125 % zoom). So her friends are drawn every other frame, two of them in one and the third in the next (30 a
  // second each: their canvases move every frame all the same); with a guest at the top, Curl too is drawn every
  // other frame; the car, which is heavy (1.4 million triangles), every other frame. `tick` counts the frames.
  let tick = 0, herDt = 0;
  function castStep(dt, now) {
    if (!cast.members.length || !cast.visible) return;
    cast.members.forEach((m, i) => {
      friendPlace(m, now);
      m.dt += dt;
      if (!m.shown || ((tick + (i >> 1)) & 1)) return;
      const d = Math.min(m.dt, 0.1);
      m.dt = 0;
      friendStep(m, d, now);
      m.st.composer.render(d);
    });
  }
  // a click on a friend: her own reaction; the pointer shows a hand over them
  const ray = new THREE.Raycaster();
  function castPick(clientX, clientY) {
    for (const m of cast.members) {
      if (!m.shown || m.popT < 1 || m.rot) continue;
      // the point in her canvas's own box (it is moved, and turned about her middle: Zip leaning, Bop lying back)
      const sr = word.parentElement.getBoundingClientRect(), ox = m.fx, oy = m.fy - m.size * 0.45;
      const dx = clientX - sr.left - m.cv.offsetLeft - m.at.x - ox, dy = clientY - sr.top - m.cv.offsetTop - m.at.y - oy, co = Math.cos(-m.at.rot), si = Math.sin(-m.at.rot);
      const px = ox + dx * co - dy * si, py = oy + dx * si + dy * co;
      if (px < 0 || px > m.w2 || py < 0 || py > m.h2) continue;
      ray.setFromCamera(new THREE.Vector2((px / m.w2) * 2 - 1, -(py / m.h2) * 2 + 1), m.st.camera);
      const meshes = [];
      m.holder.traverse((o) => { if (o.isMesh && o !== m.blob && o.visible) meshes.push(o); });
      for (const o of meshes) if (o.isSkinnedMesh) o.computeBoundingSphere();
      const hit = ray.intersectObjects(meshes, false)[0];
      if (hit) return { m, hit };
    }
    return null;
  }

  // ---------------------------------------------------------------- her friends all down the page
  // As you scroll, one of them pops up from behind a picture of the app, over its top edge (the rest of her hidden
  // behind it), and waves hi; she watches the mouse, does that part's thing, and ducks away when you move on (Divya,
  // 7 Dec: "pop up Curl figures like hi ... I want this Curl and the Curl figures on the whole page"). One small canvas,
  // in the page (so it scrolls with the words, never a frame behind them), on a layer under the pictures; four of her
  // in it, one seen at a time: Curl herself and the three looks of her friends on her name.
  const POPS = [
    { sel: "#day .feature figure img", look: "merch", at: 0.64, does: ["excited", 1.6] },      // (it was the one in the bucket hat and the blue tee: taken out, Divya, 8 Dec)
    { sel: "#map .feature figure img", look: "hoodie", at: 0.38, does: ["look_around", 3] },
    { sel: "#life .feature figure img", look: "hoodie", at: 0.38, does: ["look_around", 2.6] },
  ];
  // The three who pop up, here and at the top, in J's everyday pieces (Divya, 7 Dec: "pick three ... something good,
  // like a hoodie Curl"; not the raincoat, the bedtime or the holiday one): a sage hoodie; J's Curl cap and Curl tee;
  // a mustard bucket hat and a blue tee. Down the page each has one place.
  const LOOKS = { plain: [], hoodie: [{ id: "hoodie_down" }], merch: [{ id: "hat_capcurl" }, { id: "top_merch" }] };   // (plain: Curl as she is, in nothing)   // (two now: the third, in a bucket hat and a blue tee, was taken out)
  async function popLoad() {
    try {
      const anchors = POPS.map((p) => ({ ...p, el: document.querySelector(p.sel), r: null })).filter((p) => p.el);
      if (!anchors.length || dead) return;
      pops.anchors = anchors;
      const lay = document.createElement("div");
      lay.className = "pop-layer";
      const cv = document.createElement("canvas");
      cv.className = "pop-live";
      cv.setAttribute("aria-hidden", "true");
      lay.appendChild(cv);
      document.body.appendChild(lay);
      pops.layer = lay;
      pops.cv = cv;
      cv.style.width = cv.style.height = "240px";                           // its size is set at the first pop
      const st = new Stage(cv, { background: "navy", controls: false });
      st.renderer.shadowMap.enabled = false;                               // she stands behind a picture: no floor, no shadow
      st._place = function () {                                            // framed with room round her: her glow fades out before the edge
        const Hh = this.H, tall = pops.room.tall * Hh, d = tall / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
        this.aim = new THREE.Vector3(0, pops.room.aim * Hh, 0);
        this.camera.position.copy(this.aim).addScaledVector(this.view, d);
        this.camera.lookAt(this.aim);
      };
      pops.st = st;
      const buf = await fetch(FOLDER + "companion.glb").then((r) => { if (!r.ok) throw new Error("companion.glb " + r.status); return r.arrayBuffer(); });
      // One of them at a time: made, her shaders made, drawn once unseen (the first drawing is slow), then a breath.
      // Each stops the page for a moment, so while her name is arriving (introOn) one is made only in its pauses, and
      // only on a quick start (pops.go: a repeat visit, where it is a short moment); on a first visit they follow
      // after it. So the first of them can come by as soon as her name is whole (Divya: "once the letters are formed
      // I want those to show up").
      cv.style.visibility = "hidden";
      for (const name of Object.keys(LOOKS)) {
        while (introOn && !pops.go && !dead) await new Promise((r) => setTimeout(r, 120));
        if (dead) return;
        pops.busy = true;
        const gltf = await loader.parseAsync(buf.slice(0), FOLDER);
        const m = new Companion(gltf, info, faces, marks, voice(0.8, [], () => true), FOLDER);   // (the ones who pop up are not heard: only the air as they come)
        m.face.cache = c.face.cache;
        const first = !Object.keys(pops.who).length;
        if (first) { st.add(m); st.floor.visible = false; }
        else {
          st.scene.add(m.root, m.marks.group);
          m.camera = st.camera;
          if (m.screen) { m.screen.material.envMap = st.glassSky; m.screen.material.needsUpdate = true; }
        }
        const turn = new THREE.Group();
        st.scene.add(turn);
        turn.add(m.root);
        const w = new Wardrobe(m, "./wear/");
        if (LOOKS[name].length) await w.show(LOOKS[name]);
        pops.who[name] = { c: m, w, turn };
        lookOf(m);
        if (first) {                                                       // the canvas at its size, before anything is drawn on it
          st.camera.updateMatrixWorld();
          const f = new THREE.Vector3(0, 0, 0).project(st.camera), h = new THREE.Vector3(0, H, 0).project(st.camera);
          pops.FX = (f.x + 1) / 2; pops.FY = (1 - f.y) / 2; pops.SPAN = pops.FY - (1 - h.y) / 2;
          pops.top = scrollY < innerHeight * 0.5;                          // at the top: made for the guests there from the start
          popMeasure();
        }
        if (st.renderer.compileAsync) await st.renderer.compileAsync(st.scene, st.camera);
        if (dead) return;
        m.update(0);
        st.composer.render(0);
        turn.visible = false;
        m.marks.group.visible = false;
        pops.busy = false;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      }
      cv.style.visibility = "";
      pops.ready = true;
    } catch (e) {
      console.warn("No friends down the page:", e);
      pops.busy = false;
      pops.failed = true;
      if (pops.layer) pops.layer.remove();
    }
  }
  // where each picture is (page), and how tall she is when she peeks over them (one size for all: no new canvas size
  // at each pop)
  function popMeasure() {
    for (const a of pops.anchors) {
      a.r = docRect(a.el);
      const xe = a.xsel && document.querySelector(a.xsel);
      a.rx = xe ? docRect(xe) : a.r;                                       // across: the picture, or the words it names
    }
    const widths = pops.anchors.map((a) => a.r.width).filter((w) => w > 0).sort((a, b) => a - b);
    const w = widths.length ? widths[Math.floor(widths.length / 2)] : 280;
    pops.tall = clamp(w * 0.5, 80, 165);
    if (pops.st && !pops.ext) popTop(pops.top);
  }
  // the canvas for a guest this tall (made again only if it differs). How fine it is drawn: as the screen (two pixels
  // for one at most), its buffer never over 1280 pixels a side. A guest at the top is big, and a laptop's graphics
  // cannot draw her that fine and keep up (Divya's, at its 125 % zoom: 45 frames a second, not 60): on a computer she
  // is drawn a pixel for a pixel of the page at most, and less finely still (pops.fine) if the frames come late.
  function popSize(tall) {
    const S2 = Math.ceil(tall / pops.SPAN), dpr = devicePixelRatio || 1;
    const ratio = Math.min(pops.top ? Math.min(dpr, WIDE.matches ? 1 : 2) * pops.fine : Math.min(dpr, 2), 1280 / S2);
    if (Math.abs(S2 - pops.S) <= 2 && Math.abs(ratio - pops.ratio) < 0.01) return;
    pops.S = S2;
    pops.ratio = ratio;
    pops.cv.style.width = pops.cv.style.height = S2 + "px";
    pops.st.renderer.setPixelRatio(ratio);
    pops.st.resize();
  }
  // Did the frames come late while the guest was up (more than one in twelve over 24 ms: a 60-a-second screen missing
  // its beat)? Then she is drawn less finely from now on (never under 0.64 of the above, and never finer again on this
  // visit): a little softer, moving smoothly. True if the canvas has to be made again.
  function popEase() {
    const late = pops.frames > 90 && pops.late / pops.frames > 1 / 12;
    pops.frames = pops.late = 0;
    if (!late || pops.fine <= 0.65) return false;
    pops.fine = Math.max(0.64, pops.fine * 0.8);
    return true;
  }
  function popFrame(r) {                                                   // a new framing (no new canvas): where her feet and head now fall
    if (pops.room === r) return;
    pops.room = r;
    pops.st._place();
    pops.st.camera.updateMatrixWorld();
    const f = new THREE.Vector3(0, 0, 0).project(pops.st.camera), h = new THREE.Vector3(0, H, 0).project(pops.st.camera);
    pops.FX = (f.x + 1) / 2; pops.FY = (1 - f.y) / 2; pops.SPAN = pops.FY - (1 - h.y) / 2;
  }
  // The canvas has two sizes: one for a guest at the top of the page (as big as the one who pops up from the bottom;
  // the one at the side is drawn on it too, a little smaller); and a small one for her friends down the page. A new
  // size is slow for a frame, so it is made only when the page goes from the top to its parts or back, never during
  // the show.
  // how tall the one who pops up from the bottom of the window is: twice the ones on the letters, and nearly all of
  // her is seen, not a close-up (Divya: "very zoomed in, it does not look good": her charm is her whole small self,
  // her clothes and her curl, not her face alone)
  const guestTall = () => clamp(Math.min(T * 2, innerHeight * 0.4, innerWidth * 0.26), 140, 360);
  // and how tall the one on the left is, who comes close: her face about a third of the window's height (Divya, 8 Dec:
  // "I want the pop-up on the left to be big, focusing on the eyes")
  const peekBase = () => Math.min(innerHeight, innerWidth * 1.3);          // what the ones who peek in are sized by
  const closeTall = () => clamp(peekBase() * 1.28, 300, 1500);   // (at most: in the corner she is as big as fits under her name)
  function popTop(on) {
    pops.top = on;
    popFrame(POP_ROOMY);
    popSize(on ? Math.max(guestTall(), closeTall()) : pops.tall);
  }
  // a guest at the top, placed by the show (leaning in from the edge of the window, popping up from its corner): the
  // same canvas, at the front
  const popTurn = new THREE.Quaternion(), UP_Y = new THREE.Vector3(0, 1, 0);
  // where her first words and the buttons under them are in the window (left, right, foot): the corners beside them
  // are free, and so is all that is under them
  function topWords() {
    let l = innerWidth * 0.34, r = innerWidth * 0.66, b = 0;
    for (const el of document.querySelectorAll(".top h1, .top .acts")) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const q = range.getBoundingClientRect();
      if (q.width) { l = Math.min(l, q.left); r = Math.max(r, q.right); b = Math.max(b, q.bottom); }
    }
    return [l, r, b || innerHeight];
  }
  function popExt(dt, now) {
    const e = pops.ext, p = pops.who[e.look], m = p.c;
    const gap = now - pops.lastT;                                          // how the frames come while she is up (popEase())
    pops.lastT = now;
    if (gap < 250) { pops.frames++; if (gap > 24) pops.late++; }
    if (e.anim) {
      const a = e.anim, u = clamp((now - a.t0) / a.dur, 0, 1), k = a.ease(u);
      e.x = lerp(a.from.x, a.to.x, k); e.y = lerp(a.from.y, a.to.y, k); e.lean = lerp(a.from.lean, a.to.lean, k);
      if (u >= 1) e.anim = null;
    }
    const k = e.tall / (pops.SPAN * pops.S);
    pops.cv.style.transform = `translate3d(${(e.x - pops.FX * pops.S * k).toFixed(1)}px, ${(e.y - pops.FY * pops.S * k).toFixed(1)}px, 0) scale(${k.toFixed(4)})`;
    let gx = 0, gy = 0;
    if (now - pointerAt < 4000) {
      gx = clamp((mx - (e.x - scrollX)) / (innerWidth * 0.4), -1, 1);
      gy = clamp((my - (e.y - e.tall * 0.6 - scrollY)) / (innerHeight * 0.4), -1, 1);
    }
    const g = 1 - Math.exp(-dt * 6);
    pops.look.x += (gx - pops.look.x) * g; pops.look.y += (gy - pops.look.y) * g;
    m.face.texture.offset.set(-pops.look.x * EYES.x, pops.look.y * EYES.y);
    // turned about her own axis (to the middle of the page, and a little after the mouse), then leaned as the screen
    // sees it: about the camera's line of sight, so that a lean is the same lean whichever way she is turned (leaned
    // about her own front, the one from the right edge, turned away, leaned out of the picture: her face was cut)
    p.turn.quaternion.setFromAxisAngle(pops.st.view, e.lean).multiply(popTurn.setFromAxisAngle(UP_Y, e.yaw + pops.look.x * 0.15));
    m.update(dt);
    p.w.step(dt);
    pops.st.composer.render(dt);
  }
  function endExt() {
    const e = pops.ext;
    if (!e) return;
    const p = pops.who[e.look];
    pops.ext = null;
    pops.cv.style.opacity = "0";
    p.turn.visible = false;
    p.turn.rotation.set(0, 0, 0);
    p.c.marks.group.visible = false;
    p.c.play(p.c.info.start);
    pops.layer.style.zIndex = "";
  }
  function popStart(a, now) {
    if (pops.top) popTop(false);                                           // down the page now: the small canvas
    pops.cur = a;
    pops.x = a.rx.left + a.rx.width * a.at;
    pops.edge = a.r.top + 2;
    for (const k of Object.keys(pops.who)) { const p = pops.who[k], on = k === a.look; p.turn.visible = on; p.c.marks.group.visible = on; }
    const m = pops.who[a.look].c;
    m.play("hello");                                                       // hi!
    pops.state = "rise";
    pops.t0 = now;
    pops.k = 0;
    pops.yaw = 0;
    pops.cv.style.opacity = "1";
  }
  function popHide() {
    const p = pops.cur && pops.who[pops.cur.look];
    if (p) { p.turn.visible = false; p.c.marks.group.visible = false; p.c.play(p.c.info.start); }
    pops.state = "hidden";
    pops.k = 0;
    pops.cur = null;
    pops.cv.style.opacity = "0";
  }
  function popStep(dt, now) {
    if (!pops.ready) return;
    if (pops.ext) return popExt(dt, now);
    // the picture whose top edge is well in view, the one nearest the middle; a change is taken once it has lasted
    const vh = innerHeight;
    let best = null, bd = Infinity;
    for (const a of pops.anchors) {
      const t = a.r.top - scrollY;
      if (t < vh * 0.12 || t > vh * 0.9) continue;                          // its top edge in view, her head with it
      const d = Math.abs(t - vh * 0.52);
      if (d < bd) { bd = d; best = a; }
    }
    if (best !== pops.want) { pops.want = best; pops.wantAt = now; }
    if (pops.want !== pops.cur && now - pops.wantAt > 160) {
      if (pops.state === "rise" || pops.state === "peek") { pops.state = "duck"; pops.t0 = now; pops.from = pops.k; }
      else if (pops.state === "hidden" && pops.want) popStart(pops.want, now);
    }
    if (pops.state === "hidden") return;
    // k: 0 hidden behind the edge, 1 peeking over it (her feet 0.3 of her height under the edge: her face and her
    // waving fin over it)
    if (pops.state === "rise") {
      const u = clamp((now - pops.t0) / 520, 0, 1);
      pops.k = backOut(u);
      if (u >= 1) { pops.state = "peek"; pops.next = now + rand(4500, 7000); }
    } else if (pops.state === "duck") {
      const u = clamp((now - pops.t0) / 300, 0, 1);
      pops.k = pops.from * (1 - easeIn(u));
      if (u >= 1) { popHide(); return; }
    } else if (now > pops.next) {                                          // now and then, that part's thing
      pops.next = now + rand(6000, 9000);
      const p = pops.who[pops.cur.look].c, [name, sec] = pops.cur.does, cue = p.clips[name];
      if (cue && cue.loop) p.aside(name, sec || 2);
      else if (cue && p.current === p.info.start && !p.busy) p.play(name);
    }
    const p = pops.who[pops.cur.look], m = p.c, tall = pops.tall;
    const feet = pops.edge + tall * lerp(1.06, 0.3, pops.k);
    const k = tall / (pops.SPAN * pops.S);
    pops.cv.style.transform = `translate3d(${(pops.x - pops.FX * pops.S * k).toFixed(1)}px, ${(feet - pops.FY * pops.S * k).toFixed(1)}px, 0) scale(${k.toFixed(4)})`;
    // her eyes, and a little of her face, on the mouse
    let gx = 0, gy = 0;
    if (now - pointerAt < 4000) {
      gx = clamp((mx - (pops.x - scrollX)) / (innerWidth * 0.4), -1, 1);
      gy = clamp((my - (feet - tall * 0.6 - scrollY)) / (innerHeight * 0.4), -1, 1);
    }
    const g = 1 - Math.exp(-dt * 6);
    pops.look.x += (gx - pops.look.x) * g; pops.look.y += (gy - pops.look.y) * g;
    m.face.texture.offset.set(-pops.look.x * EYES.x, pops.look.y * EYES.y);
    pops.yaw += (pops.look.x * 0.3 - pops.yaw) * (1 - Math.exp(-dt * 4));
    p.turn.rotation.y = pops.yaw;
    m.update(dt);
    p.w.step(dt);
    pops.st.composer.render(dt);
  }

  // ---------------------------------------------------------------- the show's moves
  // The show is a script that waits on the drawing loop: a wait ends after its seconds (or when its test passes), a
  // path ends when its time is up. A new token cancels everything the show was waiting on (the page scrolled away).
  let token = 0, showing = false;
  const waits = [];
  const wait = (sec, tok) => new Promise((res, rej) => waits.push({ until: performance.now() + sec * 1000, res, rej, tok }));
  const until = (test, tok, max = 20) => new Promise((res, rej) => waits.push({ until: performance.now() + max * 1000, test, res, rej, tok }));
  function runWaits(now) {
    for (let i = waits.length - 1; i >= 0; i--) {
      const w = waits[i];
      if (w.tok !== token) { waits.splice(i, 1); w.rej(new Abort()); }
      else if (now >= w.until || (w.test && w.test(now))) { waits.splice(i, 1); w.res(); }
    }
  }
  // a timed change of anything, several at once (her name's arrival: letters, friends, the car): fn(k, now, dt) for k
  // from 0 to 1 over `ms`
  const anims = [];
  const anim = (ms, fn, tok, delay = 0) => new Promise((res, rej) => anims.push({ t0: performance.now() + delay, dur: Math.max(1, ms), fn, res, rej, tok }));
  function runAnims(now, dt) {
    for (let i = anims.length - 1; i >= 0; i--) {
      const a = anims[i];
      if (a.tok !== token) { anims.splice(i, 1); a.rej(new Abort()); continue; }
      if (now < a.t0) continue;
      const k = clamp((now - a.t0) / a.dur, 0, 1);
      a.fn(k, now, dt);
      if (k >= 1) { anims.splice(i, 1); a.res(); }
    }
  }
  // a path for her over `ms`: path(k, now, dt) puts her where she is at k (0 to 1)
  function tween(ms, path, tok, delay = 0) {
    onSpot = false;
    return new Promise((res, rej) => { move = { kind: "path", t0: performance.now() + delay, dur: Math.max(1, ms), path, res, rej, tok }; });
  }
  const one = (name) => (c.clips[name] ? c.clips[name].frames / c.fps : 1);   // how long one of her one-off moves lasts
  async function doClip(name, tok, seconds) {                                // a move of hers, to its end (or for its seconds)
    c.play(name);
    await wait(seconds || one(name), tok);
    const cue = c.clips[name];
    if (cue && cue.loop && c.current === name) c.play(c.info.start);      // a move that goes round stops when its time is up
  }

  // a jump (or a hop) to a spot on her name or anywhere: her clip's crouch, then the arc, timed to her feet leaving
  // and landing; high enough to clear the letters on the way; behind or in front of her name is switched over the top
  // of the arc, where she is clear of the letters
  async function jumpTo(target, tok, kind = "jump") {
    const name = typeof target === "string" ? target : null, p = name ? spots[name] : target;
    const from = { ...cur }, [up, down] = AIR[kind];
    const dist = Math.hypot(p.x - from.x, p.y - from.y);
    const dur = kind === "hop" ? clamp(380 + dist * 0.55, 420, 760) : clamp(560 + dist * 0.45, 640, 1150);
    const ts = (down - up) / c.fps / (dur / 1000);
    c.play(kind);
    if (c.actions[kind]) c.actions[kind].timeScale = ts;
    const tops = G.filter((g) => g.right > Math.min(from.x, p.x) - T * 0.3 && g.left < Math.max(from.x, p.x) + T * 0.3).map((g) => g.top);
    const clear = tops.length ? Math.min(...tops) - T * 0.08 : Math.min(from.y, p.y);
    const peak = Math.max(kind === "hop" ? 0.28 * T : 0.42 * T, (from.y + p.y) / 2 - clear);
    yawWant = clamp((p.x - from.x) / 300, -0.6, 0.6);
    sizeFor(Math.max(from.tall, p.tall || T), true);
    const endBehind = !!p.behind;
    await tween(dur, (k) => {
      const e = ease(k);
      cur.x = lerp(from.x, p.x, e);
      cur.tall = lerp(from.tall, p.tall || T, e);
      cur.y = lerp(from.y, p.y + (p.letter >= 0 ? give(p.letter) : 0), e) - Math.sin(Math.PI * k) * peak;
      if (k > 0.5) setLayer(endBehind);
      floor.material.opacity = shadow * (1 - Math.sin(Math.PI * k));
    }, tok, (up / c.fps / ts) * 1000);
    floor.material.opacity = shadow;
    squash = Math.max(squash, kind === "hop" ? 0.5 : 0.75); squashV = 0;
    if (p.letter >= 0) kick(p.letter, kind === "hop" ? 0.4 : 0.6, kind === "hop" ? 0.9 : 1.4);
    if (name) { setTop(name); onSpot = true; }
  }
  async function hopsTo(x, tok) {                                          // along the floor, hop by hop
    const step = T * 0.95;
    while (Math.abs(x - cur.x) > 2) {
      const nx = Math.abs(x - cur.x) <= step * 1.4 ? x : cur.x + Math.sign(x - cur.x) * step;
      await jumpTo({ x: nx, y: cur.y, tall: cur.tall, letter: -1 }, tok, "hop");
    }
  }

  // ---------------------------------------------------------------- her balloon (she floats down under it)
  let balloon = null, balloonAhead = null, barFoot = 0;
  const barEl = document.querySelector(".bar .tag");
  function makeBalloon() {
    if (balloonAhead) {                                                    // made ahead: shown, at her curl's tip
      balloon = balloonAhead;
      balloonAhead = null;
      const tip = c.anchor("tip").clone();
      balloon.g.position.set(tip.x + 0.05 * H, tip.y + 0.5 * H, tip.z);
      balloon.g.scale.setScalar(1);
      balloon.size = 1;
      balloon.g.visible = balloon.line.visible = true;
      return;
    }
    const g = new THREE.Group();
    const skin = new THREE.MeshPhysicalMaterial({ color: 0x19cdf6, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, emissive: 0x053a48, emissiveIntensity: 1 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17 * H, 32, 24), skin);
    ball.scale.set(1, 1.16, 1);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.024 * H, 0.045 * H, 10), skin);
    knot.position.y = -0.205 * H;
    knot.rotation.x = Math.PI;
    g.add(ball, knot);
    // its string: a narrow ribbon of 14 points (Divya, 8 Dec: "I want the balloon thread to be visible"; a line is one
    // pixel wide whatever her size, and was hardly seen)
    const pts = new Float32Array(3 * 28), lg = new THREE.BufferGeometry(), idx = [];
    for (let i = 0; i < 13; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    lg.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    lg.setIndex(idx);
    const line = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0xeafaff, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
    line.frustumCulled = ball.frustumCulled = knot.frustumCulled = false;
    stage.scene.add(g, line);
    const tip = c.anchor("tip").clone();
    g.position.set(tip.x + 0.05 * H, tip.y + 0.5 * H, tip.z);
    balloon = { g, ball, knot, line, pts, v: new THREE.Vector3(), popped: 0, parts: [], size: 1 };
  }
  function balloonEarly() {                                                // made now, its shader made, kept out of sight
    if (balloon || balloonAhead) return;
    makeBalloon();
    const b = balloon;
    balloon = null;
    b.g.scale.setScalar(0.001);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.016 * H, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8ff2ff }));
    b.g.add(dot);                                                          // and one of the sparks of its pop
    stage.composer.render(0);                                              // a real drawing, through her glow (as she is drawn)
    b.g.remove(dot);
    dot.geometry.dispose();                                                // (its material is kept: its shader stays made)
    b.g.visible = b.line.visible = false;
    balloonAhead = b;
  }
  function updateBalloon(dt, now) {
    const b = balloon;
    if (!b) return;
    if (b.popped) {                                                        // the burst of light where it was, fading
      const k = (now - b.popped) / 560;
      for (const m of b.parts) {
        m.position.addScaledVector(m.userData.v, dt);
        m.userData.v.multiplyScalar(Math.exp(-dt * 3.2));
        m.scale.setScalar(Math.max(0.001, 1 - k));
      }
      if (k >= 1) dropBalloon();
      return;
    }
    const tip = c.anchor("tip").clone();
    // its string is tied at the back of her head, not to the tip of her curl (Divya, 9 Dec: "tie the string of the
    // balloon to the back of Curl's head instead of tying it to Curl's curl"): a point on her body's bone, high up
    // and behind; the string comes up from behind her head, and the balloon floats over it, as high as before
    const tie = c.bones.body.localToWorld(new THREE.Vector3(0, 0.86 * c.info.bones.body, -0.27 * H));
    // straight over her head (Divya, 8 Dec: "I want Curl with the balloon to stand straight"). It stays with her now,
    // and on a low window her head on the l is close under the buttons at the top: there its string is shorter
    if (tick % 30 === 0) barFoot = barEl ? barEl.getBoundingClientRect().bottom : 0;
    const room = (cur.y - scrollY - cur.tall - barFoot) / Math.max(1, cur.tall);   // from the top of her curl up to the buttons, in her heights
    // (there the balloon is a little smaller too, so that both it and its string are seen under the buttons)
    // (Divya, 8 Dec: "balloon thread and size: increase it": a fifth bigger than it was made, on a longer string)
    const BIG = 1.2, avail = room - 0.04, small = onSpot && !move ? clamp((avail - 0.22) / (0.4 * BIG), 0.6, 1) * BIG : BIG;
    const up = (onSpot && !move ? clamp(avail - 0.4 * small, 0.16, 0.3) : 0.3) + 0.225 * small;
    b.size += (small - b.size) * (1 - Math.exp(-dt * 5));
    b.g.scale.setScalar(b.size);
    const want = new THREE.Vector3(tie.x + Math.sin(now / 640) * 0.02 * H, tip.y + up * H, tip.z);
    b.v.addScaledVector(want.sub(b.g.position), 60 * dt);
    b.v.multiplyScalar(Math.exp(-7 * dt));
    b.g.position.addScaledVector(b.v, dt);
    b.g.rotation.z = -(b.g.position.x - tie.x) / H * 0.6;                  // it leans with its string
    const kx = b.g.position.x + Math.sin(b.g.rotation.z) * 0.22 * H * b.size, ky = b.g.position.y - Math.cos(b.g.rotation.z) * 0.225 * H * b.size;
    for (let i = 0; i < 14; i++) {
      const t = i / 13, x = lerp(tie.x, kx, t) + Math.sin(Math.PI * t) * 0.018 * H, y = lerp(tie.y, ky, t), z = lerp(tie.z, b.g.position.z, t);
      b.pts[i * 6] = x - 0.015 * H; b.pts[i * 6 + 1] = y; b.pts[i * 6 + 2] = z;
      b.pts[i * 6 + 3] = x + 0.015 * H; b.pts[i * 6 + 4] = y; b.pts[i * 6 + 5] = z;
    }
    b.line.geometry.attributes.position.needsUpdate = true;
  }
  function popBalloon() {
    const b = balloon;
    if (!b || b.popped) return;
    b.popped = performance.now();
    snap();
    sfx("pop_1", 0.9);
    b.ball.visible = b.knot.visible = b.line.visible = false;
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.016 * H, 8, 6), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x8ff2ff : 0xffffff }));
      const a = (i / 14) * Math.PI * 2 + rand(-0.2, 0.2);
      m.position.copy(b.g.position);
      m.userData.v = new THREE.Vector3(Math.cos(a), Math.sin(a), rand(-0.4, 0.4)).multiplyScalar(H * rand(0.9, 1.6));
      m.frustumCulled = false;
      stage.scene.add(m);
      b.parts.push(m);
    }
  }
  function dropBalloon() {
    const b = balloon;
    if (!b) return;
    balloon = null;
    for (const m of [b.ball, b.knot, b.line, ...b.parts]) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); }
    b.g.removeFromParent();
  }

  // a click on her balloon pops it (Divya, 8 Dec: "the balloon always over her head, unless I pop it"): where it is
  // on the page, from her own drawing
  function balloonHit(x, y) {
    const b = balloon;
    if (!b || b.popped || introOn || root.dataset.show !== "on") return false;
    const r = canvas.getBoundingClientRect();
    const p = b.g.position.clone().project(stage.camera), q = b.g.position.clone().setY(b.g.position.y + 0.2 * H * b.size).project(stage.camera);
    const px = r.left + ((p.x + 1) / 2) * r.width, py = r.top + ((1 - p.y) / 2) * r.height, rad = (Math.abs(q.y - p.y) / 2) * r.height * 1.25;
    return Math.hypot(x - px, y - py) <= Math.max(rad, 16);
  }

  // ---------------------------------------------------------------- the rope the car tows the C by, and its magnet
  // a line in her layer, in front of the car, from its tail (a) to the C (b), hanging a little; at its end a
  // round silver magnet, flat on the C (Divya, 8 Dec: "have some magnet at the end of the thread to attach to
  // the C", "instead of the thread breaking"): the C is let go by the magnet, and the rope goes on whole, its magnet
  // trailing after the car
  let ropeEl = null;
  function ropeDraw(ax, ay, bx, by, sag = 0) {
    if (!ropeEl) {
      const NS = "http://www.w3.org/2000/svg", mk = (tag, at) => { const el = document.createElementNS(NS, tag); for (const k in at) el.setAttribute(k, at[k]); return el; };
      const svg = mk("svg", { "aria-hidden": "true" }), path = mk("path", { fill: "none", stroke: "#d9f6ff", "stroke-opacity": "0.85", "stroke-linecap": "round" });
      svg.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none";
      // the magnet: a round silver one, a thick coin (Divya, 8 Dec: "not the typical magnet", with a picture of a
      // nickel disc), seen from its side: its flat face on the C at 1, its back, with the rope's eye, towards the car
      const defs = mk("defs", {}), grad = (id, x2, y2, stops) => {
        const g = mk("linearGradient", { id, x1: "0", y1: "0", x2, y2 });
        for (const [o, col] of stops) g.append(mk("stop", { offset: o, "stop-color": col }));
        defs.append(g);
      };
      grad("curl-mag-side", "0", "1", [["0", "#F7FAFC"], ["0.2", "#C9D2DA"], ["0.5", "#7E8A95"], ["0.72", "#AEB8C1"], ["1", "#5C6771"]]);
      grad("curl-mag-face", "1", "1", [["0", "#FFFFFF"], ["0.45", "#D5DCE2"], ["1", "#8E99A4"]]);
      const mag = mk("g", {});
      mag.append(mk("ellipse", { cx: "1", cy: "0", rx: "0.16", ry: "0.5", fill: "#4E5861" }),
        mk("rect", { x: "0.6", y: "-0.5", width: "0.4", height: "1", fill: "url(#curl-mag-side)" }),
        mk("ellipse", { cx: "0.6", cy: "0", rx: "0.16", ry: "0.5", fill: "url(#curl-mag-face)", stroke: "#6B7680", "stroke-width": "0.025" }),
        mk("circle", { cx: "0.52", cy: "0", r: "0.075", fill: "#39424A" }));
      svg.append(defs);
      svg.append(path, mag);
      layer.insertBefore(svg, canvas);
      ropeEl = { svg, path, mag };
    }
    const m = fs * 0.1, a = Math.atan2(by - ay, bx - ax) * 0.6;            // how wide it is across; it lies nearly level
    const ex = bx - Math.cos(a) * m * 0.5, ey = by - Math.sin(a) * m * 0.5;     // the rope ends at the eye in its back
    ropeEl.path.setAttribute("stroke-width", Math.max(3, fs * 0.011).toFixed(1));
    ropeEl.path.setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${((ax + ex) / 2).toFixed(1)} ${((ay + ey) / 2 + sag).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    ropeEl.mag.setAttribute("transform", `translate(${(bx - Math.cos(a) * m).toFixed(1)} ${(by - Math.sin(a) * m).toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(1)}) scale(${m.toFixed(1)})`);
    ropeEl.svg.style.display = "";
  }
  function ropeHide() { if (ropeEl) ropeEl.svg.style.display = "none"; }

  // ---------------------------------------------------------------- her car: J's hero car
  // J's own car for her (models/car.glb: the car of his film, from his curl-site; his paint for it, from his
  // peek.js, set closer to his film: carPaint()), at his film's own size beside her: a long, low car (she sits up on
  // her seat's edge, so that her face is over its door). It has its own canvas, behind hers
  // (she sits in front of her own seat), and hers is cut at its door line while she sits in it, so that its door hides
  // her below the waist; seen from her side with no lens (an orthographic camera), so a pixel of the page is a pixel of
  // it. Its file is packed (Draco: models/draco/, from three.js r182, as J's site has
  // it) and heavy (1.4 million triangles): it is unpacked, its shaders made and it is drawn once, unseen, while the page
  // sets itself up, before anything moves (models/ is kept out of 3d/, which the preview copies whole).
  const CYAN = new THREE.Color(0.0, 0.85, 1.0), discPaint = new WeakMap();
  function carPaint(m) {                                                   // J's paint for it, from his page (curl-site/peek.js), set closer to his film
    const n = m.name || "";
    if (n === "HeroCar_Pearl") return new THREE.MeshPhysicalMaterial({ color: 0xe6e9ec, roughness: 0.3, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 0.8 });
    if (n === "HeroCar_Lights") return new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.3), toneMapped: false });
    // its cyan lines and the lit parts of its wheels: at full brightness, as in J's film (his page makes them glow
    // with a bloom this canvas does not have); the callipers a little less, so that the rings of light lead
    if (n === "HeroCar_Cyan" || n === "ring") return new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.15), toneMapped: false });
    if (n === "calliper") return new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(0.8), toneMapped: false });
    if (n === "HeroCar_Glass") return new THREE.MeshPhysicalMaterial({ color: 0x0a1218, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.7, envMapIntensity: 1.5 });
    if (n === "HeroCar_Carbon") return new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.42, metalness: 0.55, envMapIntensity: 0.55 });   // dark, as in his pictures (it came out pale under this sky)
    if (n === "tyre") return new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.9 });
    if (n === "rim" || n === "hat" || n === "bolt") return new THREE.MeshStandardMaterial({ color: 0x2a2e34, roughness: 0.35, metalness: 0.85 });
    // The parts his file has black are black here too. Under this canvas's sky his page's paint for them came out
    // pale: a grey plank under the car, across its wheels (its floor), and a grey band round its cockpit (Divya, 7 Dec:
    // "it needs some correction in the car's structure, like J developed, look at its feel"). Its floor and its wheel
    // wells take no light at all; its cockpit's edge, its inside and its seats are near black, with a little shine.
    if (n === "dark") return new THREE.MeshBasicMaterial({ color: 0x040405 });
    if (n === "HeroCar_Trim") return new THREE.MeshStandardMaterial({ color: 0x0e0f12, roughness: 0.42, metalness: 0.0, envMapIntensity: 0.4 });
    if (n === "HeroCar_Inner" || n === "HeroCar_Seat") return new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.6, metalness: 0.0, envMapIntensity: 0.25 });
    // its brake discs: light behind the spokes, with dark holes, as in his film. (His file's picture for them is the
    // holes alone, white on black, which drew the discs black with white dots: it is turned over here.)
    if (n === "rotor") {
      if (discPaint.has(m)) return discPaint.get(m);
      const mat = new THREE.MeshStandardMaterial({ color: 0x8f959c, roughness: 0.5, metalness: 0.25 });
      const pic = m.map && m.map.image;
      if (pic) {
        const cv = document.createElement("canvas");
        cv.width = cv.height = 512;
        const g = cv.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 512, 512);
        g.globalCompositeOperation = "difference";
        g.drawImage(pic, 0, 0, 512, 512);
        const t = new THREE.CanvasTexture(cv);
        t.colorSpace = THREE.SRGBColorSpace;
        t.flipY = m.map.flipY;
        mat.map = t;
      }
      discPaint.set(m, mat);
      return mat;
    }
    return new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone().multiplyScalar(3).addScalar(0.05) : 0x22262b, roughness: 0.6, metalness: 0.3 });
  }
  let car = null, carAhead = null;
  async function buildCar() {
    const cv = document.createElement("canvas");
    cv.className = "curl-live";
    cv.setAttribute("aria-hidden", "true");
    cv.style.opacity = "0";
    layer.insertBefore(cv, canvas);                                        // before hers: behind her
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, premultipliedAlpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    // the surroundings its paint shines with: a soft sky and three lamps
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 d; void main(){ float u = smoothstep(-0.3, 0.9, d.y); gl_FragColor = vec4(mix(vec3(0.015, 0.03, 0.045), vec3(0.55, 0.75, 0.92), u), 1.0); }",
    })));
    for (const [x, y, z, s, k] of [[-2.4, 3.2, 2.4, 2.6, 6], [2.8, 1.6, -1.8, 1.6, 4], [0.6, 2.4, 3.2, 1.4, 3]]) {
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide }));
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      env.add(panel);
    }
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0, 0.05, 50).texture;
    pm.dispose();
    env.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    scene.add(new THREE.HemisphereLight(0xe8f6ff, 0x0b1a24, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(-2, 4, 3);
    scene.add(key);
    // the car, unpacked
    const { DRACOLoader } = await import("./models/draco/DRACOLoader.js");
    const draco = new DRACOLoader();
    draco.setDecoderPath("./models/draco/");
    const gl = new GLTFLoader();
    gl.setDRACOLoader(draco);
    const file = await gl.loadAsync("./models/car.glb");
    draco.dispose();
    const root = file.scene, wheels = [];
    let body = null;
    root.traverse((o) => {
      if (o.isMesh) { o.material = carPaint(o.material); o.frustumCulled = false; }
      if (/^wheel_.._spin$/.test(o.name)) wheels.push(o);
      if (o.name === "Body") body = o;
    });
    const carG = new THREE.Group(), turn = new THREE.Group();
    turn.add(root);
    carG.add(turn);
    scene.add(carG);
    // its soft shadow, under it in its own frame (the file's: its length along X)
    const fileBox = new THREE.Box3().setFromObject(root), fileMid = fileBox.getCenter(new THREE.Vector3()), fileSize = fileBox.getSize(new THREE.Vector3());
    if (!blobTex) blobTex = glowTexture();
    const blot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
    blot.rotation.x = -Math.PI / 2;
    blot.position.set(fileMid.x, fileBox.min.y + 0.005, fileMid.z);
    blot.scale.set(fileSize.x * 1.15, fileSize.z * 1.5, 1);
    turn.add(blot);
    // its nose (-X in the file) where it goes: to the left of the screen, turned a little towards you; its middle on
    // the floor at the origin
    const right = new THREE.Vector3().crossVectors(stage.view.clone().negate(), new THREE.Vector3(0, 1, 0)).normalize();
    const flat = new THREE.Vector3(stage.view.x, 0, stage.view.z).normalize();
    const fwd = right.clone().negate().addScaledVector(flat, 0.32).normalize();
    turn.rotation.y = Math.atan2(fwd.z, -fwd.x);
    carG.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), mid = box.getCenter(new THREE.Vector3());
    turn.position.set(-mid.x, -box.min.y, -mid.z);
    carG.updateMatrixWorld(true);
    box.setFromObject(root);
    // the camera: her side, no lens, in its own axes; the canvas just big enough for it at her scale
    // pixels for one of its metres: she is a metre tall beside it, J's own proportion (his film has her at 98 cm): a
    // long, low car (at first she was drawn as if 1.35 m tall, and it looked short and small beside her)
    const ppu = T / 1.0;
    const camU = new THREE.Vector3().crossVectors(right, stage.view.clone().negate()).normalize();
    let r0 = Infinity, r1 = -Infinity, u0 = Infinity, u1 = -Infinity;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const p = new THREE.Vector3(x, y, z), a = p.dot(right), b = p.dot(camU);
      r0 = Math.min(r0, a); r1 = Math.max(r1, a); u0 = Math.min(u0, b); u1 = Math.max(u1, b);
    }
    r0 -= 0.1; r1 += 0.1; u0 -= 0.12; u1 += 0.1;                           // a little room round it (its shadow, its lamps' glow)
    const W = Math.ceil((r1 - r0) * ppu), Hc = Math.ceil((u1 - u0) * ppu);
    const cam = new THREE.OrthographicCamera(r0, r1, u1, u0, 0.01, 100);
    cam.position.copy(stage.view).multiplyScalar(30);
    cam.up.copy(camU);
    cam.lookAt(0, 0, 0);
    cam.updateMatrixWorld();
    cv.style.width = W + "px";
    cv.style.height = Hc + "px";
    // The floor shines under it, as in J's film: its picture again, upside down under its wheels, and gone within
    // half their height (her first words stand just under it). The mirror's line is where its two near wheels stand,
    // between the two (the one in front stands a little lower on the screen: the car is turned towards you); the fade
    // is given the car's own way up, not the mirror's. Where a browser has no such mirror (Firefox) there is none.
    const stand = wheels.map((w) => w.getWorldPosition(new THREE.Vector3())).sort((p, q) => q.dot(stage.view) - p.dot(stage.view)).slice(0, 2).map((p) => p.setY(0).dot(camU));
    const foot = Math.round((stand.length ? stand.reduce((x, y) => x + y, 0) / stand.length - u0 : 0.12) * ppu);   // from the canvas's foot up to that line
    cv.style.webkitBoxReflect = `below ${-2 * foot + 2}px linear-gradient(to top, transparent ${foot}px, rgba(0,0,0,.42) ${foot}px, transparent ${Math.round(foot + 0.36 * ppu)}px)`;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 2048 / W));
    renderer.setSize(W, Hc, false);
    // her seat: the cushion on the side nearest you (as J has it), her feet on it
    const cushions = [];
    root.traverse((o) => { if (/^seat_cushion/.test(o.name)) cushions.push(o.getWorldPosition(new THREE.Vector3())); });
    cushions.sort((a, b) => b.dot(stage.view) - a.dot(stage.view));
    const seat = (cushions[0] || new THREE.Vector3(0, 0.45, 0)).clone();
    seat.y += 0.24;                                                        // she sits up on her seat's edge, so that her face is over the door (at J's size only her curl would be)
    // the door line beside her: the highest point of the cockpit's edge within 30 cm of her seat, along the car, on
    // her side of it (the edge rises higher behind the seats)
    let rim = null;
    root.traverse((o) => { if (!rim && o.isMesh && /^cockpit_edge/.test(o.name)) rim = o; });
    let beltY = -Infinity;
    if (rim) {
      const pos = rim.geometry.attributes.position, v = new THREE.Vector3(), d = new THREE.Vector3();
      const side = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), fwd).normalize();
      if (side.dot(stage.view) < 0) side.negate();                         // towards you
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(rim.matrixWorld);
        d.subVectors(v, seat);
        if (Math.abs(d.dot(fwd)) < 0.3 && d.dot(side) > 0) beltY = Math.max(beltY, v.y);
      }
    }
    if (!isFinite(beltY)) beltY = seat.y + 0.3;
    const belt = new THREE.Vector3(seat.x, beltY, seat.z);
    const k = {
      cv, renderer, scene, cam, carG, body, bodyRest: body ? body.position.y : 0, wheels, ppu, W, Hc,
      ox: -r0 * ppu, oy: u1 * ppu,                                         // where its middle on the floor is on its canvas
      front: r0 * ppu, back: r1 * ppu,                                     // its left and right ends, from its middle
      seatDx: seat.dot(right) * ppu, seatDy: -seat.dot(camU) * ppu,        // her feet, from its middle on the floor
      beltDy: -belt.dot(camU) * ppu,                                       // its door line beside her, from its middle on the floor
      x: 0, y: 0, pitch: 0, pitchV: 0, away: false, v: 0, live: false, drawnX: NaN,
    };
    if (Q.has("debug")) window.__car = { seatY: +seat.y.toFixed(3), beltY: +beltY.toFixed(3), seatDx: Math.round(k.seatDx), seatDy: Math.round(k.seatDy), beltDy: Math.round(k.beltDy), W, Hc, front: Math.round(k.front), back: Math.round(k.back) };
    // The ring of light round each wheel. In his file it is a wire a millimetre thick, which his film makes glow; here
    // it would be thinner than a pixel, so a band of light is laid on the rim's edge, and its glow round it (the
    // wheel's axle is its z; the far wheels' bands face away, and are not drawn). Added last: the car has been measured
    // and stood on the floor without them (the glow reaches a little under its wheels).
    const bandGeo = new THREE.RingGeometry(0.259, 0.283, 96), haloGeo = new THREE.PlaneGeometry(0.8, 0.8);
    const bandMat = new THREE.MeshBasicMaterial({ color: CYAN.clone().multiplyScalar(1.2), toneMapped: false });
    const haloMat = new THREE.MeshBasicMaterial({ map: ringGlowTexture(), color: CYAN, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    for (const w of wheels) {
      const band = new THREE.Mesh(bandGeo, bandMat), halo = new THREE.Mesh(haloGeo, haloMat);
      band.position.z = 0.162;                                             // just proud of the tyre's wall
      halo.position.z = 0.166;
      halo.renderOrder = 2;
      band.frustumCulled = halo.frustumCulled = false;
      w.add(band, halo);
    }
    // and the glow of its lamps: at its nose on your side and at its tail, in front of it; the far one at its nose
    // (it is turned a little towards you) behind whatever hides it
    if (body) for (const [x, y, z, w, h, over] of [[-1.77, -0.065, 0.64, 0.62, 0.3, true], [1.82, 0.2, 0.56, 0.36, 0.2, true], [-1.77, -0.065, -0.64, 0.5, 0.26, false]]) {
      const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: blobTex, color: CYAN, transparent: true, opacity: 0.5, depthWrite: false, depthTest: !over, blending: THREE.AdditiveBlending, toneMapped: false }));
      lamp.position.set(x, y, z);
      lamp.scale.set(w, h, 1);
      lamp.renderOrder = 3;
      body.add(lamp);
    }
    // its shaders made, and its shapes sent to the screen once, unseen
    if (renderer.compileAsync) await renderer.compileAsync(scene, cam);
    renderer.render(scene, cam);
    return k;
  }
  async function makeCar() {
    if (!car) { car = carAhead || (await buildCar()); carAhead = null; }
    return car;
  }
  async function carEarly() {                                              // made while the page sets itself up
    if (car || carAhead) return;
    try { carAhead = await buildCar(); } catch (e) { console.warn("No car:", e); }
  }
  function moveCar(x, dt) {                                                // to x on the floor (page), its wheels turning as far
    const dx = x - car.x;
    car.x = x;
    const turnBy = -dx / (0.35 * car.ppu);                                 // its wheels are 0.35 m round the middle
    for (const w of car.wheels) w.rotation.z += turnBy;
    if (car.body && dt > 0) car.body.position.y = car.bodyRest + Math.sin(performance.now() / 50) * 0.006 * clamp(Math.abs(dx) / dt / (car.ppu * 3), 0, 1);
  }
  function drawCar(dt) {
    if (!car.live) return;
    if (car.away) {                                                        // it drives on, faster and faster, and away;
      if (car.slowTo) car.v = Math.max(car.slowTo, car.v - car.ppu * 5 * dt);   // or, its C dropped, it slows down and rolls out (Divya, 8 Dec)
      else car.v = Math.min(car.v + car.ppu * 10 * dt, car.ppu * 12);
      moveCar(car.x - car.v * dt, dt);
      if (car.x + car.back < -T) return parkCar();
    }
    if (tick % 3 === 0) carSound(clamp(Math.abs(car.x - (car.heardX ?? car.x)) / Math.max(dt * 3, 0.016) / (car.ppu * 5), 0.12, 1.2), car.x / innerWidth);
    if (tick % 3 === 0) car.heardX = car.x;
    car.pitchV += (-60 * car.pitch - 7 * car.pitchV) * dt;                 // J's spring for its rock
    car.pitch += car.pitchV * dt;
    if (car.body) car.body.rotation.z = -car.pitch * 0.05;
    car.cv.style.transform = `translate3d(${(car.x - car.ox).toFixed(1)}px, ${(car.y - car.oy).toFixed(1)}px, 0)`;   // its place: every frame
    // its picture is heavy (1.4 million triangles): drawn every third frame while it drives (its wheels turn), every
    // other frame while it rocks to a stop, and not at all while it stands still
    const seen = car.cv.style.opacity === "1", drives = Math.abs(car.x - car.drawnX) > 0.2, rocks = Math.abs(car.pitch) > 0.004 || Math.abs(car.pitchV) > 0.02;
    if (!seen || (drives && tick % 3 === 0) || (!drives && rocks && (tick & 1)) || (!drives && !rocks && car.drawnX !== car.x)) {
      car.renderer.render(car.scene, car.cam);
      car.drawnX = car.x;
    }
    if (!seen) car.cv.style.opacity = "1";
  }
  function parkCar() {                                                     // out of sight, and kept (her name may be brought in again)
    Object.assign(car, { live: false, away: false, v: 0, slowTo: 0, heardX: undefined });
    carSound(0);
    car.cv.style.opacity = "0";
  }
  function putAway(k) {
    k.scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { if (o.material.map && o.material.map !== blobTex) o.material.map.dispose(); o.material.dispose(); }
    });
    if (k.scene.environment) k.scene.environment.dispose();
    k.renderer.dispose();
    k.cv.remove();
  }

  // ---------------------------------------------------------------- how her name arrives: each letter brought by one of them
  // Divya, 7 Dec: "each letter picked and dropped by each Curl character ... the car bringing the C ... the u curling
  // in from right to left ... the r sliding in, pushed ... the balloon Curl drops the l"; then: "the car should show
  // up early and drive in slowly ... give a second before the next letter ... a little slower than before ... give
  // each letter-carrying Curl a proper show of the behaviour she wants to show". So: one after another, unhurried,
  // each with a moment of her own once her letter is down, and a second before the next one comes (about 21 seconds):
  // (As Divya set it on 8 Dec: the rope, the kick, the push, and the balloon that stays.)
  //   C: towed in on a rope tied to J's car, Dash at the wheel; the rope lets go, the C drops into its place, the car
  //      drives on; she jumps out and lands on it. Her moment: a ta-da and a wink (the cool one).
  //   u: Bop walks it in from the right edge and kicks it; it flies up, rolls and rocks to a stop; she hops after it
  //      and up onto its left side. Her moment: a dance to her music (the happy one).
  //   r: it slides in, Zip gliding in with it on her skates; a huff, and up she jumps onto its left side. Her moment:
  //      a turn on her skates (the lively one).
  //   l: under Curl's feet, under her balloon; she lets it go, it drops into its place, she comes down onto it and
  //      looks about. Her balloon stays over her head until you pop it. Her moment: a giggle and hearts (the loving one).
  // A letter in someone's hands is `carried` (its place comes from cx, cy, rot: letterDraw()).
  async function friendJump(m, to, tok, dur = 660, over = null) {          // her jump to a place on the page (her feet); over: a height on the page she clears on the way
    const from = { x: m.home.x + m.tx, y: m.home.y + m.ty }, [up, down] = AIR.jump;
    const ts = (down - up) / m.c.fps / (dur / 1000);
    m.c.play("jump");
    if (m.c.actions.jump) m.c.actions.jump.timeScale = ts;
    let peak = Math.max(0.3 * T, (from.y - to.y) * 0.12 + 0.3 * T);
    if (over !== null) peak = Math.max(peak, (from.y + to.y) / 2 - over);
    await anim(dur, (k) => {
      const e = ease(k);
      m.tx = lerp(from.x, to.x, e) - m.home.x;
      m.ty = lerp(from.y, to.y, e) - Math.sin(Math.PI * k) * peak - m.home.y;
    }, tok, (up / m.c.fps / ts) * 1000);
    m.squash = 0.75; m.squashV = 0;
  }
  const later = (m, sec, f) => m.timers.push([performance.now() + sec * 1000, f]);
  const DELIVER = {
    async C(tok) {
      const m = who.dash, sp = springs[0], g = G[0];
      await makeCar();
      if (tok !== token) throw new Abort();
      // The C is towed in on a rope tied to the car's tail (Divya, 8 Dec: "I want the car to drop the letter C using
      // a rope tied to the car"): its foot off the floor, leaning back from the pull. The car does not stop: when the
      // C is nearly over its place the rope lets go, the C swings the last of the way and drops, and the car drives
      // on with its rope trailing. Dash, at the wheel, jumps up out of her seat a moment before, turns over in the
      // air while the car drives on from under her, and lands inside the round of the C as it comes to rest (9 Dec:
      // she stood on top of it before), and waves.
      const rope = fs * 0.17, lift = fs * 0.12, tilt = 0.13, skid = fs * 0.16;   // (a short rope; the C well off the floor, so that it is seen to drop)
      const tieDx = 1.86 * car.ppu, tieDy = -0.6 * car.ppu;                // where the rope is tied: its tail, by its lamp
      const xRel = g.left + skid - rope - tieDx;                           // where the car is when the rope lets go
      const x0 = innerWidth - car.front - car.W * 0.12;                    // its nose just past the right edge: it is seen at once
      // its drive: steady, then slowing down over its last second to a third of its speed as it drops the C; from
      // there it rolls on out slowly (Divya, 8 Dec: "I want the car to slow down after dropping")
      const Td = clamp(((x0 - xRel) / (fs * 0.85)) * 1000, 4200, 6800), brake = 1500, slow = 0.26;   // (slower still: Divya, 8 Dec, twice)
      const v = (x0 - xRel) / ((Td - brake + (brake * (1 + slow)) / 2) / 1000);   // its steady speed (pixels a second)
      const carAt = (ms) => {                                               // where it is, `ms` into its drive
        const b = Math.max(0, ms - (Td - brake)), q = b / brake;
        return x0 - (v * Math.min(ms, Td - brake)) / 1000 - (v * (b - ((1 - slow) * q * b) / 2)) / 1000;
      };
      Object.assign(car, { y: base, x: x0, away: false, v: 0, pitch: 0, pitchV: 0, live: true });
      const bob = () => (car.body ? (car.body.position.y - car.bodyRest) * car.ppu : 0);
      const tie = () => ({ x: car.x + tieDx, y: base + tieDy - bob() });
      const knotUp = (base - g.top) * 0.3, knotX = () => g.left + sp.cx + (g.right - g.left) * 0.045 + fs * 0.02;   // its knot on the C: low on its back
      let leapt = false;
      const tow = (now) => {
        const t = tie();
        sp.cx = t.x + rope - g.left;
        sp.cy = -lift - Math.abs(Math.sin(now / 95)) * fs * 0.006;         // it bumps along
        sp.rot = tilt + Math.sin(now / 150) * 0.012;
        ropeDraw(t.x, t.y, knotX() + knotUp * Math.sin(sp.rot), base - knotUp + sp.cy, fs * 0.014);
        if (!leapt) { m.tx = car.x + car.seatDx - m.home.x; m.ty = base + car.seatDy - bob() - m.home.y; }
      };
      Object.assign(sp, { carried: true, rot: tilt, piv: 0 });
      Object.assign(m, { shown: true, on: false, rot: 0, door: base + car.beltDy });
      m.cv.classList.remove("behind");
      m.cv.style.zIndex = "5";                                             // in front of the car (it hides her below its door)
      m.c.play("sit");
      m.c.setFace("pleased");
      tow(performance.now());
      letterDraw(sp);                                                      // (where it starts from, before it is seen: no flash in its own place)
      sp.el.style.opacity = "1";
      // her jump: she leaves her seat when it is about under her place on the C, and lands as the C comes to rest
      let before = 1200;
      while (before > 450 && carAt(Td - before) + car.seatDx > m.home.x + T * 0.1) before -= 10;
      const leapMs = before + 430;
      const [up, down] = AIR.jump, ts = (down - up) / m.c.fps / (leapMs / 1000), crouch = (up / m.c.fps / ts) * 1000;
      anim(1, () => { m.c.setFace(null); m.c.play("hello"); }, tok, Math.max(0, Td - before - crouch - 1500)).catch(() => {});   // a wave on the way in
      anim(1, () => { m.c.play("jump"); if (m.c.actions.jump) m.c.actions.jump.timeScale = ts; }, tok, Math.max(0, Td - before - crouch)).catch(() => {});
      let from = null;
      const leap = anim(leapMs, (k) => {
        if (!from) { from = { x: m.home.x + m.tx, y: m.home.y + m.ty }; leapt = true; m.door = null; }
        const e = ease(k);
        m.tx = lerp(from.x, m.home.x, e) - m.home.x;
        m.ty = lerp(from.y, m.home.y, e) - Math.sin(Math.PI * k) * T * 0.75 - m.home.y;
        m.rot = (-2 * Math.PI + m.lie) * ease(clamp((k - 0.12) / 0.7, 0, 1));   // once over, backwards, and into her slant
        if (k > 0.6 && m.behind && !m.cv.classList.contains("behind")) { m.cv.style.zIndex = ""; m.cv.classList.add("behind"); }   // she comes down behind the C
      }, tok, Td - before);
      leap.catch(() => {});                                                // (it is waited for below)
      await anim(Td, (k, now, dt) => { moveCar(carAt(k * Td), dt); tow(now); }, tok);
      clink();
      car.away = true;                                                     // the magnet lets go of the C: the car slows down and rolls on out,
      car.v = v * slow;
      car.slowTo = v * 0.2;
      const end = { x: knotX() + knotUp * Math.sin(sp.rot), y: base - knotUp + sp.cy }, cx0 = sp.cx;
      anim(9000, (k) => {                                                  // its rope whole, its magnet falling to the floor and trailing after it,
        if (!car.live) return ropeHide();
        const t = tie(), a = clamp(k * 17, 0, 1);
        ropeDraw(t.x, t.y, lerp(end.x, t.x + rope * 0.94, a), lerp(end.y, base - fs * 0.03, easeIn(a)), fs * 0.02 * (1 - a));
      }, tok).then(ropeHide, ropeHide);
      await anim(430, (k) => {                                             // and the C swings on to its place and drops
        const e = easeOut(k);
        sp.cx = cx0 * (1 - e); sp.cy = -lift * (1 - k * k); sp.rot = tilt * (1 - e);
      }, tok);
      Object.assign(sp, { carried: false, cx: 0, cy: 0, rot: 0 });
      kick(0, 0.9, 2.2, 0.35);                                             // down with a thud
      thud(1);
      await leap;                                                          // Dash lands on it
      m.cv.style.zIndex = "";
      Object.assign(m, { tx: 0, ty: 0, rot: 0, on: true, squash: 0.95, squashV: 0 });
      kick(0, 0.6, 1.7);
      NATURE.dash.show(m);
    },
    async u(tok) {
      // Zip kicks the u in (Divya, 8 Dec: "I want the Curl character to kick the letter u, and it should roll off
      // and land"): she walks it in from the right edge, winds up, kicks; it flies up, comes down rolling, bumps
      // along and rocks to a stop in its place; she hops after it and up onto the top of its left side, and skates
      // it as a ramp from there (9 Dec: it was Bop, who then stood on its left side).
      const m = who.zip, sp = springs[1], g = G[1];
      const half = (g.right - g.left) / 2, tall = (base - g.top) / 2, side = half + T * 0.4;   // Bop behind it, at its side
      const Dk = Math.max(fs * 0.5, innerWidth - g.cx - half - T * 1.5);    // where it stands to be kicked: by the right edge, all of her in view
      const Din = innerWidth - g.left + fs * 0.9;                          // from past the right edge
      const turns = Math.max(1, Math.round(Dk / (2 * Math.PI * 0.32 * fs))); // whole turns: it comes to rest upright
      Object.assign(sp, { carried: true, cx: Din, cy: 0, rot: 0.05, piv: docRect(sp.el).bottom - (g.top + base) / 2 });
      Object.assign(m, { shown: true, on: false, door: null, tx: g.cx + Din + side - m.home.x, ty: base - m.home.y, rot: -0.1 });
      m.c.play("walk");
      m.c.setFace("joy");
      letterDraw(sp);                                                      // (where it starts from, before it is seen: no flash in its own place)
      sp.el.style.opacity = "1";
      await anim(950, (k) => {                                             // she walks it in
        const e = easeOut(k);
        sp.cx = lerp(Din, Dk, e);
        sp.rot = 0.05 * (1 - k);
        m.tx = g.cx + sp.cx + side - m.home.x;
        m.rot = -0.1 * (1 - k);
      }, tok);
      m.c.play(m.c.info.start);
      await wait(0.22, tok);
      const bx = m.tx;
      m.c.setFace("focused");
      await anim(320, (k) => { const e = ease(k); m.rot = 0.3 * e; m.tx = bx + T * 0.12 * e; }, tok);   // she winds up,
      m.c.play("hop");
      await anim(120, (k) => { m.rot = lerp(0.3, -0.38, k); m.tx = bx + T * lerp(0.12, -0.2, k); }, tok);   // and kicks
      Object.assign(m, { squash: 0.5, squashV: 0 });
      thud(0.7);                                                           // her kick,
      sfx("boing", 0.8);
      whoosh(0.5, 0.7);
      let turn = Math.floor((2 * turns * Math.PI) / (Math.PI / 2));
      m.c.setFace("joy");
      anim(380, (k) => { m.rot = -0.38 * (1 - ease(k)); m.tx = bx - T * 0.2 * (1 - ease(k)); }, tok).catch(() => {});   // (she straightens)
      await anim(1800, (k) => {
        const e = 1 - Math.pow(1 - k, 2.2);                                // off it goes, then slowing to a stop
        const air = clamp(k / 0.3, 0, 1);                                  // up from her kick and down again, then rolling
        sp.cx = Dk * (1 - e);
        sp.rot = 2 * Math.PI * turns * (1 - e);
        // it is not round: turning about its middle, it is lifted by as much as its corners would go through the floor
        sp.cy = -Math.sin(Math.PI * air) * fs * 0.2 - (Math.abs(half * Math.sin(sp.rot)) + Math.abs(tall * Math.cos(sp.rot)) - tall);
        const q = Math.floor(sp.rot / (Math.PI / 2));                      // each corner it comes down on, once it is rolling
        if (q !== turn) { turn = q; if (air >= 1) thud(0.4); }
      }, tok);
      Object.assign(sp, { carried: false, cx: 0, cy: 0, rot: 0 });
      kick(1, 0.3, 0.5, -0.8);                                             // it rocks to a stop
      thud(0.6);
      m.rot = 0;
      m.c.setFace(null);
      // she hops after it, along the floor, then over the u and onto the top of its left side
      const sx = m.home.x + m.tx, ex = g.right + T * 0.45, n = clamp(Math.round((sx - ex) / (T * 2.4)), 1, 3);
      for (let i = 1; i <= n; i++) await friendJump(m, { x: lerp(sx, ex, i / n), y: base }, tok, 400);
      await friendJump(m, m.home, tok, 860, g.top - m.size * 0.35);
      Object.assign(m, { tx: 0, ty: 0, on: true });
      kick(1, 0.4, 0.9, 0.25);
      NATURE.zip.show(m);
    },
    async r(tok) {
      // The r slides in, Bop walking in beside it (Divya, 8 Dec: "the r needs to be slid; I don't want it pushed: it
      // doesn't suit"): one long, smooth glide that eases to a stop, both of them upright. Then she steps to its
      // foot and stands there, dancing to her music (9 Dec: it was Zip, who then jumped up onto it).
      const m = who.bop, sp = springs[2], g = G[2];
      const D = innerWidth - g.left + fs * 0.8;
      const side = g.right - g.cx + T * 0.3;                               // Bop beside it
      Object.assign(sp, { carried: true, cx: D, cy: 0, rot: 0, piv: 0 });
      Object.assign(m, { shown: true, on: false, door: null, tx: g.cx + D + side - m.home.x, ty: base - m.home.y, rot: 0 });
      m.c.play("walk");
      m.c.setFace("joy");
      letterDraw(sp);                                                      // (where it starts from, before it is seen: no flash in its own place)
      sp.el.style.opacity = "1";
      breath(2.0, 0.13, 2600, 500, 0.9, "bandpass", true);                 // its slide over the floor
      await anim(2100, (k) => {
        const e = 1 - Math.pow(1 - k, 2.6);                                // a glide, easing to a stop
        sp.cx = D * (1 - e);
        sp.rot = 0.03 * Math.sin(Math.PI * k) * (1 - k);                   // (it barely leans as it slows)
        m.tx = g.cx + sp.cx + side - m.home.x;
        m.rot = -0.05 * (1 - k);
      }, tok);
      Object.assign(sp, { carried: false, cx: 0, cy: 0, rot: 0 });
      kick(2, 0, 0.12, -0.12);                                             // it comes to rest beside the u, softly
      thud(0.3);
      m.rot = 0;
      m.c.setFace(null);
      m.c.play(m.c.info.start);
      m.c.aside("giggle", 0.8);                                            // (no huff: it was no work)
      await wait(0.8, tok);
      m.c.play(m.c.info.start);
      await friendJump(m, m.home, tok, 520);                               // a hop to the r's foot, under its arm: there she stays, dancing
      Object.assign(m, { tx: 0, ty: 0, rot: 0, on: true });
      NATURE.bop.show(m);
    },
    async l(tok) {
      const p = spots.l, sp = springs[3];
      const hang = fs * 0.22;                                              // she lets it go this far over its place
      const y0 = scrollY - T * 1.3 - (base - G[3].top), x0 = p.x + T * 0.7;   // from over the top of the window, the l under her feet
      Object.assign(cur, { x: x0, y: y0, tall: T });
      setLayer(false);
      makeBalloon();
      c.play("look_around");
      Object.assign(sp, { carried: true, cx: x0 - p.x, cy: y0 - p.y, rot: 0, piv: docRect(sp.el).bottom - G[3].top });   // it swings from its top
      letterDraw(sp);                                                      // (where it starts from, before it is seen: no flash in its own place)
      sp.el.style.opacity = "1";
      await tween(3000, (k, now) => {
        const e = easeOut(k);
        cur.y = lerp(y0, p.y - hang, e);
        cur.x = lerp(x0, p.x, e) + Math.sin(now / 620) * T * 0.09 * (1 - k);
        leanWant = Math.sin(now / 620 + 1.2) * 0.07 * (1 - k);
        sp.cx = cur.x - p.x; sp.cy = cur.y - p.y;
        sp.rot = -leanWant * 1.3;
        floor.material.opacity = 0;
      }, tok);
      leanWant = 0;
      c.setFace("surprised");                                              // she lets it go:
      const cx0 = sp.cx;
      await anim(270, (k) => { sp.cy = -hang * (1 - k * k); sp.cx = cx0 * (1 - k); sp.rot = 0; }, tok);   // down it drops, into its place
      Object.assign(sp, { carried: false, cx: 0, cy: 0, rot: 0 });
      kick(3, 0.75, 1.9);
      thud(1);
      kick(2, 0, 0.2, 0.3);                                                // (the r feels it)
      castReact("thud");
      c.setFace(null);
      await tween(1100, (k) => {                                           // and she comes down onto it
        const e = ease(k);
        cur.y = lerp(p.y - hang, p.y + give(3), e);
        cur.x = p.x;
        floor.material.opacity = shadow * k * k;
      }, tok);
      setTop("l");
      onSpot = true;
      squash = 0.45; squashV = 0;
      kick(3, 0.35, 0.8);
      c.play(c.info.start);
      await wait(0.25, tok);
      c.aside("look_around", 1.0);                                         // a second to look about, under her balloon:
      await wait(1.15, tok);                                               // it stays over her head until you pop it (balloonHit())
    },
  };
  let introOn = false;                                                     // the letters are on their way in
  async function intro(tok) {
    introOn = true;
    root.dataset.show = "intro";
    for (const sp of springs) { sp.ready = true; sp.el.style.animation = "none"; sp.el.style.opacity = "0"; }
    for (const m of cast.members) Object.assign(m, { shown: false, on: false });
    cast.shown = true;
    // each, then a second (her moment) before the next; in that second one of those who pop up may be made
    const pause = async () => { pops.go = cast.quick; try { await wait(1.0, tok); } finally { pops.go = false; } };
    await until(() => !pops.busy, tok, 1.5);                               // (not in the middle of making one of them)
    await DELIVER.C(tok);
    await pause();
    await DELIVER.u(tok);
    await pause();
    await DELIVER.r(tok);
    await pause();
    await DELIVER.l(tok);
    introOn = false;
    root.dataset.show = "on";
    castReact("landed");                                                   // her name is whole: a cheer, each her own way,
    (async () => { try { await doClip("giggle", tok, 1.0); await doClip("love", tok); } catch (e) { /* the page went away */ } })();   // and Curl's moment: a giggle, and hearts
  }
  // everything to where it belongs, at once (the page left the top while her name was arriving; or it is played again)
  function introSnap() {
    introOn = false;
    for (const sp of springs) {
      Object.assign(sp, { carried: false, cx: 0, cy: 0, rot: 0, ready: true });
      sp.el.style.opacity = "";
      sp.el.style.animation = "none";
    }
    for (const m of cast.members) {
      Object.assign(m, { tx: 0, ty: 0, rot: 0, door: null, on: true, shown: cast.ready, popT: 1 });
      m.cv.style.zIndex = "";
      m.cv.classList.toggle("behind", m.behind);
      const hop = m.c.actions.hop;
      if (hop && hop.paused) hop.paused = false;
      m.c.setFace(null);
      m.c.play(m.base);
    }
    if (cast.ready) cast.shown = true;
    if (car && car.live) { car.away = true; car.slowTo = 0; }
    ropeHide();
    root.dataset.show = "on";
  }
  // The plain arrival, when the letters cannot be brought (her friends or the car took too long to get ready, or
  // failed: a slow device's first visit): her name drops in by itself (play.css), her friends pop in when they are
  // ready, and she floats down under her balloon, lands on the l, and the balloon pops.
  async function plainArrival(tok) {
    root.dataset.show = "plain";
    for (const sp of springs) sp.el.style.opacity = "";
    await wait(1.1, tok);
    for (const sp of springs) { sp.ready = true; sp.el.style.animation = "none"; }
    if (!PLAIN) await until(() => cast.ready || cast.failed, tok, 6);       // (their making would stop her on her way down)
    castPop();
    if (cast.shown) await wait(0.7, tok);
    const p = spots.l, y0 = scrollY - T * 2.6, x0 = p.x + T * 0.5;
    Object.assign(cur, { x: x0, y: y0, tall: T });
    setLayer(false);
    makeBalloon();
    c.play("look_around");
    await tween(3200, (k, now) => {
      const e = easeOut(k);
      cur.y = lerp(y0, p.y, e);
      cur.x = lerp(x0, p.x, e) + Math.sin(now / 560) * T * 0.07 * (1 - k);
      leanWant = Math.sin(now / 560 + 1.2) * 0.07 * (1 - k);
      floor.material.opacity = shadow * k * k;
    }, tok);
    leanWant = 0;
    setTop("l");
    onSpot = true;
    squash = 0.45; squashV = 0;
    kick(3, 0.35, 0.8);
    castReact("landed");
    c.play(c.info.start);
    await wait(0.7, tok);                                                  // (her balloon stays, until you pop it)
    root.dataset.show = "on";
    await doClip("hello", tok);
  }

  // ---------------------------------------------------------------- the show, round and round
  // Who comes by, and how each says hi: her own way (Divya: "I should feel each Curl is a different person, each with
  // her own expression and actions"). A list of [what, seconds]: a move of hers, or a face (":name").
  const HI = {
    plain: { small: [["hello", 1.5]], big: [["hello", 1.5]], close: [[":happy", 0.8], [":wink", 0.9], [":joy", 0.8]], chill: [[":content", 0.9], [":wink", 1.0], [":happy", 0.9]] },   // Curl as she is: a look, a wink, a smile
    hoodie: { small: [["hello", 1.5]], big: [["hello", 1.5], ["giggle", 0.7]], close: [[":surprised", 0.6], ["giggle", 1.3]] },   // easy: a wave, a giggle
    merch: { small: [["nod", 0.8], [":wink", 0.7]], big: [["excited", 0.9], ["hello", 1.4]], close: [[":happy", 0.7], [":wink", 0.9], ["giggle", 0.9]], chill: [[":pleased", 1.0], [":happy", 0.9], [":wink", 0.9]] },   // proud of her cap: a nod and a wink; all excited; close: her eyes on you, a wink
    bucket: { small: [["boing", 1.2]], big: [["love", 2.0]], close: [[":surprised", 0.6], [":joy", 0.8], ["love", 1.6]] },   // sunny: a boing; hearts; close: wide eyes, then hearts
  };
  const VISITORS = ["plain", "merch"];                                     // right, then left                                    // right, then left (Divya, 8 Dec: "remove the third pop-up character, the blue-dressed Curl")
  let visit = 0;
  // she says hi: each step a move of hers for its seconds (a one-off move is played faster to fit them), or a face
  async function sayHi(m, list, tok) {
    for (const [what, sec] of list) {
      if (what[0] === ":") { m.showFace(what.slice(1), sec + 0.3); await wait(sec, tok); continue; }
      const cue = m.clips[what], a = m.actions[what];
      if (!cue || !a) continue;
      const full = cue.frames / m.fps;
      a.timeScale = cue.loop ? 1 : clamp(full / sec, 1, 1.9);
      m.play(what);
      await wait(cue.loop ? sec : full / a.timeScale + 0.05, tok);
      if (cue.loop) m.play(m.info.start);
    }
    m.play(m.info.start);
  }
  const ACTS = {
    // One of the three comes by to say hi, and nobody leaves her letter for it. They come two and two, as in the
    // recording Divya gave: one leans in from the side of the window, beside her name; as soon as she is gone the next
    // pops up from the bottom of the window in the far corner; then Curl has a moment of her own, and the next two
    // come from the other side. How each is seen (Divya: "make the angle the way it looks everything cute and good"):
    // - whole, or from her feet up, never a close-up: a little bigger than the ones on the letters at the side, twice
    //   as big at the bottom;
    // - turned a little to the middle of the page, and leaning to it (the one at the side just inside the window,
    //   the one at the bottom with her feet under it), her eyes on the mouse;
    // - clear of the words: the one at the bottom stands in the free corner beside her first words and the buttons
    //   (and beside the round button, on the left), her wave short of them; where a window has no such corner she
    //   leans in from the side instead. On a phone it is the other way round: at the side she would stand on the
    //   letters, and all the bottom of the window is free under the words, so there both pop up from the bottom;
    // - quick in, a hi of her own, quick out.
    // They share one canvas (theirs down the page), in front of everything for the moment.
    // ?act=edge and ?act=big play one kind only.
    async guest(tok, part = "") {
      if (!pops.ready || pops.ext || pops.state !== "hidden") { await wait(0.3, tok); return; }
      const have = VISITORS.filter((k) => pops.who[k]), want = VISITORS[visit % VISITORS.length], look = pops.who[want] ? want : have[visit % Math.max(1, have.length)];
      if (!look) { await wait(0.3, tok); return; }
      const m = pops.who[look].c;
      // Divya, 8 Dec: "only three pop-ups: right, left, left", and "the pop-up on the left big, focusing on the eyes":
      // the first leans in whole at the right of her name; the second comes close from the left edge, her face at
      // the middle of the window's height; the third comes up close from the bottom left, her eyes over its edge.
      // (?act=edge: the first kind; ?act=big: the two close ones, in turn.)
      const n = part === "edge" ? 0 : part === "big" ? 1 + (visit % 2) : visit % 3;
      // Then (Divya, 8 Dec: "the pop-up Curl is not nice: align it", and of four ways she chose the bottom corners):
      // all three rise from the bottom of the window in the free corners, touching neither her name nor the words:
      // the first beside the l, in the right corner; the two on the left in the left corner, under the round of the
      // C, bigger, as far as their eyes over the window's edge ("corner", below).
      // And then (Divya, 8 Dec, with a picture: Curl's curl and one eye, huge, coming in at the window's edge): "this
      // kind of pop-up: I want Curl's head curl and eyes, popping in at a little different size, angle and costume on
      // both sides". So three peek in, close, each her own (PEEK: who, which side, how tall in window heights, how
      // far her middle is inside the window's edge and how far down her curl's tip is, how much she leans in and
      // turns, and whether she comes from the side or from below): Curl as she is from the right, biggest, her curl
      // and one eye; the Curl cap from the left, both eyes; the hoodie from the bottom left, tilted most. They
      // stand in front of her name for the moment they are there.
      const PEEK = [
        { look: "plain", left: false, tall: 1.2, inside: 0.03, top: 0.1, lean: 0.2, yaw: 0.45, from: "side" },
        { look: "merch", left: true, tall: 0.98, inside: 0.02, top: 0.2, lean: 0.13, yaw: 0.34, from: "side" },
        { look: "hoodie", left: true, tall: 0.9, inside: 0.22, top: 0.4, lean: 0.3, yaw: 0.2, from: "below" },
      ];
      const P = PEEK[n];
      // And last (Divya, 8 Dec: "the right pop-up hides the letter l, and the left one is not too good: make the
      // pop-up Curl cool, cute, chill, professional"): two now, one from each bottom corner of the window, like her
      // picture: a big head round the corner, her curl up along the window's side and one eye on you. Each is as big
      // as its corner lets her be without touching her name or the words (NOOK: who, how far she leans to the
      // middle, how big at most in window heights). She glides in and out, with no bounce, and keeps a calm face.
      const NOOK = [{ look: "plain", left: false, lean: 0.3, most: 0.8 }, { look: "merch", left: true, lean: 0.24, most: 0.9, wide: 0.31 }];   // (wide: her cap is wider than her head)
      const N = NOOK[visit % NOOK.length];
      let kind = part === "edge" ? "edge" : part === "big" ? "peekin" : "nook";
      const left = kind === "nook" ? N.left : kind === "peekin" ? P.left : false;
      const side = left ? -1 : 1, mid = -side;                              // (mid: the way to the middle of the page)
      const [wordsL, wordsR, wordsB] = topWords(), room = left ? wordsL : innerWidth - wordsR;   // the corner beside the words
      let big = guestTall();
      const small = clamp(T * 1.9, 130, 340);                               // (the one at the side: a little bigger, Divya, 8 Dec)
      const beside = G.length ? (left ? G[0].left - scrollX : innerWidth - (G[G.length - 1].right - scrollX)) : 0;   // the room beside her name
      const under = innerHeight - wordsB >= big * 0.8 + 14;                // all of the bottom is free under the words (a phone)
      const bottomOK = under || room >= 190;
      // A narrow window (a phone): at the side she would stand on a letter, so she comes from the bottom, under the
      // words, instead. A bottom corner too narrow for her: smaller, or from the side.
      if (kind === "corner" && under) kind = "big";                         // (a phone: all the bottom is free under the words)
      const close = closeTall();
      if (kind === "big" && !under && room < big * 1.12) big = room / 1.12;
      const face = Math.atan2(pops.st.view.x, pops.st.view.z);              // turned this far she faces you
      const go = (to, dur, how) => { const e = pops.ext; e.anim = { t0: performance.now(), dur, ease: how, from: { x: e.x, y: e.y, lean: e.lean }, to: { x: e.x, y: e.y, lean: e.lean, ...to } }; };
      const home = () => onSpot && !move && top.spot === "l" && !c.busy && c.current === c.info.start;   // Curl, free to answer
      for (const k of Object.keys(pops.who)) { const q = pops.who[k], on = k === look; q.turn.visible = on; q.c.marks.group.visible = on; }
      pops.layer.style.zIndex = "5";                                       // in front of everything here
      pops.ext = { look, x: -9999, y: 0, tall: 100, lean: 0, yaw: 0, anim: null, big: false };
      pops.frames = pops.late = 0;
      try {
        if (!pops.top) { popTop(true); await wait(0.2, tok); }             // back from down the page: the bigger canvas again (unseen)
        if (kind === "edge") {
          // from the side, standing at the foot of her name: just inside the window, all of her, her head leaned in
          // (with her feet at its very edge half her face was cut off)
          const tall = small, y = base + fs * 0.04;
          const inset = clamp(beside - tall * 0.4, tall * 0.12, tall * 0.36);     // her middle, from the window's edge: her side clear of her name's last letter
          const out = left ? -tall * 0.75 : innerWidth + tall * 0.75, in1 = left ? inset : innerWidth - inset;
          Object.assign(pops.ext, { x: out, y, tall, lean: 0, yaw: face + 0.32 * mid, big: false });
          await wait(0.05, tok);                                           // (drawn once unseen)
          pops.cv.style.opacity = "1";
          whoosh(0.28, 0.6);
          go({ x: in1, lean: -0.1 * mid }, 280, backOut);                  // in she leans (a little: her head stays off the letter beside her),
          castReact("peek", { x: in1 + tall * 0.2 * mid, y: y - scrollY - tall * 0.6 }, 2200);
          if (home()) { yawWant = 0.6 * side; yawHold = true; wait(0.45, tok).then(() => { if (home()) c.play("hello"); }, () => {}); }   // Curl waves back
          await wait(0.15, tok);
          await sayHi(m, HI[look].small, tok);                             // says hi,
          yawHold = false;
          go({ x: out, lean: 0 }, 230, easeIn);                            // and is gone
          await wait(0.26, tok);
        } else if (kind === "nook") {
          // Her head as a ball (27 % of her height across its half, its middle half way up her), its middle just
          // inside the window's corner; her curl's tip half her height above it, along her lean. The biggest she can
          // be: the ball clear of every letter (boxes; the C as the round it is) and of the words, and her curl's
          // tip clear of them too.
          const sx = scrollX, sy = scrollY, th = N.lean;
          let hx = 0, hy = 0;                                              // her head's middle: a tenth of her height in from the window's side, a little more up from its foot (her eye is in)
          const inked = (x, y, pad) => G.some((g, i) => {                    // is this point of the window on her name (within pad)?
            if (i === 0) { const a = (g.right - g.left) / 2 + pad, b = (base - g.top) / 2 + pad; return ((x + sx - g.cx) / a) ** 2 + ((y + sy - (g.top + base) / 2) / b) ** 2 < 1; }
            return x > g.left - sx - pad && x < g.right - sx + pad && y > g.top - sy - pad && y < base - sy + pad;
          }) || (x > wordsL - pad && x < wordsR + pad && y > base - sy + 4 && y < wordsB + pad);
          let tall = Math.min(N.most * innerHeight, innerWidth * 1.5);
          for (; tall > 150; tall -= 10) {
            hx = left ? tall * 0.1 : innerWidth - tall * 0.1; hy = innerHeight - tall * 0.15;
            const R = tall * (N.wide || 0.27), tip = { x: hx + mid * Math.sin(th) * tall * 0.5, y: hy - Math.cos(th) * tall * 0.5 };
            let hit = inked(tip.x, tip.y, tall * 0.07);
            for (let a = 0; a < 24 && !hit; a++) hit = inked(hx + Math.cos((a / 24) * Math.PI * 2) * R, hy + Math.sin((a / 24) * Math.PI * 2) * R, 12);
            if (!hit) break;
          }
          const x = hx - mid * Math.sin(th) * tall * 0.5, y = sy + hy + Math.cos(th) * tall * 0.5;   // her feet, from her head's middle
          const off = tall * 0.62, out = { x: x - mid * off * 0.75, y: y + off * 0.75 };              // out of the corner, the way she came
          const again = document.querySelector(".top .again");
          Object.assign(pops.ext, { ...out, tall, lean: -th * mid, yaw: face + 0.34 * mid, anim: null, big: true });
          if (left && again) again.style.visibility = "hidden";            // (the round button in that corner would show through her)
          await wait(0.05, tok);
          pops.cv.style.opacity = "1";
          whoosh(0.5, 0.45);
          go({ x, y }, 720, easeOut);                                      // she glides in round the corner,
          castReact("peek", { x: hx, y: hy - tall * 0.2 }, 3200);
          if (home()) { yawWant = 0.5 * side; yawHold = true; wait(0.6, tok).then(() => { if (home()) c.play("hello"); }, () => {}); }   // Curl waves
          await wait(0.75, tok);
          await sayHi(m, HI[look].chill, tok);                             // looks at you, calm,
          yawHold = false;
          go({ ...out }, 620, ease);                                       // and glides out again
          await wait(0.66, tok);
        } else if (kind === "peekin") {
          const tall = P.tall * peekBase(), again = document.querySelector(".top .again");
          const x = left ? P.inside * tall : innerWidth - P.inside * tall, y = scrollY + P.top * innerHeight + tall;   // her middle; her feet
          const out = P.from === "below" ? { x, y: y + innerHeight * (1 - P.top) + tall * 0.12 } : { x: left ? -tall * 0.75 : innerWidth + tall * 0.75, y };
          Object.assign(pops.ext, { ...out, tall, lean: 0, yaw: face + P.yaw * mid, anim: null, big: true });
          if (left && again) again.style.visibility = "hidden";            // (the round button in that corner would show through her)
          await wait(0.05, tok);
          pops.cv.style.opacity = "1";
          whoosh(0.36, 0.9);
          go({ x, y, lean: -P.lean * mid }, 380, backOut);                 // in she peeks,
          castReact("big", { x: left ? tall * 0.25 : innerWidth - tall * 0.25, y: innerHeight * 0.55 }, 2800);
          if (home()) { yawWant = 0.5 * side; yawHold = true; c.play("surprised"); }
          await wait(0.25, tok);
          await sayHi(m, HI[look].close || HI[look].big, tok);             // her eyes on you, a hi of her own,
          yawHold = false;
          go({ ...out, lean: 0 }, 300, easeIn);                            // and out again
          await wait(0.32, tok);
        } else if (kind === "corner") {
          // The lowest ink of her name over a stretch of the page (letters as boxes, the C as the round it is): she
          // stays under it. On the left: as big as fits with her eyes over the edge (her middle three tenths of her
          // height from the window's side). On the right: beside the l, all of her but her feet.
          const foot = (xa, xb) => {
            let y = -Infinity;
            G.forEach((g, i) => {
              if (xb < g.left - scrollX || xa > g.right - scrollX) return;
              if (i > 0) { y = Math.max(y, base); return; }
              const cx = g.cx - scrollX, a = (g.right - g.left) / 2, b = (base - g.top) / 2, xi = clamp(cx, Math.max(xa, g.left - scrollX), Math.min(xb, g.right - scrollX));
              y = Math.max(y, (g.top + base) / 2 + b * Math.sqrt(Math.max(0, 1 - ((xi - cx) / a) ** 2)));
            });
            return y - scrollY;                                            // (in the window; -Infinity: nothing of her name is over it)
          };
          // (on the left 66 % of her is up: her eyes and her smile; her middle 0.3 of her height from the window's
          // side. On the right 80 %; her arms count, so her middle is 0.34 from it)
          const show = left ? 0.66 : 0.8, half = left ? 0.26 : 0.33, lo = guestTall() * 0.7, again = document.querySelector(".top .again");
          let tall = left ? close : guestTall() * 1.1, x = 0;
          for (; ; tall -= 6) {
            x = left ? tall * 0.3 : innerWidth - tall * 0.34 - 4;
            const fits = innerHeight - show * tall >= foot(x - tall * half, x + tall * half) + 6 && (left ? x + tall * 0.3 <= wordsL : x - tall * 0.3 >= wordsR);
            if (fits || tall <= lo) break;
          }
          if (left && again) again.style.visibility = "hidden";            // (the round button in that corner would show through her)
          const y0 = scrollY + innerHeight + tall * 1.12, y1 = scrollY + innerHeight + tall * (1 - show);
          Object.assign(pops.ext, { x, y: y0, tall, lean: 0, yaw: face + 0.26 * mid, anim: null, big: true });
          await wait(0.05, tok);
          pops.cv.style.opacity = "1";
          whoosh(0.32, 0.8);
          go({ y: y1, lean: -0.07 * mid }, 340, backOut);                  // up she comes,
          castReact("big", { x, y: innerHeight - tall * 0.4 }, 2600);
          if (home()) { yawWant = 0.5 * side; yawHold = true; c.play(left ? "surprised" : "hello"); }
          await wait(0.18, tok);
          await sayHi(m, left ? HI[look].close || HI[look].big : HI[look].big, tok);   // says hi (the ones on the left: their eyes on you),
          yawHold = false;
          go({ y: y0, lean: 0 }, 270, easeIn);                             // and down again
          await wait(0.29, tok);
          if (again) again.style.visibility = "";
        } else if (kind === "eyes") {
          // close, from the left edge: her face at the middle of the window's height, both eyes in, on you
          const tall = close, y = scrollY + innerHeight * 0.5 + tall * 0.56, out = -tall * 0.62, in1 = tall * 0.07;
          Object.assign(pops.ext, { x: out, y, tall, lean: 0, yaw: face + 0.4 * mid, anim: null, big: true });
          await wait(0.05, tok);
          pops.cv.style.opacity = "1";
          whoosh(0.32, 0.8);
          go({ x: in1, lean: -0.15 * mid }, 340, backOut);                 // in she leans,
          castReact("big", { x: in1 + tall * 0.2, y: innerHeight * 0.5 }, 2600);
          if (home()) { yawWant = 0.5 * side; yawHold = true; c.play("surprised"); }
          await wait(0.2, tok);
          await sayHi(m, HI[look].close || HI[look].big, tok);             // looks at you, says hi,
          yawHold = false;
          go({ x: out, lean: 0 }, 260, easeIn);                            // and is gone
          await wait(0.28, tok);
        } else if (kind === "peek") {
          // close, up from the bottom left: as far as her eyes (and her smile) over the window's edge
          const tall = close, x = Math.min(tall * 0.33, innerWidth * 0.3), y0 = scrollY + innerHeight + tall * 1.1, y1 = scrollY + innerHeight + tall * 0.4;
          Object.assign(pops.ext, { x, y: y0, tall, lean: 0, yaw: face + 0.3 * mid, anim: null, big: true });
          await wait(0.05, tok);
          pops.cv.style.opacity = "1";
          whoosh(0.32, 0.8);
          go({ y: y1, lean: -0.1 * mid }, 360, backOut);                   // up she comes,
          castReact("big", { x, y: innerHeight - tall * 0.3 }, 2600);
          if (home()) { yawWant = 0.5 * side; yawHold = true; c.play("surprised"); }
          await wait(0.2, tok);
          await sayHi(m, HI[look].close || HI[look].big, tok);             // looks at you, says hi,
          yawHold = false;
          go({ y: y0, lean: 0 }, 280, easeIn);                             // and down again
          await wait(0.3, tok);
        } else {
          // up from the bottom of the window, in the free corner: all of her but her feet
          const tall = big, again = document.querySelector(".top .again");
          let d = under ? clamp(innerWidth * 0.22, tall * 0.5, tall * 1.2)   // from the window's side to her middle: under the words,
            : clamp(room * 0.46, tall * 0.42, Math.max(tall * 0.42, room - tall * 0.64));   // or in the corner beside them, her wave short of them
          if (left && again && !again.hidden) {                            // beside the round button, if there is room
            const past = again.getBoundingClientRect().right + tall * 0.34;
            d = under ? Math.max(d, Math.min(past, innerWidth * 0.5)) : Math.min(Math.max(d, past), Math.max(d, room - tall * 0.64));
          }
          const x = left ? d : innerWidth - d, y0 = scrollY + innerHeight + tall * 1.12, y1 = scrollY + innerHeight + tall * 0.2;
          Object.assign(pops.ext, { x, y: y0, tall, lean: 0, yaw: face + 0.28 * mid, anim: null, big: true });
          await wait(0.05, tok);
          pops.cv.style.opacity = "1";
          go({ y: y1, lean: -0.11 * mid }, 320, backOut);                  // up she pops,
          castReact("big", { x, y: innerHeight - tall * 0.5 }, 2600);
          if (home()) { yawWant = 0.5 * side; yawHold = true; c.play("surprised"); }
          await wait(0.12, tok);
          await sayHi(m, HI[look].big, tok);                               // says hi,
          yawHold = false;
          go({ y: y0, lean: 0 }, 260, easeIn);                             // and down again
          await wait(0.28, tok);
        }
      } finally {
        visit++;
        yawHold = false;
        { const again = document.querySelector(".top .again"); if (again) again.style.visibility = ""; }
        for (const k of Object.keys(pops.who)) for (const a of Object.values(pops.who[k].c.actions)) if (a.timeScale !== 1) a.timeScale = 1;
        endExt();
        if (popEase() && pops.top) popTop(true);                           // (the frames came late: less finely, for the next visit)
      }
    },
    edge(tok) { return ACTS.guest(tok, "edge"); },
    big(tok) { return ACTS.guest(tok, "big"); },
    // a quiet moment: nothing at all
    async rest(tok) { await wait(rand(1.4, 2.2), tok); },
    // Curl turns to her friends and waves, and they wave back
    async hi(tok) {
      if (top.spot !== "l") await jumpTo("l", tok);
      yawWant = -0.6;
      yawHold = true;
      c.play("hello");
      castWave("zip", 0.6);
      castWave("dash", 1.1);
      await wait(one("hello") + 0.3, tok);
      yawHold = false;
    },
    // hearts
    async love(tok) { await doClip("love", tok); },
    // shy for a moment (J's move)
    async shy(tok) { if (c.actions.shy) await doClip("shy", tok, Math.min(2.6, one("shy"))); else await doClip("giggle", tok, 1.2); },
    // a nap on the l; move the mouse and she wakes up
    async nap(tok) {
      c.play("sleep");
      const from = performance.now();
      await until((now) => now - from > 6000 || pointerAt > from + 1400, tok, 8);
      c.play(c.info.start);                                                // she wakes
      await wait(2.0, tok);
      await doClip("surprised", tok);
    },
    // an idea
    async think(tok) {
      await doClip("think", tok, 2.2);
      await doClip("idea", tok);
    },
  };
  const ORDER = (Q.get("act") || "").split(",").filter((a) => ACTS[a]);
  let orderI = 0, acts = 0, lastAct = null, holdUntil = 0, reactAt = 0;
  const recent = [];                                                       // her last two small acts: not again so soon
  const SMALL = { love: 1.4, hi: 1.2, shy: 1.1, think: 0.7, nap: 0.3 };    // Curl's small ones, on her letter, and how often each (the loving one)
  function nextAct() {
    if (ORDER.length) return ORDER[orderI++ % ORDER.length];
    // three come by, once each (Divya, 8 Dec: "only three pop-ups"): the first as soon as her name is whole, the
    // second straight after, the third after something small of Curl's; from then on only Curl's own small things
    if (visit < VISITORS.length && acts++ % 3 !== 2) return "guest";
    if (Math.random() < 0.3) return "rest";                                // then a quiet moment: nothing at all,
    // (not thinking while her balloon is over her head: Divya, 8 Dec; once it is popped she may)
    const names = Object.keys(SMALL).filter((a) => !recent.includes(a) && !(a === "think" && balloon && !balloon.popped));   // or something small of Curl's, on her letter
    let r = Math.random() * names.reduce((sum, a) => sum + SMALL[a], 0);
    for (const a of names) { r -= SMALL[a]; if (r <= 0) return a; }
    return names[0];
  }
  let arrivedYet = false;
  // ?arrive=plain: her name drops in by itself and she floats down (as when the letters cannot be brought)
  const PLAIN = Q.get("arrive") === "plain";
  const carHere = () => !!(car || carAhead);
  async function show(tok) {
    try {
      if (!arrivedYet) {
        // Everything of her name's arrival has to be ready first (her friends, the car): it stops the page for moments
        // at a time, and would freeze the arrival. 12 seconds at most (a first visit on a slow laptop takes longer:
        // then the plain arrival, and her friends pop in whenever they are ready: castLoad() below).
        await until(() => (cast.ready && carHere()) || cast.failed, tok, PLAIN ? 0.3 : 12);
        const brought = cast.ready && carHere() && !PLAIN;
        const from = performance.now();
        if (brought) await intro(tok);
        else await plainArrival(tok);
        if (Q.has("debug")) (window.__acts = window.__acts || []).push([brought ? "her name brought in" : "plain arrival", Math.round(from), Math.round(performance.now()), 1]);
        arrivedYet = true;
        again.hidden = false;
      } else {
        castPop();
        await doClip("hello", tok);                                        // back from down the page
      }
      for (;;) {
        // a pause of her own between acts: until her last move (or a reaction to you) is over, and a little more
        // (one who pops up does not wait for Curl: the first comes as soon as her name is whole, while she giggles)
        // (Divya: "each pop is very delayed": the first of them 0.35 s after her name is whole; the second of each two
        // as soon as the first is gone; a second or so before the next two)
        const next = Q.get("act") === "none" ? "" : nextAct(), first = !lastAct && !ORDER.length, second = next === "guest" && lastAct === "guest" && !ORDER.length;
        const t0 = performance.now(), gap = (ORDER.length ? rand(1.4, 2.0) : first ? 0.35 : second ? rand(0.3, 0.45) : rand(0.9, 1.3)) * 1000;
        if (next === "guest" && !ORDER.length) await until((now) => now - t0 > gap && (pops.ready || pops.failed || now - t0 > 6000), tok, 7);
        else await until((now) => now - t0 > gap && now > holdUntil && !c.busy && c.current === c.info.start, tok, 12);
        if (!cast.shown) castPop();                                        // (her friends, if they were late and the page was away)
        if (!next) continue;                                               // (for checking: she stays on her name)
        lastAct = next;
        if (SMALL[lastAct]) { recent.push(lastAct); if (recent.length > 2) recent.shift(); }
        const from = performance.now();
        await ACTS[lastAct](tok);
        if (Q.has("debug")) (window.__acts = window.__acts || []).push([lastAct, Math.round(from), Math.round(performance.now()), +pops.fine.toFixed(2)]);   // for checking: when each act ran
      }
    } catch (e) {
      if (!(e instanceof Abort)) console.warn("Curl's show stopped:", e);
    }
  }
  function startShow() {
    if (showing || dead) return;
    showing = true;
    const tok = ++token;
    show(tok).finally(() => { if (tok === token) showing = false; });
  }
  // the page left the top: everything put away (her balloon; the car drives off; her name whole, if it was on its way
  // in), and she is herself again, on the l
  function stopShow() {
    token++;
    showing = false;
    if (introOn || root.dataset.show !== "on") introSnap();
    arrivedYet = true;                                                     // she has been seen: back at the top, no second arrival
    again.hidden = false;
    if (move && move.kind === "path") move = null;
    ropeHide();
    if (car && car.live) { car.away = true; car.slowTo = 0; }
    leanWant = 0;
    yawHold = false;
    if (pops.ext) endExt();
    c.setFace(null);
    setLayer(false);
    const cue = c.clips[c.current];
    if (c.current !== c.info.start && cue && (!cue.loop || cue.leave || c.current === "sit" || c.current === "sleep")) c.play(c.info.start);
    setTop("l");
    onSpot = true;
    floor.material.opacity = shadow;
  }
  // "Play it again" (the round button under her name): everything away, and her name is brought in once more
  function replay() {
    if (dead || !cast.ready || !carHere() || root.dataset.curl !== "live") return;
    stopShow();
    if (balloon) dropBalloon();                                            // (she comes down under a new one)
    if (scrollY > 4) scrollTo({ top: 0, behavior: "instant" });
    for (const sp of springs) { Object.assign(sp, { y: 0, vy: 0, s: 0, vs: 0, r: 0, vr: 0, on: false }); sp.el.style.transform = ""; sp.el.style.opacity = "0"; }
    for (const m of cast.members) Object.assign(m, { shown: false, on: false, tx: 0, ty: 0, rot: 0 });
    if (car) { car.live = false; car.away = false; car.cv.style.opacity = "0"; carSound(0); }
    onSpot = false;
    Object.assign(cur, { x: innerWidth + T * 3, y: base, tall: T });
    arrivedYet = false;
    acts = 0;
    lastAct = null;
    visit = 0;
    again.hidden = true;
    startShow();
  }

  // her eyes follow the mouse, with a slight tilt; a click on her gets her own reaction (a hop from the keyboard)
  hit.addEventListener("click", (e) => {
    if (dead || move || mode !== "perched") return;
    const now = performance.now();
    if (at === top) {
      if (!onSpot || !showing || spots[top.spot].behind) return;
      const h = e.detail ? stage.pick(e.clientX, e.clientY) : null;
      const r = h ? c.tap(h) : null;
      holdUntil = now + 2600;
      if (r && r !== "hop") return;
    }
    leap("hop", at, now, (AIR.hop[1] - AIR.hop[0]) / c.fps * 1000);
  }, on);
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointerAt = performance.now();
    mx = e.clientX; my = e.clientY;
  }, { passive: true, signal: bye.signal });
  // a letter of her name, clicked (or its key pressed): it jumps, and whoever is on it answers, her own way
  function letterAt(clientX, clientY) {
    const x = clientX + scrollX, y = clientY + scrollY;
    for (let i = 0; i < G.length; i++) if (x >= G[i].left && x <= G[i].right && y >= G[i].top && y <= base + fs * 0.03) return i;
    return -1;
  }
  function poke(i) {
    if (introOn || !showing || !springs[i] || !springs[i].ready) return;
    kick(i, -1.25, 0.45, (Math.random() - 0.5) * 1.1);
    sfx("boop", 0.7);
    setTimeout(() => thud(0.45), 300);                                     // (and down it comes)
    const m = cast.members.find((q) => q.letter === i);
    if (m && m.shown && m.on) { m.squash = 0.5; m.squashV = 0; m.ear.loudUntil = performance.now() + 2600; NATURE[m.id].poke(m); }
    else if (i === 3 && onSpot && !move && top.spot === "l" && act(["boing"])) holdUntil = performance.now() + 2200;
  }
  addEventListener("click", (e) => {                                       // her balloon first (it may be over the top of her name's box)
    if ((e.target.closest && e.target.closest("a, button:not(.curl-hit)")) || !balloonHit(e.clientX, e.clientY)) return;
    e.stopPropagation();
    popBalloon();
    if (onSpot && !move) act(["surprised"]);
  }, { capture: true, signal: bye.signal });
  word.parentElement.addEventListener("click", (e) => {
    const p = cast.shown ? castPick(e.clientX, e.clientY) : null;
    if (p) { p.m.squash = 0.4; p.m.squashV = 0; p.m.ear.loudUntil = performance.now() + 2600; NATURE[p.m.id].poke(p.m); return; }
    const i = letterAt(e.clientX, e.clientY);
    if (i >= 0) poke(i);
  }, on);
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.key.length !== 1 || !cast.visible) return;
    if (/^(input|textarea|select)$/i.test((e.target && e.target.tagName) || "")) return;
    const i = "curl".indexOf(e.key.toLowerCase());
    if (i >= 0) poke(i);
  }, on);
  again.addEventListener("click", () => replay(), on);
  let hoverAt = 0;
  word.parentElement.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (!cast.shown || now - hoverAt < 90) return;
    hoverAt = now;
    const over = !introOn && (balloonHit(e.clientX, e.clientY) || !!castPick(e.clientX, e.clientY) || letterAt(e.clientX, e.clientY) >= 0);
    word.parentElement.style.cursor = over ? "pointer" : "";
  }, { passive: true, signal: bye.signal });
  // the buttons under her name: an idea, a word, a heart
  for (const [sel, what] of [[".top .btn.go", ["idea"]], [".top .btn.plain", ["talk", 2]], [".bar .tag", ["love"]]]) {
    const el = document.querySelector(sel);
    if (el) el.addEventListener("pointerenter", () => {
      const now = performance.now();
      if (!showing || move || !onSpot || at !== top || now < reactAt) return;
      if (act(what)) { reactAt = now + 3500; holdUntil = now + 2600; }
    }, on);
  }

  // one drawing loop, never two; it always works out her place, and draws only while she can be seen or is moving
  let onScreen = true, dead = false, shown = false, raf = 0, last = performance.now();
  const io = new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; });
  io.observe(canvas);
  const castIo = new IntersectionObserver((es) => { cast.visible = es[es.length - 1].isIntersecting; });
  castIo.observe(word.parentElement);
  const ro = new ResizeObserver(() => { if (!dead) measure(); });
  ro.observe(main);
  addEventListener("resize", () => { if (!dead) measure(); }, on);
  const schedule = () => { if (!raf && !dead && !document.hidden) raf = requestAnimationFrame(frame); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { last = performance.now(); schedule(); } }, on);
  function stop() {
    if (dead) return;
    dead = true;
    token++;
    bye.abort();
    io.disconnect();
    ro.disconnect();
    if (raf) cancelAnimationFrame(raf);
    carSound(0);
    if (sound.ctx) { try { sound.ctx.close(); } catch (e) { /* gone already */ } }
    if (car) { putAway(car); car = null; }
    if (carAhead) { putAway(carAhead); carAhead = null; }
    castIo.disconnect();
    for (const m of cast.members) { try { m.st.renderer.dispose(); } catch (e) { /* gone already */ } m.cv.remove(); }
    if (pops.st) { try { pops.st.renderer.dispose(); } catch (e) { /* gone already */ } }
    if (pops.layer) pops.layer.remove();
    try { stage.renderer.dispose(); } catch (e) { /* gone already */ }
    layer.remove();
    still();
  }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); }, on);
  REDUCE.addEventListener("change", (e) => { if (e.matches) stop(); }, on);

  // Her friends and the car, in the background (ready late, after a plain arrival began without them: they pop in
  // now). Then her friends down the page, one at a time.
  castLoad().then(async () => {
    if (dead) return;
    if (showing && !introOn && cast.visible && root.dataset.show) castPop();
    // her name's arrival begins as soon as these are ready (Divya: "the car should show up early"). The ones who pop
    // up: on a quick start they are being made already (castLoad()); on a slow one (a first visit) once her name is
    // whole, one at a time
    if (popsBegun) return;
    while (!dead && showing && !landed && !arrivedYet) await new Promise((r) => setTimeout(r, 200));
    await new Promise((r) => setTimeout(r, 600));
    if (!dead && !popsBegun) { popsBegun = true; popLoad(); }
  });
  // first: at the top, she arrives (the show's start); further down, she rides in where the page is
  canvas.style.opacity = "0";
  {
    const tr = track(scrollY);
    if (tr.kind === "between") {
      const e = ease(tr.p);
      Object.assign(cur, { x: lerp(tr.a.x, tr.b.x, e), y: scrollY + LINE * innerHeight - 160, tall: lerp(tr.a.tall, tr.b.tall, e) });
      arrivedYet = true;
      follow(tr);
    } else if (tr.kind === "after") {
      const p = lastPlace();
      Object.assign(cur, { x: p.x, y: p.y - 300, tall: p.tall });
      sizeFor(p.tall);
      move = { kind: "drop", from: { ...cur }, to: p, t0: last, dur: 520 };
      at = p;
      arrivedYet = true;
    } else {
      Object.assign(cur, { x: innerWidth + T * 3, y: base, tall: T });
      mode = "perched";
      at = top;
      startShow();
    }
  }

  const DEBUG = Q.has("debug") ? (window.__slow = []) : null;
  function frame(now) {
    raf = 0;
    if (dead || document.hidden) return;
    const f0 = performance.now();
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const s = scrollY;
    if (Math.abs(s - lastS) > 0.5) { dir = s > lastS ? 1 : -1; lastS = s; lastMove = now; }
    // smooth: she follows a softened copy of the scroll, so a mouse wheel's steps flow into one movement
    sS += (s - sS) * (1 - Math.exp(-dt * 10));
    if (Math.abs(s - sS) < 0.5) sS = s;
    const moving = now - lastMove < 240 || Math.abs(s - sS) > 2;
    const tr = track(sS);
    if (fadeIn < 1) { fadeIn = Math.min(1, fadeIn + dt * 3.5); canvas.style.opacity = String(fadeIn); }
    if (showing && (tr.kind !== "before" || !cast.visible)) {              // her name went out of view: the show stops
      stopShow();
      mode = "perched";
      at = top;
    }
    runWaits(now);
    runAnims(now, dt);

    if (move && move.kind === "path") {                                    // a move of the show's
      if (move.tok !== token) { const m = move; move = null; m.rej(new Abort()); }
      else {
        const k = clamp((now - move.t0) / move.dur, 0, 1);
        move.path(k, now, dt);
        if (k >= 1) { const m = move; move = null; m.res(); }
      }
    } else if (move) {                                                     // a timed move: a drop, a leap, a hop
      const p = move.to, k = clamp((now - move.t0) / move.dur, 0, 1), e = ease(k);
      if (move.kind === "drop") {
        cur.x = p.x; cur.tall = p.tall; cur.y = lerp(move.from.y, p.y, k * k);
      } else {
        cur.x = lerp(move.from.x, p.x, e); cur.tall = lerp(move.from.tall, p.tall, e);
        cur.y = lerp(move.from.y, p.y, e) - Math.sin(Math.PI * k) * move.peak;
      }
      floor.material.opacity = shadow * (move.kind === "drop" ? k : 1 - Math.sin(Math.PI * k));
      if (k >= 1) {
        const kind = move.kind;
        move = null;
        floor.material.opacity = shadow;
        if (kind === "hop") {
          squash = 0.5; squashV = 0;
          if (at === top) kick(spots[top.spot].letter, 0.35, 0.8);
        } else arrive(p, now);
      }
    } else if (mode === "perched") {
      if (at === top) {
        if (onSpot) { const sp = spots[top.spot]; cur.x = top.x; cur.y = top.y + (sp.letter >= 0 ? give(sp.letter) : 0); cur.tall = top.tall; }
      } else { cur.x = at.x; cur.y = at.y; cur.tall = at.tall; }
      if (tr.kind === "before" && at !== top) leapTo(top, now);
      else if (tr.kind === "after" && at !== lastPlace()) leapTo(lastPlace(), now);
      else if (tr.kind === "between" && moving) follow(tr);
      else {
        if (fitAt && now > fitAt && at !== top) { fitAt = 0; sizeFor(at.tall); }
        else if (warm.length && now > warmAt && (onSpot || at !== top)) { warmAt = now + 150; warmOne(); }
        if (at !== top) {
          if (doLater && now > doLater.from && (act(doLater.what) || now > doLater.until)) doLater = null;
          if (!doLater && now > nextIdle) {                                // now and then, a little life of her own
            nextIdle = now + 6500 + Math.random() * 6000;
            act(pick([["look_around", 3], ["hop"], ["tail_wag", 1.6], ["giggle", 1.4], ["idea"]]));
          }
        } else if (!showing && tr.kind === "before" && cast.visible) startShow();
      }
    } else if (mode === "follow") {
      if (tr.kind !== "between") {                                         // the page brought the top or the last place to her
        const p = tr.kind === "before" ? perches[0] : lastPlace();
        place("page");
        if (Math.hypot(p.x - cur.x, p.y - cur.y) < 12) arrive(p, now, 0.45); else leapTo(p, now);
      } else {
        if (moving) {                                                      // her hop goes with the scroll, either way
          let d = tr.phase - hopT;
          if (d > 0.5) d -= 1; else if (d < -0.5) d += 1;
          d = clamp(d, -dt * 3.2, dt * 3.2);
          const t = hopT + d;
          if (t >= 1 || t < 0) { squash = 0.45; squashV = 0; }
          hopT = t - Math.floor(t);
          standing = false;
          restAt = 0;
        } else if (hopT > 0) {                                             // the scroll stopped: she finishes this hop
          hopT = hopT < 0.5 ? Math.max(0, hopT - dt * 2.4) : hopT + dt * 2.4;
          if (hopT >= 1) { hopT = 0; squash = 0.45; squashV = 0; }
        }
        const e = ease(tr.p), tall = lerp(tr.a.tall, tr.b.tall, e);
        if (standing && standT < 1) standT = Math.min(1, standT + dt * 2);
        const tx = lerp(tr.a.x, tr.b.x, e);
        const ty = lerp(lineY(tr.a), lineY(tr.b), e) - Math.sin(Math.PI * hopT) * Math.min(0.55 * tall, 120) - (standing ? Math.sin(Math.PI * Math.max(0, standT)) * 0.4 * tall : 0);
        // she moves like something with weight: a spring that speeds up and slows down smoothly (critically damped)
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
            } else { standing = true; standT = -0.42; if (!letGo("hop")) c.play("hop"); }
          }
        }
      }
    }

    springStep(dt);
    updateBalloon(dt, now);

    // her squash, a spring; her lean and her turn, eased; the mouse's pull fades when it rests
    squashV += (-70 * squash - 11 * squashV) * dt;
    squash += squashV * dt;
    her.scale.set(1 + 0.12 * squash, 1 - 0.2 * squash, 1 + 0.12 * squash);
    lean += (leanWant - lean) * (1 - Math.exp(-dt * 9));
    if (mode === "perched" && !move && onSpot && !yawHold) yawWant *= Math.exp(-dt * 1.5);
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
    her.rotation.z = -look.x * 0.06 + lean;

    // the canvas to her place: her feet at (x, y), her height `tall`; the button over her body
    const k = cur.tall / (SPAN * S), wy = placed === "page" ? cur.y : cur.y + scrollY;   // her canvas is in the page
    canvas.style.transform = `translate3d(${(cur.x - FX * S * k).toFixed(1)}px, ${(wy - FY * S * k).toFixed(1)}px, 0) scale(${k.toFixed(4)})`;
    if (doorLine !== null && cur.y < doorLine - 2 && !(car && car.live && !car.away)) doorLine = null;   // her feet over the door: all of her
    const cut = doorLine === null ? 0 : Math.max(0, S - (doorLine - (wy - FY * S * k)) / k);
    if (cut !== canvasCut) { canvasCut = cut; canvas.style.clipPath = cut ? `inset(0 0 ${cut.toFixed(1)}px 0)` : ""; }
    if (mode === "perched" && placed === "page") {
      hit.style.transform = `translate3d(${(cur.x - cur.tall * 0.4).toFixed(1)}px, ${(cur.y - cur.tall).toFixed(1)}px, 0)`;
      hit.style.width = (cur.tall * 0.8).toFixed(1) + "px";
      hit.style.height = cur.tall.toFixed(1) + "px";
    }

    const f1 = performance.now();
    tick++;
    if (onScreen || move || mode === "follow" || showing) {
      herDt += dt;
      if (!pops.ext || (tick & 1)) {                                       // (a guest is here: Curl in the frames her friends are not drawn in)
        stage.render(herDt);
        herDt = 0;
        if (!shown) { shown = true; root.dataset.curl = "live"; }
      }
    } else herDt = 0;
    const f2 = performance.now();
    if (car) drawCar(dt);
    const f3 = performance.now();
    castStep(dt, now);
    popStep(dt, now);
    if (DEBUG) {
      const f4 = performance.now();
      if (f4 - f0 > 20 || dt > 0.034) DEBUG.push({ t: Math.round(now), dt: Math.round(dt * 1000), logic: Math.round(f1 - f0), render: Math.round(f2 - f1), car: Math.round(f3 - f2), friends: Math.round(f4 - f3), clip: c.current, move: move && move.kind, mode });
    }
    schedule();
  }
  schedule();
}
