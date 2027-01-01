/* Rawlins PSHCE: the website itself (redesigned in Release 3.7: Home, Homework, Revise and My progress). Content comes from data/*.js; storage, scheduling and marking from js/core.js. */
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
 /* the four curriculum strands, after the symbols on the Rawlins PSHCE curriculum overview */
 cit:'<circle cx="12" cy="7" r="3"/><circle cx="5" cy="9" r="2.2"/><circle cx="19" cy="9" r="2.2"/><path d="M6.5 20v-2.5a5.5 5.5 0 0 1 11 0V20M2 18v-1.5a3 3 0 0 1 3.4-3M22 18v-1.5a3 3 0 0 0-3.4-3"/>',
 lww:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 2.6 4 5.6 4 9s-1 6.4-4 9c-3-2.6-4-5.6-4-9s1-6.4 4-9z"/>',
 hw:'<path d="M12 20s-7-4.4-9-8.6A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 9 5.1C19 15.6 12 20 12 20z"/><path d="M6 12h3l1.5-3 2.5 5 1.5-2H18"/>',
 ri:'<circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M2.5 20v-1.5a5.5 5.5 0 0 1 11 0V20M15.5 14.2a4.6 4.6 0 0 1 6 4.3V20"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', device:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/>', gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', fit:'<path d="M3 5v14M21 5v14M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3"/>', dash:'<path d="M6 12h12"/>', dotc:'<circle cx="12" cy="12" r="4"/>',
 open:'<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>', grad:'<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'
};
const ic = (n, c="") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||""}</svg>`;
/* Strand names and colours follow the school's curriculum overview (Citizenship yellow, Living in the Wider World orange, Health and Wellbeing purple,
   Relationships and Identity pink). Some organisers cover two units from different strands, so SHOWN says which strand a topic, or one of its sections,
   is displayed under. It is for display only: the strand stored with each question, its ID and the adaptive engine aren't touched. */
const STRAND = {cit:["Citizenship","Citizenship"], lww:["Living in the Wider World","Wider World"], hw:["Health and Wellbeing","Health"], ri:["Relationships and Identity","Relationships"]};
const SHOWN = D.SHOWN;
const topicOf = t => typeof t === "string" ? D.byId[t] : t;
const strandMain = t => { t = topicOf(t); return (SHOWN[t.id] || {})[""] || t.strand; };
const strandsFor = t => { t = topicOf(t); return [...new Set([strandMain(t), ...Object.values(SHOWN[t.id] || {})])]; };
const strandAt = (tid, sid) => (SHOWN[tid] || {})[sid] || strandMain(tid);
const strandC = t => `var(--${strandMain(t)})`;
const stag = (s, short) => `<span class="stag s-${s}">${ic(s)}${STRAND[s][short ? 1 : 0]}</span>`;
const stags = (t, short) => strandsFor(t).map(s => stag(s, short)).join("");
const say = t => { const l = $("#live"); l.textContent = ""; setTimeout(() => l.textContent = t, 40); };
function toast(t){ document.querySelectorAll(".toast").forEach(x => x.remove()); const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role","status"); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ---------- Display settings ---------- */
function applySettings(){
  const s = D.settings, r = document.documentElement, v = r.getAttribute("data-theme");
  const dark = s.theme === "dark" || (s.theme !== "light" && (v === "dark" || (v !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)));
  r.classList.toggle("dark", dark); r.classList.toggle("hc", s.contrast === "high");
  r.classList.toggle("t-l", s.text === "l"); r.classList.toggle("t-xl", s.text === "xl"); r.classList.toggle("t-xxl", s.text === "xxl");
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

/* The four main areas, and which one each page belongs to */
const AREA = {home:"home", hwhub:"homework", hw:"homework", hwlearn:"homework", hwsay:"homework", hwdone:"homework", hwmissing:"homework", revise:"revise", topic:"revise", custom:"revise", ko:"revise", flash:"revise", vocab:"revise", scen:"revise", reflect:"revise", results:"revise", progress:"progress"};
const SUB = ["custom","ko","flash","vocab","scen","reflect","topic"];   // pages with a Back button
let ret = [];   // where Back goes
const hist = (view, arg) => { try { history.pushState({v:view, a:typeof arg === "string" ? arg : null}, ""); } catch(e){} };
function go(view, arg, how){
  if(view!=="gate") gatePending=null;
  if (synth) synth.cancel(); $("#tts").hidden = true;
  if (!how) { if (SUB.includes(view)) { if (S.view !== view && !["quiz","results","gate","pick"].includes(S.view)) ret = ret.concat([[S.view, S.arg]]).slice(-6); } else if (view !== "quiz" && view !== "results") ret = []; }
  if (!["hw","hwlearn","hwsay","hwdone","quiz","results","gate","hwmissing"].includes(view)) hwURL("");
  if (how !== "pop" && S.shown && view !== S.view) hist(view, arg); S.shown = true;
  S.view = view; S.arg = arg || null;
  document.body.classList.toggle("inquiz", ["quiz","hwlearn","hwsay"].includes(view));
  const yb = $("#yearBtn"); yb.hidden = !P().me; yb.innerHTML = `<span>Y<span class="lbl2">ear </span>${P().me}</span>`; yb.setAttribute("aria-label", `You're in Year ${P().me}. Change year`);
  const area = S.view === "home" && !P().me ? "" : AREA[view] || ""; $$("[data-nav]").forEach(b => b.dataset.nav === area ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  (VIEWS[view] || VIEWS.home)(arg);
  if (view !== "quiz") window.scrollTo(0, 0);
  const h = view === "quiz" ? $("#qt") : app.querySelector("h1,[data-focus]"); if (h) { h.setAttribute("tabindex","-1"); h.focus({preventScroll:true}); }
  applySettings();
}
const backBtn = () => { const to = (ret[ret.length-1] || ["revise"])[0], n = {home:"Home", hwhub:"Homework", progress:"My progress", topic:"Topic", revise:"Revise", hw:"Homework", hwdone:"Homework"}[to] || "Back"; return `<button class="back" data-act="back">${ic("left")}${n}</button>`; };
const phead = (title, lead) => `<div class="phead">${backBtn()}<h1>${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}</div>`;
/* The phone's own Back button: close what's open, leave a quiz safely or go to the page before, rather than leaving the website */
window.addEventListener("popstate", e => {
  const open = $("dialog[open]"); if (open) { open.id === "kov" ? closeKO() : open.close(); hist(S.view, S.arg); return; }
  if (S.view === "quiz") { hist("quiz"); ACT.leave(); return; }
  const s = e.state || {}; let v = s.v || "home";
  if (["quiz","results","gate"].includes(v) || (/^hw(learn|say|done)?$/.test(v) && !HW.task) || (v !== "home" && !AREA[v])) v = HW.task && v === "quiz" ? "hw" : "home";
  if (v === "topic" && !D.byId[s.a]) v = "revise";
  go(P().me || /^hw/.test(v) ? v : "pick", s.a, "pop");
});

/* ---------- Helpers for question choice ----------
   js/adapt.js chooses. Nothing here may pick a question without D.eligible. */
const A = D.adapt, GEN = {use:"general"};
const ctxOf = tid => (D.byId[tid] || {}).protected ? {use:"unit", unit:tid} : GEN;
const myYear = () => P().me;
const uniq = a => [...new Set(a)];
function mixTypes(n, mode){ if (mode === "mcq") return Array(n).fill("mcq"); if (mode === "sa") return Array(n).fill("sa"); return shuffle(Array.from({length:n}, (_,i) => i < Math.ceil(n/2) ? "mcq" : "sa")); }
const sortable = s => !s.f || s.f === "act" || s.f === "support";   // sorting into best, could help and risky only makes sense for actions
/* A scenario may have a second part: r = {q, o:[[reason, "b" or "x", feedback], ...]} */
const scOpts = id => Object.assign({opts:shuffle([0,1,2,3])}, D.sc[id].r ? {ropts:shuffle(D.sc[id].r.o.map((_, i) => i))} : {});
const qItem = (id, type) => ({k:"q", id, type, opts:shuffle([0,1,2,3])});
/* Turn the engine's choices into quiz items. Checks on mix-ups and mistakes use multiple choice, because it gives clearer evidence than a typed answer. */
function toItems(list, style){
  let sa = 0; const most = style === "sa" ? 99 : style === "mix" ? Math.floor(list.length / 2) : 0;
  return list.map(x => { if (D.sc[x.id]) return {k:"sc", id:x.id, t:D.sc[x.id].t, ...scOpts(x.id), say:x.say, tr:x};
    const typed = style === "sa" || (style === "mix" && sa < most && x.tier > 3 && D.q[x.id].k); if (typed) sa++; return Object.assign(qItem(x.id, typed ? "sa" : "mcq"), {say:x.say, tr:x}); });
}

/* ---------- Building sessions ---------- */
const MODE_NAMES = {quick5:"Quick 5", weekly:"Weekly challenge", target:"Tricky ideas", due:"Spaced review", custom:"Custom quiz", section:"Quiz this section", push:"Push further", similar:"Similar questions", retry:"Retry incorrect answers", vocab:"Vocabulary test", miscon:"Misconception challenge", apply:"Applying knowledge", sc:"What would you do?", dm:"Decision-making"};
function build(mode, o={}){
  let items = [], title = MODE_NAMES[mode] || "Quiz";
  if (mode === "quick5") items = toItems(A.pick("quick5"), "mcq");
  else if (mode === "weekly" || mode === "target" || mode === "due") items = toItems(A.pick(mode, o.n ? {n:o.n} : undefined), "mix");
  else if (mode === "custom") {
    /* A protected unit is only ever quizzed on its own, from its own button */
    let ts = o.topics.filter(D.open); const prot = ts.filter(id => D.byId[id].protected); if (prot.length) ts = ts.length === 1 ? ts : ts.filter(id => !D.byId[id].protected);
    items = ts.length ? toItems(A.pick("topic", {topics:ts, n:o.len, ctx:ctxOf(ts[0])}), o.style) : [];
    if (ts.length === 1) title = "Quiz: " + D.byId[ts[0]].title;
  } else if (mode === "section") {
    const t = D.byId[o.t], sec = D.sectionOf(o.t, o.s);
    items = toItems(A.pick("section", {topics:[o.t], section:o.s, ctx:ctxOf(o.t)}), "mcq");
    title = "Quiz this section: " + (sec ? sec.label : t.title);
  } else if (mode === "push") {
    items = toItems(o.list, "mix"); title = "Push further: " + o.code;
  } else if (mode === "similar") {
    items = o.ids.map(id => qItem(id, "mcq"));
  } else if (mode === "retry") {
    items = o.items.map(it => Object.assign({}, it, {done:false, right:null, given:"", sug:null, skipped:false, conf:"", again:false, pick:undefined, rpick:undefined, reason:undefined, rates:null, ch:null, res:null}, it.k === "sc" || it.k === "dm" ? scOpts(it.id) : {opts:shuffle([0,1,2,3])}));
  } else if (mode === "vocab") {
    items = shuffle(o.list).slice(0, 10).map(v => {
      const pool = o.pool.filter(x => x.term !== v.term);
      const same = shuffle(pool.filter(x => x.t === v.t)), rest = shuffle(pool.filter(x => x.t !== v.t));
      const w = same.concat(rest).slice(0, 3).map(x => x.term);
      return {k:"v", t:v.t, s:v.s, q:"Which word or phrase matches this definition?", def:v.def, a:v.term, w, opts:shuffle([0,1,2,3])};
    });
  } else if (mode === "miscon") {
    const falses = shuffle(D.openTopics().flatMap(t => t.questions).filter(q => q.mis && D.eligible(q, GEN))).sort((a,b) => A.cardScore(b.id) - A.cardScore(a.id)).slice(0, 5)
      .map(q => ({k:"tf", t:q.t, s:q.s, text:q.mis, truth:false, a:q.a, x:q.x, qid:q.id}));
    const trues = shuffle(D.openTopics().filter(t => !t.protected && t.year <= myYear()).flatMap(t => D.vocabOf(t).map(v => ({t:t.id, term:v[0], def:v[1], s:v[2]})))).slice(0, 10 - falses.length)
      .map(v => ({k:"tf", t:v.t, s:v.s, text:`${v.term}: ${v.def.replace(/\.$/,"")}.`, truth:true, x:"This definition matches the knowledge organiser."}));
    items = shuffle(falses.concat(trues));
  } else if (mode === "sc" || mode === "dm") {
    const list = A.pick("scenarios", o.t ? {topics:[o.t], n:mode === "dm" ? 99 : Math.min(8, D.byId[o.t].scenarios.length), ctx:ctxOf(o.t)} : {topics:D.openTopics().filter(t => t.year === myYear()).map(t => t.id), n:mode === "dm" ? 12 : 5}); 
    items = (mode === "dm" ? list.filter(x => sortable(D.sc[x.id])).slice(0, o.t ? 8 : 5) : list).map(x => ({k:mode, id:x.id, t:D.sc[x.id].t, ...scOpts(x.id), tr:x}));
    if (o.t) title += ": " + D.byId[o.t].title;
  } else if (mode === "apply") {
    /* Recall a fact, then use it: a question and a scenario from the same section */
    A.pick("scenarios", {n:3}).forEach(x => {
      const s = D.sc[x.id], q = A.pick("section", {topics:[s.t], section:s.s, n:1})[0];
      if (q) items.push(Object.assign(toItems([q], "mcq")[0]));
      items.push({k:"sc", id:s.id, t:s.t, ...scOpts(s.id), tr:x});
    });
  }
  return {mode, title, items, pos:0, extra:0, o};
}
function start(mode, o){
  const sess = build(mode, o);
  if (!sess.items.length) {
    const msg = mode === "due" ? "Nothing is due for review yet. Try Quick 5 instead." : mode === "target" ? "Nothing tricky to check right now. Try Quick 5 instead." : "There aren't enough questions for that yet.";
    toast(msg); return;
  }
  if (!["quiz","results"].includes(S.view)) from = [S.view, S.arg];
  S.sess = sess; go("quiz");
}
const SC = id => D.sc[id] || null;

/* ---------- Recommendation ----------
   The engine decides what would help most. This only says it briefly, with an honest time, and keeps the recommended session to about five minutes. */
const perQ = 0.8, REC_N = 6;   // minutes for one question with its feedback (see STAFF_PACK/tools/workload.js)
function recommend(){
  const r = Object.assign({}, A.recommend()), s = A.summary(), n = Math.min(s.due, REC_N);
  if (r.act === "start" && ["due","target","quick5"].includes(r.mode)) {
    r.btn = "Revise for 5 minutes"; r.n = r.mode === "quick5" ? 5 : REC_N;
    if (r.mode === "due") Object.assign(r, r.title === "Welcome back" ? {why:"Start with a few ideas you've met before. We've picked the most useful, so you don't need to catch up on everything."} : {title:"Ready to revisit", why:"You learned these a while ago. Remembering them now helps them to stay with you."});
    if (r.mode === "target") Object.assign(r, {title:"Check some tricky ideas", why:"Another look at ideas you found hard, on a different day, helps them to stick."});
    if (r.mode === "quick5") Object.assign(r, {title:s.ideas - s.new ? "Something new" : "Try your first five questions", why:"Five questions on your year's topics. You'll see the answer after each one."});
  }
  if (r.mode === "weekly") Object.assign(r, {why:"Ten questions that mix new ideas with some you've met before. It takes about eight minutes.", btn:"Start the challenge"});
  return r;
}
const recBtn = (r, cls) => `<button class="btn ${cls}" data-act="${r.act}" data-mode="${r.mode}"${r.n ? ` data-n="${r.n}"` : ""}>${esc(r.btn)}${ic("arrow")}</button>`;

/* ---------- Support: the Get help button on every page, and the end of a sensitive homework ---------- */
function supportHTML(title){
  return `<section class="card support" aria-labelledby="sup"><h2 id="sup">${ic("heart")}${title || "Need to talk to someone?"}</h2>
  <ul>
   <li><strong>Talk to a trusted adult</strong>: a parent or carer, your tutor, Head of Year or the school safeguarding team.</li>
   <li><strong>Email the school's safeguarding team</strong>: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></li>
   <li><strong><a href="https://www.childline.org.uk" target="_blank" rel="noopener">Childline</a></strong>: 0800 1111, free and confidential, any time.</li>
   <li><strong><a href="https://giveusashout.org" target="_blank" rel="noopener">Shout</a></strong>: text SHOUT to 85258 for free, 24/7 text support.</li>
   <li><strong><a href="https://www.childline.org.uk/info-advice/bullying-abuse-safety/online-mobile-safety/remove-nude-image-shared-online/" target="_blank" rel="noopener">Report Remove</a></strong>: to get a sexual image of you (if you're under 18) taken down.</li>
   <li><strong>In an emergency</strong>: call 999.</li>
  </ul></section>`;
}
function openHelp(){
  const d = $("#help"), page = $("#app #sup"); if (page) page.removeAttribute("id");   // one heading with this id at a time
  d.innerHTML = `${supportHTML("Get help")}<details class="more"><summary>${ic("chev")}Help with the website</summary><ul class="notes">
    <li><strong>Homework won't open?</strong> Use the link in GO 4 Schools, or check the code there. Codes look like 7A03 or 7A04-6J7D. Type all of it.</li>
    <li><strong>Progress gone?</strong> It is saved in one browser on one device. Another device or a private window won't have it.</li>
    <li><strong>Hard to read?</strong> Open Settings to change the text size, contrast or colours, or to have it read aloud.</li>
    <li><strong>Need a passphrase?</strong> Ask your PSHCE teacher.</li></ul></details>
    <div class="row"><button class="btn primary" data-act="closehelp">Close</button></div>`;
  d.showModal(); d.scrollTop = 0;
}

/* =================== VIEWS =================== */
const VIEWS = {};

/* ---------- First visit and changing year ---------- */
VIEWS.pick = function(){
  const me = P().me;
  app.innerHTML = `<div class="wrap narrow"><section class="card pick" aria-labelledby="pk">${me ? "" : `<p class="eyebrow">Welcome to Rawlins PSHCE</p>`}<h1 id="pk">Which year are you in?</h1>
   <p class="muted">This shows you the right topics. You can change it at any time.</p>
   <div class="years">${YEARS().map(y => `<button class="ychip" data-act="setyear" data-y="${y}" aria-pressed="${me===y}" aria-label="Year ${y}"><small>Year</small><b>${y}</b></button>`).join("")}</div>
   <p class="small muted">${ic("device")}Saved only in this browser on this device. No names or logins.</p></section>
   ${hwEntry()}</div>`;
};

/* ---------- What this browser knows ----------
   Only homework opened here. The website can't see what a teacher has set, so it never says that something is late, due or all done. */
const quiet = t => !!t && (t.rse || t.sens || t.protected);   // sensitive topics are never named in summaries or lists of recent work
const hwName = task => quiet(D.byId[task.ko]) ? "" : task.title;
function recentHW(){
  return D.hwList().map(x => { const task = D.hw[x.code], r = hwCanon(task, x.st.r); return {task, r, st:x.st, ok:x.key === hwKey(task, r)}; })
    .filter(x => x.ok && !D.requiredYears([x.task, ...x.r.map(c => D.hw[c])]).length);   // nothing that needs a passphrase, and nothing whose questions have changed since
}
const hwBegun = st => st.learn || firstPass(st).some(touched);
const dayText = ts => { const n = Math.round((new Date(new Date().toDateString()) - new Date(new Date(ts).toDateString())) / 864e5); return n <= 0 ? "today" : n === 1 ? "yesterday" : n + " days ago"; };
function hwRow(x, done){
  const nx = done ? null : nextStage(x.task, x.st), name = hwName(x.task);
  return `<li><button class="lrow" data-act="hwopen" data-code="${esc(x.task.code)}" data-r="${esc(x.r.join("."))}"><span class="li ${done ? "ok" : ""}">${ic(done ? "check" : "pen")}</span><span class="lt"><b>${esc(x.task.code)}${name ? ": " + esc(name) : ""}</b><small>${done ? "Must-do stages finished. Last opened " : `Next: ${STAGE[nx] || "summary"}. Last opened `}${dayText(x.st.t)}</small></span>${ic("chev","arr")}</button></li>`;
}

/* ---------- Home: one clear next step, then a few other ways in ---------- */
VIEWS.home = function(){
  if (!P().me) return VIEWS.pick();
  const me = myYear(), rec = recommend(), t = D.totals(), s = A.summary(), recent = recentHW(), open = recent.filter(x => !(x.st.fin && hwCompleteFor(x.task, x.st)));
  const cur = open.find(x => hwBegun(x.st)) || open[0], known = t.attempted > 0 || recent.length > 0;
  let lead;
  if (cur) {
    const nx = nextStage(cur.task, cur.st), left = Math.max(1, Math.round(timeLeft(cur.task, cur.st))), name = hwName(cur.task), begun = hwBegun(cur.st), ks = stageKeys(cur.task, cur.st);
    lead = `<section class="card next1" aria-labelledby="n1"><p class="eyebrow">${begun ? "Continue on this device" : "Recently opened homework"}</p><h1 id="n1">${esc(cur.task.code)}${name ? ": " + esc(name) : ""}</h1>
      ${stageBar(cur.task, cur.st)}<p>${begun ? `${ks.filter(k => stageDone(cur.task, cur.st, k)).length} of ${ks.length} stages done. Next: ${STAGE[nx] || "your summary"}.` : `${ks.length} short stages.`} About ${left} minute${left === 1 ? "" : "s"}${begun ? " left" : ""}.</p>
      <button class="btn gold" data-act="hwcontinue" data-code="${esc(cur.task.code)}" data-r="${esc(cur.r.join("."))}">${begun ? "Continue homework" : "Start homework"}${ic("arrow")}</button></section>`;
  } else if (!known) lead = hwEntry("", "Here to do your homework?");
  else lead = `<section class="card next1" aria-labelledby="n1"><p class="eyebrow">Recommended for you</p><h1 id="n1">${esc(rec.title)}</h1><p>${esc(rec.why)}</p>${recBtn(rec, "gold")}</section>`;
  const second = cur || !known ? `<section class="card second" aria-labelledby="n2"><div><h2 id="n2">${esc(rec.title)}</h2><p class="muted">${esc(rec.why)}</p></div>${recBtn(rec, "ghost")}</section>` : "";
  const mine = D.topics.filter(x => x.year === me);
  app.innerHTML = `<div class="wrap homegrid">
   <div class="hg1">
   ${D.storageOK ? "" : `<p class="card pad warnbox" role="note">${ic("alert")}<span>This browser isn't saving progress. You can still do everything, but it will be forgotten when you close this tab.</span></p>`}
   ${known ? "" : `<h1 class="sr">Rawlins PSHCE home</h1>`}${known && !cur ? hwEntry("", "Here to do your homework?", true) : ""}${lead}${known ? "" : `<p class="eyebrow orline">No homework today? Revise instead.</p>`}${second}
   ${cur ? hwEntry() : ""}
   </div><div class="hg2">
   ${known && t.attempted ? `<section class="card pad mini" aria-labelledby="mp"><h2 id="mp">What you remember</h2><ul class="facts">${facts(s, ["secure","practising","learning","due"])}</ul><button class="link" data-act="progress">See my progress${ic("chev")}</button></section>` : ""}
   <section class="card pad" aria-labelledby="yt"><h2 id="yt">Year ${me} topics</h2><ul class="lrows">${mine.map(topicRow).join("")}</ul>
    <button class="link" data-act="ko">${ic("book")}All knowledge organisers</button></section>
   </div></div>`;
};
const ST_ICON = {secure:"check", practising:"half", learning:"dotc", due:"repeat", new:"dash"};
const ST_NAME = {secure:"Secure", practising:"Practising", learning:"Learning", due:"Ready to revisit", new:"New"};
const stIc = k => `<span class="sti st-${k}">${ic(ST_ICON[k])}</span>`;
const stateFact = (k, n) => `<li>${stIc(k)}<b>${k === "due" && n > A.RULES.dueShown ? A.RULES.dueShown + "+" : n}</b><span>${k === "due" ? "ready to revisit" : ST_NAME[k].toLowerCase()}</span></li>`;
const facts = (m, ks) => ks.filter(k => m[k]).map(k => stateFact(k, m[k])).join("");
/* One line about a topic: what it is, its strand, and what would be useful. No percentages, and nothing about sensitive topics */
function topicLine(t){
  if (D.locked(t.id)) return codeLabel(t);
  const m = D.topicMastery(t.id);
  if (t.year > P().me) return "Organiser only. Quizzes open in Year " + t.year;
  if (m.empty) return "Opens after your lesson and its homework";
  if (quiet(t)) return "";
  const met = m.total - m.new; if (!met) return "Not started yet";
  return [m.due ? m.due + " to revisit" : "", m.secure ? m.secure + " secure" : "", !m.due && !m.secure ? met + (met === 1 ? " idea" : " ideas") + " started" : ""].filter(Boolean).join(" · ");
}
function topicRow(t){
  const locked = D.locked(t.id), line = topicLine(t);
  return `<li><button class="lrow trow" data-act="topic" data-t="${t.id}"><span class="li s-${strandMain(t)}">${ic(locked ? "lock" : strandMain(t))}</span><span class="lt"><b>${esc(t.title)}</b><small><span class="strandtxt">${strandsFor(t).map(s => STRAND[s][0]).join(", ")}</span>${line ? `<span class="tline">${esc(line)}</span>` : ""}</small></span>${ic("chev","arr")}</button></li>`;
}

/* ---------- Homework ---------- */
VIEWS.hwhub = function(){
  const recent = recentHW(), fin = x => x.st.fin && hwCompleteFor(x.task, x.st), open = recent.filter(x => !fin(x)), done = recent.filter(fin);
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>Homework</h1></div>
   ${hwEntry()}
   ${open.length ? `<section class="card pad" aria-labelledby="ho"><h2 id="ho">Continue on this device</h2><ul class="lrows">${open.map(x => hwRow(x)).join("")}</ul></section>` : ""}
   ${done.length ? `<section class="card pad" aria-labelledby="hd"><h2 id="hd">Recently finished on this device</h2><ul class="lrows">${done.map(x => hwRow(x, true)).join("")}</ul></section>` : ""}
   <p class="muted small">${ic("device")}This page only knows about homework opened in this browser in the last three weeks. GO 4 Schools has the full list of what your teacher has set, with the dates.${D.topics.some(t => t.protected) ? " RSE homework for Years 9 to 11 is never listed here." : ""}</p>
   <details class="more"><summary>${ic("chev")}How homework works</summary><ol class="how"><li><b>Learn</b> the key ideas.</li><li><b>Practise</b> them from memory.</li><li><b>Remember</b> earlier lessons, if your teacher has chosen some.</li><li><b>Apply</b> them to a made-up situation.</li><li><b>Improve</b> anything you skipped or got wrong.</li></ol><p>That's the must-do part. <b>Push further</b> is an extra challenge if you'd like one.</p></details>
  </div>`;
};

/* ---------- Revise: one recommendation, then choices in small groups ---------- */
const rowBtn = (icn, title, desc, act, data = "") => `<li><button class="lrow" data-act="${act}" ${data}><span class="li">${ic(icn)}</span><span class="lt"><b>${title}</b><small>${desc}</small></span>${ic("chev","arr")}</button></li>`;
VIEWS.revise = function(){
  if (!P().me) return go("pick", null, "same");
  const rec = recommend(), t = D.totals(), wdone = P().wc[D.monday(0)], me = myYear(), F = S.rf = S.rf || {y:me, s:"all"};
  if (F.y !== "all" && !YEARS().includes(F.y)) F.y = me;
  const due = Math.min(t.due, A.RULES.dueShown);
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>Revise</h1></div>
   <section class="card next1" aria-labelledby="n1"><p class="eyebrow">Recommended</p><h2 id="n1">${esc(rec.title)}</h2><p>${esc(rec.why)}</p>${recBtn(rec, "gold")}</section>
   <section class="card pad" aria-labelledby="rq"><h2 id="rq">Test yourself</h2><ul class="lrows">
    ${rowBtn("bolt","Quick 5","Five questions, about four minutes","start",'data-mode="quick5"')}
    ${rowBtn("repeat","Spaced review", due ? `${t.due > due ? "Ten ideas" : due + (due === 1 ? " idea" : " ideas")} ready to revisit, about ${Math.max(1, Math.round(due * perQ))} minute${due === 1 ? "" : "s"}` : "Nothing ready to revisit right now","start",'data-mode="due"')}
    ${rowBtn("target","Tricky ideas","Ideas you mixed up, guessed or weren't sure about","start",'data-mode="target"')}
    ${rowBtn("cal","Weekly challenge", wdone !== undefined ? `Done this week: ${Math.round(wdone*100)}%. You can try again.` : "Ten mixed questions, about eight minutes","start",'data-mode="weekly"')}
   </ul></section>
   <section class="card pad" aria-labelledby="rl"><h2 id="rl">Learn and apply</h2><ul class="lrows">
    ${rowBtn("book","Knowledge organisers","The original organisers, with zoom","ko")}
    ${rowBtn("cards","Flashcards","Keywords and questions, hardest first","flash")}
    ${rowBtn("chat","Real-life scenarios","Decide what someone should do","scen",'data-mode="sc"')}
   </ul>
   <details class="more"><summary>${ic("chev")}More ways to revise</summary><ul class="lrows">
    ${rowBtn("sliders","Custom quiz","Choose topics, style and length","custom")}
    ${rowBtn("abc","Key vocabulary","Search and test yourself on keywords","vocab")}
    ${rowBtn("eye","Hide and reveal","Cover an organiser, then test your memory","ko",'data-mode="hide"')}
    ${rowBtn("puzzle","Quiz a section","Pick part of an organiser to quiz","ko",'data-mode="quiz"')}
    ${rowBtn("fork","Decision-making","Sort responses: best, could help or risky","scen",'data-mode="dm"')}
    ${rowBtn("alert","Misconception challenge","True or false? Spot common mistakes","start",'data-mode="miscon"')}
    ${rowBtn("list","Applying knowledge","Recall a fact, then use it","start",'data-mode="apply"')}
    ${rowBtn("bulb","Reflection questions","Think further about each situation","reflect")}
   </ul></details></section>
   <section class="card pad" aria-labelledby="rt" id="topics"><h2 id="rt">Browse topics</h2>
    <div class="tfilter"><label for="fy">Year</label><select id="fy" class="sel">${YEARS().map(y => `<option value="${y}" ${F.y===y?"selected":""}>Year ${y}${y===me?" (your year)":""}</option>`).join("")}<option value="all" ${F.y==="all"?"selected":""}>All years</option></select>
    <label for="fs">Strand</label><select id="fs" class="sel"><option value="all">All strands</option>${Object.keys(STRAND).map(k => `<option value="${k}" ${F.s===k?"selected":""}>${STRAND[k][0]}</option>`).join("")}</select></div>
    <div id="tlist" aria-live="polite">${topicList(F)}</div></section>
  </div>`;
};
function topicList(F){
  const ts = D.topics.filter(t => (F.y === "all" || t.year === F.y) && (F.s === "all" || strandsFor(t).includes(F.s))), ys = uniq(ts.map(t => t.year)).sort((a,b) => a - b);
  return (ys.map(y => `${ys.length > 1 ? `<h3>Year ${y}</h3>` : ""}<ul class="lrows">${ts.filter(t => t.year === y).map(topicRow).join("")}</ul>`).join("") || `<p class="muted">No Year ${F.y} topics in this strand.</p>`) + (F.y !== "all" && F.y > P().me ? `<p class="small muted">For later years you can read the organisers. Quizzes open when you reach that year.</p>` : "");
}

/* ---------- One topic ---------- */
VIEWS.topic = function(tid){
  const t = D.byId[tid]; if (!t) return go("revise", null, "same");
  const locked = D.locked(tid), m = D.topicMastery(tid), later = t.year > P().me, sc = t.scenarios.length, vocab = D.vocabOf(t).length, met = m.total - m.new;
  const acts = [];
  if (!locked) {
    acts.push(rowBtn("book","Knowledge organiser", D.withheld(tid) ? "Section headings and notes" : "Zoom in, or jump to a section","openko",`data-t="${tid}"`));
    if (!m.empty) acts.push(rowBtn("cards","Flashcards","Keywords and questions","flash",`data-t="${tid}"`));
    if (t.protected && vocab) acts.push(rowBtn("abc","Keywords", vocab + " keywords","vunit",`data-t="${tid}"`));
    if (sc) acts.push(rowBtn("chat","Real-life scenarios", sc + (sc === 1 ? " situation" : " situations"),"scstart",`data-mode="sc" data-t="${tid}"`));
    if (!D.withheld(tid)) acts.push(rowBtn("eye","Hide and reveal","Cover the organiser and test your memory","openko",`data-t="${tid}" data-mode="hide"`));
    if (!m.empty && !D.withheld(tid)) acts.push(rowBtn("puzzle","Quiz a section","Tap a part of the organiser","openko",`data-t="${tid}" data-mode="quiz"`));
  }
  app.innerHTML = `<div class="wrap narrow">${phead(esc(t.title))}
   <p class="tmeta"><span class="chip">Year ${t.year}</span>${stags(t)}</p>
   ${locked ? `<section class="card pad"><h2>${ic("lock")}${esc(codeLabel(t))}</h2><p class="muted">${D.needsCode(tid) && D.unitReleased(tid) && t.year <= P().me ? "This topic opens after your teacher has taught it. You'll need the passphrase they give you." : t.year > P().me ? "This topic is for older pupils. It opens when you reach that year." : "Your teacher hasn't opened this topic on the website yet."}</p>${unlockButton(t)}</section>`
    : `${later ? `<p class="card pad">You can read this organiser now. Quizzes on it open in Year ${t.year}.</p>` : m.empty ? `<p class="card pad">Quizzes on this topic open after you've had the lesson and opened its homework.</p>` : `<section class="card next1" aria-labelledby="n1"><p class="eyebrow">Suggested next</p><h2 id="n1">${m.due && !quiet(t) ? `Revisit ${m.due} idea${m.due === 1 ? "" : "s"}` : met && !quiet(t) ? "Keep going with this topic" : "Quiz yourself on this topic"}</h2><p>Up to ten questions, starting with what would help you most.</p><button class="btn gold" data-act="tquiz" data-t="${tid}">Start topic quiz${ic("arrow")}</button></section>`}
   <section class="card pad" aria-labelledby="ta"><h2 id="ta">Ways to revise it</h2><ul class="lrows">${acts.join("")}</ul></section>
   ${m.empty || later ? "" : quiet(t) ? `<p class="muted small">${ic("lock")}Progress isn't listed for this topic, to keep it private.</p>` : met ? `<section class="card pad" aria-labelledby="tp"><h2 id="tp">Your progress on this topic</h2><ul class="facts">${facts(m, ["secure","practising","learning","due"])}</ul></section>` : ""}`}
  </div>`;
};

/* ---------- My progress ----------
   Counts ideas the pupil has met on this device. No overall percentage, because the website doesn't know what has been taught. */
const EXPLAIN = {secure:"You've remembered these on three or more days, over at least two weeks.", practising:"You've remembered these at least once on their own.", learning:"You've met these. They need another go.", due:"It's a good time to look at these again. Forgetting a little, then remembering, is how learning works.", new:"Ideas in open topics that you haven't tried. There's no rush."};
VIEWS.progress = function(){
  if (!P().me) return go("pick", null, "same");
  const s = A.summary(), t = D.totals(), rec = recommend(), met = s.secure + s.practising + s.learning, recent = recentHW().filter(x => x.st.fin && hwCompleteFor(x.task, x.st));
  const wk = P().wk[D.monday(0)] || {s:0}, goal = P().goal || 2, weeks = P().w.length, bests = Object.entries(P().best).filter(([m]) => MODE_NAMES[m]);
  const ts = D.topics.filter(x => D.open(x.id) && !quiet(x) && x.year <= P().me).map(x => [x, D.topicMastery(x.id)]).filter(x => !x[1].empty).sort((a,b) => (b[0].year === P().me) - (a[0].year === P().me) || b[0].year - a[0].year);
  const going = ts.filter(x => x[1].total > x[1].new), ach = P().ach || {}; D.newAchievements(); const got = D.ACHIEVEMENTS.filter(a => (P().ach || {})[a[0]]), next = D.ACHIEVEMENTS.filter(a => !(P().ach || {})[a[0]]);
  const PR = Object.values(P().q || {}), better = PR.filter(r => r.ok && (r.h || []).length > 1 && r.h[r.h.length - 1][1] && r.h.some(x => !x[1])).length, last = Object.values(P().k || {}).filter(k => { const c = (k.c || []).map(x => x[0]); return !k.miss && c.length > 1 && Math.max(...c) - Math.min(...c) >= 14 * 864e5; }).length;
  /* Numbers only, so nothing here says which topic they came from */
  const gains = [["check", better, `question${better === 1 ? "" : "s"} you got wrong before and right last time`], ["star", last, `idea${last === 1 ? "" : "s"} you still remembered two weeks or more later`]].filter(x => x[1]);
  const bar = (m, n) => `<span class="stack" aria-hidden="true">${["secure","practising","learning"].map(k => m[k] ? `<i class="st-${k}" style="flex:${m[k]}"></i>` : "").join("")}</span>`;
  app.innerHTML = `<div class="wrap narrow"><div class="phead"><h1>My progress</h1><p class="lead">What you've remembered in this browser, on this device.</p></div>
   ${!met ? `<section class="card pad" aria-labelledby="p0"><h2 id="p0">This is where your progress will grow</h2><p>Finish a homework or answer a few questions. This page will then show the knowledge you've practised and one useful next step.</p>${recBtn(rec, "primary")}</section>` : `
   <section class="card pad" aria-labelledby="p1"><h2 id="p1">Knowledge you've practised</h2>
    <ul class="bigs">${["secure","practising","learning"].map(k => `<li class="b-${k}">${stIc(k)}<b>${s[k]}</b><span>${ST_NAME[k]}</span></li>`).join("")}</ul>${bar(s)}
    <details class="more"><summary>${ic("chev")}What do these words mean?</summary><dl class="states">${["secure","practising","learning"].map(k => `<div><dt>${stIc(k)}${ST_NAME[k]}</dt><dd>${EXPLAIN[k]}</dd></div>`).join("")}</dl></details>
    ${gains.length ? `<ul class="gains" aria-label="What has improved">${gains.map(([i, n, t]) => `<li>${ic(i)}<span><b>${n}</b> ${t}</span></li>`).join("")}</ul>` : ""}
    ${s.due ? `<div class="duebox"><p>${stIc("due")}<span><b>Let's revisit ${s.due >= 5 ? "five ideas" : s.due === 1 ? "one idea" : ["","","two","three","four"][s.due] + " ideas"}.</b> ${EXPLAIN.due}</span></p></div>` : `<p class="muted">Nothing is ready to revisit today.</p>`}
    ${s.new ? `<button class="link" data-act="revise">Explore another topic${ic("chev")}</button>` : ""}</section>
   <section class="card second" aria-labelledby="p2"><div><p class="eyebrow">Strengthen your knowledge</p><h2 id="p2">${esc(rec.title)}</h2><p class="muted">${esc(rec.why)}</p></div>${recBtn(rec, "primary")}</section>`}
   ${met || recent.length ? `<section class="card pad" aria-labelledby="p4"><h2 id="p4">Achievements</h2>${got.length ? `<ul class="ach">${got.map(a => `<li><span class="medal">${ic("star")}</span><span><b>${a[1]}</b><small>${a[3]}</small></span></li>`).join("")}</ul>` : `<p class="muted">These are for learning that lasts. Once you've earned one, it stays.</p>`}
    ${next.length ? `<details class="more"><summary>${ic("chev")}${got.length ? "Others to work towards" : "What you could work towards"}</summary><ul class="notes">${next.map(a => `<li><b>${a[1]}.</b> ${a[2]}</li>`).join("")}</ul></details>` : ""}
    ${weeks ? `<div class="wks" aria-hidden="true">${Array(Math.min(weeks, 20)).fill(`<i>${ic("check")}</i>`).join("")}</div>` : ""}<p class="small">${weeks ? `You've revised in <b>${weeks}</b> different week${weeks === 1 ? "" : "s"}. Holidays and gaps don't change that.` : ""} ${wk.s ? `This week: ${wk.s} session${wk.s === 1 ? "" : "s"}${wk.s >= goal ? ", which meets your goal of " + goal : " of your goal of " + goal}.` : ""}</p>
    ${bests.length ? `<details class="more"><summary>${ic("chev")}Personal bests</summary><ul class="notes">${bests.map(([m,v]) => `<li>${esc(MODE_NAMES[m])}: <strong>${Math.round(v*100)}%</strong></li>`).join("")}</ul></details>` : ""}</section>` : ""}
   ${going.length ? `<section class="card pad" aria-labelledby="p3"><h2 id="p3">By topic</h2><ul class="tprog">${going.map(([x, m]) => `<li><button class="link" data-act="topic" data-t="${x.id}">${esc(x.title)}</button><span class="stagrow">${stags(x)}</span>${bar(m)}<span class="small">${m.secure} secure, ${m.practising} practising, ${m.learning} learning${m.due ? `. ${m.due} to revisit` : ""}</span></li>`).join("")}</ul><p class="small muted">Topics you haven't started aren't listed. Sensitive topics are left out to keep them private.</p></section>` : ""}
   ${recent.length ? `<section class="card pad" aria-labelledby="p5"><h2 id="p5">Homework finished on this device</h2><ul class="lrows">${recent.map(x => hwRow(x, true)).join("")}</ul></section>` : ""}
   <section class="card pad" aria-labelledby="p6"><h2 id="p6">${ic("device")}This belongs to this browser</h2><p>It doesn't follow you to another device, and your teacher can't see it. Anyone else who uses this browser can.</p><div class="row"><button class="btn sm ghost" data-act="clear">Clear my progress</button><button class="btn sm ghost" data-act="clearall">Remove everything from this device</button></div></section>
  </div>`;
};

/* ---------- Custom quiz ---------- */
const canQuiz = t => D.open(t.id) && !t.protected && t.questions.length > 0;
VIEWS.custom = function(){
  const me = myYear();
  P().topics = P().topics.filter(id => canQuiz(D.byId[id])); if (!P().topics.length) P().topics = D.topics.filter(t => t.year === me && canQuiz(t)).map(t => t.id);
  const group = y => {
    const ts = D.topics.filter(t => t.year === y && (y <= me || !me)), av = ts.filter(canQuiz), all = av.length && av.every(t => P().topics.includes(t.id));
    return `<div class="ghead"><h3>Year ${y}</h3>${av.length?`<button class="link" data-act="selall" data-y="${y}">${all?"Clear":"Select all"}</button>`:""}</div><div class="tlist">`+
    ts.map(t => t.protected && !D.locked(t.id) || !D.locked(t.id) && !t.questions.length
      ? `<div class="tpick"><div class="tlabel locked" style="--c:${strandC(t)}"><span class="tt"><span>${esc(t.title)}</span><small>${t.protected ? "Quiz this from its own topic page" : "Opens after the lesson and its homework"}</small></span></div></div>`
      : D.locked(t.id)
      ? `<div class="tpick"><div class="tlabel locked" style="--c:${strandC(t)}">${ic("lock")}<span class="tt"><span>${esc(t.title)}</span><small>${esc(codeLabel(t))}</small></span></div><button class="kob" disabled aria-label="Knowledge organiser ${esc(codeLabel(t))}">${ic("lock")}Locked</button></div>`
      : `<div class="tpick"><label class="tlabel" style="--c:${strandC(t)}"><input type="checkbox" value="${t.id}" ${P().topics.includes(t.id)?"checked":""}><span class="tt"><span>${esc(t.title)}</span><small>${t.questions.length} questions · ${strandsFor(t).map(s => STRAND[s][0]).join(", ")}</small></span>${t.rse?'<span class="chip">RSE</span>':""}</label><button class="kob" data-act="openko" data-t="${t.id}" aria-label="Revise: open the Year ${t.year} ${esc(t.title)} knowledge organiser">${ic("book")}Revise</button></div>`).join("")+`</div>`;
  };
  const others = YEARS().filter(y => y < me), openO = P().topics.some(id => D.byId[id] && D.byId[id].year !== me);
  app.innerHTML = `<div class="wrap narrow">
   ${phead("Custom quiz")}
   <div class="step"><div class="sh"><b aria-hidden="true">1</b><h2>Choose your topics</h2></div><p class="hint">Your year's topics are first. Tap Revise to read the knowledge organiser before you start.</p>
    <div id="tsel">${group(me)}<details class="others" ${openO?"open":""} ${others.length?"":"hidden"}><summary>${ic("chev")}Earlier year groups</summary>${others.map(group).join("")}</details></div></div>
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
  if (S.view === "revise" && /^f[ys]$/.test(el.id)) { const F = S.rf; if (el.id === "fy") F.y = el.value === "all" ? "all" : +el.value; else F.s = el.value; $("#tlist").innerHTML = topicList(F); }
  if (S.view === "custom") {
    if (el.type === "checkbox") { P().topics = el.checked ? uniq([...P().topics, el.value]) : P().topics.filter(v => v !== el.value); updCustom(); refreshSelAll(); }
    if (el.name === "style") { P().mode = el.value; D.save(); }
    if (el.name === "len") { P().len = +el.value; updCustom(); }
  }
  if (S.view === "flash" && el.id === "deck") { S.fc = null; VIEWS.flash(el.value); }
});
function refreshSelAll(){ $$("[data-act=selall]").forEach(b => { const y = +b.dataset.y, av = D.topics.filter(t => t.year === y && canQuiz(t)); b.textContent = av.every(t => P().topics.includes(t.id)) ? "Clear" : "Select all"; }); }

/* ---------- Knowledge organiser list ---------- */
VIEWS.ko = function(mode){
  mode = mode || "view";
  const me = myYear(), years = [me].concat(YEARS().filter(y => y !== me));
  const lead = {view:["Knowledge organisers","Your original organisers. Open one to zoom in or jump to a section."],
    hide:["Hide and reveal","Choose an organiser. Its sections start covered: try to remember what's underneath, then tap to reveal."],
    quiz:["Quiz a section","Choose an organiser, then tap any section to take a short quiz on just that part."]}[mode];
  const grid = y => `<div class="kogrid">${D.topics.filter(t => t.year === y).map(t => D.locked(t.id)
     ? `<div class="kocard locked" style="--c:${strandC(t)}">${koThumb(t)}<div><b>${ic("lock")} ${esc(t.title)}</b><small>${esc(codeLabel(t))}</small>${unlockButton(t)}</div></div>`
     : `<button class="kocard" data-act="openko" data-t="${t.id}" data-mode="${mode}" style="--c:${strandC(t)}">${koThumb(t)}<div><b>${esc(t.title)}</b><small>${strandsFor(t).map(s => STRAND[s][0]).join(", ")}</small></div></button>`).join("")}</div>`;
  app.innerHTML = `<div class="wrap">${phead(lead[0], lead[1])}
   <h2 class="sub">Year ${me} (your year)</h2>${grid(me)}
   ${years.slice(1).map(y => `<details class="others"><summary>${ic("chev")}Year ${y}</summary>${grid(y)}</details>`).join("")}
  </div>`;
};

/* ---------- Knowledge organiser viewer ----------
   The picture is always the original. Zoom, section links, covers and highlights sit on top of it and never change it. */
const koThumb = t => D.needsCode(t.id) ? `<span class="kowh">${ic("lock")}</span>` : D.withheld(t.id) ? `<span class="kowh" aria-hidden="true">${ic("book")}<small>Sections only</small></span>` : D.locked(t.id) ? `<span class="kowh">${ic("lock")}</span>` : `<img src="${D.koSrc(t.id)}" alt="" loading="lazy" width="300" height="200">`;
const kov = $("#kov"), kb = $("#kb"), stage = $("#stage"), ovl = $("#ovl");
const ZMIN = 1, ZMAX = 5;
let K = {t:null, mode:"view", z:1, cov:new Set(), hl:null, fromQuiz:false}, KPOS = null;   // KPOS: where the pupil was, so that reopening the same section goes straight back
const phone = () => innerWidth < 700;
const kSecs = () => (D.sections[K.t] || []).filter(s => D.sectionShown(K.t, s[0]));
function openKO(tid, o={}){
  const t = D.byId[tid]; if(!t) return;
  if(D.needsCode(tid)) return requestGate([t.year],()=>{go(P().me?"home":"pick"); openKO(tid,o)});
  if(D.locked(tid) && !o.force) return;
  K = {t:tid, mode:o.mode || "view", z:1, cov:new Set(), hl:o.hl || null, at:o.hl || "", fromQuiz:!!o.fromQuiz, text:!!D.withheld(tid)};
  if (K.text) K.mode = "quiz";
  if (K.mode === "hide") (D.sections[tid]||[]).forEach(s => K.cov.add(s[0]));
  $("#kot").textContent = `Year ${t.year}: ${t.title}`;
  const img = $("#ki");
  if (K.text) { img.removeAttribute("src"); img.alt = ""; kb.hidden = true; }
  else { kb.hidden = false; img.src = D.koSrc(tid); img.alt = `Year ${t.year} knowledge organiser: ${t.title}. The original image, unchanged.`; }
  $("#kback").hidden = !K.fromQuiz;
  drawKO();
  try { kov.showModal(); } catch(e) { kov.setAttribute("open",""); }
  (K.fromQuiz ? $("#kback") : $("#kclose")).focus({preventScroll:true});
  requestAnimationFrame(() => { if (K.text) return; const was = KPOS && KPOS.t === tid && KPOS.hl === K.hl && K.hl && K.mode === "view" ? KPOS : null;
    if (was) { setZoom(was.z); kb.scrollTo(was.x, was.y); } else if (K.hl) toSection(K.hl); else { setZoom(phone() && K.mode === "view" ? 1.5 : 1); kb.scrollTo(0,0); } });
}
function drawKO(){
  const t = D.byId[K.t], secs = kSecs();
  $("#kzoom").hidden = !!K.text;
  if (K.text) {
    const sum = (D.access.summaries || {})[K.t] || {};
    const hasQ = id => t.questions.some(q => q.s === id);
    $("#ktools").innerHTML = "";
    const hint = $("#khint"); hint.hidden = false;
    hint.textContent = "The picture version of this organiser isn't on the pupil website yet. The section headings are listed below. Where there are no approved notes, it says so: your teacher will cover those sections in class.";
    ovl.innerHTML = ""; $("#kfoot").hidden = false;
    $("#kfoot").innerHTML = `<ul class="kotext">${secs.map(s => `<li class="${K.hl === s[0] ? "hl" : ""}"><h3>${esc(s[1])}</h3>${sum[s[0]] ? `<p>${esc(sum[s[0]])}</p>` : `<p class="small muted">No approved notes for this section yet.</p>`}${hasQ(s[0]) ? `<button class="btn sm ghost" data-sec="${s[0]}">${ic("puzzle")}Quiz this section</button>` : ""}</li>`).join("")}</ul>`;
    return;
  }
  const canQ = !t.protected ? t.questions.length > 0 : true;
  $("#ktools").innerHTML = `
   <div class="kmodes" role="group" aria-label="What to do with the organiser"><button class="tb" data-ko-mode="view" aria-pressed="${K.mode==="view"}">${ic("book")}Read</button><button class="tb" data-ko-mode="hide" aria-pressed="${K.mode==="hide"}">${ic("eye")}<span>Hide<span class="wide"> and reveal</span></span></button>${canQ ? `<button class="tb" data-ko-mode="quiz" aria-pressed="${K.mode==="quiz"}">${ic("puzzle")}<span>Quiz<span class="wide"> a section</span></span></button>` : ""}</div>
   ${K.mode === "view" ? `<label class="sr" for="ksec">Go to a section</label><select id="ksec" class="sel"><option value="">Go to a section</option>${secs.map(s => `<option value="${s[0]}" ${K.at === s[0] ? "selected" : ""}>${esc(s[1])}</option>`).join("")}</select>` : ""}
   ${K.mode==="hide" ? `<div class="kmodes"><button class="tb" data-ko="hideall">Hide all</button><button class="tb" data-ko="showall">Reveal all</button></div>` : ""}`;
  const hint = $("#khint");
  hint.hidden = K.mode === "view" && !K.hl;
  hint.textContent = K.mode === "hide" ? "Try to recall what's under each cover, then tap it to check." : K.mode === "quiz" ? "Tap a section to take a short quiz on it." : K.hl ? "The highlighted section has the information you need." : "";
  stage.className = "stage mode-" + K.mode;
  ovl.innerHTML = secs.map(s => {
    const [id, label, x, y, w, h] = s, cov = K.mode === "hide" && K.cov.has(id), hl = K.hl === id;
    const lab = K.mode === "hide" ? (cov ? `${label}: covered. Tap to reveal` : `${label}: revealed. Tap to cover`) : K.mode === "quiz" ? `Quiz this section: ${label}` : label;
    return `<button class="sec ${cov?"cov":""} ${hl?"hl":""}" data-sec="${id}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" ${K.mode==="view"?'tabindex="-1" aria-hidden="true"':""} aria-label="${esc(lab)}"><span>${esc(hl ? "The answer is here" : label)}</span></button>`;
  }).join("");
  const list = K.mode === "view" ? "" : `<details class="more"${phone() ? "" : " open"}><summary>${ic("chev")}${K.mode==="hide"?"Sections as a list":"Choose from a list"}</summary><div class="seclist">${secs.map(s => `<button data-sec="${s[0]}" ${K.mode==="hide"?`aria-pressed="${K.cov.has(s[0])}"`:""}>${esc(s[1])}</button>`).join("")}</div></details>`;
  $("#kfoot").innerHTML = (t.fix ? `<p class="fix">${esc(t.fix)}</p>` : "") + list; $("#kfoot").hidden = !t.fix && !list;
}
/* Zoom keeps the point in the middle of the screen (or between two fingers) where it is */
function setZoom(z, cx, cy){
  z = Math.max(ZMIN, Math.min(ZMAX, Math.round(z * 100) / 100)); const W = stage.offsetWidth || 1, H = stage.offsetHeight || 1; cx = cx === undefined ? kb.clientWidth / 2 : cx; cy = cy === undefined ? kb.clientHeight / 2 : cy;
  const fx = (kb.scrollLeft + cx) / W, fy = (kb.scrollTop + cy) / H;
  K.z = z; stage.style.width = (z*100) + "%"; kb.scrollLeft = fx * stage.offsetWidth - cx; kb.scrollTop = fy * stage.offsetHeight - cy;
  $("#zl").textContent = Math.round(z*100) + "%"; $("[data-ko=zout]").disabled = z <= ZMIN; $("[data-ko=zin]").disabled = z >= ZMAX; $("[data-ko=fit]").disabled = z === 1;
}
/* Zoom so that the section fills the width of the screen, but no more than twice on a larger screen */
function toSection(id){
  const s = D.sectionOf(K.t, id); if (!s) return;
  setZoom(Math.min(phone() ? ZMAX : 2, 96 / s.w));
  const W = stage.offsetWidth, H = stage.offsetHeight, h = s.h/100*H;
  kb.scrollTo({left:(s.x + s.w/2)/100*W - kb.clientWidth/2, top:h > kb.clientHeight - 40 ? s.y/100*H - 36 : (s.y + s.h/2)/100*H - kb.clientHeight/2});
}
const step = d => setZoom(K.z * (d > 0 ? 1.25 : 0.8));
kov.addEventListener("change", e => { if (e.target.id !== "ksec") return; const id = e.target.value; K.at = id; if (id) { toSection(id); say(D.sectionOf(K.t, id).label); } else setZoom(1); });
kov.addEventListener("click", e => {
  const m = e.target.closest("[data-ko-mode]"); if (m) { K.mode = m.dataset.koMode; K.hl = null; K.cov = new Set(K.mode === "hide" ? (D.sections[K.t]||[]).map(s => s[0]) : []); drawKO(); const f = kov.querySelector(`[data-ko-mode=${K.mode}]`); if (f) f.focus(); return; }
  const b = e.target.closest("[data-ko]");
  if (b) {
    const a = b.dataset.ko;
    if (a === "zin") step(1);
    if (a === "zout") step(-1);
    if (a === "fit") { setZoom(1); kb.scrollTo(0,0); say("Fitted to the width."); }
    if (a === "full") { const fs = kov.requestFullscreen || kov.webkitRequestFullscreen; if (document.fullscreenElement) document.exitFullscreen(); else if (fs) Promise.resolve(fs.call(kov)).catch(() => toast("Full screen isn't available here. The viewer already fills the window.")); else toast("Full screen isn't available here. The viewer already fills the window."); }
    if (a === "hideall") { (D.sections[K.t]||[]).forEach(s => K.cov.add(s[0])); drawKO(); say("All sections covered."); }
    if (a === "showall") { K.cov.clear(); drawKO(); say("All sections revealed."); }
    return;
  }
  const s = e.target.closest("[data-sec]");
  if (s) {
    const id = s.dataset.sec, inList = !!s.closest(".seclist");
    if (K.mode === "hide") { K.cov.has(id) ? K.cov.delete(id) : K.cov.add(id); const lab = (D.sectionOf(K.t,id)||{}).label, was = $("#kfoot details") && $("#kfoot details").open; drawKO(); if ($("#kfoot details")) $("#kfoot details").open = was; say(`${lab} ${K.cov.has(id) ? "covered" : "revealed"}.`); const f = kov.querySelector((inList ? ".seclist" : "#ovl") + ` [data-sec="${id}"]`); if (f) f.focus({preventScroll:true}); }
    if (K.mode === "quiz") { const t = K.t; closeKO(); start("section", {t, s:id}); }
  }
});
kov.addEventListener("keydown", e => {
  if (K.text || /^(SELECT|INPUT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "+" || e.key === "=") { e.preventDefault(); step(1); } else if (e.key === "-") { e.preventDefault(); step(-1); } else if (e.key === "0") { e.preventDefault(); setZoom(1); kb.scrollTo(0,0); }
  else if (/^Arrow/.test(e.key)) { e.preventDefault(); kb.scrollBy({left:e.key === "ArrowRight" ? 80 : e.key === "ArrowLeft" ? -80 : 0, top:e.key === "ArrowDown" ? 80 : e.key === "ArrowUp" ? -80 : 0}); }
});
/* Two-finger pinch on a touch screen. One finger scrolls as usual. */
{ let p = null; const gap = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), mid = t => { const r = kb.getBoundingClientRect(); return [(t[0].clientX + t[1].clientX) / 2 - r.left, (t[0].clientY + t[1].clientY) / 2 - r.top]; };
  kb.addEventListener("touchstart", e => { if (e.touches.length === 2) p = {d:gap(e.touches), z:K.z}; }, {passive:true});
  kb.addEventListener("touchmove", e => { if (p && e.touches.length === 2) { e.preventDefault(); const m = mid(e.touches); setZoom(p.z * gap(e.touches) / p.d, m[0], m[1]); } }, {passive:false});
  kb.addEventListener("touchend", e => { if (e.touches.length < 2) p = null; });
  kb.addEventListener("wheel", e => { if (e.ctrlKey) { e.preventDefault(); const r = kb.getBoundingClientRect(); setZoom(K.z * (e.deltaY < 0 ? 1.1 : 0.9), e.clientX - r.left, e.clientY - r.top); } }, {passive:false}); }
function closeKO(){ if (document.fullscreenElement) document.exitFullscreen().catch(()=>{}); kov.close(); }
kov.addEventListener("close", () => { if (!K.text && K.t) KPOS = {t:K.t, hl:K.hl, z:K.z, x:kb.scrollLeft, y:kb.scrollTop}; });
$("#kclose").onclick = closeKO; $("#kback").onclick = closeKO;

/* ---------- Flashcards ---------- */
VIEWS.flash = function(tid){
  const me = myYear();
  const deckId = tid || (S.fc && S.fc.deck) || ("year" + me);
  const topics = deckId.startsWith("year") ? D.openTopics().filter(t => t.year === +deckId.slice(4)) : [D.byId[deckId]].filter(t => t && D.open(t.id));
  if (!S.fc || S.fc.deck !== deckId) {
    const cards = topics.flatMap(t => D.vocabOf(t).map(v => ({id:`v:${t.id}:${v[0]}`, t:t.id, s:v[2], f:v[0], b:v[1], kind:"Keyword"}))
      .concat(t.questions.map(q => ({id:`q:${q.id}`, t:t.id, s:q.s, f:q.q, b:q.a, kind:"Question"}))));
    const score = c => { const r = D.cards(c.id)[c.id]; return (r ? (r.d - r.k) + .1 : 0) + (c.id.startsWith("q:") ? A.cardScore(c.id.slice(2)) : 0); };
    S.fc = {deck:deckId, cards: shuffle(cards).sort((a,b) => score(b) - score(a)), i:0, shown:false};
  }
  const F = S.fc, c = F.cards[F.i];
  const opts = YEARS().map(y => `<optgroup label="Year ${y}"><option value="year${y}" ${deckId==="year"+y?"selected":""}>All Year ${y} topics</option>${D.topics.filter(t => t.year === y && D.open(t.id)).map(t => `<option value="${t.id}" ${deckId===t.id?"selected":""}>${esc(t.title)}</option>`).join("")}</optgroup>`).join("");
  const r = c && D.cards(c.id)[c.id];
  app.innerHTML = `<div class="wrap narrow">${phead("Flashcards")}
   <label for="deck" class="salabel">Deck</label><select id="deck" class="sel">${opts}</select>
   <p class="small muted" style="margin:8px 0 12px">Cards you didn't know, and ideas you found tricky in quizzes, come up first. ${F.cards.length} cards in this deck.</p>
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
  /* V.t: one unlocked protected unit's own keyword list (opened from that unit's Keywords button). */
  if (V.t && !(D.byId[V.t] && D.open(V.t))) V.t = null;
  const list = (V.t ? [D.byId[V.t]] : D.openTopics().filter(t => V.y === "all" || t.year === V.y)).flatMap(t => D.vocabOf(t).map(v => ({t:t.id, term:v[0], def:v[1], s:v[2]})))
    .filter(v => !V.q || (v.term + " " + v.def).toLowerCase().includes(V.q.toLowerCase()));
  S.vbList = list;
  const byTopic = {}; list.forEach(v => (byTopic[v.t] = byTopic[v.t] || []).push(v));
  app.innerHTML = `<div class="wrap narrow">${phead("Key vocabulary")}
   <label for="vq" class="salabel">Search keywords and definitions</label><input id="vq" type="search" value="${esc(V.q)}" placeholder="For example: consent, APR, deepfake" autocomplete="off">
   ${V.t ? `<p class="small muted">Keywords for ${esc(D.byId[V.t].title)} only. <button class="btn sm ghost" data-act="vall">Show all other keywords</button></p>` : ""}
   <div class="filters" role="group" aria-label="Year group" ${V.t ? "hidden" : ""}>${["all",...YEARS().filter(y => y <= myYear())].map(y => `<button class="fchip" data-act="vyear" data-y="${y}" aria-pressed="${V.y===y}">${y==="all"?"All years":"Year "+y}</button>`).join("")}</div>
   <div class="row" style="margin-bottom:12px"><button class="btn sm ghost" data-act="vshow">${V.show?"Hide all definitions":"Show all definitions"}</button><button class="btn sm primary" data-act="vtest" ${list.length<4?"disabled":""}>Test yourself (${Math.min(10,list.length)} words)${ic("arrow")}</button></div>
   <p class="small muted" id="vcount" aria-live="polite">${list.length} keyword${list.length===1?"":"s"}. Definitions are hidden so you can test yourself: tap Show to check.</p>
   <div id="vlist">${Object.keys(byTopic).map(tid => { const t = D.byId[tid]; return `<section class="card vgroup" style="--c:${strandC(t)}"><h2 style="font-size:1.125rem;padding:12px 14px 0">Year ${t.year}: ${esc(t.title)}</h2>
     ${byTopic[tid].map((v,i) => { const id = `vd-${tid}-${i}`; return `<div class="vitem"><div><b>${esc(v.term)}</b><div class="vdef" id="${id}" ${V.show?"":"hidden"}>${esc(v.def)}</div></div><div class="row" style="flex-wrap:nowrap;gap:6px">${listenBtn(sayKey(v.term + ". " + v.def),"","Listen to " + v.term)}<button class="btn sm ghost" data-act="vtog" aria-controls="${id}" aria-expanded="${V.show}">${V.show?"Hide":"Show"}</button></div></div>`; }).join("")}</section>`; }).join("") || `<p>No keywords match your search.</p>`}</div></div>`;
  const q = $("#vq"); q.oninput = () => { V.q = q.value; const pos = q.selectionStart; VIEWS.vocab(); const n = $("#vq"); n.focus(); n.setSelectionRange(pos,pos); };
};

/* ---------- Scenario chooser (real-life scenarios and decision-making) ---------- */
VIEWS.scen = function(mode){
  mode = mode || "sc";
  const me = myYear(), years = [me].concat(YEARS().filter(y => y < me));
  const title = mode === "sc" ? "Real-life scenarios" : "Decision-making";
  const lead = mode === "sc" ? "Read a fictional situation, choose what the person should do and see the likely consequences." : "Sort each possible response as best, could help, or risky. Then check your thinking.";
  app.innerHTML = `<div class="wrap narrow">${phead(title, lead + " All the people in these situations are made up.")}
   <button class="btn primary" style="width:100%;margin:6px 0 10px" data-act="scstart" data-mode="${mode}">Mixed: up to 5 from Year ${me}${ic("arrow")}</button>
   ${years.map(y => `<h2 style="margin:18px 0 8px;font-size:1.25rem">Year ${y}</h2><div class="tlist">${D.topics.filter(t => t.year === y).map(t => D.locked(t.id)
     ? `<div class="tlabel locked" style="--c:${strandC(t)}">${ic("lock")}<span class="tt"><span>${esc(t.title)}</span><small>${esc(codeLabel(t))}</small></span></div>`
     : `<button class="tlabel" style="--c:${strandC(t)};text-align:start" data-act="scstart" data-mode="${mode}" data-t="${t.id}"><span class="tt"><span>${esc(t.title)}</span><small>${(mode === "dm" ? t.scenarios.filter(sortable) : t.scenarios).length ? (mode === "dm" ? t.scenarios.filter(sortable) : t.scenarios).length + " scenarios" : "Opens after the lesson and its homework"}</small></span>${ic("chev")}</button>`).join("")}</div>`).join("")}
  </div>`;
};

/* ---------- Reflection questions ---------- */
VIEWS.reflect = function(){
  const me = myYear(), topics = D.openTopics().sort((a,b) => (b.year===me) - (a.year===me) || a.year - b.year);
  app.innerHTML = `<div class="wrap narrow">${phead("Reflection questions")}
   <p class="muted">Think further about each fictional situation. You can jot down ideas below each one. Notes aren't saved or sent anywhere, and you never need to share anything personal.</p>
   ${topics.map(t => `<section class="card pad" style="--c:${strandC(t)}"><h2 style="font-size:1.125rem;margin-bottom:8px">Year ${t.year}: ${esc(t.title)}</h2>
    ${t.scenarios.map((s,i) => `<div style="margin-bottom:14px"><p style="margin:0 0 4px"><strong>${esc(s.think)}</strong></p><details><summary class="small" style="min-height:40px;display:flex;align-items:center;color:var(--link);font-weight:700">Read the situation</summary><p class="small">${esc(s.text)}</p></details>
     <label class="sr" for="rf-${s.id}">Your thoughts (not saved)</label><textarea autocomplete="off" spellcheck="true" id="rf-${s.id}" rows="2" style="min-height:70px" placeholder="Your thoughts (not saved)"></textarea>
     <div class="row" style="margin-top:6px">${listenBtn(sayKey(s.text + " " + s.think))}<button class="btn sm ghost" data-act="openko" data-t="${t.id}" data-hl="${s.s}">${ic("book")}Organiser</button></div></div>`).join("")}</section>`).join("")}
  </div>`;
};

/* ---------- Quiz (all modes) ---------- */
/* The main menu steps aside during homework stages and quizzes. Help and settings don't. */
const barTools = `<button class="qb helpq" data-act="help">${ic("heart")}<span>Get help</span></button><button class="qb sq" data-act="settings" aria-label="Settings: text size, contrast, read aloud">${ic("gear")}</button>`;
const CONF = [["sure","I know this","Sure"],["unsure","I'm not completely sure","Not sure"],["guess","I'm guessing","Guessing"]];
VIEWS.quiz = function(){
  const ss = S.sess; if (!ss) return go("home");
  const it = ss.items[ss.pos], n = ss.items.length;
  const tid = it.k === "q" ? D.q[it.id].t : it.t;
  const segs = ss.items.map((x,k) => `<i class="${x.skipped?"k":x.done?(x.right?"r":"w"):k===ss.pos?"c":""}"></i>`).join("");
  const ks = ss.hw && HW.task ? stageKeys(HW.task, HW.st) : null, at = ks ? ks.indexOf(ss.hw.step) + 1 : 0;
  const top = `<h1 class="sr">${esc(ss.title)}: question ${ss.pos+1} of ${n}</h1><div class="qbar"><button class="qb" data-act="leave" aria-label="${ss.hw ? "Leave and see all the stages" : "Leave the quiz"}">${ic("x")}<span class="lbl">${ss.hw ? "Stages" : "Leave"}</span></button>
    <span class="t">${ks ? `<b>Stage ${at} of ${ks.length}: ${STAGE[ss.hw.step]}</b><small>${esc(HW.task.code)}${hwPrivate() ? " · not saved" : D.storageOK ? " · saved" : " · not saved"}</small>` : `<b>${esc(ss.title)}</b><small>Year ${D.byId[tid].year}: ${esc(D.byId[tid].title)}</small>`}</span>
    <span class="count" aria-label="Question ${ss.pos+1} of ${n}">${ss.pos+1} of ${n}</span>
    ${barTools}</div>
   ${ks ? stageBar(HW.task, HW.st, ss.hw.step) : `<div class="segs" style="--n:${n}" aria-hidden="true">${segs}</div>`}
   ${ss.intro && ss.pos === ss.introAt && !it.done && it.pick === undefined ? `<p class="stageintro">${esc(ss.intro)}</p>` : ""}`;
  let body = "";
  if (it.k === "q") body = renderQ(it);
  else if (it.k === "v") body = renderV(it);
  else if (it.k === "tf") body = renderTF(it);
  else if (it.k === "sc") body = renderSC(it);
  else if (it.k === "dm") body = renderDM(it);
  const more = ss.hw && !ss.look ? ss.items.some((x,i) => i > ss.pos && !touched(x)) : ss.pos+1 < n;
  const endTo = ss.hw && !more ? stageAfter(ss) : "";
  const next = it.done || it.skipped ? `<div class="next"><button class="btn primary" id="next" data-act="next"${endTo ? ` data-end="${endTo}"` : ""}>${more ? "Next question" : ss.hw ? (endTo === "finish" ? "Finish homework" : endTo === "list" ? "Back to the stages" : "Next stage: " + STAGE[endTo]) : "See my results"}${ic("arrow")}</button></div>` : "";
  if (ss.hw) hwSave();
  app.innerHTML = `<div class="wrap narrow">${top}<section class="card qcard" aria-labelledby="qt">${body}${next}</section></div>`;
  wireQ(it);
};
/* After an answer, the options that weren't chosen fold away, so the feedback is right under the answer */
const offBtn = `<button class="link offb" data-act="showoff" aria-expanded="false">Show the other options</button>`;
const traceBox = it => D.trace ? D.trace(it) : "";   // only the preview has this
const optText = (q,k) => k === 0 ? q.a : q.w[k-1];
const swapBtn = it => S.sess && S.sess.hw && !it.done && hwSens(it) ? `<button class="link" data-act="hwswap">${ic("shuffle")}Show me a different question</button>` : "";
function confRow(it){
  if (it.done) return it.conf ? `<p class="small muted" style="margin:0 0 10px">You said: ${esc(CONF.find(c => c[0]===it.conf)[1])}</p>` : "";
  return `<div class="conf" role="group" aria-label="How sure are you? Optional"><span>How sure are you? <small>Optional</small></span><div class="cbtns">${CONF.map(([v,l,s]) => `<button class="cbtn" data-act="conf" data-v="${v}" aria-pressed="${it.conf===v}" aria-label="${s}: ${l}">${s}</button>`).join("")}</div></div>`;
}
function renderQ(it){
  const q = D.q[it.id], st = D.stage(it.id);
  const due = !it.done && (st === "practising" || st === "secure") && D.isDue(it.id), stLabel = due ? "Review due" : {new:"New", learning:"Learning", practising:"Practising", secure:"Secure"}[st];
  let h = `<p class="qtype">${it.type==="mcq"?ic("list")+"Multiple choice":ic("pen")+"Short answer"} ${stag(strandAt(q.t, q.s), true)} ${st === "new" && !due ? "" : `<span class="chip" title="Your progress on this idea">${stLabel}</span>`} ${it.again?'<span class="again">'+ic("repeat")+'Second chance</span>':""} ${it.extra?'<span class="again">Similar question</span>':""}</p>
   ${it.say && !it.done ? `<p class="small sayline">${esc(it.say)}</p>` : ""}${traceBox(it)}
   <h2 class="qtext" id="qt" tabindex="-1">${esc(q.q)}</h2>`;
  const sayText = q.q + (it.type === "mcq" ? ". " + it.opts.map((k,j) => "ABCD"[j] + ": " + optText(q,k)).join(". ") : "");
  h += confRow(it);
  if (it.type === "mcq") {
    h += `<ul class="opts${it.done ? " done" : ""}" aria-labelledby="qt">` + it.opts.map((k,j) => {
      let c = ""; if (it.done) c = k === 0 ? "right" : (optText(q,k) === it.given ? "wrong" : "dim");
      const badge = it.done && k === 0 ? ic("check") : it.done && c === "wrong" ? ic("x") : "ABCD"[j];
      const tag = it.done && k === 0 ? `<span class="tag t-ok">${it.right ? "Your answer: correct" : "Correct answer"}</span>` : it.done && c === "wrong" ? '<span class="tag t-no">Your answer</span>' : "";
      return `<li${c === "dim" ? ' class="off"' : ""}><button class="opt ${c}" data-act="ans" data-k="${k}" ${it.done?"disabled":""}><span class="k" aria-hidden="true">${badge}</span><span>${tag}${esc(optText(q,k))}</span></button></li>`;
    }).join("") + `</ul>${it.done ? offBtn : ""}`;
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
  const acts = `<div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${q.t}" data-s="${q.s}">${ic("book")}See it on the organiser</button>${(!it.right && !it.extra && !(S.sess && S.sess.hw)) ? `<button class="btn sm ghost" data-act="similar">${ic("repeat")}Try a similar question</button>` : ""}${listenBtn(sayKey(fbText(it,q)),"Listen to feedback")}</div>`;
  const parts = (right) => `<div class="fbl">
     ${it.given && !right && it.type !== "mcq" ? `<div><b>Your answer</b><p class="yours">${it.res ? markUp(it.given, it.res.marks) : esc(it.given)}</p></div>` : ""}
     ${!right && it.type !== "mcq" ? `<div><b>Correct answer</b><p class="ans"><strong>${esc(q.a)}</strong></p></div>` : ""}
     ${!right && q.wf && it.given && q.w.indexOf(it.given) >= 0 && q.wf[q.w.indexOf(it.given)] ? `<div><b>Why not your answer?</b><p>${esc(q.wf[q.w.indexOf(it.given)])}</p></div>` : ""}
     <div><b>Why?</b><p>${esc(q.x)}</p></div>
     ${!right && it.type === "mcq" && it.pick !== undefined && A.showsOf(it.id)[it.pick] ? `<div><b>Easy to mix up</b><p>These two ideas are easy to mix up. We'll come back to this one another day.</p></div>` : ""}
     ${q.mis && !right ? `<div><b>Common mistake</b><p>Thinking that “${esc(q.mis.replace(/\.$/,""))}”.</p></div>` : ""}
     ${q.mem ? `<div><b>What to remember</b><p>${esc(q.mem)}</p></div>` : ""}
     ${sec ? `<p class="where">Find it under “${esc(sec.label)}” on the Year ${D.byId[q.t].year} organiser.</p>` : ""}
    </div>`;
  if (it.type === "mcq") {
    if (!it.done) return "";
    if (!it.right && it.src === "improve") return `<div class="fb no"><h3><span class="bub">${ic("x")}</span>Not quite yet, and that's OK</h3><p>Read the answer and the reason. You don't need to try it again now: it will come back in your revision.</p>${parts(false)}${acts}</div>`;
    return it.right ? `<div class="fb ok"><h3><span class="bub">${ic("check")}</span>Correct${it.conf==="guess"?": a lucky guess this time":""}</h3>${parts(true)}${acts}</div>`
      : `<div class="fb no"><h3><span class="bub">${ic("x")}</span>Not quite</h3>${parts(false)}${acts}</div>`;
  }
  if (!it.sug) return "";
  if (it.sug === "none") return `<div class="fb neu"><h3><span class="bub">${ic("book")}</span>Here's the answer</h3>${parts(false)}${acts}</div>`;
  const r = it.res, H = {correct:["ok","check","Correct or closely matching","Your answer includes the key ideas."], partial:["mid","half","Partially correct","Your answer includes some of the key ideas."], compare:["neu","search","Compare your answer with the model answer","The website can't be sure about this one. Read the model answer and decide for yourself."], misconception:["mid","search","Possible mix-up","Part of your answer doesn't match the model answer. Read the advice, then decide for yourself."]}[r.outcome || r.cat];
  let h;
  if (it.done) h = `<div class="fb ${it.right?"ok":"no"}"><h3><span class="bub">${ic(it.right?"check":"x")}</span>${it.right?"You marked this correct":"You marked this as not quite yet"}</h3>`;
  else h = `<div class="fb ${H[0]}"><h3><span class="bub">${ic(H[1])}</span>${H[2]}</h3><p>${H[3]}</p>`;
  h += `<div class="fbl"><div><b>Your answer${r.marks.length ? (r.cat === "compare" ? " (parts to check underlined)" : " (matching ideas underlined)") : ""}</b><p class="yours${r.cat === "compare" ? " tocheck" : ""}">${markUp(it.given, r.marks)}</p></div>
    <div><b>Model answer</b><p style="font-weight:700">${esc(q.a)}</p></div>
    ${r.hit.length && r.cat !== "compare" ? `<div><b>Key ideas you included</b><ul class="notes">${r.hit.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${r.miss.length && r.cat !== "correct" ? `<div><b>You might be missing</b><ul class="notes">${r.miss.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${r.problems.length ? `<div><b>Check this</b><ul class="notes">${r.problems.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    <div><b>Why?</b><p>${esc(q.x)}</p></div>
    ${q.mis ? `<div><b>Common mistake</b><p>Thinking that “${esc(q.mis.replace(/\.$/,""))}”.</p></div>` : ""}
    ${q.mem ? `<div><b>What to remember</b><p>${esc(q.mem)}</p></div>` : ""}</div>`;
  if (!it.done) {
    const yes = r.cat === "correct", no = r.cat === "partial";
    h += `<div class="judge"><p>Compare your answer with the model answer, then make the final judgement yourself.</p><div class="row">
      <button class="btn ${yes?"primary":"ghost"}" data-act="mark" data-v="1">${ic("check")}I got it right</button>
      <button class="btn ${no?"primary":"ghost"}" data-act="mark" data-v="0">${ic("repeat")}Not quite yet</button></div></div>`;
  } else h += acts;
  return h + `</div>`;
}
function fbText(it, q){ return (it.right ? "Correct. " : "The correct answer is: " + q.a + ". ") + q.x + (q.mem ? " What to remember: " + q.mem : ""); }
function markUp(text, marks){
  if (!marks || !marks.length) return esc(text);
  const m = marks.slice().sort((a,b) => a[0]-b[0]); let out = "", i = 0;
  m.forEach(([s,e]) => { if (s < i) s = i; if (e <= s) return; out += esc(text.slice(i,s)) + "<mark>" + esc(text.slice(s,e)) + "</mark>"; i = e; });
  return out + esc(text.slice(i));
}
function renderV(it){
  const sayText = it.q + " " + it.def + ". " + it.opts.map((k,j) => "ABCD"[j] + ": " + (k===0?it.a:it.w[k-1])).join(". ");
  let h = `<p class="qtype">${ic("abc")}Vocabulary</p><h2 class="qtext" id="qt" tabindex="-1">${esc(it.q)}</h2><div class="scen">${esc(it.def)}</div><ul class="opts${it.done ? " done" : ""}">` +
    it.opts.map((k,j) => { const txt = k===0?it.a:it.w[k-1]; let c = ""; if (it.done) c = k===0 ? "right" : txt === it.given ? "wrong" : "dim";
      return `<li${c === "dim" ? ' class="off"' : ""}><button class="opt ${c}" data-act="ans" data-k="${k}" ${it.done?"disabled":""}><span class="k" aria-hidden="true">${it.done&&k===0?ic("check"):it.done&&c==="wrong"?ic("x"):"ABCD"[j]}</span><span>${it.done && k === 0 ? `<span class="tag t-ok">${it.right ? "Your answer: correct" : "Correct answer"}</span>` : c === "wrong" ? '<span class="tag t-no">Your answer</span>' : ""}${esc(txt)}</span></button></li>`; }).join("") + `</ul>${it.done ? offBtn : ""}`;
  if (it.done) h += `<div class="fb ${it.right?"ok":"no"}"><h3><span class="bub">${ic(it.right?"check":"x")}</span>${it.right?"Correct":"Not quite"}</h3><p><strong>${esc(it.a)}</strong>: ${esc(it.def)}</p><div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${it.t}" data-s="${it.s}">${ic("book")}See it on the organiser</button></div></div>`;
  else h += `<div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${listenBtn(sayKey(sayText))}</div>`;
  return h;
}
function renderTF(it){
  let h = `<p class="qtype">${ic("alert")}Misconception challenge</p><h2 class="qtext" id="qt" tabindex="-1">True or false?</h2><div class="scen" style="font-weight:700">“${esc(it.text)}”</div>`;
  if (!it.done) h += `<div class="tf"><button class="btn ghost" data-act="tf" data-v="1">${ic("check")}True</button><button class="btn ghost" data-act="tf" data-v="0">${ic("x")}False</button></div><p class="kbd">Tip: press <kbd>T</kbd> or <kbd>F</kbd>.</p><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${listenBtn(sayKey("True or false? " + it.text))}</div>`;
  else h += `<div class="fb ${it.right?"ok":"no"}"><h3><span class="bub">${ic(it.right?"check":"x")}</span>${it.right?"Well spotted":"Not quite"}: this is ${it.truth?"true":"false"}</h3>
    ${it.truth ? `<p>${esc(it.x)}</p>` : `<div class="fbl"><div><b>This is a common mistake</b><p>${esc(it.text)}</p></div><div><b>What's actually right</b><p style="font-weight:700">${esc(it.a)}</p></div><div><b>Why?</b><p>${esc(it.x)}</p></div></div>`}
    <div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${it.t}" data-s="${it.s}">${ic("book")}See it on the organiser</button></div></div>`;
  return h;
}
const good = o => o[1] === "b" || o[1] === "a";   // "a": a second response that is just as acceptable
const RATE = {a:["Also a good choice"], b:["Best response"], o:["Could help"], x:["Risky"]};
const RATE_T = {a:"Also right", b:"Strongest", o:"Partly right", x:"Not the best answer"}, rateOf = (s, r) => sortable(s) ? RATE[r][0] : RATE_T[r];   // for scenarios that ask for an idea and not for an action
const FORMAT = {act:"What would you do?", concern:"Spot the concern", evidence:"Weigh the evidence", compare:"Compare the responses", advice:"Judge the advice", predict:"What might happen?", missing:"What's missing?", support:"Find the right support", claim:"Question the claim"};
const twoPart = it => it.k === "sc" && !!D.sc[it.id].r && !!it.ropts;
function renderSC(it){
  const s = SC(it.id), two = twoPart(it), part2 = two && it.pick !== undefined && !it.done;
  let h = `<p class="qtype">${ic("chat")}${FORMAT[s.f] || FORMAT.act}${two && !it.done ? ` <span class="chip">Part ${part2 ? 2 : 1} of 2: ${part2 ? "Your reason" : "Your decision"}</span>` : ""}</p>${it.say && !it.done ? `<p class="small sayline">${esc(it.say)}</p>` : ""}${traceBox(it)}<div class="scen">${esc(s.text)}</div>`;
  if (part2) {
    h += `<p class="yourpick"><strong>Your decision:</strong> ${esc(s.o[it.pick][0])}</p><h2 class="qtext" id="qt" tabindex="-1">${esc(s.r.q)}</h2><ul class="opts" aria-labelledby="qt">` +
      it.ropts.map((k,j) => `<li><button class="opt" data-act="ans" data-k="${k}"><span class="k" aria-hidden="true">${"ABCD"[j]}</span><span>${esc(s.r.o[k][0])}</span></button></li>`).join("") + `</ul>
      <p class="kbd">Tip: press <kbd>A</kbd>–<kbd>${"ABCD"[it.ropts.length - 1]}</kbd> to choose.</p><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${swapBtn(it)}${listenBtn(sayKey(s.r.q + " " + it.ropts.map((k,j) => "ABCD"[j] + ": " + s.r.o[k][0]).join(". ")))}</div>`;
    return h;
  }
  h += `<h2 class="qtext" id="qt" tabindex="-1">${esc(s.ask)}</h2>`;
  if (two && it.done) return h + feedbackTwo(it, s);
  h += confRow(it) + `<ul class="opts" aria-labelledby="qt">` + scList(it, s) + `</ul>`;
  if (it.done) h += `<div class="fb ${it.right?"ok":"mid"}"><h3><span class="bub">${ic(it.right?"check":"half")}</span>${it.right?"Good choice":"There's a better option"}</h3><div class="fbl"><div><b>Why?</b><p>${esc(s.why)}</p></div>${s.tk ? `<div><b>What to remember</b><p>${esc(s.tk)}</p></div>` : `<div><b>Think further</b><p>${esc(s.think)}</p></div>`}</div>${scActs(s)}</div>`;
  else h += `<p class="kbd">Tip: press <kbd>A</kbd>–<kbd>D</kbd> to choose.</p><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${swapBtn(it)}${listenBtn(sayKey(s.text + " " + s.ask + " " + it.opts.map((k,j) => "ABCD"[j] + ": " + s.o[k][0]).join(". ")))}</div>`;
  return h;
}
const scActs = (s, extra) => `<div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${s.t}" data-s="${s.s}">${ic("book")}See it on the organiser</button>${listenBtn(sayKey((extra || "") + s.why + " " + (s.tk || "Think further: " + s.think)),"Listen to feedback")}</div>`;
const scList = (it, s) => it.opts.map((k,j) => { const o = s.o[k]; let c = "", tag = ""; if (it.done) { c = good(o) ? "right" : o[1]==="o" ? "okish" : "wrong"; if (k !== it.pick && !good(o)) c += " dim"; tag = `<span class="tag t-${o[1]}">${rateOf(s, o[1])}</span>`; }
    return `<li><button class="opt ${c}" data-act="ans" data-k="${k}" ${it.done?"disabled":""}><span class="k" aria-hidden="true">${it.done&&good(o)?ic("check"):it.done&&o[1]==="x"?ic("x"):"ABCD"[j]}</span><span>${tag}${esc(o[0])}${it.done?`<span class="cons">${k===it.pick?"<strong>Your choice.</strong> ":""}${esc(o[2])}</span>`:""}</span></button></li>`; }).join("");
/* Feedback on both parts together, only after the second one. Short: what the pupil chose, the stronger choice if there is one, and the idea to take away */
const TWO = {rr:["ok","check","Good choice, good reason"], rw:["mid","half","Good choice. Now look at the reason"], wr:["mid","half","Right idea. Now use it"], ww:["mid","book","Let's look at this one again"]};
const twoKey = it => (it.dec ? "r" : "w") + (it.reason ? "r" : "w");
function feedbackTwo(it, s){
  const T = TWO[twoKey(it)], d = s.o[it.pick], best = s.o.find(o => o[1] === "b"), r = s.r.o[it.rpick], rb = s.r.o.find(o => o[1] === "b");
  const read = `${T[2]}. Your decision: ${d[0]}. ${d[2]} ${it.dec ? "" : `A stronger choice: ${best[0]}. ${best[2]}`} Your reason: ${r[0]}. ${r[2]} ${it.reason ? "" : `A stronger reason: ${rb[0]}. `}`;
  return `<div class="fb ${T[0]}"><h3><span class="bub">${ic(T[1])}</span>${T[2]}</h3><div class="fbl">
    <div><b>Your decision</b><p><strong>${esc(d[0])}</strong></p><p>${esc(d[2])}</p></div>
    ${it.dec ? "" : `<div><b>A stronger choice</b><p><strong>${esc(best[0])}</strong></p><p>${esc(best[2])}</p></div>`}
    <div><b>Your reason</b><p><strong>${esc(r[0])}</strong></p><p>${esc(r[2])}</p></div>
    ${it.reason ? "" : `<div><b>A stronger reason</b><p><strong>${esc(rb[0])}</strong></p></div>`}
    <div class="tk"><b>What to remember</b><p>${esc(s.tk || s.why)}</p></div></div>
    <details class="more"><summary>${ic("chev")}See what could happen with each choice</summary><ul class="opts">${scList(it, s)}</ul></details>${scActs(s, read)}</div>`;
}
const rateOK = (mine, o) => mine === o[1] || (o[1] === "a" && (mine === "b" || mine === "o"));
function renderDM(it){
  const s = SC(it.id); it.rates = it.rates || [];
  let h = `<p class="qtype">${ic("fork")}Decision-making</p><div class="scen">${esc(s.text)}</div><h2 class="qtext" id="qt" tabindex="-1">${esc(s.ask)} Sort each response.</h2>`;
  h += it.opts.map((k,j) => { const o = s.o[k], mine = it.rates[k], ok = it.done && rateOK(mine, o);
    return `<div class="dmrow ${it.done?(ok?"okk":"nok"):""}"><p>${"ABCD"[j]}. ${esc(o[0])}</p>
     ${it.done ? `<div class="dmres"><strong class="t-${o[1]}">${RATE[o[1]][0]}</strong>${mine?` · you said ${RATE[mine][0].toLowerCase()}${ok?" (matches)":""}`:""}<br>${esc(o[2])}</div>`
      : `<div class="rate" role="group" aria-label="Rate response ${"ABCD"[j]}">${["b","o","x"].map(v => `<button data-act="rate" data-k="${k}" data-v="${v}" aria-pressed="${mine===v}">${RATE[v][0]}</button>`).join("")}</div>`}</div>`; }).join("");
  if (!it.done) h += `<button class="btn primary" style="width:100%;margin-top:6px" data-act="dmcheck" ${it.opts.every(k => it.rates[k])?"":"disabled"}>Check my sorting</button><div class="qfoot"><button class="link" data-act="skip">${ic("skip")}Skip</button>${listenBtn(sayKey(s.text + " " + s.ask + " " + it.opts.map((k,j) => "ABCD"[j] + ": " + s.o[k][0]).join(". ")))}</div>`;
  else h += `<div class="fb ${it.right?"ok":"mid"}"><h3><span class="bub">${ic(it.right?"check":"half")}</span>You sorted ${it.score} of 4 the same way</h3><div class="fbl"><div><b>Why?</b><p>${esc(s.why)}</p></div><div><b>Think further</b><p>${esc(s.think)}</p></div></div><div class="fbacts"><button class="btn sm ghost" data-act="find" data-t="${s.t}" data-s="${s.s}">${ic("book")}See it on the organiser</button></div></div>`;
  return h;
}
function wireQ(it){
  const ta = $("#sa"), chk = $("#chk");
  if (ta && chk) { const upd = () => chk.disabled = ta.value.trim().length < 2; ta.oninput = () => { it.given = ta.value; upd(); }; upd(); }
}
const calm = () => document.documentElement.classList.contains("rm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
function showNext(sel){ const el = $(sel || "#next"); if (el) { const b = el.getBoundingClientRect(); if (b.bottom > innerHeight || b.top < 0) el.scrollIntoView({block:"end", behavior:calm() ? "auto" : "smooth"}); } }
/* Bring the feedback heading up the screen, with the chosen answer still in view above it */
function showFeedback(){ const f = app.querySelector(".fb"); if (!f) return showNext(); const b = f.getBoundingClientRect(), want = Math.min(innerHeight * 0.4, 330); if (b.top > want || b.top < 0) window.scrollBy({top:b.top - want, behavior:calm() ? "auto" : "smooth"}); }
function rerender(focus){ VIEWS.quiz(); if (focus) { const f = $(focus); if (f) f.focus({preventScroll:true}); } showFeedback(); }
/* After a mistake in a quiz, the idea comes back later in the same session: a different question if there is one, with others in between.
   If there's no room to space it out, it waits for another day instead. */
function queueAgain(it){
  const ss = S.sess, R = A.RULES; if (it.k !== "q" || it.again || it.extra || ss.extra >= R.followUps || ["retry","similar","push"].includes(ss.mode) || ss.hw) return;
  const used = new Set(ss.items.map(x => x.id)), f = A.followUp(it.id, used, ctxOf(D.q[it.id].t), it.pick), sure = it.conf === "sure";
  if (!f && !sure && ss.items.length - ss.pos - 1 < R.followUpGap + 1) return;
  const at = Math.min(ss.items.length, ss.pos + 1 + R.followUpGap + 1); if (at - ss.pos - 1 < R.followUpGap) return;
  ss.items.splice(at, 0, Object.assign(qItem(f ? f.id : it.id, "mcq"), {again:true, of:it.id, say:f ? "Try this in a different situation." : "Let's check this idea again."})); ss.extra++;
}
/* meta tells the engine how good the evidence is: multiple choice and scenarios are marked by the website, typed answers by the pupil */
function answerQ(it, ok, given, key){
  it.done = true; it.right = ok; it.given = given; if (!ok && /^w[0-2]$/.test(key || "")) it.pick = +key[1];
  const retry = !!it.again || it.src === "improve", ch = D.record(it.id, ok, it.conf, ok ? "" : (key || ""), {kind:it.type === "sa" ? "self" : "obj", sug:it.res ? it.res.outcome || it.res.cat : it.sug || "", retry});
  if (!it.again) it.ch = ch;
  if (!ok) queueAgain(it);
}
/* Part one of a two-part scenario only notes the choice: nothing is marked, recorded or shown as right or wrong until the reason is chosen.
   Both parts make one answer, so they can't count as two recalls. */
function answerSC(it, k){
  const s = SC(it.id), two = twoPart(it);
  if (two && it.pick === undefined) { it.pick = k; it.given = s.o[k][0]; return false; }
  if (two) { it.rpick = k; it.reason = s.r.o[k][1] === "b"; } else { it.pick = k; it.given = s.o[k][0]; }
  const o = s.o[it.pick]; it.dec = good(o); it.done = true; it.right = it.dec && (!two || it.reason);
  it.ch = D.record(it.id, it.dec, it.conf || "", it.dec ? "" : String(it.pick), Object.assign({kind:it.dec || o[1] === "x" ? "obj" : "partial", retry:it.src === "improve"}, two ? {reason:it.reason} : {}));
  return true;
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
  const fixedN = main.filter(x => x.done && !x.right && ss.items.some(y => y.again && y.of === x.id && y.done && y.right)).length;
  if (ss.mode === "push" && complete && !ss.finished && HW.st) { HW.st.pf = 1; hwSave(); if (!hwPrivate()) D.award("stretch"); }
  if (!ss.finished) { ss.fin = D.finishSession(ss.mode, pct, scored.length, complete); ss.ms = D.newMilestones(); ss.finished = true; }
  const msg = !scored.length ? "You skipped every question. That's OK: try again whenever you're ready."
    : !complete ? `You answered ${scored.length} of ${total} questions. Answer them all to complete ${ss.mode === "weekly" ? "this week's challenge" : "this quiz"} and count towards your best score.`
    : pct === 1 ? "Excellent: every answer correct." : pct >= .8 ? "Great work. You know this well." : pct >= .5 ? "Good progress. The review below shows what to focus on." : "A good start. Every question you get wrong now is easier to remember later.";
  const topics = uniq(main.map(x => x.k === "q" ? D.q[x.id].t : x.t));
  const moved = main.filter(x => x.ch && rankStage(x.ch.after) > rankStage(x.ch.before)).length;
  const qitems = main.filter(x => x.k === "q" && x.done);
  const confT = CONF.map(([v,l]) => { const xs = qitems.filter(x => x.conf === v); return [l, xs.length, xs.filter(x => x.right).length]; }).filter(r => r[1]);
  const needs = main.filter(x => x.done && !x.right && x.k === "q");
  const worst = topics.map(t => [t, main.filter(x => (x.k==="q"?D.q[x.id].t:x.t) === t && x.done && !x.right).length]).sort((a,b) => b[1]-a[1])[0];
  const rec = recommend();
  const sens = topics.some(t => D.byId[t].rse || D.byId[t].sens);
  const got = D.newAchievements(), name = tid => `Year ${D.byId[tid].year}: ${esc(D.byId[tid].title)}`;
  app.innerHTML = `<div class="wrap narrow">
   <section class="card done1" aria-labelledby="rs"><p class="eyebrow">${esc(ss.title)}</p><h1 id="rs" data-focus>${right} out of ${total}</h1>
    <div class="segs big" style="--n:${main.length}" aria-hidden="true">${main.map(x => `<i class="${x.done ? (x.right ? "r" : "w") : "k"}"></i>`).join("")}</div>
    <p>${msg}</p><p class="small muted"><strong>${complete ? "Complete" : "Not complete"}</strong>${complete ? "" : `: ${total - scored.length} still to answer`}${skipped ? `. ${skipped} skipped` : ""}${fixedN ? `. ${fixedN} corrected on a second go` : ""}${moved ? `. ${moved} idea${moved === 1 ? "" : "s"} moved up a stage` : ""}</p>
    ${ss.fin && ss.fin.best ? `<p class="won"><span class="medal">${ic("trophy")}</span><span><strong>New personal best for ${esc(MODE_NAMES[ss.mode]||ss.mode)}</strong></span></p>` : ""}
    ${(ss.ms||[]).map(m => `<p class="won"><span class="medal">${ic("star")}</span><span><strong>${esc(m)}</strong></span></p>`).join("")}
    ${got.map(a => `<p class="won"><span class="medal">${ic("star")}</span><span><strong>${a[1]}</strong><br><small>${a[3]}</small></span></p>`).join("")}
    <div class="row">${ss.mode === "push" && HW.task ? `<button class="btn primary" data-act="hwback">Back to homework${ic("arrow")}</button>` : wrong ? `<button class="btn primary" data-act="retry">${ic("repeat")}Retry incorrect answers</button><button class="btn ghost" data-act="home">${ic("home")}Home</button>` : `<button class="btn primary" data-act="home">${ic("home")}Home</button>`}</div></section>
   ${needs.length ? `<section class="card pad" aria-labelledby="rv1"><h2 id="rv1">Worth another look</h2><ul class="notes">${needs.map(x => `<li>${esc(D.q[x.id].q)}</li>`).join("")}</ul><div class="row"><button class="btn sm ghost" data-act="simall">${ic("puzzle")}Practise similar questions</button>${worst ? `<button class="btn sm ghost" data-act="openko" data-t="${worst[0]}">${ic("book")}Review the organiser</button>` : ""}</div></section>` : ""}
   <section class="card second" aria-labelledby="rn"><div><p class="eyebrow">Recommended next</p><h2 id="rn">${esc(rec.title)}</h2><p class="muted">${esc(rec.why)}</p></div>${recBtn(rec, "ghost")}</section>
   <section aria-labelledby="ra"><h2 class="sub" id="ra">Review your answers</h2>${ss.items.map((x,i) => reviewItem(x,i)).join("")}</section>
   <details class="card pad more"><summary>${ic("chev")}More about this quiz</summary>
    ${topics.map(t => { const xs = main.filter(x => (x.k==="q"?D.q[x.id].t:x.t) === t && x.done), r = xs.filter(x => x.right).length; return `<p class="split"><span>${name(t)}</span><strong>${r} of ${xs.length}</strong></p>`; }).join("")}
    ${confT.length ? `<table class="ct"><caption>How sure you were</caption><thead><tr><th scope="col">You said</th><th scope="col">Correct</th></tr></thead><tbody>${confT.map(r => `<tr><td>${r[0]}</td><td>${r[2]} of ${r[1]}</td></tr>`).join("")}</tbody></table><p class="small muted">Answers you guessed, or got wrong when you felt sure, come up first in Tricky ideas.</p>` : ""}
    <p class="small muted">Right first time, of the ${scored.length} you answered: ${Math.round(acc*100)}%.</p>${ss.mode === "push" ? "" : `<button class="btn sm ghost" data-act="again">${ic("bolt")}Start another quiz</button>`}</details>
   ${sens ? supportHTML("If anything here worries you") : ""}
  </div>`;
};
const rankStage = s => ({new:0, learning:1, practising:2, secure:3}[s] || 0);
function reviewItem(x, i){
  let q, ans, expl, title, tid, sid;
  if (x.k === "q") { q = D.q[x.id]; title = q.q; ans = q.a; expl = q.x; tid = q.t; sid = q.s; }
  else if (x.k === "v") { title = "Definition: " + x.def; ans = x.a; expl = ""; tid = x.t; sid = x.s; }
  else if (x.k === "tf") { title = "True or false: " + x.text; ans = x.truth ? "True" : "False. " + x.a; expl = x.x; tid = x.t; sid = x.s; }
  else { const s = SC(x.id); title = s.text + " " + s.ask; ans = s.o.filter(good).map(o => o[0]).join(" / "); expl = s.why; tid = s.t; sid = s.s; }
  const status = x.skipped ? ["Skipped","var(--soft)","skip"] : x.right ? ["Correct","var(--ok)","check"] : ["Not quite","var(--bad)","x"];
  return `<details class="card rev" style="--rc:${status[1]}"><summary><span class="mk" aria-hidden="true">${ic(status[2])}</span><span><strong>${i+1}. ${esc(title)}</strong><br><span class="small" style="color:${status[1]};font-weight:700">${status[0]}${x.again?" · second chance":""}${x.conf?" · "+esc(CONF.find(c=>c[0]===x.conf)[1]):""}</span></span></summary>
   <div class="body">${x.given && x.k!=="sc" ? `<p><strong>Your answer:</strong> ${esc(x.given)}</p>` : ""}${x.k==="sc"&&x.pick!==undefined?`<p><strong>Your choice:</strong> ${esc(SC(x.id).o[x.pick][0])}</p>`:""}${x.k==="sc"&&x.rpick!==undefined?`<p><strong>Your reason:</strong> ${esc(SC(x.id).r.o[x.rpick][0])}${x.reason ? "" : `</p><p><strong>Stronger reason:</strong> ${esc(SC(x.id).r.o.find(o => o[1]==="b")[0])}`}</p>`:""}<p><strong>${x.k==="sc"||x.k==="dm"?"Best response":"Correct answer"}:</strong> ${esc(ans)}</p>${expl?`<p>${esc(expl)}</p>`:""}<button class="btn sm ghost" data-act="find" data-t="${tid}" data-s="${sid}">${ic("book")}See it on the organiser</button></div></details>`;
}

/* ---------- Settings and confirm dialogs ---------- */
function openSettings(){
  const s = D.settings, d = $("#settings");
  const seg = (name, legend, opts) => `<fieldset><legend>${legend}</legend><div class="seg">${opts.map(([v,l]) => `<label><input type="radio" name="${name}" value="${v}" ${String(s[name])===String(v)?"checked":""}>${l}</label>`).join("")}</div></fieldset>`;
  d.innerHTML = `<h2 id="sett">Settings</h2>
   ${seg("text","Text size",[["std","Standard"],["l","Large"],["xl","Larger"],["xxl","Largest"]])}
   ${seg("contrast","Contrast",[["std","Standard"],["high","High contrast"]])}
   ${seg("theme","Colours",[["auto","Match device"],["light","Light"],["dark","Dark"]])}
   ${seg("motion","Animation",[["auto","Match device"],["reduce","Reduce motion"]])}
   ${synth ? seg("voice","Read-aloud buttons",[["true","Show"],["false","Hide"]]) : `<p class="small muted">Read aloud isn't available in this browser.</p>`}
   <details class="more"><summary>${ic("chev")}Weekly goal</summary><fieldset><legend class="sr">Revision sessions each week</legend><div class="seg">${[1,2,3,4,5].map(n => `<label><input type="radio" name="goal" value="${n}" ${(P().goal||2)===n?"checked":""}>${n}</label>`).join("")}</div><p class="small muted">Revision sessions each week. There's no need to revise every day.</p></fieldset></details>
   <details class="more"><summary>${ic("chev")}Your year and this device</summary><p class="small">Settings and progress are saved in this browser on this device only. They don't follow you to another device, and clearing the browser or private browsing removes them. Anyone who uses this browser shares them. RSE revision and homework in Years 9 to 11 are never saved.</p>
   <div class="row"><button class="btn sm ghost" data-act="pickfromset">${ic("grad")}Change year group</button><button class="btn sm ghost" data-act="clear">Clear my progress</button><button class="btn sm ghost" data-act="clearall">Remove everything from this device</button></div></details>
   <div class="row"><button class="btn primary" data-act="closeset">Done</button></div>`;
  d.onchange = e => { const el = e.target; if (el.name === "goal") { P().goal = +el.value; D.save(); } else { s[el.name] = el.name === "voice" ? el.value === "true" : el.value; D.saveSettings(); } applySettings(); };
  d.showModal();
}
function confirmDlg(title, text, ok, onOk){
  const d = $("#confirm");
  d.innerHTML = `<h2 id="cft">${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="btn ghost" id="cfno">Cancel</button><button class="btn primary" id="cfok">${esc(ok)}</button></div>`;
  $("#cfno").onclick = () => d.close(); $("#cfok").onclick = () => { d.close(); onOk(); };
  d.showModal(); $("#cfno").focus();
}
[$("#settings"), $("#confirm"), $("#help")].forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

/* =================== ACTIONS =================== */
/* Leaving a quiz goes back to the page it was started from */
let from = ["home"]; const leaveTo = () => { S.sess = null; const [v, a] = from; go(AREA[v] && !/^hw|results/.test(v) ? v : "home", a, "back"); };
const ACT = {
  home: () => { S.sess = null; go("home"); }, hwhub: () => { S.sess = null; go("hwhub"); }, revise: () => go("revise"), progress: () => go("progress"), topic: d => go("topic", d.t),
  back: () => { const [v, a] = ret.pop() || ["revise"]; go(v === "topic" && !D.byId[a] ? "revise" : v === "hw" && !HW.task ? "home" : v, a, "back"); },
  help: () => openHelp(), closehelp: () => $("#help").close(),
  showoff: (d, el) => { const u = el.previousElementSibling, on = u.classList.toggle("all"); el.setAttribute("aria-expanded", on); el.textContent = on ? "Hide the other options" : "Show the other options"; },
  hwopen: d => { hwURL(d.code, d.r); openHW(d.code, (d.r || "").split(".").filter(Boolean)); },
  hwcontinue: d => { hwURL(d.code, d.r); openHW(d.code, (d.r || "").split(".").filter(Boolean)); if (HW.task && S.view === "hw") advance(); },
  hwnext: () => advance(),
  hwcopy: () => { const x = $("#sumtext"), ok = () => toast("Summary copied."), old = () => { x.focus(); x.select(); let y = false; try { y = document.execCommand("copy"); } catch(e){} y ? ok() : toast("Select the text and copy it."); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(x.value).then(ok, old); else old(); },
  pick: () => go("pick"),
  pickfromset: () => { $("#settings").close(); go("pick"); },
  setyear: d => { const y = +d.y, changed = y !== P().me; if(changed) { lockRSE(); S.rf = S.vb = S.fc = null; } P().me = y; if (changed) P().topics = D.topics.filter(t => t.year === y && canQuiz(t)).map(t => t.id); P().topics = P().topics.filter(D.open); D.save(); go("home"); },
  settings: () => openSettings(), closeset: () => $("#settings").close(),
  hwstep: d => hwStartStep(d.step),
  hwlearned: () => { HW.st.learn = 1; hwSave(); advance(); },
  hwsaynext: () => { HW.st.said = 1; hwSave(); advance(); },
  hwback: () => { S.sess = null; go("hw"); },
  hwhome: () => { S.sess = null; HW.task = null; hwURL(""); go("home"); },
  hwfinish: () => finishHW(),
  hwharder: () => { const list = pushList(HW.task, HW.st), code = HW.task.code; HW.push = null; if (list.length) start("push", {list, code}); },
  hwpush: () => { HW.st.push = HW.st.push ? 0 : 1; if (HW.st.push && !pushList(HW.task, HW.st).length) HW.st.pf = 1; hwSave(); const b = $("[data-act=hwpush]"), m = $("#pfm"); m.hidden = !HW.st.push; b.setAttribute("aria-expanded", HW.st.push ? "true" : "false"); b.innerHTML = ic("eye") + (HW.st.push ? "Hide the example answer" : "Show an example answer"); },
  hwclear: () => confirmDlg("Remove this homework?", "This removes this homework's progress from this device. Your teacher is not told. You can start it again from the link.", "Remove it", () => { D.hwDel(HW.st.key); const c = HW.task.code; lockRSE(); HW.task = null; S.sess = null; hwURL(""); go("home"); toast(`Homework ${c} removed from this device.`); }),
  hwrestart: () => confirmDlg("Start this homework again?", "This clears this homework's progress on this device so that someone else, or you, can start from the beginning. Your teacher is not told.", "Start again", () => { const t = HW.task, r = HW.st.r.slice(); D.hwDel(HW.st.key); lockRSE(); openHW(t.code,r); toast("Homework restarted."); }),
  hwsaid: () => { HW.st.said = HW.st.said ? 0 : 1; hwSave(); VIEWS.hw(); applySettings(); const b = $("[data-act=hwsaid]"); if (b) b.focus(); },
  clearall: () => confirmDlg("Remove everything from this device?", "This removes all homework progress, revision history, your year group and your settings from this browser. Use it when you've finished on a shared computer. It can't be undone.", "Remove everything", () => { lockRSE(); D.clearAll(); HW.task = null; S.sess = null; hwURL(""); applySettings(); go("pick"); toast("Everything has been removed from this device."); }),
  hwswap: () => {
    const ss = S.sess, it = ss.items[ss.pos], task = HW.task, used = new Set(["practise","remember","apply","improve"].flatMap(k => (HW.st.s[k]||[]).map(x => x.id)));
    const alt = (task.alts || []).find(id => (D.q[id] || D.sc[id]) && !used.has(id));
    if (alt) { const rep = D.q[alt] ? Object.assign(qItem(alt, it.type === "sa" && D.q[alt].k ? "sa" : "mcq"), {src:it.src}) : {k:"sc", id:alt, t:D.sc[alt].t, ...scOpts(alt), src:it.src}; ss.items[ss.pos] = rep; hwSave(); VIEWS.quiz(); applySettings(); const h = $("#qt"); if (h) h.focus(); say("Here is a different question."); return; }
    it.aside = true; hwSave(); say("No problem. This question has been set aside and won't count against you."); toast("Set aside. It won't count against you."); ACT.next();
  },
  clear: () => { if ($("#settings").open) $("#settings").close(); confirmDlg("Clear my progress?", "This permanently removes your quiz history, homework progress, streaks, flashcard progress and personal bests from this device. Your year group and settings are kept. This can't be undone.", "Clear my progress", () => { lockRSE(); D.clearProgress(); HW.task = null; HW.st = null; S.sess = null; S.fc = null; go("home"); toast("Your progress has been cleared."); }); },
  start: d => start(d.mode, d.n ? {n:+d.n} : undefined),
  custom: () => go("custom"),
  cstart: () => start("custom", {topics:P().topics, style:P().mode, len:P().len}),
  selall: d => { const y = +d.y, ids = D.topics.filter(t => t.year === y && canQuiz(t)).map(t => t.id), all = ids.every(i => P().topics.includes(i)); P().topics = all ? P().topics.filter(i => !ids.includes(i)) : uniq([...P().topics, ...ids]); D.save(); VIEWS.custom(); },
  tquiz: d => start("custom", {topics:[d.t], style:P().mode, len:Math.min(10, D.byId[d.t].questions.length)}),
  ko: d => go("ko", d.mode || "view"),
  openko: d => openKO(d.t, {mode:d.mode || "view", hl:d.hl || null, force:!!d.force}),
  find: d => openKO(d.t, {mode:"view", hl:d.s, fromQuiz:S.view === "quiz", force:!!(S.sess && S.sess.hw)}),
  flash: d => { S.fc = null; go("flash", d.t); },
  fcshow: () => { S.fc.shown = !S.fc.shown; const fc = S.fc.cards[S.fc.i]; if (S.fc.shown && fc && fc.id.startsWith("q:")) { A.observe(fc.id.slice(2), {kind:"seen"}); D.save(); } VIEWS.flash(); $("[data-act=fcshow]").focus(); applySettings(); },
  fcnext: () => { const F = S.fc; F.i = (F.i + 1) % F.cards.length; F.shown = false; VIEWS.flash(); $("[data-act=fcnext]").focus(); applySettings(); },
  fcprev: () => { const F = S.fc; F.i = Math.max(0, F.i - 1); F.shown = false; VIEWS.flash(); $("[data-act=fcprev]").focus(); applySettings(); },
  fcshuf: () => { const F = S.fc; F.cards = shuffle(F.cards); F.i = 0; F.shown = false; VIEWS.flash(); toast("Deck shuffled"); applySettings(); },
  fcrate: d => { const F = S.fc, c = F.cards[F.i], fc = D.cards(c.id), r = fc[c.id] || (fc[c.id] = {k:0, d:0}); r[d.v]++; r.last = D.today(); if (c.id.startsWith("q:")) A.observe(c.id.slice(2), {kind:"seen", soon:d.v === "d"}); D.save(); F.i = (F.i + 1) % F.cards.length; F.shown = false; VIEWS.flash(); say(d.v === "k" ? "Marked as known. Next card." : "Marked as still learning. It will come up again first next time."); $("[data-act=fcshow]").focus(); applySettings(); },
  vocab: () => { S.vb = null; go("vocab"); },
  vyear: d => { S.vb.y = d.y === "all" ? "all" : +d.y; VIEWS.vocab(); applySettings(); },
  vshow: () => { S.vb.show = !S.vb.show; VIEWS.vocab(); applySettings(); },
  vtog: (d, el) => { const id = el.getAttribute("aria-controls"), def = document.getElementById(id), show = def.hidden; def.hidden = !show; el.textContent = show ? "Hide" : "Show"; el.setAttribute("aria-expanded", show); },
  vtest: () => { const pool = D.openTopics().flatMap(t => D.vocabOf(t).map(v => ({t:t.id, term:v[0], def:v[1], s:v[2]}))); start("vocab", {list:S.vbList, pool}); },
  scen: d => go("scen", d.mode || "sc"),
  scstart: d => start(d.mode, {t:d.t || null}),
  reflect: () => go("reflect"),
  speak: d => speak(SAY[d.say] || ""),
  leave: () => { const ss = S.sess; if (ss && ss.hw) { hwSave(); S.sess = null; go("hw", null, "back"); toast(hwPrivate() ? "Your answers are kept until this page closes or RSE locks." : D.storageOK ? "Your answers so far are saved on this device." : "Your answers are kept while this tab stays open."); return; } if (ss && ss.items.some(x => x.done)) confirmDlg("Leave this quiz?", "The answers you've already given are saved to your progress. You can start a new quiz at any time.", "Leave quiz", leaveTo); else leaveTo(); },
  conf: d => { const it = S.sess.items[S.sess.pos]; it.conf = it.conf === d.v ? "" : d.v; $$("[data-act=conf]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === it.conf)); },
  ans: d => {
    const it = S.sess.items[S.sess.pos], k = +d.k; if (it.done) return;
    if (it.k === "q") { const q = D.q[it.id]; answerQ(it, k === 0, optText(q,k), k === 0 ? "" : "w" + (k-1)); say(it.right ? "Correct." : "Not quite. The correct answer is: " + q.a); }
    else if (it.k === "v") { it.done = true; it.right = k === 0; it.given = k===0?it.a:it.w[k-1]; say(it.right ? "Correct." : "Not quite. The answer is " + it.a); }
    else if (it.k === "sc") { const s = SC(it.id); if (!answerSC(it, k)) { VIEWS.quiz(); applySettings(); const h = $("#qt"); if (h) { h.focus({preventScroll:true}); const y = $(".yourpick"); if (y && (y.getBoundingClientRect().top < 0 || h.getBoundingClientRect().bottom > innerHeight * 0.6)) y.scrollIntoView({block:"start"}); } if (S.sess.hw) hwSave(); say("Decision saved. Part 2 of 2. " + s.r.q); return; } say(twoPart(it) ? TWO[twoKey(it)][2] + ". " + (s.tk || s.why) : (it.right ? "Good choice. " : "There's a better option. ") + s.why); }
    rerender("#next");
  },
  tf: d => { const it = S.sess.items[S.sess.pos]; it.done = true; it.right = (d.v === "1") === it.truth; it.given = d.v === "1" ? "True" : "False"; say((it.right ? "Well spotted. " : "Not quite. ") + "This statement is " + (it.truth ? "true." : "false.")); rerender("#next"); },
  rate: d => { const it = S.sess.items[S.sess.pos]; it.rates[+d.k] = d.v; const y = scrollY; VIEWS.quiz(); scrollTo(0,y); const b = app.querySelector(`[data-act=rate][data-k="${d.k}"][data-v="${d.v}"]`); if (b) b.focus({preventScroll:true}); },
  dmcheck: () => { const it = S.sess.items[S.sess.pos], s = SC(it.id); it.score = it.opts.filter(k => rateOK(it.rates[k], s.o[k])).length; it.done = true; it.right = it.score >= 3; A.observe(it.id, {kind:"seen"}); D.save(); it.given = it.opts.map(k => RATE[it.rates[k]][0]).join(", "); say(`You sorted ${it.score} of 4 the same way.`); rerender("#next"); },
  check: () => { const it = S.sess.items[S.sess.pos], q = D.q[it.id]; it.given = ($("#sa").value || "").trim(); it.res = D.mark(q, it.given); it.sug = it.res.cat; VIEWS.quiz(); say({correct:"Correct or closely matching.", partial:"Partially correct.", compare:"Compare your answer with the model answer.", misconception:"Possible mix-up. Check the advice."}[it.res.outcome || it.res.cat] + " Model answer: " + q.a + ". Now make your final judgement."); const j = app.querySelector(".judge .primary") || app.querySelector(".judge .btn"); if (j) { j.focus({preventScroll:true}); showNext(".judge"); } },
  idk: () => { const it = S.sess.items[S.sess.pos], q = D.q[it.id]; it.sug = "none"; answerQ(it, false, ""); say("The answer is: " + q.a); rerender("#next"); },
  mark: d => { const it = S.sess.items[S.sess.pos], q = D.q[it.id]; answerQ(it, d.v === "1", it.given); say(it.right ? "Marked correct." : "Marked as not quite yet. It will come up again."); rerender("#next"); },
  skip: () => { const it = S.sess.items[S.sess.pos]; it.skipped = true; say("Skipped. No penalty."); ACT.next(); },
  similar: () => {
    const ss = S.sess, it = ss.items[ss.pos], q = D.q[it.id], used = new Set(ss.items.map(x => x.id));
    const f = A.followUp(it.id, used, ctxOf(q.t), it.pick, true);
    if (!f) return toast("No other questions on this idea yet.");
    ss.items.splice(ss.pos + 1, 0, Object.assign(qItem(f.id, "mcq"), {extra:true, say:f.rel === "B" ? "This is a connected idea." : "Try this in a different situation."})); toast("A similar question is next."); VIEWS.quiz(); applySettings();
  },
  next: () => { const ss = S.sess; if (ss.hw) { hwSave(); const nx = ss.look ? (ss.pos + 1 < ss.items.length ? ss.pos + 1 : -1) : ss.items.findIndex((x,i) => i > ss.pos && !touched(x)); if (nx < 0) return hwStepEnd(); ss.pos = nx; VIEWS.quiz(); applySettings(); window.scrollTo(0,0); const h = $("#qt"); if (h) h.focus({preventScroll:true}); return; } if (ss.pos + 1 < ss.items.length) { ss.pos++; VIEWS.quiz(); applySettings(); window.scrollTo(0,0); const h = $("#qt"); if (h) h.focus({preventScroll:true}); } else go("results"); },
  retry: () => { const ss = S.sess; const items = ss.items.filter(x => !x.again && x.done && !x.right); S.sess = build("retry", {items}); S.sess.title = "Retry incorrect answers"; go("quiz"); },
  simall: () => { const ss = S.sess, used = new Set(ss.items.map(x => x.id)), ids = [];
    ss.items.filter(x => x.k === "q" && x.done && !x.right && !x.again).forEach(x => { const f = A.followUp(x.id, used, ctxOf(D.q[x.id].t), x.pick, true); if (f) { ids.push(f.id); used.add(f.id); } });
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
  let j = "abcd".indexOf(key); if (j < 0) j = "1234".indexOf(key); const os = twoPart(it) && it.pick !== undefined ? it.ropts : it.opts; if (j < 0 || key.length !== 1 || j >= os.length) return;
  e.preventDefault(); ACT.ans({k:String(os[j])});
});
document.addEventListener("keydown", e => {
  if (S.view === "flash" && !document.querySelector("dialog[open]") && !/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) {
    if (e.key === "ArrowRight") { e.preventDefault(); ACT.fcnext(); } if (e.key === "ArrowLeft") { e.preventDefault(); ACT.fcprev(); }
  }
});

/* =================== HOMEWORK ===================
   A task is opened by a link (index.html?hw=7A03) or by typing its code. Teachers set dates in GO 4 Schools.
   Saved on the device: which steps are done and which answers were right. Never typed text. */
const STEP = {practise:"Practise", remember:"Remember", apply:"Apply", improve:"Improve"}, STAGE = Object.assign({learn:"Learn", say:"Explain it"}, STEP);
/* The must-do stages of a homework, in order, and what's left to do. Pupils can still take them in any order from the list. */
const stageKeys = (task, st) => ["learn","practise"].concat((st.s.remember || []).length ? ["remember"] : [], (st.s.apply || []).length ? ["apply"] : [], hwNeedsSay(task) ? ["say"] : [], ["improve"]);
const stageDone = (task, st, k) => k === "learn" ? !!st.learn : k === "say" ? !!st.said : k === "improve" ? hwImproveReady(st) && !!st.s.improve && st.s.improve.every(x => x.done || x.aside) : stepInfo(st, k).done;
const nextStage = (task, st) => stageKeys(task, st).find(k => !stageDone(task, st, k)) || "";
const stagePart = (task, st, k) => { if (stageDone(task, st, k)) return 1; const xs = (st.s || {})[k] || []; return xs.length ? xs.filter(touched).length / xs.length : 0; };
/* One compact bar: a part for each stage. The words beside it say the same thing. */
const stageBar = (task, st, cur) => `<div class="stagebar" aria-hidden="true">${stageKeys(task, st).map(k => `<i class="${stageDone(task, st, k) ? "d" : ""}${k === cur ? " c" : ""}"><b style="--p:${stagePart(task, st, k)}"></b></i>`).join("")}</div>`;
/* What the last button of a stage does. st is as it will be once this question is counted */
function stageAfter(ss){ const st = HW.st, ks = stageKeys(HW.task, st), rest = ks.filter(k => k !== ss.hw.step && !stageDone(HW.task, st, k)); if (ss.hw.step !== "improve" && hwImproveReady(st) && !st.s.improve && !rest.filter(k => k !== "improve").length) { const p = A.improve(HW.task, firstPass(st), st.r); return p.items.length ? "improve" : "finish"; } if (ss.hw.step === "improve" && st.s.improve.some(x => !x.done && !x.aside)) return "list"; return rest[0] || "finish"; }
/* Times are estimates from the length of the text, never measurements. The rule is shared with the staff tools (see PSHCE.minutes in js/core.js). */
const mins = xs => D.minutes(xs.map(x => [HWQ(x), x.type]).filter(x => x[0]));
function timeRange(task, st){ const t = D.hwTime(task, st.r); return [t.low, t.high]; }
const timeText = (task, st) => { const [a, b] = timeRange(task, st); return `About ${a} to ${b} minutes`; };
function timeLeft(task, st){ const imp = st.s.improve; return (st.learn ? 0 : D.learnMinutes(task)) + mins(firstPass(st).concat(imp || []).filter(x => !touched(x))) + (hwNeedsSay(task) && !st.said ? 1 : 0) + (imp ? 0 : 1.5); }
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
  Object.keys(st.s).forEach(k => { if (!st.s[k]) return; const keep = st.s[k].filter(it => it.k === "sc" ? !!D.sc[it.id] : !!D.q[it.id]); dropped += st.s[k].length - keep.length; st.s[k] = keep.map(hwFit); });
  st.dropped = (st.dropped || 0) + dropped;
  return st;
}
function hwSave(){ if (HW.task && HW.st) HW.saved = D.hwPut(HW.st.key, packState(HW.st)); }
const KEEP = ["k","id","t","type","opts","done","right","skipped","aside","pick","score","src","orig","conf","from","rel","say","ropts","rpick","reason","dec"];
function packState(st){
  const s = {};
  Object.keys(st.s).forEach(k => { s[k] = st.s[k] ? st.s[k].map(it => { const o = {}; KEEP.forEach(f => { if (it[f] !== undefined && it[f] !== null && it[f] !== "") o[f] = it[f]; }); return o; }) : null; });
  return {v:2, r:st.r, learn:st.learn, s, push:st.push, pf:st.pf || 0, fin:st.fin, fd:st.fd || "", said:st.said || 0, dropped:st.dropped || 0, read:st.read || [], seen:st.seen || 0};
}
const hwPrivate = () => !!(HW.st && D.hwSecret(HW.st.key));   // anything from Year 9 to 11 RSE in this homework: nothing is saved
const HW = {task:null, st:null, saved:true};
function hwItemsFor(task, st, step){
  if (step === "practise") {
    return (task.practise || []).filter(p => D.q[p[0]]).map(([id, type]) => Object.assign(qItem(id, type || "mcq"), {src:"practise"}));
  }
  if (step === "remember") {
    /* Only the earlier tasks the teacher chose. Within them, the engine picks what this pupil needs most. */
    return A.remember(task, (st.r || []).filter(c => c !== task.code && D.hw[c]), A.RULES.rememberN).map(x => Object.assign(qItem(x.id, "mcq"), {src:"remember", say:x.say}));
  }
  if (step === "apply") return (task.apply || []).filter(id => D.sc[id]).map(id => ({k:"sc", id, t:D.sc[id].t, ...scOpts(id), src:"apply"}));
  return [];
}
function hwInit(task, r){
  r = hwCanon(task, r);
  const st = hwState(task, r);
  ["practise","remember","apply"].forEach(k => { if (!st.s[k]) st.s[k] = hwItemsFor(task, st, k); });
  D.markTaught([task.code].concat(r));   // teacher-directed revision for these lessons opens on this device
  HW.task = task; HW.st = st; hwSave();
}
const hwNeedsSay = D.needsSay;
const firstPass = st => ["practise","remember","apply"].flatMap(k => st.s[k] || []);
function stepInfo(st, k){
  const items = st.s[k] || [], n = items.length, t = items.filter(touched).length;
  return {n, t, done: n > 0 && t === n, started: t > 0, skipped: items.filter(x => x.skipped && !x.done).length};
}
function hwImproveReady(st){ return ["practise","remember","apply"].every(k => !(st.s[k]||[]).length || stepInfo(st, k).done); }
const sayFor = x => x.rel === "same" ? "You skipped this one. Have a go now." : x.rel === "C" ? "This one is about something that's easy to mix up." : x.k === "sc" ? "Same idea, different situation." : "Same idea, different question.";
/* Saved homework can hold a scenario from before it had a second part, or the other way round */
const hwFit = it => { if (it.k !== "sc" || it.done) return it; const r = (D.sc[it.id] || {}).r; if (!r) { delete it.ropts; delete it.rpick; } else if (!it.ropts || it.ropts.length !== r.o.length) { Object.assign(it, scOpts(it.id)); delete it.pick; } return it; };
function hwBuildImprove(st){
  const plan = A.improve(HW.task, firstPass(st), st.r);
  st.s.improve = plan.items.map(x => x.k === "q"
    ? Object.assign(qItem(x.id, "mcq"), {src:"improve", orig:x.orig, from:x.from, rel:x.rel, say:sayFor(x)})
    : {k:"sc", id:x.id, t:D.sc[x.id].t, ...scOpts(x.id), src:"improve", orig:x.orig, from:x.from, rel:x.rel, say:sayFor(x)});
  st.read = plan.read;   // beyond the limit: shown with their model answers instead of more questions
}
/* Model answers for anything Improve didn't have room for, and for anything still not right after Improve */
function modelAnswers(st){
  const ids = uniq((st.read || []).concat((st.s.improve || []).filter(x => x.done && !x.right).map(x => x.id))).filter(id => D.q[id] || D.sc[id]);
  if (ids.length && !st.seen) { A.answerSeen(ids); st.seen = 1; hwSave(); }   // so that reading an answer today is never counted as remembering it
  return !ids.length ? "" : `<section class="card pad answers" aria-labelledby="mah"><h2 id="mah" style="font-size:1.125rem">${ic("book")} Read these answers</h2><p class="small muted">These ideas need more time. Read the answers now. There's nothing more to do today: they'll come back in your revision.</p><ul class="readlist">${ids.map(id => { const q = D.q[id], s = D.sc[id]; return `<li><p>${esc(q ? q.q : s.text + " " + s.ask)}</p><p><strong>${esc(q ? q.a : s.o.find(o => o[1] === "b")[0])}</strong></p></li>`; }).join("")}</ul></section>`;
}
const hwComplete = st => hwCompleteFor(HW.task, st);
function hwCompleteFor(task, st){
  if (!st.learn || !hwImproveReady(st) || !st.s.improve) return false;
  if (task && hwNeedsSay(task) && !st.said) return false;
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
  const needed=D.requiredYears([task,...hwCanon(task,r).map(c=>D.hw[c])]);
  if(needed.some(y=>!D.yearOpen(y))) return requestGate(needed,()=>openHW(code,r));
  hwInit(task, r); HW.gone = uniq((r || []).map(D.normCode).filter(c => c && c !== code && !D.hw[c]));
  S.sess = null; ret = [];
  go(hwComplete(HW.st) && HW.st.fin ? "hwdone" : "hw", code);
}
function hwURL(code, r){ try { if (!code && !location.search && !location.hash) return; history.replaceState(history.state, "", location.pathname + (code ? "?hw=" + encodeURIComponent(code) + (r ? "&r=" + encodeURIComponent(r) : "") : "")); } catch(e){} }

/* Homework code entry (homepage, year picker and the "not found" page) */
function hwEntry(msg, title, quietBtn){
  return `<form class="card hwentry${title ? " first" : ""}" id="hwf" novalidate aria-labelledby="hwfh">
   <h2 id="hwfh">${title || "Got a homework code?"}</h2>
   <div class="hwrow"><label class="sr" for="hwcode">Homework or assignment code, for example 7A03 or 7A04-6J7D</label>
    <input id="hwcode" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" maxlength="16" placeholder="e.g. 7A03" aria-describedby="hwhint hwmsg">
    <button class="btn ${title && !quietBtn ? "gold" : "primary"}" type="submit">${title ? "Start homework" : "Open"}</button></div>
   <p id="hwmsg" class="hwmsg" role="alert">${msg || ""}</p>
   <p class="small muted" id="hwhint">Use the link in GO 4 Schools if you can. If you type the code, type all of it. Some have extra letters and numbers at the end, like <span style="white-space:nowrap">7A04-6J7D</span>.</p></form>`;
}
/* A code with a mistake never opens something else quietly */
const BADCODE = code => `That code isn't quite right, so nothing has been opened. Check every letter and number after ${esc(code)}, or use the link in GO 4 Schools. These endings never use A, B, E, I, L, O, S, U, Z, 0, 1, 2 or 5.`;
function hwLookupMessage(code){
  if (!code) return "Type the code from GO 4 Schools, for example 7A03.";
  if (D.hw[code]) return "";
  if (D.allCodes.includes(code)) return `Homework ${esc(code)} isn't on the website yet. Check the code in GO 4 Schools, or ask your teacher.`;
  return `We couldn't find homework “${esc(code)}”. Check the code in GO 4 Schools. Codes look like 7A03.`;
}
document.addEventListener("submit", e => {
  if (e.target.id !== "hwf") return;
  e.preventDefault();
  const as = D.readAssign($("#hwcode").value), code = as.code, msg = as.bad ? BADCODE(code) : hwLookupMessage(code);
  if (msg) { $("#hwmsg").innerHTML = msg; $("#hwcode").setAttribute("aria-invalid","true"); $("#hwcode").focus(); return; }
  hwURL(code, as.r.join(".")); openHW(code, as.r);
});

VIEWS.hwmissing = function(code){
  app.innerHTML = `<div class="wrap narrow"><section class="card pad"><h1 data-focus>Homework not found</h1>
   <p>${D.readAssign(code).bad ? BADCODE(D.readAssign(code).code) : hwLookupMessage(code)}</p><p class="muted small">You can still revise any topic from the home page.</p></section>
   ${hwEntry()}<div class="row" style="margin-top:12px"><button class="btn ghost" data-act="hwhome">${ic("home")}Go to the home page</button></div></div>`;
};

function hwBanner(task){
  if (!D.preview) return "";
  return `<p class="pvbanner" role="note">${ic("eye")}<span><strong>Staff preview.</strong> ${task && task.status !== "released" ? "This task is <strong>awaiting approval</strong> and is not on the pupil website." : "This is how pupils see the task."} Progress here is saved in this browser only.</span></p>`;
}

/* The homework page: what it is, how long it takes, one button for the next step, then the list of stages */
VIEWS.hw = function(){
  const task = HW.task, st = HW.st; if (!task) return go("home");
  const y = hwYear(task), keys = stageKeys(task, st), nx = nextStage(task, st), complete = hwComplete(st), ready = hwImproveReady(st), begun = hwBegun(st);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const stat = info => info.done ? {cls:"done", text:"Done" + (info.skipped ? `. ${info.skipped} skipped: you'll get another go in Improve` : "")} : info.started ? {cls:"doing", text:`${info.t} of ${info.n} done`} : {cls:"todo", text:""};
  const info = k => {
    if (k === "learn") return ["Read the key ideas.", st.learn ? {cls:"done", text:"Done"} : {cls:"todo", text:""}, st.learn ? "Read again" : "Start", true];
    if (k === "say") return ["Answer “Your task” in your own words.", st.said ? {cls:"done", text:"Done"} : {cls:"todo", text:""}, st.said ? "Undo" : "I've done this", true];
    if (k === "improve") {
      let s; if (!ready) s = {cls:"todo", text:"Opens when the other questions are done"}; else if (!st.s.improve) s = {cls:"todo", text:"Ready"};
      else if (!st.s.improve.length) s = {cls:"done", text:(st.read || []).length ? "Read the answers in your summary" : "Nothing to fix. Well done"};
      else { const left = st.s.improve.filter(x => !x.done && !x.aside).length; s = left ? {cls:stepInfo(st, "improve").started ? "doing" : "todo", text:`${left} to revisit`} : {cls:"done", text:"Done"}; }
      return [`Another go at anything you skip or get wrong. Up to ${A.RULES.improveMax} questions.`, s, s.cls === "done" ? (st.s.improve && st.s.improve.length ? "Look again" : "") : "Start", ready];
    }
    const i = stepInfo(st, k), d = {practise:`${plural(i.n, "question")} on this lesson, from memory.`, remember:`${plural(i.n, "question")} from earlier lessons.`, apply:`${plural(i.n, "made-up situation")} to think through.`}[k];
    return [d, stat(i), i.done ? "Look again" : i.started ? "Continue" : "Start", true];
  };
  const steps = keys.map((k, n) => { const [desc, s, btn, on] = info(k), cur = k === nx && !complete;
    return `<li class="hwstep ${s.cls}${cur ? " cur" : ""}"${cur ? ' aria-current="step"' : ""}><span class="hwn" aria-hidden="true">${s.cls === "done" ? ic("check") : n + 1}</span>
    <div class="hwst"><h3>${STAGE[k]}</h3><p class="small muted">${desc}</p>${s.text ? `<p class="hwstat small"><strong>${s.text}</strong></p>` : ""}</div>
    ${btn ? (k === "say" ? `<button class="btn ghost sm" data-act="hwsaid" aria-pressed="${st.said ? "true" : "false"}">${btn}</button>` : `<button class="btn ghost sm" data-act="hwstep" data-step="${k}" ${on ? "" : "disabled"} aria-label="${esc(btn + ": " + STAGE[k])}">${btn}</button>`) : ""}</li>`; });
  const doneN = keys.filter(k => stageDone(task, st, k)).length, n = keys.length, hard = pushList(task, st);
  const save = hwPrivate() ? "Not saved: finish in one go" : D.storageOK ? "Saved on this device" : "Not saved in this browser";
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}
   <section class="card hwhead" style="--c:${strandC(task.ko)}" aria-labelledby="hwt">
    <p class="eyebrow">Year ${y} homework · ${esc(D.assignCode(task.code, st.r) || task.code)}</p>
    <h1 id="hwt" data-focus>${esc(task.title)}</h1>
    <p class="stagrow">${uniq((task.secs || []).map(s => strandAt(task.ko, s)).concat((task.secs || []).length ? [] : [strandMain(task.ko)])).map(s => stag(s)).join("")}</p>
    <ul class="hwmeta"><li>${ic("clock")}${complete ? "Must-do stages finished" : begun ? `About ${Math.max(1, Math.round(timeLeft(task, st)))} minutes left` : timeText(task, st)}</li><li>${ic("list")}${doneN ? `${doneN} of ${n} stages done` : `${n} short stages`}</li><li>${ic(hwPrivate() || !D.storageOK ? "alert" : "device")}${save}</li></ul>
    ${task.must ? `<p class="hwmust"><strong>Your task:</strong> ${esc(task.must)}</p>` : ""}
    ${hwPrivate() ? `<div class="privatebox" role="note"><h2 id="pvh">Finish this one in one go</h2><p>This homework includes RSE, so your answers aren't saved. Allow about ${timeRange(task, st)[1]} minutes. Your answers are cleared if you close or refresh this page, press Lock now, change year or leave it for 15 minutes.</p></div>` : ""}
    ${D.storageOK || hwPrivate() ? "" : `<p class="warnbox" role="note">${ic("alert")}<span>This browser isn't saving progress, so keep this tab open until you finish.</span></p>`}
    ${complete ? `<button class="btn primary big" data-act="hwfinish">See my summary${ic("arrow")}</button>` : `<button class="btn primary big" data-act="hwnext">${begun ? "Continue: " + STAGE[nx] : "Start homework"}${ic("arrow")}</button>`}
   </section>
   ${st.dropped ? `<p class="card pad small warnbox" role="note">${ic("alert")}<span>${st.dropped === 1 ? "One question has" : st.dropped + " questions have"} been taken out of this homework since you started. Your other answers are kept.</span></p>` : ""}
   <section class="card pad" aria-labelledby="mdh">
    <div class="sec-h"><h2 id="mdh">Must do</h2><span class="chip">${doneN} of ${n} done</span></div>
    ${stageBar(task, st, complete ? "" : nx)}
    <ol class="hwsteps">${steps.join("")}</ol>
    <p class="small muted hwrev">${st.r.length ? `This homework includes review questions from ${st.r.map(esc).join(", ")}, chosen by your teacher.` : `No review questions were chosen for this homework. If GO 4 Schools shows a longer code or a link, use that instead: it includes the review questions your teacher picked.`}</p>
    ${(HW.gone || []).length ? `<p class="warnbox small" role="note">${ic("alert")}<span>Your teacher also chose questions from ${HW.gone.map(esc).join(", ")}. ${HW.gone.length === 1 ? "It isn't" : "They aren't"} on the website now, so those questions are left out. Everything else is here.</span></p>` : ""}
   </section>
   ${task.stretch ? `<details class="card pad push more" id="push"${complete || st.push ? " open" : ""}><summary>${ic("chev")}<span class="pt"><h2 id="pfh">Push further</h2></span><span class="chip">${st.pf ? "Optional: done" : "Optional"}</span></summary>
    <p class="small muted">Your homework is complete without this.</p><p>${esc(task.stretch.q)}</p>
    <label class="small" for="pfa">Jot down your ideas (not saved or sent anywhere)</label><textarea autocomplete="off" spellcheck="true" id="pfa" rows="3"></textarea>
    <div class="row"><button class="btn ghost sm" data-act="hwpush" aria-expanded="${st.push?"true":"false"}" aria-controls="pfm">${ic("eye")}${st.push ? "Hide the example answer" : "Show an example answer"}</button>${hard.length ? `<button class="btn ghost sm" data-act="hwharder">${ic("bolt")}Try ${hard.length === 1 ? "a harder question" : hard.length + " harder questions"}</button>` : ""}${listenBtn(sayKey(task.stretch.q))}</div>
    <div id="pfm" class="pfm" ${st.push ? "" : "hidden"}><p><strong>Example answer:</strong> ${esc(task.stretch.model)}</p>${(task.stretch.look||[]).length ? `<p class="small"><strong>A strong answer:</strong></p><ul class="notes">${task.stretch.look.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}<p class="small muted">Compare your ideas with the example. Yours can be different and still be good.</p></div>
   </details>` : ""}
   ${sharedBox(false)}
  </div>`;
};
const sharedBox = () => `<details class="card pad more shared"><summary>${ic("chev")}Using a shared device?</summary><p>${hwPrivate() ? "Nothing from this homework is saved on this device. When you've finished, press Lock now or close the page. Other homework and revision on this device may still be saved." : "This homework is saved on this device for up to 21 days: which questions you had, the options you chose, how sure you were, what you skipped and what was right. Typed answers aren't saved. When you've finished, remove your progress so the next person starts fresh."}</p><div class="row"><button class="btn ghost sm" data-act="hwrestart">Start again for another pupil</button><button class="btn ghost sm" data-act="hwclear">Remove this homework</button><button class="btn ghost sm" data-act="clearall">Remove everything from this device</button></div></details>`;

/* Optional: questions on this lesson that ask pupils to apply or explain. The same ones until they've been tried. */
function pushList(task, st){ if (!HW.push || HW.push.code !== task.code) HW.push = {code:task.code, list:A.push(task, new Set(firstPass(st).concat(st.s.improve || []).map(x => x.id).concat((task.alts || []))), 2)}; return HW.push.list; }
const stageTop = k => { const task = HW.task, st = HW.st, ks = stageKeys(task, st); return `<div class="qbar"><button class="qb" data-act="hwback" aria-label="See all the stages">${ic("x")}<span class="lbl">Stages</span></button><span class="t"><b>Stage ${ks.indexOf(k) + 1} of ${ks.length}: ${STAGE[k]}</b><small>${esc(task.code)}</small></span>${barTools}</div>${stageBar(task, st, k)}`; };
VIEWS.hwlearn = function(){
  const task = HW.task; if (!task) return go("home");
  const secs = (task.secs || []).map(s => D.sectionOf(task.ko, s)).filter(Boolean), nx = stageKeys(task, HW.st).find(k => k !== "learn" && !stageDone(task, HW.st, k));
  const text = (task.learn || []).map(b => (b.h ? b.h + ". " : "") + (b.p || []).join(" ") + " " + (b.b || []).join(". ")).join(" ");
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}${stageTop("learn")}
   <div class="phead"><h1 data-focus>Learn: ${esc(task.title)}</h1><p class="lead">Read the key ideas. You'll answer questions on them next.</p></div>
   <article class="card pad learn">${(task.learn || []).map(b => `<section class="learnb ${b.need ? "need" : b.extra ? "extra" : ""}">${b.need ? `<p class="eyebrow">Key learning: not on the organiser</p>` : b.extra ? `<p class="eyebrow">Extra notes: not on the organiser</p>` : ""}${b.h ? `<h2>${esc(b.h)}</h2>` : ""}${(b.p||[]).map(p => `<p>${esc(p)}</p>`).join("")}${(b.b||[]).length ? `<ul>${b.b.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>`).join("")}</article>
   <div class="row tight">${secs.map(s => `<button class="btn ghost sm" data-act="openko" data-t="${task.ko}" data-hl="${s.id}" data-force="1">${ic("book")}Organiser: ${esc(s.label)}</button>`).join("")}${listenBtn(sayKey(text), "Listen")}</div>
   <div class="next"><button class="btn primary" data-act="hwlearned">${nx ? `I've read this. Next: ${STAGE[nx]}` : "I've read this"}${ic("arrow")}</button></div>
  </div>`;
};
/* Some homework asks pupils to explain or compare. They do that out loud or on paper: nothing is marked, saved or sent. */
VIEWS.hwsay = function(){
  const task = HW.task; if (!task) return go("home");
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}${stageTop("say")}
   <section class="card qcard"><h1 class="qtext" data-focus>Explain it in your own words</h1><p class="scen">${esc(task.must)}</p>
   <p>Say it out loud, tell someone or write it on paper. You can also use this box. It isn't marked, saved or sent anywhere.</p>
   <label class="salabel" for="sayb">Your notes (not saved)</label><textarea autocomplete="off" spellcheck="true" id="sayb" rows="4"></textarea>
   <div class="next"><button class="btn primary" data-act="hwsaynext">I've done this${ic("arrow")}</button></div></section></div>`;
};
const INTRO = {practise:"Practise: answer from memory. It's fine to get some wrong.", remember:"Remember: these come from earlier lessons.", apply:"Apply: use what you know in a made-up situation.", improve:"Improve: another go at ideas you skipped or got wrong. This is the last part."};
/* Go straight to the next stage that needs doing */
function advance(){ if (hwComplete(HW.st)) return finishHW(); const k = nextStage(HW.task, HW.st); return k ? hwStartStep(k) : go("hw"); }

function hwStartStep(step){
  const st = HW.st, task = HW.task;
  if (step === "learn") return go("hwlearn");
  if (step === "say") return go("hwsay");
  if (step === "improve") {
    if (!hwImproveReady(st)) return toast("Finish the other steps first.");
    if (!st.s.improve) { hwBuildImprove(st); hwSave(); }
    if (!st.s.improve.length) { toast((st.read || []).length ? "The answers to read are in your summary." : "Nothing to fix. Well done."); return hwComplete(st) ? finishHW() : go("hw"); }
  }
  const items = st.s[step] || [];
  if (!items.length) return toast("There's nothing in this step.");
  const first = items.findIndex(x => !touched(x)), again = items.findIndex(x => x.skipped && !x.done);
  const pos = first >= 0 ? first : again >= 0 ? again : 0;
  if (again >= 0 && first < 0) { const x = items[again]; x.skipped = false; }
  S.sess = {mode:"hw", title:`${task.code} · ${STEP[step]}`, items, pos, extra:0, o:{}, hw:{code:task.code, step}, look:first < 0 && again < 0, introAt:pos, intro:first < 0 ? "" : items.some(touched) ? "" : INTRO[step]};
  go("quiz");
}
function hwStepEnd(){
  const ss = S.sess, st = HW.st, step = ss.hw.step;
  hwSave();
  if (["practise","remember","apply"].includes(step) && hwImproveReady(st) && !st.s.improve) { hwBuildImprove(st); hwSave(); }
  S.sess = null;
  if (hwComplete(st)) return finishHW();
  const nx = nextStage(HW.task, st);
  if (!nx || nx === step) return go("hw");
  hwStartStep(nx); say(`${STAGE[step]} finished. Next stage: ${STAGE[nx]}.`);
}
function finishHW(){
  const st = HW.st;
  if (!st.fin) {
    const s = hwStats(st), n = s.attempted + s.impDone;
    D.finishSession("hw", s.attempted ? s.right / s.attempted : 0, n);
    st.fin = 1; st.fd = D.today(); hwSave(); if (!hwPrivate()) { D.award("hw"); D.save(); }
  }
  S.sess = null; go("hwdone");
}
/* An optional note a pupil can copy. It is made in the browser, holds no name, question or answer, and says that nobody has checked it. */
function summaryText(task, s){ const d = new Date().toLocaleDateString("en-GB", {day:"numeric", month:"long", year:"numeric"}), name = hwName(task);
  return `Rawlins PSHCE homework ${task.code}${name ? ": " + name : ""}\nMust-do stages finished. Summary made on ${d}.\nQuestions attempted first time: ${s.attempted} of ${s.total}\nThis is the pupil's own record from their browser. It hasn't been checked by the school.`; }
VIEWS.hwdone = function(){
  const task = HW.task, st = HW.st; if (!task) return go("home");
  const s = hwStats(st), complete = hwComplete(st), t = D.byId[task.ko] || {}, priv = hwPrivate(), got = D.newAchievements(), self = firstPass(st).some(x => x.k === "q" && x.type === "sa" && x.done), hard = pushList(task, st).length;
  app.innerHTML = `<div class="wrap narrow">${hwBanner(task)}
   <section class="card done1 ${complete ? "yes" : ""}" aria-labelledby="hd1">${complete ? `<span class="bigtick">${ic("check")}</span>` : ""}<p class="eyebrow">Year ${hwYear(task)} homework · ${esc(D.assignCode(task.code, st.r) || task.code)}${complete && st.fd ? " · Finished on " + new Date(st.fd + "T12:00").toLocaleDateString("en-GB", {day:"numeric", month:"long"}) : ""}</p>
    <h1 id="hd1" data-focus>${complete ? "Homework complete" : "Nearly there"}</h1><p>${complete ? `You've finished everything you must do for <strong>${esc(task.title)}</strong>.` : `Some of <strong>${esc(task.title)}</strong> still needs an attempt.`}</p>
    ${complete ? `<p class="g4s"><strong>You've completed the compulsory activities.</strong> Return to <strong>GO 4 Schools</strong> and mark your homework as complete if that option is available. Be ready to revisit this knowledge in your next lesson.</p><p class="small muted">This website doesn't send anything to your teacher, and you don't need a screenshot.</p>` : `<button class="btn primary big" data-act="hwnext">Carry on${ic("arrow")}</button>`}
    ${got.map(a => `<p class="won"><span class="medal">${ic("star")}</span><span><strong>${a[1]}</strong><br><small>${a[3]}</small></span></p>`).join("")}
    ${complete ? `<div class="row"><button class="btn primary" data-act="hwhome">${ic("home")}Home</button>${task.stretch && !st.pf ? `<button class="btn ghost" data-act="hwtopush">Push further (optional)</button>` : ""}</div>` : ""}</section>
   <section class="card pad" aria-labelledby="hd2"><h2 id="hd2">What you did</h2><ul class="didlist">
    <li><b>${s.right} of ${s.attempted}</b> right first time${s.skippedFirst ? `, with ${s.skippedFirst} skipped` : ""}</li>
    ${s.impTotal ? `<li><b>${s.fixed} of ${s.impTotal}</b> right in Improve</li>` : ""}
    ${s.aside ? `<li><b>${s.aside}</b> set aside. That doesn't count against you.</li>` : ""}
    ${task.stretch ? `<li>Push further: <b>${st.pf ? "done" : "not tried"}</b>. It's optional${hard && !st.pf ? ", and it's there if you'd like a challenge" : ""}.</li>` : ""}</ul>
    <p class="small muted">${self ? "You marked your own typed answers, so this is a guide for you and not a test result. " : ""}${priv ? "Your results aren't saved. Your teacher can't see them." : "Your results stay on this device. Your teacher can't see them."}</p></section>
   ${modelAnswers(st)}
   <div class="row"><button class="btn ghost sm" data-act="openko" data-t="${task.ko}" data-hl="${(task.secs||[])[0]||""}" data-force="1">${ic("book")}Review the organiser</button><button class="btn ghost sm" data-act="hwback">${ic("list")}See the stages</button>${P().me ? `<button class="btn ghost sm" data-act="revise">${ic("repeat")}Revise something else</button>` : ""}</div>
   ${complete && !priv ? `<details class="card pad more"><summary>${ic("chev")}Copy a summary for yourself</summary><label class="small" for="sumtext">You don't need to send this to anyone. It has no questions, answers or name.</label><textarea id="sumtext" rows="6" readonly>${esc(summaryText(task, s))}</textarea><button class="btn ghost sm" data-act="hwcopy">${ic("copy")}Copy</button></details>` : ""}
   ${quiet(t) ? supportHTML("Want to talk to someone?") : ""}
   ${sharedBox(true)}
  </div>`;
};
ACT.hwtopush = () => { go("hw"); const p = $("#push"); if (p) { p.open = true; p.scrollIntoView({block:"start"}); p.querySelector("summary").focus({preventScroll:true}); } };

/* Simple RSE codes for Years 9–11. A classroom prompt, not identity verification.
   Nothing here stores a code or a grant on the pupil device between pages. */

const gateBar = document.createElement("div");
gateBar.className = "wrap gateBar";
gateBar.hidden = true; gateBar.setAttribute("role", "region"); gateBar.setAttribute("aria-label", "RSE unlocked");
app.before(gateBar);
let gatePending = null, gateLast = 0, gateTimer;
const gateLimit = 15*60*1000;
function renderGateBar(){
  const years = D.preview ? [] : D.unlockedYears();
  gateBar.hidden = !years.length;
  gateBar.innerHTML = years.length ? '<span>RSE open in this tab · Year '+years.join(", ")+'</span><button class="btn sm ghost" data-act="rselock">Lock now</button>' : '';
}
/* Locking stops speech, hides everything at once and reloads the page without its query, which is the only way
   to be sure the decrypted unit has gone from this tab's memory. Saved progress is untouched. */
function lockRSE(message, noReload){
  if (D.preview) return;   // staff preview shows every unit without a passphrase, under its warning banner
  const had = D.unlockedYears().length;
  D.lockCodes(); gatePending = null; clearTimeout(gateTimer); renderGateBar();
  if (!had) return;
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch(e){}
  for (const el of $$("dialog[open]")) el.close();
  if (hwPrivate()) { HW.task = null; HW.st = null; } S.sess = null;
  $("#ki").removeAttribute("src"); $("#kfoot").textContent = ""; app.innerHTML = "";
  if (noReload) return;
  try { sessionStorage.setItem("rawlins-pshce-lockmsg", message || "Locked."); } catch(e){}
  location.replace(location.pathname);
}
function expireGate(){
  if(D.preview || !D.unlockedYears().length) return false;
  if(Date.now()-gateLast >= gateLimit){lockRSE("RSE locked after 15 minutes of inactivity.");return true}
  return false;
}
function touchGate(){
  if(!D.unlockedYears().length || expireGate()) return;
  gateLast = Date.now(); clearTimeout(gateTimer);
  gateTimer = setTimeout(expireGate,gateLimit+10);
}
for(const ev of ["click","keydown","input","pointerdown","scroll"]) document.addEventListener(ev,touchGate,true);
document.addEventListener("visibilitychange",expireGate);
let wasOpen = false;
window.addEventListener("pagehide", () => { wasOpen = D.unlockedYears().length > 0; lockRSE("", true); });
window.addEventListener("pageshow", e => { if (e.persisted && wasOpen) location.replace(location.pathname); else expireGate(); });
try { const m = sessionStorage.getItem("rawlins-pshce-lockmsg"); if (m) { sessionStorage.removeItem("rawlins-pshce-lockmsg"); setTimeout(() => toast(m === "Locked." ? "RSE locked. Answers to RSE homework aren't saved. Your other progress is kept." : m), 300); } } catch(e){}
function codeLabel(t){
  if (!D.needsCode(t.id) || (P().me && t.year > P().me)) return "Unlocks in Year " + t.year;
  return D.unitReleased(t.id) ? "Teacher passphrase needed" : "Not released yet";
}
function unlockButton(t){
  return D.needsCode(t.id) && D.unitReleased(t.id) && (!P().me || t.year<=P().me) ?
    '<button class="btn sm primary" data-act="rseopen" data-y="'+t.year+'">Enter Year '+t.year+' passphrase</button>' : '';
}
function requestGate(years, next){
  const todo = [...new Set(years.filter(y=>y && !D.yearOpen(y)))];
  if(!todo.length) return next();
  gatePending = {todo, next};
  go("gate");
}
VIEWS.gate = function(){
  const y = gatePending.todo[0], unit = D.unitForYear(y), rel = D.unitReleased(unit);
  app.innerHTML = `<div class="wrap narrow"><section class="card pad gateBox" aria-labelledby="gateH">
    <p class="eyebrow">Year ${y} · Relationships and sex education</p>
    <h1 id="gateH" data-focus tabindex="-1">${rel ? "Enter your teacher's passphrase" : "Not available yet"}</h1>
    ${rel ? `<p>This part of PSHCE opens after your teacher has taught it. Type or paste the Year ${y} RSE passphrase your teacher gave you. It's a few short words. Capital letters, spaces and dashes don't matter.</p>
    <form id="rseForm" autocomplete="off" novalidate>
      <label for="rseInput">Year ${y} RSE passphrase</label>
      <div class="row gaterow"><input id="rseInput" type="password" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" inputmode="text" aria-describedby="gateHelp gateError" required>
      <button class="btn ghost" type="button" data-act="rseshow" aria-pressed="false" aria-controls="rseInput">Show</button></div>
      <p id="gateHelp" class="small muted">Example of the format: <span aria-hidden="true">river-lemon-cloud-maple-swan</span><span class="sr">five words with dashes between them</span>. This isn't a real passphrase.</p>
      <div class="row"><button class="btn primary" type="submit" id="rseGo">Unlock</button></div>
      <p id="gateError" role="alert" aria-live="assertive"></p>
    </form>` : `<p>Your teacher hasn't released the Year ${y} RSE resources on this website yet. You can carry on with the rest of PSHCE.</p>`}
    <p class="small muted">If you don't have the passphrase, or this isn't right for you, talk to your teacher. You can revise other PSHCE topics in the meantime. Unlocking works in this tab only. Select Lock now when you finish. Refreshing the page, ending your session or 15 minutes without using the page locks it again.</p>
    <div class="row"><button class="btn ghost" data-act="rsecancel">Back to PSHCE</button></div>
    </section>${supportHTML("Need help or support?")}</div>`;
};
ACT.rseshow = () => { const i = $("#rseInput"), b = $("[data-act=rseshow]"); if (!i) return; const show = i.type === "password"; i.type = show ? "text" : "password"; b.textContent = show ? "Hide" : "Show"; b.setAttribute("aria-pressed", show ? "true" : "false"); i.focus(); };
let gateBusy = false;
document.addEventListener("submit", async e => {
  if (e.target.id !== "rseForm") return;
  e.preventDefault();
  if (!gatePending || gateBusy) return;
  const input = $("#rseInput"), err = $("#gateError"), go_ = $("#rseGo"), y = gatePending.todo[0], phrase = input.value;
  if (!phrase.trim()) { err.textContent = "Type or paste the passphrase first."; input.focus(); return; }
  gateBusy = true; go_.disabled = true; go_.textContent = "Checking..."; err.textContent = "";
  let r; try { r = await D.enterCode(y, phrase); } finally { gateBusy = false; }
  if (!$("#rseInput")) return;
  input.value = ""; go_.disabled = false; go_.textContent = "Unlock";
  if (!r.ok) {
    err.textContent = r.nocrypto ? "This browser can't unlock RSE resources. Try another browser, such as Chrome, Edge, Safari or Firefox, or ask your teacher."
      : r.none ? "These resources haven't been released yet. Ask your teacher."
      : r.other ? `That's the Year ${r.other} RSE passphrase, not the Year ${y} one. Check which homework or unit you're opening.`
      : "That passphrase didn't work. Check the spelling of each word, or copy and paste it from your teacher's message. If it still doesn't work, ask your teacher.";
    input.setAttribute("aria-invalid", "true"); input.focus(); return;
  }
  const {todo, next} = gatePending; gatePending = null;
  gateLast = Date.now(); touchGate(); renderGateBar();
  requestGate(todo, next);
});
ACT.rselock=()=>lockRSE("RSE locked.");
ACT.vunit=d=>{ S.vb = {q:"", y:myYear(), show:false, t:d.t}; go("vocab"); };
ACT.vall=()=>{ S.vb.t = null; VIEWS.vocab(); };
ACT.rsecancel=()=>{gatePending=null;hwURL("");go(P().me?"home":"pick")};
ACT.rseopen=d=>requestGate([+d.y],()=>{
  ret = [["revise"]]; go(P().me ? "topic" : "pick", D.unitForYear(+d.y), "back");
  toast("Year "+d.y+" RSE unlocked in this tab. Select Lock now when you finish.");
});

/* On a phone, the bottom bar moves out of the way while someone is typing, and the box they are typing in stays in view */
document.addEventListener("focusin", e => { if (!/^(TEXTAREA|INPUT)$/.test(e.target.tagName) || /radio|checkbox/.test(e.target.type)) return; document.body.classList.add("typing"); setTimeout(() => { if (document.activeElement === e.target && !e.target.closest("dialog")) { const b = e.target.getBoundingClientRect(), h = window.visualViewport ? visualViewport.height : innerHeight; if (b.top < 0 || b.bottom > h) e.target.scrollIntoView({block:"center"}); } }, 350); });
document.addEventListener("focusout", () => document.body.classList.remove("typing"));

/* ---------- Start ---------- */
/* Links: ?hw=7A03 (optionally &r=7A01.7A02 for questions the teacher has already covered),
   ?ko=y7b&s=l3 to open an organiser section, and the pilot's homework.html?task=change|rights|information. */
const LEGACY = {change:"7A03", rights:"7A04", information:"7A05"};
function boot(){
  let q; try { q = new URLSearchParams(location.search || (location.hash || "").replace(/^#/, "?")); } catch(e){ q = new URLSearchParams(""); }
  const code = q.get("hw") || LEGACY[(q.get("task") || "").toLowerCase()] || "";
  if (code) { const as = D.readAssign(code); if (as.bad) return go("hwmissing", code); const r = (q.get("r") || "").split(/[.,\s]+/).map(D.normCode).filter(Boolean); return openHW(as.code, r.length ? r : as.r); }
  go(P().me ? "home" : "pick"); try { history.replaceState({v:S.view, a:null}, ""); } catch(e){}
  const ko = q.get("ko");
  if (ko && D.byId[ko]) openKO(ko, {mode:"view", hl:q.get("s") || null});
}
boot();
window.addEventListener("pagehide", () => { if (synth) synth.cancel(); });
})();
