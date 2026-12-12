// Her app's part of the page, for option 2's single page (Divya, 11 Dec: "everything is a single site"): after her
// house, out of her TV, the app's screens as signs, then her first words, the questions, the last word and the foot.
// The same parts, words and 3D room as w.html coming from option 2 (w.html?from=o2); built here into the page that
// already holds her house, so nothing is loaded as a new page. Every word and picture: content.js.
import { TOP, PARTS, KNOW, LAST, STORE, rowsHTML, stepsHTML, smallHTML, knowHTML, footHTML, nenaiHTML, NENAI_MARK_PATH, NENAI_MARK_BEADS } from "./content.js?v=5";
import { zoomer } from "./shared.js";

export async function startApp({ canvas, sound = null }) {
  const main = document.getElementById("main"), foot = document.getElementById("foot");
  const meter = document.getElementById("meter"), count = document.getElementById("count");
  const btn = ([t, h], i) => `<a class="pill ${i === 0 ? "go" : i === 1 ? "plain" : "link"}" href="${h}">${t}</a>`;
  const shots = [];
  PARTS.forEach((p) => p.shots.forEach((s, k) => shots.push({ ...s, part: p.id, k })));
  // (Divya, 12 Dec, later: her first words "in the middle, like the main thing, and Curl to be interactive, as she is the
  // main one; set apart from the parts above".) The whole window: her words above her and below her, centred, and she
  // in the middle (scene.js: the camera straight on her, a soft light behind her; she turns to follow you, and answers
  // a tap)
  const WHO = `<section class="part hero" id="who" data-kind="hero"><div class="hwrap"><div class="htop"><h1>${TOP.h1}</h1><p class="hsub">${TOP.also} <b>${TOP.say}</b></p></div>
<div class="hbot"><p class="hlead">${TOP.more}</p><div class="acts">${TOP.acts.map(btn).join("")}</div><ul class="speaks">${TOP.speaks.map(([a, b]) => `<li>${a}<small>${b}</small></li>`).join("")}</ul></div></div></section>`;
  const html = []; let n = 0;
  PARTS.forEach((p, i) => {
    const head = `<p class="kicker">0${i + 1} · ${p.nav}</p><h2>${p.h}</h2><p class="lead">${p.lead}</p>${rowsHTML(p)}${stepsHTML(p)}`;
    const lines = p.shots.some((s) => s.cap) ? `<div class="lines">${p.shots.map((s, k) => `<button type="button" data-n="${n + k}"><span>${s.cap}</span></button>`).join("")}</div>` : "";
    html.push(`<section class="part" id="${p.id}" data-kind="part" style="--tall:105vh"><div class="panel">${head}${lines}${smallHTML(p)}</div></section>`);
    n += p.shots.length;
  });
  html.push(WHO);
  // her memory: Nenai (Divya, 11 Dec), and since 12 Dec (later) Curl and Nenai shaking hands, a character each, joined
  html.push(`<section class="part npair" id="nenai" data-kind="nenai"><div class="nwrap">${nenaiHTML()}</div></section>`);
  html.push(`<section class="part" id="know" data-kind="know"><div class="panel"><h2>${KNOW.h}</h2>${knowHTML()}</div></section>`);
  // (12 Dec, very last: her last words a sentence a line: "No starting over." / "No explaining yourself again.")
  const lines = (t) => t.split(/(?<=[.!?])\s+/).map((x) => `<span class="ln">${x}</span>`).join(" ");
  html.push(`<section class="part" id="last" data-kind="last"><div class="panel"><h2>${lines(LAST.h)}</h2><p class="lead">${LAST.p}</p><div class="acts">${LAST.acts.map(btn).join("")}</div></div></section>`);
  // (12 Dec, very last: "some lag".) Put in a part a frame, not all at once: all at once, working out where everything
  // on it goes held her house still for a moment, while her name stood
  main.innerHTML = "";
  for (const h of html) { main.insertAdjacentHTML("beforeend", h); await new Promise((r) => requestAnimationFrame(() => r())); }
  foot.innerHTML = footHTML();

  const sections = [...main.querySelectorAll(".part")].map((el) => ({ id: el.id, el, kind: el.dataset.kind }));
  sections[0].el.classList.add("here");
  const firstPart = main.querySelector('.part[data-kind="part"]');
  addEventListener("scroll", () => {
    document.body.style.setProperty("--cover", Math.max(0, innerHeight - foot.getBoundingClientRect().top) + "px");
    meter.style.transform = `scaleY(${Math.min(1, scrollY / Math.max(1, foot.offsetTop - innerHeight))})`;
    count.style.visibility = scrollY > document.getElementById("know").offsetTop - innerHeight * 0.5 ? "hidden" : "";
    count.classList.toggle("on", !!firstPart);
  }, { passive: true });

  const open = zoomer();
  const film = document.createElement("video");                          // (no film now; the room is handed an empty one)
  let shown = -1;
  const { startScene } = await import("./scene.js?v=41");
  const scene = await startScene({ canvas, sections, shots, parts: PARTS.map((p) => p.id), film, gallery: "slide", sound, skip: true, foot, easeScroll: true, mark: { path: NENAI_MARK_PATH, beads: NENAI_MARK_BEADS }, paused: () => !document.documentElement.classList.contains("app"), onLanded: () => {}, onPhone: (i) => open(shots[i]),
    onShot(i) { if (i === shown) return; shown = i; count.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b> / ${shots.length}`; } });
  for (const b of main.querySelectorAll(".lines button")) { b.addEventListener("pointerenter", () => scene.hot(+b.dataset.n)); b.addEventListener("pointerleave", () => scene.hot(null)); b.addEventListener("click", () => open(shots[+b.dataset.n])); }
  return scene;
}
