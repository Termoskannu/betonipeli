// Pienoismallit: kaikki rakennetaan koodilla perusmuodoista ja yhdistetään yhdeksi verkoksi.
// B = rakentaja. y on aina kappaleen pohja, värit ovat kärkiväreissä, joten yksi malli on yksi piirtokutsu.
import * as THREE from 'three';

export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
export const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const cache = {};
const geo = (k, f) => cache[k] || (cache[k] = (g => g.index ? g.toNonIndexed() : g)(f()));

export class B {
  constructor(seed = 7) { this.p = []; this.c = []; this.n = []; this.r = rng(seed); this.j = .035; this.ox = 0; this.oy = 0; this.oz = 0; this.s = 1; }
  at(x, y, z, s = 1) { this.ox = x; this.oy = y; this.oz = z; this.s = s; return this; }
  add(g, x, y, z, sx, sy, sz, c, ry = 0, rx = 0, rz = 0) {
    const s = this.s; q.setFromEuler(eu.set(rx, ry, rz, 'YXZ')); m4.compose(v3.set(this.ox + x * s, this.oy + y * s, this.oz + z * s), q, one).multiply(new THREE.Matrix4().makeScale(sx * s, sy * s, sz * s));
    const a = g.attributes.position, k = 1 + (this.r() - .5) * 2 * this.j; col.set(c); const R = Math.min(1, col.r * k), Gc = Math.min(1, col.g * k), Bc = Math.min(1, col.b * k);
    for (let i = 0; i < a.count; i++) { v3.fromBufferAttribute(a, i).applyMatrix4(m4); this.p.push(v3.x, v3.y, v3.z); this.c.push(R, Gc, Bc); } return this;
  }
  box(x, y, z, w, h, d, c, ry, rx, rz) { return this.add(geo('box', () => new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0)), x, y, z, w, h, d, c, ry, rx, rz); }
  cyl(x, y, z, r, h, c, o = {}) { const t = o.t ?? 1, n = o.n || 12; return this.add(geo('cyl' + t + '_' + n, () => new THREE.CylinderGeometry(t, 1, 1, n).translate(0, .5, 0)), x, y, z, r, h, o.rz2 || r, c, o.ry, o.rx, o.rz); }
  sph(x, y, z, r, c, sy = 1, n = 1, sz = 1) { return this.add(geo('sph' + n, () => new THREE.IcosahedronGeometry(1, n)), x, y, z, r, r * sy, r * sz, c); }
  dome(x, y, z, r, h, c, n = 14) { return this.add(geo('dome' + n, () => new THREE.SphereGeometry(1, n, 6, 0, Math.PI * 2, 0, Math.PI / 2)), x, y, z, r, h, r, c); }
  gable(x, y, z, w, h, d, c, ry) { return this.add(geo('gab', () => { const s = new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, 1)]); return new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5); }), x, y, z, w, h, d, c, ry); }
  tor(x, y, z, r, t, c, rx = Math.PI / 2, arc = Math.PI * 2, ry = 0, sx = 1) { return this.add(geo('tor' + (t / r).toFixed(2) + arc.toFixed(2), () => new THREE.TorusGeometry(1, t / r, 6, 24, arc)), x, y, z, r * sx, r, r, c, ry, rx); }
  // ikkunaruudukko: f = 'z' etuseinä, 'x' sivuseinä
  win(x, y, z, w, h, nx, ny, c = '#2b4a5e', f = 'z') {
    const a = w / nx, b = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const u = -w / 2 + a * (i + .5), cc = this.r() > .8 ? '#ffd98a' : c; f === 'z' ? this.box(x + u, y + b * (j + .18), z, a * .58, b * .64, .03, cc) : this.box(x, y + b * (j + .18), z + u, .03, b * .64, a * .58, cc); } return this;
  }
  tree(x, z, s = 1, k = 'kuusi', y = 0) {
    if (k === 'kuusi') { const g = ['#2f6b45', '#3b7d4e', '#28603f'][this.r() * 3 | 0]; this.cyl(x, y, z, .08 * s, .3 * s, '#6d4a30'); for (let i = 0; i < 3; i++) this.cyl(x, y + (.22 + i * .36) * s, z, (.46 - i * .11) * s, .55 * s, g, { t: 0, n: 7, ry: this.r() * 3 }); }
    else if (k === 'koivu') { this.cyl(x, y, z, .06 * s, .75 * s, '#efeee6', { n: 6 }); this.sph(x, y + 1.05 * s, z, .42 * s, '#8cc152', 1.15); this.sph(x + .22 * s, y + .8 * s, z + .08 * s, .27 * s, '#7ab347'); }
    else if (k === 'palmu') { const l = .15 * s; this.cyl(x, y, z, .07 * s, 1.1 * s, '#a9805a', { n: 6, rz: -.13, t: .7 }); for (let i = 0; i < 6; i++) { const a = i * 1.05; this.box(x + l + Math.cos(a) * .3 * s, y + 1.06 * s, z + Math.sin(a) * .3 * s, .62 * s, .04 * s, .17 * s, '#4f9e54', -a, 0, -.32); } }
    else if (k === 'akaasia') { this.cyl(x, y, z, .07 * s, .8 * s, '#7a5638', { n: 6 }); this.sph(x, y + .92 * s, z, .62 * s, '#7f9a3e', .3); this.sph(x + .3 * s, y + .8 * s, z, .35 * s, '#8ea647', .3); }
    else { this.sph(x, y + .22 * s, z, .3 * s, '#6fa548', .8); } return this;
  }
  rock(x, z, s, c = '#9aa0a0', y = 0) { return this.sph(x, y + .1 * s, z, .35 * s, c, .7, 0); }
  fence(x0, z0, x1, z1, c = '#f1ede2', h = .32) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / .28)), a = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= n; i++) this.box(x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, .1, h, .05, c, a); this.box((x0 + x1) / 2, h * .55, (z0 + z1) / 2, L, .05, .04, c, a); return this; }
  car(x, z, c, ry = 0, s = 1) { const o = [this.ox, this.oy, this.oz, this.s]; const C = Math.cos(ry), N = Math.sin(ry), P = (u, y, v, w, h, d, k) => this.box(x + (u * C + v * N) * s, y * s, z + (-u * N + v * C) * s, w * s, h * s, d * s, k, ry); P(0, .1, 0, 1, .24, .46, c); P(-.05, .32, 0, .56, .2, .42, '#24343c'); P(-.05, .5, 0, .5, .04, .42, c); for (const u of [-.3, .3]) for (const v of [-.22, .22]) P(u, 0, v, .2, .2, .07, '#1c2124'); P(.5, .2, 0, .02, .07, .36, '#fff3c4'); return this; }
  house(x, z, w, d, h, wall, roof, ry = 0) { const C = Math.cos(ry), N = Math.sin(ry); this.box(x, 0, z, w, h, d, wall, ry); this.gable(x, h, z, d * 1.16, h * .62, w * 1.1, roof, ry + Math.PI / 2); const P = (u, v) => [x + u * C + v * N, z - u * N + v * C]; const e = d / 2 + .02; let k = P(-w * .22, e); this.box(k[0], 0, k[1], w * .18, h * .62, .04, '#6d4a30', ry); for (const u of [.08, .32]) { k = P(w * u, e); this.box(k[0], h * .3, k[1], w * .17, h * .36, .04, '#ffe2a0', ry); k = P(w * u, e - .008); this.box(k[0], h * .26, k[1], w * .22, h * .44, .03, '#fff', ry); } k = P(w * .3, -d * .15); this.box(k[0], h * 1.15, k[1], .16, h * .5, .16, '#9a5a48', ry); return this; }
  tower(x, z, w, d, h, c, nx, ny, wc) { this.box(x, 0, z, w, h, d, c); this.win(x, .1, z + d / 2 + .01, w * .9, h - .15, nx, ny, wc); this.win(x + w / 2 + .01, .1, z, d * .9, h - .15, Math.max(1, Math.round(nx * d / w)), ny, wc, 'x'); this.box(x, h, z, w * 1.04, .06, d * 1.04, '#d9dcda'); this.box(x + w * .15, h + .06, z, w * .3, .14, d * .3, '#a9b0b2'); return this; }
  person(x, z, c = '#d9583b', s = .5, y = 0) { this.cyl(x, y, z, .13 * s, .42 * s, '#34435a', { n: 6 }); this.cyl(x, y + .4 * s, z, .17 * s, .42 * s, c, { n: 6, t: .8 }); this.sph(x, y + .96 * s, z, .14 * s, '#e8b48c'); return this; }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; }
  mesh(mat = MAT, cast = true) { const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}

/* ===== Kohteet =====
   Jokainen kohde on viisi osaa: neljä ensimmäistä ilmestyy laatan ympärille valujen jälkeen, viides laatan päälle.
   Laatta: x −3,3…3,3 ja z −1,6…3,4. Takana tilaa z −5,6…−2, sivuilla |x| 3,8…6. poly = laatan muoto (−1…1). */
const RECT = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const L_ = [[-1, -1], [1, -1], [1, .25], [.15, .25], [.15, 1], [-1, 1]];
const T_ = [[-1, -1], [1, -1], [1, .1], [.5, .1], [.5, 1], [-.5, 1], [-.5, .1], [-1, .1]];
const OCT = [[-.6, -1], [.6, -1], [1, -.55], [1, .55], [.6, 1], [-.6, 1], [-1, .55], [-1, -.55]];
const oval = (a = 1, b = 1, n = 28) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832) * a, Math.sin(i / n * 6.2832) * b]);
const LONG = [[-1, -.55], [1, -.55], [1, .55], [-1, .55]];
const CROSS = [[-.45, -1], [.45, -1], [.45, -.4], [1, -.4], [1, .4], [.45, .4], [.45, 1], [-.45, 1], [-.45, .4], [-1, .4], [-1, -.4], [-.45, -.4]];
const X_ = [[-1, -.9], [-.5, -1], [.1, -.3], [1, -.45], [1, .2], [.45, .35], [.75, 1], [.1, .95], [-.25, .45], [-1, .6]];
const forest = (b, k = 'kuusi', n = 9, z0 = -5.4, z1 = -4.4, s = 1) => { for (let i = 0; i < n; i++) b.tree(-5.6 + i * 11.2 / (n - 1) + (b.r() - .5) * .5, z0 + b.r() * (z1 - z0), (.8 + b.r() * .5) * s, k); };

export const MODELS = {
  piha: { poly: RECT, f: [
    b => { b.house(-1.6, -3.9, 3.4, 1.9, 1.5, '#d9604a', '#3f4a52'); },
    b => { forest(b, 'koivu', 5, -5.5, -5); b.tree(5.2, -3.4, 1.2, 'koivu').tree(5.4, 2.2, .9, 'koivu'); },
    b => { b.fence(1.2, -4.6, 5.8, -4.6).fence(5.8, -4.6, 5.8, -.6); },
    b => { for (let i = 0; i < 7; i++) b.sph(1.4 + i * .5, .16, -2.6, .2, ['#e85a7a', '#ffd24a', '#f4f1ea'][i % 3], .8, 0); b.box(2.9, 0, -2.6, 3.8, .12, .4, '#6b4a33'); },
    b => { b.cyl(-.6, .55, .9, .75, .07, '#e9e4d6', { n: 16 }); b.cyl(-.6, 0, .9, .08, .55, '#8a8f90'); for (const [x, z] of [[-1.7, .9], [.5, .9], [-.6, 2], [-.6, -.2]]) { b.box(x, .28, z, .46, .07, .46, '#2f86b8'); b.box(x, 0, z, .3, .28, .3, '#2a6f98'); } b.cyl(-.6, .55, .9, .04, 1.3, '#eee'); b.cyl(-.6, 1.6, .9, 1.25, .45, '#ffc21a', { t: 0, n: 8 }); b.cyl(2.2, 0, 2.2, .3, .5, '#8b5a3c').sph(2.2, .75, 2.2, .42, '#6fa548'); b.cyl(2.2, 0, -.6, .3, .5, '#8b5a3c').sph(2.2, .75, -.6, .42, '#6fa548'); }] },
  talli: { poly: RECT, f: [
    b => { b.house(-3, -4, 2.8, 1.8, 1.4, '#e8dcc0', '#8a3f34'); },
    b => { forest(b, 'kuusi', 8); },
    b => { b.box(3.4, 0, -3.4, 1.8, .5, 1, '#a9784c'); for (let i = 0; i < 9; i++) b.cyl(2.7 + (i % 5) * .35, .1 + (i > 4 ? .3 : 0), -2.95, .15, .6, '#d2a26c', { rx: Math.PI / 2, n: 7 }); },
    b => { b.fence(4.9, -4.4, 5.9, -4.4, '#7d5a3c').fence(5.9, -4.4, 5.9, 1.8, '#7d5a3c'); b.tree(5, 3.4, .8, 'pensas').tree(5.3, 2.6, .7, 'pensas'); },
    b => { b.box(-2.6, 0, .7, .15, 1.6, 3.8, '#f0e9d8').box(2.6, 0, .7, .15, 1.6, 3.8, '#f0e9d8').box(0, 0, -1.15, 5.3, 1.6, .15, '#f0e9d8'); b.box(0, 1.35, 2.6, 5.35, .3, .12, '#f0e9d8').gable(0, 1.6, .7, 5.9, 1, 4.2, '#8a3f34'); b.car(-1.1, 1, '#c8432f', Math.PI / 2 * -1, 1.55).box(1.4, 0, -.7, 1.4, .5, .5, '#6b7a80').cyl(2.1, 0, 1, .3, .16, '#23282b').cyl(2.1, .16, 1, .3, .16, '#23282b'); }] },
  grilli: { poly: L_, f: [
    b => { b.house(-2.4, -4.1, 3.6, 1.8, 1.5, '#f2d27a', '#4a5a52'); },
    b => { forest(b, 'koivu', 6, -5.6, -5.1); b.tree(5.3, -2.4, 1.3, 'koivu'); },
    b => { b.box(3.7, 0, -3.8, 2, .06, 1.4, '#a97a4f'); for (const x of [2.9, 4.5]) b.box(x, .06, -3.8, .7, .3, 1, '#3e6f8a').box(x, .3, -4.25, .7, .35, .12, '#4d86a5'); },
    b => { for (let i = 0; i < 6; i++) b.box(5.6, 0, -1.4 + i * .8, .5, .3, .7, '#7a5a40').sph(5.6, .4, -1.4 + i * .8, .26, i % 2 ? '#5f9a44' : '#e0523f', .8, 0); },
    b => { for (const [x, z] of [[-3, -1.2], [.2, -1.2], [-3, 1.8], [.2, 1.8]]) b.box(x, 0, z, .14, 1.7, .14, '#8a5c3a'); b.gable(-1.4, 1.7, .3, 3.7, .75, 3.9, '#3f4f49', Math.PI / 2).box(-1.4, 1.66, .3, 3.8, .07, 3.6, '#a97a4f'); b.box(-2.6, 0, -.6, .7, 1, .6, '#a5493b').box(-2.6, 1, -.6, .4, 1.6, .4, '#a5493b').box(-2.6, .35, -.28, .45, .35, .04, '#ff9a2e'); b.box(-1, .45, .9, 1.7, .08, .7, '#c08a58').box(-1, .24, .35, 1.7, .07, .25, '#c08a58').box(-1, .24, 1.45, 1.7, .07, .25, '#c08a58'); b.cyl(2.1, 0, -.3, .5, .4, '#2d3538', { t: 1.1 }).person(1.3, -.5, '#2f86b8', .9).person(2.6, .2, '#d9583b', .9); }] },
  talo: { poly: T_, f: [
    b => { forest(b, 'kuusi', 9); },
    b => { b.box(4.9, 0, -3.6, 1.6, 1, 1.5, '#a5483c').gable(4.9, 1, -3.6, 1.9, .6, 1.8, '#30393e').box(4.9, 0, -2.84, .7, .75, .04, '#f4f1ea'); },
    b => { b.fence(-5.8, -4, -5.8, 3.6); b.tree(-5, 2.7, .9, 'pensas').tree(-5, 1.8, .7, 'pensas'); },
    b => { b.cyl(-4.6, 0, -3.6, .06, 2.6, '#f4f4f0').box(-4.2, 2.05, -3.6, .75, .45, .03, '#fff').box(-4.2, 2.23, -3.6, .75, .1, .04, '#1f4fa0').box(-4.32, 2.05, -3.6, .1, .45, .04, '#1f4fa0'); b.box(1.6, 0, -3.7, 3.4, .1, 1.5, '#6b4a33'); for (let i = 0; i < 12; i++) b.sph(.3 + (i % 6) * .52, .16, -4 + (i / 6 | 0) * .6, .13, '#5f9a44', 1, 0); },
    b => { b.box(0, 0, -.55, 6, 1.6, 1.9, '#f4f1e8').gable(0, 1.6, -.55, 2.3, 1.1, 6.4, '#34424a', Math.PI / 2); b.box(0, 0, 1.4, 2.7, 1.6, 2.6, '#f4f1e8').gable(0, 1.6, 1.4, 3.1, 1.15, 3, '#34424a'); b.box(0, 0, 2.72, .6, 1.05, .04, '#c0452f').win(-2.15, .45, .42, 1.3, .9, 2, 1, '#8fc3dc').win(2.15, .45, .42, 1.3, .9, 2, 1, '#ffe2a0'); b.box(0, 1.9, 2.93, .5, .45, .04, '#8fc3dc').box(-1.9, 2.1, -.9, .35, 1, .35, '#a5493b'); }] },
  sauna: { poly: LONG, water: 1, f: [
    b => { forest(b, 'kuusi', 10); b.tree(-5.4, -2.6, 1.3).tree(5.3, -3, 1.4); },
    b => { b.box(-3.2, 0, -3.5, 2.4, .5, .8, '#9a7350'); for (let i = 0; i < 10; i++) b.cyl(-4.2 + (i % 5) * .46, .13 + (i > 4 ? .28 : 0), -3.1, .14, .7, '#cfa06a', { rx: Math.PI / 2, n: 7 }); },
    b => { b.box(4.6, .02, 2.2, 1, .1, 4.4, '#b98a5a'); for (const z of [.4, 1.6, 2.8, 4]) for (const x of [4.15, 5.05]) b.cyl(x, -.4, z, .07, .7, '#7a5638', { n: 6 }); },
    b => { b.box(-4.9, .02, 3.3, .6, .22, 1.9, '#d9583b').box(-4.9, .2, 3.3, .42, .06, 1.6, '#f0d9b0').box(-4.9, .2, 2.9, .55, .06, .16, '#8a5c3a'); b.rock(-5.7, 1.8, 1.6).rock(3.8, 3.9, 1.2); },
    b => { b.box(-.6, 0, .7, 3.8, 1.5, 2.1, '#8c4a34'); for (let i = 0; i < 6; i++) b.box(-.6, .06 + i * .25, 1.77, 3.9, .04, .05, '#6d3626'); b.gable(-.6, 1.5, .7, 2.6, 1, 4.4, '#2f3c40', Math.PI / 2).box(-1.8, 2, .5, .35, 1.2, .35, '#8d9494'); b.box(.4, 0, 1.79, .6, 1.1, .05, '#e8c890').win(-1.6, .55, 1.78, .9, .6, 1, 1, '#ffd98a'); b.box(2.4, 0, .9, 1, .35, .35, '#c08a58').person(2.4, 1.2, '#f0b48c', .9, .1); }] },
  kioski: { poly: OCT, f: [
    b => { [['#e9c46a', 1.7], ['#e07a5f', 2.1], ['#81b29a', 1.6], ['#f2efe6', 2.3]].forEach(([c, h], i) => { b.tower(-4.6 + i * 2.5, -4.7, 2.2, 1.4, h, c, 4, Math.round(h * 1.3)); b.gable(-4.6 + i * 2.5, h, -4.7, 1.6, .5, 2.3, '#4b5358', Math.PI / 2); }); },
    b => { b.tower(5.1, -4.7, 1.3, 1.6, 1.8, '#d8a48f', 2, 2).box(5.1, 1.8, -4.7, .8, 1.3, .8, '#f2efe6').cyl(5.1, 3.1, -4.7, .65, .9, '#3f7d6e', { t: 0, n: 4, ry: .785 }); },
    b => { for (const [x, c] of [[-5.2, '#d9483b'], [5.2, '#2f86b8']]) for (const z of [-1.6, .4]) { b.box(x, .4, z, 1.1, .08, 1.2, '#c08a58'); for (let i = 0; i < 4; i++) b.box(x - .4 + i * .27, 1.25, z, .27, .06, 1.4, i % 2 ? '#fff' : c, 0, 0, .1); for (const u of [-.5, .5]) b.box(x + u, 0, z, .06, 1.3, .06, '#eee'); b.sph(x, .55, z, .2, '#e8902e', .6).sph(x + .3, .55, z + .3, .16, '#5f9a44', .7); } },
    b => { for (const x of [-4.3, 4.3]) for (const z of [-2.4, 3.6]) b.cyl(x, 0, z, .05, 1.6, '#2d3a3f', { n: 6 }).sph(x, 1.7, z, .16, '#fff0c0'); },
    b => { b.cyl(0, 0, .9, 1.35, 1.3, '#f4ead2', { n: 8 }).cyl(0, 1.3, .9, 1.9, .3, '#d9483b', { n: 8, t: .85 }).cyl(0, 1.6, .9, 1.6, .7, '#b93a30', { t: .1, n: 8 }).cyl(0, 2.3, .9, .06, .6, '#ffc21a'); b.box(0, .5, 2.2, 1.3, .5, .12, '#ffe2a0').box(0, .4, 2.35, 1.5, .08, .35, '#8a5c3a'); for (const [x, z] of [[-2.2, 1.9], [2.2, 1.9], [-2.2, -.2], [2.2, -.2]]) b.cyl(x, .4, z, .36, .06, '#fff', { n: 10 }).cyl(x, 0, z, .05, .4, '#777').person(x + .5, z, ['#2f86b8', '#ffc21a', '#6a4c93', '#d9583b'][(x > 0) + (z > 0) * 2], .85); }] },
  koulu: { poly: L_, f: [
    b => { forest(b, 'koivu', 8, -5.7, -5.2); },
    b => { b.tower(2.8, -3.8, 5.2, 1.5, 1.5, '#d8895a', 8, 2, '#d7ecf5'); },
    b => { b.cyl(-5, 0, -2.4, .07, 1.6, '#e0523f').cyl(-3.6, 0, -2.4, .07, 1.6, '#e0523f').box(-4.3, 1.55, -2.4, 1.6, .08, .08, '#e0523f'); for (const x of [-4.7, -4]) b.box(x, .5, -2.4, .3, .05, .2, '#2f86b8').box(x, .5, -2.4, .02, 1.1, .02, '#555'); b.box(-4.6, 0, -3.8, .8, .9, .8, '#ffc21a').box(-3.8, 0, -3.8, .5, .08, 1.7, '#2f86b8', 0, .4); },
    b => { for (let i = 0; i < 5; i++) { b.tor(4.4 + i * .3, .22, 1.6, .2, .025, '#333', 0, undefined, 1.57); b.tor(4.4 + i * .3, .22, 2.1, .2, .025, '#333', 0, undefined, 1.57); b.box(4.4 + i * .3, .3, 1.85, .05, .06, .5, ['#d9483b', '#2f86b8', '#ffc21a'][i % 3]); } b.tree(5.4, -.8, 1.2, 'koivu'); },
    b => { b.tower(-1.4, .2, 3.4, 2.8, 2.5, '#e9a66c', 5, 3, '#d7ecf5'); b.box(1.7, 0, -.4, 3, 1.4, 1.7, '#f4ead2').win(1.7, .3, .47, 2.7, .9, 5, 1, '#d7ecf5'); b.box(-1.4, 0, 1.68, .9, 1, .1, '#3c6e71').box(-1.4, 1.95, 1.65, .7, .7, .06, '#fff').box(-1.4, 2.3, 1.7, .05, .28, .02, '#222').box(-1.3, 2.28, 1.7, .22, .05, .02, '#222'); for (let i = 0; i < 5; i++) b.person(-2.4 + i * .5, 2.5 + (i % 2) * .4, ['#d9483b', '#2f86b8', '#ffc21a', '#5f9a44', '#8a5cd6'][i], .65); }] },
  kerrostalo: { poly: RECT, f: [
    b => { b.tower(-4.4, -4.4, 2.4, 1.6, 2.8, '#e4ddcf', 4, 4); },
    b => { b.tower(4.4, -4.4, 2.4, 1.6, 3.4, '#d5a98a', 4, 5); },
    b => { b.tower(0, -4.7, 3, 1.4, 2.2, '#b9c7c9', 5, 3); b.tree(-2.3, -3, 1, 'koivu').tree(2.3, -3, 1, 'koivu'); },
    b => { for (let i = 0; i < 3; i++) b.car(5.2, -1.6 + i * 1.3, ['#2f86b8', '#f4f1ea', '#d9483b'][i], 0, 1); b.box(5.2, .01, -.3, 1.5, .03, 4.2, '#7b8488'); },
    b => { b.box(0, 0, .6, 4.8, 4.6, 2.3, '#f0ece2'); for (let k = 0; k < 6; k++) { for (let i = 0; i < 4; i++) { b.box(-1.8 + i * 1.2, .3 + k * .73, 1.78, .8, .4, .05, k * 5 + i & 1 ? '#8fc3dc' : '#ffd98a'); if (i % 2) b.box(-1.8 + i * 1.2, .14 + k * .73, 1.98, 1, .26, .42, '#d9705a'); } b.win(2.41, .25 + k * .73, .6, 1.9, .5, 3, 1, '#8fc3dc', 'x'); } b.box(0, 4.6, .6, 5, .12, 2.5, '#59656a').box(-1.2, 4.72, .4, 1.2, .5, 1, '#c9cfcf').cyl(1.4, 4.7, .5, .04, 1, '#777'); }] },
  halli: { poly: RECT, f: [
    b => { b.cyl(-4.6, 0, -4.2, .55, 3.6, '#d9d3c7', { t: .75 }).cyl(-4.6, 2.9, -4.2, .47, .35, '#d9483b', { t: .95 }).cyl(-3.2, 0, -4.4, .4, 2.8, '#d9d3c7', { t: .75 }).cyl(-3.2, 2.2, -4.4, .34, .3, '#d9483b', { t: .95 }); },
    b => { for (let i = 0; i < 3; i++) b.cyl(-.4 + i * 1.5, 0, -4.2, .62, 1.9, '#c2cbcd').dome(-.4 + i * 1.5, 1.9, -4.2, .62, .35, '#dfe5e6'); b.box(1.1, 1.5, -3.5, 3.4, .08, .3, '#ffc21a'); },
    b => { const C = ['#d9483b', '#2f86b8', '#f2a22c', '#4b9e6a']; for (let i = 0; i < 7; i++) b.box(5.2, (i % 2) * .55, -3.6 + (i / 2 | 0) * .85, 1.5, .52, .7, C[i % 4]); },
    b => { b.box(-5.3, 0, 2, .9, 1.1, 2.4, '#f4f1ea').box(-5.3, 0, .45, .9, .8, .6, '#d9483b').box(-5.3, .4, .13, .8, .35, .04, '#24343c'); for (const z of [.6, 1.6, 2.8]) b.box(-5.3, 0, z, 1, .25, .3, '#1c2124'); },
    b => { b.box(0, 0, .7, 6, 1.9, 4.2, '#4f8fae'); for (let i = 0; i < 4; i++) b.gable(-2.25 + i * 1.5, 1.9, .7, 1.5, .6, 4.2, i % 2 ? '#dfe5e6' : '#cfd7d8'); for (let i = 0; i < 3; i++) b.box(-2 + i * 2, 0, 2.82, 1.3, 1.3, .06, '#f4f1ea').box(-2 + i * 2, 0, 2.86, 1.1, 1.1, .04, '#8d979a'); b.win(3.01, .8, .7, 3.6, .7, 6, 1, '#d7ecf5', 'x').box(0, 1.42, 2.84, 5.9, .26, .05, '#ffc21a'); }] },
  silta: { poly: LONG, river: 1, f: [
    b => { forest(b, 'kuusi', 5); b.tower(-5, -3.6, 1.5, 1.4, 2, '#d5a98a', 3, 3).tower(5, -3.7, 1.5, 1.4, 2.6, '#b9c7c9', 3, 4); },
    b => { for (const x of [-2.1, 2.1]) b.box(x, -.8, .9, .6, 1, 3.4, '#a9b0b0').box(x, -.8, 2.9, .4, .7, .6, '#98a0a0'); },
    b => { b.box(-.3, -.52, 4.2, 1.7, .3, .7, '#f4f1ea').box(-.5, -.22, 4.2, .8, .35, .5, '#d9483b').cyl(-.2, .1, 4.2, .12, .4, '#24343c'); },
    b => { for (const x of [-5, 5]) b.box(x, .02, .9, 2.2, .05, 2.2, '#5d6669').box(x, .07, .9, 2, .02, .08, '#fff'); for (const x of [-5.6, 5.6]) b.cyl(x, 0, -.7, .05, 1.8, '#2d3a3f', { n: 6 }).box(x + (x < 0 ? .25 : -.25), 1.75, -.7, .6, .06, .1, '#fff0c0'); },
    b => { b.box(0, .02, .9, 6.6, .05, 2.2, '#5d6669'); for (let i = 0; i < 7; i++) b.box(-3 + i, .07, .9, .5, .02, .08, '#fff'); for (const x of [-2.1, 2.1]) for (const z of [-.35, 2.15]) b.box(x, 0, z, .22, 3.6, .22, '#d9583b'); for (const x of [-2.1, 2.1]) b.box(x, 3.2, .9, .22, .2, 2.7, '#d9583b').box(x, 2.3, .9, .18, .14, 2.7, '#d9583b'); for (const z of [-.35, 2.15]) for (const X of [-2.1, 2.1]) for (let i = 1; i < 5; i++) for (const d of [-1, 1]) { const L = Math.hypot(i * .42, 3.5 - i * .1); b.box(X + d * i * .21, (3.5) / 2 - L / 2, z, .035, L, .035, '#f4f1ea', 0, 0, d * Math.atan2(i * .42, 3.4)); } b.car(-1, 1.45, '#ffc21a', 0, 1).car(1.2, .4, '#2f86b8', Math.PI, 1); }] },
  stadion: { poly: oval(1, 1), f: [
    b => { b.tower(-4.8, -4.6, 1.5, 1.4, 2.6, '#b9c7c9', 3, 4).tower(4.8, -4.6, 1.5, 1.4, 3, '#d5a98a', 3, 5); },
    b => { for (let i = 0; i < 3; i++) b.box(0, 0, -3.3 - i * .55, 7.4 - i * .3, .5 + i * .45, .55, ['#2f86b8', '#f4f1ea', '#2f86b8'][i]); b.box(0, 2.1, -4.2, 7.4, .1, 2, '#e8ecec', 0, .1); },
    b => { for (const x of [-5.4, 5.4]) { b.cyl(x, 0, -2.6, .1, 4, '#8d979a', { n: 6 }).box(x, 3.8, -2.5, 1, .7, .12, '#fff8d8', x < 0 ? .5 : -.5); } },
    b => { for (const x of [-5.3, 5.3]) for (let i = 0; i < 2; i++) b.box(x + (x < 0 ? -i : i) * .45, 0, 1, .45, .45 + i * .4, 4, i ? '#f4f1ea' : '#2f86b8'); },
    b => { b.cyl(0, .01, .9, 3.25, .05, '#c4553c', { n: 28, rz2: 2.45 }).cyl(0, .03, .9, 2.65, .05, '#5aa84f', { n: 28, rz2: 1.85 }); for (let i = 0; i < 5; i += 2) b.box(-1.6 + i * .8, .07, .9, .8, .02, 2.7, '#68b85a'); b.box(0, .09, .9, .04, .02, 2.7, '#fff').tor(0, .1, .9, .5, .02, '#fff'); for (const x of [-2.1, 2.1]) b.box(x, .05, .9, .05, .45, .8, '#fff'); for (let i = 0; i < 10; i++) b.person(-1.8 + b.r() * 3.6, -.2 + b.r() * 2.2, i % 2 ? '#fff' : '#1f4fa0', .6, .06); b.sph(.3, .16, 1.1, .09, '#fff'); }] },
  torni: { poly: OCT, f: [
    b => { b.tower(-4.7, -4.4, 1.9, 1.6, 3.6, '#7f98a6', 4, 6, '#cfe8f2'); },
    b => { b.tower(4.7, -4.4, 1.9, 1.6, 4.4, '#c9a07a', 4, 7, '#ffe2a0'); },
    b => { b.tower(-2.1, -4.7, 1.8, 1.4, 2.8, '#d8dcd8', 4, 5).tower(2, -4.7, 1.9, 1.4, 3.2, '#566b78', 4, 5, '#cfe8f2'); },
    b => { b.box(5.1, .01, .8, 1.7, .04, 5.4, '#5d6669').car(5.1, 2.2, '#ffc21a', 1.57, 1).car(5.1, -.2, '#ffc21a', 1.57, 1); for (const z of [-1, 1, 3]) b.tree(-4.8, z, .9, 'koivu'); },
    b => { b.box(0, 0, .9, 3.6, .8, 3, '#dfe5e6'); const g = '#4f9fc0'; for (let i = 0; i < 9; i++) { const s = 2.5 - i * .17; b.box(0, .8 + i * .68, .9, s, .62, s * .85, i % 2 ? '#5fb0d0' : g, i * .09); b.box(0, 1.42 + i * .68, .9, s * 1.03, .06, s * .88, '#eef4f5', i * .09); } b.cyl(0, 6.9, .9, .3, 1.7, '#eef4f5', { t: 0, n: 6 }); b.win(0, .1, 2.42, 3.3, .6, 7, 1, '#ffe2a0'); }] },
  satama: { poly: RECT, water: 1, f: [
    b => { b.box(-3, 0, -4.4, 4.6, 1.5, 1.6, '#a5483c').gable(-3, 1.5, -4.4, 1.9, .7, 4.8, '#3c474c', Math.PI / 2).win(-3, .4, -3.58, 4, .7, 6, 1, '#f4ead2'); },
    b => { const C = ['#d9483b', '#2f86b8', '#f2a22c', '#4b9e6a', '#e8e4da']; for (let i = 0; i < 12; i++) b.box(1.2 + (i % 3) * 1.55, (i / 6 | 0) * .55, -4.9 + ((i / 3 | 0) % 2) * .85, 1.45, .52, .72, C[(i * 3) % 5]); },
    b => { b.box(5.2, -.45, 2.4, 1.6, .9, 5, '#24343c').box(5.2, -.45, 2.4, 1.64, .25, 5.04, '#b93a30').box(5.2, .45, 4.1, 1.2, 1, .8, '#f4f1ea'); for (let i = 0; i < 4; i++) b.box(5.2, .45, 2.9 - i * .8, 1.2, .5, .7, ['#ffc21a', '#2f86b8', '#d9483b', '#4b9e6a'][i]); },
    b => { b.cyl(-5.3, -.3, 3.9, .5, 1, '#f4f1ea', { t: .8 }).cyl(-5.3, .7, 3.9, .42, .9, '#d9483b', { t: .8 }).cyl(-5.3, 1.6, 3.9, .34, .5, '#f4f1ea').cyl(-5.3, 2.1, 3.9, .42, .35, '#d9483b', { t: 0 }).sph(-5.3, 1.85, 3.9, .3, '#fff0a8', .5); },
    b => { for (const x of [-1.8, 1.4]) { for (const z of [-.6, 2.2]) b.box(x, 0, z, .22, 3, .22, '#ffc21a'); b.box(x, 3, .8, .5, .3, 3.2, '#ffc21a').box(x + 1.6, 3.1, .8, 5, .22, .35, '#f0ad12').box(x, 3.3, .8, .16, 1, .16, '#ffc21a').box(x + 2.6, 1.9, .8, .03, 1.2, .03, '#444').box(x + 2.6, 1.45, .8, .5, .45, 1.1, '#d9483b'); } for (let i = 0; i < 4; i++) b.box(-2.6 + i * 1.5, 0, 2.95, 1.35, .5, .6, ['#2f86b8', '#4b9e6a', '#e8e4da', '#f2a22c'][i]); }] },
  voimala: { poly: CROSS, f: [
    b => { forest(b, 'kuusi', 9); },
    b => { b.sph(-4.6, 0, -3.6, 1.4, '#7fae5e', .5).sph(-3.2, 0, -4, 1, '#8fbf5a', .5); b.house(4.2, -3.8, 1.6, 1, .8, '#a5483c', '#3c474c'); },
    b => { for (let i = 0; i < 6; i++) b.box(4.5 + (i % 2) * 1, .25, -2 + (i / 2 | 0) * 1, .85, .05, .6, '#24466e', 0, .5).box(4.5 + (i % 2) * 1, 0, -2 + (i / 2 | 0) * 1, .06, .3, .06, '#999'); },
    b => { for (const x of [-5.6, -2.2]) { b.box(x, 0, -2.6, .08, 2.6, .08, '#8d979a').box(x, 2.1, -2.6, 1.2, .07, .07, '#8d979a').box(x, 1.7, -2.6, .9, .07, .07, '#8d979a'); } b.box(-3.9, 2.05, -2.6, 3.4, .02, .02, '#333').box(-4.9, .0, 2, .6, .5, 1, '#c2cbcd'); },
    b => { for (const [x, z, h, a] of [[0, .9, 5, .2], [-2.4, .9, 3.4, .9], [2.4, .9, 3.8, 1.5]]) { b.cyl(x, 0, z, .17, h, '#f8f9f7', { t: .55 }).box(x, h - .1, z + .1, .26, .26, .55, '#f8f9f7').sph(x, h + .03, z + .42, .15, '#d9483b'); for (let i = 0; i < 3; i++) { const t = a + i * 2.094, L = h * .42; b.box(x, h + .03, z + .42, .16, L, .05, '#f8f9f7', 0, 0, t); } } }] },
  kentta: { poly: X_, f: [
    b => { b.box(-2.6, 0, -4.4, 5.6, 1, 1.5, '#dfe5e6').win(-2.6, .2, -3.63, 5.4, .65, 9, 1, '#8fc3dc').box(-2.6, 1, -4.4, 5.8, .1, 1.8, '#4f8fae'); },
    b => { b.cyl(2.4, 0, -4.4, .35, 2.6, '#e8ecec', { t: .8 }).cyl(2.4, 2.6, -4.4, .5, .6, '#4f9fc0', { t: 1.3, n: 8 }).cyl(2.4, 3.2, -4.4, .7, .12, '#fff', { n: 8 }).cyl(2.4, 3.3, -4.4, .03, .7, '#d9483b'); },
    b => { for (const x of [4.4]) b.box(x + .3, 0, -4, 2, 1.1, 2, '#c2cbcd').cyl(x + .3, 1.1, -3, 1, 2, '#9fb0b5', { rx: -Math.PI / 2, n: 12, rz2: .5 }).box(x + .3, 0, -2.98, 1.6, .9, .04, '#59656a'); },
    b => { for (let i = 0; i < 6; i++) b.sph(-5.6, .12, -2 + i, .08, '#ffd24a').sph(5.7, .12, -.8 + i * .9, .08, '#5ad0ff'); b.box(5.1, 0, 2.6, .8, .45, .5, '#ffc21a').box(5.1, 0, 3.5, 1.2, .3, .5, '#f4f1ea'); b.cyl(-5.2, 0, 3.6, .05, 1.2, '#eee').cyl(-5, 1.1, 3.6, .14, .7, '#ff7a1a', { rz: -1.45, t: .5 }); },
    b => { const P = (x, z, s, a) => { const o = [b.ox, b.oz]; const C = Math.cos(a), N = Math.sin(a), Q = (u, v) => [x + (u * C + v * N) * s, z + (-u * N + v * C) * s]; b.cyl(...[Q(-1.6, 0)[0], .5 * s, Q(-1.6, 0)[1]], .28 * s, 3.1 * s, '#f8f9f7', { rz: -Math.PI / 2, ry: a, n: 10 }); let k = Q(1.55, 0); b.sph(k[0], .5 * s, k[1], .28 * s, '#f8f9f7'); k = Q(.1, 0); b.box(k[0], .42 * s, k[1], .7 * s, .06 * s, 3.6 * s, '#dfe5e6', a); k = Q(-1.5, 0); b.box(k[0], .6 * s, k[1], .45 * s, .85 * s, .07 * s, '#1f4fa0', a).box(k[0], .62 * s, k[1], .35 * s, .05 * s, 1.2 * s, '#dfe5e6', a); for (const v of [-.8, .8]) { k = Q(.2, v); b.cyl(k[0], .3 * s, k[1], .13 * s, .5 * s, '#59656a', { rz: -Math.PI / 2, ry: a, n: 8 }); } k = Q(1.55, 0); b.box(k[0], .55 * s, k[1], .3 * s, .1 * s, .4 * s, '#24343c', a); }; for (let i = 0; i < 6; i++) b.box(-2.7 + i * 1.1, .02, .15 + i * .16, .5, .02, .09, '#fff', -.15); P(-.4, .5, 1, -.15); P(1.6, 2.5, .62, 1.1); }] },
  eurooppa: { poly: X_, mini: 1, f: [
    b => { for (let i = 0; i < 5; i++) b.cyl(-5.4 + i * .85, 0, -4.8 + (i % 2) * .5, .8, 1.5 + (i % 3) * .5, '#8d979a', { t: 0, n: 5 }).cyl(-5.4 + i * .85, .95 + (i % 3) * .32, -4.8 + (i % 2) * .5, .32, .6 + (i % 3) * .19, '#fff', { t: 0, n: 5 }); },
    b => { b.box(1.2, 0, -4.4, .9, 2.4, .9, '#cdb47e').box(1.2, 2.4, -4.4, 1, .5, 1, '#cdb47e').cyl(1.2, 2.9, -4.4, .7, .9, '#5f7a62', { t: 0, n: 4, ry: .785 }).cyl(1.2, 2.5, -3.88, .3, .04, '#fff', { rx: Math.PI / 2 }).box(3, 0, -4.4, 2.8, .9, .9, '#cdb47e').win(3, .15, -3.93, 2.6, .6, 9, 1, '#5b4a34'); },
    b => { b.cyl(5.1, 0, -2.4, .45, 1.1, '#f4ead2', { t: .7, n: 8 }).cyl(5.1, 1.1, -2.4, .4, .4, '#a5483c', { t: 0, n: 8 }); for (let i = 0; i < 4; i++) b.box(5.1, 1.1, -1.95, .1, .95, .03, '#fff', 0, 0, i * 1.57 + .4); for (let i = 0; i < 12; i++) b.sph(4.4 + (i % 4) * .4, .1, -.8 + (i / 4 | 0) * .35, .1, ['#e8425a', '#ffd24a', '#f090c0'][(i / 4 | 0)], 1, 0); },
    b => { for (let i = 0; i < 5; i++) b.cyl(-5.4 + (i % 2) * .7, 0, 1.2 + i * .55, .1, 1, '#f1e8d6', { n: 8 }); b.box(-5, 1, 2.3, 1.4, .15, 3, '#f1e8d6').gable(-5, 1.15, 2.3, 1.5, .4, 3.1, '#e2d5bb'); },
    b => { const c = '#8a6a4c'; for (const [x, z] of [[-.9, 0], [.9, 0], [-.9, 1.8], [.9, 1.8]]) b.box(x * .78, 0, .9 + (z - .9) * .78, .3, 1.9, .3, c, 0, z > .5 ? -.32 : .32, x > 0 ? .32 : -.32); b.box(0, 1.5, .9, 1.5, .16, 1.5, c); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(x * .36, 1.6, .9 + z * .36, .17, 1.9, .17, c, 0, z * -.13, x * .13); b.box(0, 3.2, .9, .75, .12, .75, c).box(0, 3.3, .9, .3, 2, .3, c).cyl(0, 5.3, .9, .15, .9, c, { t: 0 }); for (let i = 0; i < 16; i++) { const x = -2.9 + b.r() * 5.8, z = -.8 + b.r() * 3.2; if (Math.hypot(x, z - .9) > 1.6 && z > -.5 - x * .1 && z < 2.1 && Math.abs(x) < 2.6) b.box(x, 0, z, .4, .3 + b.r() * .4, .34, ['#e9d8b8', '#d8b594', '#f1e8d6'][i % 3]).gable(x, .5, z, .42, .16, .42, '#a5564a'); } }] },
  afrikka: { poly: OCT, mini: 1, f: [
    b => { for (let i = 0; i < 5; i++) b.sph(-5 + i * 2.5, -.2, -5, 1.5, i % 2 ? '#e2bd74' : '#d9b066', .45); },
    b => { b.tree(-5.2, -2.6, 1.3, 'akaasia').tree(-4.2, -3.6, 1, 'akaasia').tree(5.3, 3.4, 1.1, 'akaasia'); },
    b => { const e = (x, z, s) => { b.sph(x, .55 * s, z, .42 * s, '#8f959a', .8, 1, 1).sph(x + .48 * s, .68 * s, z, .24 * s, '#8f959a').box(x + .68 * s, .15 * s, z, .1 * s, .5 * s, .1 * s, '#8f959a'); for (const u of [-.22, .22]) for (const v of [-.16, .16]) b.cyl(x + u * s, 0, z + v * s, .09 * s, .4 * s, '#7d8388', { n: 6 }); }; e(-1.6, -3.2, 1.2); e(-.2, -3.6, .9); e(1, -3.1, .6); },
    b => { b.box(5.1, 0, -.3, .7, .5, 1.5, '#dcb873').box(5.1, .4, .5, .5, .6, .5, '#dcb873').box(5.1, .5, .78, .3, .3, .06, '#c9a45e').tree(4.6, -2.8, 1.2, 'palmu').tree(5.5, -3.4, 1.4, 'palmu'); },
    b => { const p = (x, z, s) => { for (let i = 0; i < 9; i++) b.box(x, i * .26 * s, z, (2.7 - i * .3) * s, .27 * s, (2.7 - i * .3) * s, i > 7 ? '#fff1c2' : i % 2 ? '#e0bb73' : '#d6ae64'); }; p(-.7, .4, 1.15); p(1.75, 1.8, .62); p(-1.9, 2.4, .42); for (let i = 0; i < 4; i++) b.person(.6 + i * .35, 2.7, ['#d9483b', '#fff', '#2f86b8', '#ffc21a'][i], .5); }] },
  aasia: { poly: RECT, mini: 1, f: [
    b => { b.cyl(-2.8, 0, -4.4, 2.2, 3, '#5f7f9a', { t: .16, n: 14, rz2: 1.4 }).cyl(-2.8, 1.95, -4.4, .99, 1.07, '#fff', { t: .33, n: 14, rz2: .65 }); },
    b => { for (let i = 0; i < 7; i++) { const x = .4 + i * .85, h = .5 + Math.sin(i * .9) * .25; b.box(x, 0, -4.4, .9, h + .3, .4, '#c9b48e'); if (i % 2 === 0) b.box(x, 0, -4.4, .5, h + .85, .55, '#bda57c').box(x, h + .85, -4.4, .62, .1, .66, '#a88f66'); } },
    b => { for (const [x, z] of [[-5.3, -1.6], [-5.5, .4], [-5.2, 2.4], [5.4, 3.2]]) { b.cyl(x, 0, z, .07, .7, '#6d4a40', { n: 6 }).sph(x, 1, z, .45, '#f5a9c4').sph(x + .25, .8, z + .1, .28, '#f8c0d4'); } },
    b => { for (const x of [4.6, 5.8]) b.cyl(x, 0, -.8, .09, 1.7, '#d9432f', { n: 8 }); b.box(5.2, 1.65, -.8, 1.9, .16, .2, '#2b2f36').box(5.2, 1.3, -.8, 1.4, .12, .14, '#d9432f'); b.sph(5.3, .28, 1.2, .3, '#fff').cyl(5.3, 0, 1.2, .08, .3, '#8a5c3a'); },
    b => { for (let i = 0; i < 5; i++) { const s = 2.5 - i * .38, y = i * .86; b.box(-.9, y, .8, s * .72, .62, s * .72, i % 2 ? '#f4ead2' : '#c4402f').cyl(-.9, y + .6, .8, s * .82, .32, '#2f4a4a', { t: .55, n: 4, ry: .785 }); } b.cyl(-.9, 4.3, .8, .05, 1, '#ffc21a'); for (let i = 0; i < 8; i++) b.tower(1.4 + (i % 3) * .65, -.7 + (i / 3 | 0) * .95, .5, .5, .9 + b.r() * 1.8, ['#7f98a6', '#d8dcd8', '#e2a77c'][i % 3], 2, 4, '#ffe2a0'); }] },
  australia: { poly: oval(1, .95), mini: 1, water: 1, f: [
    b => { b.sph(-3, .1, -4.4, 1.9, '#c4623c', .55, 1, .6).sph(-1.6, .1, -4.5, 1.2, '#b85633', .5, 1, .6); },
    b => { for (let i = 0; i < 4; i++) b.tree(1.6 + i * 1.2, -4.8 + (i % 2) * .7, 1.1, i % 2 ? 'akaasia' : 'palmu'); },
    b => { const k = (x, z, s) => b.sph(x, .4 * s, z, .24 * s, '#b07a4a', 1.3).sph(x + .16 * s, .85 * s, z, .14 * s, '#b07a4a').box(x - .35 * s, .08 * s, z, .55 * s, .09 * s, .1 * s, '#a36f42', 0, 0, .25).box(x + .02, 0, z + .12 * s, .3 * s, .1 * s, .08 * s, '#a36f42').box(x + .1 * s, .9 * s, z + .06 * s, .06 * s, .22 * s, .05 * s, '#a36f42'); k(-5.2, -2.2, 1.3); k(-4.3, -2.7, 1); k(-5.5, -.9, .8); },
    b => { for (const x of [3.7, 5.9]) b.box(x, 0, -2.6, .4, 1.1, .5, '#d6c7a4'); b.tor(4.8, .1, -2.6, 1.05, .07, '#5d6b72', 0, Math.PI).box(4.8, .45, -2.6, 2.6, .08, .35, '#5d6b72'); },
    b => { b.box(0, 0, .9, 4.4, .25, 2.6, '#d9c6a4'); const s = (x, z, r, a) => b.add(shell(), x, .25, z, r, r * 1.25, r * .8, '#fbfaf4', a); s(-1.2, .9, 1.25, 0); s(-.3, .9, 1, 0); s(.5, .9, .75, 0); s(1.55, 1, .7, Math.PI); s(-1.1, 1.8, .6, .3); for (let i = 0; i < 3; i++) b.sph(2.5, .1, 2 + i * .1, .01, '#fff'); b.box(2.2, .02, 2.6, .5, .12, .2, '#d9483b').cyl(2.2, .1, 2.6, .24, .7, '#fff', { t: 0, n: 3 }); }] },
  etelaamerikka: { poly: L_, mini: 1, f: [
    b => { for (let i = 0; i < 26; i++) b.sph(-5.5 + b.r() * 6, .3, -5.2 + b.r() * 1.4, .4 + b.r() * .3, ['#2f7d46', '#3f9450', '#276b3c'][i % 3]); },
    b => { b.sph(3.8, 0, -4.4, 1.5, '#4d8a50', 1.35, 1, .8); b.box(3.8, 1.95, -4.4, .35, .3, .35, '#cfd2cc').box(3.8, 2.2, -4.4, .22, .9, .18, '#eceee8').box(3.8, 2.75, -4.4, 1.2, .16, .15, '#eceee8').sph(3.8, 3.2, -4.4, .13, '#eceee8'); },
    b => { b.box(5.5, .02, 1.5, .9, .04, 5, '#3f9ec2'); b.tree(4.6, -1.8, 1.2, 'palmu').tree(4.4, 3.6, 1.3, 'palmu'); },
    b => { b.sph(-5.2, .45, -2.4, .3, '#f4ead2', 1).cyl(-4.9, .6, -2.4, .08, .5, '#f4ead2').sph(-4.85, 1.15, -2.4, .13, '#f4ead2'); for (const u of [-.15, .15]) b.cyl(-5.2 + u, 0, -2.4, .05, .3, '#dcceb0'); b.box(-5.2, .55, -2.4, .4, .25, .62, '#d9483b'); },
    b => { for (let i = 0; i < 6; i++) b.box(-1.4, i * .32, .3, 3 - i * .44, .33, 3 - i * .44, i % 2 ? '#b9b19a' : '#a8a088'); b.box(-1.4, 1.92, .3, .6, .55, .6, '#c9c1aa').box(-1.4, 0, 1.75, .5, .3, .5, '#cfc7b0'); for (let i = 0; i < 9; i++) b.box(-1.4, i * .22, 1.95 - i * .17, .5, .1, .2, '#d8d0b8'); for (let i = 0; i < 6; i++) b.box(1.3 + (i % 3) * .6, 0, -.9 + (i / 3 | 0) * .8, .45, .45, .45, ['#ff8a5c', '#ffd24a', '#4fc0b0', '#e85a8a', '#7ac74f', '#5a9be8'][i]); b.tree(-2.6, 2.5, .8, 'palmu'); }] },
  pohjoisamerikka: { poly: T_, mini: 1, f: [
    b => { for (let i = 0; i < 4; i++) b.box(-5 + i * 1.1, 0, -4.6 + (i % 2) * .4, .8, 1.2 + (i % 3) * .5, .8, '#c4703f').box(-5 + i * 1.1, 1.2 + (i % 3) * .5, -4.6 + (i % 2) * .4, .9, .14, .9, '#d98a52'); },
    b => { b.box(3.8, 0, -4.4, 1, .6, 1, '#b7a98c').cyl(3.8, .6, -4.4, .3, 1.4, '#6fb59a', { t: .6 }).sph(3.8, 2.15, -4.4, .19, '#6fb59a').box(4.1, 1.8, -4.4, .1, .9, .1, '#6fb59a', 0, 0, -.3).sph(4.27, 2.8, -4.4, .12, '#ffc21a'); for (let i = 0; i < 5; i++) b.cyl(3.8, 2.3, -4.4, .03, .35, '#6fb59a', { rz: -1 + i * .5, t: 0 }); },
    b => { for (const [x, h] of [[-5.3, 1], [-4.6, .7]]) b.cyl(x, 0, -2, .13, h, '#5f9a4e', { n: 7 }).box(x + .22, h * .4, -2, .3, .12, .12, '#5f9a4e').box(x + .33, h * .4, -2, .1, .35, .12, '#5f9a4e'); b.box(-5.3, 0, 1, .5, .35, .4, '#e8902e'); },
    b => { b.box(5.2, .01, .8, 1.5, .04, 6, '#59656a').box(5.2, .06, .8, .06, .01, 5.6, '#ffd24a').car(5.5, 2, '#ffc21a', 1.57, 1.1).car(4.9, -1, '#d9483b', -1.57, 1.1); },
    b => { const C = ['#7f98a6', '#c9a07a', '#566b78', '#d8dcd8', '#a56f58']; for (const [x, z, w, h] of [[-2.6, -.8, .8, 2.4], [-1.6, -.9, .8, 3.4], [1.5, -.9, .9, 3.8], [2.6, -.8, .8, 2.2], [-.9, 1.6, .7, 2], [.95, 1.7, .7, 2.5], [-2.5, .3, .7, 1.4], [2.5, .3, .7, 1.7], [-.9, 2.8, .7, 1.2], [.9, 2.8, .7, 1.5]]) b.tower(x, z, w, w, h, C[(x * 7 + z * 13 + 60 | 0) % 5], 3, Math.round(h * 2.4), '#ffe2a0'); b.tower(0, .1, 1.3, 1.2, 3.6, '#cfc8b6', 4, 8, '#ffe2a0').tower(0, .1, .9, .8, 4.8, '#cfc8b6', 3, 10, '#ffe2a0').box(0, 4.8, .1, .5, .6, .5, '#bdb6a4').cyl(0, 5.4, .1, .1, 1.2, '#e8ecec', { t: 0 }); }] },
  etelamanner: { poly: X_, mini: 1, snow: 1, water: 1, f: [
    b => { for (let i = 0; i < 6; i++) b.cyl(-5.3 + i * 2.1, 0, -4.9 + (i % 2) * .4, 1, 1.3 + (i % 3) * .6, i % 2 ? '#cfe8f2' : '#e8f5fa', { t: .15, n: 5, ry: i }); },
    b => { b.dome(-4.8, 0, -2.6, .8, .75, '#f4fafc', 10).box(-4.1, 0, -2.5, .5, .4, .5, '#dcecf2').box(-3.84, 0, -2.5, .04, .3, .32, '#24343c'); },
    b => { const p = (x, z, s) => b.sph(x, .32 * s, z, .2 * s, '#23292e', 1.5).sph(x + .05 * s, .3 * s, z + .05 * s, .17 * s, '#fff', 1.45).sph(x, .68 * s, z, .14 * s, '#23292e').box(x + .06 * s, .64 * s, z + .13 * s, .06 * s, .05 * s, .12 * s, '#f2a22c'); for (let i = 0; i < 9; i++) p(3.6 + (i % 4) * .6 + b.r() * .2, -3.8 + (i / 4 | 0) * .7, .9 + b.r() * .4); },
    b => { b.box(5.1, .1, 2.2, 1, .6, 1.8, '#d9483b').box(5.1, .5, 1.6, .95, .45, .7, '#8fc3dc'); for (const x of [4.65, 5.55]) b.box(x, 0, 2.2, .3, .25, 2, '#23292e'); b.cyl(-5.3, 0, 2.6, .05, 1.8, '#d9483b').box(-4.95, 1.4, 2.6, .7, .4, .03, '#2f86b8'); },
    b => { for (const [x, z, a] of [[-1.6, .1, 0], [.9, .1, 0]]) { for (const u of [-.6, .6]) b.box(x + u, 0, z, .12, .6, .9, '#59656a'); b.box(x, .55, z, 2.2, .75, 1.2, '#d9483b').box(x, 1.3, z, 2.1, .1, 1.1, '#f4f1ea').win(x, .75, z + .61, 1.9, .4, 5, 1, '#ffe2a0'); } b.box(-.35, .6, .1, .5, .5, .6, '#c2cbcd'); b.sph(.3, 1, 1.7, .55, '#f4f9fb').cyl(.3, 0, 1.7, .45, .7, '#e8ecec'); b.cyl(-1.9, 1.4, 0, .04, 1.3, '#777').cyl(-1.9, 2.2, 0, .45, .2, '#f4f1ea', { t: 1.5, rx: .7 }); }] },
  kuu: { poly: oval(1, 1), space: 1, f: [
    b => { for (let i = 0; i < 7; i++) b.sph(-5.3 + i * 1.75, 0, -5, .7 + (i % 3) * .3, i % 2 ? '#8d8f99' : '#9c9ea8', .6, 0); },
    b => { for (const [x, z, r] of [[-5, -2.6, .8], [5, 3.2, .7], [4.6, -3.4, 1]]) b.tor(x, .02, z, r, .12, '#8a8c96').cyl(x, .01, z, r * .95, .02, '#777983', { n: 16 }); },
    b => { b.cyl(-2.6, 0, -4, .05, 2, '#eee').box(-2.1, 1.45, -4, 1, .5, .03, '#fff').box(-2.1, 1.65, -4, 1, .12, .04, '#1f4fa0').box(-2.3, 1.45, -4, .13, .5, .04, '#1f4fa0'); b.box(1.2, .35, -4, 1, .7, 1, '#d8b24a').cyl(1.2, 1.05, -4, .45, .5, '#c2cbcd', { n: 8 }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(1.2 + u * .6, 0, -4 + v * .6, .07, .8, .07, '#c2cbcd', 0, -v * .4, u * .4); },
    b => { b.box(5.1, .25, .2, 1.3, .16, .8, '#c2cbcd').box(4.8, .4, .2, .3, .35, .6, '#59656a').cyl(5.5, .4, .2, .03, .7, '#ccc').cyl(5.5, 1, .2, .3, .1, '#ffc21a', { t: 1.4 }); for (const x of [4.6, 5.6]) for (const z of [-.25, .65]) b.cyl(x, .2, z - .06, .2, .12, '#3a3d45', { rx: Math.PI / 2 }); },
    b => { b.dome(-.8, 0, .6, 1.7, 1.5, '#e8edf2', 16).dome(1.7, 0, 1.4, 1, .9, '#d8dee6', 14).dome(-1.2, 0, 2.4, .7, .65, '#d8dee6', 12); b.box(.65, 0, 1, .9, .55, .5, '#b8c0ca', -.4); b.box(-.8, 0, 2.2, .7, .8, .3, '#ffc21a').box(-.8, .1, 2.37, .45, .6, .04, '#24343c'); for (let i = 0; i < 5; i++) b.box(-2 + i * .6, .7, .6 + 1.38 - Math.abs(i - 2) * .16, .25, .25, .1, '#ffe2a0'); b.cyl(1.7, .85, 1.4, .04, .8, '#ccc').cyl(1.7, 1.6, 1.4, .4, .16, '#f4f1ea', { t: 1.5, rx: .6 }); }] },
  mars: { poly: CROSS, space: 1, mars: 1, f: [
    b => { for (let i = 0; i < 6; i++) b.cyl(-5.2 + i * 2.1, 0, -5, 1.2, 1.4 + (i % 3) * .8, i % 2 ? '#b85c36' : '#a64e2c', { t: .25, n: 6, ry: i }); },
    b => { for (let i = 0; i < 8; i++) b.box(-5.4 + (i % 4) * .9, .35, -3.4 + (i / 4 | 0) * .8, .75, .05, .55, '#24466e', 0, .5).box(-5.4 + (i % 4) * .9, 0, -3.4 + (i / 4 | 0) * .8, .05, .35, .05, '#999'); },
    b => { b.cyl(3.6, 0, -3.8, .55, 2.6, '#f4f1ea', { n: 14 }).cyl(3.6, 2.6, -3.8, .55, 1, '#d9483b', { t: 0, n: 14 }).box(3.6, 0, -3.8, 1.7, .8, .08, '#d9483b').box(3.6, 0, -3.8, .08, .8, 1.7, '#d9483b').cyl(3.6, 1.6, -3.3, .18, .1, '#8fc3dc', { rx: Math.PI / 2 }); },
    b => { b.box(5.1, .3, 1, 1.1, .3, .8, '#f4f1ea').cyl(5.4, .6, 1, .05, .5, '#ccc').box(5.4, 1.05, 1, .3, .16, .2, '#24343c'); for (const x of [4.7, 5.1, 5.5]) for (const z of [.5, 1.4]) b.cyl(x, .16, z, .17, .12, '#3a3d45', { rx: Math.PI / 2 }); b.rock(-5.2, 1.4, 1.5, '#a64e2c').rock(-5.5, 3, 1, '#b85c36'); },
    b => { b.dome(0, 0, .9, 1.6, 1.5, '#9ad4dc', 16).cyl(0, 0, .9, 1.68, .22, '#f4f1ea', { n: 16 }).dome(-2.3, 0, .9, .85, .8, '#f4f1ea', 12).dome(2.3, 0, .9, .85, .8, '#f4f1ea', 12).dome(0, 0, 2.95, .75, .7, '#f4f1ea', 12); b.box(-1.5, 0, .9, .9, .45, .5, '#c2cbcd').box(1.5, 0, .9, .9, .45, .5, '#c2cbcd').cyl(0, 1.45, .9, .05, 1.3, '#eee').box(.4, 2.3, .9, .8, .42, .03, '#ffc21a'); b.tree(-1.1, 2.4, .5, 'koivu').tree(1.1, 2.4, .5, 'koivu'); }] }
};
let sh = null;
function shell() { return sh || (sh = (() => { const g = new THREE.SphereGeometry(1, 8, 6, 0, Math.PI, 0, Math.PI / 2); g.rotateY(-Math.PI / 2); g.scale(1, 1, .75); const h = g.toNonIndexed(), i = h.clone(); const p = i.attributes.position; for (let k = 0; k < p.count; k += 3) { const a = [p.getX(k), p.getY(k), p.getZ(k)]; p.setXYZ(k, p.getX(k + 2), p.getY(k + 2), p.getZ(k + 2)); p.setXYZ(k + 2, ...a); } const o = new Float32Array(h.attributes.position.array.length * 2); o.set(h.attributes.position.array); o.set(p.array, h.attributes.position.array.length); const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(o, 3)); return r; })()); }

/* ===== Saari, jolla työmaa on ===== */
export function island(site, ch) {
  const M = MODELS[site.id], b = new B(site.n.length * 31), g = new THREE.Group();
  const top = M.space ? (M.mars ? '#c8683e' : '#a9abb3') : M.snow ? '#f2f8fa' : site.id === 'afrikka' ? '#dfb96c' : site.id === 'australia' ? '#d9a562' : ch.ground;
  const lay = M.space ? (M.mars ? ['#a64e2c', '#8a3f24', '#6d311d'] : ['#8d8f99', '#74767f', '#5d5f68']) : M.snow ? ['#cfe6ef', '#a9d0e0', '#86b8cd'] : ['#8a6244', '#75523a', '#8d9494'];
  const S = (r, w, d) => { const s = new THREE.Shape(), a = w / 2, e = d / 2; s.moveTo(-a + r, -e); s.lineTo(a - r, -e); s.quadraticCurveTo(a, -e, a, -e + r); s.lineTo(a, e - r); s.quadraticCurveTo(a, e, a - r, e); s.lineTo(-a + r, e); s.quadraticCurveTo(-a, e, -a, e - r); s.lineTo(-a, -e + r); s.quadraticCurveTo(-a, -e, -a + r, -e); return s; };
  const slab = (w, d, y0, y1, c) => b.add(new THREE.ExtrudeGeometry(S(1.3, w, d), { depth: 1, bevelEnabled: false, curveSegments: 5 }).rotateX(-Math.PI / 2), 0, y0, -.35, 1, y1 - y0, 1, c);
  b.j = .01; slab(13, 11.4, -.35, 0, top); b.j = .03; slab(12.9, 11.3, -.95, -.35, lay[0]); slab(12.3, 10.7, -1.6, -.95, lay[1]); slab(11.2, 9.6, -2.1, -1.6, lay[2]);
  const r = b.r; if (!M.snow && !M.space) for (let i = 0; i < 26; i++) { const x = -6 + r() * 12, z = -5.6 + r() * 10.6; if (Math.abs(x) < 3.9 && z > -2 && z < 4) continue; b.cyl(x, 0, z, .05, .16, '#6f9f45', { t: 0, n: 4 }); }
  if (M.water) { b.box(0, .005, 4.55, 12.6, .02, 1.3, ch.sea).box(0, .01, 3.95, 12.6, .02, .12, '#eaf6f8'); }
  if (M.river) { b.box(0, .005, 0, 5.2, .02, 11, ch.sea); for (let i = 0; i < 9; i++) b.box(-2 + r() * 4, .03, -5 + r() * 9.5, .6, .01, .05, '#dff1f6'); for (const x of [-2.65, 2.65]) for (let i = 0; i < 9; i++) b.rock(x, -5.3 + i * 1.2, .8); }
  if (!M.water && !M.river) b.box(0, .004, 4.7, 12.8, .02, .9, M.space ? lay[0] : '#c9b491');
  // tie työmaan takaa: autot tulevat ja menevät sitä pitkin
  const rd = M.space ? lay[1] : M.snow ? '#dfeaee' : '#6c7679'; b.box(0, -.12, LANE, 34, .15, 1.35, rd); for (const z of [-.7, .7]) b.box(0, -.12, LANE + z, 34, .19, .07, M.space ? lay[2] : '#d9dcd6'); if (!M.space) for (let i = -14; i < 15; i++) b.box(i * 1.15, .032, LANE, .5, .006, .06, '#f4f1e2'); for (const x of [-15, -11, -8, 8, 11, 15]) b.box(x, -3, LANE, .5, 2.9, .9, M.space ? lay[2] : '#b9bfbc');
  g.add(b.mesh()); return g;
}
export const LANE = -2.1, ZC = .9;   // tien ja laatan keskikohta
export const partGeo = (id, k) => { const b = new B(k * 17 + id.length); MODELS[id].f[k](b); return b.mesh(); };

/* ===== Ihmiset ===== */
export function person(o = {}) {
  const s = { hel: '#ffc21a', vest: '#d4ec3a', leg: '#3d4a60', skin: '#e8b48c', big: 0, ...o }, g = new THREE.Group(), P = {}; const W = s.big ? 1.3 : 1;
  const part = (n, x, y, z, f) => { const b = new B(3); b.j = 0; f(b); const m = b.mesh(); m.position.set(x, y, z); g.add(m); P[n] = m; return m; };
  for (const [n, x] of [['legL', -.12], ['legR', .12]]) part(n, x * W, .52, 0, b => { b.box(0, -.4, 0, .17 * W, .42, .19, s.leg); b.box(0, -.52, .035, .18 * W, .15, .28, '#2a2320'); b.box(0, -.3, 0, .176 * W, .05, .196, '#dfe6e8'); });
  part('body', 0, .5, 0, b => { b.box(0, 0, 0, .44 * W, .5, .27 * W, s.vest); if (!s.plain) { b.box(0, .12, 0, .45 * W, .06, .28 * W, '#eef3f4'); for (const x of [-.13, .13]) b.box(x * W, .18, 0, .055, .32, .28 * W, '#eef3f4'); } b.box(0, -.02, 0, .45 * W, .06, .28 * W, '#2a2320'); if (s.big) b.sph(0, .16, .1, .22, s.vest, .9); if (s.tank) b.box(0, .06, -.24, .3, .42, .2, '#f4f1ea').box(0, .06, -.36, .2, .16, .08, '#f47a22'); });
  part('head', 0, 1.0, 0, b => { b.box(0, .0, 0, .14, .08, .14, s.skin); b.box(0, .06, .01, .27, .25, .26, s.skin); for (const x of [-.07, .07]) b.box(x, .17, .14, .04, .05, .02, '#2a1f1c'); b.box(0, .13, .15, .06, .06, .05, '#d99a74');
    if (s.beard) b.box(0, .04, .09, .285, .1, .14, s.hair || '#7a4a2c'); if (s.stache) b.box(0, .1, .15, .2, .045, .05, s.hair || '#4a3428'); if (s.mad) for (const x of [-1, 1]) b.box(x * .075, .225, .143, .1, .025, .02, '#2a1f1c', 0, 0, x * .4);
    if (s.hel) { b.dome(0, .25, 0, .2, .19, s.hel, 10).box(0, .24, .06, .36, .035, .44, s.hel).box(0, .3, 0, .06, .15, .36, s.gold ? '#fff2b0' : s.hel); } else b.dome(0, .22, -.02, .18, .16, s.hair || '#5a3a28', 8); if (s.star) b.box(0, .34, .17, .1, .1, .03, '#ffc21a', 0, 0, .785); });
  for (const [n, x] of [['armL', -.28], ['armR', .28]]) part(n, x * W, .94, 0, b => { b.box(0, -.2, 0, .13, .22, .15, s.vest); b.box(0, -.4, 0, .11, .22, .13, s.sleeve || s.vest); b.box(0, -.48, 0, .12, .1, .14, '#f4ead2'); });
  const T = new THREE.Group(); g.add(T); g.userData = { P, T, ph: Math.random() * 9, w: W, lift: 0 };
  const tool = f => { const b = new B(5); b.j = 0; f(b); T.add(b.mesh()); };
  if (s.tool === 'lev') tool(b => { b.cyl(.0, .35, .34, .08, .7, '#3a4247', { rx: .35 }); });
  if (s.tool === 'kor') tool(b => { for (let i = 0; i < 7; i++) b.box(.34, i * .22, .2, .05, .22, .05, i % 2 ? '#e0382c' : '#f8f6f0'); b.box(.34, .9, .24, .16, .14, .1, '#ffc21a'); });
  if (s.tool === 'lii') tool(b => { b.box(0, .02, .75, 1.7, .07, .13, '#cfd6d8').box(0, .02, .62, .06, .75, .05, '#a9784c', 0, -.62); });
  if (s.tool === 'jal') tool(b => { b.cyl(.28, .55, .15, .025, .75, '#2a2f33', { rx: 1.9, n: 6 }); });
  if (s.tool === 'mega') tool(b => { b.cyl(.2, 1.1, .2, .05, .4, '#f4f1ea', { rx: Math.PI / 2, t: 3 }).cyl(.2, 1.1, .56, .15, .05, '#e0382c', { rx: Math.PI / 2 }); });
  if (s.tool === 'clip') tool(b => { b.box(.1, .62, .27, .3, .38, .03, '#8a5c3a', 0, -.5).box(.1, .64, .29, .25, .32, .02, '#fff', 0, -.5); });
  return g;
}
// Asennot: walk, work (rooli 0–4), idle, cheer, yell
export function pose(g, a, t, k = 1) {
  const { P, ph } = g.userData, s = Math.sin; t += ph; P.legL.rotation.x = P.legR.rotation.x = 0; P.armL.rotation.set(0, 0, 0); P.armR.rotation.set(0, 0, 0); P.body.rotation.x = 0; P.head.rotation.set(0, 0, 0); P.head.position.set(0, 1, 0); g.userData.T.visible = a !== 'cheer'; let y = 0;
  if (a === 'walk') { const w = s(t * 11 * k) * .6; P.legL.rotation.x = w; P.legR.rotation.x = -w; P.armL.rotation.x = -w * .8; P.armR.rotation.x = w * .8; y = Math.abs(s(t * 11 * k)) * .04; }
  else if (a === 'lev') { P.armL.rotation.set(-1, 0, .3); P.armR.rotation.set(-1, 0, -.3); P.body.rotation.x = .14; P.head.position.z = .07; y = s(t * 17) * .015; P.legL.rotation.x = -.2; P.legR.rotation.x = .2; }
  else if (a === 'kor') { P.armR.rotation.x = -1.1; P.head.rotation.x = .3; }
  else if (a === 'lii') { const w = s(t * 6) * .16; P.body.rotation.x = .5; P.head.position.set(0, .93, .24); P.head.rotation.x = .25; P.armL.rotation.set(-1.1 + w, 0, .1); P.armR.rotation.set(-1.1 + w, 0, -.1); P.armL.position.set(-.28, .88, .2); P.armR.position.set(.28, .88, .2); P.legL.rotation.x = w; P.legR.rotation.x = -w; }
  else if (a === 'ride') { P.legL.rotation.x = P.legR.rotation.x = -1.35; P.armL.rotation.x = -.9; P.armR.rotation.x = -.9 + s(t * 5) * .15; }
  else if (a === 'jal') { P.armR.rotation.set(-1.15, s(t * 5) * .4, 0); P.armL.rotation.x = -.6; g.userData.T.rotation.y = s(t * 5) * .25; }
  else if (a === 'cheer') { y = Math.abs(s(t * 8)) * .16; P.armL.rotation.z = -2.7 + s(t * 8) * .2; P.armR.rotation.z = 2.7 - s(t * 8) * .2; }
  else if (a === 'yell') { P.armR.rotation.x = -1.9; P.armL.rotation.z = -.5 - Math.abs(s(t * 9)) * .5; P.head.rotation.x = -.12 + s(t * 20) * .04; }
  else if (a === 'crouch') { y = -.3; P.legL.rotation.x = -1.2; P.legR.rotation.x = -1.2; P.body.rotation.x = .4; P.head.position.set(0, .96, .18); P.armL.rotation.x = P.armR.rotation.x = -1; }
  else { P.head.rotation.y = s(t * .7) * .5; P.body.scale.y = 1 + s(t * 2) * .012; P.armL.rotation.z = -.05; P.armR.rotation.z = .05; }
  if (a !== 'lii') { P.armL.position.set(-.28 * (g.userData.w || 1), .94, 0); P.armR.position.set(.28 * (g.userData.w || 1), .94, 0); } g.userData.lift = y;
}

/* ===== Ajoneuvot (nokka +x-suuntaan) ===== */
const wheels = (b, xs, w = .5, r = .24) => { for (const x of xs) for (const z of [-w, w]) b.cyl(x, r, z - .09, r, .18, '#1e2327', { rx: Math.PI / 2, n: 12 }).cyl(x, r, z + (z > 0 ? .08 : -.12), r * .5, .04, '#b9c2c4', { rx: Math.PI / 2, n: 8 }); };
export function mixer() {
  const g = new THREE.Group(), b = new B(2); b.j = .01; b.box(-.2, .3, 0, 3.6, .18, .9, '#39434a'); wheels(b, [-1.5, -1, 1.1]); b.box(1.35, .42, 0, .9, 1.05, 1.1, '#f6f5ef').box(1.81, .85, 0, .04, .45, .95, '#24343c').box(1.4, .9, .56, .5, .36, .02, '#24343c').box(1.4, .9, -.56, .5, .36, .02, '#24343c').box(1.84, .42, 0, .06, .16, 1.05, '#ffc21a'); b.box(-1.75, .5, 0, .3, .9, .7, '#59656a').box(-2.1, .55, 0, .7, .08, .34, '#8d979a', 0, 0, .45); g.add(b.mesh());
  const d = new B(4); d.j = 0; const n = 7; for (let i = 0; i < n; i++) { const x0 = -1.35 + i * .33, r = [.34, .5, .62, .66, .62, .5, .36][i]; d.cyl(0, x0, 0, r, .34, i % 2 ? '#f6f5ef' : '#f47a22', { n: 14, t: ([.5, .62, .66, .62, .5, .36, .2][i]) / r }); } for (let i = 0; i < 16; i++) { const a = i * .8, y = -1.2 + i * .13; d.box(Math.cos(a) * .6, y, Math.sin(a) * .6, .12, .2, .12, '#2b4a5e', -a); }
  const dr = new THREE.Group(), dm = d.mesh(); dr.add(dm); dr.position.set(-.35, 1.18, 0); dr.rotation.z = -Math.PI / 2 + .16; g.add(dr); g.userData.drum = dm; return g;
}
export function pump() {
  const g = new THREE.Group(), b = new B(2); b.j = .01; b.box(0, .3, 0, 3.6, .2, .9, '#39434a'); wheels(b, [-1.3, -.8, 1.2]); b.box(1.4, .45, 0, .8, 1, 1.1, '#d9412b').box(1.81, .85, 0, .04, .42, .95, '#24343c').box(1.4, .9, .56, .45, .34, .02, '#24343c').box(1.4, .9, -.56, .45, .34, .02, '#24343c'); b.box(-.4, .5, 0, 2.4, .3, .8, '#8d979a').box(-1.75, .4, 0, .55, .5, .9, '#d9412b').cyl(.5, .7, 0, .32, .5, '#d9412b'); for (const x of [-.9, .7]) for (const z of [-1, 1]) b.box(x, .3, z * .6, .12, .12, .8, '#ffc21a').box(x, 0, z, .3, .06, .3, '#59656a').box(x, 0, z, .1, .35, .1, '#ffc21a'); g.add(b.mesh()); return g;
}
export function rover(c = '#15181c') {
  const b = new B(2); b.j = .01; b.box(0, .28, 0, 2.5, .5, 1.05, c).box(-.2, .76, 0, 1.75, .44, .96, '#38505f').box(-.2, 1.18, 0, 1.75, .07, 1, c); for (const x of [-1.06, -.45, .22, .7]) b.box(x, .76, 0, .07, .45, .99, c); b.box(1.26, .5, 0, .03, .14, .8, '#fff3c4').box(1.27, .36, 0, .03, .12, .7, '#8d979a').box(-1.26, .5, 0, .03, .16, .95, '#d9281e'); wheels(b, [-.78, .8], .5, .27); return b.mesh();
}
export function ownCar(k) {
  if (k === 4) return rover('#7a1f1a'); const b = new B(2); b.j = .02;
  if (k === 1) { b.box(0, .2, 0, 2.1, .4, .9, '#7f8f6a').box(-.3, .6, 0, 1.4, .34, .82, '#3b4d55').box(-.3, .92, 0, 1.36, .05, .84, '#7f8f6a').box(.75, .3, .455, .4, .2, .01, '#8a4a2c').box(-.8, .25, .455, .3, .16, .01, '#8a4a2c'); wheels(b, [-.7, .7], .42, .2); }
  if (k === 2) { b.box(-.2, .22, 0, 2, 1.05, .95, '#f1f0ea').box(.95, .22, 0, .5, .5, .95, '#f1f0ea').box(.7, .72, 0, .35, .42, .88, '#38505f', 0, 0, .3).box(-.3, .55, .48, 1, .3, .01, '#2f86e0'); wheels(b, [-.75, .8], .44, .21); }
  if (k === 3) { b.box(.35, .3, 0, 1.6, .42, 1, '#2f6fb0').box(.15, .7, 0, .85, .42, .92, '#24343c').box(.15, 1.08, 0, .8, .05, .94, '#2f6fb0').box(-.95, .3, 0, 1.1, .1, 1, '#24343c'); for (const z of [-.48, .48]) b.box(-.95, .3, z, 1.1, .4, .06, '#2f6fb0'); b.box(-1.48, .3, 0, .06, .4, 1, '#2f6fb0').sph(-.95, .42, 0, .35, '#8f9698', .6); wheels(b, [-.95, .8], .48, .26); }
  return b.mesh();
}
export function trowel() { const b = new B(2); b.j = .01; for (const x of [-.36, .36]) { b.cyl(x, .1, 0, .4, .06, '#8d979a', { n: 14 }); for (let i = 0; i < 4; i++) b.box(x, .02, 0, .8, .03, .12, '#c9d0d2', i * .785); } b.box(0, .2, 0, 1.1, .22, .5, '#d9281e').box(0, .42, -.1, .36, .16, .32, '#24343c').box(0, .4, .3, .5, .3, .05, '#24343c'); return b.mesh(); }
export function rocket() { const b = new B(2); b.j = .01; const r = [.7, 1, 1.24, 1.32, 1.24, 1, .72]; for (let i = 0; i < 7; i++) b.cyl(0, 1 + i * .62, 0, r[i], .64, i % 2 ? '#f6f5ef' : '#f47a22', { n: 16, t: (r[i + 1] || .5) / r[i] }); b.cyl(0, 5.34, 0, .5, .9, '#d9412b', { t: 0, n: 16 }).cyl(0, .5, 0, .8, .55, '#59656a', { t: .8 }); for (let i = 0; i < 4; i++) { const a = i * 1.571; b.box(Math.cos(a) * 1.05, .1, Math.sin(a) * 1.05, 1, 1.5, .12, '#d9412b', -a); } b.cyl(0, 3.4, 1.1, .32, .3, '#24343c', { rx: Math.PI / 2 }).cyl(0, 3.4, 1.15, .24, .3, '#8fd3f2', { rx: Math.PI / 2 }); return b.mesh(); }
