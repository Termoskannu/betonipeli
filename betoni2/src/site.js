// Työmaan näkymä: saari, laatta, porukka, autot, pumpun puomi ja Bossman.
import * as THREE from 'three';
import { SITES, CREW, OUTFITS } from './data.js';
import { S, chapOf, siteOf } from './econ.js';
import { B, MODELS, MAT, LANE, ZC, island, partGeo, person, pose, mixer, pump, rover, ownCar, trowel, rocket } from './models.js';
import { Slab } from './slab.js';
import { Fx } from './fx.js';

const lerp = (a, b, k) => a + (b - a) * k, damp = (a, b, r, dt) => lerp(a, b, 1 - Math.exp(-r * dt));
const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const WORK = ['lev', 'kor', 'lii', 'ride', 'jal'];
const IDLE = [[-3.95, 4.15], [-2.9, 4.3], [-1.8, 4.25], [1.9, 4.3], [3.2, 4.1]];

export class Yard {
  constructor(scene) { this.scene = scene; this.g = new THREE.Group(); scene.add(this.g); this.fx = new Fx(scene); this.say = () => {}; this.anim = [];
    const P = this.pump = pump(), M = this.mix = mixer(); P.rotation.y = Math.PI; P.position.set(16, 0, LANE); M.position.set(20, 0, LANE); scene.add(P, M);
    this.boom = []; for (let i = 0; i < 4; i++) { const b = new B(i); b.j = 0; b.box(0, 0, 0, .2 - i * .03, 1, .2 - i * .03, i % 2 ? '#f6f5ef' : '#d9412b'); if (i === 3) { b.p = []; b.c = []; b.cyl(0, 0, 0, .075, 1, '#30383d', { n: 8 }); } const m = b.mesh(); scene.add(m); this.boom.push(m); }
    this.fold = 0; this.tip = new THREE.Vector3(0, 1.2, ZC); this.px = 16; this.mx = 20;
    this.boss = { car: rover(), man: person({ hel: '#f6f6f2', vest: '#2c3238', leg: '#22262c', plain: 1, big: 1, stache: 1, mad: 1, tool: 'mega', skin: '#e09a78' }), x: 20, on: 0, t: 0 }; this.boss.car.rotation.y = Math.PI; scene.add(this.boss.car, this.boss.man); this.boss.man.visible = false; this.boss.car.visible = false;
    // korkopisteen renkaat ja keppi
    const ring = (r, w, c, o) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - w, r, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false })); m.renderOrder = 5; return m; };
    this.ring = new THREE.Group(); this.rA = ring(.62, .13, '#1fbf62', .95); this.rG = ring(.92, .3, '#1fbf62', .22); this.rB = ring(1, .09, '#ffffff', 1); this.rP = new THREE.Mesh(new THREE.CircleGeometry(.5, 30).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc21a', transparent: true, opacity: .5, depthTest: false })); this.rP.renderOrder = 4; this.ring.add(this.rG, this.rA, this.rB, this.rP); this.ring.visible = false; scene.add(this.ring);
    this.flags = []; for (let i = 0; i < 5; i++) { const b = new B(i); b.j = 0; b.box(0, 0, 0, .05, .8, .05, '#f6f5ef').box(.17, .55, 0, .34, .24, .03, '#1fbf62'); const m = b.mesh(); m.visible = false; scene.add(m); this.flags.push(m); }
    this.heads = Array.from({ length: 5 }, () => ({ x: 0, z: 4, v: 0, r: .25, step: 0 })); this.mh = { x: 3.95, z: .2, v: 0, r: -.7, step: 0 };
  }
  look() { // porukka ja oma ukko tilanteen mukaan
    for (const c of this.crew || []) this.g.remove(c); this.crew = CREW.map((c, i) => { if (!S.crew[i]) return null; const o = { hel: c.hel, vest: ['#ff8a2a', '#d4ec3a', '#d4ec3a', '#d4ec3a', '#ff8a2a'][i], leg: i === 2 || i === 3 ? '#c7dd36' : '#3d4a60', beard: i === 1, stache: i === 4, tank: i === 4, star: Object.keys(S.stars).some(k => ({ raimo: 0, kaisa: 1, jammu: 2, hannu: 3, ritva: 4 })[k] === i), hair: ['#5a3a28', '#b8b0a4', '#c98a3a', '#3a2a22', '#8a4a2c'][i] };
      const m = person(o); if (i === 3) { const t = trowel(); t.position.y = 0; m.add(t); m.userData.trow = t; } const h = this.heads[i]; if (!h.set) { [h.x, h.z] = IDLE[i]; h.set = 1; } this.g.add(m); return m; });
    if (this.me) this.g.remove(this.me); const w = OUTFITS.find(o => o.id === S.wear) || OUTFITS[0]; this.me = person({ hel: w.hel, vest: w.vest, leg: w.leg, gold: w.gold, plain: w.id === 'puku' }); this.g.add(this.me); this.meT = null;
    if (this.carM) this.g.remove(this.carM); const cn = this.carN = carLevel(); this.carM = null; if (cn && !MODELS[siteOf(S.site).id].space) { this.carM = ownCar(cn); this.carM.position.set(5.2, 0, 4.72); this.carM.rotation.y = Math.PI; this.g.add(this.carM); }
  }
  build(i, parts) { // uusi kohde
    const s = this.site = siteOf(i); this.g.clear(); if (this.slab) this.slab.dispose(); this.fx.clear(); this.g.add(island(s, chapOf(i))); const M = this.M = MODELS[s.id];
    this.slab = new Slab(M.poly, 6.6, 5, { tint: M.space ? (M.mars ? '#c9b3a8' : '#c5c9d2') : '#c3c8c8' }); this.slab.g.position.set(0, 0, ZC); this.g.add(this.slab.g); this.parts = []; for (let k = 0; k < Math.min(4, parts); k++) this.addPart(k, 0); this.crew = null; this.me = null; this.carM = null; this.look();
    this.ambient();
  }
  addPart(k, pop = 1) { if (this.parts[k]) return; const m = this.parts[k] = partGeo(this.site.id, k); if (k === 4) { m.position.y = .26; } this.g.add(m); if (pop) { m.scale.set(1, .01, 1); this.anim.push({ t: 0, d: k === 4 ? .9 : .6, f: q => m.scale.set(lerp(.8, 1, back(q)), Math.max(.01, back(q)), lerp(.8, 1, back(q))) }); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; for (let i = 0; i < 4; i++) this.fx.dust(lerp(b.min.x, b.max.x, Math.random()), lerp(b.min.z, b.max.z, Math.random()), 5); } }
  // Elävä tausta: linnut, pingviini, robotti-imuri… yksinkertaiset hahmot, jotka eivät mene laatalle
  ambient() { this.amb = []; const M = this.M, add = (f, x, z, r, sp, hop) => { const b = new B(5); b.j = 0; f(b); const m = b.mesh(); this.g.add(m); this.amb.push({ m, x, z, r, sp, hop, p: Math.random() * 6 }); };
    if (M.snow) for (let i = 0; i < 4; i++) add(b => b.sph(0, .32, 0, .2, '#23292e', 1.5).sph(.06, .3, 0, .17, '#fff', 1.45).sph(0, .68, 0, .14, '#23292e').box(.15, .62, 0, .12, .05, .06, '#f2a22c'), -4.9 + i * .3, .5 + i * .9, .5, .5, .06);
    else if (M.space) add(b => b.box(0, .1, 0, .5, .2, .4, '#f4f1ea').cyl(.1, .3, 0, .03, .4, '#999').sph(.1, .75, 0, .09, '#ffc21a'), -5, 1.6, .7, .4, 0);
    else if (this.site.id === 'australia') add(b => b.sph(0, .4, 0, .24, '#b07a4a', 1.3).sph(.16, .85, 0, .14, '#b07a4a').box(-.35, .08, 0, .55, .09, .1, '#a36f42', 0, 0, .25), 5.2, 1, .6, .8, .5);
    else add(b => b.box(0, .16, 0, .42, .18, .16, '#d98a3a').box(.24, .28, 0, .17, .16, .15, '#d98a3a').box(-.26, .3, 0, .16, .05, .05, '#fff').box(-.13, 0, 0, .06, .18, .13, '#c67a30').box(.13, 0, 0, .06, .18, .13, '#c67a30'), -4.9, 1.3, .8, .55, .03);
    for (let i = 0; i < (M.space ? 0 : 3); i++) { const b = new B(i); b.j = 0; b.box(0, 0, .14, .1, .02, .28, '#fdfdfb', 0, .4).box(0, 0, -.14, .1, .02, .28, '#fdfdfb', 0, -.4).box(0, 0, 0, .22, .05, .07, '#fdfdfb'); const m = b.mesh(MAT, false); this.g.add(m); this.amb.push({ m, bird: 1, p: i * 2.1, r: 6 + i * 1.3, sp: .25 + i * .05, y: 5.2 + i * .6 }); }
  }
  worker(r) { return this.heads[r]; }
  // Yksi tekijä: kävelee tasaisesti työkohtaan, työskentelee ja peruuttaa työn edellä. job = { x, z, v } laatan mitoissa.
  man(m, h, role, job, home, st, dt, t, mine) {
    const reach = [.5, .4, .36, 0, .75][role] ?? 0, tx = job ? Math.max(-3.4, Math.min(3.4, job.x)) : home[0], turn = job && job.f && role !== 1 && role !== 3 ? 1 : 0, tz = job ? job.z + ZC - reach * (turn ? -1 : 1) : home[1], dx = tx - h.x, dz = tz - h.z, d = Math.hypot(dx, dz), far = d > (h.w ? .25 : .9); h.w = far; const vmax = Math.min(job ? Math.max(job.v || 1.4, 1.2) + (far ? 1.6 : 0) : 2.6, d * 6), v0 = h.v; h.v += (vmax - h.v) * Math.min(1, dt * 7); const s = Math.min(d, h.v * dt), ux = d > .001 ? dx / d : 0, uz = d > .001 ? dz / d : 0; h.x += ux * s; h.z += uz * s;
    const ride = role === 3 && (job || m.userData.trow && !mine && m !== this.me), on = job && (!far || mine || role === 3), a = st.cheer ? 'cheer' : ride ? 'ride' : on ? (role === 0 && st.own && m !== this.me ? 'kola' : WORK[role]) : d > .08 ? 'walk' : 'idle';
    // työssä kasvot ovat katsojaan päin, kävellessä menosuuntaan. Käännökset ovat pehmeitä.
    let want = a === 'walk' ? Math.atan2(ux, uz) : ride ? (h.v > .3 ? Math.max(-.9, Math.min(.9, ux * .9)) : 0) : on ? turn * Math.PI + Math.max(-.35, Math.min(.35, -h.x * .08)) : m === this.me ? -.7 : .25; let q = want - h.r; q = Math.atan2(Math.sin(q), Math.cos(q)); h.r += q * Math.min(1, dt * (a === 'walk' ? 9 : 5));
    const fwd = ux * Math.sin(h.r) + uz * Math.cos(h.r); h.mv = (h.mv || 0) + ((s / Math.max(dt, .001) > .15 ? 1 : 0) - (h.mv || 0)) * Math.min(1, dt * 10); if (dt) h.step = (h.step - s / .78 * (fwd < -.2 ? -1 : 1) + 1) % 1; m.userData.step = h.mv > .4 && !st.cheer ? h.step : null;
    if (role === 3 || ride) { if (!m.userData.trow) { const w = trowel(); m.add(w); m.userData.trow = w; } } if (m.userData.trow) { const w = m.userData.trow; w.visible = !!ride || m !== this.me && !st.cheer; w.position.y = -.02; h.spin = (h.spin || 0) + ((on ? 9 : 0) - (h.spin || 0)) * Math.min(1, dt * 3); w.userData.rot.forEach((o, i) => { o.rotation.y += dt * h.spin * (i ? -1 : 1); }); }
    pose(m, a, t, 1); const wy = this.slab.inside(h.x, h.z - ZC) ? .13 : 0; h.y = (h.y || 0) + (wy - (h.y || 0)) * Math.min(1, dt * 12); m.position.set(h.x, h.y, h.z); m.rotation.y = h.r;
    if (on && dt) { const p = m.userData.tip, c = Math.cos(h.r), n = Math.sin(h.r), X = h.x + p.x * c + p.z * n, Z = h.z - p.x * n + p.z * c; if (role === 0 && Math.random() < dt * 22) this.fx.splat(X, Z, .25); if (role === 4 && Math.random() < dt * 60) this.fx.spray(X, h.y + p.y, Z); }
  }
  // tila tulee pelistä: ph = vaihe, at = kohta jossa porukka tekee, tip = letkun pää
  tick(dt, t, st) {
    for (let i = this.anim.length; i--;) { const a = this.anim[i]; a.t += dt; const q = Math.min(1, a.t / a.d); a.f(q); if (q >= 1) this.anim.splice(i, 1); }
    this.slab.tick(t); const ph = st.ph;
    this.crew.forEach((m, i) => { if (m) this.man(m, this.heads[i], i, ph === i && st.job && !st.cheer ? st.job : null, IDLE[i], st, dt, t); });
    // oma ukko tekee samaa työtä siinä, missä sormi on
    const own = st.own && !st.cheer ? st.own : null; this.meLeft = own ? 1.2 : Math.max(0, (this.meLeft || 0) - dt); if (own) this.meJob = { ph, x: own[0], z: own[1], v: 9 }; this.man(this.me, this.mh, this.meLeft > 0 ? this.meJob.ph : -1, this.meLeft > 0 && !st.cheer && ph === this.meJob.ph ? this.meJob : null, [3.95, .2], st, dt, t, !!own);
    // autot: pumppu ja betoniauto ovat paikalla levityksen ajan
    const here = st.trucks; this.px = damp(this.px, here ? -1.3 : 17, here ? 3.4 : 1.6, dt); this.mx = damp(this.mx, here ? 2.8 : 21, here ? 3 : 1.8, dt); this.pump.position.x = this.px; this.mix.position.x = this.mx; this.pump.visible = this.px < 16; this.mix.visible = this.mx < 20; this.mix.userData.drum.rotation.y += dt * (ph === 0 ? 3.2 : 1.2); this.pump.position.y = ph === 0 && here ? Math.abs(Math.sin(t * 9)) * .02 : 0;
    this.fold = damp(this.fold, here && this.px < .5 ? 1 : 0, 5, dt); const T = this.tip, H = st.own || !this.crew[0] ? this.mh : this.heads[0], held = ph === 0 && (st.own || st.job && this.crew[0]), tx = held ? H.x + .377 * Math.cos(H.r) : H.x, tz = held ? H.z - .377 * Math.sin(H.r) : H.z + .4; this.tipY = damp(this.tipY ?? 1.4, held ? H.y + 1.3 : 1.6, 8, dt); T.x = damp(T.x, tx, 26, dt); T.z = damp(T.z, tz, 26, dt); this.drawBoom(t, ph === 0);
    
    this.bossTick(dt, t); for (const a of this.amb) { a.p += dt * a.sp; if (a.bird) { a.m.position.set(Math.cos(a.p) * a.r, a.y, Math.sin(a.p) * a.r * .7 - 1); a.m.rotation.y = -a.p - Math.PI / 2; a.m.rotation.x = Math.sin(t * 3 + a.r) * .25; } else { a.m.position.set(a.x + Math.sin(a.p) * a.r, a.hop ? Math.abs(Math.sin(t * (a.hop > .2 ? 4 : 9))) * a.hop : 0, a.z + Math.sin(a.p * 2) * a.r * .5); a.m.rotation.y = Math.cos(a.p) > 0 ? 0 : Math.PI; } }
    this.fx.tick(dt);
  }
  drawBoom(t, flow) { const k = this.fold, b = new THREE.Vector3(this.px - .5, 1.15, LANE), T = this.tip, L = (a, c) => a.clone().lerp(c, k); const P = [b, L(new THREE.Vector3(b.x + 2.2, 1.35, LANE), new THREE.Vector3(b.x + .2, 4.3, LANE - .5)), L(new THREE.Vector3(b.x, 1.5, LANE), new THREE.Vector3(lerp(b.x, T.x, .55), 4.7, lerp(LANE, T.z, .5))), L(new THREE.Vector3(b.x + 1.8, 1.65, LANE), new THREE.Vector3(T.x, 3.1, T.z - .1)), L(new THREE.Vector3(b.x + 1.8, 1.2, LANE), new THREE.Vector3(T.x + (flow ? Math.sin(t * 13) * .04 : 0), this.tipY, T.z))];
    this.boom.forEach((m, i) => { const a = P[i], c = P[i + 1], d = c.clone().sub(a), l = d.length(); m.position.copy(a); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.visible = this.pump.visible; }); }
  callBoss(stay = 6) { const b = this.boss; b.on = 1; b.t = 0; b.stay = stay; b.out = 0; b.x = 17; }
  bossTick(dt, t) { const b = this.boss; b.car.visible = b.on > 0; if (!b.on) return; b.t += dt; const lane = LANE - .02; if (!b.out) b.x = damp(b.x, 5.1, 3, dt); else b.x -= dt * (3 + (b.t - b.out) * 9); b.car.position.set(b.x, 0, lane); if (b.t > 1.1 && !b.man.visible && !b.out) { b.man.visible = true; this.say('boss', b.man); } b.man.position.set(3.7, 0, -1.2); b.man.rotation.y = -.35; pose(b.man, b.mood || 'yell', t); b.man.position.y = b.man.userData.lift; if (b.t > b.stay && !b.out) { b.out = b.t; b.man.visible = false; b.mood = null; } if (b.x < -17) b.on = 0; }
  // korkopiste: r = ulomman renkaan säde suhteessa maaliin (1 = osuma)
  korko(p, r, prog, win) { this.ring.visible = !!p; if (!p) return; this.ring.position.set(p[0], .34, p[1] + ZC); this.rB.scale.set(r * .58, 1, r * .58); this.rG.scale.set(1, 1, 1); this.rP.scale.setScalar(Math.max(.001, prog)); this.rA.material.color.set(win ? '#ffc21a' : '#1fbf62'); }
  flag(i, p) { const m = this.flags[i]; m.visible = !!p; if (p) { m.position.set(p[0], .16, p[1] + ZC); m.rotation.y = -.4; m.scale.setScalar(.01); this.anim.push({ t: 0, d: .35, f: q => m.scale.setScalar(Math.max(.01, back(q))) }); } }
  clearFlags() { for (const f of this.flags) f.visible = false; }
}
export function carLevel() { let c = 0; const at = [[3, 1], [6, 2], [8, 3], [11, 4]]; for (const [n, k] of at) if (S.story >= n) c = k; return c; }
