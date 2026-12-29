/* Rawlins PSHCE: data registry, progress storage, spaced retrieval and short-answer marking.
   No network access: everything stays in this browser's local storage. */
(function(){
"use strict";
const PSHCE = window.PSHCE = {topics:[], byId:{}, q:{}, sections:{}, strands:{
  cit:{name:"Citizenship",short:"Citizenship"},
  lww:{name:"Living in the Wider World",short:"Wider world"},
  hw:{name:"Health & Wellbeing",short:"Health"},
  ri:{name:"Relationships & Identity",short:"Relationships"}
}};

/* ---------- Data registry (called by the files in data/) ---------- */
PSHCE.addSections = function(map){ Object.assign(PSHCE.sections, map); };
PSHCE.addTopic = function(t){
  const qs = t.questions || [], sc = t.scenarios || [];
  delete t.questions; delete t.scenarios;
  t.vocab = t.vocab || []; t.qAll = []; t.scAll = [];
  /* t.questions and t.scenarios only list items open to this pupil (see PSHCE.itemOpen).
     Homework reaches items directly by id, so a teacher's link still works. */
  Object.defineProperty(t, "questions", {get(){ return t.qAll.filter(PSHCE.itemOpen); }, enumerable:true});
  Object.defineProperty(t, "scenarios", {get(){ return t.scAll.filter(PSHCE.itemOpen); }, enumerable:true});
  PSHCE.topics.push(t); PSHCE.byId[t.id] = t;
  qs.forEach(q => PSHCE.addQuestion(t.id, q));
  sc.forEach(s => PSHCE.addScenario(t.id, s));
};
PSHCE.sc = {};
PSHCE.addQuestion = function(tid, q){ const t = PSHCE.byId[tid]; if (!t || PSHCE.q[q.id]) return; q.t = tid; PSHCE.q[q.id] = q; t.qAll.push(q); };
PSHCE.addScenario = function(tid, s){ const t = PSHCE.byId[tid]; if (!t || PSHCE.sc[s.id]) return; s.t = tid; PSHCE.sc[s.id] = s; t.scAll.push(s); };
/* Access levels (Release 3.1). Every item, keyword and organiser section has one of three levels:
   "ind" independent revision: open in all revision modes for pupils in that year or above;
   "dir" teacher-directed: opens in revision only after the pupil has opened a homework that covers it on this
         device (the homework itself, or an earlier task the teacher picked for its review questions);
   "sup" supervised classroom only: never shipped to the pupil site (STAFF_PACK/data/held.js).
   An item's level is the strictest of its own u, its topic's default and its organiser section's level, all set in
   data/access.js (generated from STAFF_PACK/data/access.json). x.hold keeps an item out while it is checked.
   The year a pupil picks is a preference, not a login: these rules decide what shows, not who someone is. */
PSHCE.access = {topicDefault:{}, sections:{}, withheld:{}, summaries:{}};
PSHCE.setAccess = function(a){ Object.assign(PSHCE.access, a || {}); };
const LV = {ind:0, dir:1, sup:2};
PSHCE.levelOf = function(tid, sid, own){
  let lv = own && LV[own] !== undefined ? own : "ind";
  [PSHCE.access.topicDefault[tid], (PSHCE.access.sections[tid] || {})[sid]].forEach(x => { if (x && LV[x] > LV[lv]) lv = x; });
  return lv;
};
/* Topics and sections a pupil has been taught, from homework opened on this device */
PSHCE.markTaught = function(codes){
  P.taught = P.taught || [];
  let ch = false;
  codes.forEach(c => { if (c && !P.taught.includes(c)) { P.taught.push(c); ch = true; } });
  if (ch) { P.taught = P.taught.slice(-200); PSHCE.save(); }
};
function taughtSets(){
  const secs = new Set(), ids = new Set();
  (P.taught || []).forEach(c => { const t = PSHCE.hw[c]; if (!t) return;
    (t.secs || []).forEach(s => secs.add(t.ko + ":" + s));
    (t.practise || []).forEach(p => ids.add(p[0])); (t.apply || []).forEach(i => ids.add(i)); (t.alts || []).forEach(i => ids.add(i)); });
  return {secs, ids};
}
PSHCE.isTaught = function(tid, sid, id){ const T = taughtSets(); return T.secs.has(tid + ":" + sid) || (id && T.ids.has(id)); };
PSHCE.itemOpen = function(x){
  if (!x || x.hold) return false;
  const t = PSHCE.byId[x.t], lv = PSHCE.levelOf(x.t, x.s, x.u);
  if (lv === "sup") return false;
  if (lv === "dir") {
    if (t && P && P.me && t.year > P.me) return false;
    return PSHCE.isTaught(x.t, x.s, x.id);
  }
  return true;
};
/* Keywords: [term, definition, section, optional level or "hold"] */
PSHCE.vocabOf = function(t){
  return (t.vocab || []).filter(v => {
    if (v[3] === "hold") return false;
    const lv = PSHCE.levelOf(t.id, v[2], v[3]);
    if (lv === "sup") return false;
    if (lv === "dir") return !(P.me && t.year > P.me) && PSHCE.isTaught(t.id, v[2]);
    return true;
  });
};
/* Organisers withheld from the pupil site while a section is reviewed. The staff pack keeps every original. */
PSHCE.withheld = tid => (PSHCE.access.withheld || {})[tid] || "";
PSHCE.sectionShown = (tid, sid) => PSHCE.levelOf(tid, sid) !== "sup";

/* ---------- Homework tasks (data/homework.js) ---------- */
PSHCE.hw = {}; PSHCE.allCodes = [];
PSHCE.setCodes = function(list){ PSHCE.allCodes = list.slice(); };
PSHCE.addHomework = function(task){
  if (!task || !task.code) return;
  if (!PSHCE.preview && task.status !== "released") return;   // only released tasks reach pupils
  (task.questions || []).forEach(q => PSHCE.addQuestion(q.t, q));
  (task.scenarios || []).forEach(s => PSHCE.addScenario(s.t, s));
  PSHCE.hw[task.code] = task;
};
PSHCE.normCode = c => String(c || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
PSHCE.sectionOf = function(tid, sid){
  const list = PSHCE.sections[tid] || [];
  const s = list.find(x => x[0] === sid);
  return s ? {id:s[0], label:s[1], x:s[2], y:s[3], w:s[4], h:s[5], strand:s[6]} : null;
};
PSHCE.strandOf = function(q){
  const s = PSHCE.sectionOf(q.t, q.s);
  return (q.st) || (s && s.strand) || PSHCE.byId[q.t].strand;
};

/* ---------- Dates ---------- */
const DAY = 864e5;
const pad = n => String(n).padStart(2,"0");
const dkey = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
PSHCE.today = () => dkey(new Date());
PSHCE.monday = (off=0) => { const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-(d.getDay()+6)%7-7*off); return dkey(d); };
PSHCE.addDays = (n) => { const d=new Date(); d.setHours(4,0,0,0); d.setDate(d.getDate()+n); return d.getTime(); };

/* ---------- Storage ---------- */
/* The staff preview sets window.PSHCE_NS so its progress never mixes with the pupil site's. */
const NS = (typeof window !== "undefined" && window.PSHCE_NS) || "";
const KEY = "rawlins-pshce-v2" + NS, SKEY = "rawlins-pshce-settings" + NS, HWKEY = "rawlins-pshce-hw" + NS;
const blank = () => ({v:2, me:0, topics:[], mode:"mix", len:10, q:{}, w:[], wk:{}, act:{}, best:{}, fc:{}, wc:{}, goal:2, seen:[]});
/* Storage can be blocked (private browsing, school policy). The site keeps working in memory if so. */
const STORE = (function(){ try { const k = "rawlins-test"; localStorage.setItem(k,"1"); localStorage.removeItem(k); return localStorage; } catch(e){ return null; } })();
PSHCE.storageOK = !!STORE;
function load(k){ try { return STORE ? JSON.parse(STORE.getItem(k) || "null") : null; } catch(e){ return null; } }
function save(k,v){ try { if (!STORE) return false; STORE.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } }
function remove(k){ try { if (STORE) STORE.removeItem(k); } catch(e){} }
PSHCE.load = load; PSHCE.store = save; PSHCE.remove = remove;
let P = load(KEY);
if (!P || P.v !== 2) {
  P = blank();
  /* Bring across progress from the earlier version of the site, where it exists. */
  const old = load("pshce-progress-v1"), oldS = load("pshce-quiz-v1");
  if (oldS) { P.me = oldS.me || 0; P.mode = oldS.mode || "mix"; P.oldTopics = oldS.topics || []; }
  if (old && old.q) {
    P.w = old.w || [];
    const weekAgo = dkey(new Date(Date.now()-7*DAY));
    P.legacy = old.q;   // mapped onto question IDs once the bank has loaded
    P.legacyDay = weekAgo;
  }
}
PSHCE.P = () => P;
PSHCE.save = () => save(KEY, P);
PSHCE.settings = Object.assign({text:"std", contrast:"std", theme:"auto", motion:"auto", voice:true}, load(SKEY) || {});
PSHCE.saveSettings = () => save(SKEY, PSHCE.settings);
PSHCE.clearProgress = function(){
  const keepMe = P.me;
  P = blank(); P.me = keepMe;
  remove("pshce-progress-v1"); remove("pshce-quiz-v1"); remove(HWKEY);
  PSHCE.save();
};
/* Homework progress: which steps are done and which answers were right. Never the text of an answer.
   Each task is kept for 21 days after it was last opened, then removed. */
PSHCE.hwGet = function(code){
  const all = load(HWKEY) || {}, now = Date.now();
  let changed = false;
  Object.keys(all).forEach(k => { if (!all[k] || now - (all[k].t||0) > 21*DAY) { delete all[k]; changed = true; } });
  if (changed) save(HWKEY, all);
  return all[code] || null;
};
PSHCE.hwPut = function(code, st){ const all = load(HWKEY) || {}; st.t = Date.now(); all[code] = st; return save(HWKEY, all); };
PSHCE.hwDel = function(code){ const all = load(HWKEY) || {}; delete all[code]; if (Object.keys(all).length) save(HWKEY, all); else remove(HWKEY); };
/* Removes everything this site stores on the device, including settings and the year group. For shared devices. */
PSHCE.clearAll = function(){
  [KEY, SKEY, HWKEY, "pshce-progress-v1", "pshce-quiz-v1"].forEach(remove);
  /* Only this site's own keys: other pages on the same school domain may use session storage too */
  try { Object.keys(sessionStorage).filter(k => /^(rawlins-pshce|pshce-)/.test(k)).forEach(k => sessionStorage.removeItem(k)); } catch(e){}
  P = blank(); PSHCE.settings = {text:"std", contrast:"std", theme:"auto", motion:"auto", voice:true};
};
/* Called by app.js after all data files have loaded. Old progress used "topic:index"; IDs keep the same order. */
PSHCE.finishLoad = function(){
  if (P.legacy) {
    Object.keys(P.legacy).forEach(k => {
      const [t,i] = k.split(":"), id = t + "-" + pad(+i+1), q = PSHCE.q[id];
      if (!q || P.q[id]) return;
      const ok = P.legacy[k] === 1;
      P.q[id] = ok ? {a:1, days:[P.legacyDay], ok:true, due:PSHCE.addDays(0), wrong:{}, h:[]} : {a:1, days:[], ok:false, due:Date.now(), wrong:{}, h:[]};
    });
    if (P.oldTopics) P.topics = P.oldTopics.filter(id => PSHCE.byId[id]);
    delete P.legacy; delete P.legacyDay; delete P.oldTopics;
    PSHCE.save();
  }
  P.topics = (P.topics||[]).filter(id => PSHCE.byId[id]);
  /* Privacy clean-up. Earlier versions kept the text of wrong answers, which could include typed short answers.
     Keep only which multiple-choice option was chosen (w0, w1 or w2) and drop everything else. */
  if (P.clean !== 3) {
    Object.keys(P.q).forEach(id => {
      const r = P.q[id], q = PSHCE.q[id], keep = {};
      Object.keys(r.wrong || {}).forEach(k => {
        let key = /^w[0-2]$/.test(k) ? k : null;
        if (!key && q && Array.isArray(q.w)) { const i = q.w.indexOf(k); if (i >= 0) key = "w" + i; }
        if (key) keep[key] = (keep[key]||0) + r.wrong[k];
      });
      r.wrong = keep;
      if (Array.isArray(r.h)) r.h = r.h.map(x => [x[0], x[1], x[2]]);
    });
    P.clean = 3; PSHCE.save();
  }
};

/* ---------- Access: RSE for older years is locked ---------- */
PSHCE.locked = id => { const t = PSHCE.byId[id]; return !!(t && t.rse && P.me && t.year > P.me); };
PSHCE.open = id => !!PSHCE.byId[id] && !PSHCE.locked(id);
PSHCE.openTopics = () => PSHCE.topics.filter(t => PSHCE.open(t.id));

/* ---------- Spaced retrieval ----------
 Each question keeps: a attempts, days (distinct days recalled correctly since the last mistake),
 ok (last answer right), conf (last confidence), due (timestamp), wrong {chosen wrong option: count}, h history.
 Incorrect -> due now (and repeated later in the same session). Correct on a new day -> next gap 1, 3, 7, 21, 42 days.
 Repeating a question on the same day can't move it on. A correct guess doesn't count as a recall. */
const GAPS = [0,1,3,7,21,42];
PSHCE.rec = id => P.q[id];
PSHCE.stage = function(id){
  const r = P.q[id];
  if (!r || !r.a) return "new";
  if (!r.ok) return "learning";
  if ((r.days||[]).length >= 3) return "secure";
  if ((r.days||[]).length >= 1) return "reviewing";
  return "learning";
};
PSHCE.isDue = id => { const r = P.q[id]; return !!r && r.a > 0 && r.due <= Date.now(); };
PSHCE.record = function(id, ok, conf, given){
  const r = P.q[id] || (P.q[id] = {a:0, days:[], ok:false, due:0, wrong:{}, h:[]});
  const before = PSHCE.stage(id), today = PSHCE.today();
  r.a++; r.conf = conf || ""; r.last = today;
  r.h.push([Date.now(), ok?1:0, conf||""]); if (r.h.length > 12) r.h.shift();
  if (!ok) {
    r.ok = false; r.days = []; r.due = Date.now();
    /* Only the key of a multiple-choice option is kept (w0, w1, w2). Typed answers are never stored. */
    if (/^w[0-2]$/.test(given || "")) { r.wrong[given] = (r.wrong[given]||0) + 1; }
    if (conf === "sure") r.cw = (r.cw||0) + 1;   // confident but wrong
  } else if (conf === "guess") {
    r.ok = true; r.gc = (r.gc||0) + 1; r.due = PSHCE.addDays(1);   // a lucky guess isn't a recall
  } else {
    r.ok = true;
    if (!r.days.includes(today)) r.days.push(today);
    const n = Math.min(r.days.length, 5);
    const gap = conf === "unsure" ? GAPS[Math.max(1, n-1)] : GAPS[n];
    r.due = PSHCE.addDays(gap);
    if (conf === "unsure") r.uc = (r.uc||0) + 1;
  }
  P.act[today] = (P.act[today]||0) + 1;
  const wk = PSHCE.monday(0); P.wk[wk] = P.wk[wk] || {s:0, n:0}; P.wk[wk].n++;
  PSHCE.save();
  return {before, after: PSHCE.stage(id)};
};
/* Revision priority: confident and wrong > wrong / guessed right > unsure right > due > the rest. */
PSHCE.priority = function(id){
  const r = P.q[id]; if (!r || !r.a) return 0;
  let p = 0;
  if (!r.ok) p += (r.conf === "sure" ? 6 : 4);
  else if (r.conf === "guess") p += 4;
  else if (r.conf === "unsure") p += 2;
  if (Object.values(r.wrong||{}).some(c => c >= 2)) p += 1.5;     // the same wrong answer more than once
  if (PSHCE.isDue(id)) p += 1;
  const m = PSHCE.topicMastery(PSHCE.q[id].t); if (m.pct < .4) p += .5;
  return p;
};
PSHCE.topicMastery = function(tid){
  const qs = PSHCE.byId[tid].questions, c = {new:0, learning:0, reviewing:0, secure:0};
  qs.forEach(q => c[PSHCE.stage(q.id)]++);
  const pct = (c.secure + c.reviewing*.5) / qs.length;
  return Object.assign(c, {total: qs.length, pct, done: c.secure === qs.length});
};
PSHCE.totals = function(){
  let attempted=0, secure=0, due=0;
  PSHCE.openTopics().forEach(t => t.questions.forEach(q => {
    const r = P.q[q.id]; if (r && r.a) attempted++;
    if (PSHCE.stage(q.id) === "secure") secure++;
    if (PSHCE.isDue(q.id)) due++;
  }));
  return {attempted, secure, due};
};
PSHCE.streak = function(){ let k = P.w.includes(PSHCE.monday(0)) ? 0 : 1, n = 0; while (P.w.includes(PSHCE.monday(k+n))) n++; return n; };
PSHCE.finishSession = function(mode, pct, n, complete){
  const w = PSHCE.monday(0);
  if (!n) return {best:false};   // nothing attempted: no streak, no session, no personal best
  if (complete === undefined) complete = true;
  if (!P.w.includes(w)) P.w.push(w); P.w = P.w.slice(-80);
  P.wk[w] = P.wk[w] || {s:0, n:0}; P.wk[w].s++;
  let best = false;
  /* Personal bests and the weekly challenge only count a full attempt, so one right answer and nine skips can't
     count as 100%. pct here is correct answers out of all questions that had to be answered. */
  if (complete && n >= 5) { const b = P.best[mode]; if (b === undefined || pct > b) { if (b !== undefined) best = true; P.best[mode] = pct; } }
  if (mode === "weekly" && complete) P.wc[w] = Math.max(P.wc[w]||0, pct);
  PSHCE.save();
  return {best};
};
PSHCE.MILESTONES = [10,25,50,100,150,200];
PSHCE.newMilestones = function(){
  const s = PSHCE.totals().secure, out = [];
  PSHCE.MILESTONES.forEach(m => { const key = "s"+m; if (s >= m && !P.seen.includes(key)) { P.seen.push(key); out.push(m+" questions secure"); } });
  PSHCE.openTopics().forEach(t => { const key = "t"+t.id; if (PSHCE.topicMastery(t.id).done && !P.seen.includes(key)) { P.seen.push(key); out.push(t.title+" fully secure"); } });
  if (out.length) PSHCE.save();
  return out;
};

/* ---------- Short-answer marking ----------
 Question fields used: a (model answer), alt (other full answers), k [[label, pattern], ...] key ideas,
 bad [[pattern, why], ...] reversed meanings and misconceptions.
 Steps: tidy the text, correct small spelling slips against words the answer expects, look for each key idea,
 look for contradictions (bad patterns, or a key idea preceded by "not"), then choose one of three outcomes. */
const NEG = /^(not|never|no|isn't|isnt|doesn't|doesnt|don't|dont|aren't|arent|can't|cant|cannot|won't|wont|without)$/;
function tokens(text){
  const out = []; const re = /\d[\d,]*\d|[a-z0-9'’]+|[.,;]/gi; let m;
  while ((m = re.exec(text))) out.push({o:m[0], s:m.index, e:m.index+m[0].length, w:m[0].toLowerCase().replace(/’/g,"'")});
  return out;
}
function lev(a,b){
  if (Math.abs(a.length-b.length) > 2) return 9;
  const d = Array.from({length:a.length+1}, (_,i) => [i]);
  for (let j=1;j<=b.length;j++) d[0][j]=j;
  for (let i=1;i<=a.length;i++) for (let j=1;j<=b.length;j++)
    d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1), (i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) ? d[i-2][j-2]+1 : 99);
  return d[a.length][b.length];
}
function expected(q){
  const words = new Set();
  const add = s => (String(s).toLowerCase().match(/[a-z]{4,}/g) || []).forEach(w => words.add(w));
  add(q.a); (q.alt||[]).forEach(add); (q.k||[]).forEach(k => add(k[1].replace(/\\[a-z]/g," ")));
  return [...words];
}
function fixSpelling(tok, dict){
  const w = tok.w; if (w.length < 4 || /\d/.test(w)) return w;
  if (dict.some(d => w.startsWith(d) || d === w)) return w;
  let best = null, bestD = 9;
  for (const d of dict) {
    const lim = d.length >= 7 ? 2 : 1;
    const cand = w.length > d.length + 2 ? w.slice(0, d.length) : w;   // the word may be a stem, e.g. "discriminat"
    // never "correct" a word into its opposite, such as legal into illegal or fair into unfair
    if (/^(il|un|in|im|ir|dis|non)/.test(d) && d.replace(/^(il|un|in|im|ir|dis|non)/, "") === cand.replace(/^(il|un|in|im|ir|dis|non)/, "") && d !== cand) continue;
    if (/^(il|un|in|im|ir|dis|non)/.test(cand) && cand.replace(/^(il|un|in|im|ir|dis|non)/, "") === d) continue;
    const dist = lev(cand, d);
    if (dist <= lim && dist < bestD) { best = d + (cand.length < w.length ? w.slice(cand.length) : ""); bestD = dist; }
  }
  return best || w;
}
PSHCE.mark = function(q, text){
  const toks = tokens(text || ""), dict = expected(q);
  let str = "", spans = [], fixed = [];
  toks.forEach(t => { let c = fixSpelling(t, dict); if (/^(and|but|whereas|while|however|whilst)$/.test(c)) c = "; " + c; if (c !== t.w) fixed.push([t.o, c]); spans.push([str.length, str.length + c.length, t]); str += c + " "; });
  str = str.trim();
  const norm = s => String(s).toLowerCase().replace(/’/g,"'").replace(/[^a-z0-9' ]+/g," ").replace(/\s+/g," ").trim();
  const hit = [], miss = [], marks = [], problems = [];
  const markRange = (a,b) => spans.forEach(([s,e,t]) => { if (e > a && s < b) marks.push([t.s, t.e]); });
  if ([q.a].concat(q.alt||[]).some(x => norm(x) === norm(text))) return {cat:"correct", hit:(q.k||[]).map(k=>k[0]), miss:[], marks:[[0,(text||"").length]], problems:[], fixed:[]};
  (q.k||[]).forEach(([label, pat]) => {
    let re; try { re = new RegExp(pat, "gi"); } catch(e) { return; }
    const m = re.exec(str);
    if (!m) { miss.push(label); return; }
    // "not" just before a key idea usually flips its meaning, unless the key idea is itself about "no"/"not"
    const before = str.slice(0, m.index).trim().split(/\s+/).slice(-3);
    const negatable = !/\\bno|not|never|myth/.test(pat);
    if (negatable && before.some(w => NEG.test(w)) && !tokens(q.a).some(t => NEG.test(t.w))) {
      problems.push("Your answer seems to say the opposite of “" + label + "”."); markRange(m.index, m.index + m[0].length); return;
    }
    hit.push(label); markRange(m.index, m.index + m[0].length);
  });
  (q.bad||[]).forEach(([pat, why]) => { try { if (new RegExp(pat, "i").test(str)) problems.push(why || "Part of your answer doesn't match the model answer."); } catch(e){} });
  let cat;
  const words = str.split(/\s+/).filter(Boolean).length;
  if (problems.length) cat = "compare";
  else if (!miss.length && hit.length) cat = "correct";
  else if (hit.length && hit.length >= Math.ceil((q.k||[]).length / 2)) cat = "partial";
  else if (hit.length) cat = "partial";
  else cat = "compare";
  if (cat === "correct" && words > 60) cat = "partial";   // very long answers may contain extra, wrong ideas: ask the pupil to check
  return {cat, hit, miss, marks, problems, fixed};
};
})();
