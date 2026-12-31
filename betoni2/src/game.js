// Valun kulku: vaiheet, sormen työ, korot, tarkastusvalu, yllätykset ja siirtyminen kohteesta toiseen.
import * as E from './econ.js';
import { S } from './econ.js';
import { PHASES, CONDS, SAY, SITES, BOOSTS, STORY } from './data.js';
import { sfx, vib, music } from './audio.js';

const AREA = [0, -1, 1, 2, 3], CYC = 1.35, HIT = .95, pick = a => a[Math.random() * a.length | 0];
export class Game {
  constructor(yard, ui, hooks) { Object.assign(this, { yard, ui, hooks, pause: 0, combo: 0, evT: 35, godT: 150, sayT: 9, foreT: 0, hits: 0, tip: [0, 0], hold: 0 }); }
  begin() { this.yard.build(S.site, Math.min(4, S.pour)); this.newPour(); }
  /* ---- valu ---- */
  bossReady() { return S.pour >= 4 && !E.lvlLock(Math.min(S.site + 1, SITES.length - 1)); }
  newPour(boss) {
    if (boss === undefined) boss = this.bossReady() && !S.fails; this.boss = !!boss; this.filler = S.pour >= 4 && !boss; this.first = S.site === 0 && !S.runs;
    this.phases = this.first ? [0, 1, 2, 3, 4].slice(0, S.pour + 1) : [0, 1, 2, 3, 4]; const y = this.yard; y.slab.reset(); y.clearFlags(); y.korko(null); this.q = { k: 0, kn: 0, g: 0 }; this.own = 0; this.cond = null; this.rushLeft = 0;
    if (!boss && S.site >= 3 && Math.random() < .28 + Math.min(.2, S.site * .012)) { this.cond = pick(S.site >= 5 ? ['sade', 'helle', 'tuuli', 'kiire'] : ['sade', 'tuuli']); if (E.chapOf(S.site).space && this.cond === 'sade') this.cond = 'tuuli'; }
    if (this.cond === 'kiire') this.rushLeft = CONDS.kiire.rush; this.rushOk = this.cond === 'kiire';
    y.fx.weather(this.cond === 'sade' ? 'sade' : y.M.snow ? 'lumi' : null); this.time = E.bossTime(); this.mode = 'work'; this.modeT = 0; this.pi = -1; this.stuck = 0;
    if (boss) { y.callBoss(5); sfx.boss(); } this.enter(0); this.ui.pour();
  }
  enter(i) { this.pi = i; const p = this.ph = this.phases[i]; music(Math.min(3, i), E.chapOf(S.site).space ? 1 : this.boss ? 2 : 0); this.gT = 0; this.job = null; this.yard.slab.gloss(0, 0, 1, 0);
    if (p === 1) { this.pts = this.yard.slab.points(E.korkoN()); this.k = 0; this.prog = 0; this.cyc = -.25; } else this.yard.slab.start(AREA[p]); this.ui.phase(); }
  work() { return E.phaseWork(this.ph, S.site, this.boss ? 4 : Math.min(S.pour, 3)) * (this.cond ? CONDS[this.cond].work : 1); }
  progress() { return this.ph === 1 ? (this.k + Math.min(1, this.prog)) / this.pts.length : this.yard.slab.frac; }
  tick(dt, t) {
    const y = this.yard, st = { ph: -1, trucks: 0, tip: this.tip, flow: 0, cheer: 0, hand: 0 }; this.modeT += dt; if (this.pause) dt = 0;
    this.combo = Math.max(0, this.combo - dt * (this.hold ? .12 : .45));
    if (this.mode === 'work' && dt) { this.step(dt, t); }
    if (this.mode === 'work') { st.ph = this.ph; st.trucks = this.ph === 0; st.job = this.job; if (this.hold) this.ownT = .35; else this.ownT = Math.max(0, (this.ownT || 0) - dt); st.own = this.ownT > 0 ? (this.ph === 1 ? [this.pts[this.k][0] + (S.crew[1] ? .9 : 0), this.pts[this.k][1]] : this.tip) : null; st.hand = this.hold; if (this.ph === 0) {  } }
    if (this.mode === 'end') { st.cheer = this.modeT < 1; if (this.modeT > (this.res.next ? 1e9 : .95) && !this.pause) { this.lift(); this.newPour(); } }
    if (this.mode === 'site') st.cheer = 1; this.st = st;
    if (dt) this.life(dt);
  }
  lift() { const s = this.yard.slab.g; s.position.y = -.35; this.yard.anim.push({ t: 0, d: .3, f: q => { s.position.y = -.35 * (1 - q) ** 2; } }); }
  step(dt, t) {
    const y = this.yard, sl = y.slab, w = this.work();
    if (this.boss) { this.time -= dt; if (this.time <= 0) return this.failBoss(); } if (this.rushLeft > 0) { this.rushLeft -= dt; if (this.rushLeft <= 0) { this.rushOk = false; this.ui.toast('Kiire voitti', 'Palkkio on tavallinen'); } }
    if (this.stuck > 0) this.stuck -= dt;
    if (this.ph === 1) { this.cyc += dt; if (this.cyc > CYC) this.cyc = -.12; const p = this.pts[this.k], per = w / this.pts.length; this.job = S.crew[1] ? { x: p[0], z: p[1], v: 3 } : null; this.prog += Math.min(dt / .3, E.crewDps(1) / per * dt); const r = 2.15 - Math.max(0, this.cyc) / HIT * 1.15; y.korko(p, r, this.prog, Math.abs(this.cyc - HIT) < E.korkoWin()); if (this.prog >= 1) this.take(.25, 1); return; }
    const d = E.crewDps(this.ph) * (this.stuck > 0 && this.ph === 0 ? .15 : 1), cap = dt / .85; this.job = d ? sl.crew(Math.min(cap, d / w * dt), dt) : null;
    if (E.boosted('talkoot') && Math.random() < dt * 9) { const c = sl.order[Math.min(sl.order.length - 1, sl.i + (Math.random() * 60 | 0))], p = sl.pos(c); sl.brush(p[0], p[1], Math.min(.09, E.handPow(this.ph) * 1.6 / w)); y.fx.dust(p[0], p[1] + .9, 1); }
    if (this.ph === 3) { if (!this.gl || this.gT <= 0) { const L = sl.cells.filter(k => sl.v[k] < sl.area + 1); if (L.length) { this.gl = sl.pos(L[Math.random() * L.length | 0]); this.gT = 1.7; } } this.gT -= dt; sl.gloss(this.gl[0], this.gl[1], 1.05, Math.min(1, this.gT * 3)); }
    if (sl.frac > .99995) this.next();
  }
  next() { this.yard.slab.gloss(0, 0, 1, 0); if (this.ph !== 1) this.yard.slab.finish(); if (this.pi + 1 >= this.phases.length) return this.finish(); sfx.phase(); this.enter(this.pi + 1); }
  /* ---- pelaajan käsi ---- */
  touch(x, z, down) {
    if (this.pause || this.mode !== 'work') return; if (this.ph === 1) { if (down) this.tapKorko(); return; }
    this.tip = [Math.max(-3.1, Math.min(3.1, x)), Math.max(-2.3, Math.min(2.3, z))]; const now = performance.now();
    if (down) this.last = [x, z]; else { const d = Math.hypot(x - this.last[0], z - this.last[1]); if (d < .32) return; this.last = [x, z]; } if (now - (this.lastHit || 0) < 62) return; this.lastHit = now; this.combo = Math.min(1, this.combo + .045);
    const w = this.work(); let k = 1 + this.combo; const crit = Math.random() < .045; if (crit) k *= 6; if (this.ph === 3 && this.gl && this.gT > 0 && Math.hypot(x - this.gl[0], z - this.gl[1]) < 1.15) { k *= 3; this.q.g++; this.gT -= .45; this.ui.float(x, z, 'Kiilto!', 'gold'); sfx.good(); }
    const f0 = this.yard.slab.frac; this.yard.slab.brush(x, z, Math.min(.16, E.handPow(this.ph) * k / w)); this.own += Math.max(0, this.yard.slab.frac - f0); this.fxHit(x, z); sfx.tap(this.ph); if (crit) { sfx.crit(); vib(15); this.ui.float(x, z, 'Täysosuma!', 'gold'); this.hooks.shake(.12); }
  }
  fxHit(x, z) { const f = this.yard.fx, Z = z + .9; if (this.ph === 0) { f.splat(x, Z); f.splat(x, Z); } else if (this.ph === 4) for (let i = 0; i < 4; i++) f.spray(x, .8, Z - .4); else f.one(x, .3, Z, (Math.random() - .5) * 2, 1.4, (Math.random() - .5) * 2, .045, .4, '#c9cfcf'); }
  tapKorko() {
    if (this.cyc < .25) return; const e = Math.abs(this.cyc - HIT), w = E.korkoWin(), p = this.pts[this.k];
    if (e <= w) { this.ui.float(p[0], p[1], 'Täydellinen!', 'gold'); sfx.perfect(this.k); vib(20); E.stat('perf'); this.yard.fx.burst(p[0], .4, p[1] + .9, 10, ['#ffc21a', '#fff6d0', '#1fbf62'], 1.8, .06, 3); this.take(1); }
    else if (e <= w * 2.4) { this.ui.float(p[0], p[1], 'Hyvä', 'ok'); sfx.good(); this.take(.6); }
    else { this.ui.float(p[0], p[1], this.cyc < HIT ? 'Liian aikaisin' : 'Liian myöhään', 'bad'); sfx.miss(); this.cyc = -.3; }
  }
  take(q, auto) { const p = this.pts[this.k]; this.q.k += q; this.q.kn++; this.yard.slab.pad(p[0], p[1]); this.yard.flag(this.k, p); if (!auto) this.own += 1 / this.pts.length; if (auto) sfx.phase(); this.k++; this.prog = 0; this.cyc = -.22; if (this.k >= this.pts.length) { this.yard.korko(null); this.k = this.pts.length - 1; this.prog = 1; this.next(); } }
  quality() { const k = this.q.kn ? this.q.k / this.q.kn : .6; return Math.min(1, this.phases.includes(3) ? k * .72 + Math.min(1, this.q.g / 3) * .28 : k); }
  /* ---- valun loppu ---- */
  finish() {
    const y = this.yard, j = S.pour, q = this.quality(), site = S.site; const r = this.res = E.finishPour(q, this.cond, this.rushOk && this.rushLeft > 0, this.filler); r.own = Math.min(1, this.own / this.phases.length); const ex = r.pay * E.OWN * r.own; S.m += ex; r.pay += ex; if (r.m) r.m += ex; this.mode = 'end'; this.modeT = 0; y.clearFlags(); y.fx.coins(0, .9, r.boss ? 26 : 12); sfx.coin(); if (r.bottle >= 0) this.ui.bottle(r.bottle, E.bottleName(r.bottle));
    if (r.up) this.ui.levelUp(r.up); if (!this.filler && j < 4) y.addPart(j); if (r.boss) { this.mode = 'site'; this.hooks.orbit(1); y.addPart(4); y.boss.mood = 'cheer'; if (!y.boss.on) y.callBoss(6); y.boss.stay = y.boss.t + 5; y.fx.confetti(); sfx.win(); vib([30, 40, 60]); setTimeout(() => this.ui.siteDone(site, r), 1700); } else this.ui.result(r, q); E.save();
  }
  failBoss() { const c = E.failBoss(); this.mode = 'end'; this.modeT = -.8; this.res = {}; this.yard.korko(null); this.yard.boss.mood = 'yell'; this.yard.callBoss(4); sfx.fail(); vib(120); this.hooks.shake(.35); this.ui.bossFail(c); E.save(); }
  callBoss() { if (!this.bossReady() || this.boss) return; this.lift(); this.newPour(true); }
  async leave() { // seuraavalle työmaalle
    if (this.mode !== 'site' || this.leaving) return; this.leaving = 1; const from = E.siteOf(S.site - 1), to = E.siteOf(S.site); this.yard.boss.on = 0; this.yard.boss.man.visible = false; this.yard.boss.mood = null; if (to.moon && !from.moon) await this.hooks.rocket(); await this.hooks.swap(() => { this.yard.build(S.site, 0); }); this.hooks.orbit(0); this.leaving = 0; this.newPour(); this.ui.newSite(); if (S.site === 1 && !S.runs) this.evT = 22;
  }
  /* ---- yllätykset, työnjohtaja ja porukan jutut ---- */
  life(dt) {
    S.m += E.rent() * dt; if (S.site < 1 && !S.runs) return;
    if (!this.ev && this.mode === 'work' && !this.boss) { this.evT -= dt; if (STORY.slice(0, S.story).some(s => s.phone)) this.godT -= dt; if (this.godT <= 0) this.event('god'); else if (this.evT <= 0 && (S.n.mini || this.ph === 0)) { const p = this.ph; const L = p === 0 ? ['tukos', 'letku'] : p === 4 ? ['ruisku'] : ['tr', 'perehdytys']; this.event(S.n.mini ? pick(L.filter(i => i !== this.lastEv).concat(L)) : 'tukos'); } }
    if (this.ev) { this.ev.t -= dt; if (this.ev.t <= 0) { this.ev = null; this.stuck = 0; this.ui.event(null); } }
    this.sayT -= dt; if (this.sayT <= 0) { this.sayT = 14 + Math.random() * 16; const c = this.yard.crew.filter(Boolean); if (c.length && this.mode === 'work') this.ui.bubble(pick(c), pick(SAY.crew)); }
    if (E.sk('fore') && S.fore) { this.foreT -= dt; if (this.foreT <= 0) { this.foreT = .7; let b = -1, c = Infinity; for (let k = 0; k < 5; k++) if (E.crewOpen(k) && E.price(k) < c) { c = E.price(k); b = k; } if (b >= 0 && c < S.m * .3) { const had = S.crew[b]; E.buy(b, 1); if (!had) this.yard.look(); this.ui.refresh(); } } }
  }
  event(id) { this.lastEv = id; const g = id === 'god'; this.ev = { id, t: g ? 25 : 22 }; if (g) { this.godT = 260 + Math.random() * 200; sfx.ring(); } else { this.evT = 75 + Math.random() * 60; sfx.pop(); } if (id === 'tukos') this.stuck = 20; vib(40); this.ui.event(this.ev); }
  takeEvent() { const e = this.ev; if (!e) return; this.ev = null; this.stuck = 0; this.ui.event(null); const g = e.id === 'god'; this.hooks.mini(g ? pick(['letku', 'tukos', 'ruisku']) : e.id, g, ok => this.reward(ok, g)); }
  reward(ok, god) { const out = { ok, god }; if (ok) { E.stat('mini'); if (god) E.stat('god'); out.m = E.scale() * (god ? 9 : 3); S.m += out.m; out.xp = god ? 30 : 15; if (god) { out.kehut = 2; S.kehut += 2; } S.boost.virta = Date.now() + (god ? 90 : 45) * 1000; out.boost = god ? 90 : 45; if (Math.random() < (god ? 1 : .4)) out.bottle = E.addBottle(god); } else out.xp = 4; const up = E.addXp(out.xp); this.ui.miniDone(out); if (up) this.ui.levelUp(up); E.save(); }
  boostReady(b) { return S.lvl >= b.lvl && (S.cd[b.id] || 0) <= Date.now(); }
  useBoost(id) { const b = BOOSTS.find(q => q.id === id); if (!this.boostReady(b)) return false; S.boost[id] = Date.now() + b.dur * 1000; S.cd[id] = Date.now() + (b.cd + b.dur) * 1000; sfx.mile(); this.ui.toast(b.n, b.d + ', ' + b.dur + ' s'); return true; }
}
