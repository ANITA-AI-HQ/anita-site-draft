// Her app's part of the page, for option 2's single page (Divya, 11 Dec: "everything is a single site"): after her
// house, out of her TV, the app's screens as signs, then her first words, the questions, the last word and the foot.
// The same parts, words and 3D room as w.html coming from option 2 (w.html?from=o2); built here into the page that
// already holds her house, so nothing is loaded as a new page. Every word and picture: content.js.
import { TOP, PARTS, KNOW, LAST, STORE, rowsHTML, stepsHTML, smallHTML, knowHTML, footHTML, nenaiHTML } from "./content.js?v=2";
import { zoomer } from "./shared.js";

export async function startApp({ canvas, sound = null }) {
  const main = document.getElementById("main"), foot = document.getElementById("foot");
  const meter = document.getElementById("meter"), count = document.getElementById("count");
  const btn = ([t, h], i) => `<a class="pill ${i === 0 ? "go" : i === 1 ? "plain" : "link"}" href="${h}">${t}</a>`;
  const shots = [];
  PARTS.forEach((p) => p.shots.forEach((s, k) => shots.push({ ...s, part: p.id, k })));
  const WHO = `<section class="part" id="who" data-kind="about"><div class="panel"><h1>${TOP.h1}</h1><p class="also">${TOP.also}</p><p class="say">${TOP.say}</p><p class="lead">${TOP.more}</p><div class="acts">${TOP.acts.map(btn).join("")}</div><ul class="speaks">${TOP.speaks.map(([a, b]) => `<li>${a}<small>${b}</small></li>`).join("")}</ul></div></section>`;
  let html = "", n = 0;
  PARTS.forEach((p, i) => {
    const head = `<p class="kicker">0${i + 1} · ${p.nav}</p><h2>${p.h}</h2><p class="lead">${p.lead}</p>${rowsHTML(p)}${stepsHTML(p)}`;
    const lines = p.shots.some((s) => s.cap) ? `<div class="lines">${p.shots.map((s, k) => `<button type="button" data-n="${n + k}"><span>${s.cap}</span></button>`).join("")}</div>` : "";
    html += `<section class="part" id="${p.id}" data-kind="part" style="--tall:105vh"><div class="panel">${head}${lines}${smallHTML(p)}</div></section>`;
    n += p.shots.length;
  });
  html += WHO;
  html += `<section class="part" id="nenai" data-kind="about"><div class="panel">${nenaiHTML()}</div></section>`;   // her memory: Nenai (Divya, 11 Dec)
  html += `<section class="part" id="know" data-kind="know"><div class="panel"><h2>${KNOW.h}</h2>${knowHTML()}</div></section>
<section class="part" id="last" data-kind="last"><div class="panel"><h2>${LAST.h}</h2><p class="lead">${LAST.p}</p><div class="acts">${LAST.acts.map(btn).join("")}</div></div></section>`;
  main.innerHTML = html;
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
  const { startScene } = await import("./scene.js?v=35");
  const scene = await startScene({ canvas, sections, shots, parts: PARTS.map((p) => p.id), film, gallery: "slide", sound, skip: true, foot, easeScroll: true, paused: () => !document.documentElement.classList.contains("app"), onLanded: () => {}, onPhone: (i) => open(shots[i]),
    onShot(i) { if (i === shown) return; shown = i; count.innerHTML = `<b>${String(i + 1).padStart(2, "0")}</b> / ${shots.length}`; } });
  for (const b of main.querySelectorAll(".lines button")) { b.addEventListener("pointerenter", () => scene.hot(+b.dataset.n)); b.addEventListener("pointerleave", () => scene.hot(null)); b.addEventListener("click", () => open(shots[+b.dataset.n])); }
  return scene;
}
