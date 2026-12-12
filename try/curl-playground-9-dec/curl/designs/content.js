/* Every word and picture of Curl's page (index.html / play.html), once, for the three designs to lay out their own
   way. Nothing here is new: the App Store words Dee set on 13 Oct, the app's twelve pictures and what is written to
   each. A design may place them differently; it may not change or drop them. */
const A = "../img/app/";
export const STORE = "https://apps.apple.com/app/id6815213018";
export const FILM = { src: "../media/curl-film-cut2.mp4", poster: "../media/curl-film-poster.jpg", label: "Curl’s film: every feature, 95 seconds, no sound" };

export const TOP = {
  h1: "Meet Curl, a tiny companion with a big memory.",
  also: "And she helps with your day.",
  say: "She lives in a little house on your phone.",
  more: "Tell her about your day, your people and your plans, and she keeps it. Next time you talk, she picks up right where you left off. No starting over. No explaining yourself again.",
  acts: [["See what she keeps", "#memory"], ["How to talk to her", "#talk"], ["Free on the App Store", STORE]],
  speaks: [["English", "talk or type"], ["தமிழ்", "Tamil, talk or type"], ["iPhone", "on the App Store"], ["Android", "being built"]],
};

export const PARTS = [
  { id: "talk", nav: "Talk however you like", h: "Talk however you like.",
    lead: "Hold the button and speak. Type when you can’t talk. Or call her on video and show her what you see.",
    shots: [
      { src: A + "house.webp", alt: "Her house, drawn in light lines, with Curl at her desk, the words Hold to talk. I’ll remember., and two buttons: hold to talk and video call.", cap: "<b>Hold to talk,</b> or call her on video." },
      { src: A + "chat.webp", alt: "Curl, big, in her room, with a box at the bottom to message her.", cap: "<b>Or type.</b> She is right there in her room." },
      { src: A + "calls.webp", alt: "Her calls: what she kept from each video call, in her words, never the pictures, each one with a way to forget it.", cap: "<b>Her calls.</b> What she kept from each one, never the pictures." },
    ] },
  { id: "day", nav: "Your day", h: "Your day, in one ring around her.",
    lead: "Swipe up from her house, and your day sits in a ring around her.",
    rows: [["Today", "How you slept, your steps, the weather and what is next."], ["She noticed", "Something she worked out about you, like “You like walking after lunch.”"], ["Her map", "The people, places and things she knows, and how they join up."], ["To-do", "Your list, ticked off as you go."], ["Connected", "She reads only what you connect. Unplug any of it, any time."]],
    small: "<b>Apple Health, if you want:</b> switch it on and she notices your sleep, steps, resting heart rate and workouts. Your health data is never sent to any AI company, never used for ads and never sold.",
    shots: [{ src: A + "ring.webp", alt: "Her day page: Curl in the middle of a ring with Today, Noticed, Map, To-do and Connected around her, and below it today’s sleep, steps and weather and what she noticed." }] },
  { id: "memory", nav: "Her memory is yours", h: "Her memory is yours.",
    lead: "Everything she knows about you sits on one page. Read it, search it, fix a line, erase a line, or take a copy. Delete your account and it all goes. Never sold. Never used for ads.",
    shots: [
      { src: A + "memory.webp", alt: "Her memory: each line she keeps, with where it came from, under the day she learned it, and a search box.", cap: "<b>Every line has where it came from.</b> Search what she knows." },
      { src: A + "fix.webp", alt: "A line fixed: before, Your sister Divya lives in Pune; now, Your sister Priya lives in Pune, fixed by you today.", cap: "<b>Tap a line to fix it.</b> Before and now, side by side." },
      { src: A + "forgotten.webp", alt: "Forgotten: the lines she set aside, each with Bring back and Erase for good, and how many days are left.", cap: "<b>Swipe a line away.</b> Bring it back within 30 days, or erase it for good." },
    ] },
  { id: "map", nav: "Her map of you", h: "Her map of you.",
    lead: "She draws what she knows about you as a map: the people, the places and the things you love, and how they join up. The longer you talk, the more it grows.",
    small: "The map’s middle shows your own name; in this picture it says “You”. The names are made up.",
    shots: [{ src: A + "map.webp", alt: "Her map of you: points of light joined by fine lines, each a person, a place or a thing, like Chennai, rainy evenings and sci-fi films, around You in the middle." }] },
  { id: "import", nav: "From another AI", h: "Bring what another AI knows.",
    lead: "Paste what ChatGPT says about you, and it comes in as cards, one thing each. Keep what is true, fix what is half right, let go of the rest. Only then does she keep it.",
    shots: [{ src: A + "import.webp", alt: "From another AI: what ChatGPT says about you, one card each, with Keep, Fix and Let go under every card." }] },
  { id: "life", nav: "Her life", h: "She has a life of her own.",
    lead: "She wanders her house, watches TV and sleeps at night. When it rains or snows where you are, it can rain or snow at her place too. She writes you four cards a day and keeps a diary with her own pencil sketches.",
    shots: [{ src: A + "diary.webp", alt: "Her diary: a page for Tuesday with a pencil sketch of a coffee cup she drew for you, and what she wrote about your day." }] },
  { id: "replies", nav: "Who writes her replies", h: "You decide who writes her replies.",
    lead: "She asks before your first talk.",
    steps: [["She asks first.", "Before your first talk, she asks who should write her replies."], ["Say yes,", "and an outside AI model writes them: what you say, and what she needs to answer it, goes to the company that runs it."], ["Or keep it Private,", "and only our own model answers. A video call uses the outside model, in Private too, and asks you first."]],
    shots: [
      { src: A + "consent.webp", alt: "Who writes the replies: what saying yes means, what Private means, and two buttons, Yes, use Claude and Keep it Private.", cap: "<b>Who writes the replies.</b> Her question, before your first talk." },
      { src: A + "offrecord.webp", alt: "A chat with Off the record switched on: the lines say off the record, and the bar says we keep none of this.", cap: "<b>Off the record.</b> Switch it on, and she keeps none of it." },
    ] },
];

export const KNOW = { id: "know", nav: "Good to know", h: "Good to know.", qa: [
  ["Which languages does she speak?", "She speaks English and Tamil."], ["Can I call her something else?", "She answers to any name you give her."],
  ["Can she remind me of things?", "She reminds you of things when you ask."], ["Is she a person?", "She is an AI, not a person, and she says so."],
  ["Who is she for?", "Adults, 18 and over."], ["What does she cost?", "She is free, with nothing to buy."],
  ["When can I meet her?", "She is on the App Store for iPhone, free, in India, the UK and the US. Android is being built."], ["Who makes her?", "ANITA, an AI company from Chennai."]] };

// Her memory: Nenai (Divya, 11 Dec: "talk about Curl using Nenai, and Nenai's specification"). Every word but the first
// line and the kicker is the ANITA site's own Nenai part, word for word (anita-website, options/flythrough-d.html,
// #nenai). FOR DEE: the first line, "Curl remembers with Nenai.", is new words on Curl's site; Divya says it is true.
// Nenai (Divya, 12 Dec, later: "a Curl site, like any AI app's, does not explain the memory under it in full: show
// Curl and Nenai shaking hands, a character each", with a picture of two clay figures joined by a link). One page: a
// line, a row for each of them, and the two of them side by side, joined (scene.js draws Nenai as a little filing
// cabinet with eyes, as ANITA's drawing of Nenai has it). Every word is one the ANITA site already says in public: its
// Nenai heading, its labels "For people" and "For developers", "Visit Nenai" and "Private beta". "Her memory · Nenai"
// is ours: for Dee. Nothing from Nenai's own site, which is not to go online yet, and no scores or ranks.
export const NEN = { kicker: "Her memory · Nenai", h: ["Nenai, the memory under Curl,", "for any AI app."], curl: ["Curl", "For people"], nenai: ["Nenai", "For developers"],
  visit: ["Visit Nenai", "https://nenai.ai/"], tag: "Private beta" };
// Nenai's mark, as on its cabinet in ANITA's drawing of Nenai (img/nenai-memory.svg, from the ANITA site): six beads in
// a curl, in Nenai's orange to pink
export const NENAI_MARK_PATH = "M111.11,119.10C106.96,131.67 98.88,133.58 89.79,128.89A17,17 0 1 0 97.63,150.68C101.65,141.27 109.09,137.59 120.30,144.63ZM81.72,127.00C68.95,127.22 64.39,120.37 65.86,109.96A14,14 0 1 0 51.43,121.99C61.93,122.42 67.84,128.14 65.33,140.66ZM63.62,100.19C57.11,90.51 60.32,83.84 68.63,79.98A11,11 0 1 0 54.48,75.51C59.06,83.44 57.86,90.75 46.98,94.93ZM73.98,74.63C78.09,65.77 84.34,65.01 90.98,69.47A9,9 0 1 0 88.06,57.77C84.30,64.83 78.43,67.10 70.62,61.22ZM95.05,70.95C102.83,71.77 104.82,76.31 103.24,82.18A7,7 0 1 0 111.22,77.11C105.23,76.05 101.96,72.32 104.51,64.93Z";
export const NENAI_MARK_BEADS = [[132, 126, 22], [82, 144, 17], [52, 108, 14], [64, 70, 11], [96, 62, 9], [110, 84, 7]];
const nenMark = () => `<svg viewBox="34 38 124 128" aria-hidden="true"><defs><linearGradient id="nmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB15C"/><stop offset="1" stop-color="#FF4F9A"/></linearGradient></defs><g fill="url(#nmg)">${NENAI_MARK_BEADS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}<path d="${NENAI_MARK_PATH}"/></g></svg>`;
export const nenaiHTML = () => {
  const tick = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>`;
  const more = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 6l6 6-6 6"/></svg>`;
  const link = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l2.8-2.8a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-2.8 2.8a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>`;
  return `<div class="ncol"><div class="ntop"><p class="nk"><i></i>${NEN.kicker}</p><h2><span>${NEN.h[0]}</span> <b>${NEN.h[1]}</b></h2>
<div class="nrows"><div class="nrow"><img class="nic" src="../img/icon-128.png" alt="" width="40" height="40"><div class="nname"><b>${NEN.curl[0]}</b><small>${NEN.curl[1]}</small></div><span class="nend ok" aria-hidden="true">${tick}</span></div>
<a class="nrow" href="${NEN.visit[1]}"><span class="nic nmark">${nenMark()}</span><div class="nname"><b>${NEN.nenai[0]}</b><small>${NEN.nenai[1]}</small></div><span class="nend go" aria-hidden="true">${more}</span></a></div></div>
<div class="nbot"><a class="pill go" href="${NEN.visit[1]}">${NEN.visit[0]} <span aria-hidden="true">&rarr;</span></a><p class="ntag">${NEN.tag}</p></div></div>
<svg class="narc" aria-hidden="true"><defs><linearGradient id="narcg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB15C"/><stop offset=".3" stop-color="#FF4F9A"/><stop offset=".68" stop-color="#8A6CFF"/><stop offset="1" stop-color="#3FE0FF"/></linearGradient></defs><path class="ln"/><circle class="e1" r="3.5"/><circle class="e2" r="3.5"/></svg>
<span class="nlink" aria-hidden="true">${link}</span>`;
};

export const LAST = { h: "No starting over. No explaining yourself again.", p: "Meet Curl, who remembers you. Free on the App Store for iPhone. The app’s pictures use made-up names.", acts: [["Free on the App Store", STORE], ["Made by ANITA", "https://aneeta.ai/"]] };

// small pieces every design writes the same way
export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const rowsHTML = (p) => (p.rows ? `<ul class="rows">${p.rows.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join("")}</ul>` : "");
export const stepsHTML = (p) => (p.steps ? `<ol class="steps">${p.steps.map(([a, b], i) => `<li><span class="n">0${i + 1}</span><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol>` : "");
export const smallHTML = (p) => (p.small ? `<p class="small">${p.small}</p>` : "");
export const knowHTML = () => `<dl class="qa">${KNOW.qa.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join("")}</dl>`;
export const footHTML = () => `<footer class="foot"><div class="cols">
  <div><a class="mark" href="#top" aria-label="Curl by ANITA"><img src="../img/icon-128.png" alt="" width="128" height="128"><span>Curl</span></a><p>A tiny companion with a big memory. Made by ANITA in Chennai.</p></div>
  <div><h4>Curl</h4><a href="#day">Your day</a><a href="#memory">Her memory is yours</a><a href="#map">Her map of you</a><a href="#replies">Who writes her replies</a></div>
  <div><h4>ANITA</h4><a href="https://aneeta.ai/">aneeta.ai</a><a href="mailto:hello@aneeta.ai">hello@aneeta.ai</a></div>
  <div><h4>Legal</h4><a href="https://aneeta.ai/privacy/">Privacy</a><a href="https://aneeta.ai/terms/">Terms</a><a href="https://aneeta.ai/support/">Support</a></div>
</div><div class="base"><span>© 2026 ANITA Artificial Neuro Intelligence Technologies Private Limited, Chennai. No cookies and no trackers on this site.</span><span>A private draft, not published</span></div></footer>`;
export const switchHTML = (now) => `<nav class="pick" aria-label="The three designs">${[["index.html", "All three"], ["a.html", "A · The tour"], ["b.html", "B · The walk"], ["c.html", "C · The shelves"]].map(([h, t]) => `<a href="${h}"${h === now ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
