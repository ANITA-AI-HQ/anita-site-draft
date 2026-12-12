/* The landing page before Curl's home page (Divya, 10 Dec 2026), second take: "refer to J's preview and the app's
   video for the house's structure ... the isometric view from the top and Curl's movement are good".
   So the house is now the app's own house: J's home.js and its furniture models, copied unchanged from his preview
   (apphome/; jayakshata.github.io/curl-page-preview, nith-design-system/companion/home/). It draws itself in light
   lines on black, or (globalThis.homeLight) in ink lines on white, its rooms named on the floor: bedroom, dressing
   room, bathroom, gym, study, living room, kitchen. Curl is her own model and moves (../3d/curl/, unchanged), seen
   from above at an angle, the camera going along with her. Her routes between the rooms are J's (his tour, house.js
   of his preview), so she never walks through a wall or a sofa. (The house built by hand before: house-drawn.js.)
   Her day: on the sofa with the TV on; at her desk; in the kitchen; the rain; the gym; asleep in her bed; at her
   front door to say hello; and back to the sofa. A line of the App Store text says what she is doing. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Companion, Stage } from "../3d/curl/companion.js";
import { Wardrobe } from "../wear/wear.js";
import { LETTERS, SEAT as U_SEAT, WIDE as WORD_W } from "./curlword.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { lighten, prepper, floats } from "./lighter.js?v=3";   // her name in DM Sans Bold (Divya, 11 Dec)

const FOLDER = new URL("../3d/curl/", import.meta.url).href;
const json = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
const lerp = (a, b, t) => a + (b - a) * t, io = (q) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
// Her story's own clock (Divya, 11 Dec: "I should be able to scroll and move further; if no scroll, it plays by itself").
// Every wait, tween and step below runs on it; at speed 1 it is ordinary time, and option 2 turns it up while she
// scrolls. It stops while the tab is hidden, so nothing runs on unseen.
let VNOW = 0, VSPEED = 1, VWANT = 1, VDT = 1 / 60;
const vtimers = [];
const wait = (s) => new Promise((r) => vtimers.push({ at: VNOW + s, r }));
const vnow = () => VNOW * 1000;
function vtick(realDt) { VDT = realDt * VSPEED; VNOW += VDT; for (let i = vtimers.length - 1; i >= 0; i--) if (vtimers[i].at <= VNOW) vtimers.splice(i, 1)[0].r(); }
const E = Math.PI / 2;

export async function startHouse({ canvas, onStop, sound = null, theme = "light", intro = false, onPhase = null, fast = 0 }) {
  let dark = theme === "dark";                                            // (option 2: can change while she plays: setTheme)
  const builtDark = dark;                                                  // (the house is made in the colours it was asked for first)
  globalThis.homeLight = !dark;                                            // (read by the app's house as it loads)
  const glbLoader = new GLTFLoader(); glbLoader.setMeshoptDecoder(MeshoptDecoder);
  const [{ buildHome, S, bp, KEEP }, buf, info, faces, marks] = await Promise.all([
    import("./apphome/home.js"),
    fetch(FOLDER + "companion.glb").then((r) => r.arrayBuffer()),
    json(FOLDER + "companion.json"), json(FOLDER + "faces.json"), json(FOLDER + "marks.json"),
  ]);
  const gltf = await glbLoader.parseAsync(buf.slice(0), FOLDER);
  // (option 2: who is heard. Only the one the camera is with, `hearOnly`, unless all are (the letters); and one who is
  // touched is heard for a moment whatever else is going on. Option 1 is as it was.)
  let hearOnly = null; const touched = new Map();
  const voiceOf = (gain, tok, skip = []) => sound && (intro
    ? sound.voice(gain, ["servo_up", "servo_down", "servo_tick", "step", ...skip], { live: () => !hearOnly || hearOnly === tok, forced: () => (touched.get(tok) || 0) > performance.now() })
    : sound.voice(gain, ["servo_up", "servo_down", "servo_tick", ...skip]));
  const meTok = {};
  const c = new Companion(gltf, info, faces, marks, voiceOf(0.9, meTok), FOLDER);
  // (option 2, Divya 12 Dec, very last: "can it lie flat, facing upward and straight".) Asleep as she is in her app (her
  // sleeping face, the z z z rising from her, her snore), but on her back along her bed: her own sleep move curls her
  // up on her side, so asleep in her bed her body keeps the calm breathing of her standing still, a little slower, and
  // the whole of her is laid down flat (see lieDown, in her story)
  // (and, 12 Dec, latest: "like this cloud I wanted the study Curl to have": her app's own thought cloud, the two little
  // bubbles and the cloud of her think move, while she stays sitting at her desk: think_sit, her sitting body with her
  // think move's face, sounds and cloud; both moves the same length, three seconds)
  if (intro && info.clips.sleep && info.clips.idle) info.clips.sleep_flat = { ...info.clips.sleep, frames: info.clips.idle.frames, then: null, leave: null };
  if (intro && info.clips.think && info.clips.sit) info.clips.think_sit = { ...info.clips.think, frames: info.clips.sit.frames, then: null, leave: null };
  const flatSleep = (m) => {
    if (!intro) return;
    const add = (name, from, speed) => { if (m.actions[name] || !m.actions[from]) return; const a = m.mixer.clipAction(m.actions[from].getClip().clone()); a.setLoop(THREE.LoopRepeat, Infinity); a.clampWhenFinished = true; a.timeScale = speed; m.actions[name] = a; };
    add("sleep_flat", "idle", 0.7); add("think_sit", "sit", 1);
  };
  flatSleep(c);
  const stage = new Stage(canvas, { background: "navy", controls: false });   // (her own studio light, on both: on the white house she was washed out)
  if (intro) stage.renderer.debug.checkShaderErrors = false;               // (option 2, 12 Dec, very last: a new surface's first drawing does not stop to ask the graphics chip for its notes on it: see prep)
  const H = c.height;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.03, 60);
  stage.camera = cam;
  const ISO = new THREE.Vector3(0.82, 1.15, 1).normalize(), view = ISO.clone(), aim = new THREE.Vector3(0, 0, -5.5 * S);
  let introCam = false, phoneMode = false, offX = 0;                                                    // (option 2: the camera is the intro's own until the house has come)
  const camI = { aim: new THREE.Vector3(), view: new THREE.Vector3(), tall: 4, near: 0.03 };
  let introTick = null, balloon = null, bString = null, KNOT = null, doorHold = false, subject = null, doorGate = () => false, doorWho = null;
  const viewTo = ISO.clone();                                              // (option 2: the camera can come round lower, then back)
  let tall = 13 * H;
  stage._place = function () {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, a = w / h, t = tall * (a < 1 ? 1.3 : 1);
    cam.left = (-t * a) / 2; cam.right = (t * a) / 2; cam.top = t / 2; cam.bottom = -t / 2;
    cam.position.copy(aim).addScaledVector(view, 12);
    cam.lookAt(aim);
    cam.near = introCam ? camI.near : 0.03;
    const ox = a > 1.2 && !intro && !introCam && !phoneMode ? -0.11 : 0;   // (option 2: never shifted, so nothing slides when the camera hands over)            // she is seen right of the middle, clear of the words
    if (!stage._offAt) offX = ox; else offX += (ox - offX) * 0.06;          // (and eases back to the middle, never jumps)
    stage._offAt = 1;
    if (Math.abs(offX) > 0.0005) cam.setViewOffset(w, h, offX * w, 0, w, h); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  };
  stage.add(c);
  // (option 2, Divya 11 Dec: "Curl pops up in a second when I refresh". Her house, fifty-odd models, builds while she
  // peeks in; it is hidden from its first moment (it is the one thing buildHome adds to the scene before it waits).)
  // (Divya, 12 Dec: "Curl pops up within a second".) On option 2 its fifty-odd models start loading only once she is
  // ready to peek in, so on a first visit they do not hold up her own files; option 1 starts them at once, as before.
  let house = null, startHome = null;
  const homeP = new Promise((r) => { startHome = r; }).then(() => {
    const before = new Set(stage.scene.children);
    const built = buildHome(stage);
    house = stage.scene.children.find((o) => !before.has(o));
    if (intro) house.visible = false;
    return built;
  });
  if (!intro) startHome();
  else setTimeout(() => startHome(), 4000);                                // (and if she is slow to come, it does not wait for ever)
  let liven = () => {};
  const blockers = [];
  // (Divya, 12 Dec, last: "every object in the house solid: I don't want Curl to be able to pass through any of them".)
  // Whatever way she walks, each step is checked against everything that stands in the house, as wide as she is: a step
  // that would take her into something puts her just outside it, along its side. (Up on a chair, the sofa, her bed, a
  // stool or the treadmill she is there on purpose, and it is not checked then; the front door swings out of her way.)
  const BODY = 0.42;                                                       // (half her width, in metres of her house)
  function keepOut(p, up) {
    if (!intro || up > 0.12 * S) return;
    for (const b of blockers) {
      if (!(b.top > 0.12) || (b.object && b.object.userData.model === "door")) continue;
      const x = p.x / S, z = p.z / S, qx = Math.min(b.x1, Math.max(b.x0, x)), qz = Math.min(b.z1, Math.max(b.z0, z)), dx = x - qx, dz = z - qz, d = Math.hypot(dx, dz);
      if (d >= BODY) continue;
      if (d > 1e-5) { p.x = (qx + (dx / d) * BODY) * S; p.z = (qz + (dz / d) * BODY) * S; continue; }
      const l = x - b.x0, r = b.x1 - x, f = z - b.z0, k = b.z1 - z, m = Math.min(l, r, f, k);   // (inside it: out by its nearest side)
      if (m === l) p.x = (b.x0 - BODY) * S; else if (m === r) p.x = (b.x1 + BODY) * S; else if (m === f) p.z = (b.z0 - BODY) * S; else p.z = (b.z1 + BODY) * S;
    }
  }
  // is the straight way from one point to another clear of everything, for one as wide as she is? (metres)
  function clearWay(ax, az, bx, bz, r = BODY - 0.05) {
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.08));
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n;
      for (const b of blockers) { if (!(b.top > 0.12) || (b.object && b.object.userData.model === "door")) continue; const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1); if (dx * dx + dz * dz < r * r) return false; }
    }
    return true;
  }
  // and nobody walks into another: a step that would take her into one of the others puts her beside her instead (so she
  // goes round her), as one of them up on something is out of the way
  function keepApart(self, p) {
    if (!intro || !others) return;
    for (const o of others()) { if (o === self || o.lift > 0.2 * S) continue; const vx = p.x - o.pos.x, vz = p.z - o.pos.z, d = Math.hypot(vx, vz), m = 0.8 * S; if (d < m && d > 1e-6) { p.x += (vx / d) * (m - d); p.z += (vz / d) * (m - d); } }
  }
  const hopUp = (q, dt) => { if (!q || !(q.bounce > 0)) return 0; q.bounce = Math.max(0, q.bounce - dt / 0.38); return Math.sin((1 - q.bounce) * Math.PI) * 0.1 * H; };   // (a little hop when touched)
  let beltRun = () => false, door = null, hinge = null, opened = 0;
  const TREAD = intro ? [4.95, -8.4] : [4.85, -8.85];                       // (option 2: off the bench, which it stood on)
  const glassMats = [];                                                   // (the house's panes of glass: their colour follows black or white, see setTheme)
  function fitHouse(got) {
  liven = got.liven; blockers.push(...got.blockers);
  // ----- what is added to the app's house here (Divya, 10 Dec): a wall between the living room and the kitchen, low,
  // with a glass partition over it; and a window in the kitchen's front wall, where she looks out at the rain. In the
  // house's own way of drawing (bp(): a fill and its edges), in metres, inside the house's own group.
  const BOX = (w, h, d, x, y, z, tone = "dim", op = 0.5) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); const o = bp(g, tone, op); house.add(o); return o; };
  const glass = (w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: dark ? 0x00e5ff : 0x0097ad, transparent: true, opacity: dark ? 0.05 : 0.06, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; house.add(m); glassMats.push(m.material); return m; };
  // (option 2, Divya 11 Dec: no long way round; the partition stops short of the front, leaving a way through from the
  // kitchen to the front door and the living room)
  const PZ1 = intro ? -1.05 : -0.07, PL = PZ1 + 4.93, PC = (-4.93 + PZ1) / 2;
  BOX(0.14, 1.05, PL, 3.0, 0.525, PC);                                     // the partition: a low wall from the hall to the front
  BOX(0.08, 0.06, 4.86, 3.0, 2.1, -2.5);                                   //   its head
  for (const z of intro ? [-4.9, -3.7, -2.5, -1.08] : [-4.9, -3.7, -2.5, -1.3, -0.1]) BOX(0.06, 1.05, 0.06, 3.0, 1.575, z);   //   its glass panes' posts
  glass(PL - 0.06, 1.05, 3.0, 1.575, PC, Math.PI / 2);
  BOX(4.2, 0.06, 0.08, 5.5, 2.1, 0.0);                                     // the kitchen's front window, over its low wall
  for (const x of [3.4, 4.8, 6.2, 7.6]) BOX(0.06, 1.05, 0.06, x, 1.575, 0.0);
  BOX(4.2, 0.04, 0.2, 5.5, 1.07, 0.02);                                    //   its sill
  glass(4.2, 1.05, 5.5, 1.575, 0.0);
  blockers.push({ x0: 2.9, x1: 3.1, z0: -4.95, z1: intro ? -1.05 : -0.05, top: 2.1 });
  // ----- option 2 (Divya, 11 Dec): the treadmill out where it is seen from above, not behind the gym's east wall (which
  // now stays up), and drawn as a treadmill: a belt with its slats, which run while she runs, a roller at each end,
  // side rails, and the console at its far end facing her. It stands on the mats, across the gym, clear of her way in.
  if (intro) {
    house.children.forEach((o) => { if (o.isGroup && !o.userData.model && o.children[0] && o.children[0].isMesh && o.children[0].geometry) {
      const b = (o.children[0].geometry.computeBoundingBox(), o.children[0].geometry.boundingBox), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
      if (Math.abs(cx - 7.0) < 0.3 && Math.abs(cz + 11.1) < 0.3 && b.max.x - b.min.x < 2.2) o.visible = false; } });   // the app's own treadmill, against the wall
    const [X, Z] = TREAD, LEN = 1.75;
    // (Divya, 11 Dec, fourth take: turned to run across the gym, its console at the east end, so the one running on
    // it is seen from the front, a little from the side, and not from behind)
    const deck = BOX(LEN, 0.16, 0.78, X, 0.11, Z, "ink", 0.65);
    for (const dx of [-LEN / 2, LEN / 2]) { const g = new THREE.CylinderGeometry(0.085, 0.085, 0.8, 16); g.rotateX(Math.PI / 2); g.translate(X + dx, 0.11, Z); house.add(bp(g, "ink", 0.6)); }
    for (const dz of [-0.36, 0.36]) BOX(LEN, 0.035, 0.06, X, 0.205, Z + dz, "dim", 0.55);              // side rails
    for (const dz of [-0.34, 0.34]) { BOX(0.05, 1.05, 0.05, X + 0.82, 0.62, Z + dz, "dim", 0.55); BOX(0.66, 0.035, 0.035, X + 0.5, 0.6, Z + dz, "dim", 0.5); }
    BOX(0.08, 0.26, 0.62, X + 0.86, 1.2, Z, "ink", 0.65);                                                  // the console
    BOX(0.004, 0.16, 0.36, X + 0.815, 1.22, Z, "accent", 0.85);                                            //   its screen, towards her
    const lm = deck.children[1].material, N = 13, pts = new Float32Array(N * 6), slats = new THREE.BufferGeometry();
    slats.setAttribute("position", new THREE.BufferAttribute(pts, 3)); { const sl = new THREE.LineSegments(slats, lm); sl.userData.live = true; house.add(sl); }
    let off = 0, last = performance.now();
    const roll = (t) => {
      requestAnimationFrame(roll);
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (beltRun()) off = (off + dt * 1.6 * VSPEED) % (LEN / N);
      for (let i = 0; i < N; i++) { const x = X + LEN / 2 - 0.04 - ((i * LEN) / N + off) % (LEN - 0.08); pts.set([x, 0.192, Z - 0.32, x, 0.192, Z + 0.32], i * 6); }
      slats.attributes.position.needsUpdate = true;
    };
    requestAnimationFrame(roll);
    // (Divya, 11 Dec: everything in the house is a thing she cannot walk through. So the app's own treadmill, hidden,
    // is no longer in the way, the new one is; and the coat rack, which stood across the way from the front door to the
    // kitchen, stands by the door's other side, against the front wall.)
    for (let i = blockers.length - 1; i >= 0; i--) { const b = blockers[i]; if (!b.object || b.object.userData.model) continue; if (Math.abs((b.x0 + b.x1) / 2 - 6.98) < 0.2 && Math.abs((b.z0 + b.z1) / 2 + 11.1) < 0.2) blockers.splice(i, 1); }
    blockers.push({ x0: X - LEN / 2 - 0.02, x1: X + LEN / 2 + 0.02, z0: Z - 0.4, z1: Z + 0.4, top: 1.3 });
    for (const b of blockers) if (b.object && b.object.userData.model === "k_coat_rack" && b.x0 > 2) { b.object.position.x -= 2.2; b.x0 -= 2.2; b.x1 -= 2.2; }
    // (and one of the two stools at the island goes to the kitchen window: she is shorter than its low wall, so to see
    // out, and be seen looking out, she climbs up on it)
    // (Divya, 12 Dec: "the door opens inwards": its edge, swung in, would strike the floor lamp beside it; the lamp
    // stands 0.55 m along the wall)
    for (const b of blockers) if (b.object && b.object.userData.model === "k_lamp_floor" && b.x0 > 1.3 && b.x0 < 1.6 && b.z1 > -1.4) { b.object.position.x -= 0.55; b.x0 -= 0.55; b.x1 -= 0.55; }
    for (const b of blockers) if (b.object && b.object.userData.model === "k_stool" && b.z1 > -2.5) { const dx = 5.0 - (b.x0 + b.x1) / 2, dz = -0.55 - (b.z0 + b.z1) / 2; b.object.position.x += dx; b.object.position.z += dz; b.x0 += dx; b.x1 += dx; b.z0 += dz; b.z1 += dz; }
  }
  // ----- the front door swings open as she comes to it, and shut behind her
  house.traverse((o) => { if (!door && o.userData && o.userData.model === "door") door = o; });
  if (door) {
    const b = new THREE.Box3().setFromObject(door), hx = b.min.x / S;
    hinge = new THREE.Group(); hinge.position.set(hx, 0, door.position.z); house.add(hinge);
    door.position.x -= hx; door.position.z = 0; hinge.add(door);
  }
  window.__house = { blockers, S, door: !!door, stage, sun: () => scene.children.find((o) => o.isDirectionalLight) };
  }
  // (option 2, Divya 11 Dec: "smoothness when I scroll is the highest priority".) The house is some four hundred
  // separate things, each drawn on its own every frame; on an ordinary laptop that alone held her to 45 frames a second.
  // Everything in it that never moves is joined, by how it is drawn, into a handful of things, drawn at once. What
  // moves or changes stays as it was: the door, the walls that come down when they hide her, the treadmill's belt, the
  // things she remembers (the cup, its steam), and the stools and racks only after they have been moved.
  const keyOf = (o) => { const g = o.geometry, mt = o.material; return [o.type, mt.type, mt.color ? mt.color.getHexString() : "", mt.opacity, mt.transparent, mt.depthWrite, mt.depthTest, mt.side, mt.map ? mt.map.uuid : "", mt.blending, Object.keys(g.attributes).sort().join(","), g.index ? 1 : 0, o.castShadow, o.receiveShadow].join("|"); };
  function joinStill() {
    const keep = new Set();
    for (const k of KEEP) if (k.object) k.object.traverse((o) => keep.add(o));
    if (hinge) hinge.traverse((o) => keep.add(o));
    for (const b of blockers) if (b.object && !b.object.userData.model && b.top > 1.5) b.object.traverse((o) => keep.add(o));
    house.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(house.matrixWorld).invert(), m = new THREE.Matrix4(), groups = new Map(), done = [];
    house.traverse((o) => {
      if (keep.has(o) || !(o.isMesh || o.isLineSegments) || Array.isArray(o.material) || o.userData.live || o.isSkinnedMesh || o.isInstancedMesh || o.renderOrder) return;
      for (let p = o; p && p !== house; p = p.parent) if (!p.visible || keep.has(p)) return;
      const g = o.geometry, mt = o.material;
      if (Object.keys(g.morphAttributes || {}).length || (mt.map && !g.attributes.uv)) return;
      const key = keyOf(o);
      m.multiplyMatrices(inv, o.matrixWorld);
      const c = g.clone(); c.applyMatrix4(m);
      if (!groups.has(key)) groups.set(key, { o, list: [] });
      groups.get(key).list.push(c); done.push(o);
    });
    let made = 0;
    for (const { o, list } of groups.values()) {
      if (list.length < 2) { list.forEach((g) => g.dispose()); continue; }
      const merged = mergeGeometries(list, false);
      list.forEach((g) => g.dispose());
      if (!merged) continue;
      const one = o.isMesh ? new THREE.Mesh(merged, o.material) : new THREE.LineSegments(merged, o.material);
      one.castShadow = o.castShadow; one.receiveShadow = o.receiveShadow; one.frustumCulled = false; one.userData.joined = true;
      house.add(one); made++;
    }
    // take away what has been joined (only where its kind was joined)
    const joinedKeys = new Set([...groups.entries()].filter(([, v]) => v.list.length >= 2).map(([k]) => k));
    for (const o of done) {
      const key = keyOf(o);
      if (joinedKeys.has(key)) o.visible = false;
    }
    window.__joined = { things: done.length, into: made };
  }
  // (option 2, Divya 12 Dec, very last: "smooth movement... some lag": each new surface worked out ahead, in the
  // background, long before it is first seen, and its pictures handed to the screen one a frame: lighter.js, prepper)
  const ahead = intro ? prepper(stage, cam) : null;
  const prep = (obj) => (ahead ? ahead.prep(obj) : Promise.resolve()), upload = (obj) => ahead && ahead.upload(obj);
  // (option 2, latest: "as it is in the app, the dots in the background removed; make it look cool".) The ground's
  // dotted grid and its crosses, and the stars and lit windows of the town round about, are taken away: her house
  // stands on the page's own soft light (o2.html, .house), as in her app.
  function plainGround() {
    house.traverse((o) => {
      if (o.material && o.material.uniforms && o.material.uniforms.uDot) o.visible = false;
      if (o.isPoints && o.material && (o.material.size === 1.8 || o.material.size === 2.2)) o.visible = false;
    });
  }
  // (option 2, latest: "if I turn white to black, I want the screen I am on to become black, not start again from the
  // first".) The house's own colours (its maker's two sets, white and black: apphome/home.js, PAL) swapped where they
  // are, each line and fill to its fellow in the other set (and on the black one its lines a little fainter, as there);
  // what each was is kept, so that back again is exactly as it was. Then the rest of her story's own (setTheme).
  const PALS = { false: { fill: 0xfbfbf9, floor: 0xf3f3f0, ink: 0x101013, dim: 0x2e2e33, faint: 0x6e6d68, accent: 0x0097ad, sky: 0xf6f6f3 },
    true: { fill: 0x101010, floor: 0x0d0d0d, ink: 0xd9d8d4, dim: 0x8a8881, faint: 0x514f4a, accent: 0x00e5ff, sky: 0x0a0a0a } };
  const TONE_OP = { ink: 0.68, dim: 0.55, faint: 0.5, accent: 0.85 };
  let houseDark = builtDark;
  function recolourHouse(toDark) {
    if (!house || toDark === houseDark) return;
    const from = PALS[houseDark], to = PALS[toDark], gFrom = new THREE.Color(from.accent).multiplyScalar(1.8), gTo = new THREE.Color(to.accent).multiplyScalar(1.8), seen = new Set();
    const near = (a, b) => Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b) < 0.01;
    house.traverse((o) => { for (const m of o.material ? [].concat(o.material) : []) {
      if (seen.has(m) || !m.color) continue; seen.add(m);
      const u = m.userData.th || (m.userData.th = {});
      if (!u[houseDark]) u[houseDark] = { c: m.color.clone(), o: m.opacity };
      if (u[toDark]) { m.color.copy(u[toDark].c); m.opacity = u[toDark].o; continue; }
      const hex = m.color.getHex(); let key = Object.keys(from).find((k) => from[k] === hex);
      if (key) m.color.setHex(to[key]); else if (near(m.color, gFrom)) { m.color.copy(gTo); key = "accent"; } else continue;
      if (m.isLineBasicMaterial && m.transparent) { const base = houseDark ? m.opacity : m.opacity < 0.999 ? m.opacity / 1.45 : TONE_OP[key] || 1; m.opacity = toDark ? base : Math.min(1, base * 1.45); }
      u[toDark] = { c: m.color.clone(), o: m.opacity };
    } });
    houseDark = toDark;
  }
  const themeHooks = [];
  function setTheme(toDark) {
    if (!intro || toDark === dark) return;
    dark = toDark; globalThis.homeLight = !dark;
    recolourHouse(dark);
    stage.final.uniforms.uHaze.value = dark ? 1 : 0.4;
    for (const m of glassMats) { m.color.setHex(dark ? 0x00e5ff : 0x0097ad); m.opacity = dark ? 0.05 : 0.06; }
    if (tvFlat) tvFlat.material.color.setHex(dark ? 0x050608 : 0xf6f6f3);
    rainM.color.setHex(dark ? 0x6fd6f5 : 0x2f6aa0);
    for (const f of themeHooks) f(dark);
  }
  const houseReady = homeP.then(fitHouse).then(() => { if (intro) { plainGround(); joinStill(); recolourHouse(dark); prep(house); upload(house); } });
  if (!intro) await houseReady;
  cam.near = 0.03; cam.far = 60;
  stage.final.uniforms.uHaze.value = dark ? 1 : 0.4;
  const scene = stage.scene;
  const sun = scene.children.find((o) => o.isDirectionalLight);
  Object.assign(sun.shadow.camera, { left: -3 * H, right: 3 * H, top: 3 * H, bottom: -3 * H, far: 30 * H });
  if (intro) sun.shadow.blurSamples = 8;                                   // (option 2: her soft shadow, blurred in 8 steps, not 24: it looks the same and it was a third of every frame on an ordinary laptop)
  sun.shadow.camera.updateProjectionMatrix();
  const walker = new THREE.Group(), turn = new THREE.Group();
  walker.add(turn); turn.add(c.root); scene.add(walker);
  if (intro) turn.rotation.order = "YXZ";                                  // (option 2: a tilt is about her own side to side, whichever way she faces: over her desk, back onto her bed)

  // the screens that light up: her TV and her desk's screen (planes laid over the app's own TV and screen)
  const glow = (w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * S, h * S), new THREE.MeshBasicMaterial({ color: 0x19c4ee, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide }));
    m.position.set(x * S, y * S, z * S); m.rotation.y = E; scene.add(m); return m;
  };
  const tvGlow = glow(1.05, 0.58, -3.12, 0.95, -2.5), deskGlow = glow(0.62, 0.36, -7.62, 1.12, -2.75);
  // option 2 (Divya, 11 Dec): her TV is on with a soft, plain light (not blue, and no picture of a page in it: that
  // looked like a second window). The camera goes right into it until its light is all there is, the page's own colour;
  // and out of that, her app's part of the page comes in. One surface all the way, nothing cut in.
  let tvPage = false, tvFlat = null;
  if (intro) {
    const TVW = 1.36, TVH = 0.74;                                           // (inside the TV's own frame: measured y 0.67..1.48, z -3.22..-1.78)
    tvGlow.geometry.dispose(); tvGlow.geometry = new THREE.PlaneGeometry(TVW * S, TVH * S); tvGlow.position.set(-3.085 * S, 1.075 * S, -2.5 * S);
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 280;
    const g2 = cv.getContext("2d"), grad = g2.createRadialGradient(256, 140, 10, 256, 140, 300);
    grad.addColorStop(0, "#FFFFFF"); grad.addColorStop(0.55, "#F7FBFC"); grad.addColorStop(1, "#E3F1F5");
    g2.fillStyle = grad; g2.fillRect(0, 0, 512, 280);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    Object.assign(tvGlow.material, { map: tex }); tvGlow.material.color.set(0xffffff); tvGlow.material.needsUpdate = true;
    // and over it, the page's own colour, which comes up as the camera goes in
    tvFlat = new THREE.Mesh(new THREE.PlaneGeometry(TVW * S, TVH * S), new THREE.MeshBasicMaterial({ color: dark ? 0x050608 : 0xf6f6f3, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
    tvFlat.position.copy(tvGlow.position); tvFlat.position.x += 0.002 * S; tvFlat.rotation.y = E; tvFlat.renderOrder = 2; scene.add(tvFlat);
    tvPage = true;
  }

  // rain over the house while it rains at her place
  const DROPS = 420, dropGeo = new THREE.BufferGeometry(), dp = new Float32Array(DROPS * 6), seeds = [];
  for (let i = 0; i < DROPS; i++) seeds.push([(Math.random() * 18 - 9) * H, Math.random() * 7 * H, (Math.random() * 14 - 7) * H, 0.7 + Math.random() * 0.6]);
  dropGeo.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const rainM = new THREE.LineBasicMaterial({ color: dark ? 0x6fd6f5 : 0x2f6aa0, transparent: true, opacity: 0, toneMapped: false });
  const rain = new THREE.LineSegments(dropGeo, rainM);
  rain.frustumCulled = false;
  scene.add(rain);
  let raining = 0, rainWant = 0;
  let focus = null;
  const crew = [];                                                         // (option 2: the three more of her, on her name's letters)

  // ---------------------------------------------------------------- her day (places in metres, as the app's house has them)
  const P = (x, z) => new THREE.Vector3(x * S, 0, z * S);
  const SOFA = [0.64, -2.5],   /* (on the seat, in front of its back, not in it) */ DESK = [-6.2, -2.55], KITCHEN = [6.45, -1.55], GYM = [5.75, -8.6], DRESS = [-1.0, -8.6], BED = [-4.3, -9.0], SHELF = [-2.2, -1.35], STEP = [2.1, 1.4];
  const pos = P(...SOFA);
  let yaw = -E + 0.95, wantYaw = -E + 0.95, lift = 0.42 * S, wantLift = 0.42 * S, zoomTo = 13 * H, night = 0, nightWant = 0, follow = false, lookTo = null, tvOn = 1, deskOn = 0, tvv = 0, desk = 0;
  // Is someone just ahead of the one at p, walking towards d? Then she waits (each of them is a body: none walks into another).
  let others = null; const me0 = { me: true, m: c, tok: meTok, get pos() { return pos; }, get lift() { return lift; } };
  // 1: someone just ahead, so she waits (for a while); 2: someone already so near that a step towards her would touch
  // her, so that step is not taken (Divya, 12 Dec: "no Curl should pass through or overlap another"). A step to the
  // side or away is always free, so two side by side can never hold each other up.
  function blocked(self, p, d) {
    if (!others) return 0;
    const dl = Math.max(1e-6, Math.hypot(d.x, d.z));
    let r = 0;
    for (const o of others()) {
      if (o === self || o.lift > 0.2 * S) continue;                       // (one up on the sofa, the bed or a stool is out of the way)
      const vx = o.pos.x - p.x, vz = o.pos.z - p.z, dist = Math.hypot(vx, vz), along = (vx * d.x + vz * d.z) / dl;
      if (dist < 0.86 * S && along > 0.02 * S) return 2;
      if (dist < 1.3 * S && along > 0.6 * dist) r = 1;
    }
    return r;
  }
  let speedK = 1;                                                          // (she runs: 1.8)
  async function walkTo(...pts) {
    c.play("walk");
    while (c.current !== "walk") await wait(0.05);                         // (standing up first, if she was sitting or asleep)
    c.mixer.timeScale = speedK;
    let gait = 1, held = 0;
    for (const p of pts) {
      const to = P(p[0], p[1]);
      while (pos.distanceTo(to) > 0.01 * H) {
        const d = to.clone().sub(pos), bk = blocked(me0, pos, d), passing = (me0.passT || 0) > 0;
        const stop = doorGate(pos, d) || (!passing && ((bk === 2 && held < 5) || (bk === 1 && held < 3)));
        if (!passing && ((bk === 2 && held >= 5) || (bk === 1 && held >= 3))) me0.passT = 2.5;   // (waited long enough: on, round her)
        if (passing) me0.passT -= VDT;
        held = stop ? held + VDT : 0;
        gait += ((stop ? 0 : 1) - gait) * (1 - Math.exp(-VDT * 9));     // (slows to a stop behind someone, and off again: no jerk)
        if (intro) c.mixer.timeScale = speedK * Math.max(0.2, gait);
        const step = Math.min(d.length(), 1.15 * S * speedK * gait * (intro ? VDT : 0.0167 * VSPEED));
        wantYaw = Math.atan2(d.x, d.z);
        pos.addScaledVector(d.normalize(), step); keepApart(me0, pos); keepOut(pos, lift);
        await new Promise(requestAnimationFrame);
      }
    }
    c.mixer.timeScale = 1;
    c.play("idle");
  }
  async function slide(to, up, secs) {                                     // onto the sofa or the bed, or off again
    const from = pos.clone(), dest = P(to[0], to[1]), l0 = wantLift;
    for (let t0 = vnow(), k = 0; k < 1; ) {
      k = Math.min(1, (vnow() - t0) / 1000 / secs);
      const e = io(k); pos.lerpVectors(from, dest, e); wantLift = lerp(l0, up * S, e) + Math.sin(k * Math.PI) * 0.2 * S; lift = wantLift;
      await new Promise(requestAnimationFrame);
    }
  }
  const STOPS = {
    tv: { room: "Living room", line: "She wanders her house, watches TV and sleeps at night." },
    desk: { room: "Study", line: "Tell her about your day, your people and your plans, and she keeps it." },
    kitchen: { room: "Kitchen", line: "Next time you talk, she picks up right where you left off." },
    rain: { room: "Kitchen", line: "When it rains or snows where you are, it can rain or snow at her place too." },
    gym: { room: "Gym", line: "She has a life of her own." },
    bed: { room: "Bedroom", line: "She lives in a little house on your phone." },
    door: { room: "Front door", line: "Meet Curl, a tiny companion with a big memory." },
  };
  const stop = (k) => onStop && onStop(k, STOPS[k]);
  const OUT = [2.1, 2.5], WIN = [5.5, -1.25];   // (far enough from the window to be seen over its low wall)
  const ROUTES = {
    toDesk: [[0.2, -2.75], [-0.1, -3.6], [-0.6, -4.6], [-2.5, -5.6], [-5.0, -5.9], [-5.8, -5.2], [-5.8, -4.3], [-6.0, -3.2], DESK],
    toKitchen: [DESK, [-5.9, -3.6], [-5.8, -4.6], [-5.0, -5.9], [0, -6.0], [4.4, -6.0], [5.6, -5.0], [5.95, -4.1], [6.45, -2.8], KITCHEN],
    toWindow: [KITCHEN, [6.1, -1.0], WIN],
    toGym: [WIN, [6.1, -1.0], [6.45, -2.8], [5.95, -4.1], [5.75, -5.0], [5.75, -7.0], GYM],
    toBed: [GYM, [5.75, -7.1], [5.0, -6.1], [1.0, -6.0], [-0.6, -6.2], [-1.0, -7.0], DRESS, [-1.6, -8.25], [-2.5, -8.2], [-3.4, -8.3], BED],
    toDoor: [BED, [-4.4, -7.8], [-4.4, -7.0], [-4.0, -6.0], [-2.6, -5.5], [-2.2, -4.0], [-2.2, -2.4], SHELF, [-0.4, -1.22], [1.0, -1.22], [1.05, -0.6], [2.1, -0.45], [2.1, 0.2], [2.1, 0.8], STEP, OUT],   // (round the armchair, the plant and the floor lamp, not through them)
    toSofa: [OUT, STEP, [2.1, 0.8], [2.1, 0.2], [2.1, -0.45], [1.05, -0.6], [1.0, -1.22], [-0.4, -1.22], SHELF, [-2.2, -2.4], [-2.2, -4.0], [-2.6, -5.5], [-0.6, -4.6], [-0.1, -3.6], [0.2, -2.75]],
  };
  window.__routes = ROUTES;
  // (at each stop she is turned partly towards the camera, which looks from the street side, so that her face is seen)
  async function day(first) {
    if (first) { c.play("sit"); await wait(2.2); follow = true; zoomTo = 7.5 * H; }
    else { await slide(SOFA, 0.42, 0.7); wantYaw = -E + 0.95; c.play("sit"); tvOn = 1; }
    lookTo = P(-3.2, -2.5); stop("tv"); await wait(5.5);
    tvOn = 0; lookTo = null;
    await slide([0.2, -2.75], 0, 0.6);
    zoomTo = 8 * H;
    await walkTo(...ROUTES.toDesk.slice(1));
    wantYaw = 1.27; zoomTo = 6.5 * H; deskOn = 1; stop("desk"); c.play("think"); await wait(4.5);
    deskOn = 0; c.play("idle"); zoomTo = 8 * H;
    await walkTo(...ROUTES.toKitchen.slice(1));
    wantYaw = 0.35; zoomTo = 6.5 * H; stop("kitchen"); c.play("nod"); await wait(3.6);
    await walkTo(...ROUTES.toWindow.slice(1));
    rainWant = 1; stop("rain"); wantYaw = 0.15; lookTo = P(5.5, 1.2); c.play("look_around"); await wait(5.5);   // at the window, looking out
    rainWant = 0; lookTo = null; c.play("idle"); zoomTo = 8 * H;
    await walkTo(...ROUTES.toGym.slice(1));
    wantYaw = 0.6; zoomTo = 6.5 * H; stop("gym"); c.play("excited"); await wait(4.0);
    c.play("idle"); zoomTo = 8 * H;
    await walkTo(...ROUTES.toBed.slice(1));
    wantYaw = -2.3; await slide([-5.25, -10.3], 0.62, 0.9); wantYaw = 0.25;
    zoomTo = 6.5 * H; nightWant = 1; stop("bed"); c.play("sleep"); await wait(6.0);
    nightWant = 0; c.play("idle"); await wait(1.8);
    await slide(BED, 0, 0.8); zoomTo = 8 * H;
    await walkTo(...ROUTES.toDoor.slice(1));                                // out of her front door, which opens for her
    wantYaw = 0.7; zoomTo = 6.5 * H; stop("door"); c.play("hello"); await wait(3.8);
    zoomTo = 8 * H;
    await walkTo(...ROUTES.toSofa.slice(1));
    day(false).catch(() => {});
  }

  // a click or a touch on any of her (option 2, Divya 11 Dec: "each Curl should react when I touch it"; 12 Dec: "but not
  // grow"): the one touched makes a face at once and is heard; if she is free (not walking, sitting, asleep or in a
  // jump) she does her own move for where she was touched, its sound in time with it. She never changes size.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function curlAt(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    let best = null;
    for (const who of [me0, ...crew]) {
      if (!(who.me ? walker.visible : who.g.visible)) continue;
      for (const mesh of who.m.meshes) if (mesh.isSkinnedMesh) mesh.computeBoundingSphere();
      const hit = ray.intersectObjects(who.m.meshes, false)[0];
      if (hit && (!best || hit.distance < best.hit.distance)) best = { who, hit };
    }
    return best;
  }
  let touches = 0, touchHow = null;                                       // (option 2: what each is doing just now, set in her story)
  // (Divya, 12 Dec, last: "each Curl to react if I touch her, and a sound that fits".) A little hop, whatever she is
  // doing, and an answer to suit it: asleep, a sleepy face and a yawn; at her desk, "huh?"; on skates, "wee!"; on the
  // treadmill or lifting, "hup!"; cooking, "mm!"; on the sofa, a giggle; at the window, "oh!"; walking, "oh!"; sitting,
  // "aww". Standing, the move for where you touched her (her curl, an arm, a foot), its own sound in it.
  const ANSWER = { sleep: ["sleepy", "yawn"], desk: ["curious", "huh"], skate: ["excited", "wee"], tread: ["excited", "hup"], lift: ["excited", "hup"],
    cook: ["joy", "mm"], sofa: ["giggle", "giggle"], window: ["wow", "oh"], walk: ["surprised", "oh"], sit: ["love", "aww"],
    cap: ["excited", "yay"], pad: ["joy", "heh"], stand: ["pleased", "boop"] };   // (on her name: the one in the cap, and she on her saucer; and anywhere else, standing)
  function touch({ who, hit }) {
    const m = who.m, n = touches++;
    touched.set(who.tok, performance.now() + 1800);
    if (intro) { who.bounce = 1; const a = ANSWER[touchHow ? touchHow(who) : ""] || ANSWER.stand; m.showFace(a[0], 1.5); if (m.sounds) m.sounds.play(a[1], 0.9); return; }   // (option 2: always the hop, a face and its sound, together)
    const free = !["walk", "sit", "sleep", "jump", "sit_down", "sleep_down"].includes(m.current) && !who.onTread && !who.locked;
    if (free && m.tap(hit)) return;
    m.showFace(["joy", "giggle", "surprised", "pleased"][n % 4], 1.4);
    if (m.sounds) m.sounds.play(["heh", "giggle", "boop", "oh"][n % 4], 0.9);
  }
  if (intro) canvas.addEventListener("click", (e) => { const got = curlAt(e.clientX, e.clientY); if (got) touch(got); });
  else canvas.addEventListener("click", (e) => { const hit = stage.pick(e.clientX, e.clientY); if (hit) c.tap(hit); });
  // (option 2) walls that stand between the camera and the one it is with come down to knee height while she is
  // behind them, and back up after (Divya, 11 Dec: the one at the wardrobe could not be seen)
  const mouse = { x: 0, y: 0, ex: 0, ey: 0 };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  // (option 2: steady frames on any computer or phone: lighter.js. Option 1 as it was.)
  const pace = intro ? lighten(stage) : null;
  if (!intro) new ResizeObserver(() => { stage.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); stage.resize(); }).observe(canvas);
  stage.resize();

  let last = performance.now();
  const target = aim.clone(), want = new THREE.Vector3();
  let halted = false;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || halted) { last = t; return; }
    const realDt = Math.min((t - last) / 1000, 0.05);
    last = t;
    if (intro) VSPEED += (VWANT - VSPEED) * (1 - Math.exp(-realDt / 0.35));   // (a scroll eases her story faster and back, never a jolt)
    if (pace) pace(realDt);
    vtick(realDt);
    const dt = realDt * VSPEED;
    walker.position.set(pos.x, 0, pos.z);
    lift += (wantLift - lift) * (1 - Math.exp(-dt * 5)); walker.position.y = lift + hopUp(me0, dt);
    let dy = wantYaw - yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    yaw += dy * (1 - Math.exp(-dt * 7)); turn.rotation.y = yaw;
    if (!introCam) view.lerp(viewTo, 1 - Math.exp(-dt * 1.2)).normalize();
    if (introCam) { target.copy(camI.aim); view.copy(camI.view); tall = camI.tall; zoomTo = tall; aim.copy(target); stage._place(); }
    else {
    if (follow) { want.copy(focus || pos); if (lookTo) want.lerp(lookTo, 0.45); want.y = 0.5 * H; } else want.set(0, 0, -5.5 * S);
    target.lerp(want, 1 - Math.exp(-dt * 1.5));
    const mk = intro ? 1 - Math.exp(-realDt * 3) : 1; mouse.ex += (mouse.x - mouse.ex) * mk; mouse.ey += (mouse.y - mouse.ey) * mk;   // (the mouse sways the view gently, never jerks it)
    aim.copy(target); if (!phoneMode && !intro) aim.add(new THREE.Vector3(mouse.ex * 0.5 * H, 0, mouse.ey * 0.35 * H));   // (option 2: no sway: only the story moves the camera)
    tall += (zoomTo - tall) * (1 - Math.exp(-dt * 1.0));
    stage._place();
    }
    for (const q of crew) {
      if (q.mv) { let d = q.wantYaw - q.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; q.yaw += d * (1 - Math.exp(-dt * 7)); q.g.position.set(q.pos.x, q.lift, q.pos.z); q.g.rotation.set(q.tilt || 0, q.yaw, 0); }   // (tilt: laid flat in her bed)
      // (latest: "if I click the U letter Curl it floats in the air, and the r skater too".) The hop of a touch was added
      // every frame to one standing still on her letter, where nothing set her height again, so she rose and stayed up;
      // now only its change is added there (and where she is placed afresh each frame, the hop itself)
      { const off = hopUp(q, dt); if (q.mv) q.g.position.y += off; else q.g.position.y += off - (q.hopOff || 0); q.hopOff = off; }
      q.w.step(dt); q.m.update(dt);
    }
    sun.position.set(target.x - 2 * H, 12 * H, target.z + 4 * H); sun.target.position.copy(target); sun.target.updateMatrixWorld();
    tvv += (tvOn - tvv) * (1 - Math.exp(-dt * 4)); desk += (deskOn - desk) * (1 - Math.exp(-dt * 4));
    const fl = 0.75 + 0.25 * Math.sin(t / 130) * Math.sin(t / 370);
    tvGlow.material.opacity = tvPage ? tvv : 0.85 * tvv * fl; tvGlow.visible = tvv > 0.01;
    deskGlow.material.opacity = 0.85 * desk; deskGlow.visible = desk > 0.01;
    night += (nightWant - night) * (1 - Math.exp(-dt * 1.5));
    canvas.parentElement.style.setProperty("--night", night.toFixed(3));
    raining += (rainWant - raining) * (1 - Math.exp(-dt * 1.4));
    rainM.opacity = 0.85 * raining; rain.visible = raining > 0.01;
    if (rain.visible) {
      for (let i = 0; i < DROPS; i++) {
        const s = seeds[i]; s[1] -= dt * 9 * H * s[3]; if (s[1] < 0) s[1] += 7 * H;
        const x = s[0] + target.x, z = s[2] + target.z;
        dp.set([x, s[1], z, x - 0.04 * H, s[1] + 0.35 * H, z - 0.02 * H], i * 6);
      }
      dropGeo.attributes.position.needsUpdate = true;
    }
    if (introTick) introTick(dt, t);
    if (balloon && balloon.visible && c.bones.arm_L) { walker.updateMatrixWorld(true); const hand = balloon.worldToLocal(c.bones.arm_L.localToWorld(new THREE.Vector3(0, (c.info.bones.arm_L || 0.07) * 0.95, 0))), dS = KNOT.clone().sub(hand), len = dS.length(); bString.position.copy(hand).addScaledVector(dS, 0.5); bString.scale.set(1, len, 1); bString.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dS.multiplyScalar(1 / len)); }
    if (hinge && intro) { opened += (((doorWho ? doorWho() : doorHold) ? 1 : 0) - opened) * (1 - Math.exp(-realDt * 4)); hinge.rotation.y = io(Math.min(1, opened * 1.03)) * 1.54; }   // (option 2: inwards (Divya, 12 Dec), only for one coming through it, and open before she gets there)
    else if (hinge) { const dd = (x, z) => (intro ? Math.hypot(x - 2.1, z - 0.1) + 0.5 : Math.hypot(x - 2.1, z));   /* (option 2: only for whoever is at the doorway, not someone passing inside) */ let d = dd(pos.x / S, pos.z / S); for (const q of crew) if (q.mv && q.g.visible) d = Math.min(d, dd(q.pos.x / S, q.pos.z / S)); /* the door opens for any of them */ opened += ((d < 1.5 || doorHold ? 1 : 0) - opened) * (1 - Math.exp(-dt * 3.5)); hinge.rotation.y = -opened * 1.55;   /* outwards, into the garden: the way in stays clear */ }
    liven(t / 1000);
    if (ahead) ahead.step();                                                // (a picture made ready ahead, one a frame: see prep)
    if (ahead) { floats(c.root); for (const q of crew) floats(q.g); }       // (clothes just put on, before they are first drawn: lighter.js, floats)
    if (intro && clipStep() && (clipOdd = !clipOdd)) { c.update(dt); return; }   // (on the phone at the end only its screen is drawn; while it forms, every other frame, she moving on all the same: see clipStep)
    stage.render(dt);
  }
  // (option 2, 12 Dec, very last: "some lag".) On the phone at the end only its screen's worth of her house is seen,
  // the rest of the window cut away round it (o2.html, .house's clip-path); but all of it was still drawn, every frame,
  // the whole window. So only what the cut leaves is drawn (a little over, so its round corners are whole); and as soon
  // as she comes back out of it, the whole window again. (Where the cut is just now is read from the page, so it follows
  // the phone as it forms round her house and as it opens out again.) And while the cut moves (the phone forming, two
  // seconds, or opening out) her house is drawn every other frame: each time it is drawn the browser must cut its round
  // corners anew, and both in one frame were more than a frame's time on an ordinary laptop, so that all of it, the
  // phone too, went at thirty a second; now the phone moves at the full sixty. (Says whether the cut is moving.)
  let clipOn = false, clipped = false, clipWas = "", clipOdd = false, clipUntil = 0;
  function clipStep() {
    const r = stage.renderer, rts = [stage.composer.renderTarget1, stage.composer.renderTarget2], w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    if (!phoneMode && performance.now() > clipUntil) { if (clipped) { for (const rt of rts) rt.scissorTest = false; r.setScissorTest(false); clipped = false; } clipWas = ""; return false; }   // (no phone: nothing to read)
    const cp = getComputedStyle(canvas.parentElement).clipPath || "", moving = clipWas !== "" && cp !== clipWas;
    clipWas = cp;
    let x = 0, y = 0, sw = w, sh = h;
    if (phoneMode && clipOn) {
      const m = /inset\(([^)]*)\)/.exec(cp);
      const v = m ? m[1].split(/\s+round\s+/)[0].trim().split(/\s+/).map(parseFloat) : [];
      if (v.length && v.every(Number.isFinite)) { const [t, rr = t, b = t, l = rr] = v, g = 8; x = Math.max(0, l - g); y = Math.max(0, t - g); sw = Math.min(w, w - l - rr + 2 * g); sh = Math.min(h, h - t - b + 2 * g); }
    }
    if (sw * sh > 0.9 * w * h) { if (clipped) { for (const rt of rts) rt.scissorTest = false; r.setScissorTest(false); clipped = false; } return moving; }
    const p = r.getPixelRatio(), yb = h - y - sh;                         // (counted from the foot, as the graphics chip counts)
    for (const rt of rts) { rt.scissor.set(Math.floor(x * p), Math.floor(yb * p), Math.ceil(sw * p), Math.ceil(sh * p)); rt.scissorTest = true; }
    r.setScissor(x, yb, sw, sh); r.setScissorTest(true); clipped = true;
    return moving;
  }
  requestAnimationFrame(frame);
  if (intro) runIntro().catch((e) => console.warn(e)); else day(true).catch((e) => console.warn(e));

  // ===================================================================================================== option 2
  // (Divya, 11 Dec: "on a blank white screen Curl pops up from a corner in a cute way, confused, and goes back,
  // confused; then she vibrates, more of her show up, and they build the CURL word one by one; then the house".)
  // The house comes after her name: who she is first, then where she lives, then (next page) what she does. Her name
  // stays in the front garden, the three on its letters, and she walks from it in through her front door.
  async function runIntro() {
    // Option 2, third take (Divya, 11 Dec): "from the top Curl looks upside down, waves her hand, hiii; after some time
    // she looks confused, waits a second, and goes back in, hides; then the letters come exactly as in option 1, the
    // same spacing, height and movements. Inside the house all four go in one by one: the door opens for the first
    // and closes after the last. Each is shown, one by one, and explained. Let them roam, talk to each other like a
    // gossip. Last, the living room: Curl watches TV; the camera goes into the TV, and Curl's features play."
    const tween = (secs, fn) => new Promise((res) => { const t0 = vnow(); const step = () => { const k = Math.min(1, (vnow() - t0) / 1000 / secs); fn(k); if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    const back = (k) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
    const say = (n, g = 0.9) => sound && sound.one(n, g);
    const M = (x, z) => new THREE.Vector3(x * S, 0, z * S);
    const rad = (d) => (d * Math.PI) / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
    tvOn = 0; walker.visible = false;
    // ---- her name, as on option 1 (scene.js): the same letters, sizes, places and times, standing on the front lawn
    // (Divya, 12 Dec, last: "the CURL letters' spacing and size can be increased; ensure it looks good": a tenth bigger
    // than she is, and air between them, less of it on a phone, where the window is narrow)
    const O = M(-4.0, 11.0), U = 1.7 * H, WIDE = WORD_W, ZL = -0.5 * H, FLOOR = 0;
    const LGAP = (canvas.clientWidth || 1) / (canvas.clientHeight || 1) < 1 ? 0.12 : 0.26, WIDE_G = WIDE + 3 * LGAP;
    const LET = LETTERS.map((L) => ({ x: L.x, w: L.w, h: L.h, shapes: L.c.map((c) => new THREE.Shape(Array.from({ length: c.length / 2 }, (_, n) => new THREE.Vector2(c[2 * n], c[2 * n + 1])))) }));
    const EX = { depth: 0.36, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 40 };
    const ink = new THREE.MeshStandardMaterial({ metalness: 0.05 });          // (12 Dec, very last: on the black page her name in the same pale aqua as its words, not white)
    const inkTo = (d) => { ink.color.setHex(d ? 0xa9e3f0 : 0x0c0d10); ink.roughness = d ? 0.42 : 0.4; ink.emissive.setHex(d ? 0x0b3c4a : 0x000000); ink.emissiveIntensity = d ? 0.55 : 1; };
    inkTo(dark); themeHooks.push(inkTo);
    for (const [li, L] of LET.entries()) {
      const g = new THREE.Group(), p = new THREE.Group();
      for (const sh of L.shapes) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, EX), ink); m.castShadow = true; m.position.set(-L.w / 2, -L.h / 2, -EX.depth / 2); p.add(m); }
      g.add(p); g.scale.setScalar(U); g.visible = false;
      L.home = new THREE.Vector3(O.x + (L.x + L.w / 2 - WIDE / 2 + (li - 1.5) * LGAP) * U, (L.h / 2) * U + FLOOR, O.z + ZL);
      L.g = g; L.p = p; scene.add(g);
    }
    const [LC, LU, LR, LL] = LET;
    // (Divya, 12 Dec, night: "the C rolls in, Curl moves badly, then U R L come: it seems odd, something feels missing".)
    // Now as in her film: she lands on a round pad of light and waves; her name rises out of the ground, a letter to a
    // note, c, u, r, one of her springing out of each to her place; and last the l rises right under her pad and lifts
    // her to its top, where her balloon comes. Nothing rolls or flies in from outside the window. [her name's seconds]
    // (12 Dec, later: "after the pop-up, her going down to the foot is not good"; "no balloon for the l one"; "the skater
    // to jump out smoothly"; her name bigger.) Her pad now waits up in the air, where the top of her l will be, and she
    // jumps up onto it; the others come out from behind their letters at their own size, up over them and down to their
    // places, the skater the longest and softest; and the l rises to meet her pad from below.
    // (12 Dec, very last: "the CURL letters coming as before was cute, and the l coming up from under the plate was my
    // favourite: get back to that". So: she hops onto her plate on the ground, c, u and r rise, the l rises from under her
    // plate and lifts her up; the others still jump out of their letters at their own size.)
    const TIME = { padOn: 0.62, wave: 0.8, c0: 1.2, u0: 1.62, r0: 2.04, out: 0.5, fly: 0.72, flyZ: 1.75, flyC: 1.8, flyU: 0.72, l0: 2.75, l1: 3.8, love: 4.05 }, WHOLE = 4.9, RISE = 0.62;
    // (latest: "the CURL letters' landing a little slower than what we have".) Her name's clock runs at four fifths: all of
    // it, the letters rising, each of them coming to her letter and landing there, the l lifting her, a quarter longer
    const PACE = 0.8;
    const TOPC = new THREE.Vector3(LC.home.x, LC.home.y + (LC.h / 2 + 0.02) * U, O.z + ZL);
    const SEAT = new THREE.Vector3(LU.home.x, FLOOR + (U_SEAT + 0.04) * U, O.z + ZL + 0.5 * H);
    const RIN = new THREE.Vector3(LR.home.x, FLOOR, O.z + ZL + 1.0 * H), RINK = new THREE.Vector3(LR.home.x - 0.3 * U, FLOOR, O.z + ZL + 1.0 * H);
    const LTOP = new THREE.Vector3(LL.home.x, LL.home.y + (LL.h / 2 + 0.025) * U, O.z + ZL);
    // ---- the camera, as option 1 frames her name: a little from the right and above, her name filling the window
    introCam = true;
    camI.view.set(Math.sin(rad(10)) * Math.cos(rad(6)), Math.sin(rad(6)), Math.cos(rad(10)) * Math.cos(rad(6))).normalize();
    // (on a phone, or any tall narrow window, the camera stands back until her whole name, and the one beside it, fit across)
    const fitTall = () => { const a = (canvas.clientWidth || 1) / (canvas.clientHeight || 1); return Math.max(5.75 * H, (WIDE_G * U * (a < 1 ? 1.3 : 1.15)) / (a * (a < 1 ? 1.3 : 1))); };   // (12 Dec: closer, her name and the Curls bigger; later, bigger still, no balloon above her now)
    let lettersPhase = true;
    addEventListener("resize", () => { if (lettersPhase) camI.tall = fitTall(); });   // (while her film plays, it sets the camera itself every frame)
    camI.aim.set(O.x, 1.42 * H, O.z); camI.tall = fitTall();
    // ---- the three more of her, as on option 1, made while she herself (always ready) peeks in
    const CAST = [{ id: "dash", wear: ["hat_capcurl"], face: "pleased", yaw: 0.25 }, { id: "bop", wear: ["headphones_black"], face: "joy", yaw: 0.05 }, { id: "zip", wear: ["headband_curl", "shoes_skates"], face: "excited", yaw: -0.2 }];
    const make = async (C) => {
      const tok = {};
      const m = new Companion(await glbLoader.parseAsync(buf.slice(0), FOLDER), info, faces, marks, voiceOf(0.75, tok), FOLDER);
      flatSleep(m);
      m.face.cache = c.face.cache; m.camera = cam;
      if (m.screen) { m.screen.material.envMap = stage.glassSky; m.screen.material.needsUpdate = true; }
      if (faces.faces[C.face]) m.kept = C.face;
      const g = new THREE.Group(); g.add(m.root); g.visible = false; g.rotation.order = "YXZ"; scene.add(g, m.marks.group);
      const w = new Wardrobe(m, new URL("../wear/", import.meta.url).href); await w.show(C.wear.map((id) => ({ id })));
      g.position.set(0, -60 * H, 0);
      prep(g); prep(m.marks.group); if (C.id !== "warm") { upload(g); upload(m.marks.group); }   // (made ready to be drawn, unseen: see prep)
      return { m, g, w, C, tok, key: "", pos: new THREE.Vector3(), lift: 0, yaw: 0, wantYaw: 0, mv: false };
    };
    let dash = null, bop = null, zip = null, crewP = null;
    const startCrew = () => { crewP = crewP || (async () => {                // (the one in the cap first, then her house begins to load, then the other two)
      dash = await make(CAST[0]); crew.push(dash); window.__crew = crew;  // (for checking it from the console)
      startHome();
      const [b2, z2] = await Promise.all(CAST.slice(1).map(make)); crew.push(b2, z2); bop = b2; zip = z2;
    })(); return crewP; };
    beltRun = () => crew.some((q) => q.onTread);
    function nudge(bone, axis, by) {
      if (!bone) return;
      const u = bone.userData.nudge || (bone.userData.nudge = {}), was = u[axis] || { set: NaN, by: 0 };
      const base = bone.rotation[axis] === was.set ? was.set - was.by : bone.rotation[axis];
      bone.rotation[axis] = base + by; u[axis] = { set: bone.rotation[axis], by };
    }
    // ---- her balloon, in her other hand, as on option 1
    KNOT = new THREE.Vector3(0.34 * H, 1.42 * H, -0.24 * H);
    { const blue = new THREE.MeshStandardMaterial({ color: 0x19c4ee, roughness: 0.25, emissive: 0x0a6f92, emissiveIntensity: 0.3 });
      balloon = new THREE.Group();
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.25 * H, 32, 24), blue); b.scale.y = 1.15; b.position.set(KNOT.x, KNOT.y + 0.31 * H, KNOT.z); b.castShadow = true;
      const knot = new THREE.Mesh(new THREE.ConeGeometry(0.04 * H, 0.06 * H, 12), blue); knot.position.set(KNOT.x, KNOT.y + 0.015 * H, KNOT.z);
      bString = new THREE.Mesh(new THREE.CylinderGeometry(0.007 * H, 0.007 * H, 1, 6), new THREE.MeshBasicMaterial({ color: 0x7d808a }));
      balloon.add(b, knot, bString); walker.add(balloon); }
    // she and her balloon are drawn from the start, under the ground out of sight, so the first time they are seen (on the
    // l) nothing has to be made ready: it was then that her balloon blinked (Divya, 11 Dec)
    walker.visible = true; balloon.visible = false; pos.set(0, 0, 0); lift = wantLift = -60 * H;   // (12 Dec, later: no balloon)
    // ---- her plate (12 Dec, very last: "the plate like a flying plate, the classic one"; and then: "design that fly panel
    // for Curl, something good, classic, simple, elegant; no ball decoration around it"): a smooth silver saucer, its rim
    // one fine line of light, a finer one round the deck she stands on, a soft glow under it and a few fine seams over its
    // top (so that its slow turn shows), and while it hovers a faint beam to the ground. Its group's foot is its
    // underside; she stands on its top.
    const PAD = new THREE.Group(), PAD_AT = new THREE.Vector3(LL.home.x, FLOOR, LL.home.z), PAD_HOVER = 0.16 * H, PAD_TOP = 0.265 * H;   // (where her l will rise, under it)
    let padBeam = null, padGlow = null;
    { const R = 0.64 * H, T = 0.26 * H, silver = new THREE.MeshStandardMaterial({ color: dark ? 0xd9e0e8 : 0xeef2f6, metalness: 0.78, roughness: 0.2 });
      // (its outline turned round its middle: a raised flat deck where she stands, sloping out to a rim, the hull curving under)
      const prof = [[0.0001, 1.0], [0.33, 1.0], [0.39, 0.93], [0.7, 0.66], [0.96, 0.49], [1.0, 0.44], [0.97, 0.38], [0.78, 0.2], [0.44, 0.06], [0.0001, 0.0]].map(([r, y]) => new THREE.Vector2(r * R, y * T));
      const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), silver); body.castShadow = true; body.receiveShadow = true;
      padGlow = new THREE.MeshBasicMaterial({ color: 0x19c4ee, toneMapped: false });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(R * 1.004, 0.011 * H, 8, 144), padGlow); rim.rotation.x = Math.PI / 2; rim.position.y = 0.44 * T;
      const deck = new THREE.Mesh(new THREE.TorusGeometry(0.36 * R, 0.006 * H, 6, 96), padGlow); deck.rotation.x = Math.PI / 2; deck.position.y = 0.965 * T;
      const belly = new THREE.Mesh(new THREE.CircleGeometry(0.34 * R, 48), new THREE.MeshBasicMaterial({ color: 0x8ff1ff, transparent: true, opacity: 0.8, toneMapped: false }));   // (its glowing underside)
      belly.rotation.x = Math.PI / 2; belly.position.y = 0.05 * T;
      const seams = [];                                                    // (fine seams down its top, from its deck to its rim)
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c0 = Math.cos(a), s0 = Math.sin(a); seams.push(new THREE.Vector3(0.41 * R * c0, 0.915 * T + 0.003 * H, 0.41 * R * s0), new THREE.Vector3(0.95 * R * c0, 0.5 * T + 0.003 * H, 0.95 * R * s0)); }
      const seam = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seams), new THREE.LineBasicMaterial({ color: dark ? 0x8c96a3 : 0xa9b3be, transparent: true, opacity: 0.8 }));
      themeHooks.push((d) => { silver.color.setHex(d ? 0xd9e0e8 : 0xeef2f6); seam.material.color.setHex(d ? 0x8c96a3 : 0xa9b3be); });
      PAD.add(body, rim, deck, belly, seam);
      const bt = (() => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 128; const x = cv.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgba(140,236,255,0.32)"); g.addColorStop(1, "rgba(140,236,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
      padBeam = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.34, R * 0.6, 1, 48, 1, true), new THREE.MeshBasicMaterial({ map: bt, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      padBeam.position.y = -0.5; padBeam.renderOrder = 2; PAD.add(padBeam);
      PAD.scale.setScalar(0.001); PAD.position.set(0, -60 * H, 0); scene.add(PAD); }
    // (it turns slowly and its lines of light breathe; it sways a little while it hovers; its beam reaches the ground,
    // and goes once the l is under it)
    const padStep = (t, onL) => {
      const sec = t / 1000;
      padGlow.color.setHex(0x19c4ee).multiplyScalar(1.05 + 0.25 * Math.sin(sec * 2.6));
      PAD.rotation.y = sec * 0.35;
      if (padBeam) { const h = Math.max(0.001, PAD.position.y - FLOOR); padBeam.scale.set(1, h / PAD.scale.y, 1); padBeam.position.y = -h / 2 / PAD.scale.y; padBeam.material.opacity = 1 - onL; padBeam.visible = onL < 1; }
      PAD.rotation.x = Math.sin(sec * 1.7) * 0.03 * (1 - onL); PAD.rotation.z = Math.cos(sec * 1.3) * 0.03 * (1 - onL);   // (a saucer's sway, while it hovers)
    };
    // ---- a ring of light that spreads on the ground as she lands and as each letter comes up (as the rings in her film)
    const ringGeo = new THREE.RingGeometry(0.9, 1, 72), rings = [];
    const ringAt = (x, z, r, y = FLOOR + 0.004 * H) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x19c4ee, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.userData = { r, t: 0 }; scene.add(m); rings.push(m); };
    const ringStep = (dt) => { for (let k = rings.length - 1; k >= 0; k--) { const m = rings[k], u = (m.userData.t += dt) / 0.75; if (u >= 1) { scene.remove(m); m.material.dispose(); rings.splice(k, 1); continue; } const e = 1 - Math.pow(1 - u, 3); m.scale.setScalar(m.userData.r * (0.35 + 1.15 * e)); m.material.opacity = 0.55 * (1 - u); } };
    ringAt(0, -60 * H, 0.001);                                              // (one drawn now, out of sight, so the first is ready)
    prep(scene); upload(scene);                                             // (her letters, her saucer, its rings: made ready to be drawn before she peeks in, unseen: see prep)
    // 1. (Divya, 12 Dec: "the side pop-up exactly like the reference video: a big Curl with a side pop-up, then she becomes
    // small; an exact replica".) Her film's own opening (media/curl-film-cut2.mp4, its first five seconds), measured frame
    // by frame, 24 a second: where she is in the frame, how big, and when. On black, as in the film: she pops up from the
    // bottom right corner, huge, and peeks in (her curl at the top edge, one eye, one arm); blinks; ducks down a little;
    // peeks again; then leaps in, smiling, in two little hops, and lands in the middle at half the size, on a dim teal
    // floor. She waves; the lights come up to the page's own colour; and her name comes, as on option 1. She is the one in
    // the cap, who sits on the C.
    // [film seconds, her middle across the frame (0 its left edge, 1 its right), her feet down it (0 its top, 1 its foot),
    // her height (1: the frame's), her lean]
    const FILM = [                                                        // (12 Dec, very last: in from the right to a peek like this, half her face in the window, and never down out of sight in the corner)
      [0.42, 1.36, 1.17, 1.12, 0], [0.70, 0.975, 1.17, 1.12, 0.07], [0.86, 1.006, 1.17, 1.12, -0.02], [1.0, 0.998, 1.17, 1.12, 0],
      [1.6, 0.998, 1.15, 1.12, 0], [2.2, 1.0, 1.17, 1.12, 0], [2.7, 0.972, 1.16, 1.12, 0.1], [3.4, 0.972, 1.16, 1.12, 0.1],
      [3.8, 1.0, 1.17, 1.12, 0], [4.25, 1.006, 1.17, 1.12, 0], [4.333, 0.999, 1.17, 1.12, 0], [4.417, 0.90, 0.92, 1.0, 0],
      [4.5, 0.80, 0.92, 0.90, 0], [4.667, 0.729, 0.82, 0.80, 0], [4.75, 0.665, 0.78, 0.76, 0], [4.833, 0.607, 0.87, 0.68, 0],
      [4.917, 0.598, 0.83, 0.62, 0], [5.0, 0.557, 0.72, 0.59, 0], [5.083, 0.524, 0.74, 0.54, 0], [5.167, 0.50, 0.785, 0.51, 0],
      [5.25, 0.497, 0.778, 0.50, 0], [9.0, 0.497, 0.778, 0.50, 0]];
    // a smooth curve through those points that never overshoots them (Fritsch-Carlson), one for each column
    const pchip = (ts, ys) => {
      const n = ts.length, h = [], dl = [], m = new Array(n).fill(0);
      for (let i = 0; i < n - 1; i++) { h[i] = ts[i + 1] - ts[i]; dl[i] = (ys[i + 1] - ys[i]) / h[i]; }
      m[0] = dl[0]; m[n - 1] = dl[n - 2];
      for (let i = 1; i < n - 1; i++) m[i] = dl[i - 1] * dl[i] <= 0 ? 0 : (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / dl[i - 1] + (h[i] + 2 * h[i - 1]) / dl[i]);
      return (t) => {
        if (t <= ts[0]) return ys[0];
        if (t >= ts[n - 1]) return ys[n - 1];
        let i = 0; while (t > ts[i + 1]) i++;
        const k = (t - ts[i]) / h[i], k2 = k * k, k3 = k2 * k;
        return (2 * k3 - 3 * k2 + 1) * ys[i] + (k3 - 2 * k2 + k) * h[i] * m[i] + (-2 * k3 + 3 * k2) * ys[i + 1] + (k3 - k2) * h[i] * m[i + 1];
      };
    };
    const curve = [1, 2, 3, 4].map((col) => pchip(FILM.map((r) => r[0]), FILM.map((r) => r[col])));
    const smooth01 = (x) => { const k = clamp(x, 0, 1); return k * k * (3 - 2 * k); };
    const UPV = new THREE.Vector3(0, 1, 0);
    const RV = new THREE.Vector3().crossVectors(UPV, camI.view).normalize(), UV = new THREE.Vector3().crossVectors(camI.view, RV).normalize();
    // (Divya, 12 Dec: "the first side pop-up on the white page"; "her moves when the C comes are not good".) She is her
    // own size all through, standing where she lands, a little in front of where her name will be. It is the camera that
    // moves, as in her film: so close at first that she is huge at the window's edge, then back as she leaps in, so that
    // she becomes small, and back again to where her name will stand. Nothing about her shrinks.
    const DEPTH = 2.4 * H;
    const LAND = new THREE.Vector3(O.x, 0, O.z).addScaledVector(new THREE.Vector3(camI.view.x, 0, camI.view.z).normalize(), DEPTH);
    const YAWC = Math.atan2(camI.view.x, camI.view.z);
    // the camera at film time t: the film's frame (she is `scl` of its height) as tall as the window (on a tall phone, a
    // little taller than the window is wide), its foot at the window's foot; her place in it kept to the window's right
    // edge while she peeks, to its middle once she has landed
    const filmCam = (t) => {
      const a = (canvas.clientWidth || 1) / (canvas.clientHeight || 1), F = H / curve[2](t), V = a >= 1 ? F : F / (1.15 * a), Wv = V * a, Wf = (F * 16) / 9;
      const anc = smooth01((t - 4.333) / (5.25 - 4.333)), cx = curve[0](t);
      const xo = lerp(Wv / 2 + (cx - 1) * Wf, (cx - 0.5) * Wf, anc), yo = -V / 2 + F - curve[1](t) * F;
      camI.aim.copy(LAND).addScaledVector(RV, -xo).addScaledVector(UV, -yo);
      camI.tall = V / (a < 1 ? 1.3 : 1);
      return anc;
    };
    introCam = true;
    pos.copy(LAND); lift = wantLift = 0; yaw = wantYaw = YAWC - 0.06;          // (she herself, with no cap, as in her film; 12 Dec, night)
    filmCam(0.42);
    c.kept = null; c.setFace("look_left");
    stage.floor.visible = false;                                            // (her feet are below the window's foot until she lands)
    const LIGHTS = 5.3, BACK = 5.9, PEND = 6.4;                           // (her jump up to her pad goes with the camera's going back: no moment of her small at the foot)                             // (the page comes in round her; the camera goes back; her name begins)
    const LET_AIM = new THREE.Vector3(O.x, 1.42 * H, O.z);
    { let ft = 0.42; const fired0 = {}, at = (name, when, fn) => { if (ft >= when && !fired0[name]) { fired0[name] = true; fn(); } };
      await new Promise((done) => { introTick = (dt) => {
        ft += Math.min(dt, VSPEED / 24); window.__ft = ft;                  // (her film's clock, for checking it against the film)
        if (ft < BACK) { const anc = filmCam(ft); yaw = wantYaw = YAWC - 0.06 * (1 - anc); turn.rotation.z = curve[3](ft); }
        at("crew", 0.95, startCrew);                                       // (the others made now, while she peeks, still)
        at("blink", 1.72, () => c.setFace("blink")); at("eye", 1.86, () => c.setFace("look_left"));
        at("leap", 4.333, () => { c.play("hop"); c.setFace("content"); c.mixer.timeScale = 1.36; });   // (a face after the move: starting a move lets go of a face; her "hup" and landing "pat" are in the move)
        at("land", 5.2, () => { c.mixer.timeScale = 1; stage.floor.visible = true; });
        at("lights", LIGHTS, () => onPhase && onPhase("lights"));          // (the page comes in round her)
        at("face", 5.45, () => c.setFace(null));
        at("hi", 5.6, () => c.play("hello"));                              // (a wave, her hello in the move)
        at("back", BACK, () => {                                           // the camera goes back to where her name will be, and she becomes small
          const a0 = camI.aim.clone(), t0 = camI.tall;
          tween(1.7, (k) => { const e = io(k); camI.aim.lerpVectors(a0, LET_AIM, e); camI.tall = lerp(t0, fitTall(), e); });
        });
        if (ft >= PEND) { turn.rotation.z = 0; introTick = null; done(); }
      }; }); }
    await startCrew();

    // (latest: "on the CURL letters, the Curls' sound and reaction are not in sync".) On her name each answers a touch as
    // they do in her house: a hop, a face and a sound, together and at once (touch, above): the one in the cap a "yay",
    // the one in the u an "aww", the skater a "wee", and she on her saucer a "heh"
    touchHow = (who) => (who.me ? "pad" : { dash: "cap", bop: "sit", zip: "skate" }[who.C.id] || "");
    // 2. her name rises (see TIME above)
    let tau = 0;
    const fired = {}, once = (name, when, fn) => { if (tau >= when && !fired[name]) { fired[name] = true; fn(); } };
    const span = (a, b) => clamp((tau - a) / (b - a), 0, 1);
    const rise = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.exp(-6.5 * k) * Math.cos(10 * k));   // (up, a little past, and back: a spring)
    const grow = (L, from, len, ease = rise) => {                           // a letter rising out of the ground from its foot, a little wide as it comes
      const k = (tau - from) / len; L.g.visible = k > 0;
      if (!L.g.visible) return 0;
      const e = ease(Math.min(1, k)), sq = 1 + 0.16 * Math.max(0, 1 - e);
      L.g.scale.set(U * sq, U * Math.max(0.002, e), U * sq); L.g.position.set(L.home.x, FLOOR + (L.h / 2) * U * e, L.home.z); L.p.rotation.z = 0;
      return e;
    };
    // (latest: "the C letter Curl to hide behind the c, come to its left side, then jump to its top".) Out from behind her
    // letter on foot, round its back to its left side, and from there a jump up onto its top. (Says which move.)
    const walkJump = (q, from, dur, L, to, toYaw) => {
      const k = span(from, from + dur), G = q.g, W1 = 0.48;
      const B = new THREE.Vector3(L.home.x - 0.22 * U, FLOOR, L.home.z - 0.8 * H), S2 = new THREE.Vector3(L.home.x - (L.w / 2) * U - 0.45 * H, FLOOR, L.home.z + 0.2 * H), C1 = new THREE.Vector3(S2.x, FLOOR, B.z);   // (from behind the c's closed back, not its open side)
      G.scale.setScalar(1);
      if (k < W1) {
        const t = io(k / W1), u = 1 - t, P = new THREE.Vector3().addScaledVector(B, u * u).addScaledVector(C1, 2 * u * t).addScaledVector(S2, t * t);
        const dx = 2 * u * (C1.x - B.x) + 2 * t * (S2.x - C1.x), dz = 2 * u * (C1.z - B.z) + 2 * t * (S2.z - C1.z);
        G.position.copy(P); G.rotation.set(0, Math.atan2(dx, dz), 0); return "walk";
      }
      const j = (k - W1) / (1 - W1), e = io(j), y0 = Math.atan2(to.x - S2.x, to.z - S2.z);
      G.position.set(lerp(S2.x, to.x, e), lerp(FLOOR, to.y, e) + Math.sin(j * Math.PI) * 0.55 * H, lerp(S2.z, to.z, e));
      G.rotation.set(0, lerp(y0, toYaw, smooth01(j * 1.4)), 0); return "jump";
    };
    // (latest: "for the u, I wanted her to pop from the back, do a little jump and sit in the u, like we did earlier".) Out
    // from behind her letter (hidden by it till then), a little jump up over its bowl and down into it, turning to us
    const popFrom = (q, from, dur, L, to, toYaw, up) => {
      const k = span(from, from + dur), e = io(k), bx = L.home.x, bz = L.home.z - 0.62 * H;
      q.g.position.set(lerp(bx, to.x, e), lerp(FLOOR, to.y, e) + Math.sin(k * Math.PI) * up, lerp(bz, to.z, e));
      q.g.rotation.set(0, lerp(toYaw + 0.8, toYaw, e), 0); q.g.scale.setScalar(1);
    };
    const jumpPace = (secs) => 1.67 / (secs + 0.55);                       // (her jump move, 40 frames, fitted to her time in the air)
    // (latest: "the r letter Curl not to jump: she comes from the back to the front, skating, as if she was hidden and
    // comes out from the r") hidden behind her letter, she glides straight out through it, under the arm of the r (open
    // below it, and higher than she is: curlword.js, the r's own shape), and curls round to her place in front of it,
    // turning to us as she comes. [the open part of the r, across its width: from 0.27 of it to its right edge]
    const skateOut = (q, from, dur, L, to) => {
      const k = span(from, from + dur), t = io(k), u = 1 - t, G = q.g, gx = L.home.x + 0.28 * H, z = L.home.z;
      const P0 = new THREE.Vector3(gx, FLOOR, z - 0.95 * H), P1 = new THREE.Vector3(gx, FLOOR, z), P2 = new THREE.Vector3(gx, FLOOR, z + 0.9 * H);
      const P = new THREE.Vector3().addScaledVector(P0, u * u * u).addScaledVector(P1, 3 * u * u * t).addScaledVector(P2, 3 * u * t * t).addScaledVector(to, t * t * t);
      const dx = 3 * u * u * (P1.x - P0.x) + 6 * u * t * (P2.x - P1.x) + 3 * t * t * (to.x - P2.x), dz = 3 * u * u * (P1.z - P0.z) + 6 * u * t * (P2.z - P1.z) + 3 * t * t * (to.z - P2.z);
      let yw = Math.atan2(dx, dz); const late = smooth01((k - 0.72) / 0.28); yw += (-0.15 - yw) * late;
      G.position.copy(P); G.rotation.set(0.1 * (1 - late), yw, -0.14 * Math.sin(k * Math.PI)); G.scale.setScalar(1);
      q.px = P.x; q.pz = P.z; q.yw = yw; q.skate = 1;
    };
    for (const q of crew) { q.g.visible = false; q.g.position.set(0, -60 * H, 0); q.key = ""; }
    await new Promise((done) => {
      introTick = (dt, t) => {
        tau += Math.min(dt, VSPEED / 24) * PACE; window.__tau = tau;        // (her name's clock, for checking; a little slower than time: PACE)
        const sec = t / 1000;
        ringStep(dt);
        // (a) a hop from where she landed onto her plate, which comes in under her as she goes; a ring of light; a wave
        once("hop", 0.05, () => c.play("jump"));
        if (tau < TIME.padOn + 0.1) {
          const k = span(0.1, TIME.padOn), e = io(k);
          PAD.position.set(PAD_AT.x, FLOOR + PAD_HOVER, PAD_AT.z); PAD.scale.setScalar(Math.max(0.001, rise(span(0.05, 0.6))));
          pos.set(lerp(LAND.x, PAD_AT.x, e), 0, lerp(LAND.z, PAD_AT.z, e)); lift = wantLift = Math.sin(k * Math.PI) * 0.55 * H + e * (PAD_HOVER + PAD_TOP);
          yaw = wantYaw = lerp(YAWC, -0.15, e);
        }
        once("padOn", TIME.padOn, () => { ringAt(PAD_AT.x, PAD_AT.z, 1.0 * H); if (sound) sound.note(392, 0.5); });
        once("wave", TIME.wave, () => c.play("hello"));
        // (b) c, u and r rise, a soft round note each, a step higher (C E G), a ring of light at each foot
        grow(LC, TIME.c0, RISE); grow(LU, TIME.u0, RISE); grow(LR, TIME.r0, RISE);
        once("cnote", TIME.c0 + 0.2, () => { if (sound) sound.note(523.25); ringAt(LC.home.x, LC.home.z, 1.25 * H); });
        once("unote", TIME.u0 + 0.2, () => { if (sound) sound.note(659.25); ringAt(LU.home.x, LU.home.z, 1.25 * H); });
        once("rnote", TIME.r0 + 0.2, () => { if (sound) sound.note(783.99); ringAt(LR.home.x, LR.home.z, 1.25 * H); });
        // and out of each springs one of her: the one in the cap up onto the c, the one in headphones into the bowl of the
        // u, to sit swinging her legs, the skater down in front of the r, to skate little rounds
        for (const q of crew) {
          const G = q.g, id = q.C.id, L = id === "dash" ? LC : id === "bop" ? LU : LR, dur = id === "zip" ? TIME.flyZ : id === "dash" ? TIME.flyC : TIME.flyU;
          const from = (id === "dash" ? TIME.c0 : id === "bop" ? TIME.u0 : TIME.r0) + TIME.out, landed = tau >= from + dur;
          if (tau < from - (id === "bop" ? 0.25 : 0)) continue;             // (each hidden behind her letter until she sets off; the u one's jump begins a moment before she leaves the ground: down, and up)
          G.visible = true;
          let key = "idle";
          if (!landed) {
            if (tau < from) { G.position.set(L.home.x, FLOOR, L.home.z - 0.62 * H); G.rotation.set(0, q.C.yaw + 0.8, 0); G.scale.setScalar(1); key = "jump"; q.m.mixer.timeScale = jumpPace(dur / PACE); }
            else if (id === "dash") { key = walkJump(q, from, dur, LC, TOPC, q.C.yaw); if (key === "jump") q.m.mixer.timeScale = jumpPace((dur * 0.5) / PACE); }
            else if (id === "bop") { popFrom(q, from, dur, LU, SEAT, q.C.yaw, 0.62 * H); key = "jump"; q.m.mixer.timeScale = jumpPace(dur / PACE); }
            else { skateOut(q, from, dur, LR, RINK); once("zipout", from, () => { if (q.m.sounds) q.m.sounds.play("wee", 0.8); }); key = "idle"; }
          } else if (id === "dash") {
            G.position.copy(TOPC); G.rotation.set(0, q.C.yaw, 0); key = "nod:b";
          } else if (id === "bop") {                                         // (in the bowl of her u, swinging her legs)
            key = "sit"; const sw = Math.sin(sec * 2.2); G.position.set(SEAT.x, SEAT.y, SEAT.z + sw * 0.035 * H); G.rotation.set(-sw * 0.07, q.C.yaw, Math.sin(sec * 2.7) * 0.04);
          } else {                                                            // (landed softly, she glides into her little rounds)
            const ph = (tau - from - dur) * 0.9, ease = io(clamp((tau - from - dur) / 0.8, 0, 1)), tx = RINK.x - Math.sin(ph) * 0.3 * U * ease, tz = RINK.z, turnTo = -0.15 - Math.cos(ph) * 0.4 * ease;
            const k2 = 1 - Math.exp(-dt * 3), ox = q.px, oz = q.pz;
            q.px += (tx - q.px) * k2; q.pz += (tz - q.pz) * k2; q.yw += (turnTo - q.yw) * (1 - Math.exp(-dt * 3.5));
            const sp = Math.hypot(q.px - ox, q.pz - oz) / Math.max(dt, 0.001) / H;
            q.skate += (clamp(sp / 0.5, 0, 1) - q.skate) * (1 - Math.exp(-dt * 4));
            G.position.set(q.px, FLOOR, q.pz); G.rotation.set(0.08 * clamp(sp / 1.5, 0, 1), q.yw, 0);
          }
          if (landed && key !== "jump") q.m.mixer.timeScale = 1;
          G.position.y += q.hopOff || 0;                                     // (a touch's hop, on top of where she is put: see frame)
          if (key !== q.key) { q.key = key; if (key !== "idle") q.m.play(key.split(":")[0]); }
          const B = q.m.bones;
          if (id === "bop" && key === "sit") { q.legs = (q.legs || 0) + dt * 2.6; const a = Math.sin(q.legs) * 0.34; nudge(B.foot_L, "x", -0.3 + a); nudge(B.foot_R, "x", -0.3 - a); }
          if (id === "zip" && tau >= from) { const st = Math.sin(sec * 2.4), amt = Math.min(1, q.skate || 0); nudge(B.foot_L, "x", st * 0.26 * amt); nudge(B.foot_R, "x", -st * 0.26 * amt); nudge(B.arm_L, "x", -st * 0.22 * amt); nudge(B.arm_R, "x", st * 0.22 * amt); G.rotation.z = st * 0.06 * amt; }
        }
        once("dashin", TIME.c0 + TIME.out + TIME.fly, () => { dash.m.kept = "pleased"; dash.m.showFace("joy", 1.2); });
        once("bopin", TIME.u0 + TIME.out + TIME.flyU, () => { bop.m.showFace("joy", 1.6); say("yay", 0.8); });
        once("zipin", TIME.r0 + TIME.out + TIME.flyZ, () => { zip.m.showFace("giggle", 1.4); say("heh", 0.8); });
        // (c) last the l rises right up from under her plate and lifts her to its top; hearts for eyes
        if (tau >= TIME.padOn) {
          const el = grow(LL, TIME.l0, TIME.l1 - TIME.l0), top = FLOOR + LL.h * U * el, hov = lerp(PAD_HOVER, 0.03 * H, clamp(el * 3, 0, 1));
          PAD.position.set(PAD_AT.x, top + hov, PAD_AT.z); PAD.scale.setScalar(1);
          pos.set(PAD_AT.x, 0, PAD_AT.z); lift = wantLift = top + hov + PAD_TOP;
          if (tau > TIME.wave + 1.0) yaw = wantYaw = -0.15;
        }
        padStep(t, tau >= TIME.l0 ? clamp((tau - TIME.l0) / 0.3, 0, 1) : 0);
        once("lnote", TIME.l0 + 0.5, () => { if (sound) sound.note(1046.5, 0.9); ringAt(LL.home.x, LL.home.z, 1.4 * H); });
        once("love", TIME.love, () => c.play("love"));                      // (hearts for eyes, its sound in the move)
        if (tau > WHOLE) { introTick = null; done(); }
      };
    });
    onStop && onStop("word", { room: "", line: "Meet Curl, a tiny companion with a big memory." });
    // (her outfits for later, made ready now while nothing moves: put on, once each, by a fifth of her out of sight under
    // the ground, so that when the one at the wardrobe changes there is nothing left to prepare and nothing stops)
    // (12 Dec, very last: no longer drawn, even out of sight, which stopped the page while each was worked out: each is
    // worked out in the background instead (see prep), a moment after her app's part has begun to be made, not with it)
    (async () => {
      await wait(0.9);
      const mq = await make({ id: "warm", wear: [], face: "joy", yaw: 0 });
      for (const l of [["hat_capcurl", "top_merch"], ["hat_bucket", "top_tee"], ["hoodie_down"], ["headband_curl", "top_varsity", "shoes_skates"], ["hat_capback", "top_varsity"]]) {
        await mq.w.show(l.map((id) => ({ id })));
        await prep(mq.g);
        await new Promise(requestAnimationFrame);
      }
      scene.remove(mq.g, mq.m.marks.group);
    })().catch(() => {});
    await wait(3.2);                                                        // (latest: "give a second's wait before going to the house": a second longer on her name)

    await houseReady;                                                       // (long since built, while she peeked in)
    // 3. the camera rises and turns, and her house builds itself up behind her name, outside its fence; her balloon
    // fades away as the house comes (Divya, 11 Dec: no balloon flying off)
    const bMats = new Set(); balloon.traverse((o) => { if (o.material) { o.material.transparent = true; bMats.add(o.material); } });
    house.visible = true; house.scale.y = 0.0001;
    onPhase && onPhase("house");
    lettersPhase = false;
    { const a0 = camI.aim.clone(), a1 = new THREE.Vector3(-1.5 * S, 0.5 * H, 2.9 * S), v0 = camI.view.clone(), t0 = camI.tall;   // (12 Dec, night: her name stays whole in the window, at its lower left, as her house comes up behind it)   // (0.5 high: where the house's own camera then looks, so it hands over with no jump)
      await tween(3.6, (k) => { const e = io(k); camI.aim.lerpVectors(a0, a1, e); camI.view.lerpVectors(v0, ISO, e).normalize(); camI.tall = lerp(t0, 13.5 * H, e); house.scale.y = S * Math.max(0.0001, io(clamp((k - 0.15) / 0.85, 0, 1))); const f = 1 - io(clamp((k - 0.2) / 0.5, 0, 1)); for (const m of bMats) m.opacity = f; }); }
    balloon.visible = false;
    house.scale.y = S;
    onStop && onStop("home", { room: "Her house", line: "She wanders her house, watches TV and sleeps at night." });
    hearOnly = {};                                                          // (while they wait their turns on the lawn, they are not heard: one at a time)
    target.copy(camI.aim); tall = zoomTo = camI.tall; introCam = false; follow = true; focus = camI.aim.clone();
    for (const q of crew) { q.pos.set(q.g.position.x, 0, q.g.position.z); q.lift = q.g.position.y; q.yaw = q.wantYaw = q.g.rotation.y; q.g.rotation.set(0, q.yaw, 0); q.mv = true; q.skate = 0; }
    // they hop down off her name, which stays where it is, outside the fence (Divya, 11 Dec)
    for (const q of crew) q.m.play("jump");
    c.play("jump");
    // (Divya, 11 Dec: they land in one straight line in front of her name, evenly apart, and then dance, each her own
    // way, until it is her turn to walk in)
    const LINEZ = O.z + ZL + 1.75 * S, LINEX = [-2.0, -0.67, 0.67, 2.0].map((d) => O.x + d * S);   // (Divya, 12 Dec, last: "all in one line, with space between them")   // C, U, R, L
    // her name leans back on the grass outside the fence (Divya, 11 Dec: it lay down flat; 12 Dec: "I liked the previous
    // angle", so not turned; and later: "with a slant instead of lying on the ground, so the letters are seen"): each
    // letter tips back on its bottom edge to about half way, so it faces up to the camera, and the word settles a little
    // smaller and a step forward. lieAt: where a letter is, e of the way back (1: leaning)
    const SMALL = 0.82, FWD = 0.5 * S, TILT = 0.9, WBASE = new THREE.Vector3(O.x, FLOOR, O.z + ZL), H0 = LET.map((L) => L.g.position.clone());
    const lieAt = (L, i, e) => {
      const f = lerp(1, SMALL, e), a = e * TILT, half = (L.h / 2) * U * f, dd = (EX.depth / 2) * U * f, z0 = WBASE.z + FWD * e;
      L.g.scale.setScalar(U * f); L.g.rotation.set(-a, 0, 0);
      L.g.position.set(WBASE.x + (H0[i].x - WBASE.x) * f, FLOOR + half * Math.cos(a) + dd * Math.sin(a), z0 - dd - half * Math.sin(a) + dd * Math.cos(a));
    };
    // (12 Dec: "each letter clearly visible from the top", which it was not as the house came: her name lay half off the
    // left of the window, under "scroll to move on".) So the camera comes straight onto her name lying there and the four
    // in front of it, all of it in the middle of the window, clear of the words at the top left and at the foot
    const wordView = () => {
      const R = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), ISO).normalize(), Uv = new THREE.Vector3().crossVectors(ISO, R).normalize();
      let r0 = 1e9, r1 = -1e9, u0 = 1e9, u1 = -1e9;
      const v = new THREE.Vector3(), box = new THREE.Box3(), take = (q) => { const r = q.dot(R), u = q.dot(Uv); r0 = Math.min(r0, r); r1 = Math.max(r1, r); u0 = Math.min(u0, u); u1 = Math.max(u1, u); };
      const keep = LET.map((L) => [L.g.position.clone(), L.g.rotation.clone(), L.g.scale.clone()]);
      LET.forEach((L, i) => { lieAt(L, i, 1); L.g.updateMatrixWorld(true); box.setFromObject(L.g); for (let k = 0; k < 8; k++) take(v.set(k & 1 ? box.max.x : box.min.x, k & 2 ? box.max.y : box.min.y, k & 4 ? box.max.z : box.min.z)); });
      LET.forEach((L, i) => { L.g.position.copy(keep[i][0]); L.g.rotation.copy(keep[i][1]); L.g.scale.copy(keep[i][2]); L.g.updateMatrixWorld(true); });
      for (const x of LINEX) for (const y of [0, H]) for (const dx of [-0.4 * H, 0.4 * H]) for (const dz of [-0.4 * H, 0.4 * H]) take(v.set(x + dx, y, LINEZ + dz));
      const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, a = w / h, k = a < 1 ? 1.3 : 1;
      const T = Math.max((u1 - u0) / (a < 1 ? 0.5 : 0.56), (r1 - r0) / (a * (a < 1 ? 0.88 : 0.6)));   // (how much of the window it has: its middle, not under the words)
      const dx = a > 1.2 ? 0.085 * T * a : 0, dy = 0.05 * T;                 // (a little right of the middle on a wide window, a little above it)
      const mid = R.clone().multiplyScalar((r0 + r1) / 2 - dx).addScaledVector(Uv, (u0 + u1) / 2 - dy);
      focus = mid.addScaledVector(ISO, (0.5 * H - mid.y) / ISO.y); zoomTo = T / k;
    };
    // (12 Dec, very last: "when Curl jumps, the plate flying away: I don't want it to look like that; make it good".) As
    // she springs off it, it dips under her and settles; it lifts a little, gently, turning faster, and hangs there a
    // moment; then it is off, up and away over the house's roof, slowly at first and then faster and faster, tipping into
    // its way, until it is out of the window; whole all the way, never shrinking where it is
    { const P0 = PAD.position.clone(), y0 = PAD.rotation.y;
      tween(2.8, (k) => {
        const dip = Math.sin(clamp(k / 0.2, 0, 1) * Math.PI) * 0.1 * H;
        const lift1 = io(clamp((k - 0.16) / 0.34, 0, 1)) * 0.9 * H;                     // (up a little, and it hangs there)
        const g = clamp((k - 0.58) / 0.42, 0, 1), e = g * g * g, tip = io(clamp(g * 3, 0, 1));   // (then away, faster and faster)
        PAD.position.set(P0.x + e * 7 * H, P0.y - dip + lift1 + e * 10 * H, P0.z - e * 3 * H);
        PAD.rotation.set(0.1 * tip, y0 + k * 2 + io(clamp((k - 0.16) / 0.5, 0, 1)) * 3 + e * 4, -0.26 * tip);
        padGlow.color.setHex(0x19c4ee).multiplyScalar(1.1 + 0.4 * io(clamp((k - 0.4) / 0.3, 0, 1)));
        if (padBeam) padBeam.visible = false;
      }).then(() => { PAD.visible = false; }); }
    { const l0 = crew.map((q) => q.lift), p0 = crew.map((q) => q.pos.clone()), m0 = lift, mp0 = pos.clone();
      const spot = (i) => new THREE.Vector3(LINEX[i], 0, LINEZ);
      wordView();
      await tween(0.8, (k) => { const e = io(k); crew.forEach((q, i) => { q.pos.lerpVectors(p0[i], spot(i), e); q.lift = l0[i] * (1 - e) + Math.sin(k * Math.PI) * 0.25 * H; q.wantYaw = lerp(q.yaw, 0.35, e); }); pos.lerpVectors(mp0, spot(3), e); lift = wantLift = m0 * (1 - e) + Math.sin(k * Math.PI) * 0.25 * H; wantYaw = 0.35;
      });
    }
    crew.forEach((q) => { q.lift = 0; }); lift = wantLift = 0;
    // each then keeps on being who she was on her name, until it is her turn to walk in (Divya, 11 Dec: not all the same
    // dance): the one in the cap, who jumped down onto the C, keeps hopping; the one in headphones, who sat in the U
    // swinging her legs, dances to her music; the skater skates little rounds on the spot; and she, with the balloon,
    // who said hello from the l, waves to us
    const party = new Set([...crew, "me"]);
    { const SKATE = { c: new THREE.Vector3(LINEX[2], 0, LINEZ), r: 0.07 * S, th: -Math.PI / 2 };   // (12 Dec, last: she skates on the spot, in the line with the others)
      const plays = { dash: ["hop", "excited", "hop", "idea"], bop: ["dance"], me: ["hello", "love", "giggle", "love"] }, every = { dash: 1.3, bop: 2.4, me: 2.0 };
      const next = { dash: 0, bop: 0.3, me: 0.6 }, n = { dash: 0, bop: 0, me: 0 };
      bop.m.showFace("joy", 3);
      let last = performance.now();
      const run = (t) => {
        if (!party.size) return;
        requestAnimationFrame(run);
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        for (const id of ["dash", "bop", "me"]) {
          const q = id === "me" ? "me" : crew.find((x) => x.C.id === id); if (!party.has(q)) continue;
          if ((next[id] -= dt) > 0) continue;
          next[id] = every[id]; const mv = plays[id][n[id]++ % plays[id].length];
          if (q === "me") { c.play(mv); wantYaw = 0.35; } else { q.m.play(mv); q.wantYaw = 0.35; }
        }
        if (party.has(zip)) {
          SKATE.th += dt * 1.7; const x = SKATE.c.x + SKATE.r * Math.cos(SKATE.th), z = SKATE.c.z + SKATE.r * Math.sin(SKATE.th);
          zip.pos.set(x, 0, z); zip.wantYaw = Math.atan2(-Math.sin(SKATE.th), Math.cos(SKATE.th));
          const B = zip.m.bones, st = Math.sin(t / 1000 * 2.4);
          nudge(B.foot_L, "x", st * 0.26); nudge(B.foot_R, "x", -st * 0.26); nudge(B.arm_L, "x", -st * 0.22); nudge(B.arm_R, "x", st * 0.22);
        }
      };
      zip.m.play("idle"); zip.m.showFace("giggle", 2);
      requestAnimationFrame(run); }
    { await tween(1.6, (k) => { const e = io(k); LET.forEach((L, i) => lieAt(L, i, e)); });
      if (sound) sound.note(392, 0.6); }
    await wait(0.6);

    // 4. (Divya, 11 Dec, fourth take) one at a time, and the camera goes with each: the one who sat in the U, to the
    // study, first; then the skater, to her wardrobe; then the one in the cap, to the gym; last Curl herself, to the
    // kitchen, oven gloves on, and to its window. The front door opens as each comes up the path, before she gets to it
    // (she waits on the step if it is not yet open), and shuts behind her; it never opens for anyone just passing it.
    // Every way she takes is checked against the outline of every thing in the house, wider than she is: she never
    // walks through a wall, a door, a sofa or anybody.
    const NODES = {
      OUT: [2.1, 2.5], STEPN: [2.1, 1.4], D1: [2.1, 0.8], D2: [2.1, 0.2], D3: [2.1, -0.45],
      LC1: [2.15, -2.0], LC2: [2.15, -4.3], LVB: [0.0, -4.3], LV: [-0.1, -3.6], SB: [-0.13, -2.6], SB2: [-0.1, -3.2], LV2: [-0.6, -4.6], HW2: [-2.6, -5.5], HC: [0, -6.0],
      HW: [-5.0, -5.9], S1: [-5.8, -5.2], S2: [-5.8, -4.3], S3: [-5.8, -3.3], DESK: [-5.85, -2.6],
      B1: [-4.0, -6.0], B2: [-4.4, -7.0], B3: [-4.4, -7.8], BED,
      DR1: [1.0, -6.0], DR2: [-0.6, -6.2], DR3: [-1.0, -7.0], DRESS, WARD: [-0.8, -10.75], RAIL: [-0.45, -9.3], RUG: [-1.0, -9.3],
      HM: [2.6, -6.0], HE: [4.4, -6.0], G1: [5.75, -6.3], G2: [5.75, -7.0], TS: [5.3, -7.55], GE: [6.35, -7.5], GYMB: [6.4, -8.6], GYMC: [6.45, -9.35], GYMD: [6.55, -10.95], DB: [5.45, -11.0],   // (DB: at the dumbbell rack, Divya 12 Dec)
        // (DB: where the camera sees her whole, Divya 12 Dec)
      KG: [3.05, -0.58], KA: [3.7, -0.55], K0: [4.3, -1.3], KM: [5.8, -1.6], COOK: [6.3, -2.75], K2: [5.95, -4.1], K1: [5.6, -5.0], WIN: [5.0, -1.25], STOOL: [5.0, -0.55],
      // (12 Dec, last: "she passes through the chair and the treadmill": she gets onto her chair from its side, not over its
      // back, and onto the treadmill from its open end of the belt, clear of its handrails; every way checked as wide as she is)
      DESKS: [-6.6, -3.42], TSW: [4.55, -7.55],
    };
    const EDGES = ("OUT-STEPN STEPN-D1 D1-D2 D2-D3 D3-LC1 LC1-LC2 LC2-LVB LVB-LV LV-SB LV-SB2 SB2-SB S3-DESKS TS-TSW LVB-LV2 LV2-HW2 LVB-HC HW2-HC HW2-HW HW-S1 S1-S2 S2-S3 S3-DESK " +
      "HW2-B1 HW-B2 B1-B2 B2-B3 B3-BED HC-DR1 DR1-DR2 HC-DR2 DR2-DR3 DR3-DRESS DRESS-WARD DRESS-RUG RUG-RAIL RUG-WARD LC2-HM HM-HC HM-HE HE-G1 G1-G2 G2-TS TS-GE GE-GYMB GYMB-GYMC GYMC-GYMD GYMD-DB " +
      "HE-K1 K1-K2 K2-COOK COOK-KM KM-WIN KM-K0 K0-KA KA-KG KG-D3").split(" ").map((e) => e.split("-"));
    window.__nodes = { NODES, EDGES };
    const near = (p) => Object.keys(NODES).reduce((best, k) => { const d = Math.hypot(NODES[k][0] - p.x / S, NODES[k][1] - p.z / S); return d < best[1] ? [k, d] : best; }, [null, 1e9])[0];
    function route(fromKey, toKey) {
      const dist = { [fromKey]: 0 }, prev = {}, todo = new Set(Object.keys(NODES));
      while (todo.size) {
        let u = null; for (const k of todo) if (dist[k] !== undefined && (u === null || dist[k] < dist[u])) u = k;
        if (u === null || u === toKey) break;
        todo.delete(u);
        for (const [a, b] of EDGES) { const v = a === u ? b : b === u ? a : null; if (!v || !todo.has(v)) continue; const d = dist[u] + Math.hypot(NODES[u][0] - NODES[v][0], NODES[u][1] - NODES[v][1]); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; } }
      }
      const out = []; for (let k = toKey; k; k = prev[k]) out.unshift(NODES[k]); return out;
    }
    const me = me0;
    others = () => [me, ...crew.filter((q) => q.g.visible)];
    // the door: is she on the step, going in, while it is not yet open? (or just inside, going out) Then she waits.
    const atDoor = (q, p, d) => q.doorway && opened < 0.95 && Math.abs(p.x / S - 2.1) < 0.9 && ((d.z < 0 && p.z / S > 0.45 && p.z / S < 1.9) || (d.z > 0 && p.z / S < -1.15 && p.z / S > -1.9));   // (it opens inwards: she waits on the step until it is right back)
    async function crewWalk(q, pts, run = 1, gaitClip = "walk") {          // (by the clock, so a slow frame or a scroll never makes her jump; on skates she glides)
      q.mv = true; q.m.play(gaitClip);
      let gait = 1, held = 0;
      for (const p of pts) {
        const to = M(p[0], p[1]);
        while (q.pos.distanceTo(to) > 0.01 * H) {
          const d = to.clone().sub(q.pos), bk = blocked(q, q.pos, d), passing = (q.passT || 0) > 0;
          const stop = atDoor(q, q.pos, d) || (!passing && ((bk === 2 && held < 5) || (bk === 1 && held < 3)));   // (never held for good:
          if (!passing && ((bk === 2 && held >= 5) || (bk === 1 && held >= 3))) q.passT = 2.5;   //  waited long enough, on, round her)
          if (passing) q.passT -= VDT;
          held = stop ? held + VDT : 0;
          gait += ((stop ? 0 : 1) - gait) * (1 - Math.exp(-VDT * 9));       // someone just ahead, or the door: she slows to a stop, and on again
          q.m.mixer.timeScale = run * Math.max(0.2, gait);
          q.wantYaw = Math.atan2(d.x, d.z);
          const len = d.length(); q.pos.addScaledVector(d.normalize(), Math.min(len, 1.15 * S * run * gait * VDT)); q.lift = 0; keepApart(q, q.pos); keepOut(q.pos, 0);
          await new Promise(requestAnimationFrame);
        }
      }
      q.m.mixer.timeScale = 1; q.m.play("idle");
    }
    doorGate = (p, d) => atDoor(me, p, d);                                  // (the same for Curl herself, in walkTo)
    const walkOf = async (q, pts, run = 1, gaitClip) => { busyClips.delete(q); if (busyArms.get(q) === "stir") busyArms.delete(q); if (q.me) { speedK = run; await walkTo(...pts); speedK = 1; } else await crewWalk(q, pts, run, gaitClip); };
    const hopOf = async (q, to, up, secs = 0.8) => {
      busyClips.delete(q);
      if (q.me) { c.play("jump"); await slide(to, up, secs); return; }
      const a = q.pos.clone(), l0 = q.lift, b = M(...to); q.m.play("jump");
      await tween(secs, (k) => { const e = io(k); q.pos.lerpVectors(a, b, e); q.lift = lerp(l0, up * S, e) + Math.sin(k * Math.PI) * 0.25 * H; });
    };
    const toEach = (toKey) => {                                            // how far every point is from where she is going
      const dist = { [toKey]: 0 }, todo = new Set(Object.keys(NODES));
      while (todo.size) { let u = null; for (const k of todo) if (dist[k] !== undefined && (u === null || dist[k] < dist[u])) u = k; if (u === null) break; todo.delete(u);
        for (const [a, b] of EDGES) { const v = a === u ? b : b === u ? a : null; if (!v || !todo.has(v)) continue; const d = dist[u] + Math.hypot(NODES[u][0] - NODES[v][0], NODES[u][1] - NODES[v][1]); if (dist[v] === undefined || d < dist[v]) dist[v] = d; } }
      return dist;
    };
    const smooth = (pts, from) => {                                        // each corner rounded off a little (never more than 0.3 m)
      const all = [[from.x / S, from.z / S], ...pts], out = [];
      for (let i = 1; i < all.length; i++) {
        const a = all[i - 1], b = all[i], c2 = all[i + 1];
        if (!c2) { out.push(b); break; }
        const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c2[0] - b[0], c2[1] - b[1]), r = Math.min(0.3, l1 * 0.35, l2 * 0.35);
        if (l1 < 1e-4 || l2 < 1e-4) { out.push(b); continue; }
        const p = [b[0] - ((b[0] - a[0]) / l1) * r, b[1] - ((b[1] - a[1]) / l1) * r], n = [b[0] + ((c2[0] - b[0]) / l2) * r, b[1] + ((c2[1] - b[1]) / l2) * r];
        for (let k = 0; k <= 4; k++) { const t = k / 4, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * n[0], u * u * p[1] + 2 * u * t * b[1] + t * t * n[1]]); }
      }
      return out;
    };
    const go = (q, node, run = 1, gaitClip) => {
      const dist = toEach(node), px = q.pos.x / S, pz = q.pos.z / S;
      let start = near(q.pos), best = 1e9;
      for (const k of Object.keys(NODES)) { const d0 = Math.hypot(NODES[k][0] - px, NODES[k][1] - pz); if (d0 < 1.6 && dist[k] !== undefined && d0 + dist[k] < best && clearWay(px, pz, NODES[k][0], NODES[k][1])) { best = d0 + dist[k]; start = k; } }   // (12 Dec, last: never one on the other side of a wall)
      return walkOf(q, smooth(route(start, node), where(q)), run, gaitClip);
    };
    const face = (q, a) => { if (q.me) wantYaw = a; else q.wantYaw = a; };
    const clip = (q, n) => (q.me ? c.play(n) : q.m.play(n));
    const where = (q) => (q.me ? pos : q.pos);
    // what each does while she is at it, frame by frame (writing, dumbbells, stirring): set by her activity, run in introTick
    const busyArms = new Map();
    // while at a thing, a few moves in turn, so nobody just stands (Divya, 11 Dec); cleared when she moves on, and when
    // the camera leaves her (one at a time)
    const busyClips = new Map();
    const keepBusy = (q, list, every = 2.6) => busyClips.set(q, { list, every, t: every, n: 0 });
    const bells = (() => { const g = []; for (let k = 0; k < 2; k++) { const d = new THREE.Group(); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * H, 0.012 * H, 0.22 * H, 8), new THREE.MeshStandardMaterial({ color: 0x8a8f99, metalness: 0.6, roughness: 0.3 })); bar.rotation.z = E; d.add(bar); for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * H, 0.05 * H, 0.05 * H, 14), new THREE.MeshStandardMaterial({ color: 0x1c1f25, roughness: 0.6 })); w.rotation.z = E; w.position.x = sx * 0.1 * H; d.add(w); } d.visible = false; scene.add(d); g.push(d); } return g; })();
    // her oven gloves (Divya, 11 Dec: "let the kitchen Curl have some gloves in her hands"): a quilted red mitt on each
    // hand, thumb out, with a cream cuff, put on as she gets to the stove
    // (Divya, 12 Dec: "she must wear the gloves properly in her hands".) Each mitt is made a part of her hand itself: it hangs
    // on the bone of her arm, at its end, so it goes wherever her hand goes, exactly, whatever she does
    const ARM = c.info.bones.arm_L || 0.07;
    const mitts = (() => {
      const red = new THREE.MeshStandardMaterial({ color: 0xd9483b, roughness: 0.85 }), cream = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.9 }), out = [];
      for (let k = 0; k < 2; k++) {
        const g = new THREE.Group(), side = k ? -1 : 1;
        // (her arm is a quarter of her height; the mitten covers its outer three quarters, a little wider than the arm, so
        // the hand is inside it, with the cuff at the wrist)
        const R = 0.115 * H, LP = 0.07 * H, AT = 0.74 * ARM;
        const palm = new THREE.Mesh(new THREE.CapsuleGeometry(R, LP, 6, 16), red); palm.scale.set(1, 1, 0.82); palm.position.y = AT;
        const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.042 * H, 0.06 * H, 4, 10), red); thumb.position.set(side * 0.105 * H, AT - 0.02 * H, 0); thumb.rotation.z = -side * 0.6;
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.128 * H, 0.122 * H, 0.06 * H, 18), cream); cuff.scale.z = 0.84; cuff.position.y = AT - (LP / 2 + R * 0.55);
        for (const o of [palm, thumb, cuff]) o.castShadow = true;
        g.add(palm, thumb, cuff); g.visible = false; out.push(g);
      }
      return out;
    })();
    function wearMitts(q, on) {
      [q.m.bones.arm_L, q.m.bones.arm_R].forEach((bone, k) => {
        const g = mitts[k];
        if (!bone) return;
        if (!on) { g.visible = false; return; }
        bone.add(g); bone.updateMatrixWorld(true);
        const ws = bone.getWorldScale(new THREE.Vector3()).x || 1;
        g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true;   // (its pieces are placed along the arm from the shoulder)
        tween(0.3, (e) => g.scale.setScalar(Math.max(0.001, io(e)) / ws));
      });
    }
    introTick = (dt, t) => {
      const sec = t / 1000;
      for (const [q, b] of busyClips) { if ((b.t -= dt) <= 0) { b.t = b.every; clip(q, b.list[b.n++ % b.list.length]); } }
      for (const [q, kind] of busyArms) {
        const B = q.m.bones;
        if (kind === "stir") { nudge(B.arm_R, "x", -0.9 + Math.sin(sec * 5) * 0.18); nudge(B.arm_R, "z", Math.cos(sec * 5) * 0.18); }
        if (kind === "write") { nudge(B.arm_R, "x", -0.5 + Math.sin(sec * 9) * 0.12); nudge(B.arm_R, "z", Math.sin(sec * 4.5) * 0.08); }
        if (kind === "ponder") { nudge(B.arm_R, "x", -1.15 + Math.sin(sec * 1.6) * 0.05); nudge(B.arm_R, "z", 0.35); }   // (a hand up to her face: thinking)
        if (kind === "pick") { nudge(B.arm_L, "x", -1.4); nudge(B.arm_R, "x", -1.4); nudge(B.arm_L, "z", -0.55); nudge(B.arm_R, "z", 0.55); }   // (both hands out to the table)
        if (kind === "hold" || kind === "game") { const tap = kind === "game" ? Math.sin(sec * 15) * 0.06 : 0; nudge(B.arm_L, "x", -1.0 + tap); nudge(B.arm_R, "x", -1.0 - tap); nudge(B.arm_L, "z", -0.85); nudge(B.arm_R, "z", 0.85); }   // (a hand at each side of her tablet; playing, her hands tapping)
        if (kind === "doze") { nudge(B.arm_L, "x", -1.25); nudge(B.arm_R, "x", -1.25); nudge(B.arm_L, "z", -0.25); nudge(B.arm_R, "z", 0.25); }   // (arms folded forward on her desk, her head down on them)
        if (kind === "skate") { const st = Math.sin(sec * 2.6); nudge(B.foot_L, "x", st * 0.28); nudge(B.foot_R, "x", -st * 0.28); nudge(B.arm_L, "x", -st * 0.24); nudge(B.arm_R, "x", st * 0.24); }
        if (kind === "curls") {
          const a = (Math.sin(sec * 3) * 0.5 + 0.5) * 1.3;
          nudge(B.arm_L, "x", -a); nudge(B.arm_R, "x", -(1.3 - a));
          q.g.updateMatrixWorld(true);
          [B.arm_L, B.arm_R].forEach((bone, k) => { if (bone) { bells[k].visible = true; bone.localToWorld(bells[k].position.set(0, (c.info.bones.arm_L || 0.07) * 1.0, 0)); bells[k].rotation.y = q.yaw; } });
        }
      }
      if (![...busyArms.values()].includes("curls")) bells.forEach((b) => (b.visible = false));
      gameStep(dt, sec);
    };

    // (Divya, 12 Dec: "don't drop the walls for our view".) Every place where one of them is shown close up was tested with
    // rays from 14 points of her against everything in the house: from 30 degrees round and 50 up, nothing is in the way of
    // any of them (from the house's own view, 39 round and 42 up, the wardrobe, the rug, the stove, the stool and the old
    // dumbbell place were hidden). So the camera comes round to there for the close-ups, and every wall stays up.
    // (Divya, 12 Dec, last: "not the study Curl looking to the left to think: a cloud of thinking, while she sits in her
    // chair"; latest: "like this cloud", her app's own.) Sitting at her desk, a hand up to her face, she thinks: her app's
    // own two little bubbles and cloud rise over her (think_sit, above), with her "hmm"; then back to her writing. (A
    // move started as it is, without the stand-up her sitting would otherwise ask for first.)
    const moveNow = (q, name) => { const m = q.me ? c : q.m; if (m.actions[name]) m._start(name); };
    const think = async (q, dur = 2.6) => {
      const seated = q.atDesk; busyArms.set(q, "ponder");
      if (seated) moveNow(q, "think_sit"); else clip(q, "think");
      await wait(dur);
      if (seated) { moveNow(q, "sit"); busyArms.set(q, "write"); } else { busyArms.delete(q); clip(q, "idle"); }
    };
    // (latest: "after that she feels sleepy, lies on her bench, then in a second jumps off and goes to bed".) She yawns,
    // folds her arms on her desk and lays her head down on them, as on a school bench, eyes shut; with a start she is
    // awake again, and up
    const tiltOnly = (q, a1, secs) => { const a0 = q.me ? turn.rotation.x : q.tilt || 0; return tween(secs, (k) => { const a = lerp(a0, a1, io(k)); if (q.me) turn.rotation.x = a; else q.tilt = a; }); };
    const dozeAtDesk = async (q) => {
      const m = q.me ? c : q.m;
      m.showFace("sleepy", 2.2); if (m.sounds) m.sounds.play("yawn", 0.8);
      await wait(1.2);
      busyArms.set(q, "doze"); await tiltOnly(q, 0.62, 0.9);
      m.showFace("asleep", 1.6); await wait(1.4);
      m.showFace("surprised", 0.9); if (m.sounds) m.sounds.play("boing", 0.7);
      await tiltOnly(q, 0, 0.3); busyArms.delete(q); await wait(0.4);
    };
    // (latest: "the gaming one: design it [her photo of a tablet, a store of games on its screen] ... the tablet held by both
    // her hands; don't design it like a keyboard as you did earlier"; and "the way she takes it and sits overlaps the
    // table".) Of the ways to give her a game (a phone held sideways, a handheld with grips, a kids' tablet in a chunky case,
    // a plain tablet) the plain tablet, as in her photo: a slim graphite slab with rounded corners, a black glass front with
    // an even thin bezel and a tiny camera, and a bright screen. On it first her games, as in a store (a big banner, a tall
    // card, a row of bright icons), and then her game, a board of bright gems that pop as she taps: nothing on it with a
    // top or a bottom, so that it reads the same from her side and from ours. It lies on the coffee table. She comes to the
    // table's open side, a step clear of it, facing us, bends over and lifts it in both hands, goes round the table's end
    // to the sofa, hops up and plays, the tablet resting against her tummy, a hand at each side of it, her face lighting up,
    // now and then a "wee!" or a "yay!". When she goes, she takes it back to where it was.
    const slab = (w, h, d, r) => {                                         // (a rounded flat piece, its middle at its centre)
      const sh = new THREE.Shape(), x0 = -w / 2, y0 = -h / 2;
      sh.moveTo(x0 + r, y0); sh.lineTo(x0 + w - r, y0); sh.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); sh.lineTo(x0 + w, y0 + h - r); sh.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
      sh.lineTo(x0 + r, y0 + h); sh.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
      const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: d * 0.22, bevelThickness: d * 0.22, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g;
    };
    const TW = 0.44 * H, TD = 0.28 * H, TT = 0.012 * H, TB = 0.022 * H;   // (its width, depth and thickness, and the black round its screen: a little under half as wide as she is tall)
    const tablet = (() => {
      const g = new THREE.Group(), front = 0.72 * TT;                      // (the slab's face: see slab)
      const shell = new THREE.Mesh(slab(TW - 0.44 * TT, TD - 0.44 * TT, TT, 0.07 * TD), new THREE.MeshStandardMaterial({ color: 0x30343c, roughness: 0.35, metalness: 0.6 }));
      shell.castShadow = true;
      const round = (w, h, r) => { const s = new THREE.Shape(), x0 = -w / 2, y0 = -h / 2; s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r); s.lineTo(x0 + w, y0 + h - r); s.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h); s.lineTo(x0 + r, y0 + h); s.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0); return new THREE.ShapeGeometry(s, 6); };
      const glass = new THREE.Mesh(round(TW - 0.006 * H, TD - 0.006 * H, 0.06 * TD), new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.12, metalness: 0.3 }));
      glass.position.z = front + 0.0004 * H;
      const cw = 512, ch = Math.round((cw * (TD - 2 * TB)) / (TW - 2 * TB));
      const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const x = cv.getContext("2d");
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(TW - 2 * TB, TD - 2 * TB), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
      screen.position.z = front + 0.0008 * H;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.0045 * H, 12), new THREE.MeshBasicMaterial({ color: 0x262a31 }));
      lens.position.set(0, TD / 2 - TB / 2, front + 0.0008 * H);          // (its camera, in the bezel along its top)
      g.add(shell, glass, screen, lens);
      const COL = [["#ff6b8a", "#ff2d55"], ["#ffd25e", "#ff9f1c"], ["#5ee89a", "#16a34a"], ["#5cc8ff", "#0284c7"], ["#b69cff", "#7c3aed"], ["#ffa15c", "#ea580c"]];
      const box = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
      const grad = (X0, Y0, X1, Y1, a, b) => { const k = x.createLinearGradient(X0, Y0, X1, Y1); k.addColorStop(0, a); k.addColorStop(1, b); return k; };
      const star = (X, Y, R, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r : R; x.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } x.closePath(); x.fill(); };
      const glyph = (i, X, Y) => {
        x.beginPath(); const k = i % 5;
        if (k === 0) x.arc(X, Y, 11, 0, Math.PI * 2);
        else if (k === 1) { x.moveTo(X - 9, Y - 12); x.lineTo(X + 13, Y); x.lineTo(X - 9, Y + 12); x.closePath(); }
        else if (k === 2) x.roundRect(X - 11, Y - 11, 22, 22, 5);
        else if (k === 3) { x.moveTo(X, Y - 13); x.lineTo(X + 13, Y); x.lineTo(X, Y + 13); x.lineTo(X - 13, Y); x.closePath(); }
        else { x.arc(X, Y, 12, 0, Math.PI * 2); x.arc(X, Y, 6, 0, Math.PI * 2, true); }
        x.fill("evenodd");
      };
      // (the screen's own corners rounded, as a tablet's are)
      const frame = (fn) => { x.save(); x.fillStyle = "#07080b"; x.fillRect(0, 0, cw, ch); box(0, 0, cw, ch, 18); x.clip(); fn(); x.restore(); tex.needsUpdate = true; };
      const off = () => { x.fillStyle = grad(0, 0, cw, ch, "#0c0e13", "#1b1f27"); x.fillRect(0, 0, cw, ch); x.fillStyle = "rgba(255,255,255,0.05)"; x.beginPath(); x.moveTo(cw * 0.55, 0); x.lineTo(cw * 0.75, 0); x.lineTo(cw * 0.45, ch); x.lineTo(cw * 0.25, ch); x.closePath(); x.fill(); };
      // her games, as in a store (her photo): a row of tabs, a big banner with hills and a sun, a tall bright card with a
      // star, and a row of bright icons
      const store = () => {
        x.fillStyle = "#0d1220"; x.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 5; i++) { x.fillStyle = i === 1 ? "#19c4ee" : "#3a4257"; box(150 + i * 46, 11, 34, 6, 3); x.fill(); }
        x.fillStyle = "#3a4257"; x.beginPath(); x.arc(24, 14, 6, 0, Math.PI * 2); x.fill(); x.beginPath(); x.arc(cw - 24, 14, 6, 0, Math.PI * 2); x.fill();
        x.fillStyle = grad(16, 32, 332, 196, "#2449ff", "#8b2cf5"); box(16, 32, 316, 164, 14); x.fill();
        x.save(); box(16, 32, 316, 164, 14); x.clip();
        x.fillStyle = "#ffd166"; x.beginPath(); x.arc(268, 80, 30, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#33d17a"; x.beginPath(); x.ellipse(110, 216, 170, 58, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#22b864"; x.beginPath(); x.ellipse(300, 226, 150, 52, 0, 0, Math.PI * 2); x.fill();
        x.restore();
        x.fillStyle = "#ffffff"; box(34, 58, 128, 20, 6); x.fill(); x.fillStyle = "rgba(255,255,255,0.7)"; box(34, 86, 86, 9, 4); x.fill();
        x.fillStyle = "#19c4ee"; box(34, 106, 62, 20, 10); x.fill();
        x.fillStyle = grad(344, 32, 496, 196, "#ff8a4c", "#ff2d87"); box(344, 32, 152, 164, 14); x.fill();
        x.fillStyle = "#ffffff"; star(420, 108, 36, 16);
        for (let i = 0; i < 7; i++) { const X = 16 + i * 69, c = COL[i % 6]; x.fillStyle = grad(X, 210, X + 58, 268, c[0], c[1]); box(X, 210, 58, 58, 13); x.fill(); x.fillStyle = "rgba(255,255,255,0.92)"; glyph(i, X + 29, 239); x.fillStyle = "#3a4257"; box(X + 8, 276, 42, 6, 3); x.fill(); }
      };
      // her game: a board of bright gems, one popping every moment, a new one growing in its place
      const NC = 8, NR = 5, cell = 50, bx = (cw - NC * cell) / 2, by = (ch - NR * cell) / 2 + 8;
      const gems = Array.from({ length: NC * NR }, (_, i) => (i * 5 + Math.floor(i / NC) * 2) % 6), pops = new Map();
      let nextPop = 0;
      const gem = (c, X, Y, s) => {
        if (s <= 0.02) return;
        const R = 18 * s; x.fillStyle = grad(X, Y - R, X, Y + R, COL[c][0], COL[c][1]); x.beginPath();
        if (c === 0) x.arc(X, Y, R, 0, Math.PI * 2);
        else if (c === 1) { x.moveTo(X, Y - R); x.lineTo(X + R, Y); x.lineTo(X, Y + R); x.lineTo(X - R, Y); x.closePath(); }
        else if (c === 2) x.roundRect(X - R * 0.85, Y - R * 0.85, R * 1.7, R * 1.7, 6 * s);
        else if (c === 3) { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; x.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); } x.closePath(); }
        else if (c === 4) { for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, d = i % 2 ? R * 0.62 : R; x.lineTo(X + Math.cos(a) * d, Y + Math.sin(a) * d); } x.closePath(); }
        else x.ellipse(X, Y, R * 0.8, R, 0, 0, Math.PI * 2);
        x.fill(); x.fillStyle = "rgba(255,255,255,0.55)"; x.beginPath(); x.arc(X - R * 0.32, Y - R * 0.32, R * 0.22, 0, Math.PI * 2); x.fill();
      };
      const game = (t) => {
        x.fillStyle = grad(0, 0, cw, ch, "#3a1c71", "#d1467b"); x.fillRect(0, 0, cw, ch);
        x.fillStyle = "rgba(255,255,255,0.13)"; box(bx - 10, by - 10, NC * cell + 20, NR * cell + 20, 16); x.fill();
        x.fillStyle = "#ffd25e"; for (let i = 0; i < 3; i++) star(cw / 2 - 26 + i * 26, 17, 9, 4);
        if (t >= nextPop) { nextPop = t + 0.25 + Math.random() * 0.25; const k = (Math.random() * NC * NR) | 0; if (!pops.has(k)) pops.set(k, { t0: t, to: (gems[k] + 1 + ((Math.random() * 5) | 0)) % 6 }); }
        for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
          const k = r * NC + c, X = bx + c * cell + cell / 2, Y = by + r * cell + cell / 2, p = pops.get(k);
          if (!p) { gem(gems[k], X, Y, 1); continue; }
          const u = (t - p.t0) / 0.5;
          if (u >= 1) { pops.delete(k); gems[k] = p.to; gem(gems[k], X, Y, 1); continue; }
          if (u < 0.45) gem(gems[k], X, Y, 1 - u / 0.45); else gem(p.to, X, Y, (u - 0.45) / 0.55);
          x.strokeStyle = `rgba(255,255,255,${(1 - u) * 0.9})`; x.lineWidth = 4; x.beginPath(); x.arc(X, Y, 8 + u * 26, 0, Math.PI * 2); x.stroke();
        }
      };
      let mode = "off", drawn = "", last = -1;
      const draw = (t) => {
        if (mode === "game") { if (t - last < 1 / 15) return; last = t; frame(() => game(t)); return; }
        if (drawn !== mode) { drawn = mode; frame(mode === "store" ? store : off); }
      };
      frame(off); drawn = "off";
      return { g, draw, show: (m) => { mode = m; drawn = ""; if (m !== "game") draw(0); } };
    })();
    // where it lies: on the coffee table, flat, its screen up, along the table's open side (the hall's), a finger in from
    // its edge; where she stands to take it: there, a step clear of the table, facing us; and the way round the table's
    // end, from the sofa's side, clear of its corner
    const restQ = new THREE.Quaternion(), restP = new THREE.Vector3(); let tableAt = [-1.02, -3.73], tableEnd = [-0.3, -3.85];
    const layGame = () => {
      const t = blockers.find((b) => b.object && b.object.userData.model === "k_table_coffee") || { x0: -1.52, x1: -0.68, z0: -3.19, z1: -1.81, top: 0.48 };
      const x = (t.x0 + t.x1) / 2 + 0.08;
      restP.set(x * S, t.top * S + 0.72 * TT + 0.002 * H, (t.z0 + 0.02) * S + TD / 2);
      tableAt = [x, t.z0 - BODY - 0.12]; tableEnd = [t.x1 + 0.38, t.z0 - BODY - 0.24];
      restQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)));
      tablet.g.position.copy(restP); tablet.g.quaternion.copy(restQ); scene.add(tablet.g); prep(tablet.g); upload(tablet.g);
    };
    // in her hands: resting against her tummy, tipped up a little to her face, its near corners under her hands, which
    // are at its two sides (her arms are short: her hands reach no further forward than the front of her tummy). Put every
    // frame where her body is, so that it goes with her as she walks, hops and sits; held higher while she stands, clear
    // of the table's top.
    const LEAN = rad(16), tY = new THREE.Vector3(0, Math.sin(LEAN), Math.cos(LEAN));   // (tipped up to her face)
    const holdLocal = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1, 0, 0), tY, new THREE.Vector3(0, Math.cos(LEAN), -Math.sin(LEAN))));
    const holdP = new THREE.Vector3(), holdQ = new THREE.Quaternion(), bodyAt = new THREE.Vector3(), gQ = new THREE.Quaternion();
    const inHold = (q, dt) => {
      const want = q.onSofa ? 0.3 * H : 0.4 * H;
      q.holdY = q.holdY === undefined ? want : q.holdY + (want - q.holdY) * (1 - Math.exp(-dt * 5));
      q.g.updateMatrixWorld(true);
      holdP.set(0, q.holdY + (tY.y * TD) / 2, 0.2 * H + (tY.z * TD) / 2);
      if (q.m.bones.body) { q.m.bones.body.getWorldPosition(bodyAt); q.g.worldToLocal(bodyAt); holdP.x += bodyAt.x; holdP.y += bodyAt.y - 0.066 * H; holdP.z += bodyAt.z; }
      q.g.localToWorld(holdP);
      holdQ.copy(q.g.getWorldQuaternion(gQ)).multiply(holdLocal);
    };
    let gamer = null, gameT = 0, gameN = 0, carry = 1, carryTo = 1;          // (carry: 0 on the table, 1 in her hands)
    const gameStep = (dt, sec) => {
      if (!gamer) return;
      carry += Math.sign(carryTo - carry) * Math.min(Math.abs(carryTo - carry), dt / 0.6);
      inHold(gamer, dt); const e = io(carry);
      tablet.g.position.lerpVectors(restP, holdP, e); tablet.g.position.y += Math.sin(e * Math.PI) * 0.06 * H;   // (lifted off the table, never slid through its edge)
      tablet.g.quaternion.slerpQuaternions(restQ, holdQ, e);
      tablet.draw(sec);
      if (gamer.playing && (gameT -= dt) <= 0) { gameT = 1.6 + Math.random() * 1.4; const m = gamer.m, n = gameN++; m.showFace(["excited", "joy", "wow", "giggle"][n % 4], 1.1); if (m.sounds && n % 2 === 0) m.sounds.play(["wee", "yay", "giggle"][(n / 2) % 3], 0.7); }
    };
    // to the table's open side (round its end, if she comes from the sofa's side), where she faces us
    const toTable = async (q) => {
      const p = where(q);
      if (Math.hypot(p.x / S - tableAt[0], p.z / S - tableAt[1]) > 0.12) await crewWalk(q, smooth(p.x / S > tableAt[0] + 0.5 ? [tableEnd, tableAt] : [tableAt], p));
      face(q, 0); clip(q, "idle");
    };
    // there (and she waits, if she is to be seen taking it) she bends over the table, both hands out, and comes up with it;
    // round the table's end to the sofa, a hop up onto it, and she plays
    const playGame = async (q, when = () => true) => {
      await toTable(q);
      while (!when()) await wait(0.1);
      await wait(0.3);
      busyArms.set(q, "pick"); await tiltOnly(q, 0.3, 0.4);
      gamer = q; q.holdY = undefined; carry = 0; carryTo = 1; tablet.show("store");
      await tiltOnly(q, 0, 0.6);
      busyArms.set(q, "hold"); q.m.showFace("excited", 1.0); await wait(0.35);
      await crewWalk(q, smooth([tableEnd, NODES.SB2], where(q)));
      await sitSofa(q, SEAT_B, false);
      busyArms.set(q, "game"); q.tilt = 0.08; q.playing = true; tablet.show("game"); q.m.showFace("joy", 1.2);
    };
    // and when she goes: down off the sofa with it (in leaveAll), round to the table, and she lays it down where it was
    const putGame = async (q) => {
      q.playing = false; q.tilt = 0; busyArms.set(q, "hold"); tablet.show("store");
      await toTable(q); await wait(0.2);
      busyArms.set(q, "pick"); await tiltOnly(q, 0.3, 0.4);
      carryTo = 0; await wait(0.6); tablet.show("off");
      gamer = null; tablet.g.position.copy(restP); tablet.g.quaternion.copy(restQ);
      busyArms.delete(q); await tiltOnly(q, 0, 0.4);
    };
    const SKATER = ["headband_curl", "top_varsity", "shoes_skates"];     // (Divya, 12 Dec: "the wardrobe Curl in a skating costume")
    // the sofa has room for two (12 Dec): the one who watches TV nearer its front end, the skater nearer the hall. She
    // stands clear of it, at its side (SB for the first seat, SB2 for the second), faces it, and hops up and across
    // onto its seat, never into it
    const SEAT_A = [0.64, -2.0], SEAT_B = [0.64, -3.0];
    const sitSofa = async (q, seat, walk) => {
      const stand = seat === SEAT_A ? "SB" : "SB2";
      if (walk) await go(q, stand);
      face(q, E); await wait(0.35);
      clip(q, "jump"); busyClips.delete(q);
      const from = q.me ? pos.clone() : q.pos.clone(), dest = M(seat[0], seat[1]), up = 0.42 * S;
      await tween(0.9, (k) => { const h = io(clamp((k - 0.2) / 0.8, 0, 1)), l = up * io(Math.min(1, k / 0.6)) + Math.sin(k * Math.PI) * 0.22 * S;
        if (q.me) { pos.lerpVectors(from, dest, h); lift = wantLift = l; } else { q.pos.lerpVectors(from, dest, h); q.lift = l; } });
      if (q.me) lift = wantLift = up; else q.lift = up;
      face(q, -E + 0.95); clip(q, "sit"); tvOn = 1; q.onSofa = true; q.seat = seat;
    };
    const SIT_AT = [-6.85, -2.5], RUN_AT = [TREAD[0] - 0.35, TREAD[1]];     // (on her chair; on the treadmill's belt, behind its handrails)
    // whatever she is on or at, she gets off it first (a sofa, a stool, the treadmill, her desk, her bed; the oven gloves off)
    const leaveDesk = async (q) => { if (!q.atDesk) return; busyArms.delete(q); deskOn = 0; q.atDesk = false; await hopOf(q, NODES.DESKS, 0, 0.7); };
    const leaveAll = async (q) => {
      busyClips.delete(q);
      if (busyArms.get(q) === "stir") wearMitts(q, false);
      if (busyArms.get(q) !== "write") busyArms.delete(q);
      const hadGame = gamer === q;
      if (hadGame) { q.playing = false; q.tilt = 0; busyArms.set(q, "hold"); tablet.show("store"); }   // (her tablet in her hands as she gets down)
      if (q.onSofa) { q.onSofa = false; clip(q, "idle"); await wait(0.3); await hopOf(q, q.seat === SEAT_A ? NODES.SB : NODES.SB2, 0, 0.8); }
      if (hadGame) await putGame(q);
      if (q.onTread) { if (q.m) q.m.mixer.timeScale = 1; q.onTread = false; await hopOf(q, NODES.TSW, 0, 0.6); }
      if (q.onStool) { q.onStool = false; await hopOf(q, NODES.WIN, 0, 0.8); }
      await leaveDesk(q);
      if (q.inBed) { q.inBed = false; await sitUp(q); await hopOf(q, NODES.BED, 0, 0.8); clip(q, "idle"); }
    };
    // (12 Dec, very last: "can it lie flat, facing upward and straight".) On her bed she yawns, turns to lie along it and
    // lies back, flat on her back, her head on her pillows and her face up to us (sleep_flat, above); and before she
    // gets up she sits up again, sleepy. (Laid down from her feet: her back comes to rest a third of her height up, her
    // feet half her height towards the bed's foot, so that she lies over the middle of it.)
    const tiltTo = async (q, down, secs) => {
      const p = where(q), z0 = p.z, l0 = q.me ? wantLift : q.lift, a0 = q.me ? turn.rotation.x : q.tilt || 0, a1 = down ? -E : 0, s = down ? 1 : -1;
      await tween(secs, (k) => {
        const e = io(k), l = l0 + s * 0.33 * H * e;
        if (q.me) { turn.rotation.x = lerp(a0, a1, e); lift = wantLift = l; } else { q.tilt = lerp(a0, a1, e); q.lift = l; }
        p.z = z0 + s * 0.5 * H * e;
      });
    };
    const lieDown = async (q) => {
      const m = q.me ? c : q.m;
      face(q, 0); clip(q, "idle"); m.showFace("yawn", 1.2); if (m.sounds) m.sounds.play("yawn", 0.8);
      await wait(1.0); await tiltTo(q, true, 1.0); clip(q, "sleep_flat");
    };
    const sitUp = async (q) => {
      const m = q.me ? c : q.m;
      clip(q, "idle"); m.showFace("sleepy", 2.0); if (m.sounds) m.sounds.play("yawn", 0.7);
      await tiltTo(q, false, 0.8); await wait(0.3);
    };
    const VIEW_IN = new THREE.Vector3(Math.sin(rad(15)) * Math.cos(rad(55)), Math.sin(rad(55)), Math.cos(rad(15)) * Math.cos(rad(55))), YAW_IN = rad(15);   // (12 Dec: 15 round and 55 up, clear also at the hanger and the round mat)
    // her places, and what she does at each
    const ACTS = {
      write: async (q) => { { const p = where(q); if (Math.hypot(p.x / S - NODES.DESKS[0], p.z / S - NODES.DESKS[1]) > 0.3) await go(q, "DESKS"); } face(q, 0); await wait(0.2); await hopOf(q, SIT_AT, 0.5, 0.7); face(q, -E); clip(q, "sit"); busyArms.set(q, "write"); deskOn = 1; q.atDesk = true; },
      // (12 Dec, last: "the sleeping one wakes, and studies again": out of bed, a yawn, and to her desk)
      study: async (q) => { if (q.inBed) { q.inBed = false; await sitUp(q); await wait(0.5); await hopOf(q, NODES.BED, 0, 0.8); clip(q, "idle"); await wait(0.3); } await ACTS.write(q); },
      pace: async (q) => { busyArms.delete(q); deskOn = 0; await hopOf(q, NODES.DESK, 0, 0.7); await walkOf(q, smooth([[-5.4, -1.9], [-5.4, -4.0], [-5.8, -3.3], NODES.DESK], where(q))); },
      // (the bedroom one: skates off for bed)
      sleep: async (q) => { busyClips.delete(q); await leaveAll(q); await go(q, "BED"); if (q.C && q.C.wear.includes("shoes_skates")) { await q.w.show(q.C.wear.filter((id) => id !== "shoes_skates").map((id) => ({ id }))); await wait(0.3); } await hopOf(q, [-5.25, -10.3], 0.62, 0.9); await lieDown(q); q.inBed = true; },
      // (Divya, 12 Dec: "the wardrobe Curl just stands in the middle, within the circle, and changes, turning round herself".)
      // In the middle of the round mat, a turn on the spot for each look, the new one on half-way round, a smile to us;
      // last of all her skating things (her headband, her varsity jacket, her skates), to go and show the living room
      dress: async (q) => {
        q.C.wear = SKATER;
        if (q.inBed) { q.inBed = false; await sitUp(q); await hopOf(q, NODES.BED, 0, 0.8); }
        { const p = where(q); if (Math.hypot(p.x / S - NODES.RUG[0], p.z / S - NODES.RUG[1]) > 0.2) await go(q, "RUG"); }
        for (const look of [["hat_bucket", "top_tee"], ["hoodie_down"], SKATER]) {
          const y0 = q.yaw; let on = false;
          clip(q, "dance");
          await tween(1.3, (k) => { q.yaw = q.wantYaw = y0 + io(k) * Math.PI * 2; if (!on && k > 0.5) { on = true; q.w.show(look.map((id) => ({ id }))); } });
          face(q, YAW_IN); clip(q, "idle"); q.m.showFace("joy", 1.2); await wait(1.2);
        }
      },
      // (Divya, 12 Dec: the skater "comes to the living room to show us"): on her skates out of the dressing room, across the
      // hall, once round the coffee table in the living room (by the sofa, by the armchair, by the TV, by the hall). The
      // lanes keep 0.4 m from everything, wider than she is. (12 Dec, later: "the skater skates, or sits with the other
      // Curl": never just standing.) Then off to the sofa, to sit by the one who watches TV; from there, now and then, up
      // for another lap. It hands back as she passes behind the table on the hall side; the way back to the sofa goes on
      // by itself.
      skate: async (q) => {
        if (q.onSofa) { q.onSofa = false; clip(q, "idle"); await wait(0.3); await hopOf(q, NODES.SB2, 0, 0.8); }
        busyArms.set(q, "skate");
        const SOFA_S = [-0.08, -4.15], CHAIR = [-0.08, -1.4], TVS = [-2.3, -1.4], HALL = [-2.3, -4.15], POSE = [-1.15, -4.15];
        if (where(q).z / S < -5.2) await go(q, "LVB", 1.8, "idle");
        { const p = where(q), bySofa = p.x / S > -0.6 && p.z / S > -3.7;  // (from the sofa: straight on down its side)
          await crewWalk(q, smooth(bySofa ? [CHAIR, TVS] : [SOFA_S, CHAIR, TVS], where(q)), 1.8, "idle"); }
        // (latest: "when skating in the living room, she looks towards the TV and laughs")
        busyArms.delete(q); { const p = where(q); face(q, Math.atan2(-3.1 - p.x / S, -2.5 - p.z / S)); } clip(q, "giggle"); await wait(1.9);
        busyArms.set(q, "skate");
        // (latest, of her twirl and its dance notes there: "this one not needed") on round the table, without stopping, and
        // back to the sofa
        await crewWalk(q, smooth([HALL, POSE], where(q)), 1.8, "idle");
        (async () => {
          await crewWalk(q, smooth([SOFA_S, NODES.SB2], where(q)), 1.6, "idle");
          busyArms.delete(q); await sitSofa(q, SEAT_B, false);
        })().catch(() => {});
      },
      // (on the treadmill she runs towards its console, east, so she is seen from the front and a little from the side)
      tread: async (q) => { busyArms.delete(q); if (Math.hypot(q.pos.x / S - NODES.TSW[0], q.pos.z / S - NODES.TSW[1]) > 0.3) await go(q, "TSW", 1.3); face(q, Math.PI); await wait(0.15); await hopOf(q, RUN_AT, 0.19, 0.6); face(q, E); q.m.play("walk"); q.m.mixer.timeScale = 1.9; q.onTread = true; },
      // (Divya, 12 Dec: "the gym Curl goes to the dumbbells, then lifts them": over to the rack, a look along it, a pair off it,
      // and round to us, lifting them)
      bells: async (q) => { if (q.onTread) { q.m.mixer.timeScale = 1; q.onTread = false; await hopOf(q, NODES.TSW, 0, 0.6); } await go(q, "DB");
        face(q, Math.PI); clip(q, "look_around"); await wait(0.7);
        clip(q, "hop"); await wait(0.35); busyArms.set(q, "curls");
        face(q, YAW_IN); await wait(0.5); clip(q, "idle"); },
      cook: async (q) => { { const p = where(q); if (Math.hypot(p.x / S - NODES.COOK[0], p.z / S - NODES.COOK[1]) > 0.3) await go(q, "COOK"); } face(q, E + 0.25); wearMitts(q, true); await wait(0.5); clip(q, "talk"); busyArms.set(q, "stir"); keepBusy(q, ["talk", "nod", "tail_wag", "talk"], 2.4); },
      // (Divya, 11 Dec: "the kitchen Curl looking out of the window, her face completely visible": close to the glass,
      // turned to us, and the camera comes round lower and nearer, through the window, the rain between)
      window: async (q) => { busyArms.delete(q); await go(q, "WIN"); face(q, 0); await wait(0.2); await hopOf(q, NODES.STOOL, 0.7, 0.8); q.onStool = true;
        face(q, YAW_IN); rainWant = 1; viewTo.copy(VIEW_IN); zoomTo = 4.4 * H;   // (over the low wall, through the glass, her whole face)
        clip(q, "listen"); keepBusy(q, ["love", "listen", "idle", "giggle"], 2.6); },
      // (she stops clear of the sofa, faces it, and hops up first and then across onto its seat, never into it)
      // (12 Dec, last: "the skater visits her wardrobe and changes her costume": to the middle of her round mat, a turn
      // round on the spot, the new clothes on half way round, a smile)
      change: async (q, wear) => {
        await leaveAll(q); await go(q, "RUG");
        const y0 = q.yaw; let on = false; clip(q, "dance");
        await tween(1.3, (k) => { q.yaw = q.wantYaw = y0 + io(k) * Math.PI * 2; if (!on && k > 0.5) { on = true; q.w.show(wear.map((id) => ({ id }))); } });
        q.C.wear = wear.slice(); face(q, YAW_IN); clip(q, "idle"); q.m.showFace("joy", 1.0); await wait(0.9);
      },
      tv: async (q) => { rainWant = 0; busyClips.delete(q); if (q.onStool) { q.onStool = false; face(q, Math.PI); await hopOf(q, NODES.WIN, 0, 0.8); } await sitSofa(q, SEAT_A, true); },
    };
    // what each is doing just now, for how she answers a touch (see touch, above)
    touchHow = (who) => {
      const q = who.me ? me : who, cur = who.m.current, arms = busyArms.get(q);
      if (q.inBed || cur === "sleep" || cur === "sleep_down") return "sleep";
      if (q.onTread) return "tread";
      if (arms === "curls") return "lift";
      if (arms === "stir") return "cook";
      if (arms === "write" || arms === "ponder" || q.atDesk) return "desk";
      if (arms === "skate") return "skate";
      if (q.onSofa) return "sofa";
      if (q.onStool) return "window";
      if (cur === "walk") return "walk";
      if (cur === "sit") return "sit";
      return "";
    };
    const [dash2, bop2, zip2] = crew;
    // 4b. (Divya, 12 Dec: "all the Curls move one after another, instead of one done and then the next goes"; "show the
    // close-ups as before, when they have all walked in"; "the door opens inwards"; "no Curl passes through anything or
    // overlaps another"; "make it look cute".) They set off one after another, two seconds apart, from the end of the
    // line nearest the garden path, so none walks in front of one still waiting: a little hop, then along the lawn in
    // front of the line, up the path and in at the door, which opens inwards as the first comes up to it, stays open
    // while they come and shuts behind the last; and on, each to her own place, where she gets on with her thing quietly.
    // The camera goes with them, closer as they come to the door; then it calls on each in turn, close up.
    const say2 = (k, room, line) => onStop && onStop(k, { room, line });
    // (the words for her game: Divya's to give, as they are not in the App Store text; till then, the App Store's own)
    const GAME_LINE = "She has a life of her own.";
    window.__crew = crew;                                                   // (for checking it from the console)
    // (Divya, 12 Dec: "the music Curl in the kitchen; the plain Curl, who was in the kitchen, to the study")
    // (latest: the skater first to the sofa, for her game, then later to her wardrobe)
    let gameCue = false;
    const IN = [[me, "DESK"], [zip2, "LV"], [bop2, "COOK"], [dash2, "TS"]];
    layGame();                                                              // (her tablet on the coffee table, for later)
    const settle = {                                                      // what each does as she gets there, until the camera comes
      COOK: async (q) => { face(q, E + 0.25); wearMitts(q, true); await wait(0.4); busyArms.set(q, "stir"); },
      LV: async (q) => { await playGame(q, () => gameCue); },    // (she takes her tablet when the camera has come to her)
      DESK: async (q) => { await ACTS.write(q); },
      TS: async (q) => { await ACTS.tread(q); },
    };
    // the door opens for whoever is coming up to it from the garden, from a step or two before it, and shuts once all are in
    doorWho = () => { for (const q of [me, ...crew]) { if (!q.doorway) continue; const p = where(q), x = p.x / S, z = p.z / S; if (Math.abs(x - 2.1) < 1.0 && z < 3.4 && z > -1.5) return true; } return false; };
    const arrived = new Set(), crowd = new THREE.Vector3();
    party.clear();
    for (const [q] of IN) { face(q, E); clip(q, "idle"); }                // all turn to the path
    wordView(); hearOnly = null;
    await wait(0.6);
    IN.forEach(([q, node], i) => (async () => {
      await wait(i * 2.0);
      // (latest: "before it walks every Curl says ha ha: I don't want every Curl to give the same sound") each her own
      // little move as she sets off, and its own sound: a hello, a boing, a yay, a hup
      hearOnly = q.tok; clip(q, q === me ? "hello" : q === zip2 ? "boing" : q === bop2 ? "excited" : "hop"); await wait(0.55);
      // (Divya, 12 Dec: "the shortest way, not a box"): straight along the lawn, past her name lying there, and on a slant to
      // the garden gate (those nearer the gate have already gone, so the way along the line is clear)
      const z0 = where(q).z / S, pts = [[-1.6, z0], [2.1, 9.4], [2.1, 7.6], [2.1, 5.0], NODES.OUT, NODES.STEPN, NODES.D1, NODES.D2, ...route("D3", node)];
      q.doorway = true;
      await walkOf(q, smooth(pts, q.pos), 1.45);
      q.doorway = false;
      await settle[node](q);
      arrived.add(q);
    })().catch((e) => console.warn(e)));
    // the camera with them: on those still to come in (or coming in at the door), nearer the closer together they are
    // (Divya, 12 Dec: "it goes back and forth for a second": when one went in, the camera turned back to those still coming.
    // Now it only ever goes forwards, towards the door, and only ever closer.)
    // (12 Dec: "not the kitchen as they come in": the one off to the kitchen, along the inside of the front wall, is in, not
    // still at the door; so the camera stays with those still coming, then goes through the living room to the study)
    const atOrOut = (q) => { const p = where(q), x = p.x / S, z = p.z / S; return z > 0 || (Math.abs(x - 2.1) < 0.9 && z > -1.2); };
    let directing = true, camX = -Infinity, camZ = Infinity, camT = 11 * H;
    (function direct() {
      if (!directing) return;
      requestAnimationFrame(direct);
      const going = IN.map(([q]) => q).filter((q) => !arrived.has(q)), out = going.filter(atOrOut), set = out.length ? out : going;
      if (!set.length) return;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (const q of set) { const p = where(q); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
      camX = Math.max(camX, (x0 + x1) / 2); camZ = Math.min(camZ, (z0 + z1) / 2);
      camT = Math.min(camT, clamp(6.5 * H + 0.75 * Math.max(x1 - x0, z1 - z0), 6.5 * H, 11 * H));
      crowd.set(camX, 0, camZ); focus = crowd; zoomTo = camT;
    })();
    while (IN.some(([q]) => !arrived.has(q) && atOrOut(q))) await wait(0.1);   // (until the last of them is in at the door)
    directing = false;
    // 5. the close-ups, one at a time; while the camera is with one, she alone is heard, and the others keep quiet at theirs.
    // (latest: "the camera from the living room to the study must be smooth, not a drastic shift".) The camera glides from
    // one to the next: where it looks, how close, and from what angle, all eased together, slow to start and slow to stop
    const until = async (ok) => { while (!ok()) await wait(0.1); };
    const glide = async (q, z, secs = 2.8, v1 = VIEW_IN) => {
      hearOnly = q.tok; for (const [o] of busyClips) if (o !== q) busyClips.delete(o);
      const from = target.clone(), z0 = tall, v0 = view.clone(), mover = new THREE.Vector3();
      focus = mover;
      await tween(secs, (k) => { const e = io(k), p = where(q); mover.set(lerp(from.x, p.x, e), 0, lerp(from.z, p.z, e)); zoomTo = lerp(z0, z * H, e); viewTo.lerpVectors(v0, v1, e).normalize(); });
      focus = where(q); viewTo.copy(v1);
    };
    // (latest: "I don't like the angle the study Curl's actions are shown from".) At her desk she sits with her back to the
    // room, facing her window; from the usual angle (from the front of the house, a little to the right) she was seen from
    // behind. So for the study the camera comes round to her front left, 40 degrees round to the west and 62 up: her face,
    // her cloud and her nap on the desk seen three quarters from the front, over the study's west wall (checked: nothing in
    // the way of her, the wall, her chair's back, her screen); and back to the usual angle as she goes off to bed
    const VIEW_DESK = new THREE.Vector3(-Math.sin(rad(40)) * Math.cos(rad(62)), Math.sin(rad(62)), Math.cos(rad(40)) * Math.cos(rad(62)));
    // (latest: "the wardrobe Curl, before she goes to her wardrobe, sits on the sofa in the living room and plays a video
    // game; then the living room, the study, the bedroom"; and now: "only when I enter the bedroom, the wardrobe Curl
    // enters the wardrobe". So she plays on, out of sight, till the study one gets up to go to bed; then down off the
    // sofa, her tablet back on the table, across the hall to the dressing room's door, and in at it as the camera comes
    // into the bedroom (if she is there first, she waits at the door); at her round mat she looks round her wardrobes, and
    // once the study one is asleep, she changes)
    await glide(zip2, 5.2); gameCue = true; await until(() => arrived.has(zip2));
    say2("game", "Living room", GAME_LINE);
    await wait(4.8);
    let bedNow = false, zipGo = false, zipDressed = false;
    const inBedroom = () => where(me).z / S < -7.3;
    (async () => {
      await until(() => zipGo);
      await leaveAll(zip2); await go(zip2, "DR2", 1.15);
      if (!inBedroom()) { face(zip2, Math.PI); clip(zip2, "idle"); await until(inBedroom); }
      await go(zip2, "RUG"); face(zip2, E); clip(zip2, "look_around");
      await until(() => bedNow); await ACTS.dress(zip2); zipDressed = true;
    })().catch((e) => console.warn(e));
    // the study (the plain one): she writes, she thinks (her app's own cloud), she grows sleepy and lays her head down on
    // her desk; with a start she is up, and off to her bed, where she lies down and sleeps (Divya, 12 Dec)
    await glide(me, 5.6, 3.2, VIEW_DESK); await until(() => arrived.has(me)); zoomTo = 5.4 * H;
    say2("desk", "Study", "Tell her about your day, your people and your plans, and she keeps it.");
    await wait(1.2);
    await think(me, 2.6);
    await dozeAtDesk(me);
    zipGo = true;
    await leaveDesk(me); viewTo.copy(VIEW_IN);
    zoomTo = 6.0 * H; await ACTS.sleep(me); bedNow = true;
    say2("bed", "Bedroom", "She wanders her house, watches TV and sleeps at night.");
    await wait(2.2);
    // her wardrobe, next door, where the skater is changing already: turning round on her round mat into each new look,
    // her skating things last; then off on her skates to the living room, a laugh at the TV on the way, and round
    await glide(zip2, 5.4);
    say2("dress", "Dressing room", "She has a life of her own.");
    await until(() => zipDressed);
    zoomTo = 6.2 * H; say2("skate", "Living room", "She has a life of her own.");
    await ACTS.skate(zip2); await wait(1.0);
    // the gym: the treadmill, then over to the dumbbells, lifting them
    await glide(dash2, 5.8); await until(() => arrived.has(dash2));
    say2("gym", "Gym", "Switch on Apple Health and she notices your sleep, steps, resting heart rate and workouts.");
    await wait(2.4); await ACTS.bells(dash2); await wait(2.6);
    // the kitchen (the one with her music), her oven gloves on, and then its window
    await glide(bop2, 5.2); await until(() => arrived.has(bop2));
    keepBusy(bop2, ["talk", "nod", "tail_wag", "talk"], 2.4);
    say2("kitchen", "Kitchen", "Next time you talk, she picks up right where you left off.");
    await wait(4.0);
    await ACTS.window(bop2);
    say2("rain", "Kitchen", "When it rains or snows where you are, it can rain or snow at her place too.");
    await wait(5.0);
    // 6. last (Divya, 11 Dec: "I don't want the TV to be the way on; if you have a better idea"): the camera draws back
    // and the whole house, all four of her in it, comes to sit on a phone's screen, the page round it: she lives in a
    // little house on your phone. Out of that, her app's part of the page.
    busyClips.delete(bop2); wearMitts(bop2, false); rainWant = 0; viewTo.copy(ISO); subject = null; hearOnly = {};
    fitPhone(onPhase ? onPhase("phone") : null);
    ACTS.tv(bop2).catch(() => {});                                          // (and she goes to sit down to her TV, small, on the phone)
    say2("phone", "Her house", "She lives in a little house on your phone.");
    await wait(5.2);
    onPhase && (await onPhase("film"));
    // 7. and from now on each of them lives her day, at her own pace (Divya, 12 Dec, last: "the sleeping one to wake and
    // study as well, not asleep all the time; the skater to visit her wardrobe, change her costume and go to the gym, the
    // kitchen, anything, a thing to do that goes with her clothes"). Nobody takes a place another is using.
    const taken = new Map(), take = (spot, q) => { const o = taken.get(spot); if (o && o !== q) return false; taken.set(spot, q); return true; };
    const letGo = (q) => { for (const [k, o] of [...taken]) if (o === q) taken.delete(k); };
    take("bed", me); take("seatA", bop2); take("seatB", zip2); take(dash2.onTread ? "tread" : "rack", dash2);
    const lifeLoop = (fn) => (async () => { for (let n = 0; ; n++) await fn(n); })().catch((e) => console.warn(e));
    // the plain one: up, to her desk to study, thinking now and then (her cloud), and back to bed
    lifeLoop(async () => {
      await wait(9 + Math.random() * 5);
      letGo(me); take("desk", me); await ACTS.study(me);
      await wait(6 + Math.random() * 3); await think(me, 2.6);
      await wait(2); await dozeAtDesk(me);                                  // (sleepy: her head down on her desk, a start, and off to bed)
      letGo(me); take("bed", me); await ACTS.sleep(me);
    });
    // the one in the cap: her treadmill, then her dumbbells, unless the skater has them
    lifeLoop(async () => {
      await wait(8 + Math.random() * 4);
      if (dash2.onTread) { if (take("rack", dash2)) { taken.delete("tread"); await ACTS.bells(dash2); } }
      else if (take("tread", dash2)) { if (taken.get("rack") === dash2) taken.delete("rack"); await ACTS.tread(dash2); }
    });
    // the skater: to her wardrobe, a turn round into new clothes, and off to what goes with them
    const LOOKS = [
      { wear: ["hat_bucket", "top_tee"], spot: "stove", go: (q) => ACTS.cook(q) },                                    // (a sun hat and a tee: the kitchen, to cook)
      { wear: ["hat_capback", "top_varsity"], spot: "gym", go: (q, spot) => (spot === "tread" ? ACTS.tread(q) : ACTS.bells(q)) },   // (a cap and her jacket: the gym)
      { wear: ["hoodie_down"], spot: "seatB", go: async (q) => { await go(q, "LV"); await playGame(q); } },           // (her hoodie: her tablet from the table, on the sofa)
      { wear: SKATER, spot: "seatB", go: (q) => ACTS.skate(q) },                                                       // (her skates: round the living room, then the sofa)
    ];
    lifeLoop(async (n) => {
      await wait(11 + Math.random() * 6);
      const look = LOOKS[n % LOOKS.length], mine = (k) => !taken.has(k) || taken.get(k) === zip2;
      const spot = look.spot === "gym" ? (mine("tread") ? "tread" : mine("rack") ? "rack" : null) : mine(look.spot) ? look.spot : null;
      if (!spot) return;                                                    // (busy: another time)
      letGo(zip2); take(spot, zip2);                                        // (hers from now, before she goes to change)
      await ACTS.change(zip2, look.wear);
      await look.go(zip2, spot);
    });
  }
  // the whole house, small, on a phone's screen (`box`: where the screen is in the window); and back to it whole
  const houseAt = new THREE.Vector3();
  function fitPhone(box) {
    phoneMode = true; follow = true; lookTo = null; viewTo.copy(ISO);
    if (box) clipOn = true;                                                 // (only what the phone leaves in view is drawn: see clipStep)
    const R = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), ISO).normalize(), Uv = new THREE.Vector3().crossVectors(ISO, R).normalize();
    let r0 = 1e9, r1 = -1e9, u0 = 1e9, u1 = -1e9;
    for (const x of [-8.2, 8.2]) for (const z of [-12.2, 1.2]) for (const y of [0, 2.7]) { const p = new THREE.Vector3(x * S, y * S, z * S), r = p.dot(R), u = p.dot(Uv); r0 = Math.min(r0, r); r1 = Math.max(r1, r); u0 = Math.min(u0, u); u1 = Math.max(u1, u); }
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, a = w / h, b = box || { w, h };
    let need = ((u1 - u0) * h) / (b.h * 0.62);                             // (as her app shows it: the house filling the screen between its top and its foot, its sides cut off)
    if (a < 1) need /= 1.3;
    const mid = R.clone().multiplyScalar((r0 + r1) / 2).addScaledVector(Uv, (u0 + u1) / 2), s0 = (0.5 * H - mid.y) / ISO.y;
    houseAt.copy(mid.addScaledVector(ISO, s0)); focus = houseAt; zoomTo = need;
  }
  function fitHome() {                                                     // (back from her app's part: the whole house again)
    phoneMode = false; follow = true; lookTo = null; viewTo.copy(ISO); clipOn = false; clipUntil = performance.now() + 2600;   // (the phone opening out: see clipStep)
    houseAt.set(0.3 * S, 0.5 * H, -5.4 * S); focus = houseAt; zoomTo = 12 * H;
  }
  return { c, stage, theme: (d) => setTheme(!!d), speed: (v) => { VWANT = Math.max(1, Math.min(fast || 2.5, v)); if (!intro) VSPEED = VWANT; }, stop: () => { halted = true; },
    resume: () => { if (halted) { halted = false; last = performance.now(); } }, phone: (box) => fitPhone(box), home: () => fitHome() };   // (at most two and a half times as fast: Divya saw her jerk at three)
}
