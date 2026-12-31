// Elävä kartta: jokainen valmis kohde on pienoismallina paikallaan. Autot ajavat valmiita teitä, lentokone laskeutuu
// valmiille kentälle ja laivat käyvät satamassa.
import * as THREE from 'three';
import { SITES, CHAPTERS } from './data.js';
import { S } from './econ.js';
import { B, MODELS, MAT, ownCar, mixer } from './models.js';

const Q = .4, STEP = 5.3, GAP = 5.2;
export const POS = []; { let z = 0; SITES.forEach((s, i) => { if (i && SITES[i - 1].c !== s.c) z -= GAP; POS.push([i % 2 ? 2.9 : -2.9, z, s.c]); z -= STEP * (s.c === 5 ? 1.5 : .86); }); }
const front = i => { const [x, z] = POS[Math.min(i, POS.length - 1)]; return new THREE.Vector3(x * .1, .1, z + 2.75); };
export class WorldMap {
  constructor() { this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, .5, 120); const h = new THREE.HemisphereLight('#e6f4ff', '#9a8a70', 1.8), s = this.sun = new THREE.DirectionalLight('#fff0d2', 2.6); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -13, right: 13, top: 14, bottom: -14, far: 50 }); s.shadow.normalBias = .05; this.scene.add(h, s, s.target); this.root = new THREE.Group(); this.scene.add(this.root); this.z = 0; this.v = 0; this.key = ''; }
  open() { const k = S.site + '/' + S.pour + '/' + S.best; if (k !== this.key) { this.key = k; this.build(); } this.z = POS[Math.min(S.site, 23)][1] - .6; this.v = 0; }
  build() {
    this.root.traverse(o => o.geometry?.dispose()); this.root.clear(); this.mov = []; const cur = S.site;
    CHAPTERS.forEach((c, ci) => { const L = POS.filter(p => p[2] === ci), z0 = L[0][1], z1 = L[L.length - 1][1], b = new B(ci + 3), d = z0 - z1 + 6.6, cz = (z0 + z1) / 2 + .35; b.j = .015; const open = cur >= SITES.findIndex(s => s.c === ci); const G = open ? c.ground : '#a9b0ae', w = 13.4;
      if (c.space) { for (const p of L) { const mars = p[1] === L[1][1], col = open ? (mars ? '#c8683e' : '#b4b6bf') : '#6d6f7c'; b.cyl(0, -.9, p[1] + .5, 6, .9, col, { n: 26, t: 1.04, rz2: 3.7 }).sph(0, -1, p[1] + .5, 5.4, mars ? '#8a3f24' : '#83858f', .5, 2, .62); } }
      else { const blob = (y, h, k, col) => { const s = new THREE.Shape(), n = 26; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, e = 4, cs = Math.cos(a), sn = Math.sin(a), r = 1 / Math.pow(Math.abs(cs) ** e + Math.abs(sn) ** e, 1 / e) * (1 + .035 * Math.sin(a * 5 + ci * 2) + .02 * Math.sin(a * 9)); s[i ? 'lineTo' : 'moveTo'](cs * r * w / 2 * k, sn * r * d / 2 * k); } b.add(new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2), 0, y, cz, 1, h, 1, col); }; blob(-.5, .1, 1.05, '#f0e3b8'); blob(-.42, .42, 1, G); blob(-1.4, .92, .97, '#8a6244'); }
      if (open && !c.space) for (let i = 0; i < L.length * 9; i++) { const x = (b.r() - .5) * 11.6, z = z1 - 2.4 + b.r() * (z0 - z1 + 5.4); if (L.some(p => Math.abs(x - p[0]) < 2.9 && Math.abs(z - p[1]) < 2.5) || Math.abs(x) < 1.1) continue; b.tree(x, z, .55 + b.r() * .35, ci === 4 ? (b.r() > .5 ? 'palmu' : 'akaasia') : b.r() > .6 ? 'koivu' : 'kuusi'); }
      this.root.add(b.mesh()); });
    // tie kohteelta toiselle
    const pts = []; for (let i = 0; i < 22; i++) { pts.push(front(i)); if (i < 21) { const a = front(i), c = front(i + 1); pts.push(new THREE.Vector3((i % 2 ? .7 : -.7), .1, (a.z + c.z) / 2)); } } this.curve = new THREE.CatmullRomCurve3(pts); const len = this.curve.getLength(), n = Math.round(len / .45), r = new B(5); r.j = 0; this.road = Math.min(1, cur / 21); for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = this.curve.getPointAt(u), t = this.curve.getTangentAt(u), a = -Math.atan2(t.z, t.x), done = u <= this.road + .002; r.box(p.x, -.02, p.z, .5, .05, .95, done ? '#5d6669' : '#cbbd97', a); if (done && i % 2) r.box(p.x, .032, p.z, .22, .005, .05, '#fff', a); } this.root.add(r.mesh(MAT, false));
    // tien risteykset kohteisiin ja itse kohteet
    SITES.forEach((s, i) => { const [x, z] = POS[i], b = new B(i * 7 + 1), done = i < cur, now = i === cur; if (s.c < 5) b.box(x / 2, -.02, front(i).z, Math.abs(x) - .2, .045, .6, i <= cur ? '#5d6669' : '#cbbd97'); b.at(x, .02, z, Q); if (done || now) { b.box(0, .02, .9, 6.6, .22, 5, done ? '#c9cdcc' : '#8d9494'); MODELS[s.id].f.forEach((f, k) => { if (done || k < S.pour && k < 4) { if (k === 4) b.at(x, .11, z, Q); else b.at(x, .02, z, Q); f(b); } }); } else { b.box(0, 0, .9, 6.6, .3, 5, '#c4c9c6').box(0, .3, .9, 6, .05, 4.4, '#dcdfdc'); if (i < S.best) b.box(0, .35, .9, 1.6, .4, 1.6, '#ffc21a'); } this.root.add(b.mesh()); });
    const mk = new B(1); mk.j = 0; mk.cyl(0, 0, 0, .01, .8, '#ffc21a', { t: 45, n: 4 }).sph(0, 1.25, 0, .42, '#ffc21a'); this.mark = mk.mesh(); this.root.add(this.mark); this.mark.userData.p = POS[Math.min(cur, 23)];
    // liikenne: mitä pidemmällä, sitä enemmän autoja
    const L = len * this.road; if (L > 4) for (let i = 0; i < Math.min(16, 2 + cur); i++) { let m; if (i % 5 === 0) { m = mixer(); m.scale.setScalar(.3); } else if (i % 4 === 1) { m = ownCar(1 + i % 3); m.scale.setScalar(.36); } else { const b = new B(i); b.car(0, 0, ['#d9483b', '#2f86b8', '#ffc21a', '#f6f5ef', '#4b9e6a'][i % 5], 0, .75); m = b.mesh(); } this.root.add(m); this.mov.push({ m, k: 'car', u: i * 3.7 % L, d: i % 2 ? 1 : -1, sp: 1.3 + (i % 3) * .3, L, len }); }
    if (cur > 14) { const b = new B(2); b.j = 0; b.cyl(-.7, .3, 0, .16, 1.5, '#fff', { rz: -Math.PI / 2, n: 8 }).box(.05, .28, 0, .4, .05, 1.9, '#dfe5e6').box(-.62, .35, 0, .25, .45, .05, '#1f4fa0'); const m = b.mesh(); this.root.add(m); this.mov.push({ m, k: 'plane', p: POS[14], u: 0 }); }
    for (const [i, x] of [[4, 7.4], [12, -7.6], [18, 7.6]]) if (cur > i) { const b = new B(i); b.j = 0; b.box(0, 0, 0, 1.6, .3, .55, '#24343c').box(-.45, .3, 0, .4, .4, .4, '#f6f5ef').box(.3, .3, 0, .7, .2, .42, '#d9483b'); const m = b.mesh(); this.root.add(m); this.mov.push({ m, k: 'boat', x, z: POS[i][1], u: i }); }
    for (let i = 0; i < 9; i++) { const b = new B(i + 40); b.j = 0; for (let k = 0; k < 4; k++) b.sph(k * .7, b.r() * .2, b.r() * .5, .5 + b.r() * .3, '#fff', .55); const m = b.mesh(MAT, false); m.material = this.cl || (this.cl = new THREE.MeshLambertMaterial({ color: '#fff', transparent: true, opacity: .82 })); this.root.add(m); this.mov.push({ m, k: 'cloud', u: i * 4, z: -i * 13 - 3 }); }
  }
  resize(w, h) { this.asp = w / h; this.cam.aspect = w / h; this.dist = Math.max(20, Math.min(46, 7.6 / Math.tan(15 * Math.PI / 180) / Math.min(1.5, this.asp) * .98)); this.cam.updateProjectionMatrix(); }
  drag(dy, h) { const k = this.dist * .54 / h; this.z -= dy * k * 1.25; this.v = -dy * k * 1.25 * 60; }
  tick(dt, t) {
    if (!this.held) { this.z += this.v * dt; this.v *= Math.exp(-dt * 4); } this.z = Math.max(POS[23][1] - 1, Math.min(1, this.z)); const c = this.cam, D = this.dist; c.position.set(0, D * .76, this.z + D * .65 + 1); c.lookAt(0, 0, this.z + 1); this.sun.position.set(-9, 18, this.z + 9); this.sun.target.position.set(0, 0, this.z);
    const M = this.mark; M.position.set(M.userData.p[0], 1.9 + Math.sin(t * 4) * .18, M.userData.p[1] + .4); M.rotation.y = t * 1.5; M.scale.setScalar(.8);
    for (const a of this.mov) { if (a.k === 'car') { a.u = (a.u + dt * a.sp * a.d + a.L) % a.L; const u = Math.min(1, a.u / a.len), p = this.curve.getPointAt(u), g = this.curve.getTangentAt(u); a.m.position.set(p.x + g.z * .23 * -a.d, .04, p.z + g.x * .23 * a.d); a.m.rotation.y = -Math.atan2(g.z * a.d, g.x * a.d); }
      else if (a.k === 'plane') { a.u = (a.u + dt / 16) % 1; const u = a.u, z = a.p[1] + .4; const x = u < .42 ? -15 + (u / .42) * (15 + a.p[0]) : u < .58 ? a.p[0] + (u - .42) * 4 : a.p[0] + .64 + ((u - .58) / .42) ** 1.5 * 16, y = u < .42 ? (1 - u / .42) * 5 + .3 : u < .58 ? .3 : .3 + ((u - .58) / .42) ** 1.6 * 6; a.m.position.set(x, y, z); a.m.rotation.set(0, 0, u < .42 ? .02 : u < .6 ? 0 : .28); }
      else if (a.k === 'boat') { a.u += dt * .25; a.m.position.set(a.x + Math.sin(a.u) * .3, -.62 + Math.sin(t * 2 + a.x) * .03, a.z + Math.sin(a.u * .6) * 5); a.m.rotation.y = Math.cos(a.u * .6) > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { a.u += dt * .35; a.m.position.set((a.u % 24) - 12, 4.6, a.z); } }
  }
  // kuinka pitkällä avaruudessa näkymä on (0…1), taustavärin vaihtoa varten
  spaceK() { const a = POS[21][1] - 3, b = POS[22][1]; return Math.max(0, Math.min(1, (a - this.z) / (a - b))); }
  chap() { let c = 0; POS.forEach(p => { if (p[1] > this.z - 1.5) c = p[2]; }); return c; }
}
