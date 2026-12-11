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
import { LETTERS, SEAT as U_SEAT, WIDE as WORD_W } from "./curlword.js";   // her name in DM Sans Bold (Divya, 11 Dec)

const FOLDER = new URL("../3d/curl/", import.meta.url).href;
const json = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
const lerp = (a, b, t) => a + (b - a) * t, io = (q) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2);
// Her story's own clock (Divya, 11 Dec: "I should be able to scroll and move further; if no scroll, it plays by itself").
// Every wait, tween and step below runs on it; at speed 1 it is ordinary time, and option 2 turns it up while she
// scrolls. It stops while the tab is hidden, so nothing runs on unseen.
let VNOW = 0, VSPEED = 1, VDT = 1 / 60;
const vtimers = [];
const wait = (s) => new Promise((r) => vtimers.push({ at: VNOW + s, r }));
const vnow = () => VNOW * 1000;
function vtick(realDt) { VDT = realDt * VSPEED; VNOW += VDT; for (let i = vtimers.length - 1; i >= 0; i--) if (vtimers[i].at <= VNOW) vtimers.splice(i, 1)[0].r(); }
const E = Math.PI / 2;

export async function startHouse({ canvas, onStop, sound = null, theme = "light", intro = false, onPhase = null }) {
  const dark = theme === "dark";
  globalThis.homeLight = !dark;                                            // (read by the app's house as it loads)
  const glbLoader = new GLTFLoader(); glbLoader.setMeshoptDecoder(MeshoptDecoder);
  const [{ buildHome, S, bp }, buf, info, faces, marks] = await Promise.all([
    import("./apphome/home.js"),
    fetch(FOLDER + "companion.glb").then((r) => r.arrayBuffer()),
    json(FOLDER + "companion.json"), json(FOLDER + "faces.json"), json(FOLDER + "marks.json"),
  ]);
  const gltf = await glbLoader.parseAsync(buf.slice(0), FOLDER);
  const c = new Companion(gltf, info, faces, marks, sound && sound.voice(0.9, ["servo_up", "servo_down", "servo_tick"]), FOLDER);
  const stage = new Stage(canvas, { background: "navy", controls: false });   // (her own studio light, on both: on the white house she was washed out)
  const H = c.height;
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.03, 60);
  stage.camera = cam;
  const ISO = new THREE.Vector3(0.82, 1.15, 1).normalize(), view = ISO.clone(), aim = new THREE.Vector3(0, 0, -5.5 * S);
  let introCam = false;                                                    // (option 2: the camera is the intro's own until the house has come)
  const camI = { aim: new THREE.Vector3(), view: new THREE.Vector3(), tall: 4, near: 0.03 };
  let introTick = null, balloon = null, bString = null, KNOT = null, doorHold = false;
  let tall = 13 * H;
  stage._place = function () {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1, a = w / h, t = tall * (a < 1 ? 1.3 : 1);
    cam.left = (-t * a) / 2; cam.right = (t * a) / 2; cam.top = t / 2; cam.bottom = -t / 2;
    cam.position.copy(aim).addScaledVector(view, 12);
    cam.lookAt(aim);
    cam.near = introCam ? camI.near : 0.03;
    if (a > 1.2 && !introCam) cam.setViewOffset(w, h, -0.11 * w, 0, w, h); else cam.clearViewOffset();   // she is seen right of the middle, clear of the words
    cam.updateProjectionMatrix();
  };
  stage.add(c);
  const { liven, house, blockers } = await buildHome(stage);
  // ----- what is added to the app's house here (Divya, 10 Dec): a wall between the living room and the kitchen, low,
  // with a glass partition over it; and a window in the kitchen's front wall, where she looks out at the rain. In the
  // house's own way of drawing (bp(): a fill and its edges), in metres, inside the house's own group.
  const BOX = (w, h, d, x, y, z, tone = "dim", op = 0.5) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); const o = bp(g, tone, op); house.add(o); return o; };
  const glass = (w, h, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: dark ? 0x00e5ff : 0x0097ad, transparent: true, opacity: dark ? 0.05 : 0.06, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.y = ry; house.add(m); return m; };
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
  const TREAD = [4.85, -8.85];
  let beltRun = () => false;
  if (intro) {
    house.children.forEach((o) => { if (o.isGroup && !o.userData.model && o.children[0] && o.children[0].isMesh && o.children[0].geometry) {
      const b = (o.children[0].geometry.computeBoundingBox(), o.children[0].geometry.boundingBox), cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
      if (Math.abs(cx - 7.0) < 0.3 && Math.abs(cz + 11.1) < 0.3 && b.max.x - b.min.x < 2.2) o.visible = false; } });   // the app's own treadmill, against the wall
    const [X, Z] = TREAD, LEN = 1.75;
    const deck = BOX(0.78, 0.16, LEN, X, 0.11, Z, "ink", 0.65);
    for (const dz of [-LEN / 2, LEN / 2]) { const g = new THREE.CylinderGeometry(0.085, 0.085, 0.8, 16); g.rotateZ(Math.PI / 2); g.translate(X, 0.11, Z + dz); house.add(bp(g, "ink", 0.6)); }
    for (const dx of [-0.36, 0.36]) BOX(0.06, 0.035, LEN, X + dx, 0.205, Z, "dim", 0.55);              // side rails
    for (const dx of [-0.34, 0.34]) { BOX(0.05, 1.05, 0.05, X + dx, 0.62, Z - 0.82, "dim", 0.55); BOX(0.035, 0.035, 0.66, X + dx, 0.6, Z - 0.5, "dim", 0.5); }
    BOX(0.62, 0.26, 0.08, X, 1.2, Z - 0.86, "ink", 0.65);                                                  // the console
    BOX(0.36, 0.16, 0.004, X, 1.22, Z - 0.815, "accent", 0.85);                                            //   its screen, towards her
    const lm = deck.children[1].material, N = 13, pts = new Float32Array(N * 6), slats = new THREE.BufferGeometry();
    slats.setAttribute("position", new THREE.BufferAttribute(pts, 3)); house.add(new THREE.LineSegments(slats, lm));
    let off = 0, last = performance.now();
    const roll = (t) => {
      requestAnimationFrame(roll);
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (beltRun()) off = (off + dt * 1.6) % (LEN / N);
      for (let i = 0; i < N; i++) { const z = Z - LEN / 2 + 0.04 + ((i * LEN) / N + off) % (LEN - 0.08); pts.set([X - 0.32, 0.192, z, X + 0.32, 0.192, z], i * 6); }
      slats.attributes.position.needsUpdate = true;
    };
    requestAnimationFrame(roll);
  }
  // ----- the front door swings open as she comes to it, and shut behind her
  let door = null, hinge = null, opened = 0;
  house.traverse((o) => { if (!door && o.userData && o.userData.model === "door") door = o; });
  if (door) {
    const b = new THREE.Box3().setFromObject(door), hx = b.min.x / S;
    hinge = new THREE.Group(); hinge.position.set(hx, 0, door.position.z); house.add(hinge);
    door.position.x -= hx; door.position.z = 0; hinge.add(door);
  }
  window.__house = { blockers, S, door: !!door };
  cam.near = 0.03; cam.far = 60;
  stage.final.uniforms.uHaze.value = dark ? 1 : 0.4;
  const scene = stage.scene;
  const sun = scene.children.find((o) => o.isDirectionalLight);
  Object.assign(sun.shadow.camera, { left: -3 * H, right: 3 * H, top: 3 * H, bottom: -3 * H, far: 30 * H });
  sun.shadow.camera.updateProjectionMatrix();
  const walker = new THREE.Group(), turn = new THREE.Group();
  walker.add(turn); turn.add(c.root); scene.add(walker);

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
  let others = null;
  function blocked(self, p, d) {
    if (!others) return false;
    for (const o of others()) { if (o === self) continue; const v = o.pos.clone().sub(p); v.y = 0; const dist = v.length(); if (dist < 0.8 * S && v.dot(d) > 0.1 * dist * d.length()) return true; }
    return false;
  }
  let speedK = 1;                                                          // (she runs: 1.8)
  async function walkTo(...pts) {
    c.play("walk");
    while (c.current !== "walk") await wait(0.05);                         // (standing up first, if she was sitting or asleep)
    c.mixer.timeScale = speedK;
    for (const p of pts) {
      const to = P(p[0], p[1]);
      let held = 0;
      while (pos.distanceTo(to) > 0.01 * H) {
        const d = to.clone().sub(pos), step = Math.min(d.length(), 1.15 * S * 0.0167 * speedK * VSPEED);
        wantYaw = Math.atan2(d.x, d.z);
        if (blocked("me", pos, d) && held < 180) { held++; await new Promise(requestAnimationFrame); continue; }
        held = 0;
        pos.addScaledVector(d.normalize(), step);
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

  canvas.addEventListener("click", (e) => { const hit = stage.pick(e.clientX, e.clientY); if (hit) c.tap(hit); });
  const mouse = { x: 0, y: 0 };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
  new ResizeObserver(() => { stage.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); stage.resize(); }).observe(canvas);
  stage.resize();

  let last = performance.now();
  const target = aim.clone(), want = new THREE.Vector3();
  let halted = false;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || halted) { last = t; return; }
    const realDt = Math.min((t - last) / 1000, 0.05);
    last = t;
    vtick(realDt);
    const dt = realDt * VSPEED;
    walker.position.set(pos.x, 0, pos.z);
    lift += (wantLift - lift) * (1 - Math.exp(-dt * 5)); walker.position.y = lift;
    let dy = wantYaw - yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
    yaw += dy * (1 - Math.exp(-dt * 7)); turn.rotation.y = yaw;
    if (introCam) { target.copy(camI.aim); view.copy(camI.view); tall = camI.tall; zoomTo = tall; aim.copy(target); stage._place(); }
    else {
    if (follow) { want.copy(focus || pos); if (lookTo) want.lerp(lookTo, 0.45); want.y = 0.5 * H; } else want.set(0, 0, -5.5 * S);
    target.lerp(want, 1 - Math.exp(-dt * 1.5));
    aim.copy(target).add(new THREE.Vector3(mouse.x * 0.5 * H, 0, mouse.y * 0.35 * H));
    tall += (zoomTo - tall) * (1 - Math.exp(-dt * 1.0));
    stage._place();
    }
    for (const q of crew) {
      if (q.mv) { let d = q.wantYaw - q.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; q.yaw += d * (1 - Math.exp(-dt * 7)); q.g.position.set(q.pos.x, q.lift, q.pos.z); q.g.rotation.set(0, q.yaw, 0); }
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
    if (hinge) { const dd = (x, z) => (intro ? Math.hypot(x - 2.1, z - 0.1) + 0.5 : Math.hypot(x - 2.1, z));   /* (option 2: only for whoever is at the doorway, not someone passing inside) */ let d = dd(pos.x / S, pos.z / S); for (const q of crew) if (q.mv && q.g.visible) d = Math.min(d, dd(q.pos.x / S, q.pos.z / S)); /* the door opens for any of them */ opened += ((d < 1.5 || doorHold ? 1 : 0) - opened) * (1 - Math.exp(-dt * 3.5)); hinge.rotation.y = -opened * 1.55;   /* outwards, into the garden: the way in stays clear */ }
    liven(t / 1000);
    stage.render(dt);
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
    house.visible = false; tvOn = 0; walker.visible = false;
    // ---- her name, as on option 1 (scene.js): the same letters, sizes, places and times, standing on the front lawn
    const O = M(-4.0, 11.0), U = 1.55 * H, WIDE = WORD_W, ZL = -0.5 * H, FLOOR = 0;
    const LET = LETTERS.map((L) => ({ x: L.x, w: L.w, h: L.h, shapes: L.c.map((c) => new THREE.Shape(Array.from({ length: c.length / 2 }, (_, n) => new THREE.Vector2(c[2 * n], c[2 * n + 1])))) }));
    const EX = { depth: 0.36, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 40 };
    const ink = dark ? new THREE.MeshStandardMaterial({ color: 0xe9edf2, roughness: 0.5 }) : new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.4, metalness: 0.05 });
    for (const L of LET) {
      const g = new THREE.Group(), p = new THREE.Group();
      for (const sh of L.shapes) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, EX), ink); m.castShadow = true; m.position.set(-L.w / 2, -L.h / 2, -EX.depth / 2); p.add(m); }
      g.add(p); g.scale.setScalar(U); g.visible = false;
      L.home = new THREE.Vector3(O.x + (L.x + L.w / 2 - WIDE / 2) * U, (L.h / 2) * U + FLOOR, O.z + ZL);
      L.g = g; L.p = p; scene.add(g);
    }
    const [LC, LU, LR, LL] = LET;
    const TIME = { c0: 0.2, c1: 3.2, cwalk: 3.5, up: 4.7, u0: 3.6, u1: 6.3, ubehind: 7.1, useat: 7.9, r0: 6.6, r1: 9.4, l0: 9.0, l1: 12.8 }, WHOLE = 13.2, CX0 = -4.4 * U, UX0 = 4.4 * U;
    const TOPC = new THREE.Vector3(LC.home.x, LC.home.y + (LC.h / 2 + 0.02) * U, O.z + ZL);
    const SEAT = new THREE.Vector3(LU.home.x, FLOOR + (U_SEAT + 0.04) * U, O.z + ZL + 0.5 * H);
    const RIN = new THREE.Vector3(LR.home.x, FLOOR, O.z + ZL + 1.0 * H), RINK = new THREE.Vector3(LR.home.x - 0.3 * U, FLOOR, O.z + ZL + 1.0 * H);
    const LTOP = new THREE.Vector3(LL.home.x, LL.home.y + (LL.h / 2 + 0.025) * U, O.z + ZL);
    // ---- the camera, as option 1 frames her name: a little from the right and above, her name filling the window
    introCam = true;
    camI.view.set(Math.sin(rad(10)) * Math.cos(rad(6)), Math.sin(rad(6)), Math.cos(rad(10)) * Math.cos(rad(6))).normalize();
    camI.aim.set(O.x, 1.62 * H, O.z); camI.tall = 6.3 * H;
    // ---- the three more of her, as on option 1
    const CAST = [{ id: "dash", wear: ["hat_capcurl"], face: "pleased", yaw: 0.25 }, { id: "bop", wear: ["headphones_black"], face: "joy", yaw: 0.05 }, { id: "zip", wear: ["headband_curl", "shoes_skates"], face: "excited", yaw: -0.2 }];
    for (const C of CAST) {
      const m = new Companion(await glbLoader.parseAsync(buf.slice(0), FOLDER), info, faces, marks, sound && sound.voice(0.7, ["servo_up", "servo_down", "servo_tick", "dance"]), FOLDER);
      m.face.cache = c.face.cache; m.camera = cam;
      if (m.screen) { m.screen.material.envMap = stage.glassSky; m.screen.material.needsUpdate = true; }
      if (faces.faces[C.face]) m.kept = C.face;
      const g = new THREE.Group(); g.add(m.root); g.visible = false; scene.add(g, m.marks.group);
      const w = new Wardrobe(m, new URL("../wear/", import.meta.url).href); await w.show(C.wear.map((id) => ({ id })));
      g.position.set(0, -60 * H, 0);
      crew.push({ m, g, w, C, key: "", pos: new THREE.Vector3(), lift: 0, yaw: 0, wantYaw: 0, mv: false });
    }
    const [dash, bop, zip] = crew;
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
    walker.visible = true; balloon.visible = true; pos.set(0, 0, 0); lift = wantLift = -60 * H;
    const top = camI.aim.y + camI.tall / 2;
    await wait(0.9);

    // 1. big, upside down, hanging in from the top like a cat over a ledge: a smile, a wave, "hi"; then she thinks;
    // then, confused, a question mark. She stays there while the C rolls in, and when it has landed she jumps down onto
    // it, turning the right way up and coming to its size as she goes (Divya, 11 Dec: "synced with the letter").
    // She is the one in the varsity top, who sits on the C, as on option 1.
    const BIG = 5.4, D = dash, DG = dash.g;
    const HANG0 = new THREE.Vector3(O.x + 0.25 * U, top + 1.15 * H * BIG, O.z + 0.6 * U), HANG = HANG0.clone().setY(top + 0.28 * H * BIG);
    DG.scale.setScalar(BIG); DG.rotation.set(0, 0, Math.PI); DG.position.copy(HANG0); DG.visible = true;   // her face upside down with her
    const shadowed = []; DG.traverse((o) => { if (o.isMesh && o.castShadow) { shadowed.push(o); o.castShadow = false; } });   // no giant shadow on the floor while she hangs
    const castShadow = (on) => { for (const o of shadowed) o.castShadow = on; };
    stage.floor.visible = false;
    await tween(1.0, (k) => { DG.position.y = lerp(HANG0.y, HANG.y, back(k)); });
    D.m.setFace("joy"); D.m.play("hello"); say("hello");
    await wait(2.0);
    D.m.setFace("thinking"); D.m.play("think"); say("hmm", 0.8);
    await wait(2.0);
    D.m.play("idle"); await wait(1.0);
    D.m.setFace("confused"); D.m.play("confused"); say("huh");
    await wait(1.6);
    stage.floor.visible = true;

    // 2. her name, a letter each, exactly as option 1 brings it
    let tau = 0, cOff = 0, uOff = 0, rOff = 0, rQ = 1, lY = 0, lX = 0, mainSaid = false;
    const SLANT = 0.5;
    const fired = {}, once = (name, when, fn) => { if (tau >= when && !fired[name]) { fired[name] = true; fn(); } };
    const span = (a, b) => clamp((tau - a) / (b - a), 0, 1), so = (q) => Math.sin((q * Math.PI) / 2);
    await new Promise((done) => {
      introTick = (dt, t) => {
        tau += Math.min(dt, VSPEED / 24);
        const sec = t / 1000;
        const begin = (L, from) => { L.g.visible = tau >= from; L.g.position.copy(L.home); L.p.rotation.z = 0; return L.g.visible; };
        if (begin(LC, TIME.c0)) { cOff = CX0 * (1 - so(span(TIME.c0, TIME.c1))); LC.g.position.x += cOff; LC.g.position.z += -cOff * SLANT; LC.p.rotation.z = -cOff / (0.56 * U); LC.g.rotation.y = -0.35 * (cOff / CX0); }   // from the bottom left, on a slant (Divya, 11 Dec)
        if (begin(LU, TIME.u0)) { const q = span(TIME.u0, TIME.u1); uOff = UX0 * (1 - so(q)); LU.g.position.x += uOff; LU.p.rotation.z = 0.05 * Math.sin(q * Math.PI); }
        if (begin(LR, TIME.r0)) { rQ = span(TIME.r0, TIME.r1); rOff = (1 - so(rQ)) * 6.5 * U; LR.g.position.x += rOff; LR.p.rotation.z = 0.07 * (1 - so(rQ)); }
        if (begin(LL, TIME.l0)) { const q = span(TIME.l0, TIME.l1); lY = (1 - so(q)) * 3.6 * U; lX = Math.sin(tau * 1.5) * 0.12 * U * (1 - q); LL.g.position.y += lY; LL.g.position.x += lX; LL.p.rotation.z = Math.sin(tau * 1.5 + 0.8) * 0.045 * (1 - q); }
        once("croll", TIME.c0, () => sound && sound.roll(TIME.c1 - TIME.c0 - 0.3, 0.9)); once("upush", TIME.u0, () => sound && sound.roll(TIME.u1 - TIME.u0 - 0.2, 0.7, 260)); once("rslide", TIME.r0, () => sound && sound.roll(TIME.r1 - TIME.r0 - 0.3, 0.6, 700)); once("lfloat", TIME.l0, () => sound && sound.breeze(TIME.l1 - TIME.l0 - 0.4));
        once("cland", TIME.c1 - 0.3, () => sound && sound.thud(0.4, 70)); once("uland", TIME.u1 - 0.25, () => sound && sound.thud(0.4, 62)); once("rland", TIME.r1 - 0.3, () => sound && sound.thud(0.4, 74)); once("lland", TIME.l1 - 0.15, () => sound && sound.thud(0.4, 58));
        once("cwatch", TIME.c0 + 0.6, () => dash.m.setFace("surprised")); once("djump", TIME.cwalk, () => { dash.m.setFace(null); say("wee", 0.8); }); once("dshadow", TIME.cwalk + 0.75 * (TIME.up - TIME.cwalk), () => castShadow(true)); once("dland", TIME.up - 0.05, () => sound && sound.thud(0.45, 80));
        once("bopin", TIME.useat - 0.25, () => { bop.m.showFace("joy", 1.6); say("yay", 0.8); });
        once("zipin", TIME.r1 + 0.1, () => { zip.m.showFace("giggle", 1.4); say("heh", 0.8); });
        for (const q of crew) {
          const G = q.g, id = q.C.id;
          let key = "", show = false, skate = 0;
          if (id !== "zip") G.rotation.set(0, q.C.yaw, 0);
          if (id === "dash") {
            show = true;
            // (Divya, 11 Dec: the C rolls in on its own, no Curl walking with it; she hangs above, watching, and when it
            // has landed she jumps down onto it, turning the right way up and coming to her own size as she goes)
            G.scale.setScalar(1);
            if (tau < TIME.cwalk) { G.position.copy(HANG); G.rotation.set(0, 0, Math.PI); G.scale.setScalar(BIG); key = "idle"; }
            else if (tau < TIME.up) {
              const k = span(TIME.cwalk, TIME.up), e = io(k);
              const drop = 1 - (1 - k) * (1 - k);                                // quick at first, soft as she lands: she stays in sight as she turns over
              G.position.set(lerp(HANG.x, TOPC.x, e), lerp(HANG.y, TOPC.y, drop), lerp(HANG.z, TOPC.z, e));
              G.rotation.set(0, lerp(0, q.C.yaw, e), lerp(Math.PI, 0, io(Math.min(1, k * 2))));
              G.scale.setScalar(lerp(BIG, 1, io(Math.min(1, k * 1.5)))); key = "jump"; }
            else { G.position.copy(TOPC); key = "nod:b"; }
          } else if (id === "bop" && tau >= TIME.u0) {
            show = true;
            const side = LU.home.x + 0.98 * U;
            if (tau < TIME.u1) { G.position.set(side + uOff, FLOOR, O.z + ZL); G.rotation.y = -1.3; G.rotation.z = 0.1 * (1 - so(span(TIME.u0, TIME.u1))); key = "walk:a"; }
            else if (tau < TIME.ubehind) { const e = io(span(TIME.u1, TIME.ubehind)); G.position.set(lerp(side, SEAT.x, e), FLOOR, lerp(O.z + ZL, O.z + ZL + 1.05 * H, Math.sin(e * Math.PI * 0.5))); G.rotation.y = lerp(-1.3, Math.PI, e); key = "walk:b"; }   // round to its front
            else if (tau < TIME.useat) { const k = span(TIME.ubehind, TIME.useat), e = io(k); G.position.set(SEAT.x, lerp(FLOOR, SEAT.y, e) + Math.sin(k * Math.PI) * 0.45 * H, lerp(O.z + ZL + 1.05 * H, SEAT.z, e)); G.rotation.y = lerp(Math.PI, q.C.yaw + Math.PI * 2, e); key = k < 0.4 ? "jump" : "sit"; }   // a hop up into it, turning round as she goes
            else { key = "sit"; const sw = Math.sin(sec * 2.2); G.position.set(SEAT.x, SEAT.y, SEAT.z + sw * 0.035 * H); G.rotation.x = -sw * 0.07; G.rotation.z = Math.sin(sec * 2.7) * 0.04; }
          } else if (id === "zip" && tau >= TIME.r0) {
            show = true; key = "idle";
            const e = tau - TIME.r1;
            let tx, tz, turnTo;
            if (e < 0) { tx = RIN.x + rOff - 0.3 * U * so(rQ); tz = RIN.z; turnTo = lerp(-1.2, -0.15, io(clamp((rQ - 0.6) / 0.4, 0, 1))); skate = 1 - so(rQ) * 0.6; q.px = tx; q.pz = tz; q.yw = turnTo; }
            else { const ph = Math.max(0, e) * 0.9, sway = Math.sin(ph); tx = RINK.x - sway * 0.3 * U; tz = RINK.z; turnTo = -0.15 - Math.cos(ph) * 0.4; }
            if (q.px === undefined) { q.px = tx; q.pz = tz; q.yw = turnTo; }
            const k2 = 1 - Math.exp(-dt * 3), ox = q.px, oz = q.pz;
            q.px += (tx - q.px) * k2; q.pz += (tz - q.pz) * k2; q.yw += (turnTo - q.yw) * (1 - Math.exp(-dt * 3.5));
            const sp = Math.hypot(q.px - ox, q.pz - oz) / Math.max(dt, 0.001) / H;
            skate = Math.max(skate, clamp(sp / 0.5, 0, 1)); q.skate = skate;
            G.position.set(q.px, FLOOR, q.pz); G.rotation.set(0.08 * clamp(sp / 1.5, 0, 1), q.yw, 0);
          }
          G.visible = show;
          if (!show) { q.key = ""; G.position.set(0, -60 * H, 0); continue; }
          if (key !== q.key) { q.key = key; if (key !== "idle") q.m.play(key.split(":")[0]); }
          const B = q.m.bones;
          if (id === "bop" && key === "sit" && tau > TIME.useat + 0.4) { q.legs = (q.legs || 0) + dt * 2.6; const a = Math.sin(q.legs) * 0.34; nudge(B.foot_L, "x", -0.3 + a); nudge(B.foot_R, "x", -0.3 - a); }
          if (id === "zip") { const st = Math.sin(sec * 2.4), amt = Math.min(1, q.skate || 0); nudge(B.foot_L, "x", st * 0.26 * amt); nudge(B.foot_R, "x", -st * 0.26 * amt); nudge(B.arm_L, "x", -st * 0.22 * amt); nudge(B.arm_R, "x", st * 0.22 * amt); G.rotation.z = st * 0.06 * amt; }
        }
        // Curl herself comes down on the l, under her balloon
        if (tau >= TIME.l0) {
          walker.visible = true; balloon.visible = true;
          pos.set(LTOP.x + lX, 0, LTOP.z); lift = wantLift = LTOP.y + lY; yaw = wantYaw = -0.3 + 0.15;
          balloon.rotation.z = Math.sin(sec * 1.3) * 0.06 - (lX / U) * 0.4;
          if (tau > TIME.l1 + 0.2 && !mainSaid) { mainSaid = true; c.play("hello"); say("hello"); }
        }
        if (tau > WHOLE + 0.8) { introTick = null; done(); }
      };
    });
    onStop && onStop("word", { room: "", line: "Meet Curl, a tiny companion with a big memory." });
    await wait(2.2);

    // 3. the camera rises and turns, and her house builds itself up behind her name, outside its fence; her balloon
    // fades away as the house comes (Divya, 11 Dec: no balloon flying off)
    const bMats = new Set(); balloon.traverse((o) => { if (o.material) { o.material.transparent = true; bMats.add(o.material); } });
    house.visible = true; house.scale.y = 0.0001;
    onPhase && onPhase("house");
    { const a0 = camI.aim.clone(), a1 = new THREE.Vector3(0.3 * S, 0.3 * H, 0.2 * S), v0 = camI.view.clone(), t0 = camI.tall;
      await tween(3.6, (k) => { const e = io(k); camI.aim.lerpVectors(a0, a1, e); camI.view.lerpVectors(v0, ISO, e).normalize(); camI.tall = lerp(t0, 13 * H, e); house.scale.y = S * Math.max(0.0001, io(clamp((k - 0.15) / 0.85, 0, 1))); const f = 1 - io(clamp((k - 0.2) / 0.5, 0, 1)); for (const m of bMats) m.opacity = f; }); }
    balloon.visible = false;
    house.scale.y = S;
    onStop && onStop("home", { room: "Her house", line: "She lives in a little house on your phone." });
    target.copy(camI.aim); tall = zoomTo = camI.tall; introCam = false; follow = true; focus = camI.aim.clone();
    for (const q of crew) { q.pos.set(q.g.position.x, 0, q.g.position.z); q.lift = q.g.position.y; q.yaw = q.wantYaw = q.g.rotation.y; q.g.rotation.set(0, q.yaw, 0); q.mv = true; q.skate = 0; }
    // they hop down off her name, which stays where it is, outside the fence (Divya, 11 Dec)
    for (const q of crew) q.m.play("jump");
    c.play("jump");
    // (Divya, 11 Dec: they land in one straight line in front of her name, evenly apart, and then dance, each her own
    // way, until it is her turn to walk in)
    const LINEZ = O.z + ZL + 1.75 * S, LINEX = [-1.425, -0.475, 0.475, 1.425].map((d) => O.x + d * S);   // (closer: Divya, 11 Dec)   // C, U, R, L
    { const l0 = crew.map((q) => q.lift), p0 = crew.map((q) => q.pos.clone()), m0 = lift, mp0 = pos.clone();
      const spot = (i) => new THREE.Vector3(LINEX[i], 0, LINEZ);
      await tween(0.8, (k) => { const e = io(k); crew.forEach((q, i) => { q.pos.lerpVectors(p0[i], spot(i), e); q.lift = l0[i] * (1 - e) + Math.sin(k * Math.PI) * 0.25 * H; q.wantYaw = lerp(q.yaw, 0.35, e); }); pos.lerpVectors(mp0, spot(3), e); lift = wantLift = m0 * (1 - e) + Math.sin(k * Math.PI) * 0.25 * H; wantYaw = 0.35; }); }
    crew.forEach((q) => { q.lift = 0; }); lift = wantLift = 0;
    // each then keeps on being who she was on her name, until it is her turn to walk in (Divya, 11 Dec: not all the same
    // dance): the one in the cap, who jumped down onto the C, keeps hopping; the one in headphones, who sat in the U
    // swinging her legs, dances to her music; the skater skates little rounds on the spot; and she, with the balloon,
    // who said hello from the l, waves to us
    const party = new Set([...crew, "me"]);
    { const SKATE = { c: new THREE.Vector3(LINEX[2], 0, LINEZ + 0.28 * S), r: 0.28 * S, th: -Math.PI / 2 };
      const plays = { dash: ["hop", "excited", "hop", "idea"], bop: ["dance"], me: ["hello", "love", "giggle", "love"] }, every = { dash: 1.3, bop: 2.4, me: 2.0 };
      const next = { dash: 0, bop: 0.3, me: 0.6 }, n = { dash: 0, bop: 0, me: 0 };
      bop.m.showFace("joy", 3); say("yay", 0.7);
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
    // her name lies down flat on the grass outside the fence, face up, so it reads CURL from above (Divya, 11 Dec):
    // each letter tips over backwards on its bottom edge, and the word settles a little smaller and a step forward
    { const SMALL = 0.75, base = new THREE.Vector3(O.x, FLOOR, O.z + ZL), fwd = 0.9 * S, h0 = LET.map((L) => L.g.position.clone());
      say("wind_down", 0.5);
      await tween(1.6, (k) => {
        const e = io(k), f = lerp(1, SMALL, e), a = e * Math.PI / 2;
        LET.forEach((L, i) => {
          const half = (L.h / 2) * U * f, dd = (EX.depth / 2) * U * f, z0 = base.z + fwd * e;
          L.g.scale.setScalar(U * f); L.g.rotation.set(-a, 0, 0);
          L.g.position.set(base.x + (h0[i].x - base.x) * f, FLOOR + half * Math.cos(a) + dd * Math.sin(a), z0 - dd - half * Math.sin(a) + dd * Math.cos(a));
        });
      });
      if (sound) sound.thud(0.4, 60); }
    await wait(0.6);

    // 4. one by one, a little apart, along the garden path and in at her front door: the first opens it, it stays open
    // while they come in, and it shuts after the last. Inside, each goes straight to her own place. Nobody walks into anybody.
    const NODES = {
      OUT: [2.1, 2.5], STEPN: [2.1, 1.4], D1: [2.1, 0.8], D2: [2.1, 0.2], D3: [2.1, -0.45], E1: [1.05, -0.6], E2: [1.0, -1.22], E3: [-0.4, -1.22],
      SA: [-0.15, -2.0], SB: [-0.13, -2.6], SHELF, L1: [-2.2, -2.4], L2: [-2.2, -4.0], HW2: [-2.6, -5.5], LV: [-0.1, -3.6], LV2: [-0.6, -4.6], HC: [0, -6.0],
      HW: [-5.0, -5.9], S1: [-5.8, -5.2], S2: [-5.8, -4.3], S3: [-6.0, -3.2], DESK, B1: [-4.0, -6.0], B2: [-4.4, -7.0], B3: [-4.4, -7.8], BED,
      DR1: [1.0, -6.0], DR2: [-0.6, -6.2], DR3: [-1.0, -7.0], DRESS, HE: [4.4, -6.0], G1: [5.75, -6.3], G2: [5.75, -7.0], GYM,
      W1: [5.55, -10.0], DB: [4.85, -11.05],                                 // (clear of the water bottle at 5.95, -10.5)
      K1: [5.6, -5.0], K2: [5.95, -4.1], K3: [6.45, -2.8], KITCHEN, COOK: [5.8, -2.75], WIN1: [6.1, -1.0], WIN: [5.5, -1.25],
      KG: [3.0, -0.55], K0: [4.2, -0.95], KM: [5.8, -1.6], EV: [0.05, -1.1], KL: [4.0, -3.9],   // (KL: a lane past the island, so nobody goes through where she cooks)   // the way through, and straight down past the sofa
    };
    const EDGES = "OUT-STEPN STEPN-D1 D1-D2 D2-D3 D3-E1 E1-E2 E2-E3 E3-SA SA-SB E3-SHELF SHELF-L1 L1-L2 L2-HW2 SB-LV LV-LV2 LV2-HW2 LV2-HC HW2-HC HW2-HW HW-S1 S1-S2 S2-S3 S3-DESK HW2-B1 B1-B2 B2-B3 B3-BED HC-DR1 DR1-DR2 HC-DR2 DR2-DR3 DR3-DRESS HC-HE HE-G1 G1-G2 G2-GYM GYM-W1 W1-DB HE-K1 K1-K2 K2-K3 K3-KITCHEN K3-COOK KITCHEN-WIN1 WIN1-WIN D3-KG E1-KG KG-K0 K0-KM KM-COOK KM-WIN KM-WIN1 E1-EV EV-SB EV-E3 K0-KL KL-K1 K1-G1".split(" ").map((e) => e.split("-"));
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
    const me = { me: true, m: c, get pos() { return pos; } };
    others = () => [me, ...crew.filter((q) => q.g.visible)];
    async function crewWalk(q, pts, run = 1) {
      q.mv = true; q.m.play("walk"); q.m.mixer.timeScale = run;
      for (const p of pts) {
        const to = M(p[0], p[1]); let held = 0;
        while (q.pos.distanceTo(to) > 0.01 * H) {
          const d = to.clone().sub(q.pos), step = Math.min(d.length(), 1.15 * S * 0.0167 * run * VSPEED);
          q.wantYaw = Math.atan2(d.x, d.z);
          if (blocked(q, q.pos, d) && held < 180) { held++; await new Promise(requestAnimationFrame); continue; }   // someone just ahead: wait for her
          held = 0; q.pos.addScaledVector(d.normalize(), step); q.lift = 0; await new Promise(requestAnimationFrame);
        }
      }
      q.m.mixer.timeScale = 1; q.m.play("idle");
    }
    const walkOf = async (q, pts, run = 1) => { busyClips.delete(q); if (busyArms.get(q) === "stir") busyArms.delete(q); if (q.me) { speedK = run; await walkTo(...pts); speedK = 1; } else await crewWalk(q, pts, run); };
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
        const p = [b[0] - ((b[0] - a[0]) / l1) * r, b[1] - ((b[1] - a[1]) / l1) * r], n = [b[0] + ((c2[0] - b[0]) / l2) * r, b[1] + ((c2[1] - b[1]) / l2) * r];
        if (l1 < 1e-4 || l2 < 1e-4) { out.push(b); continue; }
        for (let k = 0; k <= 4; k++) { const t = k / 4, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * n[0], u * u * p[1] + 2 * u * t * b[1] + t * t * n[1]]); }
      }
      return out;
    };
    const go = (q, node, run = 1) => {
      const dist = toEach(node), px = q.pos.x / S, pz = q.pos.z / S;
      let start = near(q.pos), best = 1e9;
      for (const k of Object.keys(NODES)) { const d0 = Math.hypot(NODES[k][0] - px, NODES[k][1] - pz); if (d0 < 1.6 && dist[k] !== undefined && d0 + dist[k] < best) { best = d0 + dist[k]; start = k; } }
      return walkOf(q, smooth(route(start, node), q.pos), run);
    };
    const face = (q, a) => { if (q.me) wantYaw = a; else q.wantYaw = a; };
    const clip = (q, n) => (q.me ? c.play(n) : q.m.play(n));
    // what each does while she is at it, frame by frame (writing, dumbbells): set by her activity, run in introTick
    const busyArms = new Map();
    // while at a thing, a few moves in turn, so nobody just stands (Divya, 11 Dec); cleared when she moves on
    const busyClips = new Map();
    const keepBusy = (q, list, every = 2.6) => busyClips.set(q, { list, every, t: every, n: 0 });
    const bells = crew[0] && (() => { const g = []; for (let k = 0; k < 2; k++) { const d = new THREE.Group(); const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * H, 0.012 * H, 0.22 * H, 8), new THREE.MeshStandardMaterial({ color: 0x8a8f99, metalness: 0.6, roughness: 0.3 })); bar.rotation.z = E; d.add(bar); for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * H, 0.05 * H, 0.05 * H, 14), new THREE.MeshStandardMaterial({ color: 0x1c1f25, roughness: 0.6 })); w.rotation.z = E; w.position.x = sx * 0.1 * H; d.add(w); } d.visible = false; scene.add(d); g.push(d); } return g; })();
    introTick = (dt, t) => {
      const sec = t / 1000;
      for (const [q, b] of busyClips) { if ((b.t -= dt) <= 0) { b.t = b.every; clip(q, b.list[b.n++ % b.list.length]); } }
      for (const [q, kind] of busyArms) {
        const B = q.m.bones;
        if (kind === "stir") { nudge(B.arm_R, "x", -0.9 + Math.sin(sec * 5) * 0.18); nudge(B.arm_R, "z", Math.cos(sec * 5) * 0.18); }
        if (kind === "write") { nudge(B.arm_R, "x", -0.5 + Math.sin(sec * 9) * 0.12); nudge(B.arm_R, "z", Math.sin(sec * 4.5) * 0.08); }
        if (kind === "curls") {
          const a = (Math.sin(sec * 3) * 0.5 + 0.5) * 1.3;
          nudge(B.arm_L, "x", -a); nudge(B.arm_R, "x", -(1.3 - a));
          q.g.updateMatrixWorld(true);
          [B.arm_L, B.arm_R].forEach((bone, k) => { if (bone && bells) { bells[k].visible = true; bone.localToWorld(bells[k].position.set(0, (c.info.bones.arm_L || 0.07) * 1.0, 0)); bells[k].rotation.y = q.yaw; } });
        }
      }
      if (bells && ![...busyArms.values()].includes("curls")) bells.forEach((b) => (b.visible = false));
    };
    // (the gym's east wall used to be taken away for the treadmill behind it; it now stays: Divya, 11 Dec)
    const gymWall = blockers.filter((b) => b.object && !b.object.userData.model && b.x0 > 7.8 && b.z1 <= -6.9).map((b) => b.object);
    const showGymWall = (v) => gymWall.forEach((o) => (o.visible = v));

    // her places, and what she does at each
    const ACTS = {
      write: async (q) => { await go(q, "DESK"); await hopOf(q, [-6.9, -2.5], 0.5, 0.7); face(q, -E); clip(q, "sit"); busyArms.set(q, "write"); deskOn = 1; },
      pace: async (q) => { busyArms.delete(q); deskOn = 0; await hopOf(q, NODES.DESK, 0, 0.7); q.m.setFace("thinking"); for (let n = 0; n < 2; n++) await crewWalk(q, [[-5.6, -1.9], [-5.6, -4.0], [-6.0, -3.2]]); q.m.setFace(null); },
      sleep: async (q) => { await go(q, "BED"); if (q.w && q.C.wear.includes("shoes_skates")) { await q.w.show(q.C.wear.filter((id) => id !== "shoes_skates").map((id) => ({ id }))); say("pop_1", 0.4); await wait(0.4); } await hopOf(q, [-5.25, -10.3], 0.62, 0.9); face(q, 0.25); clip(q, "sleep"); },   // (skates off for bed)
      dress: async (q) => { clip(q, "idle"); await wait(0.8); await hopOf(q, NODES.BED, 0, 0.8); await go(q, "DRESS"); face(q, 0.4); clip(q, "dance");
        const looks = [["hat_capcurl", "top_merch"], ["hat_bucket", "top_tee"], ["hoodie_down"], q.C.wear]; for (const l of looks) { await q.w.show(l.map((id) => ({ id }))); say("sparkle_1", 0.4); await wait(1.6); } keepBusy(q, ["giggle", "dance", "love", "look_around"], 2.2); },
      tread: async (q) => { busyArms.delete(q); await go(q, "GYM", 1.4); await hopOf(q, TREAD, 0.19, 0.6); face(q, Math.PI); q.m.play("walk"); q.m.mixer.timeScale = 1.9; q.onTread = true; },
      bells: async (q) => { if (q.onTread) { q.m.mixer.timeScale = 1; q.onTread = false; await hopOf(q, NODES.GYM, 0, 0.6); } await go(q, "DB"); face(q, 0.5); clip(q, "idle"); busyArms.set(q, "curls"); say("hup", 0.5); },
      cook: async (q) => { await go(q, "COOK"); face(q, -E + 0.8); clip(q, "talk"); busyArms.set(q, "stir"); keepBusy(q, ["talk", "nod", "tail_wag", "think"], 2.4); },
      window: async (q) => { await go(q, "WIN"); face(q, 0.1); clip(q, "look_around"); rainWant = 1; keepBusy(q, ["look_around", "surprised", "listen", "look_around", "love"], 2.4); },
      // (Divya, 11 Dec: she stops clear of the sofa, faces it, and hops up first and then across onto its seat, never into it)
      tv: async (q) => { rainWant = 0; await go(q, "SB"); face(q, E); await wait(0.35);
        clip(q, "jump"); busyClips.delete(q);
        const from = q.me ? pos.clone() : q.pos.clone(), dest = M(SOFA[0], SOFA[1]), up = 0.42 * S;
        await tween(0.9, (k) => { const h = io(clamp((k - 0.2) / 0.8, 0, 1)), l = up * io(Math.min(1, k / 0.6)) + Math.sin(k * Math.PI) * 0.22 * S;
          if (q.me) { pos.lerpVectors(from, dest, h); lift = wantLift = l; } else { q.pos.lerpVectors(from, dest, h); q.lift = l; } });
        if (q.me) lift = wantLift = up; else q.lift = up;
        face(q, -E + 0.95); clip(q, "sit"); tvOn = 1; },
    };
    const [dash2, bop2, zip2] = crew;
    zoomTo = 10.5 * H; focus = M(0.6, 1.2);
    doorHold = false;
    const FIRST = [[me, "cook"], [zip2, "sleep"], [bop2, "write"], [dash2, "tread"]];   // (nearest the gate first: L, r, u, c)
    await Promise.all(FIRST.map(([q, act], i) => (async () => {
      await wait(i * 2.8);
      party.delete(q.me ? "me" : q);
      { const x0 = q.pos.x / S, z0 = q.pos.z / S, bend = [];                 // (Divya, 11 Dec: turn and go, not a 90-degree corner)
        for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t; bend.push([u * u * x0 + 2 * u * t * 2.1 + t * t * 2.1, u * u * z0 + 2 * u * t * (z0 + 0.25) + t * t * 9.4]); }
        await walkOf(q, bend); }
      await walkOf(q, [[2.1, 7.6], [2.1, 5.0], NODES.OUT, NODES.STEPN, NODES.D1, NODES.D2]);
      if (i === 0) doorHold = true;                                         // the first of them opens it
      await walkOf(q, [NODES.D3]);
      if (i === FIRST.length - 1) wait(1).then(() => { doorHold = false; say("plop", 0.5); });   // and it shuts after the last
      await ACTS[act](q);
    })()));
    // 5. the camera calls on each, one by one; and while it does, only she moves on to her next thing
    const visit = async (where, z, key, room, line, then, secs = 4) => { focus = M(...where); zoomTo = z * H; onStop && onStop(key, { room, line }); await wait(secs * 0.5); if (then) await then(); await wait(secs * 0.5); };
    await visit([-6.4, -2.9], 6.5, "desk", "Study", "Tell her about your day, your people and your plans, and she keeps it.", () => ACTS.pace(bop2), 4);
    ACTS.write(bop2);
    await visit([-3.6, -9.6], 7.5, "bed", "Bedroom", "She lives in a little house on your phone.", () => ACTS.dress(zip2), 4);
    await visit([5.2, -9.6], 6.5, "gym", "Gym", "Switch on Apple Health and she notices your sleep, steps, resting heart rate and workouts.", () => ACTS.bells(dash2), 5);
    await visit([5.6, -2.0], 6.5, "kitchen", "Kitchen", "Next time you talk, she picks up right where you left off.", null, 3);
    focus = M(5.6, -1.0); await ACTS.window(me);
    onStop && onStop("rain", { room: "Kitchen", line: "When it rains or snows where you are, it can rain or snow at her place too." });
    await wait(5);
    // 6. last: she goes to the living room, sits down to her TV; the camera goes into the TV, and on through it to the app's
    // own page (Divya, 11 Dec: no film)
    focus = null;
    await ACTS.tv(me);
    onStop && onStop("tv", { room: "Living room", line: "She wanders her house, watches TV and sleeps at night." });
    zoomTo = 6.2 * H; lookTo = P(-3.2, -2.5);
    await wait(3.2);
    introCam = true;
    onPhase && onPhase("tvin");
    // the camera goes on until the TV's light covers the whole window (its frame gone past the edges)
    const fitTV = Math.min(0.74 * S, (1.36 * S) / Math.max(0.5, canvas.clientWidth / Math.max(1, canvas.clientHeight))) * 0.9;
    const TVC = new THREE.Vector3(-3.085 * S, 1.075 * S, -2.5 * S), FROMX = new THREE.Vector3(1, 0, 0);
    camI.aim.copy(target); camI.view.copy(view); camI.tall = tall; camI.near = 0.03;
    { const a0 = camI.aim.clone(), v0 = camI.view.clone(), t0 = camI.tall;
      await tween(3.2, (k) => { const e = io(k); camI.aim.lerpVectors(a0, TVC, e); camI.view.lerpVectors(v0, FROMX, e).normalize(); camI.tall = lerp(t0, fitTV, e * e); if (tvFlat) tvFlat.material.opacity = io(clamp((k - 0.55) / 0.4, 0, 1)); camI.near = 0.03 + Math.max(0, 12 - (6.4 * S) * (1 - e) - 1.2 * S) * clamp((k - 0.25) / 0.3, 0, 1); }); }
    onPhase && (await onPhase("film"));
    { const a0 = camI.aim.clone(), v0 = camI.view.clone(), t0 = camI.tall, n0 = camI.near;
      await tween(2.6, (k) => { const e = io(k); camI.aim.lerpVectors(a0, target, e); camI.view.lerpVectors(v0, ISO, e).normalize(); camI.tall = lerp(t0, 10 * H, e); camI.near = lerp(n0, 0.03, Math.min(1, k * 3)); }); }
    introCam = false; tall = zoomTo = 10 * H; lookTo = null; focus = M(-0.5, -5.0);
    // 7. and from now on each keeps busy, one at a time: write and pace; sleep and dress; treadmill and dumbbells
    const TURNS = [[bop2, ["pace", "write"]], [zip2, ["dress", "sleep"]], [dash2, ["tread", "bells"]]];
    const step = TURNS.map(() => 0);
    for (let n = 0; ; n++) {
      const k = n % TURNS.length, [q, acts] = TURNS[k];
      await wait(7);
      const act = acts[step[k]++ % acts.length];
      await ACTS[act](q);
    }
  }
  return { c, stage, speed: (v) => { VSPEED = Math.max(1, Math.min(3, v)); }, stop: () => { halted = true; } };
}
