/* Steady frames for option 2's page on any computer or phone (Divya, 11 Dec 2026: "smoothness when I scroll is very,
   very important, the highest priority"; "it should work on any size of system or phone").

   Measured on an ordinary laptop (Intel Iris Xe, 1920 x 1080): Curl's own stage spends 7.7 ms of every frame on its
   finish alone (4x smoothing of edges, then her glow, at the full size of the window) before anything is drawn in it.
   Here, without changing her own files (../3d/curl/ stay copies of the app's): edges smoothed 2x, which on these fine
   lines looks the same; the glow worked out at half size, which, being a blur, looks the same; and how sharp the whole
   picture is drawn is chosen from the size of the screen, then lowered a step (at most twice, never raised again, so
   it never see-saws) if the computer still cannot keep up. */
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
  // watch: two seconds at a time, after the first eight (while things load, a frame can be slow once); a step down
  // (to 85%, at most twice, not below 0.75) only after two slow stretches running (frames slower than 50 a second)
  let t = 0, n = 0, sum = 0, steps = 0, settle = 8, slow = 0;
  return function watch(dt) {
    if (steps >= 2 || document.hidden) return;
    if ((settle -= dt) > 0) return;
    t += dt; n++; sum += dt;
    if (t < 2) return;
    const avg = sum / n; t = n = sum = 0;
    slow = avg > 1 / 50 ? slow + 1 : 0;
    if (slow >= 2 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.85); steps++; slow = 0; settle = 3; set(); }
  };
}
