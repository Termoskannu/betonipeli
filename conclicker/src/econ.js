// Pelin tila, talous ja tallennus. Ei piirtoa eikä DOMia, joten samaa koodia voi simuloida (tools/simu.mjs).
import { SITES, CHAPTERS, CREW, GEAR, SKILLS, TIERS, BOTTLES, STARS, OUTFITS, STORY, CONDS, DAILY, ACH, BOOSTS } from './data.js';

export const T = {           // tahtiin vaikuttavat luvut yhdessä paikassa
  work0: 40, workG: 3.85,    // valun työmäärä: ensimmäinen kohde ja kasvu kohteesta toiseen
  avaruus: 22, workA: 2.2,   // avaruudessa työ kasvaa hitaammin, koska koneet on jo hankittu
  pay0: 22, payG: 4.05,      // valun palkkio
  phase: [1.15, .6, 1, 1, .8],
  crewG: 1.09, crewDps: 1.3,
  handG: 1.11, hand0: 1.4,
  stG: 1.13, bossWork: 1.9, bossPay: 3, bossTime: 45, bossLisa: 20, // jokainen epäonnistunut tarkastus antaa seuraavaan näin monta sekuntia lisää
  offline: 4,
  // vauhdin tasoitus: porukan vaiheaika T (s) muuttuu muotoon t0·(T/t0)^e, joten hitaat hetket nopeutuvat ja hurjat rauhoittuvat
  t0: 8, e: .26, h0: 9, hits: 7
};
export const KEY = 'betoni2';
const RUN = () => ({ m: 0, site: 0, pour: 0, crew: [0, 0, 0, 0, 0], hand: 1, st: 0, gear: {}, fails: 0 });
export const fresh = () => ({
  v: 1, ...RUN(), best: 0, runs: 0, done: {},
  xp: 0, lvl: 1, kehut: 0, sk: {}, bottles: [0, 0, 0, 0], pity: 0, stars: {}, outfits: { perus: 1 }, wear: 'perus', story: 0,
  n: {}, ach: {}, goal: 0, seen: {}, day: null, streak: 0, tasks: [], putki: 0, putkiDay: '',
  boost: {}, cd: {}, t: Date.now(), snd: 1, mus: 1, fore: 1, first: Date.now()
});
export let S = fresh();
export const setS = s => { S = s; };

/* ---- kaavat ---- */
export const siteOf = i => SITES[Math.min(i, SITES.length - 1)];
export const chapOf = i => CHAPTERS[siteOf(i).c];
export const isBoss = () => S.pour >= 4;
export const work = (i = S.site, j = S.pour) => T.work0 * T.workG ** Math.min(i, T.avaruus) * T.workA ** Math.max(0, i - T.avaruus) * (1 + .35 * Math.min(j, 3)) * (j >= 4 ? T.bossWork : 1) * (i === 0 ? [.42, .5, .65, .8, .55][Math.min(j, 4)] : 1);
export const basePay = i => T.pay0 * T.payG ** i;
const miles = L => { let m = 0; for (const q of [10, 25, 50]) if (L >= q) m++; if (L >= 100) m += Math.floor((L - 50) / 50); return m; };
export const nextMile = L => L < 10 ? 10 : L < 25 ? 25 : L < 50 ? 50 : (Math.floor(L / 50) + 1) * 50;
export const mileMul = L => 2 ** miles(L);
export const sk = id => S.sk[id] || 0;
let bon = null;
export const dirty = () => { bon = null; };
export function bonus() {
  if (bon) return bon;
  const b = { pay: 1, crew: 1, hand: 1, role: [1, 1, 1, 1, 1, 1] };
  const add = q => { for (const k of ['pay', 'crew', 'hand']) if (q[k]) b[k] *= 1 + q[k]; };
  for (let i = 0; i < S.story; i++) add(STORY[i].b);
  for (const o of OUTFITS) if (S.outfits[o.id]) add({ pay: (o.b.pay || 0) * (S.wear === o.id ? 1 : .25), crew: (o.b.crew || 0) * (S.wear === o.id ? 1 : .25), hand: (o.b.hand || 0) * (S.wear === o.id ? 1 : .25) });
  for (const s of STARS) if (S.stars[s.id]) b.role[s.r] *= 1.5 + .5 * S.stars[s.id];
  for (const g of GEAR) if (S.gear[g.id]) b.role[g.r] *= 2;
  const lv = 1 + .04 * (S.lvl - 1), ac = 1 + .02 * Object.keys(S.ach).length;
  b.crew *= lv * 1.2 ** sk('crew'); b.hand *= lv * 1.25 ** sk('hand'); b.pay *= ac * 1.2 ** sk('pay');
  return bon = b;
}
export const boosted = id => (S.boost[id] || 0) > Date.now();
export const OWN = .5; // oman työn osuus palkkiosta: kaikki itse = +50 %
export const crewDps = r => { const b = bonus(), L = S.crew[r]; return L * T.crewDps * mileMul(L) * b.role[r] * b.crew; };
const even = (t, t0) => t0 * (t / t0) ** T.e;
// osuus vaiheesta: porukka sekunnissa ja käsi yhdellä vedolla. Tehosteet kertovat vauhdin tasoituksen päälle täysimääräisesti
export const crewRate = (p, w) => { const d = crewDps(p); return d ? (boosted('kahvi') ? 3 : 1) * (boosted('virta') ? 2 : 1) / even(w / d, T.t0) : 0; };
export const handRate = (p, w) => (boosted('virta') ? 2 : 1) / (T.hits * even(w / (T.hits * handPow(p)), T.h0));
export const handPow = r => { const b = bonus(); return (S.hand * T.hand0 * mileMul(S.hand) * b.role[5] + .16 * crewDps(r)) * b.hand; };
export const payout = (q = 0, i = S.site, j = S.pour, cond) => basePay(i) * (1 + .28 * Math.min(j, 3)) * (j >= 4 ? T.bossPay : 1) * (1 + .5 * q) * bonus().pay * (cond ? CONDS[cond].pay : 1) * (boosted('urakka') ? 3 : 1);
export const phaseWork = (p, i, j) => work(i, j) * T.phase[p];
// Porukan oma tahti: kuinka kauan valu kestää ilman pelaajaa
export function autoTime() { let t = 1.5; for (let p = 0; p < 5; p++) { const d = crewRate(p, phaseWork(p, S.site, Math.min(S.pour, 3))); if (!d) return Infinity; t += 1 / d; } return t; }
export const rentMul = () => S.st ? (1 + .12 * S.st) * mileMul(S.st) : 0;
export const rent = () => { let r = 0; for (let i = 0; i < S.site; i++) r += basePay(i) * .006; return r * rentMul() * bonus().pay; };
export const income = () => rent() + payout(0, S.site, Math.min(S.pour, 3)) / autoTime();
export const bossTime = () => T.bossTime + 5 * sk('boss') + Math.min(240, T.bossLisa * S.fails);
export const korkoN = () => Math.max(2, (S.site < 3 ? 3 : S.site < 12 ? 4 : 5) - sk('few'));
export const korkoWin = () => .12 * 1.2 ** sk('eye');           // täydellisen osuman puolikas sekunteina
export const scale = () => basePay(S.site) * bonus().pay;

/* ---- ostot ---- */
const bulk = (b, g, L, n) => b * g ** L * (g ** n - 1) / (g - 1);
const maxN = (b, g, L, m) => Math.max(0, Math.floor(Math.log(m * (g - 1) / (b * g ** L) + 1) / Math.log(g) + 1e-9));
const line = k => k < 5 ? [CREW[k].cost, T.crewG, S.crew[k]] : k === 5 ? [12, T.handG, S.hand - 1] : [900, T.stG, S.st];
export function price(k, n = 1) { const [b, g, L] = line(k); return bulk(b, g, L, n); }
export function buyN(k, mode) { const [b, g, L] = line(k); if (mode === 'max') return Math.max(1, maxN(b, g, L, S.m)); if (mode === 'mile') { const real = k === 5 ? S.hand : L; return nextMile(real) - real; } return mode; }
export function buy(k, n) {
  const c = price(k, n); if (S.m < c) return false; S.m -= c;
  if (k < 5) S.crew[k] += n; else if (k === 5) S.hand += n; else S.st += n;
  stat('train', n); dirty(); return true;
}
export const gearCost = g => g.c;
export const gearOpen = g => !S.gear[g.id] && S.site >= g.at && (g.t === 0 || S.gear[g.r + '_' + (g.t - 1)]);
export function buyGear(g) { const c = gearCost(g); if (S.m < c || S.lvl < g.lvl || S.gear[g.id]) return false; S.m -= c; S.gear[g.id] = 1; dirty(); return true; }
export const skCost = s => Math.round(s.c * s.k ** sk(s.id));
export function buySkill(s) { const c = skCost(s); if (S.kehut < c || sk(s.id) >= s.max) return false; S.kehut -= c; S.sk[s.id] = sk(s.id) + 1; dirty(); return true; }
export const storyCost = () => STORY[S.story]?.c ?? Infinity;
export function payStory() { const c = storyCost(); if (S.m < c) return null; S.m -= c; dirty(); return STORY[S.story++]; }

// Suositus: mikä osto nopeuttaa valuja eniten rahaa kohden. Palauttaa rivin 0–6 tai koneen.
export function advise() {
  if (S.site === 0 && S.pour < 4) { for (let k = 0; k <= S.pour && k < 5; k++) if (!S.crew[k]) return { k, c: price(k) }; }
  const un = S.crew.findIndex((L, k) => !L && crewOpen(k)); if (un >= 0) return { k: un, c: price(un) };
  const tot = (p => { let t = 0; for (let k = 0; k < 5; k++) t += phaseWork(k) / p(k); return t; });
  const now = tot(k => crewDps(k) + 6 * handPow(k)); let best = null;
  const tryIt = (o, c, f) => { const v = Math.log(now / f) / c ** .8; if (!best || v > best.v) best = { ...o, c, v }; };
  for (let k = 0; k < 6; k++) { const L = k < 5 ? S.crew[k] : S.hand, n = Math.min(nextMile(L) - L, 5); if (k < 5 && !crewOpen(k)) continue;
    const m = mileMul(L + n) * (L + n) / (mileMul(L) * L); tryIt({ k }, price(k, n), k < 5 ? tot(q => (crewDps(q) + 6 * handPow(q)) * (q === k ? m : 1)) : tot(q => crewDps(q) + 6 * handPow(q) * (1 + (m - 1) * .7))); }
  for (const g of GEAR) if (gearOpen(g) && S.lvl >= g.lvl) tryIt({ g }, gearCost(g), g.r < 5 ? tot(q => (crewDps(q) + 6 * handPow(q)) * (q === g.r ? 2 : 1)) : tot(q => crewDps(q) + 12 * handPow(q)));
  return best;
}
export const crewOpen = k => S.site > 0 || S.runs > 0 || S.pour >= k || S.crew[k] > 0;
export const stOpen = () => S.site >= 2 || S.runs > 0;

/* ---- kokemus, tilastot, saavutukset ---- */
export const need = L => 16 + 6 * L;
export function addXp(x) { S.xp += x; let up = 0; while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; up++; } if (up) dirty(); return up; }
export const events = [];     // käyttöliittymä lukee tästä saavutukset ja päivän tehtävät
export function stat(id, n = 1) {
  S.n[id] = (S.n[id] || 0) + n;
  for (const a of ACH) if (a[0] === id) a[1].forEach((q, i) => { const k = id + i; if (S.n[id] >= q && !S.ach[k]) { S.ach[k] = 1; dirty(); events.push({ ach: a, q, i }); } });
  for (const t of S.tasks) if (!t.ok && DAILY.find(d => d.id === t.id).ev === id) { t.n += n; if (t.n >= t.q) { t.n = t.q; t.ok = 1; events.push({ task: t }); } }
}
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
export function newDay(rand = Math.random) {
  const k = dayKey(new Date()); if (S.day === k) return false;
  const y = new Date(); y.setDate(y.getDate() - 1); S.streak = S.day === dayKey(y) ? S.streak + 1 : 1; S.day = k;
  const pool = DAILY.slice().sort(() => rand() - .5).slice(0, 3); S.tasks = pool.map(d => ({ id: d.id, q: d.q, n: 0, ok: 0, got: 0 })); return true;
}
export const today = () => dayKey(new Date());

/* ---- valun eteneminen ---- */
export const lvlLock = (i = S.site) => { const c = chapOf(i); return S.lvl < c.lvl ? c.lvl : 0; };
// Valu valmis. q = laatu 0…1. Palauttaa, mitä pelaaja sai.
// filler = tarkastusta odottaessa tehtävä tavallinen valu, joka ei vie kohdetta eteenpäin.
export function finishPour(q, cond, rush, filler, rand = Math.random) {
  const boss = isBoss() && !filler, stars = q >= .72 ? 3 : q >= .34 ? 2 : 1, pay = payout(q, S.site, filler ? 3 : S.pour, cond) * (rush ? 3 : 1);
  S.m += pay; stat('pour'); if (stars === 3) stat('star3');
  const r = { pay, stars, boss, up: 0, bottle: -1, kehut: 0, next: false }; r.xp = 7 + stars * 3 + (boss ? 12 : 0); r.up = addXp(r.xp);
  const ch = (.08 + .07 * stars + (boss ? .5 : 0)) * (1 + .25 * sk('nose')); S.pity += ch;
  if (S.site + S.pour > 1 && (rand() < ch || S.pity > 2.2)) r.bottle = addBottle(boss, rand);
  if (boss) { stat('boss'); r.kehut = 1 + (stars === 3 ? 1 : 0); S.kehut += r.kehut; S.fails = 0; S.done[siteOf(S.site).id] = 1; r.next = true; S.site++; S.pour = 0; S.best = Math.max(S.best, S.site); } else if (!filler) S.pour++;
  dirty(); return r;
}
export function addBottle(boss, rand = Math.random) {
  let x = rand() * 100, k = 0; for (; k < 3; k++) { x -= TIERS[k].w; if (x < 0) break; } if (boss && k < 3 && rand() < .4) k++;
  S.pity = 0; S.bottles[k]++; stat('bottle'); return k;
}
export const bottleName = (k, rand = Math.random) => BOTTLES[k][Math.floor(rand() * BOTTLES[k].length)];
// Laatikon sisältö arvotaan. Harvinaisempi laatikko antaa varmemmin asun tai huipputekijän.
export function openBox(k, rand = Math.random) {
  const t = TIERS[k]; if (S.bottles[k] < t.need) return null; S.bottles[k] -= t.need; stat('open'); const out = [];
  const cash = scale() * [4, 9, 20, 60][k] * (.7 + rand() * .6); S.m += cash; out.push({ t: 'cash', v: cash });
  if (rand() < [.22, .5, .85, 1][k]) {
    const no = OUTFITS.filter(o => o.tier <= k && !S.outfits[o.id]), sp = STARS.filter(s => s.tier <= k);
    if (no.length && (rand() < .5 || !sp.length)) { const o = no.sort((a, b) => b.tier - a.tier)[Math.floor(rand() * Math.min(2, no.length))]; S.outfits[o.id] = 1; out.push({ t: 'outfit', v: o }); }
    else if (sp.length) { const s = sp[Math.floor(rand() * sp.length)]; S.stars[s.id] = (S.stars[s.id] || 0) + 1; out.push({ t: 'star', v: s, n: S.stars[s.id] }); }
  }
  if (rand() < [.2, .4, .7, 1][k]) { const v = [1, 2, 4, 10][k]; S.kehut += v; out.push({ t: 'kehut', v }); }
  dirty(); return out;
}
// Tarkastus epäonnistui: maine ei laske, mutta betoni menee hukkaan
export const wasteCost = () => Math.min(S.m * .15, basePay(S.site) * bonus().pay * .8);
export function failBoss() { const c = wasteCost(); S.m -= c; S.fails++; return c; }

/* ---- uusi firma (prestige) ---- */
export const PRES = 9;
export const presGain = () => S.site < PRES ? 0 : Math.floor(12 + 6 * (S.site - PRES) + 1.2 * (S.site - PRES) ** 2);
export function prestige() {
  const g = presGain(); if (!g) return 0; const s0 = Math.min(sk('start'), S.best); Object.assign(S, RUN()); S.kehut += g; S.runs++; S.site = s0;
  if (s0) { S.m = basePay(s0) * 12; for (let k = 0; k < 5; k++) S.crew[k] = Math.max(1, Math.round(s0 * 9)); S.hand = 1 + s0 * 7; }
  S.boost = {}; dirty(); return g;
}

/* ---- tallennus ja poissaolo ---- */
export function offline(now = Date.now()) {
  const cap = (T.offline + 4 * sk('night')) * 3600, dt = Math.max(0, (now - S.t) / 1000), s = Math.min(cap, dt);
  return { s: dt, capped: dt > cap, m: s < 60 ? 0 : (rent() + .5 * (isFinite(autoTime()) ? payout(0, S.site, Math.min(S.pour, 3)) / autoTime() : 0)) * s };
}
let mem = null;
export function save() { S.t = Date.now(); const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch (e) { mem = j; } return j; }
export function revive(o) { const f = fresh(); if (!o || typeof o !== 'object' || !Array.isArray(o.crew)) return false; S = Object.assign(f, o); dirty(); return true; }
export function load() { let j = mem; try { j = localStorage.getItem(KEY); } catch (e) {} if (!j) return false; try { return revive(JSON.parse(j)); } catch (e) { return false; } }
export const exportSave = () => btoa(unescape(encodeURIComponent(save())));
export function importSave(t) { try { return revive(JSON.parse(decodeURIComponent(escape(atob(t.trim()))))); } catch (e) { return false; } }

/* ---- luvut ---- */
const U = ['', ' t', ' milj.', ' mrd', ' bilj.', ' tbilj.', ' trilj.', ' ttrilj.', ' kvadr.', ' tkvadr.', ' kvint.'];
const nf = d => new Intl.NumberFormat('fi-FI', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const nf0 = nf(0), nf1 = nf(1), nf2 = nf(2);
export function fmt(v) {
  if (!isFinite(v)) return '∞'; if (v < 0) return '−' + fmt(-v); if (v < 100 && v % 1 > .05 && v < 10) return nf1.format(v); if (v < 1e4) return nf0.format(Math.floor(v));
  let e = Math.min(U.length - 1, Math.floor(Math.log10(v) / 3)); const q = v / 1000 ** e; return (q < 10 ? nf2 : q < 100 ? nf1 : nf0).format(Math.floor(q * 100 + 1e-6) / 100) + U[e];
}
export const m2 = v => v >= 1e6 ? fmt(v / 1e6) + ' km²' : nf0.format(Math.round(v)) + ' m²';
export const stName = () => S.st < 20 ? 'Betonimylly' : S.st < 45 ? 'Betoniasema' : 'Betonitehdas';
export const eur = v => fmt(v) + ' €';
export const clock = s => { s = Math.max(0, Math.ceil(s)); return s >= 3600 ? Math.floor(s / 3600) + ' h ' + Math.floor(s % 3600 / 60) + ' min' : s >= 60 ? Math.floor(s / 60) + '.' + String(s % 60).padStart(2, '0') : s + ' s'; };
