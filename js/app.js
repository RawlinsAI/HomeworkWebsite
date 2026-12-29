/* Rawlins PSHCE: the website itself. Content comes from data/*.js; storage, scheduling and marking from js/core.js. */
(function(){
"use strict";
const D = PSHCE; D.finishLoad();
/* Years that have topics in this build (the Year 7 pilot export has Year 7 only) */
const YEARS = () => [...new Set(D.topics.map(t => t.year))].sort((a,b) => a - b);
const P = () => D.P();
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const app = $("#app");
const SUPPORT_EMAIL = "helpme@rawlins.embracemat.org";

/* ---------- Icons: one stroke style throughout ---------- */
const I = {
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M6 19h13v2H6a2 2 0 0 1 0-4"/>',
 cards:'<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
 abc:'<path d="M4 18 8 6l4 12M5.5 14h5"/><path d="M14 6h3.5a2.5 2.5 0 0 1 0 5H14zM14 11h4a2.5 2.5 0 0 1 0 5h-4z"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="m9 15 2 2 4-4"/>',
 sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
 repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
 fork:'<path d="M6 3v6a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3M12 15v6"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h0"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
 puzzle:'<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3h7z"/>',
 check:'<path d="m5 12 5 5 9-10"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>', arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 left:'<path d="M19 12H5M11 6l-6 6 6 6"/>', chev:'<path d="m9 6 6 6-6 6"/>', lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', heart:'<path d="M12 20s-7-4.4-9-8.6A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 9 5.1C19 15.6 12 20 12 20z"/>',
 sound:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>', half:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', skip:'<path d="M5 5l9 7-9 7zM18 5v14"/>', shuffle:'<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>', home:'<path d="M3 11 12 3l9 8M5 9v12h14V9"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/>', list:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 zin:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>', zout:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/>', full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 open:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>', grad:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'
};
const ic = (n, c="") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||""}</svg>`;
const strandC = t => `var(--${(typeof t === "string" ? D.byId[t] : t).strand})`;
const qStrandC = q => `var(--${D.strandOf(q)})`;
const say = t => { const l = $("#live"); l.textContent = ""; setTimeout(() => l.textContent = t, 40); };
function toast(t){ document.querySelectorAll(".toast").forEach(x => x.remove()); const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role","status"); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ---------- Display settings ---------- */
function applySettings(){
  const s = D.settings, r = document.documentElement, v = r.getAttribute("data-theme");
  const dark = s.theme === "dark" || (s.theme !== "light" && (v === "dark" || (v !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)));
  r.classList.toggle("dark", dark); r.classList.toggle("hc", s.contrast === "high");
  r.classList.toggle("t-l", s.text === "l"); r.classList.toggle("t-xl", s.text === "xl");
  r.classList.toggle("rm", s.motion === "reduce");
  $$(".listen").forEach(b => b.hidden = !ttsOK());
}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applySettings);
new MutationObserver(applySettings).observe(document.documentElement, {attributes:true, attributeFilter:["data-theme"]});

/* ---------- Read aloud (browser speech, British English voice where available) ---------- */
const synth = window.speechSynthesis;
const ttsOK = () => !!synth && D.settings.voice !== false;
let voice = null;
/* Prefer voices that run on the device (localService), so the text being read isn't sent to an online speech service.
   Read aloud only ever reads question and feedback text from the site, never what a pupil types. */
function pickVoice(){ if (!synth) return; const all = synth.getVoices(), loc = all.filter(x => x.localService), v = loc.length ? loc : all;
  voice = v.find(x => /en[-_]GB/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; }
if (synth) { pickVoice(); synth.addEventListener?.("voiceschanged", pickVoice); }
function speak(text){
  if (!synth) return toast("Read aloud isn't available in this browser.");
  synth.cancel();
  const u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g," "));
  u.lang = "en-GB"; if (voice) u.voice = voice; u.rate = .95;
  u.onend = u.onerror = () => { $("#tts").hidden = true; };
  $("#tts").hidden = false; $("#ttsp").textContent = "Pause"; $("#ttsp").setAttribute("aria-label","Pause");
  synth.speak(u);
}
$("#ttsp").onclick = () => { const b = $("#ttsp"); if (synth.paused) { synth.resume(); b.textContent = "Pause"; b.setAttribute("aria-label","Pause"); } else { synth.pause(); b.textContent = "Play"; b.setAttribute("aria-label","Play"); } };
$("#ttss").onclick = () => { synth.cancel(); $("#tts").hidden = true; };
const listenBtn = (key, label="Listen", aria) => ttsOK() ? `<button class="listen" data-act="speak" data-say="${esc(key)}" aria-label="${esc(aria || label || "Listen")}">${ic("sound")}${label ? `<span class="lbl">${label}</span>` : ""}</button>` : "";
const SAY = {};   // text to read, keyed by the button
let sayN = 0; const sayKey = t => { const k = "s" + (++sayN); SAY[k] = t; return k; };

/* ---------- State ---------- */
let S = {view:"home", sess:null, arg:null, from:null};

function go(view, arg){
  if (synth) synth.cancel(); $("#tts").hidden = true;
  S.view = view; S.arg = arg || null;
  document.body.classList.toggle("inquiz", view === "quiz");
  const yb = $("#yearBtn"); yb.hidden = !P().me; yb.innerHTML = `${ic("grad")}<span class="lbl">Year ${P().me}</span>`; yb.setAttribute("aria-label", `You're in Year ${P().me}. Change year`);
  (VIEWS[view] || VIEWS.home)(arg);
  if (view !== "quiz") window.scrollTo(0, 0);
  const h = view === "quiz" ? $("#qt") : app.querySelector("h1,[data-focus]"); if (h) { h.setAttribute("tabindex","-1"); h.focus({preventScroll:true}); }
  applySettings();
}

/* ---------- Helpers for question choice ---------- */
const openQs = () => D.openTopics().flatMap(t => t.questions);
const myYear = () => P().me;
const ownQs = () => D.openTopics().filter(t => t.year === myYear()).flatMap(t => t.questions);
const uniq = a => [...new Set(a)];
function mixTypes(n, mode){ if (mode === "mcq") return Array(n).fill("mcq"); if (mode === "sa") return Array(n).fill("sa"); return shuffle(Array.from({length:n}, (_,i) => i < Math.ceil(n/2) ? "mcq" : "sa")); }
const qItem = (id, type) => ({k:"q", id, type, opts:shuffle([0,1,2,3])});
function rankedByPriority(list){ return list.map(q => [q, D.priority(q.id) + Math.random()*.3]).filter(x => x[1] >= 1).sort((a,b) => b[1]-a[1]).map(x => x[0]); }
const unseen = list => list.filter(q => D.stage(q.id) === "new");
const wrongQs = list => list.filter(q => { const r = D.rec(q.id); return r && r.a && !r.ok; });
const dueQs = list => list.filter(q => D.isDue(q.id) && D.rec(q.id).ok);
function takeInto(out, list, n){ for (const q of list) { if (n <= 0) break; if (!out.includes(q)) { out.push(q); n--; } } return out; }

/* ---------- Building sessions ---------- */
const MODE_NAMES = {quick5:"Quick 5", weekly:"Weekly challenge", target:"Target weaknesses", due:"Spaced review", custom:"Custom quiz", section:"Quiz this section", similar:"Similar questions", retry:"Retry incorrect answers", vocab:"Vocabulary test", miscon:"Misconception challenge", apply:"Applying knowledge", sc:"What would you do?", dm:"Decision-making"};
function build(mode, o={}){
  let items = [], title = MODE_NAMES[mode] || "Quiz";
  const all = openQs(), own = ownQs();
  if (mode === "quick5") {
    const pick = [];
    takeInto(pick, rankedByPriority(own.concat(wrongQs(all))), 3);
    takeInto(pick, shuffle(unseen(own)), 5 - pick.length);
    takeInto(pick, shuffle(own), 5 - pick.length);
    takeInto(pick, shuffle(all), 5 - pick.length);
    items = shuffle(pick).map(q => qItem(q.id, "mcq"));
  } else if (mode === "weekly") {
    const pick = [];
    const current = shuffle(own.filter(q => ["new","learning"].includes(D.stage(q.id)))).sort((a,b) => D.topicMastery(a.t).pct - D.topicMastery(b.t).pct);
    takeInto(pick, current, 4);
    takeInto(pick, rankedByPriority(wrongQs(all)), 3);
    takeInto(pick, shuffle(dueQs(all)), 2);
    const earlier = all.filter(q => D.byId[q.t].year < myYear() || D.stage(q.id) === "secure");
    takeInto(pick, shuffle(earlier), 1);
    takeInto(pick, shuffle(own), 10 - pick.length);
    takeInto(pick, shuffle(all), 10 - pick.length);
    const types = mixTypes(pick.length, "mix");
    items = pick.map((q,i) => qItem(q.id, types[i]));
  } else if (mode === "target") {
    const pick = rankedByPriority(all).slice(0, 10);
    if (pick.length < 5) {
      const weakest = D.openTopics().filter(t => t.year <= myYear()).sort((a,b) => D.topicMastery(a.id).pct - D.topicMastery(b.id).pct)[0];
      if (weakest) takeInto(pick, shuffle(weakest.questions), 10 - pick.length);
    }
    const types = mixTypes(pick.length, "mix");
    items = pick.map((q,i) => qItem(q.id, types[i]));
  } else if (mode === "due") {
    const pick = all.filter(q => D.isDue(q.id)).sort((a,b) => D.rec(a.id).due - D.rec(b.id).due).slice(0, 10);
    const types = mixTypes(pick.length, "mix");
    items = pick.map((q,i) => qItem(q.id, types[i]));
  } else if (mode === "custom") {
    const topics = o.topics.filter(D.open);
    const pools = shuffle(topics).map(id => shuffle(D.byId[id].questions).sort((a,b) => D.priority(a.id) - D.priority(b.id)));
    const pick = [];
    while (pick.length < o.len && pools.some(p => p.length)) pools.forEach(p => { if (p.length && pick.length < o.len) pick.push(p.pop()); });
    const types = mixTypes(pick.length, o.style);
    items = shuffle(pick).map((q,i) => qItem(q.id, types[i]));
  } else if (mode === "section") {
    const t = D.byId[o.t], sec = D.sectionOf(o.t, o.s);
    const pick = shuffle(t.questions.filter(q => q.s === o.s));
    takeInto(pick, shuffle(t.questions), 5 - pick.length);
    items = pick.slice(0, 5).map(q => qItem(q.id, "mcq"));
    title = "Quiz this section: " + (sec ? sec.label : t.title);
  } else if (mode === "similar") {
    items = o.ids.map(id => qItem(id, "mcq"));
  } else if (mode === "retry") {
    items = o.items.map(it => Object.assign({}, it, {done:false, right:null, given:"", sug:null, skipped:false, conf:"", again:false, opts:shuffle([0,1,2,3]), rates:null, ch:null, res:null}));
  } else if (mode === "vocab") {
    items = shuffle(o.list).slice(0, 10).map(v => {
      const pool = o.pool.filter(x => x.term !== v.term);
      const same = shuffle(pool.filter(x => x.t === v.t)), rest = shuffle(pool.filter(x => x.t !== v.t));
      const w = same.concat(rest).slice(0, 3).map(x => x.term);
      return {k:"v", t:v.t, s:v.s, q:"Which word or phrase matches this definition?", def:v.def, a:v.term, w, opts:shuffle([0,1,2,3])};
    });
  } else if (mode === "miscon") {
    const near = q => D.byId[q.t].year <= myYear() ? 0 : 1;
    const falses = shuffle(all.filter(q => q.mis)).sort((a,b) => near(a) - near(b)).slice(0, 5)
      .map(q => ({k:"tf", t:q.t, s:q.s, text:q.mis, truth:false, a:q.a, x:q.x, qid:q.id}));
    const trues = shuffle(D.openTopics().filter(t => t.year <= myYear()).flatMap(t => D.vocabOf(t).map(v => ({t:t.id, term:v[0], def:v[1], s:v[2]})))).slice(0, 10 - falses.length)
      .map(v => ({k:"tf", t:v.t, s:v.s, text:`${v.term}: ${v.def.replace(/\.$/,"")}.`, truth:true, x:"This definition matches the knowledge organiser."}));
    items = shuffle(falses.concat(trues));
  } else if (mode === "sc" || mode === "dm") {
    const topics = o.t ? [D.byId[o.t]] : D.openTopics().filter(t => t.year === myYear());
    let list = topics.flatMap(t => t.scenarios);
    if (!o.t) list = shuffle(list).slice(0, 5);
    items = list.map(s => ({k:mode, id:s.id, t:s.t, opts:shuffle([0,1,2,3])}));
    if (o.t) title += ": " + D.byId[o.t].title;
  } else if (mode === "apply") {
    const sc = shuffle(D.openTopics().filter(t => t.year <= myYear()).flatMap(t => t.scenarios)).sort((a,b) => (D.byId[b.t].year === myYear()) - (D.byId[a.t].year === myYear())).slice(0, 3);
    sc.forEach(s => {
      const q = shuffle(D.byId[s.t].questions.filter(q => q.s === s.s))[0] || shuffle(D.byId[s.t].questions)[0];
      items.push(qItem(q.id, "mcq"));
      items.push({k:"sc", id:s.id, t:s.t, opts:shuffle([0,1,2,3])});
    });
  }
  return {mode, title, items, pos:0, extra:0, o};
}
function start(mode, o){
  const sess = build(mode, o);
  if (!sess.items.length) {
    const msg = mode === "due" ? "Nothing is due for review yet. Try Quick 5 instead." : mode === "target" ? "No weak spots yet. Try Quick 5 to get started." : "There aren't enough questions for that yet.";
    toast(msg); return;
  }
  S.sess = sess; go("quiz");
}
const SC = id => D.sc[id] || null;

/* ---------- Recommendation ---------- */
function recommend(){
  const t = D.totals(), all = openQs(), wrong = wrongQs(all).length, w = D.monday(0);
  if (!t.attempted) return {title:"Start with Quick 5", why:"Five quick questions on your year's topics. It takes about two minutes.", act:"start", mode:"quick5", btn:"Start Quick 5"};
  if (t.due >= 3) return {title:`Review ${Math.min(t.due,10)} questions due today`, why:"Recalling them now, just as you start to forget, helps them stick for longer.", act:"start", mode:"due", btn:"Start review"};
  if (wrong >= 3) return {title:"Target your weaknesses", why:`${wrong} questions you found tricky are ready to practise again.`, act:"start", mode:"target", btn:"Practise weak spots"};
  if (P().wc[w] === undefined) return {title:"This week's challenge", why:"Ten questions mixing new learning, earlier mistakes and review.", act:"start", mode:"weekly", btn:"Start the weekly challenge"};
  if (unseen(ownQs()).length) return {title:"Quick 5", why:"Keep going with questions from your year that you haven't tried yet.", act:"start", mode:"quick5", btn:"Start Quick 5"};
  return {title:"What would you do?", why:"Apply what you know to real-life situations.", act:"scen", mode:"sc", btn:"Try a scenario"};
}

/* ---------- Support (homepage and results only) ---------- */
function supportHTML(title){
  return `<section class="card support" aria-labelledby="sup"><h2 id="sup" class="h3" style="font-size:1.25rem;display:flex;gap:8px;align-items:center">${ic("heart")}${title || "Need to talk to someone?"}</h2>
  <ul>
   <li><strong>Talk to a trusted adult</strong>: a parent or carer, your tutor, Head of Year or the school safeguarding team.</li>
   <li><strong>Email the school's safeguarding team</strong>: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></li>
   <li><strong><a href="https://www.childline.org.uk" target="_blank" rel="noopener">Childline</a></strong>: 0800 1111, free and confidential, any time.</li>
   <li><strong><a href="https://giveusashout.org" target="_blank" rel="noopener">Shout</a></strong>: text SHOUT to 85258 for free, 24/7 text support.</li>
   <li><strong><a href="https://www.childline.org.uk/info-advice/bullying-abuse-safety/online-mobile-safety/remove-nude-image-shared-online/" target="_blank" rel="noopener">Report Remove</a></strong>: to get a sexual image of you (if you're under 18) taken down.</li>
   <li><strong>In an emergency</strong>: call 999.</li>
  </ul></section>`;
}

/* =================== VIEWS =================== */
const VIEWS = {};

/* ---------- Year picker ---------- */
VIEWS.pick = function(){
  const me = P().me;
  app.innerHTML = `<div class="wrap"><section class="card pick enter" aria-labelledby="pk"><h1 id="pk">Which year are you in?</h1>
   <p class="muted">This shows you the right topics and personalises your revision. You can change it at any time.</p>
   <div class="years">${YEARS().map(y => `<button class="ychip" data-act="setyear" data-y="${y}" aria-pressed="${me===y}" aria-label="Year ${y}"><small>Year</small><b>${y}</b></button>`).join("")}</div>
   <p class="small muted" style="margin:8px 0 0">${ic("lock")} Saved only on this device. No names or logins.</p></section>
   ${hwEntry()}</div>`;
};

/* ---------- Dashboard ---------- */
VIEWS.home = function(){
  if (!P().me) return VIEWS.pick();
  const me = myYear(), t = D.totals(), rec = recommend(), st = D.streak(), w = D.monday(0), wk = P().wk[w] || {s:0, n:0};
  const goal = P().goal || 2, gp = Math.min(1, wk.s / goal), C = 2*Math.PI*26;
  const weeks = [7,6,5,4,3,2,1,0].map(o => { const k = D.monday(o), n = (P().wk[k]||{}).n || 0; return {o, n}; });
  const maxN = Math.max(10, ...weeks.map(x => x.n));
  const ms = D.MILESTONES.find(m => t.secure < m) || D.MILESTONES[D.MILESTONES.length-1];
  const bests = Object.entries(P().best).map(([m,v]) => `<li>${esc(MODE_NAMES[m]||m)}: <strong>${Math.round(v*100)}%</strong></li>`).join("");
  const wdone = P().wc[w];
  const tile = (icn, title, desc, act, data="", extra="") => `<button class="tile" data-act="${act}" ${data}>${`<span class="ti">${ic(icn)}</span>`}<span><b>${title}</b><small>${desc}</small></span>${extra}${ic("chev","arr")}</button>`;
  const myTopics = D.topics.filter(x => x.year === me);
  const otherYears = YEARS().filter(y => y !== me);
  app.innerHTML = `<div class="wrap">
  ${hwEntry()}
  <div class="hero">
   <section class="card rec enter" aria-labelledby="rect"><span class="yr">${ic("grad")} Year ${me}</span>
    <h1 id="rect">${esc(rec.title)}</h1><p>${esc(rec.why)}</p>
    <button class="btn gold" data-act="${rec.act}" data-mode="${rec.mode}">${esc(rec.btn)}${ic("arrow")}</button></section>
   <div class="stats" role="list" aria-label="Your progress">
    <div class="card stat" role="listitem">${ic("cal")}<b>${st}</b><span>week${st===1?"":"s"} in a row</span></div>
    <div class="card stat" role="listitem">${ic("list")}<b>${t.attempted}</b><span>questions attempted</span></div>
    <div class="card stat" role="listitem">${ic("star")}<b>${t.secure}</b><span>questions secure</span></div>
    <div class="card stat" role="listitem">${ic("repeat")}<b>${t.due}</b><span>due for review</span></div>
   </div>
  </div>

  <div class="areas">
   <section class="card area a-learn" aria-labelledby="al"><h2 id="al"><span class="badge">${ic("book")}</span>Learn</h2><p>Revise from your knowledge organisers.</p><div class="tiles">
    ${tile("book","Knowledge organisers","The original organisers, with zoom","ko","")}
    ${tile("cards","Flashcards","Keywords and questions, hardest first","flash")}
    ${tile("abc","Key vocabulary","Search and test yourself on keywords","vocab")}
    ${tile("eye","Hide and reveal","Cover sections, then test your memory","ko",'data-mode="hide"')}
    ${tile("puzzle","Interactive revision","Pick a section of an organiser to quiz","ko",'data-mode="quiz"')}
   </div></section>
   <section class="card area a-prac" aria-labelledby="ap"><h2 id="ap"><span class="badge">${ic("target")}</span>Practise</h2><p>Retrieval practice that adapts to you.</p><div class="tiles">
    ${tile("bolt","Quick 5","Five questions in about two minutes","start",'data-mode="quick5"')}
    ${tile("cal","Weekly challenge", wdone !== undefined ? `Done this week: ${Math.round(wdone*100)}%. You can try again.` : "Ten personalised questions for this week","start",'data-mode="weekly"')}
    ${tile("target","Target weaknesses","Questions you found tricky or guessed","start",'data-mode="target"')}
    ${tile("sliders","Custom quiz","Choose topics, style and length","custom")}
    ${tile("repeat","Spaced retrieval", t.due ? `${t.due} question${t.due===1?"":"s"} due for review` : "Nothing due right now","start",'data-mode="due"')}
   </div></section>
   <section class="card area a-apply" aria-labelledby="aa"><h2 id="aa"><span class="badge">${ic("chat")}</span>Apply</h2><p>Use your knowledge in real-life situations.</p><div class="tiles">
    ${tile("chat","Real-life scenarios","What would you do?","scen",'data-mode="sc"')}
    ${tile("fork","Decision-making","Sort responses: best, could help or risky","scen",'data-mode="dm"')}
    ${tile("alert","Misconception challenges","True or false? Spot common mistakes","start",'data-mode="miscon"')}
    ${tile("bulb","Reflection questions","Think further about each situation","reflect")}
    ${tile("puzzle","Applying knowledge","Recall a fact, then apply it","start",'data-mode="apply"')}
   </div></section>
  </div>

  <div class="grid2">
   <section class="card pad" aria-labelledby="wg"><div class="sec-h"><h2 id="wg">This week</h2><span class="chip">${ic("cal")}${st} week streak</span></div>
    <div class="goal"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--muted)" stroke-width="8"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--gold)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-gp)}" transform="rotate(-90 32 32)"/></svg>
     <div><p style="margin:0"><strong>${Math.min(wk.s,goal)} of ${goal}</strong> revision sessions this week${wk.s>=goal?": goal reached. Anything extra is a bonus.":"."}</p><p class="small muted" style="margin:2px 0 0">One session a week keeps your streak going. Missing a week just starts a new streak.</p></div></div>
    <h3 style="margin-top:14px;font-size:1rem">Questions answered, last 8 weeks</h3>
    <div class="weeks" role="img" aria-label="Questions answered each week: ${weeks.map(x=>x.n).join(", ")}">${weeks.map(x => `<div><i class="${x.n?"":"z"}" style="height:${Math.max(4, x.n/maxN*76)}px"></i><span>${x.o?x.o+"w":"Now"}</span></div>`).join("")}</div>
   </section>
   <section class="card pad" aria-labelledby="ms"><h2 id="ms" style="margin-bottom:10px">Milestones</h2>
    <p style="margin:0 0 6px"><strong>${t.secure} of ${ms}</strong> questions secure towards your next milestone.</p>
    <div class="prog" style="--p:${Math.min(1,t.secure/ms)}"><b></b></div>
    <p class="small muted" style="margin:8px 0 12px">A question becomes secure when you recall it correctly on three different days.</p>
    <h3 style="font-size:1rem">Personal bests</h3>
    ${bests ? `<ul style="margin:4px 0 0;padding-inline-start:20px">${bests}</ul>` : `<p class="small muted" style="margin:4px 0 0">Finish a quiz of 5 or more questions to set your first personal best.</p>`}
   </section>
  </div>

  <section aria-labelledby="tp" style="margin-bottom:22px"><div class="sec-h"><h2 id="tp">Your topics</h2><span class="legend">Green: secure · Gold: reviewing · Red: learning</span></div>
   <div class="topics">${myTopics.map(topicRow).join("")}</div>
   <details class="others"><summary>${ic("chev")}Other year groups</summary><p class="small muted">Revise earlier years or look ahead. RSE topics for older years are locked.</p>
    ${otherYears.map(y => `<h3 style="margin:16px 0 8px;font-size:1.0625rem">Year ${y}</h3><div class="topics">${D.topics.filter(x => x.year === y).map(topicRow).join("")}</div>`).join("")}</details>
  </section>
  ${supportHTML()}
  </div>`;
};
function topicRow(t){
  const locked = D.locked(t.id), m = D.topicMastery(t.id), n = m.total;
  const bar = `<div class="stack" aria-hidden="true"><i class="st-s" style="width:${m.secure/n*100}%"></i><i class="st-r" style="width:${m.reviewing/n*100}%"></i><i class="st-l" style="width:${m.learning/n*100}%"></i></div>`;
  return `<div class="card trow" style="--c:${strandC(t)}"><div>
   <h3><span class="dot" aria-hidden="true"></span>${esc(t.title)} ${t.rse?'<span class="chip">RSE</span>':""} ${m.done?`<span class="done-tag">${ic("check")}Complete</span>`:""} ${locked?`<span class="lock-tag">${ic("lock")}Unlocks in Year ${t.year}</span>`:""}</h3>
   ${locked ? "" : bar + `<div class="legend">${m.secure} secure · ${m.reviewing} reviewing · ${m.learning} learning · ${m.new} not started <span class="sr">out of ${n}</span></div>`}
   <div class="legend">${esc(D.strands[t.strand].name)}</div></div>
   ${locked ? "" : `<div class="tacts"><button class="btn sm ghost" data-act="openko" data-t="${t.id}">${ic("book")}Revise</button><button class="btn sm ghost" data-act="flash" data-t="${t.id}">${ic("cards")}Cards</button><button class="btn sm primary" data-act="tquiz" data-t="${t.id}">Quiz${ic("arrow")}</button></div>`}
  </div>`;
}

/* ---------- Custom quiz ---------- */
VIEWS.custom = function(){
  const me = myYear();
  if (!P().topics.length) P().topics = D.topics.filter(t => t.year === me && D.open(t.id)).map(t => t.id);
  const group = y => {
    const ts = D.topics.filter(t => t.year === y), av = ts.filter(t => D.open(t.id)), all = av.length && av.every(t => P().topics.includes(t.id));
    return `<div class="ghead"><h3>Year ${y}</h3>${av.length?`<button class="link" data-act="selall" data-y="${y}">${all?"Clear":"Select all"}</button>`:""}</div><div class="tlist">`+
    ts.map(t => D.locked(t.id)
      ? `<div class="tpick"><div class="tlabel locked" style="--c:${strandC(t)}">${ic("lock")}<span class="tt"><span>${esc(t.title)}</span><small>RSE: unlocks in Year ${t.year}</small></span></div><button class="kob" disabled aria-label="Knowledge organiser locked until Year ${t.year}">${ic("lock")}Locked</button></div>`
      : `<div class="tpick"><label class="tlabel" style="--c:${strandC(t)}"><input type="checkbox" value="${t.id}" ${P().topics.includes(t.id)?"checked":""}><span class="tt"><span>${esc(t.title)}</span><small>${t.questions.length} questions · ${esc(D.strands[t.strand].name)}</small></span>${t.rse?'<span class="chip">RSE</span>':""}</label><button class="kob" data-act="openko" data-t="${t.id}" aria-label="Revise: open the Year ${t.year} ${esc(t.title)} knowledge organiser">${ic("book")}Revise</button></div>`).join("")+`</div>`;
  };
  const others = YEARS().filter(y => y !== me), openO = P().topics.some(id => D.byId[id].year !== me);
  app.innerHTML = `<div class="wrap narrow">
   <div class="phead"><button class="back" data-act="home">${ic("left")}Home</button><h1>Custom quiz</h1></div>
   <div class="step"><div class="sh"><b aria-hidden="true">1</b><h2>Choose your topics</h2></div><p class="hint">Your year's topics are first. Tap Revise to read the knowledge organiser before you start.</p>
    <div id="tsel">${group(me)}<details class="others" ${openO?"open":""}><summary>${ic("chev")}Other year groups</summary>${others.map(group).join("")}</details></div></div>
   <div class="step"><div class="sh"><b aria-hidden="true">2</b><h2>Question style</h2></div>
    <div class="seg" role="radiogroup" aria-label="Question style">
     <label><input type="radio" name="style" value="mcq" ${P().mode==="mcq"?"checked":""}>${ic("list")}<span>Multiple choice<small>Pick from 4 answers</small></span></label>
     <label><input type="radio" name="style" value="sa" ${P().mode==="sa"?"checked":""}>${ic("pen")}<span>Short answer<small>Type your own answer</small></span></label>
     <label><input type="radio" name="style" value="mix" ${P().mode==="mix"?"checked":""}>${ic("half")}<span>Mixed<small>About half of each</small></span></label>
    </div></div>
   <div class="step"><div class="sh"><b aria-hidden="true">3</b><h2>Quiz length</h2></div><div class="seg" role="radiogroup" aria-label="Number of questions" id="lens"></div></div>
   <div class="go"><button class="btn primary" id="cstart" data-act="cstart"></button></div></div>`;
  updCustom();
};
function updCustom(){
  const n = P().topics.filter(D.open).reduce((a,id) => a + D.byId[id].questions.length, 0);
  if (P().len > n && n) P().len = [5,10,15,20].filter(x => x <= n).pop() || 5;
  $("#lens").innerHTML = [5,10,15,20].map(x => `<label><input type="radio" name="len" value="${x}" ${P().len===x?"checked":""} ${x>n?"disabled":""}>${x}<small>${x>n?"Not enough questions":"questions"}</small></label>`).join("");
  const b = $("#cstart"), k = P().topics.filter(D.open).length;
  b.disabled = !k; b.innerHTML = k ? `Start ${Math.min(P().len,n)} questions (${k} topic${k>1?"s":""})${ic("arrow")}` : "Choose a topic to start";
  D.save();
}
app.addEventListener("change", e => {
  const el = e.target;
  if (S.view === "custom") {
    if (el.type === "checkbox") { P().topics = el.checked ? uniq([...P().topics, el.value]) : P().topics.filter(v => v !== el.value); updCustom(); refreshSelAll(); }
    if (el.name === "style") { P().mode = el.value; D.save(); }
    if (el.name === "len") { P().len = +el.value; updCustom(); }
  }
  if (S.view === "flash" && el.id === "deck") { S.fc = null; VIEWS.flash(el.value); }
});
function refreshSelAll(){ $$("[data-act=selall]").forEach(b => { const y = +b.dataset.y, av = D.topics.filter(t => t.year === y && D.open(t.id)); b.textContent = av.every(t => P().topics.includes(t.id)) ? "Clear" : "Select all"; }); }

/* ---------- Knowledge organiser list ---------- */
VIEWS.ko = function(mode){
  mode = mode || "view";
  const me = myYear(), years = [me].concat(YEARS().filter(y => y !== me));
  const lead = {view:["Knowledge organisers","Your original organisers. Open one to zoom in, view it full screen, or open it full size."],
    hide:["Hide and reveal","Choose an organiser. Its sections start covered: try to remember what's underneath, then tap to reveal."],
    quiz:["Interactive revision","Choose an organiser, then tap any section to take a short quiz on just that part."]}[mode];
  app.innerHTML = `<div class="wrap"><div class="phead"><button class="back" data-act="home">${ic("left")}Home</button><h1>${lead[0]}</h1></div><p class="muted">${lead[1]}</p>
   ${years.map(y => `<h2 style="margin:18px 0 10px">Year ${y}${y===me?" (your year)":""}</h2><div class="kogrid">${D.topics.filter(t => t.year === y).map(t => D.locked(t.id)
     ? `<div class="kocard locked" style="--c:${strandC(t)}" aria-label="${esc(t.title)}: locked until Year ${t.year}">${koThumb(t)}<div><b>${ic("lock")} ${esc(t.title)}</b><small>RSE: unlocks in Year ${t.year}</small></div></div>`
     : `<button class="kocard" data-act="openko" data-t="${t.id}" data-mode="${mode}" style="--c:${strandC(t)}">${koThumb(t)}<div><b>${esc(t.title)}</b><small>${esc(D.strands[t.strand].name)}</small></div></button>`).join("")}</div>`).join("")}
  </div>`;
};

/* ---------- Knowledge organiser viewer ---------- */
const koThumb = t => D.withheld(t.id) ? `<span class="kowh" aria-hidden="true">${ic("book")}<small>Text notes</small></span>` : `<img src="ko/${t.id}.webp" alt="" loading="lazy" width="300" height="200">`;
const kov = $("#kov"), kb = $("#kb"), stage = $("#stage"), ovl = $("#ovl");
const ZOOMS = [1, 1.5, 2, 2.5, 3, 4];
let K = {t:null, mode:"view", z:1, cov:new Set(), hl:null, fromQuiz:false};
function openKO(tid, o={}){
  const t = D.byId[tid]; if (!t || (D.locked(tid) && !o.force)) return;
  K = {t:tid, mode:o.mode || "view", z: innerWidth < 700 ? ((o.mode||"view") === "view" ? 2.5 : 1.5) : 1, cov:new Set(), hl:o.hl || null, fromQuiz:!!o.fromQuiz, text:!!D.withheld(tid)};
  if (K.text) K.mode = "quiz";
  if (K.mode === "hide") (D.sections[tid]||[]).forEach(s => K.cov.add(s[0]));
  $("#kot").textContent = `Year ${t.year}: ${t.title}`;
  const img = $("#ki");
  if (K.text) { img.removeAttribute("src"); img.alt = ""; kb.hidden = true; }
  else { kb.hidden = false; img.src = `ko/${tid}.webp`; img.alt = `Year ${t.year} knowledge organiser: ${t.title}. The original image, unchanged.`; }
  $("#kback").hidden = !K.fromQuiz;
  $("#kclose").querySelector("span").textContent = K.fromQuiz ? "Close" : "Close";
  drawKO();
  try { kov.showModal(); } catch(e) { kov.setAttribute("open",""); }
  requestAnimationFrame(() => { if (K.text) return; setZoom(K.z); if (K.hl) scrollToSec(K.hl); else kb.scrollTo(0,0); });
}
function drawKO(){
  const t = D.byId[K.t], secs = (D.sections[K.t] || []).filter(s => D.sectionShown(K.t, s[0]));
  if (K.text) {
    const sum = (D.access.summaries || {})[K.t] || {};
    const hasQ = id => t.questions.some(q => q.s === id);
    $("#ktools").innerHTML = "";
    const hint = $("#khint"); hint.hidden = false;
    hint.textContent = "The picture version of this organiser is being checked by your teachers, so text notes are shown instead. Your teacher will go through anything not listed here in class.";
    ovl.innerHTML = "";
    $("#kfoot").innerHTML = `<ul class="kotext">${secs.map(s => `<li class="${K.hl === s[0] ? "hl" : ""}"><h3>${esc(s[1])}</h3>${sum[s[0]] ? `<p>${esc(sum[s[0]])}</p>` : `<p class="small muted">Notes for this section will be shared by your teacher.</p>`}${hasQ(s[0]) ? `<button class="btn sm ghost" data-sec="${s[0]}">${ic("puzzle")}Quiz this section</button>` : ""}</li>`).join("")}</ul>`;
    return;
  }
  $("#ktools").innerHTML = `
   <button class="tb" data-ko-mode="view" aria-pressed="${K.mode==="view"}">${ic("book")}Original</button>
   <button class="tb" data-ko-mode="hide" aria-pressed="${K.mode==="hide"}">${ic("eye")}Hide and reveal</button>
   <button class="tb" data-ko-mode="quiz" aria-pressed="${K.mode==="quiz"}">${ic("puzzle")}Quiz a section</button>
   <span class="sep" aria-hidden="true"></span>
   <button class="tb" data-ko="zout" aria-label="Zoom out">${ic("zout")}</button><span class="zl" id="zl" aria-live="polite">${Math.round(K.z*100)}%</span><button class="tb" data-ko="zin" aria-label="Zoom in">${ic("zin")}</button>
   <button class="tb" data-ko="full">${ic("full")}<span>Full screen</span></button>
   <a class="tb" href="ko/${K.t}.webp" target="_blank" rel="noopener">${ic("open")}<span>Open full size</span></a>
   ${K.mode==="hide" ? `<span class="sep" aria-hidden="true"></span><button class="tb" data-ko="hideall">Hide all</button><button class="tb" data-ko="showall">Reveal all</button><button class="tb" data-ko="reset">Reset</button>` : ""}`;
  const hint = $("#khint");
  hint.hidden = K.mode === "view" && !K.hl;
  hint.textContent = K.mode === "hide" ? "Try to recall what's under each cover, then tap it to check. Tap again to cover it." : K.mode === "quiz" ? "Tap a section to take a short quiz on it." : K.hl ? "The highlighted section has the information you need." : "";
  stage.className = "stage mode-" + K.mode;
  ovl.innerHTML = secs.map(s => {
    const [id, label, x, y, w, h] = s, cov = K.mode === "hide" && K.cov.has(id), hl = K.hl === id;
    const lab = K.mode === "hide" ? (cov ? `${label}: covered. Tap to reveal` : `${label}: revealed. Tap to cover`) : K.mode === "quiz" ? `Quiz this section: ${label}` : label;
    return `<button class="sec ${cov?"cov":""} ${hl?"hl":""}" data-sec="${id}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" ${K.mode==="view"?'tabindex="-1" aria-hidden="true"':""} aria-label="${esc(lab)}"><span>${esc(hl ? "The answer is here" : label)}</span></button>`;
  }).join("");
  const list = K.mode === "view" ? "" : `<p style="margin:4px 0 0"><strong>${K.mode==="hide"?"Sections (tap to cover or reveal):":"Choose a section to quiz:"}</strong></p><div class="seclist">${secs.map(s => `<button data-sec="${s[0]}" ${K.mode==="hide"?`aria-pressed="${K.cov.has(s[0])}"`:""}>${esc(s[1])}</button>`).join("")}</div>`;
  $("#kfoot").innerHTML = (t.fix ? `<p class="fix">${esc(t.fix)}</p>` : "") + `<p style="margin:0">Pinch or use the zoom buttons to read small text. This is the original organiser; the covers and highlights never change it.</p>` + list;
}
function setZoom(z){ K.z = z; stage.style.width = (z*100) + "%"; const l = $("#zl"); if (l) l.textContent = Math.round(z*100) + "%"; }
function scrollToSec(id){
  const s = D.sectionOf(K.t, id); if (!s) return;
  const W = stage.offsetWidth, H = stage.offsetHeight;
  kb.scrollTo({left: Math.max(0, (s.x + s.w/2)/100*W - kb.clientWidth/2), top: Math.max(0, (s.y + s.h/2)/100*H - kb.clientHeight/2)});
}
kov.addEventListener("click", e => {
  const m = e.target.closest("[data-ko-mode]"); if (m) { K.mode = m.dataset.koMode; K.hl = null; K.cov = new Set(K.mode === "hide" ? (D.sections[K.t]||[]).map(s => s[0]) : []); drawKO(); return; }
  const b = e.target.closest("[data-ko]");
  if (b) {
    const a = b.dataset.ko, i = ZOOMS.indexOf(K.z);
    if (a === "zin") setZoom(ZOOMS[Math.min(ZOOMS.length-1, (i<0?0:i)+1)]);
    if (a === "zout") setZoom(ZOOMS[Math.max(0, (i<0?1:i)-1)]);
    if (a === "full") { const fs = kov.requestFullscreen || kov.webkitRequestFullscreen; if (document.fullscreenElement) document.exitFullscreen(); else if (fs) Promise.resolve(fs.call(kov)).catch(() => toast("Full screen isn't available here. The viewer already fills the window.")); else toast("Full screen isn't available here. The viewer already fills the window."); }
    if (a === "hideall") { (D.sections[K.t]||[]).forEach(s => K.cov.add(s[0])); drawKO(); say("All sections covered."); }
    if (a === "showall") { K.cov.clear(); drawKO(); say("All sections revealed."); }
    if (a === "reset") { K.cov = new Set((D.sections[K.t]||[]).map(s => s[0])); setZoom(innerWidth < 700 ? 1.5 : 1); kb.scrollTo(0,0); drawKO(); say("Reset: all sections covered."); }
    return;
  }
  const s = e.target.closest("[data-sec]");
  if (s) {
    const id = s.dataset.sec;
    if (K.mode === "hide") { K.cov.has(id) ? K.cov.delete(id) : K.cov.add(id); const lab = (D.sectionOf(K.t,id)||{}).label; drawKO(); say(`${lab} ${K.cov.has(id) ? "covered" : "revealed"}.`); const again = kov.querySelector(`.seclist [data-sec="${id}"]`) && document.activeElement === document.body ? null : null; }
    if (K.mode === "quiz") { const t = K.t; closeKO(); start("section", {t, s:id}); }
  }
});
function closeKO(){ if (document.fullscreenElement) document.exitFullscreen().catch(()=>{}); kov.close(); }
$("#kclose").onclick = closeKO; $("#kback").onclick = closeKO;

/* ---------- Flashcards ---------- */
VIEWS.flash = function(tid){
  const me = myYear();
  const deckId = tid || (S.fc && S.fc.deck) || ("year" + me);
  const topics = deckId.startsWith("year") ? D.openTopics().filter(t => t.year === +deckId.slice(4)) : [D.byId[deckId]].filter(t => t && D.open(t.id));
  if (!S.fc || S.fc.deck !== deckId) {
    const cards = topics.flatMap(t => D.vocabOf(t).map(v => ({id:`v:${t.id}:${v[0]}`, t:t.id, s:v[2], f:v[0], b:v[1], kind:"Keyword"}))
      .concat(t.questions.map(q => ({id:`q:${q.id}`, t:t.id, s:q.s, f:q.q, b:q.a, kind:"Question"}))));
    const score = c => { const r = P().fc[c.id]; return r ? (r.d - r.k) + .1 : 0; };
    S.fc = {deck:deckId, cards: shuffle(cards).sort((a,b) => score(b) - score(a)), i:0, shown:false};
  }
  const F = S.fc, c = F.cards[F.i];
  const opts = YEARS().map(y => `<optgroup label="Year ${y}"><option value="year${y}" ${deckId==="year"+y?"selected":""}>All Year ${y} topics</option>${D.topics.filter(t => t.year === y && D.open(t.id)).map(t => `<option value="${t.id}" ${deckId===t.id?"selected":""}>${esc(t.title)}</option>`).join("")}</optgroup>`).join("");
  const r = c && P().fc[c.id];
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><button class="back" data-act="home">${ic("left")}Home</button><h1>Flashcards</h1></div>
   <label for="deck" class="salabel">Deck</label><select id="deck" style="width:100%;min-height:48px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card);font-size:1rem">${opts}</select>
   <p class="small muted" style="margin:8px 0 12px">Cards you didn't know come up first next time. ${F.cards.length} cards in this deck.</p>
   ${c ? `<div class="card fcard enter" style="--c:${strandC(c.t)}" aria-live="polite">
     <div class="side">${c.kind} · ${esc(D.byId[c.t].title)} · Card ${F.i+1} of ${F.cards.length}${r?` · known ${r.k}×, still learning ${r.d}×`:""}</div>
     <div class="front" data-focus tabindex="-1">${esc(c.f)}</div>
     ${F.shown ? `<div class="back"><span class="sr">Answer: </span>${esc(c.b)}</div>` : ""}
    </div>
    <div class="fcbar">
     <button class="btn ghost" data-act="fcprev" ${F.i===0?"disabled":""}>${ic("left")}Previous</button>
     <button class="btn primary" data-act="fcshow">${F.shown?"Hide answer":"Show answer"}</button>
     <button class="btn ghost" data-act="fcnext">Next${ic("arrow")}</button>
     <button class="btn ghost" data-act="fcshuf">${ic("shuffle")}Shuffle</button>
    </div>
    ${F.shown ? `<div class="row" style="margin-top:10px"><button class="btn ghost" data-act="fcrate" data-v="d" style="border-color:var(--bad)">${ic("repeat")}Still learning</button><button class="btn ghost" data-act="fcrate" data-v="k" style="border-color:var(--ok)">${ic("check")}I knew it</button></div>` : ""}
    <div class="row" style="margin-top:10px">${listenBtn(sayKey(F.shown ? c.f + ". " + c.b : c.f), F.shown ? "Listen to card" : "Listen")}<button class="btn sm ghost" data-act="openko" data-t="${c.t}" data-hl="${c.s}">${ic("book")}See it on the organiser</button></div>`
    : `<p>No cards in this deck.</p>`}
  </div>`;
};

/* ---------- Key vocabulary ---------- */
VIEWS.vocab = function(){
  S.vb = S.vb || {q:"", y:myYear(), show:false};
  const V = S.vb;
  const list = D.openTopics().filter(t => V.y === "all" || t.year === V.y).flatMap(t => D.vocabOf(t).map(v => ({t:t.id, term:v[0], def:v[1], s:v[2]})))
    .filter(v => !V.q || (v.term + " " + v.def).toLowerCase().includes(V.q.toLowerCase()));
  S.vbList = list;
  const byTopic = {}; list.forEach(v => (byTopic[v.t] = byTopic[v.t] || []).push(v));
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><button class="back" data-act="home">${ic("left")}Home</button><h1>Key vocabulary</h1></div>
   <label for="vq" class="salabel">Search keywords and definitions</label><input id="vq" type="search" value="${esc(V.q)}" placeholder="For example: consent, APR, deepfake" autocomplete="off">
   <div class="filters" role="group" aria-label="Year group">${["all",7,8,9,10,11].map(y => `<button class="fchip" data-act="vyear" data-y="${y}" aria-pressed="${V.y===y}">${y==="all"?"All years":"Year "+y}</button>`).join("")}</div>
   <div class="row" style="margin-bottom:12px"><button class="btn sm ghost" data-act="vshow">${V.show?"Hide all definitions":"Show all definitions"}</button><button class="btn sm primary" data-act="vtest" ${list.length<4?"disabled":""}>Test yourself (${Math.min(10,list.length)} words)${ic("arrow")}</button></div>
   <p class="small muted" id="vcount" aria-live="polite">${list.length} keyword${list.length===1?"":"s"}. Definitions are hidden so you can test yourself: tap Show to check.</p>
   <div id="vlist">${Object.keys(byTopic).map(tid => { const t = D.byId[tid]; return `<section class="card vgroup" style="border-top:5px solid ${strandC(t)}"><h2 style="font-size:1.125rem;padding:12px 14px 0">Year ${t.year}: ${esc(t.title)}</h2>
     ${byTopic[tid].map((v,i) => { const id = `vd-${tid}-${i}`; return `<div class="vitem"><div><b>${esc(v.term)}</b><div class="vdef" id="${id}" ${V.show?"":"hidden"}>${esc(v.def)}</div></div><div class="row" style="flex-wrap:nowrap;gap:6px">${listenBtn(sayKey(v.term + ". " + v.def),"","Listen to " + v.term)}<button class="btn sm ghost" data-act="vtog" aria-controls="${id}" aria-expanded="${V.show}">${V.show?"Hide":"Show"}</button></div></div>`; }).join("")}</section>`; }).join("") || `<p>No keywords match your search.</p>`}</div></div>`;
  const q = $("#vq"); q.oninput = () => { V.q = q.value; const pos = q.selectionStart; VIEWS.vocab(); const n = $("#vq"); n.focus(); n.setSelectionRange(pos,pos); };
};

/* ---------- Scenario chooser (real-life scenarios and decision-making) ---------- */
VIEWS.scen = function(mode){
  mode = mode || "sc";
  const me = myYear(), years = [me].concat(YEARS().filter(y => y !== me));
  const title = mode === "sc" ? "Real-life scenarios" : "Decision-making";
  const lead = mode === "sc" ? "Read a fictional situation, choose what the person should do and see the likely consequences." : "Sort each possible response as best, could help, or risky. Then check your thinking.";
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><button class="back" data-act="home">${ic("left")}Home</button><h1>${title}</h1></div><p class="muted">${lead} All the people in these situations are made up.</p>
   <button class="btn primary" style="width:100%;margin:6px 0 10px" data-act="scstart" data-mode="${mode}">Mixed: up to 5 from Year ${me}${ic("arrow")}</button>
   ${years.map(y => `<h2 style="margin:18px 0 8px;font-size:1.25rem">Year ${y}</h2><div class="tlist">${D.topics.filter(t => t.year === y).map(t => D.locked(t.id)
     ? `<div class="tlabel locked" style="--c:${strandC(t)}">${ic("lock")}<span class="tt"><span>${esc(t.title)}</span><small>RSE: unlocks in Year ${t.year}</small></span></div>`
     : `<button class="tlabel" style="--c:${strandC(t)};text-align:start" data-act="scstart" data-mode="${mode}" data-t="${t.id}"><span class="tt"><span>${esc(t.title)}</span><small>${t.scenarios.length} scenarios</small></span>${ic("chev")}</button>`).join("")}</div>`).join("")}
  </div>`;
};

/* ---------- Reflection questions ---------- */
VIEWS.reflect = function(){
  const me = myYear(), topics = D.openTopics().sort((a,b) => (b.year===me) - (a.year===me) || a.year - b.year);
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><button class="back" data-act="home">${ic("left")}Home</button><h1>Reflection questions</h1></div>
   <p class="muted">Think further about each fictional situation. You can jot down ideas below each one. Notes aren't saved or sent anywhere, and you never need to share anything personal.</p>
   ${topics.map(t => `<section class="card pad" style="margin-bottom:12px;border-top:5px solid ${strandC(t)}"><h2 style="font-size:1.125rem;margin-bottom:8px">Year ${t.year}: ${esc(t.title)}</h2>
    ${t.scenarios.map((s,i) => `<div style="margin-bottom:14px"><p style="margin:0 0 4px"><strong>${esc(s.think)}</strong></p><details><summary class="small" style="min-height:40px;display:flex;align-items:center;color:var(--link);font-weight:700">Read the situation</summary><p class="small">${esc(s.text)}</p></details>
     <label class="sr" for="rf-${s.id}">Your thoughts (not saved)</label><textarea autocomplete="off" spellcheck="true" id="rf-${s.id}" rows="2" style="min-height:70px" placeholder="Your thoughts (not saved)"></textarea>
     <div class="row" style="margin-top:6px">${listenBtn(sayKey(s.text + " " + s.think))}<button class="btn sm ghost" data-act="openko" data-t="${t.id}" data-hl="${s.s}">${ic("book")}Organiser</button></div></div>`).join("")}</section>`).join("")}
  </div>`;
};

/* ---------- Quiz (all modes) ---------- */
const CONF = [["sure","I know this"],["unsure","I'm not completely sure"],["guess","I'm guessing"]];
VIEWS.quiz = function(){
  const ss = S.sess; if (!ss) return go("home");
  const it = ss.items[ss.pos], n = ss.items.length;
  const tid = it.k === "q" ? D.q[it.id].t : it.t;
  const segs = ss.items.map((x,k) => `<i class="${x.skipped?"k":x.done?(x.right?"r":"w"):k===ss.pos?"c":""}"></i>`).join("");
  const top = `<h1 class="sr">${esc(ss.title)}: question ${ss.pos+1} of ${n}</h1><div class="qbar"><button class="qb" data-act="leave" aria-label="Leave the quiz">${ic("x")}<span class="lbl">Leave</span></button>
    <span class="t"><span class="dot" style="--c:${strandC(tid)}" aria-hidden="true"></span>${esc(ss.title)} · Year ${D.byId[tid].year}: ${esc(D.byId[tid].title)}</span>
    <span class="count" aria-label="Question ${ss.pos+1} of ${n}">${ss.pos+1} / ${n}</span></div>
   <div class="segs" style="--n:${n}" aria-hidden="true">${segs}</div>`;
  let body = "";
  if (it.k === "q") body = renderQ(it);
  else if (it.k === "v") body = renderV(it);
  else if (it.k === "tf") body = renderTF(it);
  else if (it.k === "sc") body = renderSC(it);
  else if (it.k === "dm") body = renderDM(it);
  const more = ss.hw ? ss.items.some((x,i) => i > ss.pos && !touched(x)) : ss.pos+1 < n;
  const next = it.done || it.skipped ? `<div class="next"><button class="btn primary" id="next" data-act="next">${more ? "Next question" : ss.hw ? "Finish this step" : "See my results"}${ic("arrow")}</button></div>` : "";
  if (ss.hw) hwSave();
  app.innerHTML = `<div class="wrap narrow">${top}<section class="card qcard" aria-labelledby="qt">${body}${next}</section></div>`;
  wireQ(it);
};
const optText = (q,k) => k === 0 ? q.a : q.w[k-1];
const swapBtn = it => S.sess && S.sess.hw && !it.done && hwSens(it) ? `<button class="link" data-act="hwswap">${ic("shuffle")}Show me a different question</button>` : "";
function confRow(it){
  if (it.done) return it.conf ? `<p class="small muted" style="margin:0 0 10px">You said: ${esc(CONF.find(c => c[0]===it.conf)[1])}</p>` : "";
  return `<div class="conf" role="group" aria-label="How sure are you? Optional"><span>How sure are you? (optional)</span>${CONF.map(([v,l]) => `<button class="cbtn" data-act="conf" data-v="${v}" aria-pressed="${it.conf===v}">${l}</button>`).join("")}</div>`;
}
function renderQ(it){
  const q = D.q[it.id], st = D.stage(it.id);
  const stLabel = {new:"Not started", learning:"Learning", reviewing:"Reviewing", secure:"Secure"}[st];
  let h = `<p class="qtype">${it.type==="mcq"?ic("list")+"Multiple choice":ic("pen")+"Short answer"} <span class="chip">${esc(D.strands[D.strandOf(q)].short)}</span> <span class="chip" title="Your progress on this question">${stLabel}</span> ${it.again?'<span class="again">'+ic("repeat")+'Second chance</span>':""} ${it.extra?'<span class="again">Similar question</span>':""}</p>
   <h2 class="qtext" id="qt" tabindex="-1">${esc(q.q)}</h2>`;
  const sayText = q.q + (it.type === "mcq" ? ". " + it.opts.map((k,j) => "ABCD"[j] + ": " + optText(q,k)).join(". ") : "");
  h += confRow(it);
  if (it.type === "mcq") {
    h += `<ul class="opts" aria-labelledby="qt">` + it.opts.map((k,j) => {
      let c = ""; if (it.done) c = k === 0 ? "right" : (optText(q,k) === it.given ? "wrong" : "dim");
      const badge = it.done && k === 0 ? ic("check") : it.done && c === "wrong" ? ic("x") : "ABCD"[j];
      const sr = it.done && k === 0 ? '<span class="sr">(correct answer)</span>' : it.done && c === "wrong" ? '<span class="sr">(your answer)</span>' : "";
      return `<li><button class="opt ${c}" data-act="ans" data-k="${k}" ${it.done?"disabled":""}><span class="k" aria-hidden="true">${badge}</span><span>${esc(optText(q,k))}${sr}</span></button></li>`;
    }).join("") + `</ul>`;
    if (!it.done) h += `<p class="kbd">Tip: press <kbd>A</kbd>–<kbd>D</kbd> or <kbd>1</kbd>–<kbd>4</kbd> to answer.</p>`;
  } else {
    h += `<label for="sa" class="salabel">Your answer</label><textarea autocomplete="off" spellcheck="true" id="sa" placeholder="Type your answer here" ${it.sug?"readonly":""}>${esc(it.given)}</textarea>`;
    if (!it.sug) h += `<div class="row" style="margin-top:10px"><button class="btn primary" id="chk" data-act="check">Check my answer</button><button class="btn ghost" data-act="idk">I don't know</button></div>`;
  }
  h += `<div id="fb">${feedbackQ(it, q)}</div>`;
  if (!it.done && !it.sug) h += `<div class="qfoot"><button class="link" data-act="skip">${ic("skip")}${S.sess && S.sess.hw ? "Skip for now" : "Skip this question"}</button>${swapBtn(it)}${listenBtn(sayKey(sayText))}</div>`;
  else if (!it.done) h += `<div class="qfoot">${listenBtn(sayKey(sayText))}</div>`;
  return h;
}
function feedbackQ(it, q){
  const sec = D.sectionOf(q.t, q.s);
  const acts = `<div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${q.t}" data-s="${q.s}">${ic("search")}View knowledge organiser</button>${(!it.right && !it.extra && !(S.sess && S.sess.hw)) ? `<button class="btn sm ghost" data-act="similar">${ic("repeat")}Try a similar question</button>` : ""}${listenBtn(sayKey(fbText(it,q)),"Listen to feedback")}</div>`;
  const parts = (right) => `<div class="fbl">
     ${it.given && !right ? `<div><b>Your answer</b><p class="yours">${it.res ? markUp(it.given, it.res.marks) : esc(it.given)}</p></div>` : ""}
     ${!right ? `<div><b>Correct answer</b><p class="ans" style="font-weight:700">${esc(q.a)}</p></div>` : ""}
     ${!right && q.wf && it.given && q.w.indexOf(it.given) >= 0 && q.wf[q.w.indexOf(it.given)] ? `<div><b>Why not your answer?</b><p>${esc(q.wf[q.w.indexOf(it.given)])}</p></div>` : ""}
     <div><b>Why?</b><p>${esc(q.x)}</p></div>
     ${q.mis && !right ? `<div><b>Common mistake</b><p>Thinking that “${esc(q.mis.replace(/\.$/,""))}”.</p></div>` : ""}
     ${q.mem ? `<div><b>Remember it</b><p>${esc(q.mem)}</p></div>` : ""}
     ${sec ? `<div><b>Where to find it</b><p>${esc(sec.label)}, on the Year ${D.byId[q.t].year} organiser.</p></div>` : ""}
    </div>`;
  if (it.type === "mcq") {
    if (!it.done) return "";
    return it.right ? `<div class="fb ok"><h3><span class="bub">${ic("check")}</span>Correct${it.conf==="guess"?": a lucky guess this time":""}</h3>${parts(true)}${acts}</div>`
      : `<div class="fb no"><h3><span class="bub">${ic("x")}</span>Not quite</h3>${parts(false)}${acts}</div>`;
  }
  if (!it.sug) return "";
  if (it.sug === "none") return `<div class="fb neu"><h3><span class="bub">${ic("book")}</span>Here's the answer</h3>${parts(false)}${acts}</div>`;
  const r = it.res, H = {correct:["ok","check","Correct or closely matching","Your answer includes the key ideas."], partial:["mid","half","Partially correct","Your answer includes some of the key ideas."], compare:["neu","search","Compare your answer with the model answer","The website can't be sure about this one. Read the model answer and decide for yourself."]}[r.cat];
  let h;
  if (it.done) h = `<div class="fb ${it.right?"ok":"no"}"><h3><span class="bub">${ic(it.right?"check":"x")}</span>${it.right?"You marked this correct":"You marked this as not quite yet"}</h3>`;
  else h = `<div class="fb ${H[0]}"><h3><span class="bub">${ic(H[1])}</span>${H[2]}</h3><p>${H[3]}</p>`;
  h += `<div class="fbl"><div><b>Your answer${r.marks.length?" (matching ideas underlined)":""}</b><p class="yours">${markUp(it.given, r.marks)}</p></div>
    <div><b>Model answer</b><p style="font-weight:700">${esc(q.a)}</p></div>
    ${r.hit.length ? `<div><b>Key ideas you included</b><ul class="notes">${r.hit.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${r.miss.length && r.cat !== "correct" ? `<div><b>You might be missing</b><ul class="notes">${r.miss.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${r.problems.length ? `<div><b>Check this</b><ul class="notes">${r.problems.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    <div><b>Why?</b><p>${esc(q.x)}</p></div>
    ${q.mis ? `<div><b>Common mistake</b><p>Thinking that “${esc(q.mis.replace(/\.$/,""))}”.</p></div>` : ""}
    ${q.mem ? `<div><b>Remember it</b><p>${esc(q.mem)}</p></div>` : ""}</div>`;
  if (!it.done) {
    const yes = r.cat === "correct", no = r.cat === "partial";
    h += `<div class="judge"><p>Compare your answer with the model answer, then make the final judgement yourself.</p><div class="row">
      <button class="btn ${yes?"primary":"ghost"}" data-act="mark" data-v="1">${ic("check")}I got it right</button>
      <button class="btn ${no?"primary":"ghost"}" data-act="mark" data-v="0">${ic("repeat")}Not quite yet</button></div></div>`;
  } else h += acts;
  return h + `</div>`;
}
function fbText(it, q){ return (it.right ? "Correct. " : "The correct answer is: " + q.a + ". ") + q.x + (q.mem ? " Remember it: " + q.mem : ""); }
function markUp(text, marks){
  if (!marks || !marks.length) return esc(text);
  const m = marks.slice().sort((a,b) => a[0]-b[0]); let out = "", i = 0;
  m.forEach(([s,e]) => { if (s < i) s = i; if (e <= s) return; out += esc(text.slice(i,s)) + "<mark>" + esc(text.slice(s,e)) + "</mark>"; i = e; });
  return out + esc(text.slice(i));
}
function renderV(it){
  const sayText = it.q + " " + it.def + ". " + it.opts.map((k,j) => "ABCD"[j] + ": " + (k===0?it.a:it.w[k-1])).join(". ");
  let h = `<p class="qtype">${ic("abc")}Vocabulary</p><h2 class="qtext" id="qt" tabindex="-1">${esc(it.q)}</h2><div class="scen">${esc(it.def)}</div><ul class="opts">` +
    it.opts.map((k,j) => { const txt = k===0?it.a:it.w[k-1]; let c = ""; if (it.done) c = k===0 ? "right" : txt === it.given ? "wrong" : "dim";
      return `<li><button class="opt ${c}" data-act="ans" data-k="${k}" ${it.done?"disabled":""}><span class="k" aria-hidden="true">${it.done&&k===0?ic("check"):it.done&&c==="wrong"?ic("x"):"ABCD"[j]}</span><span>${esc(txt)}</span></button></li>`; }).join("") + `</ul>`;
  if (it.done) h += `<div class="fb ${it.right?"ok":"no"}"><h3><span class="bub">${ic(it.right?"check":"x")}</span>${it.right?"Correct":"Not quite"}</h3><p><strong>${esc(it.a)}</strong>: ${esc(it.def)}</p><div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${it.t}" data-s="${it.s}">${ic("search")}View knowledge organiser</button></div></div>`;
  else h += `<div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${listenBtn(sayKey(sayText))}</div>`;
  return h;
}
function renderTF(it){
  let h = `<p class="qtype">${ic("alert")}Misconception challenge</p><h2 class="qtext" id="qt" tabindex="-1">True or false?</h2><div class="scen" style="font-weight:700">“${esc(it.text)}”</div>`;
  if (!it.done) h += `<div class="tf"><button class="btn ghost" data-act="tf" data-v="1">${ic("check")}True</button><button class="btn ghost" data-act="tf" data-v="0">${ic("x")}False</button></div><p class="kbd">Tip: press <kbd>T</kbd> or <kbd>F</kbd>.</p><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${listenBtn(sayKey("True or false? " + it.text))}</div>`;
  else h += `<div class="fb ${it.right?"ok":"no"}"><h3><span class="bub">${ic(it.right?"check":"x")}</span>${it.right?"Well spotted":"Not quite"}: this is ${it.truth?"true":"false"}</h3>
    ${it.truth ? `<p>${esc(it.x)}</p>` : `<div class="fbl"><div><b>This is a common mistake</b><p>${esc(it.text)}</p></div><div><b>What's actually right</b><p style="font-weight:700">${esc(it.a)}</p></div><div><b>Why?</b><p>${esc(it.x)}</p></div></div>`}
    <div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${it.t}" data-s="${it.s}">${ic("search")}View knowledge organiser</button></div></div>`;
  return h;
}
const RATE = {b:["Best response","var(--ok)"], o:["Could help","var(--warn)"], x:["Risky","var(--bad)"]};
function renderSC(it){
  const s = SC(it.id);
  let h = `<p class="qtype">${ic("chat")}What would you do?</p><div class="scen">${esc(s.text)}</div><h2 class="qtext" id="qt" tabindex="-1">${esc(s.ask)}</h2><ul class="opts">` +
   it.opts.map((k,j) => { const o = s.o[k]; let c = "", tag = ""; if (it.done) { c = o[1]==="b" ? "right" : o[1]==="o" ? "okish" : "wrong"; if (k !== it.pick && o[1]!=="b") c += " dim"; tag = `<span class="tag" style="color:${RATE[o[1]][1]}">${RATE[o[1]][0]}</span>`; }
    return `<li><button class="opt ${c}" data-act="ans" data-k="${k}" ${it.done?"disabled":""}><span class="k" aria-hidden="true">${it.done&&o[1]==="b"?ic("check"):it.done&&o[1]==="x"?ic("x"):"ABCD"[j]}</span><span>${tag}${esc(o[0])}${it.done?`<span class="cons">${k===it.pick?"<strong>Your choice.</strong> ":""}${esc(o[2])}</span>`:""}</span></button></li>`; }).join("") + `</ul>`;
  if (it.done) h += `<div class="fb ${it.right?"ok":"mid"}"><h3><span class="bub">${ic(it.right?"check":"half")}</span>${it.right?"Good choice":"There's a better option"}</h3><div class="fbl"><div><b>Why?</b><p>${esc(s.why)}</p></div><div><b>Think further</b><p>${esc(s.think)}</p></div></div><div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${s.t}" data-s="${s.s}">${ic("search")}View knowledge organiser</button>${listenBtn(sayKey(s.why + " Think further: " + s.think),"Listen to feedback")}</div></div>`;
  else h += `<p class="kbd">Tip: press <kbd>A</kbd>–<kbd>D</kbd> to choose.</p><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${swapBtn(it)}${listenBtn(sayKey(s.text + " " + s.ask + " " + it.opts.map((k,j) => "ABCD"[j] + ": " + s.o[k][0]).join(". ")))}</div>`;
  return h;
}
function renderDM(it){
  const s = SC(it.id); it.rates = it.rates || [];
  let h = `<p class="qtype">${ic("fork")}Decision-making</p><div class="scen">${esc(s.text)}</div><h2 class="qtext" id="qt" tabindex="-1">${esc(s.ask)} Sort each response.</h2>`;
  h += it.opts.map((k,j) => { const o = s.o[k], mine = it.rates[k], ok = it.done && mine === o[1];
    return `<div class="dmrow ${it.done?(ok?"okk":"nok"):""}"><p>${"ABCD"[j]}. ${esc(o[0])}</p>
     ${it.done ? `<div class="dmres"><strong style="color:${RATE[o[1]][1]}">${RATE[o[1]][0]}</strong>${mine?` · you said ${RATE[mine][0].toLowerCase()}${ok?" (matches)":""}`:""}<br>${esc(o[2])}</div>`
      : `<div class="rate" role="group" aria-label="Rate response ${"ABCD"[j]}">${["b","o","x"].map(v => `<button data-act="rate" data-k="${k}" data-v="${v}" aria-pressed="${mine===v}">${RATE[v][0]}</button>`).join("")}</div>`}</div>`; }).join("");
  if (!it.done) h += `<button class="btn primary" style="width:100%;margin-top:6px" data-act="dmcheck" ${it.opts.every(k => it.rates[k])?"":"disabled"}>Check my sorting</button><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${listenBtn(sayKey(s.text + " " + s.ask + " " + it.opts.map((k,j) => "ABCD"[j] + ": " + s.o[k][0]).join(". ")))}</div>`;
  else h += `<div class="fb ${it.right?"ok":"mid"}"><h3><span class="bub">${ic(it.right?"check":"half")}</span>You sorted ${it.score} of 4 the same way</h3><div class="fbl"><div><b>Why?</b><p>${esc(s.why)}</p></div><div><b>Think further</b><p>${esc(s.think)}</p></div></div><div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${s.t}" data-s="${s.s}">${ic("search")}View knowledge organiser</button></div></div>`;
  return h;
}
function wireQ(it){
  const ta = $("#sa"), chk = $("#chk");
  if (ta && chk) { const upd = () => chk.disabled = ta.value.trim().length < 2; ta.oninput = () => { it.given = ta.value; upd(); }; upd(); }
}
function showNext(sel){ const el = $(sel || "#next"); if (el) { const b = el.getBoundingClientRect(); if (b.bottom > innerHeight || b.top < 0) el.scrollIntoView({block:"end", behavior: document.documentElement.classList.contains("rm") || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); } }
function rerender(focus){ VIEWS.quiz(); if (focus) { const f = $(focus); if (f) f.focus({preventScroll:true}); } showNext(); }
function queueAgain(it){
  const ss = S.sess; if (it.k !== "q" || it.again || ss.extra >= 3 || ss.mode === "retry" || ss.hw) return;
  ss.items.push(Object.assign({}, it, {done:false, right:null, given:"", sug:null, res:null, conf:"", again:true, opts:shuffle([0,1,2,3]), ch:null})); ss.extra++;
}
function answerQ(it, ok, given, key){
  it.done = true; it.right = ok; it.given = given;
  if (it.k === "q" && !it.again) it.ch = D.record(it.id, ok, it.conf, ok ? "" : (key || ""));
  else if (it.k === "q" && it.again && ok) D.record(it.id, ok, it.conf, "");
  if (!ok) queueAgain(it);
}

/* ---------- Results ---------- */
VIEWS.results = function(){
  const ss = S.sess; if (!ss) return go("home");
  const main = ss.items.filter(x => !x.again);
  const scored = main.filter(x => !x.skipped && x.done);
  const right = scored.filter(x => x.right).length, wrong = scored.length - right, skipped = main.filter(x => x.skipped && !x.done).length;
  /* Release 3.1: the score is out of every question that had to be answered, so skipping can't raise it.
     Questions set aside with "Show me a different question" don't count against anyone. */
  const required = main.filter(x => !x.aside), total = required.length;
  const complete = total > 0 && required.every(x => x.done);
  const pct = total ? right / total : 0, acc = scored.length ? right / scored.length : 0;
  const fixedN = main.filter(x => x.done && !x.right && ss.items.some(y => y.again && y.id === x.id && y.done && y.right)).length;
  if (!ss.finished) { ss.fin = D.finishSession(ss.mode, pct, scored.length, complete); ss.ms = D.newMilestones(); ss.finished = true; }
  const msg = !scored.length ? "You skipped every question. That's OK: try again whenever you're ready."
    : !complete ? `You answered ${scored.length} of ${total} questions. Answer them all to complete ${ss.mode === "weekly" ? "this week's challenge" : "this quiz"} and count towards your best score.`
    : pct === 1 ? "Excellent: every answer correct." : pct >= .8 ? "Great work. You know this well." : pct >= .5 ? "Good progress. The review below shows what to focus on." : "A good start. Every question you get wrong now is easier to remember later.";
  const C = 2*Math.PI*46, st = D.streak(), wk = P().wk[D.monday(0)] || {s:0}, goal = P().goal || 2;
  const topics = uniq(main.map(x => x.k === "q" ? D.q[x.id].t : x.t));
  const moved = main.filter(x => x.ch && rankStage(x.ch.after) > rankStage(x.ch.before)).length;
  const qitems = main.filter(x => x.k === "q" && x.done);
  const confT = CONF.map(([v,l]) => { const xs = qitems.filter(x => x.conf === v); return [l, xs.length, xs.filter(x => x.right).length]; }).filter(r => r[1]);
  const needs = main.filter(x => x.done && !x.right && x.k === "q");
  const worst = topics.map(t => [t, main.filter(x => (x.k==="q"?D.q[x.id].t:x.t) === t && x.done && !x.right).length]).sort((a,b) => b[1]-a[1])[0];
  const rec = recommend();
  const sens = topics.some(t => D.byId[t].rse || D.byId[t].sens);
  app.innerHTML = `<div class="wrap narrow">
   <div class="score enter"><svg class="ring" viewBox="0 0 118 118" aria-hidden="true"><circle cx="59" cy="59" r="46" fill="none" stroke="rgb(255 255 255/.18)" stroke-width="12"/><circle class="arc" cx="59" cy="59" r="46" fill="none" stroke="#d4a843" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" style="--c:${C}" transform="rotate(-90 59 59)"/><text x="59" y="66" text-anchor="middle" font-size="24" font-weight="900" fill="currentColor" font-family="Nunito,sans-serif">${Math.round(pct*100)}%</text></svg>
    <div style="flex:1 1 220px"><p style="margin:0;font-weight:700">${esc(ss.title)}</p><h1 id="rs" data-focus>${right} out of ${total}</h1><p>${msg}</p><p class="small" style="margin:4px 0 0"><strong>${complete ? "Complete" : "Not complete"}</strong>${complete ? "" : `: ${total - scored.length} still to answer`}</p></div></div>
   ${ss.fin && ss.fin.best ? `<div class="card badge-pop"><span class="medal">${ic("trophy")}</span><div><strong>New personal best for ${esc(MODE_NAMES[ss.mode]||ss.mode)}!</strong><br><span class="small muted">You beat your previous best score.</span></div></div>` : ""}
   ${(ss.ms||[]).map(m => `<div class="card badge-pop"><span class="medal">${ic("star")}</span><div><strong>Milestone reached: ${esc(m)}</strong><br><span class="small muted">That knowledge is really sticking.</span></div></div>`).join("")}
   <div class="kpis kpis6"><div class="card kpi"><b>${total}</b><span>questions</span></div><div class="card kpi"><b>${scored.length}</b><span>attempted</span></div><div class="card kpi"><b>${skipped}</b><span>skipped</span></div><div class="card kpi"><b>${Math.round(acc*100)}%</b><span>right first time (of those attempted)</span></div><div class="card kpi"><b>${fixedN}</b><span>corrections completed</span></div><div class="card kpi"><b>${moved}</b><span>moved up a stage</span></div></div>
   <div class="card recnext"><div><strong>Recommended next: ${esc(rec.title)}</strong><p class="small muted" style="margin:2px 0 0">${esc(rec.why)}</p></div><button class="btn primary" data-act="${rec.act}" data-mode="${rec.mode}">${esc(rec.btn)}${ic("arrow")}</button></div>
   <div class="row" style="margin:14px 0">
    ${wrong ? `<button class="btn ghost" data-act="retry">${ic("repeat")}Retry incorrect answers</button>` : ""}
    ${needs.length ? `<button class="btn ghost" data-act="simall">${ic("puzzle")}Practise similar questions</button>` : ""}
    ${worst ? `<button class="btn ghost" data-act="openko" data-t="${worst[0]}">${ic("book")}Review knowledge organiser</button>` : ""}
    <button class="btn ghost" data-act="again">${ic("bolt")}Start another quiz</button>
    <button class="btn primary" data-act="home">${ic("home")}Return home</button>
   </div>
   <h2 class="sub">Performance by topic</h2>
   ${topics.map(t => { const xs = main.filter(x => (x.k==="q"?D.q[x.id].t:x.t) === t && x.done), r = xs.filter(x => x.right).length, m = D.topicMastery(t);
     return `<div class="tbar"><div><span><span class="dot" style="--c:${strandC(t)}" aria-hidden="true"></span> Year ${D.byId[t].year}: ${esc(D.byId[t].title)}</span><strong>${r}/${xs.length}</strong></div><div class="prog" style="--p:${xs.length?r/xs.length:0};--c:${strandC(t)}"><b></b></div><p class="small muted" style="margin:4px 0 0">Topic mastery: ${m.secure} secure, ${m.reviewing} reviewing, ${m.learning} learning, ${m.new} not started.</p></div>`; }).join("")}
   ${confT.length ? `<h2 class="sub">Confidence and accuracy</h2><div class="card pad"><table class="ct"><thead><tr><th>How sure you were</th><th>Correct</th></tr></thead><tbody>${confT.map(r => `<tr><td>${r[0]}</td><td>${r[2]} of ${r[1]}</td></tr>`).join("")}</tbody></table><p class="small muted" style="margin:8px 0 0">Answers you guessed, or got wrong when you felt sure, come up first in Target weaknesses.</p></div>` : ""}
   <h2 class="sub">Weekly progress</h2><div class="card pad"><p style="margin:0">${st} week streak · ${Math.min(wk.s,goal)} of ${goal} sessions this week${wk.s>=goal?" (goal reached)":""}.</p></div>
   ${needs.length ? `<h2 class="sub">Questions to revise</h2><ul>${needs.map(x => `<li>${esc(D.q[x.id].q)}</li>`).join("")}</ul>` : ""}
   <h2 class="sub">Review your answers</h2>
   ${ss.items.map((x,i) => reviewItem(x,i)).join("")}
   <div style="margin-top:22px">${supportHTML(sens ? "If anything here worries you" : "Need to talk to someone?")}</div>
  </div>`;
};
const rankStage = s => ({new:0, learning:0, reviewing:2, secure:3}[s] || 0);
function reviewItem(x, i){
  let q, ans, expl, title, tid, sid;
  if (x.k === "q") { q = D.q[x.id]; title = q.q; ans = q.a; expl = q.x; tid = q.t; sid = q.s; }
  else if (x.k === "v") { title = "Definition: " + x.def; ans = x.a; expl = ""; tid = x.t; sid = x.s; }
  else if (x.k === "tf") { title = "True or false: " + x.text; ans = x.truth ? "True" : "False. " + x.a; expl = x.x; tid = x.t; sid = x.s; }
  else { const s = SC(x.id); title = s.text + " " + s.ask; ans = s.o.filter(o => o[1]==="b").map(o => o[0]).join(" / "); expl = s.why; tid = s.t; sid = s.s; }
  const status = x.skipped ? ["Skipped","var(--soft)","skip"] : x.right ? ["Correct","var(--ok)","check"] : ["Not quite","var(--bad)","x"];
  return `<details class="card rev" style="--rc:${status[1]}"><summary><span class="mk" aria-hidden="true">${ic(status[2])}</span><span><strong>${i+1}. ${esc(title)}</strong><br><span class="small" style="color:${status[1]};font-weight:700">${status[0]}${x.again?" · second chance":""}${x.conf?" · "+esc(CONF.find(c=>c[0]===x.conf)[1]):""}</span></span></summary>
   <div class="body">${x.given && x.k!=="sc" ? `<p><strong>Your answer:</strong> ${esc(x.given)}</p>` : ""}${x.k==="sc"&&x.pick!==undefined?`<p><strong>Your choice:</strong> ${esc(SC(x.id).o[x.pick][0])}</p>`:""}<p><strong>${x.k==="sc"||x.k==="dm"?"Best response":"Correct answer"}:</strong> ${esc(ans)}</p>${expl?`<p>${esc(expl)}</p>`:""}<button class="btn sm ghost" data-act="find" data-t="${tid}" data-s="${sid}">${ic("search")}View knowledge organiser</button></div></details>`;
}

/* ---------- Settings and confirm dialogs ---------- */
function openSettings(){
  const s = D.settings, d = $("#settings");
  const seg = (name, legend, opts) => `<fieldset><legend>${legend}</legend><div class="seg">${opts.map(([v,l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(s[name])===String(v)?"checked":""}>${l}</label>`).join("")}</div></fieldset>`;
  d.innerHTML = `<h2 id="sett">Settings</h2><p class="small muted">These are saved on this device.</p>
   ${seg("text","Text size",[["std","Standard"],["l","Large"],["xl","Larger"]])}
   ${seg("contrast","Contrast",[["std","Standard"],["high","High contrast"]])}
   ${seg("theme","Colour mode",[["auto","Match device"],["light","Light"],["dark","Dark"]])}
   ${seg("motion","Animation",[["auto","Match device"],["reduce","Reduce motion"]])}
   ${synth ? seg("voice","Read-aloud buttons",[["true","Show"],["false","Hide"]]) : `<p class="small muted">Read aloud isn't available in this browser.</p>`}
   <fieldset><legend>Weekly goal</legend><div class="seg">${[1,2,3,4,5].map(n => `<label><input type="radio" name="goal" value="${n}" ${(P().goal||2)===n?"checked":""}>${n}</label>`).join("")}</div><p class="small muted" style="margin:6px 0 0">Revision sessions each week. There's no pressure to revise every day.</p></fieldset>
   <div class="row"><button class="btn ghost" data-act="pickfromset">${ic("grad")}Change year group</button><button class="btn ghost" data-act="clear">Clear my progress</button></div>
   <div class="row" style="margin-top:10px"><button class="btn primary" data-act="closeset">Done</button></div>`;
  d.onchange = e => { const el = e.target; if (el.name === "goal") { P().goal = +el.value; D.save(); } else { s[el.name] = el.name === "voice" ? el.value === "true" : el.value; D.saveSettings(); } applySettings(); };
  d.showModal();
}
function confirmDlg(title, text, ok, onOk){
  const d = $("#confirm");
  d.innerHTML = `<h2 id="cft">${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn ghost" id="cfno">Cancel</button><button class="btn primary" id="cfok">${esc(ok)}</button></div>`;
  $("#cfno").onclick = () => d.close(); $("#cfok").onclick = () => { d.close(); onOk(); };
  d.showModal(); $("#cfno").focus();
}
[$("#settings"), $("#confirm")].forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

/* =================== ACTIONS =================== */
const ACT = {
  home: () => go("home"),
  pick: () => go("pick"),
  pickfromset: () => { $("#settings").close(); go("pick"); },
  setyear: d => { const y = +d.y, changed = y !== P().me; P().me = y; if (changed) P().topics = D.topics.filter(t => t.year === y && D.open(t.id)).map(t => t.id); P().topics = P().topics.filter(D.open); D.save(); go("home"); toast(`Year ${y} selected`); },
  settings: () => openSettings(), closeset: () => $("#settings").close(),
  hwstep: d => hwStartStep(d.step),
  hwlearned: () => { HW.st.learn = 1; hwSave(); go("hw"); toast("Learn done."); if (hwComplete(HW.st)) finishHW(); },
  hwback: () => { S.sess = null; go("hw"); },
  hwhome: () => { S.sess = null; HW.task = null; hwURL(""); go("home"); },
  hwfinish: () => finishHW(),
  hwpush: () => { HW.st.push = HW.st.push ? 0 : 1; hwSave(); const b = $("[data-act=hwpush]"), m = $("#pfm"); m.hidden = !HW.st.push; b.setAttribute("aria-expanded", HW.st.push ? "true" : "false"); b.innerHTML = ic("eye") + (HW.st.push ? "Hide the example answer" : "Show an example answer"); },
  hwclear: () => confirmDlg("Remove this homework?", "This removes this homework's progress from this device. Your teacher is not told. You can start it again from the link.", "Remove it", () => { D.hwDel(HW.st.key); const c = HW.task.code; HW.task = null; S.sess = null; hwURL(""); go("home"); toast(`Homework ${c} removed from this device.`); }),
  hwrestart: () => confirmDlg("Start this homework again?", "This clears this homework's progress on this device so that someone else, or you, can start from the beginning. Your teacher is not told.", "Start again", () => { const t = HW.task, r = HW.st.r.slice(); D.hwDel(HW.st.key); hwInit(t, r); go("hw", t.code); toast("Homework restarted."); }),
  hwsaid: () => { HW.st.said = HW.st.said ? 0 : 1; hwSave(); VIEWS.hw(); applySettings(); const b = $("[data-act=hwsaid]"); if (b) b.focus(); },
  clearall: () => confirmDlg("Remove everything from this device?", "This removes all homework progress, revision history, your year group and your settings from this browser. Use it when you've finished on a shared computer. It can't be undone.", "Remove everything", () => { D.clearAll(); HW.task = null; S.sess = null; hwURL(""); applySettings(); go("pick"); toast("Everything has been removed from this device."); }),
  hwswap: () => {
    const ss = S.sess, it = ss.items[ss.pos], task = HW.task, used = new Set(["practise","remember","apply","improve"].flatMap(k => (HW.st.s[k]||[]).map(x => x.id)));
    const alt = (task.alts || []).find(id => (D.q[id] || D.sc[id]) && !used.has(id));
    if (alt) { const rep = D.q[alt] ? Object.assign(qItem(alt, it.type === "sa" && D.q[alt].k ? "sa" : "mcq"), {src:it.src}) : {k:"sc", id:alt, t:D.sc[alt].t, opts:shuffle([0,1,2,3]), src:it.src}; ss.items[ss.pos] = rep; hwSave(); VIEWS.quiz(); applySettings(); const h = $("#qt"); if (h) h.focus(); say("Here is a different question."); return; }
    it.aside = true; hwSave(); say("No problem. This question has been set aside and won't count against you."); toast("Set aside. It won't count against you."); ACT.next();
  },
  clear: () => { if ($("#settings").open) $("#settings").close(); confirmDlg("Clear my progress?", "This permanently removes your quiz history, homework progress, streaks, flashcard progress and personal bests from this device. Your year group and settings are kept. This can't be undone.", "Clear my progress", () => { D.clearProgress(); S.sess = null; S.fc = null; go("home"); toast("Your progress has been cleared."); }); },
  start: d => start(d.mode),
  custom: () => go("custom"),
  cstart: () => start("custom", {topics:P().topics, style:P().mode, len:P().len}),
  selall: d => { const y = +d.y, ids = D.topics.filter(t => t.year === y && D.open(t.id)).map(t => t.id), all = ids.every(i => P().topics.includes(i)); P().topics = all ? P().topics.filter(i => !ids.includes(i)) : uniq([...P().topics, ...ids]); D.save(); VIEWS.custom(); },
  tquiz: d => start("custom", {topics:[d.t], style:P().mode, len:Math.min(10, D.byId[d.t].questions.length)}),
  ko: d => go("ko", d.mode || "view"),
  openko: d => openKO(d.t, {mode:d.mode || "view", hl:d.hl || null, force:!!d.force}),
  find: d => openKO(d.t, {mode:"view", hl:d.s, fromQuiz:S.view === "quiz", force:!!(S.sess && S.sess.hw)}),
  flash: d => { S.fc = null; go("flash", d.t); },
  fcshow: () => { S.fc.shown = !S.fc.shown; VIEWS.flash(); $("[data-act=fcshow]").focus(); applySettings(); },
  fcnext: () => { const F = S.fc; F.i = (F.i + 1) % F.cards.length; F.shown = false; VIEWS.flash(); $("[data-act=fcnext]").focus(); applySettings(); },
  fcprev: () => { const F = S.fc; F.i = Math.max(0, F.i - 1); F.shown = false; VIEWS.flash(); $("[data-act=fcprev]").focus(); applySettings(); },
  fcshuf: () => { const F = S.fc; F.cards = shuffle(F.cards); F.i = 0; F.shown = false; VIEWS.flash(); toast("Deck shuffled"); applySettings(); },
  fcrate: d => { const F = S.fc, c = F.cards[F.i], r = P().fc[c.id] || (P().fc[c.id] = {k:0, d:0}); r[d.v]++; r.last = D.today(); D.save(); F.i = (F.i + 1) % F.cards.length; F.shown = false; VIEWS.flash(); say(d.v === "k" ? "Marked as known. Next card." : "Marked as still learning. It will come up again first next time."); $("[data-act=fcshow]").focus(); applySettings(); },
  vocab: () => { S.vb = null; go("vocab"); },
  vyear: d => { S.vb.y = d.y === "all" ? "all" : +d.y; VIEWS.vocab(); applySettings(); },
  vshow: () => { S.vb.show = !S.vb.show; VIEWS.vocab(); applySettings(); },
  vtog: (d, el) => { const id = el.getAttribute("aria-controls"), def = document.getElementById(id), show = def.hidden; def.hidden = !show; el.textContent = show ? "Hide" : "Show"; el.setAttribute("aria-expanded", show); },
  vtest: () => { const pool = D.openTopics().flatMap(t => D.vocabOf(t).map(v => ({t:t.id, term:v[0], def:v[1], s:v[2]}))); start("vocab", {list:S.vbList, pool}); },
  scen: d => go("scen", d.mode || "sc"),
  scstart: d => start(d.mode, {t:d.t || null}),
  reflect: () => go("reflect"),
  speak: d => speak(SAY[d.say] || ""),
  leave: () => { const ss = S.sess; if (ss && ss.hw) { hwSave(); S.sess = null; go("hw"); toast(D.storageOK ? "Your answers so far are saved on this device." : "Your answers are kept while this tab stays open."); return; } if (ss && ss.items.some(x => x.done)) confirmDlg("Leave this quiz?", "The answers you've already given are saved to your progress. You can start a new quiz at any time.", "Leave quiz", () => { S.sess = null; go("home"); }); else { S.sess = null; go("home"); } },
  conf: d => { const it = S.sess.items[S.sess.pos]; it.conf = it.conf === d.v ? "" : d.v; $$("[data-act=conf]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === it.conf)); },
  ans: d => {
    const it = S.sess.items[S.sess.pos], k = +d.k; if (it.done) return;
    if (it.k === "q") { const q = D.q[it.id]; answerQ(it, k === 0, optText(q,k), k === 0 ? "" : "w" + (k-1)); say(it.right ? "Correct." : "Not quite. The correct answer is: " + q.a); }
    else if (it.k === "v") { it.done = true; it.right = k === 0; it.given = k===0?it.a:it.w[k-1]; say(it.right ? "Correct." : "Not quite. The answer is " + it.a); }
    else if (it.k === "sc") { const s = SC(it.id); it.done = true; it.pick = k; it.right = s.o[k][1] === "b"; it.given = s.o[k][0]; say((it.right ? "Good choice. " : "There's a better option. ") + s.why); }
    rerender("#next");
  },
  tf: d => { const it = S.sess.items[S.sess.pos]; it.done = true; it.right = (d.v === "1") === it.truth; it.given = d.v === "1" ? "True" : "False"; say((it.right ? "Well spotted. " : "Not quite. ") + "This statement is " + (it.truth ? "true." : "false.")); rerender("#next"); },
  rate: d => { const it = S.sess.items[S.sess.pos]; it.rates[+d.k] = d.v; const y = scrollY; VIEWS.quiz(); scrollTo(0,y); const b = app.querySelector(`[data-act=rate][data-k="${d.k}"][data-v="${d.v}"]`); if (b) b.focus({preventScroll:true}); },
  dmcheck: () => { const it = S.sess.items[S.sess.pos], s = SC(it.id); it.score = it.opts.filter(k => it.rates[k] === s.o[k][1]).length; it.done = true; it.right = it.score >= 3; it.given = it.opts.map(k => RATE[it.rates[k]][0]).join(", "); say(`You sorted ${it.score} of 4 the same way.`); rerender("#next"); },
  check: () => { const it = S.sess.items[S.sess.pos], q = D.q[it.id]; it.given = ($("#sa").value || "").trim(); it.res = D.mark(q, it.given); it.sug = it.res.cat; VIEWS.quiz(); say({correct:"Correct or closely matching.", partial:"Partially correct.", compare:"Compare your answer with the model answer."}[it.res.cat] + " Model answer: " + q.a + ". Now make your final judgement."); const j = app.querySelector(".judge .primary") || app.querySelector(".judge .btn"); if (j) { j.focus({preventScroll:true}); showNext(".judge"); } },
  idk: () => { const it = S.sess.items[S.sess.pos], q = D.q[it.id]; it.sug = "none"; answerQ(it, false, ""); say("The answer is: " + q.a); rerender("#next"); },
  mark: d => { const it = S.sess.items[S.sess.pos], q = D.q[it.id]; answerQ(it, d.v === "1", it.given); say(it.right ? "Marked correct." : "Marked as not quite yet. It will come up again."); rerender("#next"); },
  skip: () => { const it = S.sess.items[S.sess.pos]; it.skipped = true; say("Skipped. No penalty."); ACT.next(); },
  similar: () => {
    const ss = S.sess, it = ss.items[ss.pos], q = D.q[it.id], used = new Set(ss.items.map(x => x.id));
    const cand = shuffle(D.byId[q.t].questions.filter(x => x.s === q.s && !used.has(x.id))).concat(shuffle(D.byId[q.t].questions.filter(x => !used.has(x.id))));
    if (!cand.length) return toast("No other questions on this topic yet.");
    ss.items.splice(ss.pos + 1, 0, Object.assign(qItem(cand[0].id, it.type), {extra:true})); toast("A similar question is next."); VIEWS.quiz(); applySettings();
  },
  next: () => { const ss = S.sess; if (ss.hw) { hwSave(); const nx = ss.items.findIndex((x,i) => i > ss.pos && !touched(x)); if (nx < 0) return hwStepEnd(); ss.pos = nx; VIEWS.quiz(); applySettings(); window.scrollTo(0,0); const h = $("#qt"); if (h) h.focus({preventScroll:true}); return; } if (ss.pos + 1 < ss.items.length) { ss.pos++; VIEWS.quiz(); applySettings(); window.scrollTo(0,0); const h = $("#qt"); if (h) h.focus({preventScroll:true}); } else go("results"); },
  retry: () => { const ss = S.sess; const items = ss.items.filter(x => !x.again && x.done && !x.right); S.sess = build("retry", {items}); S.sess.title = "Retry incorrect answers"; go("quiz"); },
  simall: () => { const ss = S.sess, used = new Set(ss.items.map(x => x.id)), ids = [];
    ss.items.filter(x => x.k === "q" && x.done && !x.right && !x.again).forEach(x => { const q = D.q[x.id]; const c = shuffle(D.byId[q.t].questions.filter(y => y.s === q.s && !used.has(y.id))).concat(shuffle(D.byId[q.t].questions.filter(y => !used.has(y.id))))[0]; if (c) { ids.push(c.id); used.add(c.id); } });
    if (!ids.length) return toast("No similar questions left for these topics."); start("similar", {ids}); },
  again: () => { const ss = S.sess; if (["sc","dm"].includes(ss.mode)) start(ss.mode, ss.o); else if (["custom","section","apply","quick5","weekly","target","due","miscon"].includes(ss.mode)) start(ss.mode, ss.o); else start("quick5"); }
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]"); if (!el || el.disabled) return;
  const a = ACT[el.dataset.act]; if (!a) return;
  e.preventDefault(); a(el.dataset, el, e);
});
/* Keyboard: A–D or 1–4 to answer; T/F for true or false. Ignored while typing or when a dialog is open. */
document.addEventListener("keydown", e => {
  if (S.view !== "quiz" || !S.sess || e.ctrlKey || e.metaKey || e.altKey || /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName) || document.querySelector("dialog[open]")) return;
  const it = S.sess.items[S.sess.pos]; if (!it || it.done) return;
  const key = e.key.toLowerCase();
  if (it.k === "tf") { if (key === "t" || key === "1") { e.preventDefault(); ACT.tf({v:"1"}); } if (key === "f" || key === "2") { e.preventDefault(); ACT.tf({v:"0"}); } return; }
  if (!((it.k === "q" && it.type === "mcq") || it.k === "v" || it.k === "sc")) return;
  let j = "abcd".indexOf(key); if (j < 0) j = "1234".indexOf(key); if (j < 0 || key.length !== 1) return;
  e.preventDefault(); ACT.ans({k:String(it.opts[j])});
});
document.addEventListener("keydown", e => {
  if (S.view === "flash" && !document.querySelector("dialog[open]") && !/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) {
    if (e.key === "ArrowRight") { e.preventDefault(); ACT.fcnext(); } if (e.key === "ArrowLeft") { e.preventDefault(); ACT.fcprev(); }
  }
});

/* =================== HOMEWORK ===================
   A task is opened by a link (index.html?hw=7A03) or by typing its code. Teachers set dates in GO 4 Schools.
   Saved on the device: which steps are done and which answers were right. Never typed text. */
const STEP = {practise:"Practise", remember:"Remember", apply:"Apply", improve:"Improve"};
const HWQ = it => it.k === "q" ? D.q[it.id] : D.sc[it.id];
const hwSens = it => { const x = HWQ(it); if (!x) return false; const t = D.byId[x.t]; return !!(x.sens || x.u === "dir" || (t && (t.rse || t.sens))); };
const touched = it => it.done || it.skipped || it.aside;
function hwYear(task){ return task.year || (D.byId[task.ko] || {}).year; }
/* Assignments (Release 3.1). Progress is kept per assignment: the homework code, the earlier tasks the teacher chose
   for review (sorted, only ones on the website) and a revision stamp of the questions. The same link reopens the
   same progress; a different selection, or a task whose questions have changed, starts separately. Older progress
   isn't deleted: it expires on its own after 21 days. */
function hwCanon(task, r){ return uniq((r || []).map(D.normCode).filter(c => c && c !== task.code && D.hw[c])).sort(); }
function hwRev(task, r){
  const src = JSON.stringify([task.practise, task.apply, r.map(c => (D.hw[c].practise || []).map(p => p[0]))]);
  let h = 0; for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
function hwKey(task, r){ return task.code + "|" + r.join(".") + "|" + hwRev(task, r); }
function hwState(task, r){
  const key = hwKey(task, r);
  let st = D.hwGet(key);
  if (!st) {
    /* Progress saved by Release 3 was stored under the code alone. Reuse it only if it was the same selection. */
    const old = D.hwGet(task.code);
    if (old && old.v === 1 && JSON.stringify((old.r || []).slice().sort()) === JSON.stringify(r)) { st = old; D.hwDel(task.code); }
  }
  if (!st || (st.v !== 1 && st.v !== 2)) st = {v:2, r:r.slice(), learn:0, s:{}, push:0, fin:0, said:0};
  st.v = 2; st.key = key; st.r = r.slice();
  /* Questions withdrawn since the pupil started are dropped, and the pupil is told */
  let dropped = 0;
  Object.keys(st.s).forEach(k => { if (!st.s[k]) return; const keep = st.s[k].filter(it => it.k === "sc" ? !!D.sc[it.id] : !!D.q[it.id]); dropped += st.s[k].length - keep.length; st.s[k] = keep; });
  st.dropped = (st.dropped || 0) + dropped;
  return st;
}
function hwSave(){ if (HW.task && HW.st) HW.saved = D.hwPut(HW.st.key, packState(HW.st)); }
const KEEP = ["k","id","t","type","opts","done","right","skipped","aside","pick","score","src","orig"];
function packState(st){
  const s = {};
  Object.keys(st.s).forEach(k => { s[k] = st.s[k] ? st.s[k].map(it => { const o = {}; KEEP.forEach(f => { if (it[f] !== undefined && it[f] !== null && it[f] !== "") o[f] = it[f]; }); return o; }) : null; });
  return {v:2, r:st.r, learn:st.learn, s, push:st.push, fin:st.fin, said:st.said || 0, dropped:st.dropped || 0};
}
const HW = {task:null, st:null, saved:true};
function hwItemsFor(task, st, step){
  if (step === "practise") {
    return (task.practise || []).filter(p => D.q[p[0]]).map(([id, type]) => Object.assign(qItem(id, type || "mcq"), {src:"practise"}));
  }
  if (step === "remember") {
    const pool = uniq((st.r || []).filter(c => c !== task.code && D.hw[c]).flatMap(c => (D.hw[c].practise || []).map(p => p[0])))
      .filter(id => D.q[id] && !(task.practise || []).some(p => p[0] === id));
    return shuffle(pool).slice(0, 3).map(id => Object.assign(qItem(id, "mcq"), {src:"remember"}));
  }
  if (step === "apply") return (task.apply || []).filter(id => D.sc[id]).map(id => ({k:"sc", id, t:D.sc[id].t, opts:shuffle([0,1,2,3]), src:"apply"}));
  return [];
}
function hwInit(task, r){
  r = hwCanon(task, r);
  const st = hwState(task, r);
  ["practise","remember","apply"].forEach(k => { if (!st.s[k]) st.s[k] = hwItemsFor(task, st, k); });
  D.markTaught([task.code].concat(r));   // teacher-directed revision for these lessons opens on this device
  HW.task = task; HW.st = st; hwSave();
}
const hwNeedsSay = task => /\b(explain|compare|describe|suggest|plan|design|rewrite)\b/i.test(task.must || "");
const firstPass = st => ["practise","remember","apply"].flatMap(k => st.s[k] || []);
function stepInfo(st, k){
  const items = st.s[k] || [], n = items.length, t = items.filter(touched).length;
  return {n, t, done: n > 0 && t === n, started: t > 0, skipped: items.filter(x => x.skipped && !x.done).length};
}
function hwImproveReady(st){ return ["practise","remember","apply"].every(k => !(st.s[k]||[]).length || stepInfo(st, k).done); }
function hwBuildImprove(st){
  const redo = firstPass(st).filter(x => !x.aside && (x.skipped || (x.done && !x.right)));
  st.s.improve = redo.map(x => x.k === "q"
    ? Object.assign(qItem(x.id, "mcq"), {src:"improve", orig:x.src})
    : {k:"sc", id:x.id, t:x.t, opts:shuffle([0,1,2,3]), src:"improve", orig:x.src});
}
function hwComplete(st){
  if (!st.learn || !hwImproveReady(st) || !st.s.improve) return false;
  if (HW.task && hwNeedsSay(HW.task) && !st.said) return false;
  if (st.s.improve.some(x => !x.done && !x.aside)) return false;
  return firstPass(st).concat(st.s.improve).some(x => x.done);   // at least one genuine attempt
}
function hwStats(st){
  const fp = firstPass(st), imp = st.s.improve || [];
  const att = fp.filter(x => x.done), right = att.filter(x => x.right).length;
  return {total: fp.length, attempted: att.length, right, skippedFirst: fp.filter(x => x.skipped && !x.done).length,
    aside: fp.concat(imp).filter(x => x.aside).length, impTotal: imp.length, impDone: imp.filter(x => x.done).length,
    fixed: imp.filter(x => x.done && x.right).length, stillSkipped: imp.filter(x => !x.done && !x.aside).length};
}
function openHW(code, r){
  code = D.normCode(code);
  const task = D.hw[code];
  if (!task) return go("hwmissing", code);
  hwInit(task, r);
  S.sess = null;
  go(hwComplete(HW.st) && HW.st.fin ? "hwdone" : "hw", code);
}
function hwURL(code){ try { history.replaceState(null, "", location.pathname + (code ? "?hw=" + encodeURIComponent(code) : "")); } catch(e){} }

/* Homework code entry (homepage, year picker and the "not found" page) */
function hwEntry(msg){
  return `<form class="card hwentry" id="hwf" novalidate aria-labelledby="hwfh">
   <div><h2 id="hwfh">${ic("pen")}Homework code</h2><p class="small muted">Your teacher sets homework on GO 4 Schools. Use the link there if you can: it includes any review questions your teacher chose. You can also type the code here.</p></div>
   <div class="hwrow"><label class="sr" for="hwcode">Homework code, for example 7A03</label>
    <input id="hwcode" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" maxlength="8" placeholder="e.g. 7A03" aria-describedby="hwmsg">
    <button class="btn primary" type="submit">Open homework${ic("arrow")}</button></div>
   <p id="hwmsg" class="hwmsg" role="alert">${msg || ""}</p></form>`;
}
function hwLookupMessage(code){
  if (!code) return "Type the code from GO 4 Schools, for example 7A03.";
  if (D.hw[code]) return "";
  if (D.allCodes.includes(code)) return `Homework ${esc(code)} isn't on the website yet. Check the code in GO 4 Schools, or ask your teacher.`;
  return `We couldn't find homework “${esc(code)}”. Check the code in GO 4 Schools. Codes look like 7A03 or 10B02.`;
}
document.addEventListener("submit", e => {
  if (e.target.id !== "hwf") return;
  e.preventDefault();
  const code = D.normCode($("#hwcode").value), msg = hwLookupMessage(code);
  if (msg) { $("#hwmsg").innerHTML = msg; $("#hwcode").setAttribute("aria-invalid","true"); $("#hwcode").focus(); return; }
  hwURL(code); openHW(code, []);
});

VIEWS.hwmissing = function(code){
  app.innerHTML = `<div class="wrap narrow"><section class="card pad enter"><h1 data-focus>Homework not found</h1>
   <p>${hwLookupMessage(code)}</p><p class="muted small">You can still revise any topic from the home page.</p></section>
   ${hwEntry()}<div class="row" style="margin-top:12px"><button class="btn ghost" data-act="hwhome">${ic("home")}Go to the home page</button></div></div>`;
};

function hwBanner(task){
  if (!D.preview) return "";
  return `<p class="pvbanner" role="note">${ic("eye")}<span><strong>Staff preview.</strong> ${task && task.status !== "released" ? "This task is <strong>awaiting approval</strong> and is not on the pupil website." : "This is how pupils see the task."} Progress here is saved in this browser only.</span></p>`;
}

VIEWS.hw = function(){
  const task = HW.task, st = HW.st; if (!task) return go("home");
  const y = hwYear(task), steps = [];
  const row = (n, key, title, desc, status, btn, enabled) => `<li class="hwstep ${status.cls}"><span class="hwn" aria-hidden="true">${status.cls === "done" ? ic("check") : n}</span>
    <div class="hwst"><h3>${title}</h3><p class="small muted">${desc}</p><p class="hwstat small"><strong>${status.text}</strong></p></div>
    ${btn ? `<button class="btn ${status.cls === "done" ? "ghost" : "primary"} sm" data-act="hwstep" data-step="${key}" ${enabled ? "" : "disabled"} aria-label="${esc(btn + ": " + title)}">${btn}</button>` : ""}</li>`;
  const stat = (info, extra) => info.done ? {cls:"done", text:"Done" + (info.skipped ? `. ${info.skipped} skipped: you'll get another go in Improve` : "")} : info.started ? {cls:"doing", text:`In progress: ${info.t} of ${info.n}`} : {cls:"todo", text:"Not started" + (extra || "")};
  let n = 0;
  steps.push(row(++n, "learn", "Learn", `Read the key ideas and look at the organiser section${(task.secs||[]).length > 1 ? "s" : ""}.`, st.learn ? {cls:"done", text:"Done"} : {cls:"todo", text:"Not started"}, st.learn ? "Read again" : "Start", true));
  const pi = stepInfo(st, "practise");
  steps.push(row(++n, "practise", "Practise", `Answer ${pi.n} question${pi.n===1?"":"s"} on this lesson from memory.`, stat(pi), pi.done ? "Look again" : pi.started ? "Continue" : "Start", true));
  if ((st.s.remember || []).length) { const ri = stepInfo(st, "remember"); steps.push(row(++n, "remember", "Remember", `Answer ${ri.n} question${ri.n===1?"":"s"} from earlier lessons your teacher has chosen.`, stat(ri), ri.done ? "Look again" : ri.started ? "Continue" : "Start", true)); }
  const ai = stepInfo(st, "apply");
  if (ai.n) steps.push(row(++n, "apply", "Apply", `Decide what to do in ${ai.n === 1 ? "a fictional situation" : ai.n + " fictional situations"}.`, stat(ai), ai.done ? "Look again" : ai.started ? "Continue" : "Start", true));
  if (hwNeedsSay(task)) { n++; steps.push(`<li class="hwstep ${st.said ? "done" : "todo"}"><span class="hwn" aria-hidden="true">${st.said ? ic("check") : n}</span>
    <div class="hwst"><h3>Explain it</h3><p class="small muted">Answer "Your task" in your own words: say it out loud or write it on paper. Your answer isn't saved or sent anywhere.</p><p class="hwstat small"><strong>${st.said ? "Done" : "Not done yet"}</strong></p></div>
    <button class="btn ${st.said ? "ghost" : "primary"} sm" data-act="hwsaid" aria-pressed="${st.said ? "true" : "false"}">${st.said ? "Undo" : "I've done this"}</button></li>`); }
  const ready = hwImproveReady(st);
  let imp;
  if (!ready) imp = {cls:"todo", text:"Unlocks when the steps above are finished"};
  else if (!st.s.improve) imp = {cls:"todo", text:"Ready"};
  else if (!st.s.improve.length) imp = {cls:"done", text:"Nothing to fix. Well done"};
  else { const ii = stepInfo(st, "improve"), left = st.s.improve.filter(x => !x.done && !x.aside).length; imp = left ? {cls: ii.started ? "doing" : "todo", text: `${left} to revisit`} : {cls:"done", text:"Done"}; }
  steps.push(row(++n, "improve", "Improve", "Revisit anything you got wrong or skipped, with feedback.", imp, imp.cls === "done" ? (st.s.improve && st.s.improve.length ? "Look again" : "") : "Start", ready));
  const doneN = (st.learn?1:0) + ["practise","remember","apply"].filter(k => (st.s[k]||[]).length && stepInfo(st,k).done).length + (imp.cls === "done" ? 1 : 0) + (hwNeedsSay(task) && st.said ? 1 : 0);
  const totalN = n, complete = hwComplete(st);
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}
   <section class="card hwhead enter" style="--c:${strandC(task.ko)}" aria-labelledby="hwt">
    <p class="eyebrow">Year ${y} homework · ${esc(task.code)}</p>
    <h1 id="hwt" data-focus>${esc(task.title)}</h1>
    <p class="small hwmeta">${ic("cal")}About ${task.mins || 12} minutes · ${esc(task.unit)}</p>
    ${task.must ? `<p class="hwmust"><strong>Your task:</strong> ${esc(task.must)}</p>` : ""}
   </section>
   ${D.storageOK ? "" : `<p class="card pad small warnbox" role="note">${ic("alert")}This browser isn't saving progress, so keep this tab open until you finish.</p>`}
   <p class="card pad small hwrev" role="note">${st.r.length ? `${ic("repeat")}This homework includes review questions from ${st.r.map(esc).join(", ")}, chosen by your teacher.` : `${ic("repeat")}No review questions were chosen for this homework. If your teacher gave you a link, use the link: typing the code alone doesn't include the review questions they picked.`}</p>
   ${st.dropped ? `<p class="card pad small warnbox" role="note">${ic("alert")}${st.dropped === 1 ? "One question has" : st.dropped + " questions have"} been taken out of this homework since you started. Your other answers are kept.</p>` : ""}
   <section class="card pad" aria-labelledby="mdh">
    <div class="sec-h"><h2 id="mdh">Must do</h2><span class="chip">${doneN} of ${totalN} done</span></div>
    <div class="prog" style="--p:${doneN/totalN}" role="progressbar" aria-label="Must do progress" aria-valuemin="0" aria-valuemax="${totalN}" aria-valuenow="${doneN}"><b></b></div>
    <ol class="hwsteps">${steps.join("")}</ol>
    ${complete ? `<button class="btn gold" style="width:100%;margin-top:12px" data-act="hwfinish">See my summary${ic("arrow")}</button>` : `<p class="small muted" style="margin:12px 0 0">Do the steps in any order. Improve opens once the others are finished.</p>`}
   </section>
   ${task.stretch ? `<section class="card pad push" aria-labelledby="pfh"><div class="sec-h"><h2 id="pfh">${ic("star")}Push further</h2><span class="chip">Optional</span></div>
    <p>${esc(task.stretch.q)}</p>
    <label class="small" for="pfa">Jot down your ideas (not saved or sent anywhere)</label><textarea autocomplete="off" spellcheck="true" id="pfa" rows="3"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="hwpush" aria-expanded="${st.push?"true":"false"}" aria-controls="pfm">${ic("eye")}${st.push ? "Hide the example answer" : "Show an example answer"}</button>${listenBtn(sayKey(task.stretch.q))}</div>
    <div id="pfm" class="pfm" ${st.push ? "" : "hidden"}><p><strong>Example answer:</strong> ${esc(task.stretch.model)}</p>${(task.stretch.look||[]).length ? `<p class="small"><strong>A strong answer:</strong></p><ul class="notes">${task.stretch.look.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<p class="small muted">Compare your ideas with the example. Yours can be different and still be good.</p></div>
   </section>` : ""}
   <section class="card pad small" aria-labelledby="shh"><h2 id="shh" style="font-size:1.0625rem">Using a shared device?</h2><p class="muted" style="margin:4px 0 10px">When you've finished, remove your progress so the next person starts fresh.</p><div class="row"><button class="btn ghost sm" data-act="hwrestart">Start again for another pupil</button><button class="btn ghost sm" data-act="hwclear">Remove this homework from this device</button><button class="btn ghost sm" data-act="clearall">Remove everything from this device</button></div></section>
   <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="hwhome">${ic("home")}Home</button></div>
  </div>`;
};

VIEWS.hwlearn = function(){
  const task = HW.task; if (!task) return go("home");
  const secs = (task.secs || []).map(s => D.sectionOf(task.ko, s)).filter(Boolean);
  const text = (task.learn || []).map(b => (b.h ? b.h + ". " : "") + (b.p || []).join(" ") + " " + (b.b || []).join(". ")).join(" ");
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}<div class="phead"><button class="back" data-act="hwback">${ic("left")}Homework</button><h1 data-focus>Learn: ${esc(task.title)}</h1></div>
   <p class="muted">Read the key ideas, then look at the same section of the knowledge organiser.</p>
   <div class="row" style="margin:0 0 12px">${secs.map(s => `<button class="btn ghost sm" data-act="openko" data-t="${task.ko}" data-hl="${s.id}" data-force="1">${ic("book")}Organiser: ${esc(s.label)}</button>`).join("")}${listenBtn(sayKey(text), "Listen")}</div>
   ${(task.learn || []).map(b => `<section class="card pad learnb ${b.extra ? "extra" : ""}">${b.extra ? `<p class="eyebrow">Extra notes: not on the organiser</p>` : ""}${b.h ? `<h2>${esc(b.h)}</h2>` : ""}${(b.p||[]).map(p => `<p>${esc(p)}</p>`).join("")}${(b.b||[]).length ? `<ul>${b.b.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>`).join("")}
   <button class="btn primary" style="width:100%;margin-top:6px" data-act="hwlearned">${ic("check")}I've read the key ideas</button>
  </div>`;
};

function hwStartStep(step){
  const st = HW.st, task = HW.task;
  if (step === "learn") return go("hwlearn");
  if (step === "improve") {
    if (!hwImproveReady(st)) return toast("Finish the other steps first.");
    if (!st.s.improve) { hwBuildImprove(st); hwSave(); }
    if (!st.s.improve.length) { toast("Nothing to fix. Well done."); return go("hw"); }
  }
  const items = st.s[step] || [];
  if (!items.length) return toast("There's nothing in this step.");
  const first = items.findIndex(x => !touched(x)), again = items.findIndex(x => x.skipped && !x.done);
  const pos = first >= 0 ? first : again >= 0 ? again : 0;
  if (again >= 0 && first < 0) { const x = items[again]; x.skipped = false; }
  S.sess = {mode:"hw", title:`${task.code} · ${STEP[step]}`, items, pos, extra:0, o:{}, hw:{code:task.code, step}};
  go("quiz");
}
function hwStepEnd(){
  const ss = S.sess, st = HW.st, step = ss.hw.step;
  hwSave();
  if (["practise","remember","apply"].includes(step) && hwImproveReady(st) && !st.s.improve) { hwBuildImprove(st); hwSave(); }
  S.sess = null;
  if (hwComplete(st)) return finishHW();
  go("hw");
  const left = (st.s[step]||[]).filter(x => x.skipped && !x.done).length;
  toast(left ? `${STEP[step]} finished. Skipped questions come back in Improve.` : `${STEP[step]} done.`);
}
function finishHW(){
  const st = HW.st;
  if (!st.fin) {
    const s = hwStats(st), n = s.attempted + s.impDone;
    D.finishSession("hw", s.attempted ? s.right / s.attempted : 0, n);
    st.fin = 1; hwSave();
  }
  go("hwdone");
}
VIEWS.hwdone = function(){
  const task = HW.task, st = HW.st; if (!task) return go("home");
  const s = hwStats(st), complete = hwComplete(st), t = D.byId[task.ko] || {};
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}
   <section class="card hwhead enter" style="--c:${strandC(task.ko)}"><p class="eyebrow">Year ${hwYear(task)} homework · ${esc(task.code)}</p>
    <h1 data-focus>${complete ? "Homework complete" : "Nearly there"}</h1><p>${esc(task.title)}</p></section>
   ${complete ? `<section class="card pad g4s" aria-labelledby="g4h"><h2 id="g4h">${ic("check")}One last step</h2><p>Go back to <strong>GO 4 Schools</strong> and tick off this homework, if your school uses that option. You don't need to send a screenshot, an email or a code.</p></section>` : `<p class="card pad">Some questions still need an attempt. <button class="link" data-act="hwback">Go back to the checklist</button></p>`}
   <div class="kpis">
    <div class="card kpi"><b>${s.attempted ? `${s.right}/${s.attempted}` : "0"}</b><span>correct first time</span></div>
    <div class="card kpi"><b>${s.impTotal ? `${s.fixed}/${s.impTotal}` : "0"}</b><span>corrected in Improve</span></div>
    <div class="card kpi"><b>${s.attempted}</b><span>attempted first time</span></div>
    <div class="card kpi"><b>${s.skippedFirst}</b><span>skipped first time</span></div>
   </div>
   <section class="card pad"><h2 style="font-size:1.125rem">Your summary</h2><ul class="notes">
    <li>${s.attempted ? `You answered ${s.attempted} of ${s.total} question${s.total===1?"":"s"} first time and got ${s.right} right.` : "You didn't answer any questions first time."}</li>
    <li>${s.impTotal ? `In Improve you revisited ${s.impTotal} and got ${s.fixed} right.` : "Nothing needed improving."}</li>
    ${s.aside ? `<li>${s.aside} question${s.aside===1?" was":"s were"} set aside. That doesn't count against you.</li>` : ""}
    <li>Your results stay on this device. Your teacher can't see them.</li></ul>
    <p class="small muted" style="margin:8px 0 0">First-time scores show what you remembered. Corrections show what you learned today. Both matter.</p></section>
   <div class="row" style="margin:14px 0"><button class="btn ghost" data-act="openko" data-t="${task.ko}" data-hl="${(task.secs||[])[0]||""}" data-force="1">${ic("book")}Review the organiser</button><button class="btn ghost" data-act="hwback">${ic("list")}Back to the checklist</button><button class="btn primary" data-act="hwhome">${ic("home")}Revise something else</button></div>
   ${(t.rse || t.sens) ? supportHTML("Want to talk to someone?") : ""}
   <section class="card pad small"><h2 style="font-size:1.0625rem">Using a shared device?</h2><p class="muted" style="margin:4px 0 10px">Remove this homework, or everything this website has saved, from this device.</p><div class="row"><button class="btn ghost sm" data-act="hwclear">Remove this homework</button><button class="btn ghost sm" data-act="clearall">Remove everything from this device</button></div></section>
  </div>`;
};

/* ---------- Start ---------- */
/* Links: ?hw=7A03 (optionally &r=7A01.7A02 for questions the teacher has already covered),
   ?ko=y7b&s=l3 to open an organiser section, and the pilot's homework.html?task=change|rights|information. */
const LEGACY = {change:"7A03", rights:"7A04", information:"7A05"};
function boot(){
  let q; try { q = new URLSearchParams(location.search || (location.hash || "").replace(/^#/, "?")); } catch(e){ q = new URLSearchParams(""); }
  const code = q.get("hw") || LEGACY[(q.get("task") || "").toLowerCase()] || "";
  if (code) { const r = (q.get("r") || "").split(/[.,\s]+/).map(D.normCode).filter(Boolean); return openHW(code, r); }
  go(P().me ? "home" : "pick");
  const ko = q.get("ko");
  if (ko && D.byId[ko]) openKO(ko, {mode:"view", hl:q.get("s") || null});
}
boot();
window.addEventListener("pagehide", () => { if (synth) synth.cancel(); });
})();
