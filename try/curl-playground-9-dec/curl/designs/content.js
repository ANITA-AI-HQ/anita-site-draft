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
// Nenai, in two pages of their own after her first words (Divya, 12 Dec: "how Curl uses Nenai, what Nenai does, its
// features; not the same layout as the app's features"). Every line here is one the ANITA site already says in public
// (anita-website index.html, 9 Dec): its Nenai section, its Nenai and Curl cards, and its board of what works today.
// Nothing from Nenai's own site, which is not to go online yet, and no test scores or ranks (Dee's rules). The two
// small labels "In Curl" and "In Nenai", and "Her memory · Nenai", are ours: for Dee to look at.
export const NEN = {
  kicker: "Her memory · Nenai",
  h: "Nenai, the memory under Curl, for any AI app.",
  lead: "An AI app usually starts every conversation from nothing. Nenai keeps what each of your users says, in their own words and with the day they said it, finds the lines that answer a question, and forgets when they ask.",
  fig: { src: "../img/nenai-memory.svg", w: 1280, h: 356, alt: "What a person says comes in on a ribbon, in their own words and with the day. The ribbon winds into a roll in the order it was said, a card for each thing said is filed in that person’s drawer, and a question pulls the right cards back out." },
  visit: ["Visit Nenai", "https://nenai.ai/"], tag: "Private beta",
  h2: "What works today, and what is still the plan.",
  curl: { label: "In Curl", chat: { me: "What should I get Amma for her birthday?", it: "Her birthday’s on 12 January. In March you said she’d love a good filter-coffee set.", used: "2 things she remembered" },
    b: "She remembers.", p: "Names, dates, plans, and the small things you mention once, and where she learned each.", st: ["ok", "The memory engine that runs Curl", "Works today"] },
  nenai: { label: "In Nenai", card: { when: "[9:00 am on 1 November, 2026] user", rank: "RANK 1", words: "I signed the lease for a flat in Baner yesterday.", date: "happened on 2026-10-31 (Sat)" },
    b: "The memory under Curl, for any AI app.", p: "It keeps what each person says, with the day they said it.", st: ["half", "Nenai for developers", "Draft, not open yet"] },
};
// the first page: what Nenai does, as the ANITA site shows it (its drawing across the whole width); the second: the same
// memory as you meet it in Curl and as Nenai keeps it, side by side, each with where it stands today
export const nenaiPagesHTML = () => {
  const st = ([k, a, b]) => `<p class="nst ${k}"><i></i><span>${a}</span><b>${b}</b></p>`;
  const one = `<p class="nk"><i></i>${NEN.kicker}</p><h2>${NEN.h}</h2><p class="nlead">${NEN.lead}</p>
<figure class="nfig"><img src="${NEN.fig.src}" width="${NEN.fig.w}" height="${NEN.fig.h}" alt="${NEN.fig.alt}" loading="lazy" decoding="async"></figure>
<div class="nacts"><a class="pill plain" href="${NEN.visit[1]}">${NEN.visit[0]}</a><span class="ntag">${NEN.tag}</span></div>`;
  const c = NEN.curl, n = NEN.nenai;
  const two = `<p class="nk"><i></i>${NEN.kicker}</p><h2>${NEN.h2}</h2>
<div class="ncols">
  <div class="ncol"><span class="nl">${c.label}</span>
    <div class="ncard nchat"><span class="nlab">Curl</span><p class="me">${c.chat.me}</p><p class="it">${c.chat.it}</p><p class="used"><i></i>${c.chat.used}</p></div>
    <p class="nsay"><b>${c.b}</b> ${c.p}</p>${st(c.st)}</div>
  <div class="ncol"><span class="nl">${n.label}</span>
    <div class="ncard nmem"><div class="when"><span>${n.card.when}</span><em>${n.card.rank}</em></div><p class="words">${n.card.words}</p><div class="date">${n.card.date}</div></div>
    <p class="nsay"><b>${n.b}</b> ${n.p}</p>${st(n.st)}</div>
</div>`;
  return [one, two];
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
