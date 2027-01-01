// Työmaa: laatta, porukka, oma ukko, Bossman ja tehosteet. Kuvan piirtää vanhan pelin piirrin (vanha.js).
import { PX, U } from './vanha.js';
import { Slab } from './slab.js';
import { S, siteOf } from './econ.js';
import { OUTFITS, STORY, grid, exoOf, sizeOf } from './data.js';

export const look = id => { const o = OUTFITS.find(q => q.id === id) || OUTFITS[0]; return { look: 0, glasses: 1, hel: o.hel, vest: o.id === 'perus' ? undefined : o.vest, leg: o.id === 'perus' ? undefined : o.leg, ...(o.px || {}) }; };
export const carLevel = () => STORY.slice(0, S.story).reduce((c, s) => s.car || c, 0);
export class Yard {
  constructor() {
    this.crew = [null, null, null, null, null]; this.pts = []; this.M = {}; const Y = this;
    this.boss = { get on() { return PX.bossHere(); }, set on(v) { if (!v) PX.bossGone(); }, set mood(m) { PX.bossMood(m); }, man: { get visible() { return PX.bossHere(); }, get scr() { const [x, y] = PX.bossAt(); return PX.scr(x, y - 52); } } };
    this.me = { visible: true, get scr() { return PX.cellScr(Y.mx, Y.my, Y.mk > 2 ? 92 : Y.mk > 1 ? 74 : 52); } }; this.mx = 5; this.my = 16.6;
    this.fx = { weather: w => PX.weather(w), splat: (x, z) => PX.splat(x, z), dust: (x, z) => PX.dust(x, z), spray: (x, z) => PX.spray(x, z), glint: (x, z) => PX.glint(x, z), burst: (x, z, n, c) => PX.burst(x, z, n, c), coins: n => PX.coins(n), confetti: (n = 60) => PX.confetti(n), clear: () => PX.clearFx() };
    PX.onBoss(() => this.say?.(0, this.boss.man));
  }
  build(i, pour, keep) { const s = siteOf(i), n0 = this.slab?.n; this.osa = pour; this.seaK = ''; this.M = s; this.i = i; this.slab = new Slab(PX.site(s.id, { snow: s.snow, n: grid(i, pour), osa: s.c === 4 ? pour : undefined })); PX.refit(); if (keep) { const q = this.slab.n / n0; for (const h of this.crew) if (h) { h.x *= q; h.y *= q; } } else this.crew = [null, null, null, null, null]; for (const h of this.crew) if (h) { h.park = null; h.brk = 0; } { const n = this.slab.n, c = this.slab.cells.slice().sort((a, b) => (b / n | 0) - (a / n | 0) || Math.abs(a % n - n / 2) - Math.abs(b % n - n / 2))[0]; this.spot = [c % n + .5, (c / n | 0) + (PX.wet() ? .8 : 1.5)]; this.mx = this.spot[0]; this.my = this.spot[1]; } this.look(); PX.pour(pour); }
  // seuraava valu on edellistä isompi, joten laatta vaihtuu ja kuva loittonee hieman
  pour(k) { if (this.slab.n !== grid(this.i, k) || this.M.c === 4 && this.osa !== k) this.build(this.i, k, 1); this.slab.reset(); this.pts = []; PX.marks([]); PX.ring(null); PX.done(false); PX.pour(k); }
  // palkatut tekijät ja oma asu
  look() { this.outfit = look(S.wear); PX.car(carLevel()); for (let r = 0; r < 5; r++) if (S.crew[r] && !this.crew[r]) { const h = PX.helper(r), [x, y] = this.rest(r); h.x = x; h.y = y - (PX.wet() ? 0 : 0); h.visible = true; Object.defineProperty(h, 'scr', { get: () => PX.at(h) }); this.crew[r] = h; } PX.setCrew(this.crew.filter(Boolean)); }
  // tekijä vilkuttaa tai tuulettaa pelaajalle
  hi(h, act = 'wave', s = 1.7) { if (h) { h.hi = s; h.hiA = act; } }
  // kosketettu hahmo: osuma lähimpään, joka ei ole juuri työssä
  at(px, py, busy) { let b = null, m = 34; for (const h of this.crew) if (h && h !== busy) { const k = h.k || 1, [x, y] = h.scr, d = Math.hypot(px - x, (py - y - (k > 2 ? 46 : k > 1 ? 36 : 24)) * .8) / (1 + (k - 1) * .2); if (d < m) { m = d; b = h; } } return b; }
  // tukirangat kasvavat koulutuksen mukana
  koot() { const n = this.slab.n; this.crew.forEach((h, r) => { if (h) { h.exo = exoOf(S.crew[r]); h.k = sizeOf(S.crew[r], n); } }); this.mk = sizeOf(S.hand, n); this.outfit.exo = exoOf(S.hand) || undefined; }
  // mannervalussa jättiläiset kahlaavat meressä ja muut odottavat laivan kannella. Paikat haetaan kaukaa toisistaan
  sea(r) { const k = this.slab.n + '|' + PX.cw + '|' + PX.ch + this.i; if (this.seaK !== k) { this.seaK = k; const n = this.slab.n, L = PX.meri().filter(p => p[0] > 2.8 && p[0] < n - 2.8 && p[1] > n * .24 && p[1] < n * (p[0] > n * .55 ? 1 : 1.1)), P = this.seaP = []; let b = L.slice().sort((a, c) => a[1] - c[1])[L.length * .5 | 0] || [n / 2, n]; while (P.length < 5) { P.push(b); let m = -1; for (const q of L) { const e = Math.min(...P.map(o => Math.hypot(o[0] - q[0], (o[1] - q[1]) * .8))) - Math.max(0, q[1] - n * .97) * .6; if (e > m) { m = e; b = q; } } } } return this.seaP[[3, 1, 4, 0, 2][r]]; }
  // lepopaikat laatan reunoilla, veden äärellä laatan takareunassa
  rest(r) { const n = this.slab.n, D = PX.deck(); if (D !== null) return this.crew[r]?.k > 1 ? this.sea(r) : [n * (.3 + r * .145), D]; if (PX.wet()) { const T = []; for (let i = 0; i < n; i++) if (this.slab.has(i)) T.push(i); const a = T[0] ?? 4, b = T[T.length - 1] ?? 11; const e = this.crew[r]?.k > 1 ? n * .2 : 0; return [a - e + (b - a + 1 + e * 2) * (r + .5) / 5, -.5]; } const e = this.crew[r]?.k > 1 ? n * .07 : -1.2; return [[e, n * .22], [n - e, n * .5], [e, n * .6], [n - e, n * .84], [e, n * .92]][r]; }
  // taukopaikka: puoliympyrässä laatan edessä, veden äärellä laatan takareunalla
  hang(r) { if (PX.deck() !== null) return this.rest(r); const n = this.slab.n, u = 22 / (22 - Math.max(0, n - 9) * .24), w = PX.wet(), c = w ? n / 2 : Math.max(5 * u, Math.min(n - 5 * u, this.spot[0])); return [c + [-3.5, 1.9, -1.8, 4.1, .1][r] * u, w ? -.5 : Math.max(this.spot[1], n + .9) + [.1, .7, .8, .2, 1][r] * u * .7]; }
  flag(p) { this.pts.push(p); PX.marks(this.pts); PX.korkoFx(p); }
  clearFlags() { this.pts = []; PX.marks([]); }
  korko(p, r, prog, win) { PX.ring(p, r, prog, win); }
  callBoss(n = 1) { PX.boss(n); }
  phaseFx() { PX.phaseFx(); }
  done(on) { PX.done(on); }
  tick(dt, t, st) {
    const n = this.slab.n, ph = st.ph, role = ph, Z = this.tauko; PX.pump(ph === 0); this.koot();
    PX.look(st.hand ? st.tip[0] : null);
    this.crew.forEach((h, r) => {
      if (h) { h.hi = Math.max(0, (h.hi || 0) - dt); h.talk = Math.max(0, (h.talk || 0) - dt); }
      if (!h) return; if (Z && !h.brk) { h.brk = 1; if (r === 3 && !(h.k > 1)) h.park = [h.x, h.y]; }
      if (!Z && h.brk) { if (h.park) { const [a, b] = h.park, d = Math.hypot(a - h.x, b - h.y), s = Math.min(d, n * .6 * dt); if (d > .1) { h.x += (a - h.x) / d * s; h.y += (b - h.y) / d * s; return; } } h.brk = 0; h.park = null; }
      if (!Z && r === role && st.job) { const j = st.job; if (r === 1) { const d = Math.hypot(j.x - h.x, j.y - h.y); if (d > .05) { const s = Math.min(d, Math.max(4.5, d * 2.4) * dt); h.x += (j.x - h.x) / d * s; h.y += (j.y - h.y) / d * s; h.w = 0; } else h.w = .1 + j.w * 2.4; } else { const e = Math.min(1, dt * 14), D = Math.hypot(j.x - h.x, j.y - h.y), m = D > 3 && !h.on ? Math.min(e, this.slab.n * dt / D) : e; if (D < 2) h.on = 1; h.x += (j.x - h.x) * m; h.y += (j.y - h.y) * m; if (Math.hypot(j.x - h.x, j.y - h.y) < .03) { h.x = j.x; h.y = j.y; } } h.t = j.k; return; }
      h.t = -1; h.w = 0; h.on = 0; const [x, y] = Z ? this.hang(r) : this.rest(r), d = Math.hypot(x - h.x, y - h.y); if (d > .02) { const s = Math.min(d, n * (Z ? .42 : .33) * dt); h.x += (x - h.x) / d * s; h.y += (y - h.y) / d * s; }
    });
    // oma ukko: sormen kohdalla työssä, muuten laatan etureunassa
    let to = this.spot, v = n * .35; if (Z && PX.deck() === null) { const a = this.hang(4); to = [a[0] - .1, a[1] + (PX.wet() ? .1 : 1.1)]; } if (st.own) { to = this.slab.cell(...st.own); to[1] += .5; v = 1e3; const d = Math.hypot(to[0] - this.mx, to[1] - this.my); v = Math.max(n, d * 9); } { const d = Math.hypot(to[0] - this.mx, to[1] - this.my); if (d > .03) { const s = Math.min(d, v * dt); this.mx += (to[0] - this.mx) / d * s; this.my += (to[1] - this.my) / d * s; } }
    PX.me(this.mx, this.my, !!st.own, Z ? -1 : ph, this.outfit, this.mk); if (this.slab.dirty) { this.slab.dirty = 0; PX.cells(this.slab.v); } PX.frame(dt);
  }
}
