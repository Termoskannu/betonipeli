// Laatta ruutuina. Jokaisen ruudun vaihe on 0…4, ja vanhan pelin piirrin värittää ruudut vaiheen mukaan.
// Työ jaetaan aina keskeneräisille ruuduille, joten mitään ei jää etsittäväksi. Koordinaatit x ja z ovat välillä -3,3…3,3.
import { U, PX } from './vanha.js';

export class Slab {
  constructor({ n, void: vd }) {
    this.n = n; this.c = U / n; this.v = new Float32Array(n * n); this.cells = []; for (let k = 0; k < n * n; k++) if (!vd[k]) this.cells.push(k); this.has = k => k >= 0 && k < n * n && !vd[k];
    // työreitti: neljä kaistaa, jokainen edestä taakse, jolloin tekijä peruuttaa kohti autoja kasvot pelaajaan päin
    const w = n / 4, P = this.path = []; for (let l = 0; l < 4; l++) { const R = []; for (let j = n - 1.5; j > -.5; j -= 2) { const row = []; for (let i = Math.floor(l * w); i < (l + 1) * w; i++) for (const q of [0, 1]) if (this.has((Math.floor(j) + q) * n + i)) row.push([i + .5, Math.floor(j) + q + .5]); if (row.length) { const m = row.reduce((a, b) => [a[0] + b[0] / row.length, a[1] + b[1] / row.length], [0, 0]); row.sort((a, b) => Math.hypot(a[0] - m[0], a[1] - m[1]) - Math.hypot(b[0] - m[0], b[1] - m[1])); R.push(row[0]); } } P.push(...R); }
    this.order = P.map(p => (p[1] | 0) * n + (p[0] | 0)); this.reset();
  }
  reset() { this.v.fill(0); this.i = 0; this.todo = 0; this.tot = 1; this.area = 0; this.cw = null; this.dirty = 1; }
  start(area) { this.area = area; this.i = 0; const p = this.path[0]; this.cw = { x: p[0], y: p[1], w: 0 }; this.todo = 0; for (const k of this.cells) this.todo += Math.max(0, area + 1 - this.v[k]); this.tot = this.todo || 1; }
  get frac() { return 1 - this.todo / this.tot; }
  fill(k, amt) { const r = this.area + 1 - this.v[k]; if (r <= 0) return 0; const a = Math.min(r, amt); this.v[k] += a; if (r - a < 1e-5) this.v[k] = this.area + 1; this.todo -= a; return a; }
  // Porukan työ: kohta kerrallaan reittiä pitkin. amt = osuus koko vaiheesta. Palauttaa tekijän paikan ruutuina ja kohderuudun.
  crew(amt, dt = .016) {
    const c = this.cw, P = this.path; if (!c) return null; const T = dt / amt / P.length, hop = Math.max(1, Math.ceil(.75 / T)), dwell = Math.max(.3, T * hop - .45);
    if (this.done(P[this.i]) && this.i < P.length - 1 && c.w > .3) c.w = 9;
    const p = P[this.i], dx = p[0] - c.x, dy = p[1] - c.y, d = Math.hypot(dx, dy), sp = Math.min(this.n, Math.max(this.n * .27, d * 2.2)) * dt; if (d > .02) { const s = Math.min(d, sp); c.x += dx / d * s; c.y += dy / d * s; } else { c.w += dt; if (c.w >= dwell) { c.w = 0; let i = this.i, g = 0; do i = i + (g ? 1 : hop); while (++g < 40 && i < P.length && this.done(P[i])); if (i >= P.length) i = P.findIndex(q => !this.done(q)); if (i >= 0) this.i = i; } }
    this.brush(...(d > 3 ? this.un(p[0], p[1]) : this.un(c.x, c.y)), amt, 1.05); return { x: c.x, y: c.y, k: (p[1] | 0) * this.n + (p[0] | 0) };
  }
  done(p) { const n = this.n; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const x = (p[0] | 0) + i, y = (p[1] | 0) + j; if (x >= 0 && y >= 0 && x < n && y < n && this.has(y * n + x) && this.v[y * n + x] < this.area + 1) return false; } return true; }
  un(i, j) { return [i * this.c - U / 2, j * this.c - U / 2]; } cell(x, z) { return [(x + U / 2) / this.c, (z + U / 2) / this.c]; }
  pos(k) { return this.un(k % this.n + .5, (k / this.n | 0) + .5); }
  // Pelaajan sormi: täyttää lähimmät keskeneräiset ruudut, ylijäämä leviää kauemmas
  brush(x, z, amt, R = 1.05) {
    amt *= this.cells.length; let u = 0; for (let g = 0; g < 8 && amt > 1e-6; g++) {
      const L = []; let S = 0; for (const k of this.cells) if (this.v[k] < this.area + 1) { const [a, b] = this.pos(k), q = Math.hypot(a - x, b - z); if (q < R) { const w = 1.15 - q / R; L.push([k, w]); S += w; } }
      if (L.length) { const s = amt / S; for (const [k, w] of L) { const f = this.fill(k, s * w); amt -= f; u += f; } } if (!L.length || amt > 1e-6 && g > 1) R *= 1.6;
    } this.dirty = 1; return u / this.cells.length;
  }
  gloss(x, z, r, a) { PX.gloss(x, z, r, a); }
  finish() { for (const k of this.cells) this.v[k] = Math.max(this.v[k], this.area + 1); this.todo = 0; this.dirty = 1; }
  // korkopisteet tasaisesti laatalle, ei aivan reunaan
  points(n) { const N = this.n, C = this.cells.filter(k => [1, -1, N, -N].every(d => this.has(k + d)) && k % N > 0 && k % N < N - 1), P = []; let best = C[C.length * .27 | 0]; while (P.length < n) { P.push(this.pos(best)); let m = -1; for (const k of C) { const p = this.pos(k), q = Math.min(...P.map(o => Math.hypot(o[0] - p[0], o[1] - p[1]))); if (q > m) { m = q; best = k; } } } return P; }
}
