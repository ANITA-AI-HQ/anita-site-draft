/* Sound for the 3D designs (Divya, 10 Dec 2026: "keep relevant sound"). Her own little noises are J's files
   (../sounds/, unchanged), and her own moves say when each is made (companion.json): her hello, "wee" on a jump, a
   step, a giggle, her dance tune. This file only plays them, and adds a soft thud, made by the browser, as a letter
   is kicked or comes to rest. A browser lets a page make sound only after a click, a tap or a key, so the first
   arrival of her name is silent unless the visitor has clicked; "play it again" is heard whole.
   Off and on with the loudspeaker button; the choice lasts while the tab is open (sessionStorage, no cookie). */
export function makeSound(folder, names, { clean = false } = {}) {
  // clean (option 2, Divya 11 Dec: "no sync in voice and reaction"): her voice comes at the frame of the move that
  // makes it, never dropped for a sound before it: a new word of hers cuts the one before short (so there is still
  // only one at a time), and her little noises (sparkles, pops, pats) are left out while she is talking. Each of her
  // can be given `live`, so only the one the camera is on is heard, and a Curl that is touched is always heard.
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  const ctx = new Ctx(), out = ctx.createGain();
  let on = sessionStorage.getItem("curl-sound") !== "off";
  out.gain.value = on ? 0.8 : 0;
  out.connect(ctx.destination);
  const wake = () => ctx.state === "suspended" && ctx.resume();
  for (const type of ["pointerdown", "keydown", "touchend"]) addEventListener(type, wake, { passive: true });
  const buffers = new Map();
  for (const name of names) fetch(folder + name + ".mp3").then((r) => r.arrayBuffer()).then((d) => ctx.decodeAudioData(d)).then((b) => buffers.set(name, b)).catch(() => {});
  let lastVoice = 0, busy = 0;                                            // one of her noises at a time: a new one waits out the one before it
  const WORDS = new Set(["aww", "boing", "boop", "gasp", "giggle", "heh", "hello", "hmm", "huh", "hup", "love", "mhm", "mm", "nuhuh", "oh", "sigh", "snore", "tada", "wee", "woozy", "yawn", "yay", "dance"]);
  let talking = null, lastBit = 0;                                         // (clean: the word of hers now playing)
  function startClean(name, gain, playing, forced) {
    const buffer = buffers.get(name);
    if (!on || !buffer || ctx.state !== "running") return null;
    const now = ctx.currentTime, word = WORDS.has(name);
    if (word) {
      if (talking && talking.ends > now) {
        if (talking.forced && !forced && talking.ends - now > 0.15) return null;   // (what a touch made her say is not cut by her story)
        talking.volume.gain.setValueAtTime(talking.volume.gain.value, now); talking.volume.gain.linearRampToValueAtTime(0, now + 0.06); talking.source.stop(now + 0.08);
      }
    } else {
      if (talking && talking.ends > now + 0.05) return null;
      if (now - lastBit < 0.14) return null;
      lastBit = now; gain *= 0.7;
    }
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = buffer; volume.gain.value = gain;
    source.connect(volume).connect(out); source.start();
    const one = { source, volume, name, ends: now + buffer.duration, forced };
    if (word) talking = one;
    playing.add(one);
    source.onended = () => { playing.delete(one); if (talking === one) talking = null; };
    return one;
  }
  function start(name, gain, playing) {
    const buffer = buffers.get(name);
    if (!on || !buffer || ctx.state !== "running") return null;
    if (ctx.currentTime < busy) return null;
    busy = ctx.currentTime + Math.min(buffer.duration, 1.1) * 0.9;
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = buffer; volume.gain.value = gain;
    source.connect(volume).connect(out); source.start();
    const one = { source, volume, name, ends: ctx.currentTime + buffer.duration };
    playing.add(one);
    source.onended = () => playing.delete(one);
    return one;
  }
  return {
    get on() { return on; },
    get heard() { return on && ctx.state === "running"; },
    set(v) { on = v; sessionStorage.setItem("curl-sound", v ? "on" : "off"); out.gain.setTargetAtTime(v ? 0.8 : 0, ctx.currentTime, 0.05); if (v) ctx.resume(); },
    // what one of her is given as her voice (the shape her own code expects): `gain` how loud she is, `skip` the noises she leaves out
    voice(gain = 1, skip = [], { live = null, forced = null } = {}) {
      const playing = new Set();
      return {
        ctx, playing,
        play(name, g = 1) {
          if (skip.includes(name)) return null;
          if (clean) { const f = !!(forced && forced()); if (!f && live && !live()) return null; return startClean(name, g * gain, playing, f); }
          if (name === "hello" || name === "yay") { if (ctx.currentTime - lastVoice < 1.2) return null; lastVoice = ctx.currentTime; }   // never two hellos at once
          return start(name, g * gain, playing);
        },
        hush(longerThan = 0.5, seconds = 0.15) {
          const now = ctx.currentTime;
          for (const one of playing) { if (one.ends - now <= longerThan) continue; one.volume.gain.setValueAtTime(one.volume.gain.value, now); one.volume.gain.linearRampToValueAtTime(0, now + seconds); one.source.stop(now + seconds + 0.02); playing.delete(one); }
        },
        mouth() { return null; },
      };
    },
    one(name, gain = 1) { return clean ? startClean(name, gain, new Set(), false) : start(name, gain, new Set()); },
    // a letter comes to rest (clean): one soft, round note, like a wooden marimba bar; each letter a step higher
    note(freq = 523.25, strength = 1) {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime, lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass"; lp.frequency.value = 2600; g.gain.value = 0.22 * strength;
      lp.connect(g).connect(out);
      for (const [mul, amp, len] of [[1, 1, 0.9], [4, 0.14, 0.18], [2.01, 0.12, 0.45]]) {
        const o = ctx.createOscillator(), e = ctx.createGain();
        o.type = "sine"; o.frequency.value = freq * mul;
        e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(amp, t + 0.006); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(e).connect(lp); o.start(t); o.stop(t + len + 0.05);
      }
    },
    // a balloon pops: a short burst of noise and a falling note (as on the playground page)
    snap() {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * 0.07), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; bp.type = "bandpass"; bp.frequency.setValueAtTime(3400, t); bp.frequency.exponentialRampToValueAtTime(900, t + 0.06); bp.Q.value = 0.6; g.gain.value = 0.55;
      src.connect(bp).connect(g).connect(out); src.start(t);
      const osc = ctx.createOscillator(), g2 = ctx.createGain();
      osc.type = "triangle"; osc.frequency.setValueAtTime(520, t); osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
      g2.gain.setValueAtTime(0.25, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      osc.connect(g2).connect(out); osc.start(t); osc.stop(t + 0.12);
    },
    // a letter on the move: a low rumble of something heavy rolling or sliding, fading as it slows
    roll(seconds = 2, strength = 1, pitch = 160) {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      let v = 0; for (let i = 0; i < n; i++) { v = v * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = v * 6; }
      const src = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; lp.type = "lowpass"; lp.frequency.setValueAtTime(pitch * 2.2, t); lp.frequency.exponentialRampToValueAtTime(pitch * 0.7, t + seconds);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * strength, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
      src.connect(lp).connect(g).connect(out); src.start(t);
    },
    // the l floats down: a soft breath of air
    breeze(seconds = 3) {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * seconds), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; bp.type = "bandpass"; bp.Q.value = 0.8; bp.frequency.setValueAtTime(1400, t); bp.frequency.exponentialRampToValueAtTime(500, t + seconds);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + seconds * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
      src.connect(bp).connect(g).connect(out); src.start(t);
    },
    // a soft thud: a letter is kicked, or comes to rest
    thud(strength = 1, pitch = 78) {
      if (!on || ctx.state !== "running") return;
      const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(pitch * 1.9, t); osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * strength, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      osc.connect(g).connect(out); osc.start(t); osc.stop(t + 0.36);
    },
  };
}
