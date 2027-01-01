// Kartta: matka pihalta Marsiin yhtenä pitkänä pikselimaisemana. Valmiit kohteet näkyvät sellaisina kuin ne valettiin, tulevat piirustuksina.
import { pxCanvas, pxR, pxHs, pxVn, pxH, pxDisc, pxShadowE, pxRigC, pxStarI, pxRocketAt, prop, ownCar } from './vanha.js';
import { S } from './econ.js';
import { SITES } from './data.js';
import { look, carLevel } from './site.js';
import KUVAT from './kuvat.gen.js';

const PW = 138, PH = 126, STEP = 150, CH = 256, C = SITES.map(s => s.c), NS = SITES.length, KUU0 = C.indexOf(5), RAMP = (...a) => a.map(pxH);
const GR = [RAMP('#3f7a3a', '#4f8f3e', '#62a447', '#78b84e', '#94cc5e'), RAMP('#4a7a34', '#5d8f3a', '#74a544', '#8ab850', '#a4cc62'), RAMP('#6f716c', '#7d807a', '#8c8f88', '#999c94', '#a6a9a0'), RAMP('#4f8a5a', '#5f9c62', '#74ad6a', '#8abc74', '#a2cc84'), RAMP('#2a6aa8', '#2f78ba', '#3a88ca', '#4a98d6', '#6ab0e4'), RAMP('#0b0c1e', '#0e1026', '#121430', '#181a3a', '#1e2046'), RAMP('#140a1a', '#1c0e22', '#26122a', '#341a34', '#44223a')];
const LAND = { eurooppa: ['#5a9a44', '#74b252'], afrikka: ['#c49c56', '#d8b46a'], aasia: ['#6aa04a', '#86b85a'], australia: ['#b8683a', '#cc8450'], etelaamerikka: ['#4a9444', '#62ac50'], pohjoisamerikka: ['#8aa04e', '#a4b85e'], etelamanner: ['#dce8f0', '#f2f8fc'] };
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src || ''; });
export class WorldMap {
  constructor() { this.y = 0; this.v = 0; this.tiles = new Map(); this.plots = new Map(); this.w = 0; this.cars = [...Array(9)].map((_, i) => ({ s: i * 2.35 + .6, d: i % 2 ? 1 : -1, c: ['#d9412b', '#3f8fe0', '#f2b41c', '#e8ecef', '#3fae4a', '#ff8a3c'][i % 6], v: .1 + pxHs(i, 2, 1) * .07 })); }
  async load() { this.im ??= await Promise.all(SITES.map(s => img(KUVAT[s.id]))); }
  resize(W, H) { this.z = Math.min(2, W / 306); this.w = Math.ceil(W / this.z); this.hh = Math.ceil(H / this.z); this.W = W; this.H = H; const n = SITES.length; this.hgt = (n + .9) * STEP + 90; const k = [this.w].join(); if (this.k !== k) { this.k = k; this.tiles.clear(); } this.clamp(); }
  // maailman y kasvaa alaspäin: ensimmäinen kohde on alimpana
  sy(i) { return this.hgt - 150 - i * STEP; } side(i) { return i % 2 ? 1 : -1; } sx(i) { return Math.round(this.w / 2 + this.side(i) * Math.min(62, this.w / 2 - PW / 2 - 8)); }
  road(s) { const i = Math.max(-1, Math.min(SITES.length, Math.floor(s))), t = s - i, e = t * t * (3 - 2 * t), r = j => this.w / 2 - this.side(((j % 2) + 2) % 2) * Math.min(112, this.w / 2 - 28); return [r(i) + (r(i + 1) - r(i)) * e, this.sy(s)]; }
  clamp() { this.y = Math.max(0, Math.min(this.hgt - this.hh, this.y)); }
  open() { this.plots.clear(); this.y = this.sy(Math.min(S.site, NS - 1)) - this.hh * .5; this.v = 0; this.clamp(); this.y0 = this.y; this.y = Math.min(this.hgt - this.hh, this.y + 130); this.fly = 1; }
  hold(v) { this.held = v; if (v) { this.v = 0; this.fly = 0; } } drag(d) { this.fly = 0; this.y -= d / this.z; this.v = -d / this.z * 60; this.clamp(); }
  chap() { const i = Math.round((this.hgt - 150 - (this.y + this.hh * .5)) / STEP); return C[Math.max(0, Math.min(NS - 1, i))]; }
  lab(i) { return [this.sx(i) * this.z, (this.sy(i) + PH / 2 + 3 - this.y) * this.z]; }
  chAt(y, x) { const i = (this.hgt - 150 - y) / STEP + .5 + (pxVn(x, y, 26, 5) - .5) * .5 + (pxVn(x, y, 7, 6) - .5) * .14; return C[Math.max(0, Math.min(NS - 1, Math.floor(i)))]; }
  // maisema lasketaan paloina valmiiksi: maa, vesi, tie ja puut
  tile(n) {
    let c = this.tiles.get(n); if (c) return c; const w = this.w, y0 = n * CH; c = pxCanvas(w, CH); const g = c.getContext('2d'), im = g.createImageData(w, CH), d = im.data, near = SITES.map((s, i) => [s, i, this.sx(i), this.sy(i)]).filter(q => Math.abs(q[3] - y0 - CH / 2) < CH / 2 + 130);
    for (let y = 0; y < CH; y++) for (let x = 0; x < w; x++) {
      const Y = y + y0, ch = this.chAt(Y, x), G = GR[ch], a = pxVn(x, Y, 9, 41) * .6 + pxVn(x, Y, 3, 42) * .4; let q = G[a > .72 ? 4 : a > .56 ? 3 : a > .38 ? 2 : a > .24 ? 1 : 0];
      if (ch === 2) { const m = pxHs(x >> 3, Y >> 3, 3); q = G[(x % 24 < 1 || Y % 24 < 1) ? 0 : m > .9 ? 3 : 2]; }
      if (ch === 3) { const e = x - w / 2 - 6 - (pxVn(x, Y, 30, 8) - .5) * 60; if (this.side(0) && Math.abs(e) < 0) q = G[0]; }
      if (ch === 4) { let m = 9, s = null; for (const p of near) if (p[0].c === 4) { const u = Math.hypot((x - w / 2 - (p[2] - w / 2) * .75) / 128, (Y - p[3]) / 74) + (pxVn(x, Y, 16, 11) - .5) * .34 + (pxVn(x, Y, 5, 12) - .5) * .1; if (u < m) { m = u; s = p[0]; } } if (m < 1) { const L = LAND[s.id]; q = pxH(m > .93 ? '#e8d6a0' : m > .88 ? '#cdb878' : L[a > .5 ? 1 : 0]); if (a < .2 && m < .85) q = q.map(v => v * .86); } else if (m < 1.08) q = pxH('#7cc4e8'); else if (pxHs(x >> 2, Y, 9) > .985) q = pxH('#9ad0f0'); }
      if (ch >= 5) { const s = pxHs(x, Y, 21), nb = pxVn(x, Y, 60, 14); q = G[nb > .6 ? 4 : nb > .5 ? 3 : nb > .4 ? 2 : 1]; if (s > .9965) q = [255, 255, 255]; else if (s > .993) q = [150, 160, 210]; }
      const i = (y * w + x) * 4; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255;
    } g.putImageData(im, 0, 0); g.translate(0, -y0);
    // tie, laivareitti ja avaruusreitti
    const s0 = (this.hgt - 150 - y0 - CH - 20) / STEP, s1 = (this.hgt - 150 - y0 + 20) / STEP; for (const [r, k] of [[9, 0], [7, 1], [0, 2]]) for (let s = Math.max(-1, s0); s < s1; s += .004) { const [x, y] = this.road(s), ch = this.chAt(y, x); if (ch >= 4) { if (k === 2 && (s * 24 % 1) < .45) pxR(g, x - 1, y - 1, 3, 3, ch >= 5 ? '#ffc21a' : '#d8f0ff'); continue; } if (k < 2) pxDisc(g, x, y, r, k ? ch === 0 ? '#cfab70' : '#6a6d72' : ch === 0 ? '#a88454' : '#4a4d52'); else if (ch && (s * 16 % 1) < .5) pxR(g, x - 1, y - 1, 2, 2, '#f2ede2'); }
    // puut, pensaat, talot ja kivet vapaille paikoille
    const L = []; for (let j = -1; j < CH / 15 + 2; j++) for (let i = 0; i < w / 17; i++) { const gy = Math.floor(y0 / 15) + j, X = Math.round((i + .15 + pxHs(i, gy, 1) * .7) * 17), Y = Math.round((gy + pxHs(i, gy, 2)) * 15), ch = this.chAt(Y, X), r = pxHs(i, gy, 3); if (ch >= 5) { continue; } const rs = (this.hgt - 150 - Y) / STEP, rx = this.road(rs)[0]; if (Math.abs(rx - X) < 21) continue; if (near.some(p => Math.abs(p[2] - X) < PW / 2 + 9 && Y > p[3] - PH / 2 - 2 && Y < p[3] + PH / 2 + 34)) continue; if (ch === 4) { const p = near.filter(p => p[0].c === 4).find(p => Math.hypot((X - w / 2 - (p[2] - w / 2) * .75) / 128, (Y - p[3]) / 74) < .72); if (!p || r > .55) continue; L.push([Y, p[0].id === 'etelamanner' ? 'mini|.62|puu|26|1|AN' : p[0].id === 'afrikka' || p[0].id === 'etelaamerikka' ? 'mini|.62|puu|26|1|AF' : p[0].id === 'australia' ? 'mini|.6|puu|24|0|AU' : 'mini|.6|puu|26|' + (r > .3 ? 1 : 0), X]); continue; } if (ch === 2) { if (r < .2) L.push([Y, 'mini|.55|puu|24|0', X]); continue; } if (r < .5) L.push([Y, 'mini|.72|puu|' + (22 + (r * 100 | 0) % 9) + '|' + (pxVn(X, Y, 40, 9) > .5 ? 1 : 0), X]); }
    L.sort((a, b) => a[0] - b[0]); for (const [Y, q, X] of L) { const p = prop(q); g.drawImage(p, Math.round(X - p.ax), Math.round(Y - p.ay)); } this.tiles.set(n, c); if (this.tiles.size > 9) this.tiles.delete(this.tiles.keys().next().value); return c;
  }
  // tontti: valmis kuva, kesken oleva osittain paljastettuna tai piirustus
  plot(i) {
    let c = this.plots.get(i); if (c) return c; const im = this.im[i], k = i < S.site ? 1 : i === S.site ? Math.min(4, S.pour) / 5 : 0, z = 2, w = PW * z, h = PH * z; c = pxCanvas(w, h); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const f = (x, y, a, b, q) => { g.fillStyle = q; g.fillRect(x * z, y * z, a * z, b * z); };
    f(1, 0, PW - 2, PH, '#2b1d1a'); f(0, 1, PW, PH - 2, '#2b1d1a'); f(2, 2, PW - 4, PH - 4, k === 1 ? '#f4e6c4' : i === S.site ? '#ffc21a' : '#6f8fb4'); f(4, 4, PW - 8, PH - 8, '#2b1d1a'); const x = 5 * z, y = 5 * z, a = (PW - 10) * z, b = (PH - 10) * z, draw = () => im && g.drawImage(im, 0, 0, im.width, im.height, x, y, a, b);
    if (k < 1) { draw(); g.globalCompositeOperation = 'color'; g.fillStyle = '#2f6fc0'; g.fillRect(x, y, a, b); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(30,74,140,.62)'; g.fillRect(x, y, a, b); g.fillStyle = 'rgba(200,226,255,.16)'; for (let q = 0; q < a; q += 16) g.fillRect(x + q, y, 1, b); for (let q = 0; q < b; q += 16) g.fillRect(x, y + q, a, 1); }
    if (k > 0) { g.save(); g.beginPath(); g.rect(x, y, a * k, b); g.clip(); draw(); g.restore(); if (k < 1) { g.fillStyle = '#ffc21a'; g.fillRect(x + a * k - 2, y, 4, b); } } this.plots.set(i, c); return c;
  }
  tick(dt, t, dpr) {
    if (this.fly) { this.y += (this.y0 - this.y) * Math.min(1, dt * 3); if (Math.abs(this.y0 - this.y) < .5) this.fly = 0; } else if (!this.held) { this.y += this.v * dt; this.v *= Math.exp(-dt * 3.2); this.clamp(); }
    const g = document.getElementById('cv').getContext('2d'), w = this.w, D = dpr * this.z, Y = Math.round(this.y * D) / D; g.setTransform(D, 0, 0, D, 0, -Y * D); g.imageSmoothingEnabled = false; for (let n = Math.floor(Y / CH); n * CH < Y + this.hh; n++) if (n >= 0) g.drawImage(this.tile(n), 0, n * CH);
    const vis = (y, m = 90) => y > Y - m && y < Y + this.hh + m, put = (q, x, y) => { const p = typeof q === 'string' ? prop(q) : q; g.drawImage(p, Math.round(x - (p.ax ?? p.width / 2)), Math.round(y - (p.ay ?? p.height - 1))); };
    // liikenne
    for (const c of this.cars) { c.s += dt * c.v * c.d; if (c.s > KUU0 - .2) c.s = -.8; if (c.s < -.9) c.s = KUU0 - .3; const [x, y] = this.road(c.s), [x1, y1] = this.road(c.s + .02 * c.d); if (!vis(y)) continue; const ch = this.chAt(y, x), dx = x1 - x, dy = y1 - y, ox = Math.abs(dy) > Math.abs(dx) ? 3.5 * c.d : 0, oy = ox ? 0 : 3.5 * c.d; if (ch < 4) put(Math.abs(dx) > Math.abs(dy) ? `mini|.46|autoh|${c.c}${dx < 0 ? '|1' : ''}` : `mini|.46|auto|${c.c}${dy < 0 ? '|1' : ''}`, x + ox, y + 8 + oy); else if (ch === 4) { const b = Math.sin(t * 2 + c.s * 9); pxDisc(g, x, y + 5, 8, 'rgba(255,255,255,.18)'); pxR(g, x - 9, y + b, 18, 5, '#5a3418'); pxR(g, x - 7, y + 5 + b, 14, 2, '#3a2418'); pxR(g, x - 3, y - 5 + b, 8, 5, '#f4f0e6'); pxR(g, x + 1, y - 9 + b, 3, 4, c.c); } else pxStarI(g, x, y, 4, '#fff6c8'); }
    for (let i = 0; i < NS; i++) { const x = this.sx(i), y = this.sy(i); if (!vis(y, 110)) continue; g.globalAlpha = .28; pxR(g, x - PW / 2 + 4, y - PH / 2 + 5, PW, PH, '#1a1024'); g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.drawImage(this.plot(i), x - PW / 2, y - PH / 2, PW, PH); g.imageSmoothingEnabled = false; if (i < S.site && !(i % 3) && C[i] < 4) put(['koira', 'kana', 'lammas', 'ankka'][i % 4], x + this.side(i) * -(PW / 2 + 12 + Math.sin(t * .4 + i) * 9), y + 44); }
    { // oma ukko ja auto nykyisellä työmaalla
      const i = Math.min(NS - 1, S.site), x = this.sx(i), y = this.sy(i), s = -this.side(i), ch = C[i], b = Math.abs(Math.sin(t * 3)) * 3; if (vis(y, 140)) { const n = carLevel(); if (n && ch < 4) { const c = ownCar(n); g.drawImage(c, Math.round(x + s * (PW / 2 + 30) - 22), Math.round(y + 6), Math.round(c.width * .55), Math.round(c.height * .55)); } const X = Math.round(x + s * (PW / 2 + 14)), Y1 = y + 60; pxShadowE(g, X, Y1, 9, 3); g.drawImage(pxRigC('act', { ...look(S.wear), act: 'wave', eyes: 'happy', mouth: 'open' }, 'f', (t * 6 | 0) % 8, -1), X - 52, Y1 - 62); const hx = x - PW / 2 + 16, hy = y - PH / 2 - 2 - b; pxR(g, hx, hy - 12, 2, 16, '#2b1d1a'); for (let q = 0; q < 8; q++) pxR(g, hx + 2, hy - 12 + q, 13 - Math.abs(3.5 - q), 1, q ? '#ffc21a' : '#fff0a8'); } }
    if (S.site >= KUU0 && vis(this.sy(KUU0 - .5))) pxRocketAt(g, w * .82, this.sy(KUU0 - .5) + Math.sin(t) * 6, .5, .5, t * 8, .6, t);
    // pilvet ja lintuparvi
    for (let i = 0; i < NS * .42; i++) { const y = i * 330 + 60 + pxHs(i, 1, 3) * 120, x = ((pxHs(i, 2, 3) * 500 + t * (5 + i % 3 * 2)) % (w + 160)) - 80; if (!vis(y) || this.chAt(y, 20) > 4) continue; g.globalAlpha = .2; for (const [a, b, r] of [[0, 0, 10], [13, 3, 8], [-13, 4, 7]]) pxDisc(g, x + a + 18, y + b + 38, r, '#1a1024'); g.globalAlpha = .9; for (const [a, b, r] of [[0, 0, 11], [13, 3, 9], [-13, 4, 8], [25, 6, 5]]) pxDisc(g, x + a, y + b, r, '#e4eef6'); for (const [a, b, r] of [[0, -2, 9], [13, 1, 7], [-13, 2, 6]]) pxDisc(g, x + a, y + b, r, '#ffffff'); g.globalAlpha = 1; }
    for (let q = 0; q < 5; q++) { const x = (t * 22 + 200) % (w + 300) - 60 - q * 11, y = this.sy(5) - 40 + Math.abs(q - 2) * 7 + Math.sin(t * .5) * 20; if (vis(y)) { const f = Math.sin(t * 9 + q) > 0; pxR(g, x - 3, y - (f ? 2 : 0), 3, 1, '#2b1d1a'); pxR(g, x, y, 1, 1, '#2b1d1a'); pxR(g, x + 1, y - (f ? 2 : 0), 3, 1, '#2b1d1a'); } }
  }
}
