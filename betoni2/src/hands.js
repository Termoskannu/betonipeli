// Omat kädet: kun pelaaja tekee itse, valu näkyy hänen silmistään ja jokaisella vaiheella on oma työkalu käsissä.
import * as THREE from 'three';
import { S } from './econ.js';
import { OUTFITS } from './data.js';
import { B, trowel } from './models.js';

const UP = new THREE.Vector3(0, 1, 0), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 9;
const span = (m, a, b, over = 1) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a); m.scale.set(1, l * over, 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); };
export class Hands {
  constructor(scene) { this.g = new THREE.Group(); scene.add(this.g); this.k = 0; this.ph = 0; this.hit = 0; this.sw = 0; this.A = V(); this.P = V(0, .2, .9);
    const mk = f => { const b = new B(3); b.j = 0; f(b); const m = b.mesh(); m.receiveShadow = false; this.g.add(m); return m; };
    this.hose = Array.from({ length: N }, (_, i) => mk(b => b.cyl(0, 0, 0, .19, 1, i % 3 === 1 ? '#59656a' : '#343c41', { n: 12 })));
    this.flow = mk(b => b.cyl(0, .05, 0, .21, .6, '#858d8e', { n: 9, t: .75 }));
    this.poles = ['#f6f5ef', '#b9c2c5', '#d9412b', '#ffc21a'].map(c => mk(b => b.cyl(0, 0, 0, .05, 1, c, { n: 8 })));
    this.heads = [null, mk(b => { b.cyl(0, 0, 0, .04, 1.5, '#f6f5ef', { n: 8 }); for (let i = 0; i < 4; i++) b.cyl(0, .12 + i * .36, 0, .045, .17, '#d9412b', { n: 8 }); b.cyl(0, 0, 0, .2, .05, '#24343c', { n: 14 }).box(0, .95, .06, .26, .36, .1, '#ffc21a').box(0, 1.05, .12, .16, .13, .02, '#1fbf62'); }), mk(b => b.box(0, 0, 0, 2.1, .07, .34, '#dfe5e6').box(0, .07, 0, 2.1, .09, .06, '#a9b4b8').box(0, .1, 0, .2, .16, .2, '#d9412b')), null, mk(b => b.cyl(0, -.12, 0, .1, .22, '#2f86e0', { n: 10, t: .5 }))];
    this.heads[3] = trowel(); this.heads[3].scale.setScalar(1.15); this.g.add(this.heads[3]); this.dress(); }
  dress() { const w = S.wear; if (this.wear === w) return; this.wear = w; const o = OUTFITS.find(q => q.id === w) || OUTFITS[0], c = o.vest || '#d4ec3a'; for (const h of this.arms || []) { this.g.remove(h); h.geometry.dispose(); }
    this.arms = [-1, 1].map(d => { const b = new B(3); b.j = 0; b.box(0, -.15, 0, .3, .34, .34, '#f4ead2').box(-d * .15, .02, -.06, .13, .15, .26, '#e6d8b8').box(d * .1, -.2, d < 0 ? 2 : 1.1, .32, .34, d < 0 ? 3.75 : 1.95, c).box(d * .1, -.21, .42, .335, .355, .14, '#eef3f4'); const m = b.mesh(); m.receiveShadow = false; this.g.add(m); return m; }); }
  // cam = kamera, a = käsien paikka maailmassa, tip = työkalun kärki, on = tekeekö pelaaja juuri nyt
  tick(dt, t, a, tip, ph, on, kick) {
    this.dress(); this.hit = Math.max(0, this.hit - dt * 5); this.sw = Math.max(0, this.sw - dt * 4); if (ph !== this.ph) { this.ph = ph; this.sw = 1; }
    const P = this.P, e = 1 - Math.exp(-dt * 20); P.x += (tip.x - P.x) * e; P.z += (tip.z - P.z) * e; const work = on ? 1 : 0, A = this.A.copy(a); A.y -= this.sw * 1.6; A.y += Math.sin(t * 1.7) * .025 + work * Math.sin(t * 23) * .012; A.x += P.x * .12;
    const y = [.62, .16, .17, .2, 1][ph] + this.sw * .5, J = ph === 0 && kick ? .05 : 0, H = V(P.x + Math.sin(t * 31) * J, y + Math.abs(Math.sin(t * 17)) * J, P.z);
    this.hose.forEach(m => { m.visible = ph === 0; }); this.flow.visible = ph === 0 && kick; this.poles.forEach((m, i) => { m.visible = i === ph - 1; }); this.heads.forEach((m, i) => { if (m) m.visible = i === ph; });
    let at; if (ph === 0) { const M = V((H.x + A.x) / 2 + Math.sin(t * 9) * J, Math.max(H.y, A.y) * .62 + .9, H.z + (A.z - H.z) * .42); at = u => V().addScaledVector(H, (1 - u) ** 2).addScaledVector(M, 2 * u * (1 - u)).addScaledVector(A, u * u); this.hose.forEach((m, i) => span(m, at(i / N), at((i + 1) / N), 1.05)); this.flow.position.set(H.x, 0, H.z); }
    else { const top = ph === 1 ? V(H.x, H.y + 1.02 - this.hit * .15, H.z + .05) : ph === 3 ? V(H.x, H.y + .5, H.z + .2) : H; at = u => top.clone().lerp(A, u); span(this.poles[ph - 1], top, at(1.2)); const h = this.heads[ph]; h.position.set(H.x, ph === 1 ? H.y - this.hit * .15 : ph === 4 ? H.y : H.y - .03, H.z); h.rotation.set(ph === 4 ? -.6 : 0, ph === 2 ? Math.atan2(A.x - H.x, A.z - H.z) * .6 : ph === 3 ? Math.sin(t * 40) * .05 * (on ? 1 : .2) : 0, 0); }
    const dir = Math.atan2(A.x - H.x, A.z - H.z); this.arms.forEach((m, i) => { const u = [[.62, .84], [.66, .88], [.62, .84], [.62, .84], [.62, .84]][ph][i], p = at(u); m.position.copy(p); m.position.y += .02; m.scale.setScalar(ph ? .72 : 1.05); m.rotation.set(-.42, dir + (i ? .42 : -.62), 0); });
  }
  show(v) { this.g.visible = v; }
}
