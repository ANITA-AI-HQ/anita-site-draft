/* Small things the three designs share: her film (plays by itself while it is in view, as on play.html), a picture
   opened as tall as the window, and the round of small performances the four on her name give. */
import { FILM } from "./content.js";

export const filmHTML = () => `<div class="film" id="film" aria-label="${FILM.label}"><video muted playsinline loop preload="none" poster="${FILM.poster}"><source src="${FILM.src}" type="video/mp4"></video><button class="play" type="button" aria-label="Play Curl’s film"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15a1 1 0 0 0 1.500.86l12.500-7.500a1 1 0 0 0 0-1.720L8.500 3.640A1 1 0 0 0 7 4.500z"/></svg></button></div>`;

export function runFilm(el = document.getElementById("film")) {
  if (!el) return;
  const v = el.querySelector("video"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let held = false;
  const play = () => { const q = v.play(); if (q && q.catch) q.catch(() => {}); };
  v.addEventListener("play", () => el.classList.add("on"));
  v.addEventListener("pause", () => el.classList.remove("on"));
  el.addEventListener("click", () => { if (v.paused) { held = false; play(); } else { held = true; v.pause(); } });
  if (!calm) new IntersectionObserver((es) => { const k = es[es.length - 1].intersectionRatio; if (k >= 0.6) { if (!held) play(); } else if (k < 0.3 && !v.paused) v.pause(); }, { threshold: [0, 0.3, 0.6, 0.85] }).observe(el);
}

export function zoomer() {
  const z = document.createElement("div");
  z.className = "zoom";
  z.innerHTML = '<img alt=""><p></p>';
  document.body.appendChild(z);
  z.addEventListener("click", () => z.classList.remove("on"));
  addEventListener("keydown", (e) => { if (e.key === "Escape") z.classList.remove("on"); });
  return (shot) => { z.querySelector("img").src = shot.src; z.querySelector("img").alt = shot.alt; z.querySelector("p").innerHTML = shot.cap || ""; z.classList.add("on"); };
}

// The four on her name take turns: one steps up, does her piece, and the next follows. `acts` is, for each of
// them, a list of pieces: a clip's name, or "face:<name>". A click on one of them (or her letter) is her turn at once.
export function show(cast, { every = 3200, onTurn } = {}) {
  let i = -1, timer = 0;
  const LOOPS = { dance: 2.8, excited: 2, talk: 2, listen: 2, look_around: 2.4, tail_wag: 2, giggle: 1.6, walk: 1.8, dizzy: 2, think: 2.2 };
  function turn(k) {
    i = k;
    const m = cast[k], me = m.el.curl;
    const piece = m.acts[(m.n = ((m.n || 0) + 1)) % m.acts.length];
    if (me) { if (piece.startsWith("face:")) me.face(piece.slice(5), 2); else me.aside(piece, LOOPS[piece] || 0); }
    if (onTurn) onTurn(m, k);
  }
  const next = () => { if (!document.hidden && scrollY < innerHeight * 0.7) turn((i + 1) % cast.length); };
  cast.forEach((m, k) => m.el.addEventListener("curl-tap", () => { clearInterval(timer); turn(k); timer = setInterval(next, every); }));
  timer = setInterval(next, every);
  return { turn };
}
