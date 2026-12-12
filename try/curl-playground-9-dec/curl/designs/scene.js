/* Curl's site as one white room in 3D, second take (Divya, 10 Dec 2026, fifth round: "I like the second one ... the
   walking space is high ... each letter of CURL to come one by one, landing, as we planned before, then the movement
   towards the video ... I don't like the walking 3D Curl: from the video on, make something different").
   - Her name is brought in, a letter each: the c rolls in, the u drops, the r slides in, the l drops; one of her
     lands on a letter after each, dressed her own way, and Curl pops up in front. Then they take turns performing.
   - Scroll: the camera travels to a big screen where her film plays (she sits on its top).
   - Then the app's screens, in one place, with no walking. Three ways (`gallery`):
       "ring": all twelve phones stand in a ring that turns, bringing each to the front;
       "deck": they wait in a line going back into the room; each comes to the front and leaves to the side, and
               she leans out from behind the front one, in new clothes for each part;
       "flip": three phones stand in a row and turn about like signs to show the next part's screens.
   Her model, moves and faces are her own code (../3d/curl/, unchanged); what she wears is J's (../wear/). */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { Companion, Stage } from "../3d/curl/companion.js";
import { Wardrobe } from "../wear/wear.js";
import { LETTERS, SEAT as U_SEAT, WIDE as WORD_W } from "./curlword.js";   // her name in DM Sans Bold (Divya, 11 Dec)
import { lighten, prepper, floats } from "./lighter.js?v=3";

const FOLDER = new URL("../3d/curl/", import.meta.url).href, WEAR = new URL("../wear/", import.meta.url).href;
const rad = (d) => (d * Math.PI) / 180, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t), outCubic = (t) => 1 - Math.pow(1 - t, 3);
const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };
const json = (url) => fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
const LOOP = { dance: 2.8, excited: 2, talk: 2.4, listen: 2.4, look_around: 2.4, think: 2.4, giggle: 1.6 };
const WEARS = { talk: ["headphones_black"], day: ["hat_capcurl", "top_merch"], memory: [], map: ["hat_bucket", "top_tee"], import: ["hat_capback", "top_varsity"], life: ["hoodie_down"], replies: [] };
const DOES = { talk: ["talk", 2.6], day: ["excited", 2.2], memory: ["think", 2.6], map: ["look_around", 2.6], import: ["idea"], life: ["dance", 3], replies: ["listen", 2.6] };

function rounded(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
const box = (x, y, w, h) => { const s = new THREE.Shape(); s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.closePath(); return s; };
const arc = (cx, cy, ro, ri, a0, a1) => { const s = new THREE.Shape(); s.absarc(cx, cy, ro, a0, a1, false); s.absarc(cx, cy, ri, a1, a0, true); s.closePath(); return s; };
const flatUV = (geo, w, h) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return geo; };

export async function startScene({ canvas, sections, shots, parts, film, gallery = "ring", onPhone, onShot, sound = null, foot = null, onLanded = null, skip = false, easeScroll = false, paused = null, mark = null }) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const [buf, info, faces, marks] = await Promise.all([fetch(FOLDER + "companion.glb").then((r) => r.arrayBuffer()), json(FOLDER + "companion.json"), json(FOLDER + "faces.json"), json(FOLDER + "marks.json")]);
  const make = async (voice = null) => new Companion(await loader.parseAsync(buf.slice(0), FOLDER), info, faces, marks, voice, FOLDER);
  const QUIET = ["servo_up", "servo_down", "servo_tick", "snore"];
  // (option 2, 12 Dec, very last: "some lag". This part is made ready while her house plays: its heavy first steps one
  // to a frame, so none of them holds her house still for long; and, as there, a new surface's first drawing does not
  // stop to ask the graphics chip for its notes on it, which it waited for)
  const beat = () => new Promise((r) => requestAnimationFrame(() => r()));
  const c = await make(sound && sound.voice(1, QUIET));
  if (easeScroll) await beat();
  const stage = new Stage(canvas, { background: "white", controls: false });
  if (easeScroll) { stage.renderer.debug.checkShaderErrors = false; stage.renderer.capabilities.getMaxAnisotropy(); }   // (asked once now, while nothing else is waiting on it)
  stage._place = () => {};
  if (easeScroll) await beat();
  stage.add(c);
  if (easeScroll) await beat();
  const H = c.height, cam = stage.camera, scene = stage.scene;
  const ahead = easeScroll ? prepper(stage, cam) : null;                   // (option 2: each surface worked out ahead, its pictures handed over one a frame: lighter.js)
  const passesP = ahead ? ahead.prepPasses() : null;
  let preps = 0;                                                          // (option 2: how many are being worked out just now, which, while this part is out of sight, it waits for before drawing)
  const prepNow = (o) => { if (!ahead) return; preps++; ahead.prep(o).then(() => { preps--; }); };
  cam.fov = 30; cam.far = 90 * H; cam.near = 0.2 * H;
  stage.final.uniforms.uHaze.value = 0.2;
  const walker = new THREE.Group(), turn = new THREE.Group();
  walker.add(turn); turn.add(c.root); scene.add(walker);
  const wardrobe = new Wardrobe(c, WEAR);
  const sun = scene.children.find((o) => o.isDirectionalLight);
  if (easeScroll) sun.shadow.blurSamples = 8;                               // (option 2: a lighter soft shadow, the same look, steady frames on an ordinary laptop)
  Object.assign(sun.shadow.camera, { left: -5.5 * H, right: 5.5 * H, top: 5.5 * H, bottom: -5.5 * H, far: 16 * H });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 9;
  if (easeScroll) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4.5; }   // (option 2: the same soft shadow from a quarter of the work: a third of every frame on an ordinary laptop)
  stage.floor.material.opacity = 0.2;
  const ink = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.4, metalness: 0.05 });
  const shell = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.35, metalness: 0.3 });
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });

  // ---------------------------------------------------------------- her name: four solid letters, each brought in
  // (Divya, 10 Dec: "the C's landing is perfect: I want its Curl to come with it, kicking it from the corner, walking,
  // and jumping on it. The L can have the balloon landing, slow. The r can have the skating Curl. The U can have the
  // music Curl sitting in its bottom, shaking her legs, vibing to her music. And make every landing a proper one: it
  // feels like a fast fall.") So nothing drops any more: the c is kicked and rolls, the u is let down gently with her
  // sitting in it, the r glides in beside the skater, and the l floats down under Curl's balloon.
  const FLOOR = gallery === "deck" ? 0 : -0.06 * H;
  const U = 1.55 * H, EX = { depth: 0.36, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 4, curveSegments: 40 };
  const WIDE = WORD_W, ZL = -0.5 * H;
  const LET = LETTERS.map((L) => ({ x: L.x, w: L.w, h: L.h, shapes: L.c.map((c) => new THREE.Shape(Array.from({ length: c.length / 2 }, (_, n) => new THREE.Vector2(c[2 * n], c[2 * n + 1])))) }));
  const word = new THREE.Group();
  for (const L of LET) {
    const g = new THREE.Group(), p = new THREE.Group();
    for (const sh of L.shapes) { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, EX), ink); m.castShadow = true; m.position.set(-L.w / 2, -L.h / 2, -EX.depth / 2); p.add(m); }
    g.add(p); g.scale.setScalar(U);
    L.home = new THREE.Vector3((L.x + L.w / 2 - WIDE / 2) * U, (L.h / 2) * U + FLOOR, ZL);
    L.g = g; L.p = p;
    word.add(g);
  }
  scene.add(word);
  const [LC, LU, LR, LL] = LET;
  // one flows into the next: the u is on its way before the first of them is up on the c, the r before the u's is seated, the l as the r settles
  const TIME = { c0: 0.2, c1: 3.2, cwalk: 4.9, up: 5.8, u0: 3.6, u1: 6.3, ubehind: 7.1, useat: 7.9, r0: 6.6, r1: 9.4, l0: 9.0, l1: 12.8 }, WHOLE = 13.2, CX0 = -4.4 * U, UX0 = 4.4 * U;
  const TOPC = new THREE.Vector3(LC.home.x, LC.home.y + (LC.h / 2 + 0.02) * U, ZL);
  // her seat in the u: at the front of its cup, as on a swing, so that her legs hang out over its front and swing there
  const SEAT = new THREE.Vector3(LU.home.x, FLOOR + (U_SEAT + 0.04) * U, ZL + 0.5 * H)   /* (her arms in front of the u's sides, not in them) */, UFRONT = new THREE.Vector3(LU.home.x, FLOOR, ZL + 1.05 * H);
  const FSPOT = new THREE.Vector3(13 * H - 2.15 * H, FLOOR, 0.95 * H);        // where the skater stands by the film's screen
  const RINK = new THREE.Vector3(LR.home.x - 0.3 * U, FLOOR, ZL + 1.0 * H), RIN = new THREE.Vector3(LR.home.x, FLOOR, ZL + 1.0 * H), LTOP = new THREE.Vector3(LL.home.x, LL.home.y + (LL.h / 2 + 0.025) * U, ZL);
  const CAST = [
    { id: "dash", wear: ["top_varsity"], face: "pleased", yaw: 0.25, acts: ["nod", "giggle", "look_around"] },
    { id: "bop", wear: ["headphones_black"], face: "joy", yaw: 0.05, acts: [] },
    { id: "zip", wear: ["headband_curl", "shoes_skates"], face: "excited", yaw: -0.2, acts: [] },
  ];
  // The skater's shoes: the pair drawn for the playground page, which Divya chose there (a dark boot with a dark
  // cuff, a toe cap, a strap and four big wheels in a neon pink-red, pale hubs, a toe stop), each tied to one of her
  // foot bones so that it moves with her foot. J's own skates (wear/shoes_skates) are too small to be seen at her
  // size here. Returns how far she is lifted by the wheels under her.
  function skates(m) {
    const BIG = 1.5, R = 0.0115, LIFT = 0.022 * BIG;
    let skel = null;
    m.root.traverse((o) => { if (!skel && o.isSkinnedMesh && o.skeleton) skel = o.skeleton; });
    if (!skel) return 0;
    const paint = (color, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.45, ...more });
    const pale = paint(0xf4f7f9), dark = paint(0x15181d, { roughness: 0.7 }), hers = paint(0xff3d6e, { roughness: 0.35, emissive: 0xff2a5c, emissiveIntensity: 0.4 });
    const wheelG = new THREE.CylinderGeometry(R, R, 0.009, 24), hubG = new THREE.CylinderGeometry(R * 0.45, R * 0.45, 0.0098, 16), truckG = new THREE.BoxGeometry(0.02, 0.006, 0.006);
    wheelG.rotateZ(Math.PI / 2); hubG.rotateZ(Math.PI / 2);
    const plateG = new THREE.BoxGeometry(0.021, 0.004, 0.054), ballG = new THREE.SphereGeometry(1, 24, 16), cuffG = new THREE.CylinderGeometry(0.0138, 0.0125, 0.02, 20);
    const strapG = new THREE.BoxGeometry(0.032, 0.0055, 0.009), stopG = new THREE.CylinderGeometry(0.0045, 0.0055, 0.007, 14);
    let worn = 0;
    for (const [name, sx] of [["foot_L", 1], ["foot_R", -1]]) {
      const bone = m.bones[name], bi = skel.bones.indexOf(bone);
      if (!bone || bi < 0) continue;
      const g = new THREE.Group(), put = (geo, mat, x, y, z, scale = null, rx = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (scale) o.scale.set(...scale); o.rotation.x = rx; o.frustumCulled = false; o.castShadow = true; g.add(o); };
      for (const z of [-0.016, 0.02]) { put(truckG, dark, 0, R, z); for (const x of [-0.0125, 0.0125]) { put(wheelG, hers, x, R, z); put(hubG, pale, x, R, z); } }
      put(plateG, dark, 0, 2 * R + 0.001, 0.002);
      put(ballG, dark, 0, 0.036, 0.003, [0.0155, 0.0125, 0.03]);
      put(ballG, hers, 0, 0.0335, 0.022, [0.0138, 0.0095, 0.0125]);
      put(cuffG, dark, 0, 0.052, -0.008);
      put(strapG, hers, 0, 0.0465, 0.005, null, -0.5);
      put(stopG, hers, 0, 0.012, 0.036, null, 0.5);
      g.scale.setScalar(BIG);
      g.position.set(sx * 0.0414 * 1.12, -LIFT, 0.003);
      g.updateMatrix();
      g.matrix.premultiply(skel.boneInverses[bi]);
      g.matrix.decompose(g.position, g.quaternion, g.scale);
      bone.add(g);
      worn++;
    }
    return worn ? LIFT * m.root.scale.y : 0;
  }
  function nudge(bone, axis, by) {
    if (!bone) return;
    const u = bone.userData.nudge || (bone.userData.nudge = {}), was = u[axis] || { set: NaN, by: 0 };
    const base = bone.rotation[axis] === was.set ? was.set - was.by : bone.rotation[axis];   // untouched since last frame: take last frame's nudge off
    bone.rotation[axis] = base + by;
    u[axis] = { set: bone.rotation[axis], by };
  }
  const cast = [];
  const castReady = (async () => {
    for (const C of CAST) {
      try {
        const m = await make(sound && sound.voice(0.75, QUIET));
        m.face.cache = c.face.cache; m.camera = cam;
        if (m.screen) { m.screen.material.envMap = stage.glassSky; m.screen.material.needsUpdate = true; }
        const g = new THREE.Group();
        g.add(m.root); g.visible = false;
        scene.add(g, m.marks.group);
        const w = new Wardrobe(m, WEAR);
        await w.show(C.wear.map((id) => ({ id })));
        if (faces.faces[C.face]) m.kept = C.face;
        { const u = m.body && m.body.material.userData.uniforms; if (u && u.uRim) u.uRim.value.set(u.uRim.value.x * 1.7, u.uRim.value.y * 0.5); }
        const lift = 0;                                                  // (the pair drawn here, skates(), is not used: Divya, 10 Dec, "the old skating shoes were good")
        if (C.id === "zip") g.rotation.order = "YXZ";                   // her lean and her sway are her own, whichever way she is turned
        if (ahead) { await Promise.all([ahead.prep(g), ahead.prep(m.marks.group)]); ahead.upload(g); }   // (option 2: worked out before she is first drawn: see ready, below)
        cast.push({ m, g, w, C, n: 0, key: "", pulse: 0, lift });
      } catch (e) { console.warn("one of the three stays away:", e); }
    }
  })();
  // Curl's balloon: she comes down on the l under it, and keeps it while she stands there
  const balloon = new THREE.Group(), bits = [];
  let string = null;
  const KNOT = new THREE.Vector3(0.34 * H, 1.42 * H, -0.24 * H);        // (her other side now: Divya, 10 Dec, "carried in the opposite hand")
  { const blue = new THREE.MeshStandardMaterial({ color: 0x19c4ee, roughness: 0.25, emissive: 0x0a6f92, emissiveIntensity: 0.3 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.25 * H, 32, 24), blue);
    b.scale.y = 1.15; b.position.set(KNOT.x, KNOT.y + 0.31 * H, KNOT.z); b.castShadow = true; balloon.userData.ball = b;
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.04 * H, 0.06 * H, 12), blue); knot.position.set(KNOT.x, KNOT.y + 0.015 * H, KNOT.z);
    // its string: from her right hand, behind her, up to its knot (Divya, 10 Dec: "tied to its right hand, backside"); drawn anew each frame, since her hand moves
    string = new THREE.Mesh(new THREE.CylinderGeometry(0.007 * H, 0.007 * H, 1, 6), new THREE.MeshBasicMaterial({ color: 0x7d808a }));
    balloon.add(b, knot, string); walker.add(balloon);
    for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 * H, 8, 6), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x8ff2ff : 0xffffff })); m.visible = false; const a = (i / 14) * Math.PI * 2 + ((i * 37) % 10) * 0.04; m.userData.v = new THREE.Vector3(Math.cos(a), Math.sin(a), ((i % 5) - 2) * 0.2).multiplyScalar(H * (0.9 + ((i * 53) % 8) * 0.09)); scene.add(m); bits.push(m); } }

  if (easeScroll) await beat();
  // ---------------------------------------------------------------- the film's screen
  const FX = 13 * H, FW = 5.0 * H, FH = (FW * 9) / 16, FY = FH / 2 + 0.22 * H;
  const filmG = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.ExtrudeGeometry(rounded(FW + 0.16 * H, FH + 0.16 * H, 0.16 * H), { depth: 0.08 * H, bevelEnabled: true, bevelSize: 0.02 * H, bevelThickness: 0.02 * H, bevelSegments: 3, curveSegments: 12 }), shell);
  rim.castShadow = true; rim.position.z = -0.1 * H;
  const tex = new THREE.TextureLoader();
  const poster = film.poster ? tex.load(film.poster) : null; if (poster) poster.colorSpace = THREE.SRGBColorSpace;   // (no film now: Divya, 11 Dec)
  const vmap = new THREE.VideoTexture(film); vmap.colorSpace = THREE.SRGBColorSpace;
  const filmScreen = new THREE.Mesh(flatUV(new THREE.ShapeGeometry(rounded(FW, FH, 0.1 * H), 12), FW, FH), new THREE.MeshBasicMaterial({ map: poster, toneMapped: false }));
  filmScreen.position.z = 0.012 * H;
  filmG.add(rim, filmScreen);
  filmG.position.set(FX + 0.6 * H, FY, -0.2 * H);
  scene.add(filmG);
  const ON_FILM = new THREE.Vector3(FX + 0.6 * H + FW * 0.3, FY + FH / 2 + 0.1 * H, -0.2 * H);

  // ---------------------------------------------------------------- the app's screens
  const GX = sections.some((q) => q.kind === "film") ? FX + 10.5 * H : FX;   // (no film now, Divya 11 Dec: the phones stand where its screen stood, so nothing empty goes by)
  const PW = 0.9 * H, PH = PW * (1305 / 600), PD = 0.05 * H, PR = 0.13 * H, PY = PH / 2 + 0.07 * H;
  const bodyGeo = new THREE.ExtrudeGeometry(rounded(PW, PH, PR), { depth: PD, bevelEnabled: true, bevelSize: PD * 0.3, bevelThickness: PD * 0.3, bevelSegments: 4, curveSegments: 16 });
  bodyGeo.translate(0, 0, -PD / 2);
  const SW = PW * 0.95, SH = PH * 0.976;
  const screenGeo = flatUV(new THREE.ShapeGeometry(rounded(SW, SH, PR * 0.8), 16), SW, SH);
  let screensIn = 0;                                                    // (option 2: how many of the screens' pictures have come)
  const phones = shots.map((s, i) => {
    const g = new THREE.Group(), body = new THREE.Mesh(bodyGeo, gallery === "slide" ? shell.clone() : shell);   // (option 2: its own, so it can fade)
    body.castShadow = true;
    const map = tex.load(s.src, () => { if (ahead) ahead.uploadTexture(map); if (gallery === "slide" && ++screensIn === shots.length) setTimeout(() => { if (paused && paused()) { if (easeScroll) warmWanted = true; else warmPhones(); } }, 300); }); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;   // (once all have come: each drawn once, unseen; see warmPhones)
    const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    screen.position.z = PD / 2 + PD * 0.3 + 0.0006;
    g.add(body, screen); g.visible = false;
    scene.add(g);
    const it = { g, body, screen, i, hot: 0, phase: i * 1.7 };
    body.userData.item = it;
    return it;
  });
  const partOf = shots.map((s) => s.part), firstOf = {}, countOf = {};
  shots.forEach((s, i) => { if (!(s.part in firstOf)) firstOf[s.part] = i; countOf[s.part] = (countOf[s.part] || 0) + 1; });
  // where she stands beside them (ring, flip): on a low round step
  const SPOT = gallery === "deck" ? new THREE.Vector3(GX + 0.75 * H + PW / 2 + 0.2 * H, 0, 0.3 * H) : new THREE.Vector3(GX - (gallery === "ring" ? 0.55 : 1.4) * H, 0, (gallery === "ring" ? 0.7 : 0.75) * H);
  let stepMesh = null;
  if (gallery !== "deck") { const st = stepMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.62 * H, 0.66 * H, 0.06 * H, 64), white); st.position.set(SPOT.x, -0.03 * H + 0.001, SPOT.z); st.castShadow = true; scene.add(st); stage.floor.position.y = -0.06 * H; }

  if (easeScroll) await beat();
  // ---------------------------------------------------------------- where the camera stands for each part of the page
  const hasFilm = sections.some((q) => q.kind === "film");
  const gi0 = sections.findIndex((s) => s.kind === "shot" || s.kind === "part"), gN = sections.filter((s) => s.kind === "shot" || s.kind === "part").length;
  const GCAM = { ring: [GX + 0.75 * H, 1.06 * H, 5.9, 0.15], deck: [GX + 0.55 * H, 1.06 * H, 6.0, 0.15], flip: [GX + 0.2 * H, 1.04 * H, 6.9, 0.13], slide: [GX + 0.2 * H, 1.04 * H, 6.9, 0.13] }[gallery];
  // (each: where the camera looks, how high, how far, round, up, how far right the scene sits in the window; and since
  // 12 Dec, how wide a thing it must hold, in her heights (as before: what a window 1.7 times as wide as high holds), and
  // how far down the window the scene sits. Made again when the window changes shape.)
  const NEN_X = SPOT.x + 1.55 * H;                                       // (option 2: where Nenai stands, on her page, beside her)
  let stops = [];
  const makeStops = () => {
    const asp = (canvas.clientWidth || 1) / (canvas.clientHeight || 1), ph = asp < 1, side = asp >= 1 && (canvas.clientWidth || 0) > 760;
    stops = sections.map((s, i) => {
      const st = (x, y, d, az, el, sh, w = 0, vy = 0) => [x, y, d, az, el, sh, w || 0.911 * d, vy];
      if (s.kind === "top") return st(0, 1.62 * H, 11.8, 10, 6, 0);
      if (s.kind === "who") return st(RINK.x + 0.2 * H, 0.66 * H, 5.6, 16, 6, 0.24);
      if (s.kind === "film") return st(FX + 0.15 * H, 1.78 * H, 9.6, 7, 3, 0.12);
      if (s.kind === "know") return st(SPOT.x, 0.6 * H, 4.8, 18, 5, 0.22);
      if (s.kind === "about") return st(SPOT.x, 0.6 * H, 4.8, -18, 5, 0.22);   // (from option 2: her first words, after the screens)
      if (s.kind === "hero") return st(SPOT.x, 0.56 * H, 5.9, 0, 4, 0, 1.9, ph ? 0.02 : -0.03);   // (option 2, 12 Dec: straight on her, in the middle)
      if (s.kind === "nenai") return side ? st((SPOT.x + NEN_X) / 2, 0.58 * H, 6.6, 0, 5, 0.22, 5.0, 0.04)   // (a wide window: the two of them at the right, the words at the left)
        : st((SPOT.x + NEN_X) / 2, 0.58 * H, 6.6, 0, 5, 0, 3.5, ph ? 0.15 : 0.17);                          // (else below the words)
      if (s.kind === "last") return gallery === "slide" ? st(SPOT.x + 0.12 * H, 0.8 * H, 4.95, -10, 2, 0.3) : st(SPOT.x, 0.8 * H, 4.0, -10, 2, 0.3);   // (option 2, 12 Dec, night: she has hopped off her step, a little nearer)
      return st(GCAM[0], GCAM[1], GCAM[2], ((i - gi0) % 2 ? 4 : -4), 4, GCAM[3]);
    });
  };
  makeStops(); addEventListener("resize", makeStops);

  if (easeScroll) await beat();
  // ---------------------------------------------------------------- option 2's last pages (Divya, 12 Dec, later)
  // Her first words: the whole window, she in the middle with a soft light behind her, turning to follow you. Nenai:
  // "show Curl and Nenai shaking hands, a character each". Nenai is a little filing cabinet with eyes, as ANITA's drawing
  // of Nenai has it: dark, its front edged in a light line, Nenai's mark on its brow, a drawer of memory cards, stubby
  // arms and feet. It stands beside her on its page only: it waves to her, opens its drawer and sends her a card, and she
  // catches it, hearts for eyes (as the page comes, and at a tap on either of them). A line joins them, a link on it.
  const heroAt = sections.findIndex((q) => q.kind === "hero"), nenAt = sections.findIndex((q) => q.kind === "nenai");
  let heroW = 0, nenW = 0, nenHover = false, hs = -1, hsSaid = false, heroIdle = 0;
  const canvasTex = (w, h, draw) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d"), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const SPECTRUM = [[0, "#FFB15C"], [0.3, "#FF4F9A"], [0.68, "#8A6CFF"], [1, "#3FE0FF"]];
  let halo = null;
  if (heroAt >= 0) {
    const tex = canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(0,167,214,0.34)"); g.addColorStop(0.5, "rgba(0,167,214,0.13)"); g.addColorStop(1, "rgba(0,167,214,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    halo = new THREE.Mesh(new THREE.PlaneGeometry(3.1 * H, 3.1 * H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false }));
    halo.position.set(SPOT.x, 0.55 * H, SPOT.z - 0.85 * H); halo.renderOrder = -1; halo.visible = false; scene.add(halo);
  }
  let nen = null;
  if (nenAt >= 0) {
    const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.visible = false; scene.add(g);
    const dark = new THREE.MeshStandardMaterial({ color: 0x1a1a21, roughness: 0.36, metalness: 0.12 }), deep = new THREE.MeshStandardMaterial({ color: 0x0d0d11, roughness: 0.6 });
    const plate = new THREE.MeshStandardMaterial({ color: 0x24242d, roughness: 0.4, metalness: 0.1 }), light = new THREE.MeshStandardMaterial({ color: 0xcfcdd8, roughness: 0.35 });
    const edge = new THREE.LineBasicMaterial({ color: 0xb9b8c4 });
    const Wc = 0.66 * H, Hc = 0.72 * H, Dc = 0.5 * H, Rc = 0.11 * H, base = 0.07 * H, bev = 0.035 * H, front = Dc / 2;
    const rr = (w, h, r) => { const sh = new THREE.Shape(), x = -w / 2, y = -h / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; };
    const loop = (w, h, r, x, y, z) => { const L = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(rr(w, h, r).getPoints(10).map((p) => new THREE.Vector3(p.x + x, p.y + y, z))), edge); return L; };
    const cabG = new THREE.ExtrudeGeometry(rr(Wc - 2 * bev, Hc - 2 * bev, Rc - bev), { depth: Dc - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 4, curveSegments: 10 });
    cabG.translate(0, base + Hc / 2, -(Dc - 2 * bev) / 2);
    const cab = new THREE.Mesh(cabG, dark); cab.castShadow = true; body.add(cab);
    body.add(loop(Wc - 2 * bev, Hc - 2 * bev, Rc - bev, 0, base + Hc / 2, front + 0.002 * H));   // (its front, edged in a light line)
    // its brow: Nenai's mark and name
    const markT = canvasTex(512, 160, (x) => {
      const bd = (mark && mark.beads) || [], gr = x.createLinearGradient(20, 10, 150, 150); gr.addColorStop(0, "#FFB15C"); gr.addColorStop(1, "#FF4F9A");
      x.save(); x.translate(4, -4); x.scale(0.95, 0.95); x.fillStyle = gr;
      for (const [cx, cy, r] of bd) { x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); }
      if (mark && mark.path) x.fill(new Path2D(mark.path));
      x.restore(); x.fillStyle = "#E4E3EA"; x.font = "600 96px 'DM Sans', 'Avenir Next', Helvetica, Arial, sans-serif"; x.textBaseline = "middle"; x.fillText("nenai", 168, 84);
    });
    const brow = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * H, 0.1125 * H), new THREE.MeshBasicMaterial({ map: markT, transparent: true, toneMapped: false }));
    brow.position.set(0, base + Hc * 0.855, front + 0.004 * H); body.add(brow);
    // its face: a dark pane with two eyes
    const pane = new THREE.Mesh(new THREE.ShapeGeometry(rr(0.46 * H, 0.2 * H, 0.06 * H), 6), deep); pane.position.set(0, base + Hc * 0.63, front + 0.003 * H); body.add(pane);
    body.add(loop(0.46 * H, 0.2 * H, 0.06 * H, 0, base + Hc * 0.63, front + 0.005 * H));
    const eyeM = new THREE.MeshBasicMaterial({ color: 0xf4f3ee, toneMapped: false }), eyes = [-1, 1].map((sd) => { const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.03 * H, 0.04 * H, 4, 10), eyeM); e.position.set(sd * 0.095 * H, base + Hc * 0.63, front + 0.03 * H); body.add(e); return e; });
    // its drawer, with three memory cards standing in it, in Nenai's colours
    const dr = new THREE.Group(); dr.position.set(0, base + Hc * 0.25, front - 0.02 * H); body.add(dr);
    const df = new THREE.Mesh(new THREE.BoxGeometry(0.5 * H, 0.2 * H, 0.04 * H), plate); df.castShadow = true; dr.add(df);
    dr.add(loop(0.5 * H, 0.2 * H, 0.03 * H, 0, 0, 0.021 * H));
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.13 * H, 0.024 * H, 0.03 * H), light); handle.position.set(0, 0.035 * H, 0.03 * H); dr.add(handle);
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.46 * H, 0.02 * H, 0.34 * H), deep); tray.position.set(0, -0.09 * H, -0.19 * H); dr.add(tray);
    const cardT = canvasTex(256, 96, (x, w, h) => { const gr = x.createLinearGradient(0, 0, w, 0); SPECTRUM.forEach(([o, cc]) => gr.addColorStop(o, cc)); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(10,10,12,.55)"; for (let k = 0; k < 3; k++) x.fillRect(18, 22 + k * 20, w * (0.75 - k * 0.18), 7); });
    const cardM = new THREE.MeshBasicMaterial({ map: cardT, side: THREE.DoubleSide, toneMapped: false });
    const cards = [-0.06, -0.12, -0.18].map((z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36 * H, 0.135 * H), cardM); m.position.set((k - 1) * 0.012 * H, 0.0, z * H); m.rotation.x = -0.08; dr.add(m); return m; });
    const fly = new THREE.Mesh(new THREE.PlaneGeometry(0.24 * H, 0.09 * H), cardM); fly.visible = false; scene.add(fly);
    // stubby arms and feet
    const arms = [-1, 1].map((sd) => { const pv = new THREE.Group(); pv.position.set(sd * (Wc / 2 + 0.012 * H), base + Hc * 0.56, 0); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.05 * H, 0.12 * H, 4, 10), dark); a.position.y = -0.1 * H; a.castShadow = true; pv.add(a); body.add(pv); return pv; });
    [-1, 1].forEach((sd) => { const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * H, 0.08 * H, base, 20), deep); ft.position.set(sd * 0.16 * H, base / 2, 0.03 * H); ft.castShadow = true; g.add(ft); });
    g.position.set(NEN_X, 0, SPOT.z); g.rotation.y = -0.38;
    nen = { g, body, eyes, dr, cards, arms, fly, front, base, Hc, appear: 0, blink: 2.5, open: 0 };
  }
  const arcSvg = nenAt >= 0 ? sections[nenAt].el.querySelector(".narc") : null, arcLn = arcSvg && arcSvg.querySelector(".ln"), arcE = arcSvg ? [arcSvg.querySelector(".e1"), arcSvg.querySelector(".e2")] : [], arcLink = nenAt >= 0 ? sections[nenAt].el.querySelector(".nlink") : null;
  const rowsEl = nenAt >= 0 ? sections[nenAt].el.querySelector(".nrows") : null;
  const handshake = () => { if (!nen || (hs >= 0 && hs < 2.7)) return; hs = 0; hsSaid = false; act(c, "hello"); };
  const pv = new THREE.Vector3(), pv2 = new THREE.Vector3(), bz = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const toPx = (v) => { v.project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * Hh]; };
  // (each frame, while either page is near: the light behind her, Nenai, the handshake, and the line between them)
  function lastPages(dt, t, f) {
    heroW = heroAt >= 0 ? clamp(1 - Math.abs(f - heroAt), 0, 1) : 0; nenW = nenAt >= 0 ? clamp(1 - Math.abs(f - nenAt), 0, 1) : 0;
    if (halo) { halo.material.opacity += (heroW * 0.95 - halo.material.opacity) * (1 - Math.exp(-dt * 5)); halo.visible = halo.material.opacity > 0.01; }
    if (!nen) return;
    const sec = t / 1000, wantIn = nenW > 0.5 ? 1 : 0;
    nen.appear += (wantIn - nen.appear) * (1 - Math.exp(-dt * (wantIn ? 5 : 9)));
    nen.g.visible = nen.appear > 0.01;
    if (!nen.g.visible) { nen.fly.visible = false; return; }
    const ap = nen.appear, back = 1 + 2.2 * Math.pow(ap - 1, 3) + 1.2 * Math.pow(ap - 1, 2);   // (it pops up, a little past its size and back)
    nen.g.scale.setScalar(Math.max(0.001, back));
    // a breath, a blink, its eyes to you; its drawer peeps open when you come over it
    nen.body.position.y = Math.sin(sec * 2.1) * 0.008 * H;
    if ((nen.blink -= dt) < 0) nen.blink = 2.4 + Math.random() * 2.6;
    const bl = nen.blink < 0.12 ? 0.15 : 1;
    nen.eyes.forEach((e) => { e.scale.set(1, bl * (nenHover ? 1.25 : 1), 1); e.position.x = Math.sign(e.position.x) * 0.095 * H + clamp(mouse.x, -0.5, 0.5) * 0.05 * H; });
    let arm = 0, open = nenHover ? 0.3 : 0, hop = 0;
    if (hs >= 0) {
      hs += dt;
      const kin = smooth(clamp(hs / 0.45, 0, 1)), kout = 1 - smooth(clamp((hs - 2.0) / 0.5, 0, 1));
      arm = kin * kout; hop = Math.sin(clamp(hs / 0.55, 0, 1) * Math.PI);
      open = Math.max(open, smooth(clamp((hs - 0.35) / 0.35, 0, 1)) * (1 - smooth(clamp((hs - 1.9) / 0.4, 0, 1))));
      if (hs > 0.5 && !nen.dinged) { nen.dinged = true; if (sound) sound.one("ding", 0.5); }
      const kf = (hs - 0.8) / 0.95;
      if (kf > 0 && kf < 1) {                                             // the card, from its drawer over to her
        const e = kf < 0.5 ? 2 * kf * kf : 1 - Math.pow(-2 * kf + 2, 2) / 2;
        nen.dr.localToWorld(bz[0].set(0, 0.16 * H, 0.05 * H)); walker.getWorldPosition(bz[2]).add(pv.set(0.12 * H, 0.52 * H, 0.32 * H));
        bz[1].lerpVectors(bz[0], bz[2], 0.5).y += 0.75 * H;
        const a = 1 - e; nen.fly.position.set(0, 0, 0).addScaledVector(bz[0], a * a).addScaledVector(bz[1], 2 * a * e).addScaledVector(bz[2], e * e);
        nen.fly.rotation.set(0, sec * 5, Math.sin(sec * 9) * 0.25); nen.fly.scale.setScalar(1 - 0.35 * e); nen.fly.visible = true;
      } else nen.fly.visible = false;
      if (hs > 1.75 && !hsSaid) { hsSaid = true; c.showFace("love", 1.8); say("main", "Aww.", "aww"); }
      if (hs > 2.7) { hs = -1; nen.dinged = false; }
    }
    if (nenAt >= 0) sections[nenAt].el.classList.toggle("lit", hs > 0.55 && hs < 2.1);
    nen.open += (open - nen.open) * (1 - Math.exp(-dt * 10));
    nen.dr.position.z = nen.front - 0.02 * H + nen.open * 0.22 * H;
    nen.cards.forEach((m, k) => { m.position.y = nen.open * (0.07 + k * 0.012) * H; });
    nen.arms[0].rotation.z = -2.3 * arm + Math.sin(sec * 13) * 0.22 * arm + Math.sin(sec * 1.7) * 0.06 * (1 - arm);   // (its arm on her side: up, and a wave)
    nen.arms[1].rotation.z = 0.12 + Math.sin(sec * 1.7 + 1) * 0.06;
    nen.body.position.y += hop * 0.07 * H; nen.body.rotation.z = 0.06 * arm;
    nen.g.rotation.y = -0.38 + clamp(mouse.x, -0.5, 0.5) * 0.2;
    // the line between their heads, arched, with the link at its top
    if (arcLn && nenW > 0.05) {
      walker.getWorldPosition(pv).y += 1.1 * H; nen.g.localToWorld(pv2.set(0, nen.base + nen.Hc + 0.14 * H, 0));
      const [ax, ay] = toPx(pv), [bx, by] = toPx(pv2), mx = (ax + bx) / 2, rr = rowsEl && rowsEl.getBoundingClientRect(), top = rr && Math.max(ax, bx) > rr.left && Math.min(ax, bx) < rr.right ? rr.bottom + 26 : 0;   // (never up over the rows, where they are above it)
      const my = Math.min(Math.min(ay, by) - 12, Math.max(top, Math.min(ay, by) - 0.3 * Math.abs(bx - ax)));   // (arched, but never up over the rows)
      arcSvg.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
      arcLn.setAttribute("d", `M${ax.toFixed(1)},${ay.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`);
      arcE[0].setAttribute("cx", ax.toFixed(1)); arcE[0].setAttribute("cy", ay.toFixed(1)); arcE[1].setAttribute("cx", bx.toFixed(1)); arcE[1].setAttribute("cy", by.toFixed(1));
      if (arcLink) arcLink.style.transform = `translate(${((ax + 2 * mx + bx) / 4).toFixed(1)}px,${((ay + 2 * my + by) / 4).toFixed(1)}px)${hs > 0.55 && hs < 2.1 ? " scale(1.18)" : ""}`;
    }
  }

  // ---------------------------------------------------------------- the window, the mouse, the scroll
  let W = 1, Hh = 1;
  const pace = easeScroll ? lighten(stage) : null;                        // (option 2: steady frames on any computer or phone)
  const fit = () => { W = canvas.clientWidth || 1; Hh = canvas.clientHeight || 1; if (!pace) stage.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, 1700 / W)); stage.resize(); };
  new ResizeObserver(fit).observe(canvas); fit();
  const mouse = { x: 0, y: 0, cx: -1, cy: -1, in: false };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; mouse.cx = e.clientX; mouse.cy = e.clientY; mouse.in = e.target === canvas; }, { passive: true });
  let centres = [];
  const measure = () => { centres = sections.map((s) => { const r = s.el.getBoundingClientRect(); return r.top + scrollY + r.height / 2; }); };
  measure(); addEventListener("resize", measure); new ResizeObserver(measure).observe(document.body);
  // (option 2's page, Divya 11 Dec: "smooth like ANITA's flythrough when I scroll". As there: the page scrolls as any
  // page does, and the 3D follows an eased copy of where it is, so a notch of the wheel is a glide, never a jump.)
  let sy = scrollY;
  const easeTo = (dt) => { const d = scrollY - sy; sy = !easeScroll || Math.abs(d) < 0.2 ? scrollY : sy + d * (1 - Math.exp(-dt * 1000 / 80)); };
  // (option 2, Divya 12 Dec, night: "very, very smooth ... flexible ... like ANITA's flythrough-d: I should be able to go up
  // and down as I like".) As there: the page scrolls freely, as any page does, any distance, either way, at once; only
  // smoothly (Lenis, vendor/lenis, kept in the site: nothing loaded from elsewhere); and the 3D follows an eased copy of
  // where it is. No stops: each part's words show while it is the nearest. On a phone, the phone's own scrolling.
  if (easeScroll) {
    const active = () => !(paused && paused());
    const stopsY = () => { const foot = document.documentElement.scrollHeight - innerHeight, ys = centres.map((c, i) => (i === 0 ? 0 : clamp(c - innerHeight / 2, 0, foot))); ys.push(foot); return ys; };
    let lenis = null;
    const glideTo = (y) => { y = clamp(y, 0, document.documentElement.scrollHeight - innerHeight); if (lenis) lenis.scrollTo(y, { duration: clamp(0.75 + Math.abs(y - scrollY) / 2600, 0.8, 2.2), easing: (k) => 1 - Math.pow(1 - k, 4) }); else scrollTo({ top: y, behavior: "smooth" }); };
    import("../vendor/lenis/lenis.mjs").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false, autoRaf: false, anchors: false,
        prevent: (node) => !!(node.classList && node.classList.contains("panel") && node.scrollHeight > node.clientHeight + 4),   // (a card whose words scroll keeps its own scrolling)
        virtualScroll: (v) => active() && !v.event.ctrlKey });            // (only while her app's part is shown)
      const tick = (t) => { lenis.raf(t); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }).catch((e) => console.warn(e));
    addEventListener("keydown", (e) => {                                  // (keys glide too)
      if (!active() || e.altKey || e.ctrlKey || e.metaKey || (e.target.closest && e.target.closest("input, textarea"))) return;
      const k = e.key, by = { ArrowDown: 0.3, ArrowUp: -0.3, PageDown: 0.85, PageUp: -0.85, " ": e.shiftKey ? -0.85 : 0.85 }[k];
      if (by !== undefined) { e.preventDefault(); glideTo((lenis ? lenis.targetScroll : scrollY) + by * innerHeight); }
      else if (k === "Home") { e.preventDefault(); glideTo(0); }
      else if (k === "End") { e.preventDefault(); glideTo(1e9); }
    });
    // a link to one of the parts ("See what she keeps", "How to talk to her"): a glide there, not a jump
    document.addEventListener("click", (e) => {
      const a = active() && e.target.closest && e.target.closest('a[href^="#"]'), el = a && a.getAttribute("href").length > 1 && document.getElementById(a.getAttribute("href").slice(1));
      const k = el ? sections.findIndex((q) => q.el === el) : -1;
      if (k < 0) return;
      e.preventDefault(); glideTo(stopsY()[k]);
    });
  }
  function where() {
    const v = sy + innerHeight / 2;
    if (v <= centres[0]) return 0;
    for (let i = 0; i < centres.length - 1; i++) if (v < centres[i + 1]) return i + (v - centres[i]) / (centres[i + 1] - centres[i]);
    return centres.length - 1;
  }
  const ray = new THREE.Raycaster(), point = new THREE.Vector2();
  const aimRay = (px, py) => { const r = canvas.getBoundingClientRect(); point.set(((px - r.left) / r.width) * 2 - 1, -((py - r.top) / r.height) * 2 + 1); ray.setFromCamera(point, cam); return ray; };
  const seen = () => phones.filter((p) => p.g.visible && p.front).map((p) => p.body);
  function act(m, name, secs) {
    if (!m.clips[name]) return;
    if (m.clips[name].loop) { m.play(name); setTimeout(() => m.current === name && m.play("idle"), (secs || LOOP[name] || 2) * 1000); } else m.play(name);
  }
  const perform = (q) => (q.C.acts.length ? act(q.m, q.C.acts[q.n++ % q.C.acts.length]) : q.m.showFace("giggle", 1.8));
  const everyone = () => [...cast.filter((q) => q.g.visible).map((q) => ({ m: q.m, q })), ...(walker.visible ? [{ m: c, q: null }] : [])];
  function curlAt(r) {
    let best = null;
    for (const one of everyone()) { for (const mesh of one.m.meshes) if (mesh.isSkinnedMesh) mesh.computeBoundingSphere(); const h = r.intersectObjects(one.m.meshes, false)[0]; if (h && (!best || h.distance < best.h.distance)) best = { ...one, h }; }
    return best;
  }
  // What they say (Divya, 10 Dec: "each Curl to talk on the context: one or two words, or at least a sound").
  // Only her own sounds, one at a time (the words beside each call are notes, never shown). Her own little sounds put
  // into words, or a few words of the page itself. (For Dee: these are new words on Curl's site.)
  let speak = null;
  function say(who, text, snd) {
    if (!who) return;
    const t = performance.now();
    if (speak && t < speak.until - 500 && speak.who !== who) return;     // someone is still speaking: wait your turn
    speak = { who, until: t + 1500 };                                   // (the words are only notes here: Divya, 10 Dec, "I don't want text shown: sound")
    if (snd && sound) sound.one(snd, 0.85);
  }
  const WORDS = { talk: ["Hello!", "hello"], day: ["Yay!", "yay"], memory: ["Hmm.", "hmm"], map: ["Oh!", "oh"], import: ["Ding!", "ding"], life: ["Hee hee!", "giggle"], replies: ["Mhm.", "mhm"] };
  let reactUntil = 0;
  const free = (ms = 1500) => { const t = performance.now(); if (t < reactUntil) return false; reactUntil = t + ms; return true; };
  const popAt = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  let mainPulse = 0, overCurl = null, lastLook = 0, popped = -1, landed = false;
  canvas.addEventListener("click", (e) => {
    if (!landed) return;
    const r = aimRay(e.clientX, e.clientY);
    if (nen && nen.g.visible && r.intersectObject(nen.g, true).length) { handshake(); return; }
    if (nenW > 0.6 && curlAt(r)) setTimeout(handshake, 500);
    const hit = r.intersectObjects(seen(), false)[0];
    if (hit) return onPhone && onPhone(hit.object.userData.item.i);
    if (balloon.visible && popped < 0 && walker.visible) {               // her balloon, popped: a click on it, or just beside it
      const P = balloon.userData.ball.getWorldPosition(new THREE.Vector3()), a = P.clone().project(cam), b = P.clone().setY(P.y + 0.3 * H).project(cam), rc = canvas.getBoundingClientRect();
      const px = rc.left + ((a.x + 1) / 2) * rc.width, py = rc.top + ((1 - a.y) / 2) * rc.height, rr = Math.max(18, (Math.abs(b.y - a.y) / 2) * rc.height * 1.25);
      if (Math.hypot(e.clientX - px, e.clientY - py) <= rr) { popped = performance.now(); popAt.copy(P); if (sound) { sound.snap(); sound.one("pop_1", 0.9); } c.play("surprised"); say("main", "Oh!"); return; }
    }
    const who = curlAt(r);
    if (!who || !free()) return;
    { const b0 = who.m.boneAt(who.h) || "", id0 = who.q && who.q.C.id;
      say(who.q || "main", id0 === "zip" ? "Wee!" : id0 === "bop" ? "Hee hee!" : who.h.object === who.m.screen ? "Oh!" : b0.startsWith("curl") ? "Boing!" : b0.startsWith("foot") ? "Hup!" : "Hey!"); }
    if (who.q) {                                                          // each of the four answers her own way, with her own sound
      who.q.pulse = 1;
      if (who.q.C.id === "zip") { who.m.showFace("joy", 1.6); if (sound) sound.one("wee", 0.9); }
      else if (who.q.C.id === "bop") { who.q.kick = 1; who.m.showFace("giggle", 1.8); if (sound) sound.one("giggle", 0.9); }
      else { const bone = who.m.boneAt(who.h) || ""; if (!who.m._react(bone.startsWith("curl") ? "boing" : bone.startsWith("foot") ? "hop" : "poke")) { who.m.showFace("joy", 1.6); if (sound) sound.one("heh", 0.9); } }
    }
    else { mainPulse = 1; if (!c.tap(who.h)) { c.showFace("joy", 1.6); if (sound) sound.one("heh", 0.8); } }
  });
  canvas.addEventListener("pointermove", (e) => {                         // the mouse comes over one of them: big eyes for a moment
    const t = performance.now();
    if (t - lastLook < 110) return;
    lastLook = t;
    const ray0 = aimRay(e.clientX, e.clientY), who = curlAt(ray0);
    nenHover = !!(nen && nen.g.visible && ray0.intersectObject(nen.g, true).length);
    const m = who ? who.m : null;
    if (m && m !== overCurl && performance.now() > reactUntil) m.showFace("wow", 0.9);
    overCurl = m;
  });
  let turnOf = 0, T0 = -1, showT = -1, now = -1, hotShot = -1;
  setInterval(() => {                                                    // once her name is whole: Dash on the c and Curl on the l take turns
    if (now > 1 || document.hidden || !landed || showT < WHOLE + 1 || !free(2200)) return;
    const dash = cast.find((q) => q.C.id === "dash");
    if (turnOf++ % 2 && dash) perform(dash); else if (place === "front") act(c, ["hello", "look_around", "nod"][turnOf % 3]);
  }, 5200);
  setInterval(() => { if (document.hidden || heroW < 0.9 || !free(2600)) return; act(c, ["look_around", "giggle", "hello", "idea"][heroIdle++ % 4]); }, 6500);
  Promise.race([castReady, new Promise((r) => setTimeout(r, 12000))]).then(() => {
    for (const q of cast) { q.g.position.set(0, -60 * H, 0); q.g.visible = true; }
    setTimeout(() => { T0 = 1; showT = skip ? WHOLE + 0.6 : 0; }, skip ? 300 : 900);   // (skip: from option 2, where her name was built already)
  });

  // ---------------------------------------------------------------- her: where she is, what she has on
  let filmGo = 0, popY = 0, hopK = 0, hopDir = 0, lastDwell = 0, wordsOf = -2, rim0 = null;
  const lastAt = sections.findIndex((q) => q.kind === "last"), PRE_LAST = [SPOT.x, 0.62 * H, 5.0, -8, 6, 0.3];   // (option 2: the last part first shows her on her step)
  const fired = {}, once = (name, when, tau, fn) => { if (tau >= when && !fired[name]) { fired[name] = true; if (tau < when + 0.5) fn(); } };
  let place = "front", worn = null, wornWant = null, spin = 0, out = 1, shotNow = -1, mainSaid = false;
  function dress(part) {                                                 // a quick turn about, and she has other clothes on
    if (part === worn) return;
    worn = part; spin = 1;
    const on = wardrobe.show((WEARS[part] || []).map((id) => ({ id })));
    if (ahead && on && on.then) on.then(() => prepNow(c.root));            // (option 2: see ready, below)
  }
  function arrive(i) {
    now = i;
    const kind = sections[i].kind;
    clearTimeout(filmGo);
    const zip = cast.find((q) => q.C.id === "zip");
    if (kind === "film") {                                                // the skater starts her film: a jump, and it plays
      filmGo = setTimeout(() => { const p = film.play(); if (p && p.catch) p.catch(() => {}); filmScreen.material.map = vmap; if (zip) { act(zip.m, "excited", 1.6); say(zip, "Yay!"); } }, 1500);
    } else if (!film.paused) film.pause();
    if (kind === "know") { act(c, "nod"); setTimeout(() => say("main", "Ask me!", "heh"), 500); }
    if (kind === "last") { c.showFace("love", 2.2); setTimeout(() => say("main", "Aww.", "aww"), 600); }
    if (kind === "hero") { act(c, "hello"); say("main", "Hello!"); }       // (option 2: her own page, and she says hello)
    if (kind === "nenai") setTimeout(() => { if (sections[now] && sections[now].kind === "nenai") handshake(); }, 750);
  }

  const camNow = { x: 0, y: 0, d: 10, az: 0, el: 0, sh: 0, w: 9, vy: 0 }, tmp = new THREE.Vector3();
  let last = performance.now(), first = true, yaw = 0, lean = 0;
  let drawn = 0, warmWanted = false, warmUntil = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (ahead) { ahead.step(); floats(c.root); for (const q of cast) floats(q.g); }   // (and clothes just put on, before they are first drawn: lighter.js, floats)
    if ((!ready || preps > 0) && paused && paused()) { last = t; return; }   // (option 2: not drawn at all until its surfaces have been worked out: see ready, below)
    if (warmWanted && !ahead.waiting && !preps) { warmWanted = false; warmPhones(); }   // (option 2: once every picture that has come is on the screen: see warmPhones)
    if (document.hidden || (paused && drawn > 2 && paused())) {          // (made ready, then still until it is shown: never two 3D scenes drawn at once)
      if (!document.hidden && performance.now() < warmUntil) stage.render(0);   // (option 2: except for a moment, unseen, just before it is first shown: see warm)
      last = t; return;
    }
    drawn++;
    if (pace) pace(Math.min((t - last) / 1000, 0.1));
    const dt = Math.min((t - last) / 1000, 0.1);
    last = t;
    easeTo(dt);
    const f = where(), i0 = Math.floor(f), i1 = Math.min(i0 + 1, stops.length - 1), u = smooth(f - i0), a = stops[i0], b = stops[i1];
    if (showT >= 0) showT += Math.min(dt, 1 / 24);
    const tau = showT;
    if (!landed && tau >= WHOLE) { landed = true; if (onLanded) onLanded(); }                            // seconds since her name began to arrive
    const intro = (1 - smooth(clamp(tau / WHOLE, 0, 1))) * (1 - clamp(f * 2.5, 0, 1));
    const far = Math.sin(Math.PI * u) * Math.min(2, (Math.abs(b[0] - a[0]) / H) * 0.2);
    const want = { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), d: lerp(a[2], b[2], u) + far, az: lerp(a[3], b[3], u), el: lerp(a[4], b[4], u), sh: lerp(a[5], b[5], u), w: lerp(a[6], b[6], u), vy: lerp(a[7], b[7], u) };
    if (gallery === "slide" && lastAt > 0 && f > lastAt - 1) {           // (option 2, 12 Dec, later: the last part comes to her standing on her step, and the camera goes in after her jump)
      const he = hopK < 0.5 ? 2 * hopK * hopK : 1 - Math.pow(-2 * hopK + 2, 2) / 2, kk = clamp(f - (lastAt - 1), 0, 1) * (1 - he);
      want.x = lerp(want.x, PRE_LAST[0], kk); want.y = lerp(want.y, PRE_LAST[1], kk); want.d = lerp(want.d, PRE_LAST[2], kk); want.az = lerp(want.az, PRE_LAST[3], kk); want.el = lerp(want.el, PRE_LAST[4], kk); want.sh = lerp(want.sh, PRE_LAST[5], kk);
    }
    const k = first ? 1 : 1 - Math.exp(-dt * 3.4);
    for (const key in want) camNow[key] += (want[key] - camNow[key]) * k;
    first = false;
    const narrow = Math.max(1, camNow.w / (2 * Math.tan(rad(15)) * camNow.d * (W / Hh)));   // (far enough out for all it must hold: as before, unless a part asks for more)
    const az = rad(camNow.az - 8 * intro) + mouse.x * 0.14, el = rad(camNow.el) - mouse.y * 0.06, d = camNow.d * H * narrow;
    camNow.x += 0;
    const lookX = camNow.x;
    cam.position.set(lookX + Math.sin(az) * Math.cos(el) * d, camNow.y + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(tmp.set(lookX, camNow.y, 0));
    const cover = foot ? Math.max(0, innerHeight - foot.getBoundingClientRect().top) : 0;   // as the foot of the page comes up over the room, the room moves up with it, so she still looks over its edge
    cam.setViewOffset(W, Hh, -camNow.sh * W, cover * 0.62 - camNow.vy * Hh, W, Hh);
    cam.updateMatrixWorld();
    sun.position.set(camNow.x - 0.6 * H, 6 * H, 1.6 * H); sun.target.position.set(camNow.x, 0, 0); sun.target.updateMatrixWorld();
    stage.floor.position.x = camNow.x;
    const half = Math.tan(rad(15)) * d * (W / Hh) + 1.2 * H;              // how far to each side the camera sees
    const act1 = Math.round(f);
    if (act1 !== now) arrive(act1);
    // A part's words are shown only once the camera has come to that part: while it is still on its way (past her
    // name, past the film's screen) they stay away, so they never lie over something dark going by behind them.
    { const st = stops[act1], there = gallery === "slide" || (Math.abs(camNow.x - st[0]) < 1.0 * H && Math.abs(camNow.d - st[2]) < 0.9 && Math.abs(f - act1) < 0.4), show = there ? act1 : -1;   // (option 2: always the nearest part's words, never none)
      if (show !== wordsOf) { wordsOf = show; sections.forEach((q, k) => q.el.classList.toggle("here", k === show)); } }

    // her name, a letter each, and who brings it. Everything eases in and out: nothing starts or stops at once.
    const near = camNow.x < 11 * H, sec = t / 1000, io = (q) => (q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2), span = (a, b) => clamp((tau - a) / (b - a), 0, 1);
    word.visible = near;
    const begin = (L, from) => { L.g.visible = near && tau >= from; L.g.position.copy(L.home); L.p.rotation.z = 0; return L.g.visible; };
    let cOff = 0, uOff = 0, rOff = 0, rQ = 1, lY = 0, lX = 0;
    const so = (q) => Math.sin((q * Math.PI) / 2);                        // moving from the first moment, and slowing to rest
    if (begin(LC, TIME.c0)) { cOff = CX0 * (1 - so(span(TIME.c0, TIME.c1))); LC.g.position.x += cOff; LC.p.rotation.z = -cOff / (0.56 * U); }
    if (begin(LU, TIME.u0)) { const q = span(TIME.u0, TIME.u1); uOff = UX0 * (1 - so(q)); LU.g.position.x += uOff; LU.p.rotation.z = 0.05 * Math.sin(q * Math.PI); }
    if (begin(LR, TIME.r0)) { rQ = span(TIME.r0, TIME.r1); rOff = (1 - so(rQ)) * 6.5 * U; LR.g.position.x += rOff; LR.p.rotation.z = 0.07 * (1 - so(rQ)); }
    if (begin(LL, TIME.l0)) { const q = span(TIME.l0, TIME.l1); lY = (1 - so(q)) * 3.6 * U; lX = Math.sin(tau * 1.5) * 0.12 * U * (1 - q); LL.g.position.y += lY; LL.g.position.x += lX; LL.p.rotation.z = Math.sin(tau * 1.5 + 0.8) * 0.045 * (1 - q); }
    once("croll", TIME.c0, tau, () => sound && sound.roll(TIME.c1 - TIME.c0 - 0.3, 0.9)); once("upush", TIME.u0, tau, () => sound && sound.roll(TIME.u1 - TIME.u0 - 0.2, 0.7, 260)); once("rslide", TIME.r0, tau, () => sound && sound.roll(TIME.r1 - TIME.r0 - 0.3, 0.6, 700)); once("lfloat", TIME.l0, tau, () => sound && sound.breeze(TIME.l1 - TIME.l0 - 0.4));
    once("cland", TIME.c1 - 0.3, tau, () => sound && sound.thud(0.4, 70)); once("uland", TIME.u1 - 0.25, tau, () => sound && sound.thud(0.4, 62));
    // each of them makes a small sound as she takes her place (the c's and the l's from their own moves; these two here)
    once("bopin", TIME.useat - 0.25, tau, () => { const b = cast.find((q) => q.C.id === "bop"); if (b) b.m.showFace("joy", 1.6); say(b, "La la!", "yay"); });
    once("zipin", TIME.r1 + 0.1, tau, () => { const z = cast.find((q) => q.C.id === "zip"); if (z) z.m.showFace("giggle", 1.4); say(z, "Heh!", "heh"); });
 once("rland", TIME.r1 - 0.3, tau, () => sound && sound.thud(0.4, 74)); once("lland", TIME.l1 - 0.15, tau, () => sound && sound.thud(0.4, 58));
    for (const q of cast) {
      const G = q.g, id = q.C.id;
      let key = "", show = false, skate = 0;
      if (id !== "zip") G.rotation.set(0, q.C.yaw, 0);
      if (near && tau >= 0 && id !== "zip") {
        if (id === "dash") {                                               // she is there first, and waves; the c rolls in past her; she goes a few steps after it and jumps up onto it
          show = true;
          const by = LC.home.x - 0.86 * U, zb = ZL - 0.42 * H;
          if (tau < TIME.c1 - 0.5) show = false;
          else if (tau < TIME.cwalk) { const e = io(span(TIME.c1 - 0.5, TIME.c1 + 0.35)), back = io(span(TIME.cwalk - 0.35, TIME.cwalk)); G.position.set(lerp(LC.home.x - 0.2 * U, by, e), FLOOR, lerp(zb, ZL, back)); G.rotation.y = 0.35; G.rotation.z = 0.32 * e * (1 - back); key = "nod:a"; }
          else if (tau < TIME.up) { const k = span(TIME.cwalk, TIME.up), e = io(k); G.position.set(lerp(by, TOPC.x, e), lerp(FLOOR, TOPC.y, e) + Math.sin(k * Math.PI) * 0.42 * U, ZL); G.rotation.y = lerp(0.35, q.C.yaw, e); key = "jump"; }
          else { G.position.copy(TOPC); key = "nod:b"; }
        } else if (id === "bop" && tau >= TIME.u0) {                       // she pushes the u in from its side; goes round behind it; and pops up into its cup, to sit
          show = true;
          const side = LU.home.x + 0.98 * U;
          if (tau < TIME.u1) { G.position.set(side + uOff, FLOOR, ZL); G.rotation.y = -1.3; G.rotation.z = 0.1 * (1 - so(span(TIME.u0, TIME.u1))); key = "walk:a"; }
          else if (tau < TIME.ubehind) { const e = io(span(TIME.u1, TIME.ubehind)); G.position.set(lerp(side, SEAT.x, e), FLOOR, lerp(ZL, ZL - 0.75 * H, Math.sin(e * Math.PI * 0.5))); G.rotation.y = lerp(-1.3, -2.4, e); key = "walk:b"; }
          else if (tau < TIME.useat) { const k = span(TIME.ubehind, TIME.useat), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); G.position.set(SEAT.x, lerp(SEAT.y - 0.85 * H, SEAT.y, e), lerp(ZL - 0.2 * H, SEAT.z, io(k))); G.rotation.y = q.C.yaw; key = "sit"; }   // up, a little past her seat, and back down onto it
          else { key = "sit"; const sw = Math.sin(sec * 2.2); G.position.set(SEAT.x, SEAT.y, SEAT.z + sw * 0.035 * H); G.rotation.x = -sw * 0.07; G.rotation.z = Math.sin(sec * 2.7) * 0.04; }   // rocking a little, as on a swing
        }
      }
      if (id === "zip" && tau >= 0 && (tau >= TIME.r0 || f > 0.4) && camNow.x < 13 * H + 9 * H) {   // the skater: in beside the r; she stays in front of it, gliding a little to and fro; then, with the scroll, over to the film's screen
        show = true; key = "idle";
        const e = tau - TIME.r1, goRaw = hasFilm ? clamp(f - 1, 0, 1) : 0;   // (with no film she stays by her r)
        let tx, tz, turnTo;
        if (e < 0 && f < 0.4) { tx = RIN.x + rOff - 0.3 * U * so(rQ); tz = RIN.z; turnTo = lerp(-1.2, -0.15, io(clamp((rQ - 0.6) / 0.4, 0, 1))); skate = 1 - so(rQ) * 0.6; q.px = tx; q.pz = tz; q.yw = turnTo; }
        else {
          const calm = io(clamp(f, 0, 1)), ph = Math.max(0, e) * 0.9, sway = Math.sin(ph) * (1 - calm), go = io(goRaw);
          tx = lerp(RINK.x - sway * 0.3 * U, FSPOT.x, go); tz = lerp(RINK.z, FSPOT.z, go);
          const onWay = goRaw > 0.03 && goRaw < 0.97;
          turnTo = onWay ? 1.2 : goRaw >= 0.97 ? 0.85 : lerp(-0.15 - Math.cos(ph) * 0.4 * (1 - calm), rad(camNow.az) * 0.5 - 0.1, calm);   // she looks the way she glides, a little; never right round
        }
        if (q.px === undefined) { q.px = tx; q.pz = tz; q.yw = turnTo; }
        const k2 = 1 - Math.exp(-dt * 3), ox = q.px, oz = q.pz;
        q.px += (tx - q.px) * k2; q.pz += (tz - q.pz) * k2;
        q.yw += (turnTo - q.yw) * (1 - Math.exp(-dt * 3.5));
        const sp = Math.hypot(q.px - ox, q.pz - oz) / Math.max(dt, 0.001) / H;   // how fast she goes, in her heights a second
        skate = Math.max(skate, clamp(sp / 0.5, 0, 1));
        G.position.set(q.px, FLOOR + q.lift, q.pz);
        G.rotation.set(0.08 * clamp(sp / 1.5, 0, 1), q.yw, 0);
      }
      G.visible = true;
      if (!show) { q.key = ""; G.position.set(0, -60 * H, 0); continue; }                // (out of sight, but drawn)
      if (key !== q.key) { q.key = key; if (key !== "idle") q.m.play(key.split(":")[0]); }
      q.pulse = Math.max(0, q.pulse - dt * 2.4);
      G.scale.setScalar(1);
      q.w.step(dt); q.m.update(dt);
      const B = q.m.bones;
      if (id === "bop" && key === "sit" && tau > TIME.useat + 0.4) {      // her legs swing out over the front of the u, one after the other; faster for a moment when she is touched
        q.kick = Math.max(0, (q.kick || 0) - dt * 0.7);
        q.legs = (q.legs || 0) + dt * (2.6 + 2.2 * q.kick);                 // slowly, one leg and then the other; a little quicker for a moment when she is touched
        const a = Math.sin(q.legs) * (0.34 + 0.12 * q.kick);
        nudge(B.foot_L, "x", -0.3 + a); nudge(B.foot_R, "x", -0.3 - a);
      }
      if (id === "zip") {                                 // skating: one skate pushes back and out as the other glides, her arms swing, and she sways from side to side
        const st = Math.sin(sec * 2.4), amt = Math.min(1, skate);        // slowly: her left skate, then her right
        nudge(B.foot_L, "x", st * 0.26 * amt); nudge(B.foot_R, "x", -st * 0.26 * amt);
        nudge(B.arm_L, "x", -st * 0.22 * amt); nudge(B.arm_R, "x", st * 0.22 * amt);
        G.rotation.z = st * 0.06 * amt;
      }
    }

    // the app's screens
    const g = clamp(f - gi0, -1, gN);                                     // where we are among them (0: the first)
    const inG = f > gi0 - 0.6, pastG = f > gi0 + gN - 0.45;
    filmG.visible = hasFilm && f < gi0 + 0.6;                                        // the film's screen is gone once the app's screens have come: it no longer shows at the window's edge further down
    let pos, part;
    if (gallery === "flip" || gallery === "slide") { const pi = clamp(Math.round(g), 0, gN - 1); part = parts[pi]; pos = g; shotNow = firstOf[part]; }
    else { pos = clamp(g, -0.6, gN - 1 + 1.2); shotNow = clamp(Math.round(pos), 0, shots.length - 1); part = partOf[shotNow]; }
    let hover = null;
    if (mouse.in && inG) { const hit = aimRay(mouse.cx, mouse.cy).intersectObjects(seen(), false)[0]; if (hit) hover = hit.object.userData.item; }
    canvas.style.cursor = hover ? "zoom-in" : overCurl || nenHover ? "pointer" : "";
    for (const it of phones) {
      const i = it.i, P = it.g;
      it.front = false;
      if ((!inG && Math.abs(GX - camNow.x) > 14 * H) || pastG) { P.visible = false; continue; }
      const isHot = it === hover || i === hotShot;
      it.hot += ((isHot ? 1 : 0) - it.hot) * (1 - Math.exp(-dt * 8));
      const bob = Math.sin((t / 1000) * 0.8 + it.phase) * 0.012 * H;
      if (gallery === "ring") {                                           // a ring that turns: this one's place on it
        const R = 3.1 * H, al = (i - clamp(pos, 0, shots.length - 1)) * rad(30), cz = -2.8 * H;
        P.visible = al > -rad(15) && al < rad(112);                         // one that has gone by leaves at once: she stands there                         // the one that has just gone by is still seen; those before it are not (they would stand behind her)
        P.position.set(GX + 1.35 * H + Math.sin(al) * R, PY + bob + it.hot * 0.05 * H, cz + Math.cos(al) * R);
        P.rotation.set(-0.03, al, 0);
        P.scale.setScalar(al < 0 ? clamp(1 + al / rad(15), 0.001, 1) : 1);
        it.front = Math.abs(al) < rad(50);
      } else if (gallery === "deck") {                                    // a line going back: to the front, then away to the side
        const kq = i - pos, sx = GX + 0.75 * H, sz = 0.55 * H;
        P.visible = kq > -1.3 && kq < 5.5;
        if (kq >= 0) { P.position.set(sx + kq * 0.5 * H + it.hot * 0.1 * H, PY + bob + Math.min(kq, 1) * 0.06 * H + it.hot * 0.05 * H, sz - kq * 1.15 * H); P.rotation.set(-0.03, -0.1 * Math.min(kq, 1), 0); P.scale.setScalar(1); }
        else { const o = smooth(clamp(-kq, 0, 1)); P.position.set(sx - o * 3.1 * H, PY + bob, sz + o * 0.5 * H); P.rotation.set(-0.03, o * 1.25, 0); P.scale.setScalar(1 - o * 0.35); P.visible = P.visible && o < 0.98; }
        it.front = Math.abs(kq) < 0.6;
      } else if (gallery === "slide") {                                   // (option 2, Divya 12 Dec: "half-way it looks bad")
        // three in a row, as the signs stand, but they never turn edge-on: the next part's three come in from the right as
        // these go out to the left, all the while facing her, a little turned the way they are going, a little smaller off
        // the middle; so wherever the scroll stops, what is seen is phones, not their edges
        const pi = parts.indexOf(partOf[i]), kk = i - firstOf[partOf[i]], n = countOf[partOf[i]], off = (kk - (n - 1) / 2) * (PW + 0.16 * H);
        // (Divya, 12 Dec: "no tiny phones"): the ones going fade out where they stand, moving a little aside, as the next fade
        // in from a little to the right; never small, never over her words or her
        const dk = pi - pos, ad = Math.abs(dk), SLIDE = 3 * (PW + 0.16 * H) + 1.4 * H, fade = (a, b, v) => { const q = clamp((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
        const op = dk >= 0 ? 1 - fade(0.05, 0.6, dk) : 1 - fade(0.05, 0.45, -dk);
        P.visible = op > 0.01 && !it.held;                                  // (held: the page's own phone is on its way to stand in for it)
        P.position.set(GX + 0.85 * H + off + (dk >= 0 ? dk * 0.55 * SLIDE : dk * 0.22 * SLIDE), PY + bob + it.hot * 0.06 * H, -Math.abs(off) * 0.16 - Math.min(1, ad) * 0.4 * H + it.hot * 0.4 * H);
        P.rotation.set(-0.03, lerp(-off * 0.16 / H, 0, it.hot) - clamp(dk, -1, 1) * 0.25, 0);
        P.scale.setScalar(1 - 0.05 * Math.min(1, ad));
        for (const m of [it.body.material, it.screen.material]) { m.opacity = op; m.transparent = op < 0.999; m.depthWrite = op > 0.6; }
        it.body.castShadow = op > 0.5;
        it.front = ad < 0.5;
      } else {                                                            // three in a row that turn about like signs
        const pi = parts.indexOf(partOf[i]), kk = i - firstOf[partOf[i]], n = countOf[partOf[i]], off = (kk - (n - 1) / 2) * (PW + 0.16 * H);
        const ang = clamp((pi - pos + (kk - (n - 1) / 2) * 0.1) * 2.2, -1, 1) * (Math.PI / 2);
        P.visible = Math.abs(ang) < Math.PI / 2 - 0.02;
        P.position.set(GX + 0.85 * H + off, PY + bob + it.hot * 0.06 * H, -Math.abs(off) * 0.16 + it.hot * 0.4 * H);
        P.rotation.set(-0.03, lerp(-off * 0.16 / H, 0, it.hot) + ang, 0);
        it.front = Math.abs(ang) < 0.5;
      }
    }
    if (inG && onShot) onShot(shotNow, part);

    // where she is. She never walks: when her place changes she is moved while the camera cannot see her.
    const wantPlace = now < gi0 ? "front" : "spot";
    if (wantPlace !== place && Math.abs(walker.position.x - camNow.x) > half) {
      place = wantPlace;
      c.play(place === "film" ? "sit" : "idle");
      if (place !== "spot") { worn = null; wardrobe.show([]); }
    }
    let face = rad(camNow.az) * 0.5 + mouse.x * 0.4, wantLean = 0;
    const pe = popped < 0 ? -1 : (t - popped) / 1000;
    balloon.visible = place === "front" && pe < 0;
    if (balloon.visible && c.bones.arm_L) {                                // the string, from her hand as it is just now
      walker.updateMatrixWorld(true);
      const hand = balloon.worldToLocal(c.bones.arm_L.localToWorld(tmp.set(0, (c.info.bones.arm_L || 0.07) * 0.95, 0))), dirS = KNOT.clone().sub(hand), len = dirS.length();
      string.position.copy(hand).addScaledVector(dirS, 0.5); string.scale.set(1, len, 1); string.quaternion.setFromUnitVectors(UP, dirS.multiplyScalar(1 / len));
    }
    for (const m of bits) { m.visible = pe >= 0 && pe < 0.7; if (m.visible) { m.position.copy(popAt).addScaledVector(m.userData.v, pe * 1.6); m.position.y -= pe * pe * 2.2 * H; m.scale.setScalar(1 - pe / 0.7); } }
    if (place === "front") {                                             // on the l, under her balloon
      walker.visible = near && tau >= TIME.l0; walker.scale.setScalar(1);
      walker.position.set(LTOP.x + lX, LTOP.y + lY, LTOP.z);
      balloon.rotation.z = Math.sin(sec * 1.3) * 0.06 - lX / U * 0.4;
      if (tau > TIME.l1 + 0.2 && !mainSaid) { mainSaid = true; act(c, "hello"); say("main", "Hello!"); }
      face += -0.3;
    } else if (place === "film") { walker.visible = true; walker.scale.setScalar(1); walker.position.copy(ON_FILM); face += -0.25; }
    else {
      walker.visible = true;
      const after = sections[now].kind === "know" || sections[now].kind === "last";
      if (gallery === "deck") {                                           // she leans out from behind the front phone; she ducks back to change
        const wantOut = after ? 1.7 : part === worn ? 1 : 0;
        out += (wantOut - out) * (1 - Math.exp(-dt * 7));
        if (!after && part !== worn && out < 0.06) { worn = part; wardrobe.show((WEARS[part] || []).map((id) => ({ id }))); wornWant = part; }
        if (after && out > 1.5 && worn !== "") { worn = ""; }
        walker.position.set(GX + 0.75 * H + PW / 2 - 0.42 * H + out * 0.62 * H, 0, 0.55 * H - 0.3 * H + (after ? (out - 1) * 0.5 * H : 0));
        wantLean = after ? 0 : -0.3 * clamp(out, 0, 1);
        face += -0.2;
      } else {
        const end = sections[now].kind === "last";
        // (Divya, 12 Dec, night: "this Curl jumps from the floating pad below her, and sits like this", in the window's
        // corner at the foot of the page.) As the last part comes she hops up off her round step and lands in front of
        // it, near the camera, leaning in to look at you; going back up the page, she hops back onto it.
        if (gallery === "slide") {
          // (12 Dec, later: "the Curl jumping from her pad, on the last page": she waits on it a moment once the last part
          // is in, so you see her there, then jumps; up the page again, she hops back)
          const fAt = f - lastAt, was = hopK;
          lastDwell = fAt > -0.12 ? lastDwell + dt : 0;
          if (lastDwell > 0.35) hopDir = 1; else if (fAt < -0.45) hopDir = -1;
          hopK = clamp(hopK + (hopDir * dt) / 0.9, 0, 1);
          if ((was === 0 && hopK > 0) || (was === 1 && hopK < 1)) c.play("jump");
          if ((hopK === 1 && was < 1) || (hopK === 0 && was > 0)) c.play("idle");
          const he = hopK < 0.5 ? 2 * hopK * hopK : 1 - Math.pow(-2 * hopK + 2, 2) / 2;
          walker.position.set(SPOT.x + he * 0.12 * H, SPOT.y - he * 0.06 * H + Math.sin(hopK * Math.PI) * 0.95 * H, SPOT.z + he * 0.95 * H);
          if (stepMesh) stepMesh.visible = true;
          if (hopK > 0) { wantLean = 0.2 * he; face += -0.5 * he + 0.45 * (1 - he); }
        } else {                                                          // (option 1, as it was: at the end she pops up in the window's corner and looks at you)
          popY += ((end ? 1 : 0) - popY) * (1 - Math.exp(-dt * (end ? 5 : 9)));
          walker.position.set(SPOT.x, SPOT.y - (end ? lerp(1.5, -0.02, Math.min(1, popY * 1.08)) : popY * 0.1) * H, SPOT.z);
          if (stepMesh) stepMesh.visible = popY < 0.5 && !end;
          if (end) { wantLean = 0.2; face += -0.5; }
        }
        if ((gallery === "slide" ? hopK === 0 : !end)) face += 0.45 * clamp(1 - heroW - nenW, 0, 1) + heroW * mouse.x * 0.85 + nenW * (0.5 + (hs >= 0 ? 0.3 : 0));   // (on her own page she turns to follow you; on Nenai's, to Nenai)
        wantLean -= heroW * mouse.x * 0.1;
        if (inG && !after) dress(part);
      }
      if (inG && !after && wornWant !== shotNow + ":" + part && (gallery !== "deck" || out > 0.9)) { wornWant = shotNow + ":" + part; const dd = shotNow === firstOf[part] ? DOES[part] : ["nod"]; act(c, dd[0], dd[1]); if (shotNow === firstOf[part] && WORDS[part]) setTimeout(() => say("main", WORDS[part][0], WORDS[part][1]), 450); }
    }
    mainPulse = Math.max(0, mainPulse - dt * 2.4);
    walker.scale.setScalar(1);
    { const u = c.body && c.body.material.userData.uniforms; if (u && u.uRim) { if (rim0 === null) rim0 = u.uRim.value.clone(); const near2 = clamp((6.2 - camNow.d) / 1.6, 0, 1); u.uRim.value.set(rim0.x * (1.7 + 0.6 * near2), rim0.y * (0.5 - 0.3 * near2)); }
      const bm = c.body && c.body.material; if (bm) { if (bm.userData.env0 === undefined) bm.userData.env0 = bm.envMapIntensity; const near3 = clamp((4.8 - camNow.d) / 1.2, 0, 1); bm.envMapIntensity = bm.userData.env0 * (1 - 0.55 * near3); if ("clearcoat" in bm) { if (bm.userData.cc0 === undefined) bm.userData.cc0 = bm.clearcoat; bm.clearcoat = bm.userData.cc0 * (1 - 0.7 * near3); } } }
    if (spin > 0) { spin = Math.max(0, spin - dt * 1.6); face += smooth(spin) * Math.PI * 2; }
    yaw += (face - yaw) * Math.min(1, dt * (spin > 0 ? 20 : 6));
    lean += (wantLean - lean) * Math.min(1, dt * 7);
    turn.rotation.y = yaw; walker.rotation.z = lean;
    wardrobe.step(dt);
    lastPages(dt, t, f);
    stage.render(dt);
    if (gallery === "slide" && drawn === 2) { if (easeScroll) warmWanted = true; else warmPhones(); }
  }
  // (option 2: every phone drawn once, plain and see-through, while her app's part is still out of sight: as it is first
  // made ready, and again once all the screens' pictures have come. The first time a part's phones came into view,
  // mid-glide, the drawing caught for a tenth of a second (Divya, 12 Dec: "the scroll is not smooth"). Then the window
  // is drawn as it was.)
  function warmPhones() {
    const keep = phones.map((it) => [it.g.visible, ...[it.body.material, it.screen.material].map((m) => [m.opacity, m.transparent, m.depthWrite])]);
    for (const it of phones) it.body.frustumCulled = it.screen.frustumCulled = false;   // (drawn even where they wait, out of view)
    for (const see of [false, true]) {
      for (const it of phones) { it.g.visible = true; for (const m of [it.body.material, it.screen.material]) { m.transparent = see; m.opacity = see ? 0.5 : 1; m.depthWrite = !see; } }
      stage.render(0);
    }
    phones.forEach((it, k) => { const [v, b, sc] = keep[k]; it.g.visible = v; it.body.frustumCulled = it.screen.frustumCulled = true; [[it.body.material, b], [it.screen.material, sc]].forEach(([m, w]) => { m.opacity = w[0]; m.transparent = w[1]; m.depthWrite = w[2]; }); });
    stage.render(0);
  }
  // (option 2, Divya 12 Dec, very last: "some lag".) This part is made ready while her house plays. The first time a
  // surface is drawn the computer must work out how to draw it, and the page stood still while it did; so every one of
  // them is worked out first, in the background (the browser can do that alongside), and nothing of this part is drawn
  // until that is done (lighter.js, prepper; as in her house). Her three friends here likewise, as each is made.
  let ready = !easeScroll;
  if (ahead) Promise.all([ahead.prep(scene), passesP]).then(() => { ready = true; warmClothes().catch(() => {}); });
  // (and her clothes for each part, worked out likewise, in the background, on a fifth of her who is never drawn, so
  // that changing clothes as the page goes by never stops it: as in her house)
  async function warmClothes() {
    const m = await make(null), g = new THREE.Group(); g.add(m.root); g.visible = false; scene.add(g);
    const w = new Wardrobe(m, WEAR);
    for (const look of Object.values(WEARS)) if (look.length) { await w.show(look.map((id) => ({ id }))); await ahead.prep(g); }
    scene.remove(g);
  }
  requestAnimationFrame(frame);
  return {
    again() { showT = 0; landed = false; speak = null; mainSaid = false; popped = -1; for (const q of cast) q.key = ""; for (const k in fired) delete fired[k]; },   // her name is brought in once more
    hot(i) { hotShot = i == null ? -1 : i; },
    // (option 2, 12 Dec, very last: her house's phone becomes this one: where a phone is in the window, and keeping one
    // out of sight while the page's own phone is on its way to its place)
    rectOf(i) {
      const it = phones[i]; if (!it) return null;
      it.g.updateMatrixWorld(true); cam.updateMatrixWorld();
      const b = new THREE.Box3().setFromObject(it.body), v = new THREE.Vector3(), rc = canvas.getBoundingClientRect();
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) { v.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      return { left: rc.left + ((x0 + 1) / 2) * rc.width, right: rc.left + ((x1 + 1) / 2) * rc.width, top: rc.top + ((1 - y1) / 2) * rc.height, bottom: rc.top + ((1 - y0) / 2) * rc.height };
    },
    hold(i, on) { if (phones[i]) phones[i].held = !!on; },
    // (option 2, 12 Dec, very last: "some lag".) The first time this part was shown, as her house's phone became its
    // first screen, the page stood still for a third of a second, the browser putting this part's picture on the
    // screen for the first time; the second time, never. So it is drawn, unseen (o2.html: appwarm), for a moment
    // before it is first shown, while the phone stands still: as it was, nothing in it moving on, and not a sound.
    warm(ms) { warmUntil = performance.now() + ms; },
  };
}
