// Elävä betonilaatta. Pinta jaetaan soluihin, ja jokaisen solun vaihe (0…4) on tekstuurissa, josta varjostin piirtää
// raudoituksen, kasat, liippausjäljet, hierron kaaret ja hoitoaineen. Työ jaetaan aina keskeneräisille soluille, joten mitään ei jää etsittäväksi.
import * as THREE from 'three';
import { B } from './models.js';

const NX = 44, NZ = 34;
const inPoly = (p, x, y) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) s = !s; } return s; };
const dist = (p, x, y, w, d) => { let m = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const ax = p[j][0] * w, ay = p[j][1] * d, bx = p[i][0] * w - ax, by = p[i][1] * d - ay, t = Math.max(0, Math.min(1, ((x * w - ax) * bx + (y * d - ay) * by) / (bx * bx + by * by || 1))); m = Math.min(m, Math.hypot(x * w - ax - bx * t, y * d - ay - by * t)); } return m; };

const HEAD = `
uniform sampler2D uD; uniform float uT; uniform vec3 uTint; uniform float uSnow; uniform vec4 uGloss;
varying vec2 vS;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
`;
export class Slab {
  constructor(poly, w = 6.6, d = 5, o = {}) {
    this.w = w; this.d = d; this.poly = poly; this.n = NX * NZ; this.v = new Float32Array(this.n); this.cells = []; this.g = new THREE.Group();
    this.data = new Uint8Array(this.n * 4); this.tex = new THREE.DataTexture(this.data, NX, NZ); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = (i + .5) / NX * 2 - 1, y = (j + .5) / NZ * 2 - 1, k = j * NX + i, s = inPoly(poly, x, y), e = dist(poly, x, y, w / 2, d / 2); this.data[k * 4 + 2] = Math.max(0, Math.min(255, 128 + (s ? 1 : -1) * e * 200)); if (s) this.cells.push(k); }
    // työjärjestys: rivi kerrallaan edestä taakse, jolloin tekijä peruuttaa kohti tietä ja kasvot näkyvät
    this.order = this.cells.slice().sort((a, b) => { const A = (a / NX | 0) >> 1, C = (b / NX | 0) >> 1; return C - A || (A & 1 ? (b % NX) - (a % NX) : (a % NX) - (b % NX)); });
    this.u = { uD: { value: this.tex }, uT: { value: 0 }, uTint: { value: new THREE.Color(o.tint || '#b9bfc0') }, uSnow: { value: o.snow ? 1 : 0 }, uGloss: { value: new THREE.Vector4(0, 0, 0, 0) } };
    const mat = this.mat = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0 });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', `
        vS=uv; vec4 q=texture2D(uD,uv); float st=q.r*4.; vec2 P=uv*vec2(${w.toFixed(2)},${d.toFixed(2)});
        float lump=(vn(P*2.1)*.7+vn(P*4.7+3.)*.3); float pour=smoothstep(.05,.95,st); float flatn=max(smoothstep(1.,1.7,st),q.g*.8);
        vec3 transformed=position; transformed.y+=pour*(.13+mix(lump*.24-.05,.0,flatn));`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + 'float gR; vec2 gB;').replace('#include <color_fragment>', `
        vec4 q=texture2D(uD,vS+(vec2(vn(vS*90.),vn(vS*90.+7.))-.5)*.022); vec4 q0=texture2D(uD,vS); if(q0.b<.5) discard;
        vec2 P=vS*vec2(${w.toFixed(2)},${d.toFixed(2)}); float st=q.r*4.; float N=vn(P*3.),F=vn(P*22.);
        float a=smoothstep(.12,.42,st+(F-.5)*.2), li=smoothstep(1.42,1.58,st+(F-.5)*.1), hi=smoothstep(2.42,2.58,st+(F-.5)*.1), ja=smoothstep(3.35,3.65,st+(F-.5)*.35);
        // raudoitus: teräsverkko eristeen päällä
        vec2 r=abs(fract(P*2.2)-.5); float bar=max(smoothstep(.43,.46,r.x),smoothstep(.43,.46,r.y)); float sh=max(smoothstep(.36,.44,abs(fract(P.x*2.2+.06)-.5)),smoothstep(.36,.44,abs(fract(P.y*2.2+.06)-.5)));
        vec3 bas=mix(vec3(.80,.79,.74),vec3(.70,.69,.64),F); bas=mix(bas,bas*.72,sh); bas=mix(bas,vec3(.42,.19,.10)+.06*F,bar);
        // betoni
        // 1 levitetty: tumma, märkä ja möykkyinen
        float L1=vn(P*4.7+3.),L2=vn(P*9.); vec3 wet=mix(vec3(.17,.18,.19),vec3(.42,.42,.41),smoothstep(.25,.8,L1*.65+L2*.35)); wet=mix(wet,vec3(.09,.10,.11),smoothstep(.62,.8,vn(P*13.+9.))*.5); wet=mix(wet,vec3(.60,.61,.59),smoothstep(.15,.6,q.g));
        // 2 liipattu: tasainen keskiharmaa, laudan leveät kaistat ja pitkät vetojäljet
        float ln=P.x/1.65, lf=fract(ln), sd=mod(floor(ln),2.), str=vn(vec2(P.x*24.,P.y*.9)); float ridge=smoothstep(.045,.0,min(lf,1.-lf)); vec3 lii=mix(vec3(.47,.49,.51),vec3(.57,.59,.60),str)+(sd-.5)*.035+ridge*.09;
        // 3 hierretty: vaalea, päällekkäiset siipien kaaret
        float arc=0.; for(int i=0;i<2;i++){ vec2 g=P*.95+float(i)*vec2(.5,.37); vec2 c=fract(g)-.5; float rr=length(c); float an=atan(c.y,c.x); float w=smoothstep(.56,.36,rr); arc=mix(arc,sin(rr*40.+vn(P*3.)*2.)*.5+.5,w); } vec3 hie=uTint*mix(vec3(.86,.84,.79),vec3(1.05,1.03,.98),arc);
        // 4 hoitoaine: valkoinen, kiiltävä kalvo
        vec3 don=mix(vec3(.88,.93,.97),vec3(.97,.99,1.),vn(P*1.6+uT*.05))-.05*smoothstep(.55,.8,vn(P*7.)); if(uTint.r>uTint.b+.05) don*=vec3(1.,.93,.88);
        vec3 con=mix(mix(mix(wet,lii,li),hie,hi),don,ja); {float rim=max(smoothstep(.0,.35,li)*smoothstep(1.,.35,li),smoothstep(.0,.35,hi)*smoothstep(1.,.35,hi)); con*=1.-rim*.45;} diffuseColor.rgb=mix(bas,con,a); diffuseColor.rgb*=diffuseColor.rgb*.55+.45;
        float edge=smoothstep(.5,.62,q0.b); diffuseColor.rgb*=mix(.7,1.,edge);
        float gl=uGloss.w*smoothstep(uGloss.z,uGloss.z*.35,distance(P,uGloss.xy)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.86,.35),gl*(.55+.2*sin(uT*7.)));
        gR=mix(.95,mix(mix(mix(.3,.5,li),.62,hi),.12,ja),a);
        float hh=(1.-li)*(L1*.15+L2*.07)*(1.-q.g*.85)+li*(1.-hi)*(str*.014+ridge*.03)+hi*(1.-ja)*arc*.006; hh*=a; gB=vec2(dFdx(hh),dFdy(hh));`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
        .replace('#include <normal_fragment_maps>', `{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1);vec3 gd=sign(det)*(gB.x*R1+gB.y*R2);normal=normalize(abs(det)*normal-gd*1.1);}`)
        .replace('#include <opaque_fragment>', `{vec3 V=normalize(vViewPosition);float fr=pow(1.-max(dot(V,normal),0.),3.);outgoingLight+=vec3(.75,.88,.95)*fr*(1.-gR)*.55*a;}\n#include <opaque_fragment>`);
    };
    const gm = new THREE.PlaneGeometry(w, d, NX * 2, NZ * 2).rotateX(-Math.PI / 2); const uv = gm.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
    this.mesh = new THREE.Mesh(gm, mat); this.mesh.position.y = .06; this.mesh.receiveShadow = true; this.g.add(this.mesh);
    // muottilaudat monikulmion reunoille
    const b = new B(9), n = poly.length, H = .34; for (let i = 0; i < n; i++) { const [x0, z0] = poly[i], [x1, z1] = poly[(i + 1) % n], ax = x0 * w / 2, az = z0 * d / 2, bx = x1 * w / 2, bz = z1 * d / 2, L = Math.hypot(bx - ax, bz - az), a = -Math.atan2(bz - az, bx - ax); b.box((ax + bx) / 2, 0, (az + bz) / 2, L + .1, H, .1, '#d6a263', a); b.box((ax + bx) / 2, H - .02, (az + bz) / 2, L + .1, .025, .11, '#e9bd80', a); if (L > .9) for (let k = 0; k < L / .9; k++) { const t = (k + .5) / Math.ceil(L / .9); b.box(ax + (bx - ax) * t, 0, az + (bz - az) * t, .07, .42, .16, '#a9764a', a); } }
    this.form = b.mesh(); this.g.add(this.form); this.reset();
  }
  reset() { this.v.fill(0); this.i = 0; this.left = -1; this.fl = new Float32Array(this.n); this.sync(); }
  start(area) { this.area = area; this.i = 0; if (!this.lanes) this.mklanes(); { const q = this.lanes.p[0]; this.cw = { x: q[0], z: q[1], i: 1, v: 1 }; } this.done = 0; this.todo = 0; for (const k of this.cells) this.todo += Math.max(0, area + 1 - this.v[k]); this.tot = this.todo || 1; }
  get frac() { return 1 - this.todo / this.tot; }
  fill(k, amt) { const r = this.area + 1 - this.v[k]; if (r <= 0) return 0; const a = Math.min(r, amt); this.v[k] += a; if (r - a < 1e-5) this.v[k] = this.area + 1; this.todo -= a; return a; }
  // Porukan työ: etenee järjestyksessä. amt = osuus koko vaiheesta (0…1). Palauttaa työkohdan.
  crew(amt, dt = .016) {
    const c = this.cw; if (!c) return null; const total = this.lanes.len, need = amt / dt * total; c.v = Math.max(.7, Math.min(4.2, need * 1.05)); let go = c.v * dt, g = 0;
    // vaihe etenee kaistaa pitkin; valmiin kohdan yli mennään ripeämmin
    const L = this.lanes.p; while (go > 0 && g++ < 60 && c.i < L.length) { const p = L[c.i], d = Math.hypot(p[0] - c.x, p[1] - c.z), sp = p[2] ? 1 : 2.2; if (d <= go * sp) { c.x = p[0]; c.z = p[1]; go -= d / sp; c.i++; if (this.near(p)) continue; if (c.i < L.length) go += .12; } else { c.x += (p[0] - c.x) / d * go * sp; c.z += (p[1] - c.z) / d * go * sp; go = 0; } }
    if (c.i >= L.length) { const k = this.cells.find(k => this.v[k] < this.area + 1); if (k !== undefined) { const p = this.pos(k), d = Math.hypot(p[0] - c.x, p[1] - c.z) || 1, s = Math.min(d, 3 * dt); c.x += (p[0] - c.x) / d * s; c.z += (p[1] - c.z) / d * s; } }
    this.brush(c.x, c.z, amt, .82); return { x: c.x, z: c.z, v: c.v, f: L[Math.min(c.i, L.length - 1)][3] };
  }
  near(p) { for (const k of this.cells) if (this.v[k] < this.area + 1) { const q = this.pos(k); if (Math.abs(q[0] - p[0]) < .5 && Math.abs(q[1] - p[1]) < .3) return 1; } return 0; }
  mklanes() { const n = 4, w = this.w / n, p = []; let len = 0, l = null; for (let i = 0; i < n; i++) { const x = -this.w / 2 + (i + .5) * w, R = []; for (let z = this.d / 2 - .25; z > -this.d / 2; z -= .4) if (this.inside(x, z) || this.inside(x - w * .35, z) || this.inside(x + w * .35, z)) R.push([x, z, 1]); if (i % 2) R.reverse(); for (const q of R) { if (l) len += Math.hypot(q[0] - l[0], q[1] - l[1]); l = q; p.push(q); q[3] = i % 2; } } this.lanes = { p, len: len || 1 }; }
  pos(k) { return [((k % NX) + .5) / NX * this.w - this.w / 2, ((k / NX | 0) + .5) / NZ * this.d - this.d / 2]; }
  // Pelaajan sormi: täyttää lähimmät keskeneräiset solut, ylijäämä leviää kauemmas
  brush(x, z, amt, R = .95) {
    amt *= this.cells.length; let u = 0; for (let g = 0; g < 7 && amt > 1e-6; g++) {
      const L = []; for (const k of this.cells) if (this.v[k] < this.area + 1) { const [a, b] = this.pos(k), q = (a - x) ** 2 + (b - z) ** 2; if (q < R * R) L.push(k); }
      if (L.length) { const s = amt / L.length; for (const k of L) { const f = this.fill(k, s); amt -= f; u += f; } } if (!L.length || amt > 1e-6 && g > 1) R *= 1.6;
    } this.dirty = 1; return u / this.cells.length;
  }
  finish() { for (const k of this.cells) this.v[k] = Math.max(this.v[k], this.area + 1); this.todo = 0; this.dirty = 1; }
  // korko otettu: betoni painuu tasaiseksi pisteen ympäriltä
  pad(x, z, r = .55) { for (const k of this.cells) { const [a, b] = this.pos(k), d = Math.hypot(a - x, b - z); if (d < r) this.fl[k] = Math.max(this.fl[k], 1 - (d / r) ** 3); } this.dirty = 1; }
  points(n) { const P = [], C = this.cells.filter(k => this.data[k * 4 + 2] > 250); let best = C[C.length * .27 | 0]; while (P.length < n) { P.push(this.pos(best)); let m = -1; for (const k of C) { const p = this.pos(k), q = Math.min(...P.map(o => Math.hypot(o[0] - p[0], o[1] - p[1]))); if (q > m) { m = q; best = k; } } } return P; }
  inside(x, z) { return inPoly(this.poly, x / this.w * 2, z / this.d * 2); }
  sync() { const D = this.data; for (let k = 0; k < this.n; k++) { D[k * 4] = this.v[k] * 63.75; D[k * 4 + 1] = this.fl[k] * 255; } this.tex.needsUpdate = true; this.dirty = 0; }
  tick(t) { this.u.uT.value = t; if (this.dirty) this.sync(); }
  gloss(x, z, r, a) { this.u.uGloss.value.set(x + this.w / 2, z + this.d / 2, r, a); }
  dispose() { this.tex.dispose(); this.mat.dispose(); this.mesh.geometry.dispose(); this.form.geometry.dispose(); }
}
