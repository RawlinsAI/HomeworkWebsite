/* Rawlins PSHCE: adaptive revision (Release 3.5, extended in 3.6 for two-part scenarios).
   What it does: keeps evidence for each piece of knowledge, decides when to come back to it and chooses the next questions.
   What it never does: decide access. Every question, scenario, follow-up and fallback goes through PSHCE.eligible (js/core.js) first.
   It runs in the browser only. It uses no AI service, sends nothing and never keeps typed answers.
   The rules are explained in MASTERY_AND_SPACING_RULES_3_6.txt. Every number that can be tuned is in RULES below. */
(function(){
"use strict";
const D = PSHCE, DAY = 864e5, HOUR = 36e5;
const RULES = {
  /* days until the next look, after ... */
  wrongSure: 1, wrong: 2, softWrong: 2, unclear: 3, partial: 3, guess: 3,
  needReason: 3, needAction: 2,     // two-part scenarios: right decision but wrong reason, and right reason but weaker decision
  gaps: [4, 7, 14, 28, 56, 84],     // by level: below 1, first, second, third, fourth and later independent recalls
  unsureFactor: 0.5,                // a right but unsure answer comes back in half the time
  independentHours: 12,             // an answer counts as recall only this long after the idea was last seen, and on another day
  tooSoon: 0.5,                     // a recall before half of the gap has passed is practice: it doesn't move the idea on
  /* secure */
  secureCredit: 3, secureDays: 3, secureSpan: 14, secureSpanOneQuestion: 21, creditSinceMistake: 2,
  /* clearing a persistent mix-up */
  clearRecalls: 2, clearAfterDays: 7,
  /* sessions */
  followUps: 3, followUpGap: 2, improveMax: 5, rememberN: 3, scenariosMax: 2, dueShown: 10, awayDays: 21,
  strongPupil: 0.85, strongFrom: 12
};
const TIER = {
  1: ["mixup", 100, "Let's check this idea again."], 2: ["repeated", 85, "Let's check this idea again."],
  3: ["corrected", 70, "You looked at this again last time. Can you still explain it?"], 4: ["guessed", 60, "Try this in a different situation."],
  5: ["due", 50, "You remembered this last time. Can you still explain it?"], 6: ["unsure", 45, "You weren't sure about this last time. How about now?"],
  7: ["practice", 20, ""], 8: ["new", 30, ""]
};

/* ---------- The map: which question tests which idea ----------
   data/adapt.js holds short codes for the questions in this website only. It has no descriptions and nothing about protected units.
   A protected unit brings its own part of the map inside its encrypted file. */
const MAP = {}, REL = {};
D.addMap = function(m){ if (!m) return; Object.assign(MAP, m.i || {}); Object.keys(m.r || {}).forEach(k => REL[k] = [...new Set((REL[k] || []).concat(m.r[k]))]); };
const item = id => D.q[id] || D.sc[id];
const topicOf = id => { const x = item(id); return x ? D.byId[x.t] : null; };
const secret = id => { const t = topicOf(id); return !!(t && t.protected); };
const isSc = id => !!D.sc[id];
const code = id => (MAP[id] || [])[0] || "q." + id;
const kOf = id => (secret(id) ? "p." : "") + code(id);                    // evidence from a protected unit is kept apart
const demand = id => (MAP[id] || [])[1] || (D.sc[id] ? "a" : "r");
/* The idea a wrong option shows, but only if the options are the version the map was made for */
const showsOf = id => { const m = MAP[id], x = item(id); return m && m[2] && x && (x.wv || 0) === (m[3] || 0) ? m[2] : {}; };
const mixupsOf = id => [...new Set(Object.values(showsOf(id)))];

/* ---------- Stores ----------
   P.k and P.m are saved with the rest of the progress on this device. Protected units use memory only: it goes when the unit locks or the
   page closes. Mix-ups in relationships and other sensitive topics are kept in memory only too, so no record of them is saved. */
const mem = {k:{}, m:{}};
const P = () => D.P();
const kStore = k => k.startsWith("p.") ? mem.k : (P().k = P().k || {});
const sensitive = id => { const t = topicOf(id); return !t || t.protected || t.rse || t.sens; };
const mStore = id => sensitive(id) ? mem.m : (P().m = P().m || {});
const getM = c => mem.m[c] || (P().m || {})[c];
const getK = k => kStore(k)[k];
const blankK = () => ({c:[], n:0, a:0, due:0, last:0, miss:0});
D.forgetSession = () => { mem.k = {}; mem.m = {}; };

/* ---------- Time ---------- */
const dkey = ts => { const d = new Date(ts); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
/* If a device's clock has gone back (it was set wrongly before), dates in the future are pulled back to now and recalls dated in the future are dropped.
   Nothing is lost if a clock jumps forward: everything is simply due. */
function clock(){
  const now = Date.now(), p = P();
  if (p.hi && now < p.hi - DAY) {
    Object.values(p.k || {}).forEach(r => tidy(r, now)); Object.values(p.m || {}).forEach(m => { if (m.t > now) m.t = now; m.ok = (m.ok || []).filter(x => x[0] <= now); });
    p.hi = now;
  }
  p.hi = Math.max(p.hi || 0, now);
  return now;
}
function tidy(r, now){
  r.c = (r.c || []).filter(x => x[0] <= now + DAY); if (r.last > now) r.last = now; if (r.mt > now) r.mt = now;
  const top = now + RULES.gaps[RULES.gaps.length - 1] * DAY; if (r.due > top) r.due = top;
}

/* ---------- Mastery ---------- */
const credit = r => (r.c || []).reduce((s, x) => s + x[2], 0);
const gapFor = n => RULES.gaps[Math.max(0, Math.min(RULES.gaps.length - 1, Math.floor(n)))];
function stageK(k){ const r = getK(k); if (!r || !r.a) return "new"; if (r.sec) return "secure"; return credit(r) >= 1 ? "practising" : "learning"; }
const dueK = k => { const r = getK(k); return !!r && r.a > 0 && r.due <= Date.now(); };
/* Is there another question on this idea that this pupil could be given? */
const others = (id, ctx) => Object.keys(D.q).concat(Object.keys(D.sc)).filter(i => i !== id && kOf(i) === kOf(id) && D.eligible(i, ctx || contextFor(id)));
const contextFor = id => secret(id) ? {use:"unit", unit:item(id).t} : {use:"general"};
function openMixup(k, ids){ const r = getK(k); if (r && r.fl) return true; return ids.some(i => mixupsOf(i).some(c => (getM(c) || {}).st === 2)); }
function checkSecure(k, id, r){
  if (r.sec) return;
  const cs = r.c, first = cs[0], last = cs[cs.length - 1]; if (!last) return;
  const varied = new Set(cs.map(x => x[1])).size >= 2, oneOnly = !varied && !others(id).length;
  const span = (last[0] - first[0]) / DAY, since = cs.filter(x => !r.mt || x[0] > r.mt).reduce((s, x) => s + x[2], 0);
  if (credit(r) >= RULES.secureCredit && new Set(cs.map(x => dkey(x[0]))).size >= RULES.secureDays
    && span >= (oneOnly ? RULES.secureSpanOneQuestion : RULES.secureSpan) - 0.5 && (varied || oneOnly) && cs.some(x => x[3])
    && (!r.mt || since >= RULES.creditSinceMistake) && !openMixup(k, [id])) { r.sec = last[0]; r.was = r.was || last[0]; }
}

/* ---------- Recording an answer ----------
   e: {ok, conf, kind, pick, retry, sug}
   kind "obj" multiple choice or a scenario; "self" a typed answer the pupil judged; "partial" a partly helpful scenario choice; "seen" the answer was only looked at
   pick "w0" and so on, or a scenario option number. retry: a second go after the answer was shown. sug: what the marker suggested for a typed answer */
function observe(id, e){
  if (!item(id)) return null;
  const now = clock(), k = kOf(id), st = kStore(k), r = st[k] || (st[k] = blankK()), before = stageK(k);
  const fresh = !r.last || (now - r.last >= RULES.independentHours * HOUR && dkey(now) !== dkey(r.last)), indep = fresh && !e.retry;
  const since = r.last ? (now - r.last) / DAY : 0, wasMiss = r.miss > 0 || r.g || r.soft;
  if (e.kind === "seen") { r.last = now; if (r.a && e.soon) r.due = Math.min(r.due, now + DAY); return {before, after:before}; }
  r.a++; r.last = now; r.lq = id;
  const kind = e.kind === "split" ? e.kind0 || "obj" : e.kind;
  if (e.reason !== undefined && !e.retry) r.ap = e.ok ? (e.reason ? 1 : 2) : e.reason ? 3 : 4;   // decision and reason: both right, reason needed, action needed, both needed
  if (e.reason !== undefined && !!e.ok !== !!e.reason) {
    /* The two parts disagree. It isn't recall, and it isn't a mix-up either: nothing is added, nothing secured is lost and the idea comes back soon */
    if (!e.retry) { r.soft = 1; r.rs = e.ok ? 2 : 3; r.due = now + (e.ok ? RULES.needReason : RULES.needAction) * DAY; }
    return {before, after:stageK(k)};
  }
  e = Object.assign({}, e, {kind});
  if (e.ok) {
    if (!indep) { if (r.miss || r.soft) r.cor = now; }                                    // a retry, or a second question on the same day: practice only
    else if (e.conf === "guess") { r.g = 1; r.soft = 0; r.due = now + RULES.guess * DAY; }
    else {
      const lastC = r.c.length ? r.c[r.c.length - 1][0] : 0, gap = gapFor(r.n) * (r.u ? RULES.unsureFactor : 1);
      const early = lastC && !wasMiss && (now - lastC) / DAY < gap * RULES.tooSoon;
      if (!early) {
        let v = e.conf === "unsure" ? 0.5 : 1; if (e.kind === "self" && e.sug !== "correct") v = 0.5;
        r.c.push([now, id, v, e.kind !== "obj" ? 0 : e.reason ? 2 : 1]);   // 2: used in a situation, with the right reason
        if (r.c.length > 8) r.c.shift();
        r.n = Math.min(5, r.n + v); if (v === 1 && since >= gapFor(r.n)) r.n = Math.min(5, r.n + 1);   // remembered over a longer gap than planned
        r.miss = 0; r.g = 0; r.soft = 0; r.cor = 0; r.rs = 0; r.u = v < 1 ? 1 : 0;
        r.due = now + gapFor(r.n) * (v < 1 && r.n >= 1 ? RULES.unsureFactor : 1) * DAY;
        if (v === 1 && e.kind === "obj") clearing(id, r, now);
        checkSecure(k, id, r);
      } else if (e.conf !== "unsure") r.u = 0;
    }
  } else if (e.kind === "obj") {
    if (!e.retry) {
      if (!r.mt || dkey(r.mt) !== dkey(now) || !r.miss) {
        r.miss++;
        if (r.miss >= 2) { if (r.sec) { r.sec = 0; r.c = r.c.slice(-2); } else if (r.miss > 2) r.c = []; }   // two mistakes in a row on separate days: one stage down
      }
      r.mt = now; r.g = 0; r.cor = 0; r.rs = 0; r.n = Math.max(0, r.n - 2);
      if (e.conf === "sure") r.fl = {t:now, ok:[]};
      noteMixup(id, e, now);
    }
    r.due = now + (e.conf === "sure" || r.fl ? RULES.wrongSure : RULES.wrong) * DAY;
  } else if (e.kind === "partial") { r.soft = 1; r.due = now + RULES.partial * DAY; }
  else {                                                                                  // a typed answer the pupil marked as not quite yet
    const plain = e.sug === "none" || e.sug === "partial" || e.sug === "misconception";     // "I don't know", or marker and pupil agree. Otherwise the marker couldn't tell
    r.soft = 1; if (plain) r.n = Math.max(0, r.n - 1); r.due = now + (plain ? RULES.softWrong : RULES.unclear) * DAY;
  }
  return {before, after:stageK(k)};
}
function noteMixup(id, e, now){
  const c = showsOf(id)[e.pick]; if (!c) return;
  const store = mStore(id), old = getM(c), again = old && (dkey(old.t) !== dkey(now) || old.q !== id);
  store[c] = {st: e.conf === "sure" || again || (old && old.st === 2) ? 2 : 1, t:now, q:id, ok:[]};
}
/* Later evidence that an idea is no longer mixed up. One confident recall clears a possible mix-up. A persistent one needs two, on different days,
   the last at least a week later, and on a different question if there is one. */
function clearing(id, r, now){
  const enough = (f, q, alt) => new Set(f.ok.map(x => dkey(x[0]))).size >= RULES.clearRecalls && (now - f.t) / DAY >= RULES.clearAfterDays - 0.5 && (!alt || f.ok.some(x => x[1] !== q));
  if (r.fl) { r.fl.ok.push([now, id]); if (enough(r.fl, id, false)) { delete r.fl; if (!sensitive(id)) D.award("fixed"); } }
  mixupsOf(id).forEach(c => { const m = getM(c); if (!m || m.t >= now) return; m.ok.push([now, id]);
    const alt = Object.keys(MAP).some(i => i !== m.q && item(i) && mixupsOf(i).includes(c) && D.eligible(i, contextFor(id)));
    if (m.st === 1 || enough(m, m.q, alt)) { if (m.st === 2 && !sensitive(id)) D.award("fixed"); delete mem.m[c]; if (P().m) delete P().m[c]; } });
}

/* ---------- Choosing ---------- */
let rng = Math.random; const setRandom = f => { rng = f || Math.random; };
const seen = id => { const r = D.rec(id); return r ? r.a || 0 : 0; };
const lastSeen = id => { const r = D.rec(id); return r && r.h && r.h.length ? r.h[r.h.length - 1][0] : 0; };
/* Recent accuracy, to decide when to offer more challenge. Only unassisted answers to questions this pupil may see. */
function strong(){ const h = Object.values(P().q || {}).flatMap(r => r.h || []).sort((a, b) => b[0] - a[0]).slice(0, 20); return h.length >= RULES.strongFrom && h.filter(x => x[1] && x[2] !== "guess").length / h.length >= RULES.strongPupil; }
function pool(ctx, o){
  const ts = (o.topics || (ctx.use === "unit" ? [ctx.unit] : D.topics.map(t => t.id))).map(t => D.byId[t]).filter(Boolean);
  return ts.flatMap(t => t.qAll.concat(o.scenarios ? t.scAll : [])).filter(x => (!o.section || x.s === o.section) && (!o.used || !o.used.has(x.id)) && D.eligible(x, ctx)).map(x => x.id);
}
function tierOf(k, ids, now){
  const r = getK(k); if (!r || !r.a) return ids.some(i => mixupsOf(i).some(c => (getM(c) || {}).st === 2)) ? 1 : 8;
  if (openMixup(k, ids)) return 1;
  if (r.miss >= 2) return 2; if (r.miss || r.soft || r.cor) return 3; if (r.g) return 4;
  if (r.due <= now) return r.u ? 6 : 5;
  return 7;
}
function groups(ids, now){
  const g = {}; ids.forEach(i => { const k = kOf(i); (g[k] = g[k] || {k, ids:[]}).ids.push(i); });
  return Object.values(g).map(x => {
    const r = getK(x.k), t = topicOf(x.ids[0]); x.tier = tierOf(x.k, x.ids, now); x.stage = stageK(x.k); x.t = t.id; x.year = t.year;
    x.wait = !!r && r.a > 0 && (now - r.last < RULES.independentHours * HOUR || dkey(now) === dkey(r.last));   // seen today
    x.ready = !r || !r.a || (!x.wait && (r.due <= now || x.tier === 1 && now - r.last >= DAY * 0.5));
    const over = r && r.a && r.due <= now ? Math.min(8, (now - r.due) / DAY / Math.max(1, gapFor(r.n)) * 3) + (r.sec ? 0 : Math.min(3, Math.floor(r.n)) * 4) : 0;   // overdue, and close to becoming secure
    x.score = TIER[x.tier][1] + over + (x.year === P().me ? 4 : 0) + (x.ids.some(i => CORE.has(i)) ? 3 : 0) + rng() * 2;
    return x;
  });
}
/* Questions and scenarios together. An idea that only a scenario tests joins in once the pupil has met it */
const ideas = (ctx, o, now) => groups(pool(ctx, Object.assign({}, o, {scenarios:true})), now).filter(g => g.ids.some(i => !isSc(i)) || g.stage !== "new");
let CORE = new Set(); const setCore = () => { CORE = new Set(Object.values(D.hw).flatMap(t => (t.practise || []).map(p => p[0]).concat(t.apply || []))); };
/* Which question to use for an idea: one that can show the open mix-up, then a different one from last time, then the least used, then the right challenge */
function chooseItem(g, now, o){
  const r = getK(g.k) || blankK(), hard = o.hard || strong(), ready = g.stage === "practising" || g.stage === "secure";
  let list = g.ids.filter(i => !(o.used && o.used.has(i))); if (o.noSc) list = list.filter(i => !isSc(i));
  const s = i => { const x = item(i), d = x.d || (x.o ? 3 : 2);
    return (r.rs === 3 && isSc(i) ? 15 : r.rs === 2 && !isSc(i) ? 10 : 0) + (g.tier === 1 && mixupsOf(i).some(c => (getM(c) || {}).st === 2) ? 40 : 0) + (i !== r.lq ? 20 : 0) - Math.min(4, seen(i)) * 5 + (lastSeen(i) ? Math.min(5, (now - lastSeen(i)) / DAY / 14) : 5)
      + (ready || hard ? (demand(i) === "a" ? 6 : 0) + d * 2 : (demand(i) === "a" ? 0 : 5) - d) + rng(); };
  return list.sort((a, b) => s(b) - s(a))[0];
}
/* Fill a session from the best ideas, one question for each, without letting one topic take over */
function take(out, gs, n, o, now){
  const cap = o.cap || 99;
  for (const g of gs) {
    if (n <= 0) break; if (out.some(x => x.k === g.k)) continue;
    if (out.filter(x => x.t === g.t).length >= cap) continue;
    if (o.few !== undefined) o.noSc = out.filter(x => isSc(x.id)).length >= o.few;   // scenarios take longer to read
    const id = chooseItem(g, now, o); if (!id) continue;
    out.push({id, k:g.k, t:g.t, tier:g.tier, score:Math.round(g.score * 10) / 10, stage:g.stage, changed:!!(getK(g.k) && getK(g.k).lq && getK(g.k).lq !== id)}); n--;
  }
  return out;
}
/* Start with something the pupil can do, and keep the same topic or the same mix-up apart where possible */
function arrange(list){
  const left = list.slice(), out = [], easy = x => (x.tier === 7 ? 3 : 0) + (x.stage === "secure" ? 2 : x.stage === "practising" ? 1 : 0) - ((item(x.id).d || 2) / 10);
  left.sort((a, b) => easy(b) - easy(a)); if (left.length) out.push(left.shift());
  left.sort((a, b) => b.score - a.score);
  while (left.length) { const p = out[out.length - 1], pm = mixupsOf(p.id); let i = left.findIndex(x => x.t !== p.t && !mixupsOf(x.id).some(c => pm.includes(c))); if (i < 0) i = left.findIndex(x => !mixupsOf(x.id).some(c => pm.includes(c))); out.push(left.splice(Math.max(0, i), 1)[0]); }
  return out;
}
const SPLIT = {2:"You made a good choice last time. Let's look at the reason.", 3:"You knew the reason last time. Now use it."};
let last = null;
function finish(mode, list, order){ const out = (order ? arrange(list) : list).map(x => Object.assign(x, {why:TIER[x.tier][0], say:x.tier === 3 && (getK(x.k) || {}).rs ? SPLIT[getK(x.k).rs] : x.tier === 3 && !(getK(x.k) || {}).cor ? TIER[1][2] : TIER[x.tier][2] || (x.changed && x.stage !== "new" ? "Try this in a different situation." : "")})); last = {mode, rows:out.slice()}; return out; }
const by = gs => gs.slice().sort((a, b) => b.score - a.score), want = (gs, ts) => by(gs.filter(g => ts.includes(g.tier) && g.ready)), me = () => P().me;
/* When a lot is waiting, sessions bring back what the pupil has met before they add more that is new */
const busy = gs => gs.filter(g => g.tier <= 6 && g.ready).length >= RULES.dueShown;
/* The modes. Each keeps its own purpose. All start from the eligible pool. */
function pick(mode, o){
  o = Object.assign({}, o); const now = clock(), ctx = o.ctx || {use:"general"}; let out = [], n = o.n;
  if (mode === "quick5") {
    n = n || 5; o.cap = 3; const gs = groups(pool(ctx, o), now), own = gs.filter(g => g.year === me());
    take(out, want(gs, [1,2,3,4,5,6]), 3, o, now);                                         // what would help most
    if (busy(gs)) take(out, want(gs, [1,2,3,4,5,6]), 1, o, now); take(out, by(own.filter(g => g.tier === 8)), busy(gs) ? 1 : n - out.length - (out.length ? 1 : 0), o, now);   // something new from this year
    if (out.length < n) take(out, by(gs.filter(g => g.tier === 7 && !g.wait && ["practising","secure"].includes(g.stage))), 1, o, now);   // something they can do
    fill(out, gs, own, n, o, now); return finish(mode, out, true);
  }
  if (mode === "weekly") {
    n = n || 10; o.cap = 4; o.few = RULES.scenariosMax; const gs = ideas(ctx, o, now), own = gs.filter(g => g.year === me());
    take(out, want(gs, [1,2,3,4]), 3, o, now); take(out, want(gs, [5,6]), busy(gs) ? 5 : 2, o, now); take(out, by(own.filter(g => g.tier === 8)), busy(gs) ? 1 : 4, o, now);
    take(out, by(gs.filter(g => g.year < me() && !g.wait)), 1, o, now); fill(out, gs, own, n, o, now); return finish(mode, out, true);
  }
  if (mode === "target") {                                                                  // mistakes, guesses and unsure answers only: no padding
    o.few = RULES.scenariosMax; const gs = ideas(ctx, o, now); o.cap = 6; take(out, want(gs, [1,2,3,4,6]), n || 10, o, now);
    if (out.length < 5) { const fresh = by(gs.filter(g => g.tier <= 4 && !g.ready && g.ids.some(i => i !== (getK(g.k) || {}).lq))); take(out, fresh.map(g => Object.assign({}, g, {ids:g.ids.filter(i => i !== (getK(g.k) || {}).lq)})), 5 - out.length, o, now); }   // seen today: only a different question, as practice
    return finish(mode, out, true);
  }
  if (mode === "due") { o.few = RULES.scenariosMax; const gs = ideas(ctx, o, now); o.cap = 5; const d = by(gs.filter(g => g.stage !== "new" && !g.wait && getK(g.k).due <= now)); take(out, d, n || RULES.dueShown, o, now); if (out.length < (n || RULES.dueShown)) { o.cap = 99; take(out, d, (n || RULES.dueShown) - out.length, o, now); } return finish(mode, out, true); }
  if (mode === "topic") {                                                                   // the pupil chose the topics: share the session between them
    const gs = groups(pool(ctx, o), now), ts = [...new Set(gs.map(g => g.t))]; n = n || 10; o.cap = Math.max(1, Math.ceil(n / Math.max(1, ts.length)));
    take(out, want(gs, [1,2,3,4,5,6]), Math.ceil(n * 0.6), o, now); take(out, by(gs.filter(g => g.tier === 8)), n - out.length, o, now); fill(out, gs, gs, n, o, now);
    if (out.length < n) { o.cap = 99; fill(out, gs, gs, n, o, now); } if (out.length < n) moreQuestions(out, gs, n, o, now); return finish(mode, out, true);
  }
  if (mode === "section") { const gs = groups(pool(ctx, o), now); n = n || 5; take(out, by(gs), n, o, now); if (out.length < n) moreQuestions(out, gs, n, o, now); if (out.length < n) take(out, by(groups(pool(ctx, Object.assign({}, o, {section:null})), now)), n - out.length, o, now); return finish(mode, out, true); }
  if (mode === "scenarios") { const gs = groups(pool(ctx, Object.assign({}, o, {scenarios:true})).filter(i => D.sc[i]), now); take(out, by(gs), n || 5, o, now); if (out.length < (n || 5)) moreQuestions(out, gs, n || 5, o, now); return finish(mode, out, true); }
  return [];
}
/* Not enough priorities: ideas seen before (not today), then new ones, then anything eligible. Never anything that isn't. */
function fill(out, gs, own, n, o, now){
  [busy(gs) ? want(gs, [1,2,3,4,5,6]) : [], own.filter(g => g.tier === 8), gs.filter(g => !g.wait && g.tier !== 8), gs.filter(g => g.tier === 8 && g.year <= me()), gs].forEach(x => { if (out.length < n) take(out, by(x), n - out.length, o, now); });
  if (out.length < n && o.cap && o.cap < 99) { const c = o.cap; o.cap = 99; take(out, by(gs), n - out.length, o, now); o.cap = c; }
}
/* A long quiz on a small topic: a second question on an idea is allowed once every idea has had one */
function moreQuestions(out, gs, n, o, now){
  const have = new Set(out.map(x => x.id)); by(gs).flatMap(g => g.ids.map(i => [g, i])).filter(([, i]) => !have.has(i)).forEach(([g, i]) => { if (out.length < n) out.push({id:i, k:g.k, t:g.t, tier:7, score:1, stage:g.stage, changed:true}); });
}
/* After a mistake: another question on the same idea (A), or one that can show the same mix-up (C), or for the "similar" button a connected idea (B). */
function followUp(id, used, ctx, pickKey, near, o){
  ctx = ctx || contextFor(id); o = o || {}; const now = Date.now(), ok = i => i !== id && !used.has(i) && item(i) && D.eligible(i, ctx), all = Object.keys(D.q).concat(o.scenarios ? Object.keys(D.sc) : []);
  /* a scenario first after a scenario, a question first after a question, then the least used */
  const best = l => l.sort((a, b) => (isSc(a) === isSc(id) ? 0 : 1) - (isSc(b) === isSc(id) ? 0 : 1) || seen(a) - seen(b) || lastSeen(a) - lastSeen(b) || (item(a).d || 2) - (item(b).d || 2))[0];
  const shown = showsOf(id)[pickKey], k = kOf(id);
  const A = all.filter(i => kOf(i) === k && ok(i)); if (A.length) { const same = A.filter(i => isSc(i) === isSc(id)), L = isSc(id) && same.length ? same : A, m = shown ? L.filter(i => mixupsOf(i).includes(shown)) : []; return {id:best(m.length ? m : L), rel:"A"}; }
  const cs = shown ? [shown] : isSc(id) ? [] : mixupsOf(id), C = cs.length ? all.filter(i => mixupsOf(i).some(c => cs.includes(c)) && ok(i)) : []; if (C.length) return {id:best(C), rel:"C"};
  if (near) { const rk = REL[code(id)] || [], B = all.filter(i => rk.includes(code(i)) && secret(i) === secret(id) && ok(i)); if (B.length) return {id:best(B), rel:"B"};
    const x = item(id), S = all.filter(i => item(i).t === x.t && item(i).s === x.s && ok(i)); if (S.length) return {id:best(S), rel:"B"}; }
  return null;
}

/* ---------- Homework ---------- */
/* Remember: only from the earlier tasks the teacher chose. Within them, what this pupil needs most. With no history, a spread across the tasks. */
function remember(task, codes, n){
  const now = clock(), own = new Set((task.practise || []).map(p => p[0]).concat(task.apply || [])), ownK = new Set([...own].map(i => item(i) ? kOf(i) : ""));
  const bank = codes.filter(c => D.hw[c]).map(c => { const t = D.hw[c], core = (t.practise || []).map(p => p[0]), ks = new Set(core.filter(item).map(kOf)); return {c, core, ids:[...new Set(core.concat((t.questions || []).map(q => q.id).filter(i => D.q[i] && ks.has(kOf(i)))))]}; });
  const allowed = new Set(bank.flatMap(b => b.ids)), ctx = {use:"homework", task, ids:allowed};
  const ids = [...allowed].filter(i => D.q[i] && !own.has(i) && D.eligible(i, ctx)); let gs = groups(ids, now).filter(g => !ownK.has(g.k)); if (!gs.length) gs = groups(ids, now);
  const from = g => bank.filter(b => b.ids.some(i => g.ids.includes(i))).map(b => b.c), out = [], o = {used:own}, count = {};
  gs.forEach(g => { g.core = bank.some(b => b.core.some(i => g.ids.includes(i))); });
  while (out.length < n) {
    const left = gs.filter(g => !out.some(x => x.k === g.k)); if (!left.length) break;
    const val = g => (g.tier <= 6 && g.ready ? g.score : 20) + (g.core ? 6 : 0) - 25 * Math.min(...from(g).map(c => count[c] || 0)) - (g.wait ? 15 : 0);
    const g = left.sort((a, b) => val(b) - val(a))[0]; const before = out.length; take(out, [g], 1, o, now); if (out.length === before) { gs = gs.filter(x => x !== g); continue; } from(g).forEach(c => count[c] = (count[c] || 0) + 1);
  }
  return finish("remember", out, false);
}
/* Improve: at most improveMax questions, counting skipped and wrong ones together, in this order:
     wrong when sure, or wrong in a way that shows a known mix-up; skipped in Practise; other wrong answers; other skipped ones.
   A skipped question comes back as it was, because the pupil hasn't seen its answer. A wrong one never does, because they have: it brings a different
   question or situation on the same idea (A), or one that can show the same mix-up (C). If neither is allowed and unused, nothing is asked. The model answer is
   shown at the end and the idea comes back on another day. A connected idea (B) is never used as a stand-in. */
function improve(task, first, codes){
  const used = new Set(first.map(x => x.id)), out = [], read = [], why = {}, own = t => (t.questions || []).concat(t.scenarios || []).map(q => q.id);
  const ctx = {use:"homework", task, ids:new Set(own(task).concat((codes || []).flatMap(c => own(D.hw[c] || {}))))};
  const list = first.filter(x => !x.aside && (x.done ? !x.right : x.skipped)), rank = x => x.done ? (x.conf === "sure" ? 40 : showsOf(x.id)[x.pick] ? 35 : 20) + (x.src === "practise" ? 2 : x.src === "apply" ? 1 : 0) : x.src === "practise" ? 30 : 10;
  const rest = id => { read.push(id); };
  list.slice().sort((a, b) => rank(b) - rank(a)).forEach(x => {
    if (out.length >= RULES.improveMax) { why[x.id] = "limit"; return rest(x.id); }
    if (!x.done) { out.push({id:x.id, k:x.k, rel:"same", from:x.id, orig:x.src}); return; }
    const f = followUp(x.id, used, ctx, x.pick === undefined ? null : x.pick, false, {scenarios:true});
    if (!f) { why[x.id] = "none"; return rest(x.id); }
    used.add(f.id); out.push({id:f.id, k:isSc(f.id) ? "sc" : "q", rel:f.rel, from:x.id, orig:x.src});
  });
  return {items:out, read, why};
}
/* Push further: harder or applied questions from the same unit that weren't in the homework */
function push(task, used, n){
  const now = clock(), ctx = {use:"homework", task, ids:new Set((task.questions || []).map(q => q.id))}, t = D.byId[task.ko]; if (!t) return [];
  const ids = t.qAll.concat(t.scAll).filter(x => !used.has(x.id) && (task.secs || []).includes(x.s) && (demand(x.id) === "a" || demand(x.id) === "e" || (x.d || 2) >= 3) && D.eligible(x, ctx)).map(x => x.id);
  return finish("push", take([], groups(ids, now).sort((a, b) => (Math.max(...b.ids.map(i => (item(i).d || (D.sc[i] ? 3 : 2)))) - Math.max(...a.ids.map(i => (item(i).d || (D.sc[i] ? 3 : 2))))) || b.score - a.score), n, {used, hard:true}, now), false);
}

/* ---------- Summary and recommendation ---------- */
function summary(){
  const now = Date.now(), gs = ideas({use:"general"}, {}, now), c = {ideas:gs.length, secure:0, practising:0, learning:0, new:0, due:0, tricky:0};
  gs.forEach(g => { c[g.stage]++; if (g.stage !== "new" && !g.wait && getK(g.k).due <= now) c.due++; if (g.tier <= 4 && g.ready) c.tricky++; });
  const h = Object.values(P().q || {}).map(r => (r.h && r.h.length ? r.h[r.h.length - 1][0] : 0)); c.away = h.length ? Math.floor((now - Math.max(0, ...h)) / DAY) : 0;
  return c;
}
function recommend(){
  const s = summary(), n = Math.min(s.due, RULES.dueShown), w = D.monday(0), p = P();
  const started = s.ideas - s.new > 0;
  if (!s.ideas) return {title:"Nothing to revise yet", why:"Open your homework first. Questions appear here after your lessons.", act:"ko", mode:"view", btn:"Look at the organisers"};
  if (!started) return {title:"Start with Quick 5", why:"Five quick questions on your year's topics. It takes about two minutes.", act:"start", mode:"quick5", btn:"Start Quick 5"};
  if (s.away >= RULES.awayDays && s.due) return {title:"Welcome back", why:`Start with ${n === 1 ? "one idea" : n + " ideas"} you've met before. We've picked the most useful, so you don't need to catch up on everything.`, act:"start", mode:"due", btn:"Start a short review"};
  if (s.tricky >= 2 && s.tricky >= s.due / 3) return {title:"Check some tricky ideas", why:"These are ideas you mixed up, guessed or found hard. Another look on a different day helps them to stick.", act:"start", mode:"target", btn:"Check tricky ideas"};
  if (s.due >= 3) return {title:`Review ${n} ideas`, why:"You learned these a while ago. Recalling them now, just as you start to forget, helps you to remember them for longer.", act:"start", mode:"due", btn:"Start review"};
  if ((p.wc || {})[w] === undefined) return {title:"This week's challenge", why:"Ten questions that mix new ideas, earlier mistakes and review.", act:"start", mode:"weekly", btn:"Start the weekly challenge"};
  if (s.new) return {title:"Quick 5", why:"Keep going with ideas from your year that you haven't tried yet.", act:"start", mode:"quick5", btn:"Start Quick 5"};
  return {title:"What would you do?", why:"You know the facts well. Now use them in real-life situations.", act:"scen", mode:"sc", btn:"Try a scenario"};
}
/* Flashcards: ideas that need work first. Turning a card shows the answer, so it's never counted as recall. */
const answerSeen = ids => { ids.forEach(id => { if (item(id)) observe(id, {kind:"seen", soon:true}); }); D.save(); };   // a model answer was shown: not recall, and the idea comes back
const cardScore = id => { const t = tierOf(kOf(id), [id], Date.now()); return t === 7 || t === 8 ? 0 : 9 - t; };

/* ---------- Bringing earlier progress across (Release 3.4.2 and before) ----------
   Runs once. Days on which a question was recalled become recalls for its idea. A question that was secure keeps that: its idea starts as secure,
   with its old review date. The old question records stay as they were, so going back to the earlier website loses nothing. */
function migrate(){
  const p = P(); setCore();
  Object.keys(p.k || {}).concat(Object.keys(p.fc || {})).forEach(k => { if (/^p\./.test(k)) delete p.k[k]; });
  if (p.av) return clock();
  const now = Date.now(); p.k = p.k || {}; p.m = p.m || {};
  Object.keys(p.q || {}).forEach(id => {
    const q = p.q[id]; if (!q || !q.a || !item(id) || secret(id)) return;
    const k = kOf(id), r = p.k[k] || (p.k[k] = blankK()); r.a += q.a; r.last = Math.max(r.last, q.h && q.h.length ? q.h[q.h.length - 1][0] : 0) || now - DAY; r.lq = id;
    (q.days || []).forEach(d => { const m = /^(\d+)-(\d+)-(\d+)$/.exec(d); if (!m) return; const ts = new Date(+m[1], +m[2] - 1, +m[3], 12).getTime(); if (ts <= now && !r.c.some(x => dkey(x[0]) === dkey(ts))) r.c.push([ts, id, 1, 1]); });
    r.c.sort((a, b) => a[0] - b[0]); r.c = r.c.slice(-8);
    if (!q.ok) { r.miss = 1; r.mt = r.last; r.due = now; if (q.conf === "sure") r.fl = {t:r.last, ok:[]}; }
    else { if (q.conf === "guess") r.g = 1; if (q.conf === "unsure") r.u = 1; r.due = r.due ? Math.min(r.due, q.due || now) : q.due || now; }
    if (q.ok && (q.days || []).length >= 3) { r.sec = r.last; r.was = r.last; r.old = 1; }
    r.n = Math.min(4, r.c.length);
  });
  p.av = 1; clock(); D.save();
}
D.adapt = {RULES, TIER, kOf, stageK, dueK, getK, getM, observe, pick, followUp, remember, improve, push, summary, recommend, migrate, setCore, setRandom, cardScore, answerSeen, isSc, mixupsOf, showsOf, demand, others, clock, strong,
  why:() => last, MAP, mem:() => mem};
})();
