/* ===== Liitäntä uuteen peliin =====
   Uusi peli ohjaa vanhan pelin piirrintä tämän kautta. Laatan koordinaatit ovat uuden pelin yksiköitä: x ja z välillä -U/2…U/2. */
export const U = 6.6;
const SITEDEF = { piha: ['paving'], talli: ['garage'], grilli: ['bbq'], talo: ['house'], sauna: ['sauna'], kioski: ['square'], koulu: ['school'], kerrostalo: ['flats'], halli: ['factory', '#7a7c7a'], silta: ['bridge'], stadion: ['stadium'], torni: ['tower', '#7a7c7a'], satama: ['harbour', '#7a7c7a'], voimala: ['mill'], kentta: ['airport'],
  eurooppa: ['m_eurooppa', , 0], afrikka: ['m_afrikka', '#b89a5a', 1], aasia: ['m_aasia', , 2], australia: ['m_australia', , 4], etelaamerikka: ['m_etelaamerikka', , 5], pohjoisamerikka: ['m_pohjoisamerikka', '#b89a5a', 3], etelamanner: ['m_etelamanner', , 6], kuualusta: ['moonpad'], kuukanta: ['mooncity'], tycho: ['a_tycho'], hiljaisuus: ['a_hiljaisuus'], kokokuu: ['a_kokokuu'], marstalli: ['rovers'], siirtokunta: ['avsiirto'], olympus: ['a_olympus'], marineri: ['a_marineri'], kokomars: ['a_kokomars'] };
const WET = { silta: 1, satama: 1, sauna: 1, australia: 1, eurooppa: 1, etelamanner: 1, etelaamerikka: 1, pohjoisamerikka: 1, afrikka: 1, aasia: 1 };
let meK = 1; // oman ukon koko
let jobId = '', winGloss = null, ring = null, marks = [], sweepT = 0, fresh = 0;
const X = x => pad + (x / U + .5) * N * cs, Y = z => pad + (z / U + .5) * N * cs;
/* 1 levitetty tumma ja märkä, 2 liipattu sinertävän harmaa, 3 hierretty lämpimän vaalea, 4 hoitoaineen kiilto */
function pxTone(S) { if (AVI()) return avSavy(S); [, [.76, .77, .8], [.84, .89, .97], [1.04, 1, .92], [.98, 1.05, 1.1]].forEach((t, l) => { const L = S.L[l]; for (let i = 0; i < L.length; i += 4) { L[i] *= t[0]; L[i + 1] *= t[1]; L[i + 2] *= t[2]; } }); }
/* kultainen kiilto: tästä kohdasta hierto tehoaa parhaiten */
function pxCellOver(g, k, x, y) {
  const q = winGloss; if (!q || ph[k] >= 3) return; const d = Math.hypot(x + cs / 2 - q.x, y + cs / 2 - q.y); if (d > q.r + cs) return; const a = q.a * (1 - d / q.r * .6), p = .5 + .5 * Math.sin(pxT * 7 - d * .05);
g.globalAlpha = Math.max(0, a) * (.5 + .2 * p); g.fillStyle = '#ffc21a'; const s = cs / 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X0 = Math.round(x + i * s), Y0 = Math.round(y + j * s); if (Math.hypot(X0 + s / 2 - q.x, Y0 + s / 2 - q.y) < q.r) g.fillRect(X0, Y0, Math.round(x + (i + 1) * s) - X0, Math.round(y + (j + 1) * s) - Y0); } if (d > q.r * .9) { g.globalAlpha = 1; return; } g.globalAlpha = Math.max(0, a); for (let i = 0; i < 3; i++) if ((pxT * 5 + i + k) % 3 < 1) { const X1 = x + (seed[k] * 97 + i * 7) % (cs - 4) + 1 | 0, Y1 = y + (seed[k] * 53 + i * 5) % (cs - 4) + 1 | 0; pxR(g, X1 - 1, Y1, 3, 1, '#fffbe0'); pxR(g, X1, Y1 - 1, 1, 3, '#fffbe0'); } g.globalAlpha = 1;
}
/* korkopisteet: otetut liput maassa, seuraava rengas kaiken päällä */
function pxKorko(g) { for (const m of marks) { const x = Math.round(X(m[0])), y = Math.round(Y(m[1])); pxDisc(g, x + 1, y + 2, 4, 'rgba(50,34,64,.3)'); pxDisc(g, x, y, 5, '#3a2418'); pxDisc(g, x, y, 4, '#3fb950'); pxR(g, x - 1, y - 3, 1, 1, '#fff'); pxR(g, x, y - 17, 2, 16, '#5a3418'); for (let q = 0; q < 6; q++) pxR(g, x + 2, y - 17 + q, 9 - (q < 3 ? 3 - q : q - 2) * 2, 1, q < 3 ? '#5fe07a' : '#35a852'); } }
BUS.over = g => {
  if (!ring) return; const x = Math.round(X(ring.p[0])), y = Math.round(Y(ring.p[1])), R0 = Math.max(24, cs * 1.35), c = ring.win ? '#7dff8a' : '#ffc21a', rr = R0 * ring.r;
  for (const [d, k] of [[2, '#2b1d1a'], [1, c], [0, c], [-1, c], [-2, '#2b1d1a']]) pxRing(g, x, y, R0 + d, R0 + d, k); if (ring.r < 2.2) for (const [d, k] of [[2, '#2b1d1a'], [1, '#fffbe8'], [0, '#fffbe8'], [-1, '#fffbe8'], [-2, '#2b1d1a']]) pxRing(g, x, y, rr + d, rr + d, k);
  if (ring.win) { g.globalAlpha = .35; pxDisc(g, x, y, R0 - 2, '#7dff8a'); g.globalAlpha = 1; } pxR(g, x - 7, y - 1, 15, 3, '#2b1d1a'); pxR(g, x - 1, y - 7, 3, 15, '#2b1d1a'); pxR(g, x - 6, y, 13, 1, c); pxR(g, x, y - 6, 1, 13, c);
};
/* omat autot sivulta, nokka oikealle: vanha farmari, paku, avolava ja ökymaasturi */
export const ownCar = n => n === 4 ? pxRover(0, 0) : pxShape('oma' + n, () => {
  const L = pxLib(1, 88, 44), K = [0, ['#d8a08a', '#b0563e', '#8a3c2c', '#642a22'], ['#ffffff', '#e8ecec', '#c4ccd0', '#98a4aa'], ['#7ab4ea', '#3f7ec4', '#2c5f9c', '#1f4470']][n], G = '#4a6478';
  L.rr(4, 30, 80, 6, 1.5, '#24262b');
  if (n === 1) { L.poly([[2, 18], [84, 18], [87, 22], [87, 32], [2, 32]], K); L.poly([[4, 18], [8, 7], [54, 7], [66, 18]], K); for (const q of [[[8, 17], [11, 9], [24, 9], [24, 17]], [[27, 17], [27, 9], [39, 9], [39, 17]], [[42, 17], [42, 9], [52, 9], [61, 17]]]) L.poly(q, G); L.rr(3, 24, 82, 2, 0, '#e6d8b8', { flat: true }); L.rr(12, 5, 34, 2, 1, '#8d969c'); L.rr(30, 27, 8, 4, 1, '#c9a088', { flat: true }); }
  if (n === 2) { L.rr(2, 4, 62, 28, 4, K); L.poly([[60, 8], [70, 8], [80, 19], [86, 21], [86, 32], [60, 32]], K); L.poly([[64, 18], [64, 11], [69, 11], [76, 18]], G); L.rr(8, 11, 48, 10, 1, '#ffc21a', { flat: true }); L.rr(12, 14, 40, 3, 0, '#3a2418', { flat: true }); }
  if (n === 3) { L.rr(2, 17, 36, 15, 2, K); L.poly([[36, 17], [40, 5], [58, 5], [67, 17], [84, 18], [87, 22], [87, 32], [36, 32]], K); L.poly([[41, 16], [43, 8], [50, 8], [50, 16]], G); L.poly([[53, 16], [53, 8], [57, 8], [63, 16]], G); L.rr(5, 12, 28, 6, 1, '#d8b48c'); L.rr(4, 17, 33, 2, 0, '#1f4470', { flat: true }); }
  L.rr(1, 20, 3, 7, .8, '#d9281e'); L.rr(83, 21, 4, 5, 1, '#fff6d8'); L.rr(24, 24, 6, 1.4, .5, '#5a6068', { flat: true });
  for (const x of [19, 69]) { L.ell(x, 34, 8.4, 8.4, '#0e0f13'); L.ell(x, 34.6, 7, 7, '#2b2f33'); L.ell(x, 34.6, 4.4, 4.4, n === 1 ? '#a8b0b6' : '#c8d0d4'); L.ell(x, 34.6, 1.4, 1.4, '#3a3e46'); } return L.finish(); });
let myCar = 0; BUS.extra = (g, list) => { if (!myCar || PI() || WET[jobId]) return; const c = ownCar(myCar), y = pad - 9, x = Math.round(-OX + 5); list.push({ y: y - 1, f: () => { for (let j = 0; j < 5; j++) pxR(g, x + 5 + j, y - 3 + j, c.width - 10 - j * 2, 1, 'rgba(50,34,64,' + (.32 - j * .05) + ')'); g.drawImage(c, x, y - c.height); HD.castFlat(c, x, y - c.height, 10); } }); };
const helper = r => ({ role: [0, 3, 1, 4, 2][r], x: 0, y: 0, t: -1, w: 0, q: -1, gone: false, leaving: false, r });
const TOOL = [0, 3, 1, 4, 2];
const setArr = () => { const L = N * N; ph = new Uint8Array(L); prog = new Float32Array(L); t0 = tsp = fp = new Float32Array(L); def = rw = cov = sr = new Uint8Array(L); chk = new Uint8Array(L); seed = Array.from({ length: L }, (_, k) => pxHs(k, 3, 7)); };
const pxMemo = f => { const A = new Float32Array(620 * 620).fill(-9); return (x, y) => { if (x < -1 || y < -1 || x > 618 || y > 618) return f(x, y); const i = (y + 1) * 620 + x + 1, v = A[i]; return v > -8 ? v : A[i] = f(x, y); }; };
const pxM1 = pxMemo((a, b) => pxVn(a, b, 3, 1) * .6 + pxVn(a, b, 1.6, 7) * .4), pxM2 = pxMemo((X, Y) => pxVn(X * .45 + Y * .2, Y * 1.5, 18, 21) * .78 + pxVn(X, Y, 5, 22) * .22), pxM3 = pxMemo((x, y) => pxVn(x, y, 5, 12)), pxM4 = pxMemo((x, y) => pxVn(x, y, 5, 13));
/* taustan kohinakentät: 0 työmaa, 1 maasto, 2 työmaan reuna. Rivit lasketaan kerran, tyhjäkäynnillä muutama rivi kuvassa */
let NZ = null, NW = 0, NH = 0, NR = 0;
const pxNzRow = y => { const o = y * NW; for (let x = 0; x < NW; x++) { NZ[0][o + x] = pxVn(x, y, 7, 1) * .7 + pxVn(x, y, 2.5, 2) * .3; NZ[1][o + x] = pxVn(x, y, 9, 5) * .6 + pxVn(x, y, 3, 6) * .4; NZ[2][o + x] = pxVn(x, y, 10, 4); } };
function pxNoise(w, h) { if (w > NW || h > NH) { const z = PX.z || 1; NW = Math.max(w, Math.ceil(w * z / .6)); NH = Math.max(h, Math.ceil(h * z / .6)); NZ = [0, 1, 2].map(() => new Float32Array(NW * NH)); NR = 0; } while (NR < h) pxNzRow(NR++); }
const pxNz = (q, x, y) => x >= 0 && y >= 0 && x < NW && y < NR && x === (x | 0) && y === (y | 0) ? NZ[q][y * NW + x] : q === 2 ? pxVn(x, y, 10, 4) : q ? pxVn(x, y, 9, 5) * .6 + pxVn(x, y, 3, 6) * .4 : pxVn(x, y, 7, 1) * .7 + pxVn(x, y, 2.5, 2) * .3;
export const PX = {
  get ok() { return HD.ok; }, get t() { return pxT; }, get job() { return job; }, HD, N: 16, z: 1, cw: 1, ch: 1,
  init() { HD.init(); if (!HD.ok) HD.c.style.display = 'none'; },
  onBoss(f) { BUS.boss = f; }, onThunder(f) { BUS.thunder = f; },
  /* kangas: w×h css-pikseliä. Laatta sovitetaan yläpalkin (top) ja tavoitenapin (bot) väliin, taidepikselin koko on z */
  refit() { if (this.last) this.size(...this.last); },
  size(w, h, top, bot, D, al = 100) {
    this.last = [w, h, top, bot, D, al]; this.cw = w; this.ch = h; const av = h - top - bot; /* iso laatta vie enemmän taidepikseleitä, joten porukka näyttää sen rinnalla pienemmältä */ const c = Math.round(22 - Math.max(0, N - 9) * .24); /* manner ulottuu melkein ruudun reunoihin, koska lepopaikat ovat laivalla ja meressä */ const mn = MANNER(), sat = mnS = mn && mnP() >= 0 ? mnSatama(Math.round(w), Math.round(h), Math.round(top), Math.round(al), c * N) : null; let z = sat ? sat.z : Math.min(w / (c * N + (mn ? 14 : 84)), av / (c * N + (mn ? 96 : 80))); if (AVI()) z = Math.min(w / (c * N + 20), av / (c * N + 110)); this.z = z; cs = c; pad = 60; W = cs * N + 2 * pad; VW = Math.ceil(w / z); VH = Math.ceil(h / z); OX = Math.round((VW - W) / 2); OY = sat ? Math.round(sat.y0 / z - pad) : Math.round(VH - bot / z - pad - cs * N + (mn ? 5 / z + Math.max(0, .985 - MNALA[THK]) * cs * N : 0)); if (AVI()) { OY = Math.round(top / z + (av / z - cs * N) * .62 - pad); avYla = Math.round(top / z - OY); avAla = Math.round(VH - bot / z - OY); } this.dens(D);
    for (const e of [cv, HD.c]) { e.style.width = VW * z + 'px'; e.style.height = VH * z + 'px'; } HD.cut = true; },
  dens(D) { dpr = D * this.z; cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr); ctx.imageSmoothingEnabled = false; },
  /* uusi työmaa */
  site(id, o = {}) { if (o.n) this.N = o.n;
    const d = SITEDEF[id].slice(); if (o.osa != null && /^(m_|a_koko)/.test(d[0])) d[0] += '_' + o.osa; jobId = id; avVaihto(d[0]); planet = /^(kuu|tycho|hilj|kokokuu)/.test(id) ? 1 : /^(mars|siirto|olymp|marin|kokomars)/.test(id) ? 2 : 0; N = this.N; job = { n: id, shape: d[0], size: N, g: d[1] || '#5d8a3a', reg: d[2] ?? -1, tr: 1, start: now, time: 1e9, wx: 'norm', snow: !!o.snow, h0: 7, h1: 9 }; pxLastJob = null; setArr(); THK = SHAPES[d[0]].th || d[0]; vd = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!SHAPES[d[0]].f(i, j, N)) vd[j * N + i] = 1;
    finishing = 0; HD.tod = null; HD.lastSpan = null; marks = []; ring = null; winGloss = null; bigA = { job: null }; pxTr = null; HD.sweep = -9; HD.rain = 0; HD.gloom = 0; fx = []; confetti = []; return { n: N, void: vd }; },
  pour(k) { pxTr = null; job.h0 = 6.8 + k * 2.9; job.h1 = job.h0 + 2.7; marks = []; ring = null; if (HD.wh) { HD.wh.fill(0); HD.wv.fill(0); } },
  cells(v) { for (let k = 0; k < v.length; k++) if (!vd[k]) { const p = Math.min(4, Math.floor(v[k] + 1e-4)); ph[k] = p; prog[k] = p >= 4 ? 0 : Math.max(0, v[k] - p); } },
  weather(w) { job.rain = w === 'sade'; job.wx = w === 'helle' ? 'helle' : w === 'lumi' ? 'pakk' : 'norm'; job.snow = w === 'lumi'; },
  done(on) { if (on && !finishing) { finishing = 1; HD.sweep = -.3; if (!HDCALM) { HD.cam.vz += .4; for (let i = 0; i < 7; i++) setTimeout(() => { if (!finishing) return; const c = [['#ffd65a', '#fff6c8'], ['#ff8a4a', '#ffd65a'], ['#7ac8ff', '#e8f6ff'], ['#9cf0a8', '#fff6c8']][i % 4], S = N * cs; HD.spark(pad + Math.random() * S, pad + 20 + Math.random() * S * .4, 26, c, 170, 70); HD.fl.push({ x: pad + Math.random() * S, y: pad + S * .35, r: S * .55, c: pxH(c[0]).map(v => v / 255), i: .55, t: 0, d: .7 }); }, 250 + i * 300); } } else if (!on) finishing = 0; },
  phaseFx() { if (HDCALM) return; const S = N * cs; HD.kick(.45, .12); HD.fl.push({ x: pad + S / 2, y: pad + S / 2, r: S * .8, c: [1, .82, .45], i: .5, t: 0, d: .8 }); },
  korkoFx(p) { HD.korko(X(p[0]), Y(p[1]), true); }, shake(v) { HD.kick(0, v); }, drop(x, z) { HD.drop(X(x), Y(z), .9); },
  ring(p, r, prog, win) { ring = p ? { p, r, prog, win } : null; }, marks(m) { marks = m; }, gloss(x, z, r, a) { winGloss = a > .02 ? { x: X(x), y: Y(z), r: r / U * N * cs * 1.15, a: Math.min(1, a) } : null; },
  /* porukka ja oma ukko */
  helper, setCrew(L) { helpers = L; }, emote(h, e) { pxEmote(pxState(h), e); }, wet: () => !!WET[jobId],
  /* mannervalun lepopaikat: laivan kansi ja avomeri */ deck: i => { if (!MANNER()) return null; const [x, y] = laivaXY(); return [(x + 170 + i * 72 - pad) / cs, (y + LAIVA.seis - pad) / cs]; }, avaruus: () => PI() > 0, kaukaa: () => AVI(), sat: () => mnS, lento() { return mnLento(this.z); }, lipu(v) { mnLip = v; }, osat: (k, p, Z) => k.startsWith('koko') ? avKartta(k, p, Z) : mnKartta(k, p, Z), meri: () => mnPaikat().vapaa.map(p => [(p[0] - pad) / cs, (p[1] - pad) / cs]),
  me(x, y, on, phase, look, k = 1) { meK = k; const nx = pad + x * cs, ny = pad + y * cs, d = Math.hypot(nx - worker.x, ny - worker.y); if (d > .4) { worker.a = Math.atan2(ny - worker.y, nx - worker.x); worker.phs += d * .1; } worker.x = nx; worker.y = ny; down = on; tool = on ? TOOL[phase] : phase === 3 || phase < 0 ? 9 : TOOL[phase]; Object.keys(PXME).forEach(k => delete PXME[k]); Object.assign(PXME, look); },
  look(x) { sormi = x == null ? null : X(x); }, car(n) { myCar = n; }, pump(on) { if (job) job.pump = on; },
  boss(n) { if (bigA.job === job && bigA.here) { bigA.left = Math.max(bigA.left, n); bigA.ev = bigA.ev === 'tulee' ? 'tulee' : null; bigA.car = bigA.ev ? bigA.car : 0; bigA.wait = Math.min(bigA.wait, .3); return; } bigA = { job, here: false, at: 0, left: n, lamp: null, x: 0, tx: null, walk: 2, idle: 0, t: 9, wait: .5, chk: 0, mood: 0, txt: '', c: '', ev: null, evT: 0, car: 0 }; },
  bossGone() { bigA = { job: null }; }, bossMood(m) { BUS.mood = m === 'cheer' ? 'kehu' : 'muu'; }, bossHere: () => bigA.here && !bigACar(bigA.ev), bossAt: () => [pxBigS.px ?? 0, pxBigS.py ?? 0],
  /* ruutu ↔ laatta */
  scr(x, y) { const z = HD.act() ? HD.cz || 1 : 1; return [((x + OX - VW / 2 - (z === 1 ? 0 : HD.cx || 0)) * z + VW / 2) * this.z, ((y + OY - VH / 2 - (z === 1 ? 0 : HD.cy || 0)) * z + VH / 2) * this.z]; },
  toScr(x, z) { return this.scr(X(x), Y(z)); }, cellScr(i, j, up = 0) { return this.scr(pad + i * cs, pad + j * cs - up); }, at(h) { const s = PXST.get(h); return s && s.px != null ? this.scr(s.px, s.py - (h.k > 1 ? 112 * KM(h.k) : h.role === 4 ? 78 : 50)) : this.cellScr(h.x, h.y, 50); },
  hit(px, py) { const q = HD.inv(px / this.z - OX, py / this.z - OY); return [((q.x - pad) / (N * cs) - .5) * U, ((q.y - pad) / (N * cs) - .5) * U]; },
  /* tehosteet */
  splat(x, z) { const a = Math.random() * 7; if (fx.length < 160) fx.push({ k: 'blob', x: X(x), y: Y(z), h: 2, vx: Math.cos(a) * cs * 1.4, vy: Math.sin(a) * cs, vh: 60 + Math.random() * 90, t: 0, life: .6, r: cs * .11, c: '#8d9396' }); },
  dust(x, z, c = 'rgba(230,232,228,.8)') { if (fx.length < 160) fx.push({ k: 'dust', x: X(x) + (Math.random() - .5) * cs, y: Y(z) + (Math.random() - .5) * cs, h: 3, vx: (Math.random() - .5) * cs * 1.6, vy: (Math.random() - .5) * cs, vh: 18, t: 0, life: .6, r: cs * .14, c }); },
  spray(x, z) { if (mist.length < 120) mist.push({ x: X(x) + (Math.random() - .5) * cs * 1.6, y: Y(z) + (Math.random() - .5) * cs * 1.2, t: 0 }); },
  glint(x, z) { if (fx.length < 160) fx.push({ k: 'glint', x: X(x) + (Math.random() - .5) * cs * 1.4, y: Y(z) + (Math.random() - .5) * cs, h: 3, vx: 0, vy: 0, vh: 0, t: 0, life: .5, r: cs * .22, c: '#ffffff' }); },
  burst(x, z, n, cols) { HD.act() ? HD.spark(X(x), Y(z), n * 2, cols, 130, 60) : burst(X(x), Y(z), n, cols); },
  coins(n) { for (let i = 0; i < n; i++) fx.push({ k: 'star', x: pad + N * cs * (.2 + Math.random() * .6), y: pad + N * cs * (.3 + Math.random() * .4), h: 4, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 30, vh: 130 + Math.random() * 120, t: -Math.random() * .25, life: .9, r: 5, c: '#ffc21a' }); },
  confetti(n) { for (let i = 0; i < n; i++) confetti.push({ x: Math.random() * W, y: -OY - Math.random() * VH * .4, vy: 90 + Math.random() * 110, r: Math.random() * 6, t: 0, c: ['#ffc21a', '#d9412b', '#3f8fe0', '#3fb950', '#fff6d8'][i % 5] }); }, clearFx() { fx = []; confetti = []; mist = []; },
  frame(dt) { for (let i = 0; i < 5 && NR < NH && NZ; i++) pxNzRow(NR++);
    now += dt; for (const q of confetti) { q.t += dt * .42; q.y += q.vy * dt; q.r += dt * 4; } confetti = confetti.filter(q => q.t < 1); for (const m of mist) { m.t += dt * 1.8; m.y += dt * 10; } mist = mist.filter(m => m.t < 1); fxTick(dt);
    if (HD.act()) HD.site(); else { ctx.setTransform(dpr, 0, 0, dpr, OX * dpr, OY * dpr); pxDrawSite(); } },
  /* pelkkä kangas ilman valoja: kartta ja minipelit */
  plain(on) { HD.c.style.visibility = on ? 'hidden' : ''; }, ctx, cv,
  clock(t, dt) { pxT = t; pxDt = dt; }, space(p) { const o = planet; planet = p; return o; },
  /* valmis kohde kuvaksi (kuvat leivotaan koontivaiheessa, tools/kuvat.mjs) */
  shot(id, w, h, up) { const S = { VW, VH, OX, OY, dpr }; this.site(id, { snow: id === 'etelamanner', n: 16 }); cs = 22; pad = 60; W = cs * N + 2 * pad; VW = w; VH = h; OX = Math.round((VW - W) / 2); OY = Math.round(up - pad); finishing = 1; ph.fill(4); const c = pxCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; pxBG = null; g.drawImage(pxBackground(), 0, 0); g.translate(OX, OY); const s = pxSlabInit(); pxComposite(s); g.drawImage(s.cv, pad, pad); const L = []; thList(L, g); L.sort((a, b) => a.y - b.y); for (const o of L) o.f(); return c; }
};
/* katse: lepäävä katsoo sormea, kun pelaaja koskee laattaa, ja muuten enimmäkseen suoraan pelaajaan */
let sormi = null;
const pxEteen = s => s.fc === 'b' ? 'f' : s.fc || 'f';
function pxKatse(h, s, rop, op, x, rest) { if (h.talk > 0) { rop.mouth = (pxT * 7 | 0) % 3 ? 'open' : 'smile'; rop.eyes = 'happy'; return; } if (rest) rop.lookDir = sormi != null ? (Math.abs(sormi - x) < 30 ? 0 : Math.sign(sormi - x)) : Math.sin(pxT * .4 + s.seed * 9) > .7 ? op.lookDir || 0 : 0; }
function pxMoi(g, h, look, x, y, s) { const A = h.hiA || 'wave'; pxFace(s, 'f'); pxRigAt(g, 'act', Object.assign({}, look, { act: A, eyes: 'happy', mouth: (pxT * 6 | 0) % 3 ? 'open' : 'smile' }), 'f', (pxT * 8 | 0) % 8, -1, x, y, s, A === 'pump' ? -Math.round(Math.abs(Math.sin(pxT * 9)) * 3) : 0); }
/* taukotouhut: kahvia, puhelinta, juttelua ja venyttelyä, jokainen vuorollaan eri hommassa */
function pxTauko(g, h, look, x, y, s, moving, dx, dy) {
  const K = s => (pxT * 2.4 + s | 0) % 8; if (moving) { pxRigAt(g, 'act', look, pxGoFace(s, dx, dy), 0, pxGo(s), x, y, s); return; }
  const r = h.role, q = ['cup', 'chat', 'phone', 'cup', 'wave', 'chat', 'stretch', 'phone'][(Math.floor(pxT / 7 + s.seed * 3) + r * 3) % 8], t = (pxT + s.seed * 5) % 7, o = { dry: 1 }, L = [0, 1, 0, -1][(pxT * .7 + r | 0) % 4];
  if (q === 'cup') Object.assign(o, { act: 'cup', blink: t < 2.4 && K(0) > 4 ? 1 : 0 }); else if (q === 'phone') Object.assign(o, { act: 'free', hold: 'phone' }); else if (q === 'chat') Object.assign(o, { act: 'hips', lookDir: L, mouth: (pxT * 5 | 0) % 3 ? 'open' : 'smile', eyes: 'happy' });
  else if (t < 2) Object.assign(o, q === 'wave' ? { act: 'wave', eyes: 'happy', mouth: 'open' } : { act: 'stretch', eyes: 'blink', mouth: 'o' }); else Object.assign(o, { act: 'hips', lookDir: L });
  pxFace(s, 'f'); pxRigAt(g, 'act', Object.assign({}, look, o), s.fc, q === 'cup' && t > 2.4 ? 0 : K(s.seed), -1, x, y, s);
}
/* esine pikselikuvana: samat talot, autot, puut ja eläimet kuin työmaalla */
export function prop(q) { const e = m3Esine(q); if (e) { const k = 'prop' + q; let c = PXC.get(k); if (!c) { c = pxCanvas(e.im.width, e.im.height); const g = c.getContext('2d'); g.drawImage(e.sh, 0, 0); g.drawImage(e.im, 0, 0); c.ax = M3M + e.w / 2; c.ay = M3M + e.h; PXC.set(k, c); } return c; } const [w, h, f] = thProp(q), c = pxShape('pp' + q, () => { const L = pxLib(1, w, h); f(L); return L.finish(); }); c.ax = c.width / 2; c.ay = c.height - 1; return c; }
export { pxRocketAt, pxCanvas, pxR, pxDisc, pxRing, pxSeg, pxShadowE, pxShape, pxLib, pxRigAt, pxRigC, pxRide, pxPartyAt, pxH, pxHex, pxLit, pxDrk, pxHs, pxVn, pxPump, pxMixer, pxDrum, pxLegs, pxRover, pxStarI, pxGround, pxPumpGut, PXCREW, PXME, PXR, PXTRK, PXMIX };
