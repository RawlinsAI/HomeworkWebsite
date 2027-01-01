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

/* The strand each topic, or one of its sections, is shown under. It follows the school's curriculum overview. For display only: the strand stored with each
   question, its ID and the adaptive engine aren't touched. Used by the pupil site and the staff tools (moved here from app.js in Release 3.8). */
PSHCE.SHOWN = {
  y7f:{"":"lww", pu:"hw", cb:"hw", be:"hw", hy:"hw", ge:"hw"}, y7s:{"":"cit"}, y8i:{"":"lww", pa:"hw", hl:"hw", sl:"hw", st:"hw", dh:"hw", bp:"hw"}, y9d:{"":"cit"}, y9e:{"":"lww"},
  y9s:{"":"hw", mf:"cit", gg:"cit"}, y10x:{"":"lww", l4:"cit", l5:"cit"}, y10f:{"":"cit"}, y11c:{"":"lww", es:"hw", db:"hw", rv:"hw"}
};
PSHCE.strandMain = tid => (PSHCE.SHOWN[tid] || {})[""] || (PSHCE.byId[tid] || {}).strand;
PSHCE.strandAt = (tid, sid) => (PSHCE.SHOWN[tid] || {})[sid] || PSHCE.strandMain(tid);
PSHCE.strandsFor = tid => [...new Set([PSHCE.strandMain(tid), ...Object.values(PSHCE.SHOWN[tid] || {})])];
PSHCE.taskStrands = task => !task.ko ? ["cit"] : [...new Set((task.secs || []).length ? task.secs.map(s => PSHCE.strandAt(task.ko, s)) : [PSHCE.strandMain(task.ko)])];

/* ---------- Data registry (called by the files in data/) ---------- */
PSHCE.addSections = function(map){ Object.assign(PSHCE.sections, map); };
PSHCE.addTopic = function(t){
  /* A full protected unit replaces its locked placeholder in place (after decryption, or in the staff pack) */
  const prev = PSHCE.byId[t.id], at = prev && prev.locked ? PSHCE.topics.indexOf(prev) : -1;
  if (prev && !prev.locked) return;
  if (at >= 0) { PSHCE.topics.splice(at, 1); delete PSHCE.byId[t.id]; t.protected = true; }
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
  if (at >= 0) { PSHCE.topics.pop(); PSHCE.topics.splice(at, 0, t); if (PSHCE.units && PSHCE.units[t.id]) PSHCE.units[t.id].open = true; }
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
  codes.forEach(c => { if (c && !P.taught.includes(c) && !((PSHCE.byId[(PSHCE.hw[c] || {}).ko] || {}).protected)) { P.taught.push(c); ch = true; } });   // protected homework isn't noted: its unit has a passphrase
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
/* Protected units (Release 3.3): Year 9, 10 and 11 RSE.
   The pupil files hold only a locked placeholder for each unit and, once the subject lead has released something,
   an encrypted file (data/locked/<unit>.js). A teacher-issued passphrase decrypts it in this tab's memory using the
   browser's own Web Crypto API (PBKDF2-SHA-256, then AES-GCM). Nothing decrypted, and no passphrase, is ever saved:
   locking reloads the page, which clears it. A shared passphrase does not identify a pupil and can be passed on. */
PSHCE.units = {};
const unitOf = tid => PSHCE.units[tid] ? tid : null;
PSHCE.addLockedTopic = function(stub){
  PSHCE.addTopic(Object.assign({vocab:[], questions:[], scenarios:[]}, stub, {locked:true, protected:true}));
  PSHCE.units[stub.id] = Object.assign(PSHCE.units[stub.id] || {}, {year:stub.year, open:false});
};
PSHCE.addLockedUnit = function(pack){
  if (!pack || pack.format !== "rawlins-locked-unit" || pack.v !== 1) return;
  PSHCE.units[pack.unit] = Object.assign(PSHCE.units[pack.unit] || {open:false}, {year:pack.year, pack});
};
PSHCE.unitForYear = y => Object.keys(PSHCE.units).find(u => PSHCE.units[u].year === +y) || null;
PSHCE.unitReleased = u => !!(PSHCE.units[u] && PSHCE.units[u].pack);
PSHCE.needsCode = tid => !!unitOf(tid) && !PSHCE.units[tid].open;
PSHCE.yearOpen = y => { const u = PSHCE.unitForYear(y); return !u || PSHCE.units[u].open; };
PSHCE.unlockedYears = () => Object.values(PSHCE.units).filter(u => u.open).map(u => u.year).sort((a,b) => a - b);
PSHCE.codeYear = tid => unitOf(tid) ? PSHCE.units[tid].year : 0;
PSHCE.lockCodes = () => { Object.values(PSHCE.units).forEach(u => u.open = false); PSHCE.hwForget(); };
PSHCE.requiredYears = tasks => [...new Set(tasks.filter(Boolean).flatMap(t => {
  const ids = [...(t.practise || []).map(p => p[0]), ...(t.apply || []), ...(t.alts || [])];
  return [t.locked ? PSHCE.codeYear(t.locked) : PSHCE.codeYear(t.ko), ...ids.map(id => PSHCE.codeYear((PSHCE.q[id] || PSHCE.sc[id] || {}).t))];
}).filter(Boolean))].sort((a,b) => a - b);
const canonPhrase = p => String(p || "").normalize("NFKC").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-+|-+$/g, "");
const unb64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
async function decryptPack(pack, phrase){
  const c = window.crypto && window.crypto.subtle;
  if (!c) throw new Error("nocrypto");
  const base = await c.importKey("raw", new TextEncoder().encode(canonPhrase(phrase)), "PBKDF2", false, ["deriveKey"]);
  const key = await c.deriveKey({name:"PBKDF2", hash:"SHA-256", salt:unb64(pack.kdf.salt), iterations:pack.kdf.iterations}, base, {name:"AES-GCM", length:256}, false, ["decrypt"]);
  const aad = new TextEncoder().encode("rawlins-pshce|v1|" + pack.unit + "|" + pack.release);
  const pt = await c.decrypt({name:"AES-GCM", iv:unb64(pack.cipher.iv), additionalData:aad, tagLength:pack.cipher.tagLength || 128}, key, unb64(pack.data));
  return JSON.parse(new TextDecoder().decode(pt));
}
function installUnit(unit, d){
  PSHCE.sections[unit] = d.sections || [];
  PSHCE.addTopic(d.topic);
  PSHCE.access.unitImages = PSHCE.access.unitImages || {};
  if (d.organiser) { PSHCE.access.unitImages[unit] = d.organiser; delete PSHCE.access.withheld[unit]; } else PSHCE.access.withheld[unit] = 1;
  PSHCE.access.summaries[unit] = d.summaries || {};
  (d.tasks || []).forEach(task => { delete PSHCE.hw[task.code]; PSHCE.addHomework(task); });
  if (PSHCE.addMap) { PSHCE.addMap(d.adapt); PSHCE.adapt.setCore(); }
  PSHCE.units[unit].open = true;
}
/* Returns {ok:true}, {ok:false, other:<year it belongs to>}, {ok:false, none:true} or {ok:false, nocrypto:true} */
PSHCE.enterCode = async function(year, phrase){
  const unit = PSHCE.unitForYear(year);
  if (!unit || !PSHCE.unitReleased(unit)) return {ok:false, none:true};
  if (canonPhrase(phrase).length < 3) return {ok:false};
  try { installUnit(unit, await decryptPack(PSHCE.units[unit].pack, phrase)); return {ok:true}; }
  catch(e){ if (e && e.message === "nocrypto") return {ok:false, nocrypto:true}; }
  /* Wrong unit? Check the others, but don't open them */
  for (const u of Object.keys(PSHCE.units)) {
    if (u === unit || !PSHCE.unitReleased(u)) continue;
    try { await decryptPack(PSHCE.units[u].pack, phrase); return {ok:false, other:PSHCE.units[u].year}; } catch(e){}
  }
  return {ok:false};
};
PSHCE.koSrc = tid => ((PSHCE.access.unitImages || {})[tid]) || ("ko/" + tid + ".webp");

PSHCE.itemOpen = function(x){
  if (!x || x.hold || PSHCE.needsCode(x.t)) return false;
  const pt = PSHCE.byId[x.t];
  /* In an unlocked protected unit, the file only holds what the subject lead approved: the passphrase is the
     teacher's go-ahead, so the device-based "taught" check isn't used. Supervised material is never in the file. */
  if (pt && pt.protected) return PSHCE.levelOf(x.t, x.s, x.u) !== "sup" && !(P && P.me && pt.year > P.me);
  const t = PSHCE.byId[x.t], lv = PSHCE.levelOf(x.t, x.s, x.u);
  if (lv === "sup") return false;
  if (t && P && P.me && t.year > P.me) return false;   // Release 3.5: no questions from later years in any revision mode
  if (lv === "dir") return PSHCE.isTaught(x.t, x.s, x.id);
  return true;
};
/* ---------- The one eligibility check (Release 3.5) ----------
   Every adaptive choice asks this first: questions, scenarios, alternatives, follow-ups, prerequisites, mix-ups and fallbacks. A link between two
   questions is never permission to use the second one. ctx says what the question is for:
   {use:"general"}            any mixed or topic revision. Never a protected unit, even when it is unlocked, and never a later year.
   {use:"unit", unit}         revision inside one protected unit that is unlocked in this tab. Nothing from any other topic.
   {use:"homework", task, ids} inside a homework. ids: what the teacher or the task set. Anything else must be open, from the task's year or earlier,
                              and from the same protected unit if it is protected.
   Unreleased, held and classroom-only questions are never in the pupil files, so they can't be found. They are refused here as well. */
PSHCE.eligible = function(x, ctx){
  const q = typeof x === "string" ? (PSHCE.q[x] || PSHCE.sc[x]) : x, t = q && PSHCE.byId[q.t], c = ctx || {};
  if (!t || q.hold || PSHCE.needsCode(q.t) || PSHCE.levelOf(q.t, q.s, q.u) === "sup") return false;
  if (c.use === "unit") return q.t === c.unit && !!t.protected && PSHCE.itemOpen(q);
  if (c.use === "homework") {
    if (!c.task) return false;
    const y = c.task.year || (PSHCE.byId[c.task.ko] || {}).year || 0;
    if (t.year > y || (t.protected && q.t !== c.task.ko && !(c.ids && c.ids.has(q.id)))) return false;
    return !!(c.ids && c.ids.has(q.id)) || PSHCE.itemOpen(q);
  }
  return c.use === "general" && !!(P && P.me) && !t.protected && t.year <= P.me && !PSHCE.locked(q.t) && PSHCE.itemOpen(q);
};
/* The same limits without a pupil: could the first question ever lead to the second? Used by the staff tools to check the question map. */
PSHCE.canFollow = (a, b) => b.level !== "sup" && !b.held && b.year <= a.year && (!b.protected || b.unit === a.unit);
/* Keywords: [term, definition, section, optional level or "hold"] */
PSHCE.vocabOf = function(t){
  if(PSHCE.needsCode(t.id)) return [];
  if (t.protected) return (t.vocab || []).filter(v => v[3] !== "hold" && PSHCE.levelOf(t.id, v[2], v[3]) !== "sup" && !(P.me && t.year > P.me));
  return (t.vocab || []).filter(v => {
    if (v[3] === "hold") return false;
    const lv = PSHCE.levelOf(t.id, v[2], v[3]);
    if (lv === "sup") return false;
    if (P.me && t.year > P.me) return false;
    if (lv === "dir") return PSHCE.isTaught(t.id, v[2]);
    return true;
  });
};
/* Organisers withheld from the pupil site while a section is reviewed. The staff pack keeps every original. */
PSHCE.withheld = tid => (PSHCE.access.withheld || {})[tid] || "";
PSHCE.sectionShown = (tid, sid) => !PSHCE.needsCode(tid) && PSHCE.levelOf(tid, sid) !== "sup";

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
/* ---------- Assignment codes (Release 3.8) ----------
   A homework code such as 7A04 names the homework only. An assignment code such as 7A04-6J7D also names the earlier homework the teacher chose for
   Remember, so typing it opens exactly what the teacher's link opens. It is worked out from the selection, and back again, with no server:
     - each homework has a fixed place in CODE_ORDER. New codes are only ever added at the end. Never reorder, reuse or remove one: old codes depend on it;
     - the chosen earlier homework (one, two or three) becomes one number, written with 23 characters that are hard to mix up and can't spell words;
     - two more characters check the whole code, the homework part included, so any one wrong character, or two swapped, is refused.
   It holds nothing about a pupil, class, teacher or passphrase. More than three earlier homework tasks need the full link. */
PSHCE.CODE_ORDER = "7A01 7A02 7A03 7A04 7A05 7B01 7B02 7C01 7C02 7C03 7C04 7D01 7D02 7D03 7D04 7D05 7E01 7E02 7E03 8A01 8A02 8A03 8A04 8A05 8A06 8B01 8B02 8C01 8C02 8D01 8D02 8D03 8D04 8D05 8D06 8E01 8E02 8E03 8S01 9A01 9A02 9A03 9B01 9B02 9B03 9B04 9C01 9C02 9C03 9C04 9D01 9D02 9E01 9E02 9E03 9E04 9E05 9F01 10A01 10A02 10A03 10A04 10A05 10B01 10B02 10B03 10B04 10C01 10C03 10C05 10C06 10D01 10D02 10S01 11A01 11A02 11A03 11B01 11B02 11B03 11C01 11C02 11C04 11C05".split(" ");
PSHCE.CODE_MAX = 3;
const CH = "346789CDFGHJKMNPQRTVWXY", choose = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
const checks = (h, body) => { const m = [Math.floor(h / 23), h % 23, body.length * 5].concat(body); return [m.reduce((n, x) => n + x, 0) % 23, m.reduce((n, x, i) => n + x * (i + 1), 0) % 23]; };
const mix = (x, h, j, way) => (((x + way * (h * 7 + j * 9 + 4)) % 23) + 23) % 23;   // spreads the characters out, so codes don't have long runs of the same one
const canonR = (code, r) => [...new Set((r || []).map(c => PSHCE.normCode(c)).filter(c => c && c !== code))].sort();
/* The code for a selection: the homework code alone if nothing was chosen, or "" if only the full link can carry it */
PSHCE.assignCode = function(code, r){
  const list = canonR(code, r), h = PSHCE.CODE_ORDER.indexOf(code), ix = list.map(c => PSHCE.CODE_ORDER.indexOf(c)).sort((a, b) => a - b);
  if (h < 0 || ix.some(i => i < 0) || ix.length > PSHCE.CODE_MAX) return "";
  if (!ix.length) return code;
  let n = ix.reduce((s, i, j) => s + choose(i, j + 1), 0); const body = Array(ix.length + 1).fill(0).map((_, j) => mix(Math.floor(n / Math.pow(23, ix.length - j)) % 23, h, j, 1));
  if (n >= Math.pow(23, ix.length + 1)) return "";
  return code + "-" + body.concat(checks(h, body)).map(x => CH[x]).join("");
};
/* Returns {code, r}, or {code, bad:true} when there is something after the homework code that isn't a valid assignment code */
PSHCE.readAssign = function(text){
  const s = PSHCE.normCode(text), m = /^(\d{1,2}[A-Z]\d{2})([0-9A-Z]*)$/.exec(s); if (!m) return {code:s, r:[]};
  const code = m[1], tail = m[2], h = PSHCE.CODE_ORDER.indexOf(code); if (!tail) return {code, r:[]};
  const v = [...tail].map(x => CH.indexOf(x)), k = v.length - 3, no = {code, bad:true};
  if (h < 0 || k < 1 || k > PSHCE.CODE_MAX || v.includes(-1)) return no;
  const body = v.slice(0, k + 1), c = checks(h, body); if (c[0] !== v[k + 1] || c[1] !== v[k + 2]) return no;
  let n = body.reduce((a, x, j) => a * 23 + mix(x, h, j, -1), 0); const ix = [];
  for (let j = k; j >= 1; j--) { let i = j - 1; while (choose(i + 1, j) <= n) i++; ix.unshift(i); n -= choose(i, j); }
  const r = ix.map(i => PSHCE.CODE_ORDER[i]); if (r.some(x => !x)) return no;
  return PSHCE.assignCode(code, r).replace("-", "") === s ? {code, r:r.slice().sort()} : no;   // only the one true spelling of a selection is accepted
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
/* Release 3.5: progress in a protected unit stays in this tab's memory. It is never written to the device and goes when the unit locks. */
const SECRET = {q:{}, fc:{}}, secretId = id => { const x = PSHCE.q[id] || PSHCE.sc[id]; return !!(x && (PSHCE.byId[x.t] || {}).protected); };
const secretCard = id => { const m = /^[vq]:([^:]+)/.exec(id); return !!m && /^y(9|10|11)r(-|$)/.test(m[1]); };
PSHCE.cards = id => secretCard(id) ? SECRET.fc : P.fc;
const qs = id => secretId(id) ? SECRET.q : P.q;
PSHCE.save = () => { const t = P.topics; if (t && t.some(id => (PSHCE.byId[id] || {}).protected)) { P.topics = t.filter(id => !(PSHCE.byId[id] || {}).protected); const ok = save(KEY, P); P.topics = t; return ok; } return save(KEY, P); };
/* Two tabs: each answer is saved at once, so another tab simply takes the newest copy */
try { window.addEventListener("storage", e => { if (e.key !== KEY) return; let v = null; try { v = JSON.parse(e.newValue || "null"); } catch(x){} if (v && v.v === 2) P = v; else if (e.newValue === null) { const m = P.me; P = blank(); P.me = m; } }); } catch(e){}
PSHCE.settings = Object.assign({text:"std", contrast:"std", theme:"auto", motion:"auto", voice:true}, load(SKEY) || {});
PSHCE.saveSettings = () => save(SKEY, PSHCE.settings);
PSHCE.clearProgress = function(){
  const keepMe = P.me;
  P = blank(); P.me = keepMe; SECRET.q = {}; SECRET.fc = {}; PSHCE.hwForget(); if (PSHCE.forgetSession) PSHCE.forgetSession();
  remove("pshce-progress-v1"); remove("pshce-quiz-v1"); remove(HWKEY);
  PSHCE.save();
};
/* Homework progress: which steps are done and which answers were right. Never the text of an answer.
   Each task is kept for 21 days after it was last opened, then removed. */
/* Release 3.6: homework with anything from a protected Year 9 to 11 RSE unit in it stays in this tab's memory and is never written to the device.
   That includes general homework whose review questions come from an RSE lesson. It goes when the unit locks, the page closes or is refreshed,
   the year changes or progress is cleared. A key is "code|review codes|revision". */
const HWMEM = {}, RSE_ID = /"y(9|10|11)r-/;
const keyCodes = key => String(key || "").split("|").slice(0, 2).flatMap(x => x.split(".")).filter(Boolean);
PSHCE.hwSecret = (key, st) => keyCodes(key).some(c => { const t = PSHCE.hw[c]; return !!t && (!!t.locked || !!(PSHCE.byId[t.ko] || {}).protected || (t.practise || []).map(p => p[0]).concat(t.apply || [], t.alts || []).some(secretId)); }) || !!(st && RSE_ID.test(JSON.stringify(st)));
PSHCE.hwOpen = () => Object.keys(HWMEM);
PSHCE.hwForget = () => Object.keys(HWMEM).forEach(k => delete HWMEM[k]);
PSHCE.hwGet = function(code){
  if (HWMEM[code]) return HWMEM[code];
  const all = load(HWKEY) || {}, now = Date.now();
  let changed = false;
  Object.keys(all).forEach(k => { if (!all[k] || now - (all[k].t||0) > 21*DAY) { delete all[k]; changed = true; } });
  if (changed) save(HWKEY, all);
  return all[code] || null;
};
PSHCE.hwPut = function(code, st){ st.t = Date.now(); if (PSHCE.hwSecret(code, st)) { HWMEM[code] = st; return false; } const all = load(HWKEY) || {}; all[code] = st; return save(HWKEY, all); };
PSHCE.hwDel = function(code){ delete HWMEM[code]; const all = load(HWKEY) || {}; delete all[code]; if (Object.keys(all).length) save(HWKEY, all); else remove(HWKEY); };
/* Release 3.7: homework opened on this device in the last 21 days, newest first, for the home, homework and progress pages.
   Read only. Homework with anything from a protected RSE unit is never saved, and is refused here as well. */
PSHCE.hwList = function(){
  const all = load(HWKEY) || {}, now = Date.now();
  return Object.keys(all).filter(k => all[k] && all[k].s && now - (all[k].t || 0) <= 21*DAY && !PSHCE.hwSecret(k, all[k])).map(k => ({key:k, code:k.split("|")[0], st:all[k]})).filter(x => PSHCE.hw[x.code]).sort((a,b) => (b.st.t || 0) - (a.st.t || 0));
};
/* Removes everything this site stores on the device, including settings and the year group. For shared devices. */
PSHCE.clearAll = function(){
  [KEY, SKEY, HWKEY, "pshce-progress-v1", "pshce-quiz-v1"].forEach(remove);
  /* Only this site's own keys: other pages on the same school domain may use session storage too */
  try { Object.keys(sessionStorage).filter(k => /^(rawlins-pshce|pshce-)/.test(k)).forEach(k => sessionStorage.removeItem(k)); } catch(e){}
  SECRET.q = {}; SECRET.fc = {}; PSHCE.hwForget(); if (PSHCE.forgetSession) PSHCE.forgetSession();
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
  /* Release 3.4: when a question's wrong options are rewritten, its wv (wrong-option version) goes up. History of
     which old wrong option a pupil chose no longer means anything, so it is dropped. Right/wrong history is kept. */
  let changed = false;
  Object.keys(P.q).forEach(id => {
    const r = P.q[id], q = PSHCE.q[id]; if (!q) return;
    const v = q.wv || 0;
    if ((r.wv || 0) !== v) { if (r.wrong && Object.keys(r.wrong).length) r.wrong = {}; if (v) r.wv = v; else delete r.wv; changed = true; }
  });
  /* Release 3.5: earlier versions saved question IDs and flashcard keywords from protected units. Remove them. */
  Object.keys(P.q).forEach(id => { if (/^y(9|10|11)r-/.test(id)) { delete P.q[id]; changed = true; } });
  Object.keys(P.fc || {}).forEach(id => { if (secretCard(id)) { delete P.fc[id]; changed = true; } });
  if (changed) PSHCE.save();
  /* Release 3.6: homework checklists from protected units, saved by earlier versions, are removed. General homework isn't touched. */
  const all = load(HWKEY); if (all && typeof all === "object") { let cut = 0; Object.keys(all).forEach(k => { if (PSHCE.hwSecret(k, all[k])) { delete all[k]; cut++; } }); if (cut) { if (Object.keys(all).length) save(HWKEY, all); else remove(HWKEY); } }
  if (PSHCE.adapt) PSHCE.adapt.migrate();
};

/* ---------- Access: RSE for older years is locked ---------- */
PSHCE.locked = id => { const t = PSHCE.byId[id]; return PSHCE.needsCode(id) || !!(t && (t.rse || t.sens) && P.me && t.year > P.me); };   // 3.6: sensitive topics from later years stay closed, organisers included
PSHCE.open = id => !!PSHCE.byId[id] && !PSHCE.locked(id);
/* Mixed activities (weekly challenge, quick quizzes, spaced review, keyword lists) never include protected units,
   even when unlocked: those open only from the unit's own buttons. */
PSHCE.openTopics = () => PSHCE.topics.filter(t => !t.protected && PSHCE.open(t.id));

/* ---------- Progress ----------
 Two kinds of evidence are kept. For each question: a attempts, days (distinct days recalled since the last mistake), ok, conf, due,
 wrong {chosen wrong option: count}, h history. For each idea: see js/adapt.js, which decides stages, review dates and what to ask next.
 The question records keep the layout of earlier releases, so going back to an earlier version loses nothing. */
const GAPS = [0,1,3,7,21,42];
PSHCE.rec = id => qs(id)[id];
/* The stage of the idea a question tests: new, learning, practising or secure */
PSHCE.stage = id => PSHCE.adapt.stageK(PSHCE.adapt.kOf(id));
PSHCE.isDue = id => PSHCE.adapt.dueK(PSHCE.adapt.kOf(id));
/* given: the wrong option chosen (w0, w1, w2 or a scenario option number). meta: {kind, retry, sug, reason: true or false for a two-part scenario}, see observe in js/adapt.js */
PSHCE.record = function(id, ok, conf, given, meta){
  const m = Object.assign({kind:"obj"}, meta), said = ok;
  /* Release 3.6: a two-part scenario is one answer. It counts as right only if the decision and the reason both are. If only one is, that isn't a plain mistake either. */
  if (m.reason !== undefined && ok !== m.reason) { ok = false; if (m.kind === "obj") m.kind = "split"; }
  const S = qs(id), r = S[id] || (S[id] = {a:0, days:[], ok:false, due:0, wrong:{}, h:[]}), today = PSHCE.today();
  const qv = (PSHCE.q[id] || {}).wv || 0;   // wrong options rewritten: old wrong-option history no longer applies
  if ((r.wv || 0) !== qv) { r.wrong = {}; if (qv) r.wv = qv; else delete r.wv; }
  const again = m.retry || (r.last === today && r.h.length > 0 && !r.h[r.h.length-1][1]);   // a second go on the day of a mistake isn't recall
  r.a++; r.conf = conf || ""; r.last = today;
  r.h.push([Date.now(), ok?1:0, conf||""]); if (r.h.length > 12) r.h.shift();
  if (!ok) {
    r.ok = false; r.due = Date.now(); if (m.kind === "obj") r.days = [];
    /* Only the key of a multiple-choice option is kept (w0, w1, w2). Typed answers are never stored. */
    if (/^w[0-2]$/.test(given || "")) { r.wrong[given] = (r.wrong[given]||0) + 1; }
    if (conf === "sure" && m.kind === "obj") r.cw = (r.cw||0) + 1;   // confident but wrong
  } else if (conf === "guess") {
    r.ok = true; r.gc = (r.gc||0) + 1; r.due = PSHCE.addDays(1);   // a lucky guess isn't a recall
  } else {
    r.ok = true;
    if (!again && !r.days.includes(today)) r.days.push(today);
    const n = Math.min(r.days.length, 5);
    r.due = PSHCE.addDays(conf === "unsure" ? GAPS[Math.max(1, n-1)] : GAPS[n]);
    if (conf === "unsure") r.uc = (r.uc||0) + 1;
  }
  P.act[today] = (P.act[today]||0) + 1;
  const wk = PSHCE.monday(0); P.wk[wk] = P.wk[wk] || {s:0, n:0}; P.wk[wk].n++;
  const was = secretId(id) ? null : PSHCE.adapt.getK(PSHCE.adapt.kOf(id)), late = !!was && was.a > 0 && Date.now() - was.due >= 7*DAY;
  const ch = PSHCE.adapt.observe(id, {ok:said, reason:m.reason, conf:conf || "", kind:m.kind, kind0:meta && meta.kind, pick:/^w[0-2]$/.test(given || "") ? given.slice(1) : given, retry:m.retry, sug:m.sug});
  if (ok && late && !m.retry && conf !== "guess") PSHCE.award("back");
  PSHCE.save();
  return ch;
};
/* Progress on the ideas behind the questions a pupil can use now. A topic with none available (locked, not yet taught, withheld or
   empty) is "empty": pct is null, it is never done, never earns an achievement and is left out of averages. */
PSHCE.topicMastery = function(tid){
  const t = PSHCE.byId[tid], c = {new:0, learning:0, practising:0, secure:0, due:0};
  const ks = [...new Set((t && !PSHCE.locked(tid) ? t.questions : []).map(q => PSHCE.adapt.kOf(q.id)))];
  ks.forEach(k => { const s = PSHCE.adapt.stageK(k); c[s]++; if ((s === "practising" || s === "secure") && PSHCE.adapt.dueK(k)) c.due++; });
  if (!ks.length) return Object.assign(c, {total: 0, pct: null, done: false, empty: true});
  return Object.assign(c, {total: ks.length, pct: (c.secure + c.practising*.5) / ks.length, done: c.secure === ks.length, empty: false});
};
PSHCE.totals = function(){
  let attempted = 0; PSHCE.openTopics().forEach(t => t.questions.forEach(q => { const r = P.q[q.id]; if (r && r.a) attempted++; }));
  const s = PSHCE.adapt.summary(); return {attempted, secure:s.secure, due:s.due, ideas:s.ideas, tricky:s.tricky};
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
  PSHCE.MILESTONES.forEach(m => { const key = "s"+m; if (s >= m && !P.seen.includes(key)) { P.seen.push(key); out.push(m+" ideas secure"); } });
  PSHCE.openTopics().forEach(t => { const key = "t"+t.id, m = PSHCE.topicMastery(t.id); if (!m.empty && m.done && !P.seen.includes(key)) { P.seen.push(key); if (!t.rse && !t.sens) out.push(t.title+" fully secure"); } });
  if (out.length) PSHCE.save();
  return out;
};

/* Homework time (Release 3.7). One rule for the time pupils see and for the staff report (tools/workload.js): reading at 130 words a minute, feedback
   included, and thinking time of 20 seconds for a multiple-choice question, 60 for a short answer, 45 for a decision and 25 for a reason.
   These are ESTIMATES. No pupil has been timed. */
const words = s => String(s || "").split(/\s+/).filter(Boolean).length;
PSHCE.itemTime = function(x, type){
  if (!x.o) return {w:words(x.q) + (type === "sa" ? words(x.a) : words([x.a, ...x.w].join(" "))) + words(x.x), s:type === "sa" ? 60 : 20};
  const b = x.o.find(o => o[1] === "b"), sum = (l, f) => l.reduce((n, o) => n + words(f(o)), 0);
  return {w:words(x.text + " " + x.ask) + sum(x.o, o => o[0]) + (x.r ? words(x.r.q) + sum(x.r.o, o => o[0]) + words(b[0] + " " + b[2] + " " + x.r.o[0][0] + " " + x.r.o[0][2]) : sum(x.o, o => o[2]) + words(x.why)) + words(x.tk || x.think), s:45 + (x.r ? 25 : 0)};
};
PSHCE.minutes = list => list.map(([x, type]) => PSHCE.itemTime(x, type)).reduce((n, i) => n + i.w / 130 + i.s / 60, 0);
PSHCE.learnWords = task => (task.learn || []).reduce((n, b) => n + words(b.h) + (b.p || []).concat(b.b || []).reduce((a, x) => a + words(x), 0), 0);
PSHCE.learnMinutes = task => PSHCE.learnWords(task) / 130;
/* Release 3.8: the one calculation of how long a homework takes. The pupil page, the teacher tool, the staff pack, GO 4 Schools instructions, printed sheets and
   tools/workload.js all call it, so they always agree. r: the earlier homework chosen for Remember. Pupils can get different Remember questions, so the range covers
   the quickest and the longest that could be picked. It also covers no Improve questions up to the most there can be. The optional challenge is never included. */
PSHCE.needsSay = task => /\b(explain|compare|describe|suggest|plan|design|rewrite)\b/i.test((task || {}).must || "");
PSHCE.rememberPool = (task, r) => [...new Set((r || []).filter(c => c !== task.code && PSHCE.hw[c]).flatMap(c => (PSHCE.hw[c].practise || []).map(p => p[0])))].filter(id => PSHCE.q[id]);
PSHCE.rememberTimes = (task, r) => Object.assign(Object.fromEntries(PSHCE.rememberPool(task, r).map(id => [id, PSHCE.minutes([[PSHCE.q[id], "mcq"]])])), ...(r || []).filter(c => c !== task.code && PSHCE.hw[c] && PSHCE.hw[c].time).map(c => PSHCE.hw[c].time.rem || {}));
/* task.time is only used by the teacher tool, for a protected homework it hasn't unlocked: the total, and no content */
PSHCE.timeParts = task => task.time || {core: PSHCE.learnMinutes(task) + PSHCE.minutes((task.practise || []).map(([id, ty]) => [PSHCE.q[id], ty || "mcq"]).concat((task.apply || []).map(id => [PSHCE.sc[id]])).filter(x => x[0])) + 0.5 + (PSHCE.needsSay(task) ? 1 : 0)};
PSHCE.hwTime = function(task, r){
  const R = PSHCE.adapt ? PSHCE.adapt.RULES : {rememberN:3, improveMax:5}, core = PSHCE.timeParts(task).core;
  const pool = Object.values(PSHCE.rememberTimes(task, r)).sort((a, b) => a - b), n = Math.min(R.rememberN, pool.length), sum = l => l.reduce((a, x) => a + x, 0);
  return {low: Math.max(5, Math.floor(core + sum(pool.slice(0, n)))), high: Math.ceil(core + sum(pool.slice(pool.length - n)) + R.improveMax * 0.75), remember: n};
};
PSHCE.timeText = (task, r) => { const t = PSHCE.hwTime(task, r); return `${t.low} to ${t.high} minutes`; };

/* Achievements (Release 3.7). Each is for something that shows learning, is given once, has no topic name and is never taken away.
   P.ach = {key: [day earned, shown yet]}. Protected units never count towards them. Earlier versions ignore P.ach. */
PSHCE.ACHIEVEMENTS = [
  ["hw", "First homework finished", "Finish all the must-do stages of a homework.", "You finished all the must-do stages of a homework."],
  ["fortnight", "Still there after a fortnight", "Remember the same idea two weeks or more after you first got it right.", "You remembered an idea two weeks or more after you first got it right."],
  ["fixed", "Mix-up sorted", "Get an idea right on different days after mixing it up.", "You got an idea right on different days after mixing it up."],
  ["apply", "Used it somewhere new", "Remember an idea, then use it in a different situation.", "You remembered an idea, then used it in a different situation."],
  ["stretch", "Took on a challenge", "Answer the optional harder questions in a homework.", "You answered the optional harder questions in a homework."],
  ["back", "Came back to it", "Remember an idea that had been waiting for a week or more.", "You remembered an idea that had been waiting for a week or more."]
];
PSHCE.award = function(key){ P.ach = P.ach || {}; if (P.ach[key]) return false; P.ach[key] = [PSHCE.today(), 0]; return true; };
/* Looks at what is already saved, then returns anything earned that the pupil hasn't been told about */
PSHCE.newAchievements = function(){
  P.ach = P.ach || {};
  const ks = Object.values(P.k || {}).map(r => r.c || []);
  if (ks.some(c => c.length > 1 && c[c.length-1][0] - c[0][0] >= 14*DAY)) PSHCE.award("fortnight");
  if (ks.some(c => c.some(x => PSHCE.sc[x[1]] && x[2] >= 1 && x[3] && c.some(y => y[1] !== x[1] && y[0] < x[0])))) PSHCE.award("apply");
  const out = PSHCE.ACHIEVEMENTS.filter(a => P.ach[a[0]] && !P.ach[a[0]][1]); out.forEach(a => P.ach[a[0]][1] = 1); if (out.length) PSHCE.save(); return out;
};

/* ---------- Short-answer marking (rebuilt in Release 3.4.1) ----------
 One shared marker for every year group. It runs on the device; nothing a pupil types is sent or kept.
 Question fields used: a (model answer), alt (other full answers), k [[label, pattern], ...] key ideas,
 bad [[pattern, why], ...] misconceptions, near [[pattern, why], ...] answers that are close but miss something exact.
 Result: outcome is "correct", "partial", "misconception" or "compare"; cat is the older three-way value (a misconception
 is "compare" there). When the marker can't judge reliably it says "compare": the pupil always decides against the model.
 How it works, in order:
  1 Tidy the text, correct small spelling slips (never into another real word or an opposite) and split it into clauses.
  2 Look for each key idea at the start of a word ("connect" is not found inside "disconnected").
  3 Work out whether each idea is stated or denied, counting negatives, and compare that with the model answer.
  4 Look for the opposite idea (word pairs, or un-, dis-, in- and so on), and for the same idea both stated and denied.
  5 If the model gives different jobs to different people or things, check they haven't been swapped.
  6 Look for listed misconceptions, unless the pupil is rejecting them ("it isn't about money").
  7 Don't give full credit for copied question words, bare key words, word lists, "don't know" or off-topic text. */
const W = s => new Set(s.split(" "));
const NOTS = W("not never no isn't isnt doesn't doesnt don't dont aren't arent can't cant cannot won't wont wouldn't wouldnt shouldn't shouldnt couldn't couldnt didn't didnt wasn't wasnt weren't werent hasn't hasnt haven't havent hadn't mustn't mustnt nobody none nothing neither nor hardly rarely barely without lack lacks lacking useless ineffective");
const STOPS = W("stop stops stopped stopping prevent prevents prevented preventing avoid avoids avoided avoiding reduce reduces reduced reducing less fewer refuse refuses refused refusing fail fails failed failing lose loses losing lost remove removes removed removing poor poorer");
const isNeg = w => NOTS.has(w) || STOPS.has(w);
const JOIN = W("and but whereas while however whilst because so although though"), BREAK = W("but whereas while however whilst because so although though");
const BACK = W("if when whenever who whoever whether unless because where"); // words that introduce a situation rather than the pupil's claim
const KNOWS = W("know knows knowing knew realise realises believe believes remember understand aware mean"), PART = W("before after until than as");
const STRUCT = W("a an the is are was were be been being am do does did has have had can could will would should must may might to of in on for with by from at as it its it's they them their you your we us our i my he she his her that which who what when where how if so because someone something anyone everyone everybody people others other each all not don't isn't doesn't without than then this these those about into over");
const FILL = W("the and for are was you your what which does that this with from why how when who its it's mean means meaning is of to a an in on it they them their be can i think because so or as at by do we us our my if then also not would could should will may might just very really more some any have has had been being than there these those about into according organiser one way ways give name example such like thing things something someone people person everyone get gets make makes made");
/* Pairs of opposites: [one side, other side, may both be used together without contradiction]. */
const PAIRS = [
  [/^(connect(ed|s|ing|ions?)?|belong(s|ing)?|includ(e|ed|es|ing)|included|togetherness|accepted|welcom(e|ed|ing))$/, /^(disconnect\w*|isolat\w*|lonel\w*|alone|exclud\w*|exclusion|unwelcome|reject(ed|ing|s)?|outcasts?|unwanted)$/],
  [/^(safe|safely|safety|safer|secure\w*|security|protect\w*)$/, /^(unsafe\w*|danger|dangerous\w*|endanger\w*|insecure|unprotected|vulnerable|threatened|harmful)$/],
  [/^(support\w*|help|helps|helped|helping|helpful)$/, /^(unsupported|neglect\w*|abandon\w*|ignor(e|es|ed|ing)|helpless|unhelpful|hinder\w*)$/],
  [/^(kind|kindly|kindness|polite\w*|respect|respectful\w*|respected|respecting|respects|caring|considerate|friendly)$/, /^(unkind\w*|cruel\w*|rude|rudely|rudeness|nasty|nastily|disrespect\w*|horrible|selfish\w*|hurtful\w*|impolite\w*|uncaring|unfriendly|aggressive\w*|meanness|prejudic\w*|hatred|hate|hates|hating|abuse|abusive)$/],
  [/^(true|truth|truthful\w*|accurate\w*|correct|factual|genuine)$/, /^(false|falsely|untrue|fake|faked|incorrect\w*|inaccurate\w*|lies?|lying|untruthful\w*)$/],
  [/^(legal|legally|lawful\w*)$/, /^(illegal\w*|unlawful\w*)$/],
  [/^(fair|fairly|fairer|fairness|equal|equally|equality)$/, /^(unfair\w*|unjust\w*|unequal\w*|inequalit\w*|bias\w*|prejudic\w*)$/],
  [/^(happ(y|ier|iness|ily)|confident\w*|confidence|valued|loved|cheerful|calm|calmly|relaxed)$/, /^(unhapp\w*|sad|sadder|sadness|upset|upsetting|miserable|depress\w*|worthless|unloved|scared|frightened|worried|anxious|afraid|terrified)$/],
  [/^(better|improv\w*|progress\w*|fairer)$/, /^(worse|worsen\w*|declin\w*|poorer)$/],
  [/^(harm|harmful|harming|hurt|hurtful|hurting|embarrass\w*)$/, /^(helpful|help|helping|benefit)$/, true],
  [/^(freely|free|unpaid|willing\w*|permission|consent\w*|voluntar\w*)$/, /^(paid|forced|forcing|force|coerc\w*|pressured|pressuring|unwilling\w*|compulsory)$/],
  [/^(deliberate\w*|intentional\w*|purposely|purposefully)$/, /^(accident|accidental\w*|accidentally|mistakes?|mistaken\w*|unintention\w*|unknowing\w*)$/],
  [/^(healthy|healthily|healthier)$/, /^(unhealth\w*)$/], [/^(honest|honestly|honesty)$/, /^(dishonest\w*|deceitful)$/],
  [/^(trust|trusted|trusting|trustworthy|reliab\w*|loyal\w*|faithful\w*)$/, /^(distrust\w*|mistrust\w*|untrustworthy|unreliab\w*|disloyal\w*|unfaithful\w*)$/],
  [/^(same|identical|alike|unchanged)$/, /^(different\w*|differ|differs|varies|vary|unique|chang(e|es|ed|ing))$/, true],
  [/^(most|majority|highest|largest|biggest)$/, /^(least|fewest|lowest|smallest|minority)$/],
  [/^(increas\w*|rises?|rising|higher|grows?)$/, /^(decreas\w*|lower|lowers|falls|falling|shrinks?)$/, true],
  [/^(public|publicly)$/, /^(private|privately)$/, true], [/^(responsible|responsibly)$/, /^(irresponsib\w*)$/], [/^(stable)$/, /^(unstable)$/], [/^(clean|cleaner|cleaning)$/, /^(dirty|filthy)$/, true]
];
/* Words that mean nearly the same in PSHCE answers. Used only when a key idea hasn't been found. */
const SAME = ["share post repost send forward spread resend upload publish repeat", "true accurate correct factual genuine right", "false untrue fake incorrect wrong", "check verify confirm investigate", "harm hurt damage injure hurting harming harms hurts injury harmful hurtful upset",
  "permission approval allow agree authorise", "money funding cash funds grant finance", "adult grown-up guardian parent teacher", "worried anxious nervous concerned stressed", "scared frightened afraid terrified fearful", "happy glad cheerful joyful pleased", "sad unhappy upset miserable down",
  "kind caring considerate thoughtful nice polite friendly compassionate", "unkind cruel nasty horrible hurtful spiteful mean", "group team club society gang", "connected linked joined bonded attached united", "support help assist encourage", "respect value appreciate consider", "different varied unique diverse individual",
  "shame ashamed embarrassment", "choose pick decide select", "choice decision option", "illness sickness infection disease", "ill sick unwell poorly", "wash clean rinse scrub shower", "danger hazard threat risk", "chance possibility likelihood probability", "safe secure protected", "private confidential secret hidden", "location whereabouts address",
  "deliberately purposely intentionally knowingly", "mistake accident accidentally unknowingly unintentionally", "loyal faithful devoted committed", "reliable dependable trustworthy", "limit line limits", "listen hear", "report tell inform", "adolescence puberty", "body physical bodies", "emotions feelings moods emotional", "country nation nations countries", "improve better develop progress", "signatures names signed signing", "judge jury magistrate magistrates",
  "volunteer volunteers unpaid freely", "everyone everybody anybody anyone", "organisation service body", "legal lawful official", "married marriage wed", "fair just equal", "punish sentence", "enforce uphold"].map(s => s.split(" "));
const ABBR = {ppl:"people", u:"you", ur:"your", r:"are", bc:"because", cuz:"because", cos:"because", coz:"because", govt:"government", gov:"government", info:"information", smth:"something", sth:"something", sb:"someone", some1:"someone", b4:"before", w8:"wait", pls:"please", thru:"through", tho:"though", goverment:"government", grownup:"adult", grownups:"adults"};
const KNOWN = "disconnected isolated isolation lonely excluded unwelcome rejected unsafe dangerous insecure unsupported neglected ignored unkind disrespect disrespectful untrue incorrect inaccurate illegal unlawful unfair unequal unhappy forced pressured accidental accidentally mistake unhealthy dishonest unreliable disloyal different irresponsible unstable verify confirm reposting posting sharing sending forwarding permission".split(" ");
const SUFFIX = /^(s|es|'s|ed|d|ing|er|ers|r|ly|y|n|en|ful|fully|ness|dom|ty|ment|ments|ion|ions|ual|ually|able|ally|ity|t)?$/;
const NOTWORD = W("really realise realised realising realize realized realistic meaning meanings means meant kinds party parties career careers actually factory likely kindle willing illegal allow allows allowed ally wise wisely hearty helper's signal signals");
const SHORT = W("all ill act pay add ask bad buy car cut eat end far few fit fix fun get hit job kid law let lie low mad man new old one out own put rid run sad say see set sit six ten tip try two use way win yes age aid aim act real fact kind mean ever");
function tokens(text){
  const out = []; const re = /\d[\d,]*\d|[a-z0-9'’]+|[.,;:!?]/gi; let m;
  while ((m = re.exec(text))) { let w = m[0].toLowerCase().replace(/’/g,"'").replace(/^'+|'+$/g,""); if (!w) continue; if (/^[:!?]$/.test(w)) w = "."; out.push({o:m[0], s:m.index, e:m.index+m[0].length, w}); }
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
/* Release 3.4: real words are never "corrected" into a different word (for example "same" into "safe"),
   so a wrong answer can't become right through spelling help. */
const REAL = new Set(("same safe time help like make take came come some home hope hate here there where then than know care case fair fail fall feel fell full fill form from free tree hard card kind mind find fine line life live love move part path rule role true sign sing rich ship shop stop step plan plant rate race right night light fight might sight bring thing think thank today those these their other rather cost most much must many name game seen sent tell well will wall with want went work word world would could should about above after again begin being below black build carry catch child class clean clear close count cover cross early earth enjoy enter equal event every exist extra faith false field first floor focus force front given group guess guide happy heart heavy house human issue large later laugh learn leave legal level local loose lower lucky major match maybe money month moral mouth never noise offer often order owner paper party peace phone piece place plain point power press price pride prove quiet quite raise reach ready reply rough round sense serve share sharp short shown sleep small smart smile sound space speak spend sport staff stage stand start state still story study table taken teach third tired total touch tough trade treat trust truth under until upset usual value visit voice waste watch water while white whole woman women worry worse worst worth write wrong young youth less loss lose lost best rest test more mean meet need deed read real deal seal sell send hear fear near year dear says said paid pain gain main rain mail male sale tale tall talk walk wake wage page rage cage base vote note nose rose lose loan lone done gone bone tone none nine wine mine pine wise rise size ride side wide wild will mild hold told bold gold cold sold fold good food mood wood look book cook took hook").split(" "));
const PRE = /^(il|un|in|im|ir|dis|non|mis)/, bare = s => s.replace(PRE, "");
function fixSpelling(tok, dict){
  let w = tok.w; if (Object.prototype.hasOwnProperty.call(ABBR, w)) return ABBR[w];
  if (w.length < 4 || /\d/.test(w)) return w;
  if (isNeg(w) || FILL.has(w) || STRUCT.has(w)) return w;
  if (!dict.includes(w) && [w, w.replace(/(ing|ed|er|ly|s)$/, ""), w.replace(/(ing|ed|er)$/, "e")].some(x => REAL.has(x) || SHORT.has(x))) return w;
  if (dict.some(d => d === w || (w.startsWith(d) && (d.length > 4 || SUFFIX.test(w.slice(d.length)))))) return w;
  if (PAIRS.some(p => p[0].test(w) || p[1].test(w)) || SAME.some(c => c.includes(w))) return w;
  let best = null, bestD = 9;
  const tryWord = (d, whole) => {
    if (d[0] !== w[0] && !(d[0] === w[1] && d[1] === w[0])) return;   // slips rarely change the first letter
    const lim = d.length >= 8 ? 2 : 1;
    const cand = !whole && d.length >= 6 && w.length > d.length + 2 ? w.slice(0, d.length) : w;   // the word may be a stem, e.g. "discriminat"
    // never "correct" a word into its opposite, such as legal into illegal or fair into unfair
    if (d !== cand && (PRE.test(d) !== PRE.test(cand)) && (lev(bare(d), bare(cand)) <= 1 || (cand.length > d.length && lev(bare(cand).slice(0, d.length), d) <= 1))) return;
    const dist = lev(cand, d);
    if (dist <= lim && dist < bestD) { best = d + (cand.length < w.length ? w.slice(cand.length) : ""); bestD = dist; }
  };
  dict.forEach(d => tryWord(d, false)); KNOWN.forEach(d => tryWord(d, true));
  return best && !w.startsWith(best) ? best : w;
}
const stem = w => { let s = w.replace(/'s$/, ""); if (s.length > 5) s = s.replace(/(ings?|edly|ed|ers?|ies|es|ly|s)$/, ""); else if (s.length > 3) s = s.replace(/s$/, ""); return s.slice(0, 6).replace(/(.)\1$/, "$1").replace(/[ey]$/, ""); };
const base = w => w.replace(/'s$/, "").replace(/(ing|ed|es|s)$/, "").replace(/e$/, "");
const near = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a)));
/* Read a piece of text: corrected words, clauses, and a function saying whether the word at i is denied. */
function read(text, dict, ignoreNeg){
  const T = []; let str = "", cl = 0; const fixed = [];
  const raw = tokens(text); while (raw.length && /^[.,;]$/.test(raw[raw.length-1].w)) raw.pop();
  raw.forEach(t => {
    const c = dict ? fixSpelling(t, dict) : t.w; if (c !== t.w) fixed.push([t.o, c]);
    const joiner = /^(and|but|whereas|while|however|whilst)$/.test(c), punct = /^[.,;]$/.test(c);
    if (joiner) str += "; ";
    if (JOIN.has(c) || punct) cl++;
    T.push({w:c, s:str.length, e:str.length + c.length, src:t, cl, punct}); str += c + " ";
  });
  str = str.trim();
  const clauses = []; T.forEach((t, i) => { (clauses[t.cl] = clauses[t.cl] || []).push(i); });
  const wordsIn = c => (clauses[c] || []).filter(i => !T[i].punct && !JOIN.has(T[i].w));
  // a short phrase after "and" or "or" shares the negative before it: "not kind and polite"
  const carries = c => { const f = (clauses[c] || []).map(i => T[i].w); return f[0] === "and" && wordsIn(c).length <= 2 && !wordsIn(c).some(i => isNeg(T[i].w) || /ing$/.test(T[i].w)); };
  const deny0 = /^(it's|it is|its|this is|that's|that is)?\s*(not true|false|untrue|wrong|a lie|a myth|not right)\s*(that|to say|because)\b/.exec(str) || /^(i (disagree|don't agree|do not agree|don't think|do not think|don't believe)|disagree|don't agree) (that|with)?\b/.exec(str);
  const flat = deny0 ? 1 : 0, from0 = deny0 ? T.filter(t => t.e <= deny0[0].length).length : 0;
  const sentenceNeg = T.length && T[0].w === "without" && /\b(would|could|might|will)\b/.test(str) ? 1 : 0, from = sentenceNeg ? 1 : from0;
  const denied = (i, strict) => {
    if (PART.has(T[i].w)) return flat === 1;
    let n = flat + sentenceNeg, steps = 0, c = T[i].cl;
    for (let j = i - 1; j >= from && steps < 7; j--) {
      const t = T[j];
      if (t.cl !== c) { if (carries(c) && t.cl === c - 1 && !t.punct) c = t.cl; else break; }
      if (t.punct || JOIN.has(t.w)) continue;
      steps++;
      if (PART.has(t.w) || KNOWS.has(t.w)) break;   // "doesn't know it is false" is not a denial of "false"
      const nx = T[j+1] && T[j+1].w;
      if (t.w === "from" && T.slice(Math.max(0, j - 5), j).some(x => x.cl === t.cl && /^(protect|keep|safe|shield|away)/.test(x.w))) { n++; continue; }
      if ((t.w === "rather" && nx === "than") || (t.w === "instead" && nx === "of")) { n++; continue; }
      if (/^(take|takes|taking|took)$/.test(t.w) && nx === "away") { n++; continue; }
      if (!isNeg(t.w)) continue;
      if (T.slice(j).some(x => x.w === "unless" || x.w === "until")) continue;   // "don't share it unless you've checked"
      if (nx === "only" || nx === "just" || nx === "matter" || nx === "always" || nx === "necessarily") continue;
      if (/^(finish|full|complet|entire)/.test(nx || "")) continue;   // "hasn't finished developing", "not fully"
      if (t.w === "no" && j === 0 && ignoreNeg && ignoreNeg.yn) continue;   // "No" answers a yes or no question
      if (t.w === "no" && j === 0 && /^(it|they|you|because|people|everyone|we|he|she|there|puberty)$/.test(nx || "")) continue;   // "No it happens..."
      if ((t.w === "no" || t.w === "fail") && nx === "longer") { n++; continue; }
      if (!strict && ignoreNeg && T.slice(j + 1, j + 3).some(x => ignoreNeg.has(stem(x.w)) && !FILL.has(x.w))) continue;   // the question itself says "don't work"
      n++;
    }
    return n % 2 === 1;
  };
  // the idea is raised only as a situation: "when someone feels unsafe", "whether it's true or false"
  const background = i => {
    for (let j = i - 1; j >= 0 && i - j <= 7; j--) {
      if (T[j].cl !== T[i].cl && !BACK.has(T[j+1].w)) return false;
      const at = BACK.has(T[j].w) ? j : -1; if (at < 0) continue; if (at > 0 && T[at-1].w === "even") return false;
      if (/^(who|whoever)$/.test(T[at].w)) return T.slice(Math.max(0, at - 3), at).some(x => /^(help|helps|helping|support|supports|supporting|protect|protects|for|stop|stops|to|with)$/.test(x.w));
      return !T.slice(0, at).every(x => /^(it's|its|it|is|this|that's|that)$/.test(x.w)) || T.some(x => x.cl > T[i].cl);   // "when ..." at the start of a one-part answer is the claim itself
    }
    return false;
  };
  // "kindness doesn't matter", "respect isn't important"
  const dismissed = i => { const r = T.slice(i + 1, i + 7).filter(x => x.cl === T[i].cl).map(x => x.w).join(" "); return /^less( often| now)?$/.test(r) || /^(\S+ ){0,2}(isn't|isnt|aren't|arent|doesn't|doesnt|don't|dont|is not|are not|does not|do not|never|can't|cannot) (really |actually |even )?(matters?|count|important|true|right|help|needed|necessary|exist|apply|allowed|real)\b/.test(r); };
  return {T, str, fixed, clauses, denied, background, dismissed};
}
/* Every place where a pattern is found, starting at the beginning of a word and not running on into a different word. */
function finds(R, pat, str){
  let re; try { re = new RegExp(pat, "gi"); } catch(e) { return []; }
  const s = str || R.str, out = []; let m;
  while ((m = re.exec(s))) {
    if (!m[0].length) { re.lastIndex++; continue; }
    const a = m.index, b = a + m[0].length; let ok = true;
    if (/[a-z]/i.test(m[0][0]) && a > 0 && /[a-z0-9']/i.test(s[a-1])) ok = false;
    const rest = /^[a-z']*/i.exec(s.slice(b))[0], frag = /[a-z']*$/i.exec(m[0])[0];
    if (rest && /^less/.test(rest)) ok = false;
    if (rest && frag.length <= 4 && (SHORT.has(frag) || REAL.has(frag)) && !SUFFIX.test(rest)) ok = false;
    if (frag && (rest || !/\s/.test(m[0])) && NOTWORD.has(frag + rest) && !new RegExp("^(?:" + pat + ")$", "i").test(frag + rest)) ok = false;
    if (/\bkind$/.test(m[0]) && /^ of\b/.test(s.slice(b))) ok = false;
    if (ok) out.push([a, b]); re.lastIndex = ok ? b : a + 1;
  }
  return out;
}
const over = (R, [a, b]) => R.T.map((t, i) => t.e > a && t.s < b && !t.punct ? i : -1).filter(i => i >= 0);
PSHCE.mark = function(q, text){
  const K = q.k || [], dict = expected(q), Q = read(q.q || ""), qStems = new Set(Q.T.filter(t => !t.punct && !FILL.has(t.w) && t.w.length > 2).map(t => stem(t.w)));
  const qNeg = new Set(); Q.T.forEach((t, i) => { if (NOTS.has(t.w)) Q.T.slice(i + 1, i + 4).forEach(x => { if (!FILL.has(x.w)) qNeg.add(stem(x.w)); }); });
  qNeg.yn = /^(is|are|does|do|can|could|should|will|has|have|did)\b/i.test(q.q || "") || /^no\b/i.test(q.a);
  const R = read(text || "", dict, qNeg), T = R.T, str = R.str, fixed = R.fixed;
  const models = [q.a].concat(q.alt || []).map(x => read(x, null, qNeg));
  const norm = s => String(s).toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9 ]+/g," ").replace(/\s+/g," ").trim();
  const hit = [], miss = [], marks = [], problems = [], hitWords = new Set();
  const markWords = is => is.forEach(i => marks.push([T[i].src.s, T[i].src.e]));
  const done = (outcome, extra) => Object.assign({cat: outcome === "misconception" ? "compare" : outcome, outcome, hit, miss, marks, problems, fixed}, extra);
  if (!str) { K.forEach(k => miss.push(k[0])); return done("compare"); }
  if ([q.a].concat(q.alt||[]).some(x => norm(x) === norm(text))) { K.forEach(k => hit.push(k[0])); marks.push([0, (text||"").length]); return done("correct"); }
  if (/^(i )?(really |just |still )?(don't know|dont know|do not know|dunno|idk|have no idea|no idea|not sure|unsure|can't remember|cant remember|forgot)\b/.test(str) && T.length <= 8) { K.forEach(k => miss.push(k[0])); return done("compare"); }

  /* Is a word stated or denied in the model? Used to tell "don't work on viruses" (right) from "not kind" (wrong). */
  const klass = w => SAME.filter(c => c.includes(w));
  const modelSense = w => {
    const st = stem(w), set = new Set(); let known = false;
    const look = test => models.forEach(M => M.T.forEach((t, i) => { if (!t.punct && test(t.w)) { known = true; set.add(M.denied(i)); } }));
    look(x => near(stem(x), st)); if (!known) { const c = klass(w); if (c.length) look(x => c.some(y => y.includes(x))); }
    if (!known) set.add(false); return {set, known};
  };
  let deny = 0, opposite = 0, clash = 0, reversed = 0, mis = 0;
  const lab = l => "“" + l + "”";
  const NEGPAT = /not|n\.\?t|n't|never|without|\bno\b|no \?one|nobody|\bun(kind|true|paid|safe|fair|happy|married|real|healthy|equal)|stop|prevent|avoid|reduc|less|refus|lost|myth/;
  const judge = (is, pat) => { // is this appearance of a key idea used in the same sense as the model?
    const inner = is.some(i => isNeg(T[i].w)); if (inner && NEGPAT.test(pat || "not")) {   // the pattern asks for the "not", unless it fits just as well without it
      const rest = is.map(i => T[i].w).filter(w => !isNeg(w)).join(" "); if (!/ /.test(rest) || !finds({str:rest}, pat).some(([a, b]) => a === 0 && b >= rest.length - 3)) return STOPS.has(T[is[0]].w) && R.denied(is[0]) ? "no" : "ok";
    }
    const last = is[is.length-1], i = inner ? last : is[0], main = is.map(j => T[j].w).filter(w => !FILL.has(w) && !STRUCT.has(w)).pop() || T[last].w, ms = modelSense(main);
    const d = R.denied(i) !== R.dismissed(last);
    if (ms.set.has(d)) return "ok";
    return R.background(i) ? "back" : ms.known || d ? "no" : "ok";
  };
  // word pairs: which side does the model use?
  const side = PAIRS.map(p => { let a = 0, b = 0; models.forEach(M => M.T.forEach((t, i) => { const d = M.denied(i); if (p[0].test(t.w)) d ? b++ : a++; if (p[1].test(t.w)) d ? a++ : b++; })); return a && !b ? 0 : b && !a ? 1 : -1; });
  const modelWords = models.flatMap(M => M.T.filter(t => !t.punct && t.w.length > 3).map(t => t.w));
  /* Release 3.4.2: "it can hurt" or "you feel hurt" describes a feeling. It isn't the opposite of a model answer about helping someone,
     unless it is done to somebody ("it hurts people"). */
  const FEELS = /^(hurt|hurts|hurting)$/, GOODFEEL = /^(happ|confident|valued|loved|cheerful|calm|relaxed|accepted)/;
  const ownFeeling = (i, mine) => FEELS.test(T[i].w) && !(!/^feelings?$/.test((T[i+2] || {}).w || "") && /^(people|person|others?|someone|somebody|them|him|her|you|us|each|everyone|friends?|pupils?|children|a|the|your|their)$/.test((T[i+1] || {}).w || "")) && !models.some(M => M.T.some(x => mine.test(x.w) && GOODFEEL.test(x.w)));
  const flips = [], unword = {};   // words that carry the opposite idea to the model
  T.forEach((t, i) => {
    if (t.punct) return;
    PAIRS.forEach((p, n) => { if (side[n] < 0) return; const other = p[1 - side[n]]; if (other.test(t.w) && !ownFeeling(i, p[side[n]])) flips.push({i, n, soft:!!p[2]}); });
    const two = t.w + " " + (T[i+1] ? T[i+1].w : "");
    if (/^(left|leaving|cut|shut) (out|off)$/.test(two) && side[0] === 0) flips.push({i, n:0, soft:false});
    if (!flips.some(f => f.i === i) && PRE.test(t.w) && !/inform|abilit/.test(t.w) && !modelWords.some(w => near(stem(w), stem(t.w)))) {
      const b = bare(t.w); if (b.length >= 4 && modelWords.some(w => !PRE.test(w) && stem(w).length >= 4 && near(stem(w), stem(b)))) { const m = modelSense(b); if (m.known && !m.set.has(false)) unword[i] = "not " + b; else flips.push({i, n:-1, soft:false}); }
    }
  });
  // "not unsafe" counts as "safe": give the key ideas a version of the answer with the double negative removed
  const swap = {};
  flips.filter(f => R.denied(f.i) && f.n >= 0 && !T.slice(Math.max(0, f.i - 6), f.i).some(t => t.w === "never")).forEach(f => { const g = models.flatMap(M => M.T).find(t => PAIRS[f.n][side[f.n]].test(t.w)); if (g) swap[f.i] = g.w; });

  K.forEach(([label, pat]) => {
    const F = finds(R, pat).map(f => over(R, f)).filter(x => x.length); let good = null, bad = null, back = null;
    F.forEach(is => { if (flips.some(f => is.includes(f.i) && !R.denied(f.i))) return; const j = judge(is, pat); if (j === "ok") good = good || is; else if (j === "no") bad = bad || is; else back = back || is; });
    if (good && bad) { const a = stem(T[good[0]].w), b = stem(T[bad[0]].w); if (near(a, b)) { clash++; markWords(bad); } }
    if (!good) Object.keys(swap).some(i => { if (finds({str:swap[i]}, pat).length) { good = [+i]; return true; } return false; });
    if (!good) Object.keys(unword).some(i => { const t = T[i]; if (finds(R, pat, str.slice(0, t.s) + unword[i] + str.slice(t.e)).some(([a, b]) => b > t.s && a < t.s + unword[i].length)) { good = [+i]; return true; } return false; });
    if (!good && !bad) {   // try close synonyms, one word at a time
      T.some((t, i) => !t.punct && !modelWords.includes(t.w) && !qStems.has(stem(t.w)) && klass(t.w.replace(/^re(?=post|send|share)/, "")).concat(klass(t.w), klass(t.w.replace(/(ing|ed|s)$/, "")), klass(t.w.replace(/(ing|ed)$/, "e")), klass(t.w.replace(/^re(?=post|send|share)/, "").replace(/(ing|ed|s)$/, ""))).some(c => c.some(y => {
        if (flips.some(f => f.i === i)) return false;
        const s2 = str.slice(0, t.s) + y + str.slice(t.e), f = finds(R, pat, s2).find(([a, b]) => b > t.s && a < t.s + y.length); if (!f) return false;
        const j = judge([i]); if (j === "ok") { good = [i]; return true; } if (j === "no" && !bad) bad = [i]; return false; })));
    }
    if (!good && !bad) {   // the same words in another form: "working together" for "work together"
      T.some((t, i) => { const b = t.w.replace(/(ing|ed|s)$/, ""); if (t.punct || b === t.w || (b.length < 3 && t.w !== "being") || flips.some(f => f.i === i)) return false;
        return [b, b + "e", b.replace(/(.)\1$/, "$1")].some(y => { const f = finds(R, pat, str.slice(0, t.s) + y + str.slice(t.e)).find(([a, z]) => z > t.s && a < t.s + y.length); if (!f) return false; const j = judge([i], pat); if (j === "ok") good = [i]; else if (j === "no") bad = [i]; return !!good; }); });
    }
    if (good) { hit.push(label); good.forEach(i => hitWords.add(i)); markWords(good); }
    else { miss.push(label); if (bad) { deny++; markWords(bad); problems.push("Your answer seems to say the opposite of " + lab(label) + "."); } }
  });
  /* The model's or question's own idea turned round: "your body doesn't change", "words can't hurt". */
  const yesNo = /^(is|are|does|do|can|could|should|will|has|have)\b/i.test(q.q || ""), isPair = w => PAIRS.some((p, n) => side[n] >= 0 && p[1 - side[n]].test(w));
  const said = new Map(); [...models, ...(yesNo ? [] : [Q])].forEach(M => M.T.forEach((t, i) => { if (t.punct || FILL.has(t.w) || STRUCT.has(t.w) || isNeg(t.w) || t.w.length < 4) return; const k = base(t.w); if (!said.has(k)) said.set(k, new Set()); said.get(k).add(M.denied(i)); }));
  T.forEach((t, i) => { if (t.punct || FILL.has(t.w) || STRUCT.has(t.w) || isNeg(t.w) || t.w.length < 4 || isPair(t.w)) return; const v = said.get(base(t.w)); if (!v) return;
    if (flips.some(f => T[f.i].cl === t.cl && f.i > i - 4 && f.i < i + 6)) return;   // "nobody feels isolated": judged as a pair of opposites
    const d = R.denied(i) !== R.dismissed(i); if (d && !v.has(true) && !R.background(i) && !K.some(k => NEGPAT.test(k[1]) && finds(R, k[1]).some(f => { const is = over(R, f); return is.length && (is.includes(i) || (i > is[0] && T[is[0]].cl === t.cl && is.some(j => isNeg(T[j].w)))) && judge(is, k[1]) === "ok"; }))) { if (!deny) problems.push("Part of your answer seems to say the opposite of the model answer."); deny++; markWords([i]); } });
  const missed = K.filter(k => miss.includes(k[0])).map(k => (k[0] + " " + k[1]).toLowerCase());
  T.forEach((t, i) => { if (deny || t.punct || FILL.has(t.w) || STRUCT.has(t.w) || isNeg(t.w) || t.w.length < 5) return; const b = base(t.w), v = said.get(b);
    if (v && !v.has(false) && !R.denied(i) && !R.background(i) && missed.some(m => m.includes(b.slice(0, 5)))) { deny++; markWords([i]); problems.push("The model answer says this is not so. Check the word “" + t.w + "”."); } });
  if (/\bonly (some|a few|certain|one)\b|\bnot (everyone|everybody|all)\b/.test(str) && models.some(M => M.T.some((t, i) => /^(every|everyone|everybody|all|anyone)$/.test(t.w) && !M.denied(i))) && !models.some(M => /\b(few|fewer|some|group)\b/.test(M.str))) { opposite++; problems.push("The model answer is about everyone, not only some people."); }
  flips.forEach(f => {
    if (R.denied(f.i) || R.background(f.i)) return;
    const t = T[f.i], either = T.slice(Math.max(0, f.i - 2), f.i + 3).some(x => x.w === "or") && /\b(whether|if|check|see|decide|find out|know)\b/.test(str);
    if (either) return;
    if (T.slice(Math.max(0, f.i - 4), f.i).some(x => /^(think|thinks|thinking|thought|believe|believes|believing|believed)$/.test(x.w))) return;   // "thinks it is true"
    const p = f.n >= 0 ? PAIRS[f.n][side[f.n]] : null;
    const right = p && T.some((x, i) => p.test(x.w) && !R.denied(i));
    if (right) { if (!f.soft) { clash++; markWords([f.i]); } } else { opposite++; markWords([f.i]); problems.push("“" + t.w + "” means the opposite of what the model answer says."); }
  });

  /* Jobs or features that belong to different people or things in the model: have they been swapped? */
  const M0 = models[0], owners = [];
  M0.clauses.forEach((is, c) => { const a = [...new Set(is.map(i => M0.T[i].w).filter(w => !FILL.has(w) && w.length > 2 && qStems.has(stem(w))).map(stem))]; if (a.length) owners.push({c, a, is}); });
  owners.forEach(o => { o.a = o.a.filter(s => !owners.some(p => p !== o && p.a.includes(s))); }); const own = owners.filter(o => o.a.length);
  if (own.length >= 2) {
    const inClause = (RR, is, pat, skip) => finds(RR, pat).map(f => over(RR, f)).filter(x => x.length && x.every(i => is.includes(i)) && !x.some(i => skip.has(stem(RR.T[i].w)))).length > 0;
    const allA = new Set(own.flatMap(o => o.a)); own.forEach(o => { o.k = K.filter(([, p]) => inClause(M0, o.is, p, allA) && !own.some(x => x !== o && inClause(M0, x.is, p, allA))).map(k => k[1]); });
    if (own.filter(o => o.k.length).length >= 2) {
      let right = 0, wrong = 0;
      R.clauses.forEach(is => { if (!is) return; const who = own.filter(o => is.some(i => o.a.includes(stem(T[i].w)))); if (who.length !== 1) return;
        const mine = who[0].k.some(p => inClause(R, is, p, allA)), theirs = own.some(o => o !== who[0] && o.k.some(p => inClause(R, is, p, allA))); if (mine) right++; else if (theirs) wrong++; });
      if (wrong) { if (right) clash++; else { reversed++; problems.push("You may have these the wrong way round. Check who or what each part belongs to."); } }
    }
  }
  /* The pupil has written one of the question's own wrong options. */
  if (!mis && Array.isArray(q.w)) {
    const bag = RR => new Set(RR.T.filter(t => !t.punct && !FILL.has(t.w) && t.w.length > 2).map(t => stem(t.w))), mine = bag(R), negs = RR => RR.T.filter(t => isNeg(t.w)).length % 2, share = (a, b) => [...a].filter(x => b.has(x)).length;
    const best = Math.max(...models.map(M => { const b = bag(M); return share(b, mine) / Math.max(1, b.size + mine.size - share(b, mine)); }));
    q.w.forEach((w, i) => { const O = read(w), b = bag(O), n = share(b, mine), j = n / Math.max(1, b.size + mine.size - n);
      if (!mis && (norm(w) === norm(text) || (b.size >= 2 && n / b.size >= 0.8 && n / mine.size >= 0.6 && j > best && [...b].filter(x => mine.has(x) && !models.some(M => bag(M).has(x))).length >= b.size * 0.3 && negs(O) === negs(R)))) { mis++; problems.push((q.wf && q.wf[i]) || "This is a common mix-up. Compare it with the model answer."); } });
  }
  (q.bad||[]).forEach(([pat, why]) => {
    const anchored = /^\^|\$$/.test(pat), F = finds(R, pat).map(f => over(R, f)).filter(x => x.length);
    if (F.some(is => anchored || is.some(i => isNeg(T[i].w)) || !R.denied(is[0], true))) { mis++; problems.push(why || "Part of your answer doesn't match the model answer."); }
  });
  if (clash) problems.push("Parts of your answer seem to say different things. Decide which one matches the model answer.");

  /* Is there enough of the pupil's own thinking to judge? */
  const content = T.filter(t => !t.punct && (t.w.length > 2 || /\d/.test(t.w)) && !FILL.has(t.w)), words = T.filter(t => !t.punct).length;
  const modelW = norm(q.a).split(" ").filter(Boolean).length, asksSentence = /^(what (is|are|does|do)|why|how|explain|describe)\b/i.test(q.q || "");
  const listQ = /^(name|give|list|state|which|who|where|when)\b/i.test(q.q || "") || /\b(two|three|four|five|types|kinds|values|signs|sources|stands? for)\b/i.test(q.q || "");
  const echo = content.length > 0 && Q.T.length <= 14 && [...hitWords].every(i => Q.T.some(x => stem(x.w) === stem(T[i].w))) && content.every(t => qStems.has(stem(t.w)) && !/\d/.test(t.w)) && models.every(M => M.T.some(t => !t.punct && !FILL.has(t.w) && !qStems.has(stem(t.w))));
  const bareList = (R, min) => { const c = R.T.filter((t, i) => !t.punct && t.w !== "and" && t.w !== "or" && !(i === 0 && /^(well|so|um|basically|because|by)$/.test(t.w))); return c.length >= (min || 3) && !c.some(t => STRUCT.has(t.w) && !/^(everyone|everybody|people|all)$/.test(t.w)) && !/ing$/.test(c[0].w); };
  const NUMBER = /\d|^(one|two|three|four|five|six|seven|eight|nine|ten|twelve|sixteen|eighteen|twenty|thirty|fifty|sixty|hundred|thousand)$/;   // numbers aren't key words to be explained
  const stuffed = asksSentence && !listQ && modelW >= 4 && !models.some(M => bareList(M)) && bareList(R, K.length > 1 ? 2 : 3) && content.filter(t => !NUMBER.test(t.w)).length >= 2 && content.filter(t => K.some(k => finds({str:t.w}, k[1]).length)).length >= content.length * 0.6;
  const GLUE = /^(the|a|an|to|of|in|on|for|with|by|from|as|is|are|was|be|being|it|its|they|them|their|you|your|that|who|which|can|when|if|not|don't|so|at|than|into|because|we|us|our)$/;
  const mPos = {}; models[0].T.forEach((t, i) => { if (!t.punct) mPos[stem(t.w)] = i; });
  const order = T.filter(t => !t.punct && t.w !== "and" && t.w !== "or"), seq = order.map(t => mPos[stem(t.w)]);
  const salad = asksSentence && order.length >= 3 && !models.some(M => bareList(M)) && !order.some(t => GLUE.test(t.w)) && models[0].T.some(t => GLUE.test(t.w)) && seq.filter(x => x !== undefined).length >= order.length * 0.8 &&
    seq.filter((x, i) => i && x < seq[i-1]).length > (seq.length - 1) / 2;
  const about = new Set([...qStems, ...models.flatMap(M => M.T).map(t => stem(t.w)), ...expected(q).map(stem), ...(String(q.x || "").toLowerCase().match(/[a-z]{3,}/g) || []).map(stem)]);
  const off = content.filter(t => !about.has(stem(t.w)) && ![...about].some(a => near(a, stem(t.w))) && !SAME.some(c => c.includes(t.w) && c.some(y => about.has(stem(y))))).length;
  const vague = /^(because )?(my |the |our )?(teacher|sir|miss|mum|dad|you|we|they|it)( \w+)? (told|said|says|taught|learnt|learned)( us| me| so| it)?\b/.test(str) || /^because (i|you|they) (said|told|just)/.test(str);
  const personal = /^(i|my|we) (really )?(like|love|hate|went|go|play|played|had|have|want|wanted|saw|watched|ate)\b/.test(str) && off > 0;
  /* Release 3.4.2: one word that looks like an opposite isn't enough evidence of a mix-up when every key idea is there. Ask the pupil to compare. */
  if (opposite && !mis && !reversed && !deny && K.length && !miss.length) { problems.splice(0, problems.length, "The key idea is there. Check the rest of your answer against the model answer."); return done("compare"); }
  if (mis || reversed || opposite) return done("misconception");
  if (deny || clash) return done("compare");
  if (echo) { problems.push("Your answer repeats words from the question. Say what it means in your own words."); return done("compare"); }
  if (personal || vague || (off >= 4 && off >= 3 * (content.length - off) && !(!miss.length && (K.length > 1 || hitWords.size > 2)))) { problems.push("The website can't tell how this answers the question. Compare it with the model answer."); return done("compare"); }
  if (!hit.length) return done("compare");
  const close = (q.near||[]).filter(([p]) => finds(R, p).length); close.forEach(([, why]) => problems.push(why));
  if (miss.length || close.length) return done("partial");
  if (stuffed || salad) { problems.push("You've listed key words. Now put them in a sentence to show how they fit together."); return done("partial"); }
  if (words > 60) return done("partial");   // very long answers may contain extra, wrong ideas: ask the pupil to check
  if (modelW >= 5 && T.filter(t => !t.punct && !/^(the|a|an|it|its|it's|is)$/.test(t.w)).length <= 1 && !NUMBER.test(content.length ? content[0].w : str) && asksSentence && !/^(it's|its|it is|they are|they're|theyre|that's|thats)\b/.test(str) && !(q.alt || []).some(x => norm(x).split(" ").length <= 2)) { problems.push("That's the key word. Now say it in a short sentence to show what it means."); return done("partial"); }
  return done("correct");
};
})();
