// Taustamusiikki. Kappaleet ovat vanhasta Betonipelistä. Tahti, rummut ja kirkkaus seuraavat pyyhkäisyn vauhtia.
/* bpm = perustahti, ch = neljän tahdin soinnut [basso, sävelet], ba = basson iskut [askel, nousu], ar = sointukuvio, me = melodia [askel, sävel, pituus], k/s/t = rumpujen askeleet */
export const SONGS = {
    tyo:{bpm:96,ch:[[45,[57,60,64,69]],[41,[57,60,65,69]],[48,[55,60,64,67]],[43,[55,59,62,67]]],ba:[[0,0],[3,0],[6,0],[8,0],[11,0],[14,12]],ar:[0,-1,1,-1,2,-1,3,-1,2,-1,1,-1,3,-1,2,-1],k:[0,8],s:[4,12],t:[0,3,6,10,12,14],
      me:[[0,69,6],[6,72,2],[8,76,8],[16,77,6],[22,76,2],[24,72,8],[32,79,6],[38,76,2],[40,72,4],[44,74,4],[48,74,10],[58,71,3],[61,74,3]]},
    vuoro:{bpm:104,e:.3,ch:[[50,[57,62,65,69]],[46,[58,62,65,70]],[41,[57,60,65,69]],[48,[55,60,64,67]]],ba:[[0,0],[4,0],[7,12],[10,0],[12,7]],ar:[0,-1,2,3,-1,2,1,-1,0,-1,2,3,-1,2,1,-1],k:[0,6,10],s:[4,12],t:[13,14,15],
      me:[[0,74,3],[4,77,3],[8,81,6],[14,79,2],[16,77,7],[24,74,7],[32,72,6],[38,77,2],[40,81,7],[48,79,10],[60,76,4]]},
    rento:{bpm:84,ch:[[48,[55,60,64,67]],[45,[57,60,64,69]],[41,[57,60,65,69]],[43,[55,59,62,67]]],ba:[[0,0],[6,0],[8,7],[14,12]],ar:[0,-1,-1,1,-1,-1,2,-1,3,-1,-1,2,-1,-1,1,-1],aw:'triangle',k:[0,7],s:[4,12],t:[],
      me:[[0,76,4],[4,79,8],[16,81,4],[20,79,4],[24,76,8],[32,77,4],[36,76,4],[40,72,8],[48,74,12]]},
    helle:{bpm:120,e:.48,ch:[[45,[57,60,64,69]],[46,[58,62,65,70]],[45,[57,60,64,69]],[40,[56,59,62,64]]],ba:[[0,0],[2,0],[4,0],[6,0],[8,0],[10,0],[12,0],[14,1]],ar:[0,1,2,1,0,1,3,1,0,1,2,1,0,1,3,2],k:[0,4,8,12],s:[4,12],t:[7,15],
      me:[[0,69,2],[2,70,2],[4,69,4],[8,76,6],[16,74,2],[18,77,2],[20,74,4],[24,70,6],[32,69,2],[34,70,2],[36,72,4],[40,76,6],[48,74,4],[52,71,4],[56,68,8]]},
    myrsky:{bpm:112,e:.45,ch:[[40,[59,64,67,71]],[48,[60,64,67,72]],[45,[57,60,64,69]],[47,[59,63,66,71]]],ba:[[0,0],[3,0],[4,0],[7,0],[10,0],[11,0],[14,12]],ar:[3,-1,2,-1,1,-1,0,1,3,-1,2,-1,1,-1,0,1],k:[0,3,10],s:[4,12],t:[0,2,3,6,8,10,11,14],
      me:[[0,71,6],[6,76,2],[8,79,7],[16,79,3],[20,76,3],[24,72,7],[32,72,3],[36,76,3],[40,81,7],[48,78,6],[54,75,2],[56,71,8]]},
    pakkanen:{bpm:92,e:.34,ch:[[47,[59,62,66,71]],[43,[59,62,67,71]],[50,[57,62,66,69]],[45,[57,61,64,69]]],ba:[[0,0],[8,0],[11,7]],ar:[3,-1,-1,2,-1,-1,1,-1,3,-1,2,-1,-1,0,-1,-1],aw:'sine',au:24,k:[0,10],s:[12],t:[6,7],
      me:[[0,78,8],[8,74,8],[16,79,8],[24,78,4],[28,74,4],[32,81,12],[44,78,4],[48,76,8],[56,73,8]]},
    hierto:{bpm:110,e:.42,ch:[[48,[60,63,67,72]],[44,[60,63,68,72]],[41,[60,65,68,72]],[43,[59,62,67,71]]],ba:[[0,0],[2,0],[3,12],[6,0],[8,0],[10,0],[11,12],[14,0]],ar:[0,2,0,3,0,2,0,1,0,2,0,3,0,2,1,2],k:[0,4,8,12],s:[4,12],t:[10,13],
      me:[[0,72,3],[3,75,3],[6,79,6],[16,80,4],[20,79,4],[24,75,6],[32,77,3],[35,75,3],[38,72,6],[48,74,8],[56,71,4],[60,67,4]]},
    suuri:{bpm:124,e:.55,ch:[[50,[57,62,65,69]],[46,[58,62,65,70]],[43,[58,62,67,70]],[45,[57,61,64,69]]],ba:[[0,0],[2,0],[3,0],[4,0],[6,0],[8,0],[10,0],[11,0],[12,0],[14,12]],ar:[0,1,2,3,2,1,0,1,2,3,2,1,0,1,2,3],k:[0,6,8,14],s:[4,12],t:[0,3,6,8,11,14],
      me:[[0,74,6],[6,76,2],[8,77,8],[16,77,6],[22,79,2],[24,82,8],[32,82,4],[36,81,4],[40,79,8],[48,81,8],[56,76,4],[60,73,4]]},
    avaruus:{bpm:90,e:.32,ch:[[41,[60,64,65,69]],[43,[59,62,67,71]],[40,[59,64,67,71]],[45,[60,64,67,72]]],ba:[[0,0],[7,12],[10,0]],ar:[0,-1,1,2,-1,3,-1,2,0,-1,1,3,-1,2,-1,1],aw:'sine',au:24,k:[0,9],s:[12],t:[14],
      me:[[0,76,12],[12,72,4],[16,74,12],[28,71,4],[32,79,12],[44,76,4],[48,72,14]]},
    kartta:{bpm:80,ch:[[41,[57,60,64,69]],[48,[55,60,64,67]],[43,[55,59,62,67]],[45,[57,60,64,67]]],ba:[[0,0],[8,0]],ar:[0,-1,-1,-1,2,-1,-1,-1,3,-1,-1,-1,2,-1,-1,-1],aw:'triangle',k:[0],s:[12],t:[],me:[]}};
const F = m => 440 * 2 ** ((m - 69) / 12), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* rauhallinen käsi soittaa hieman perustahtia hitaammin, nopea pyyhkäisy enintään noin 1,7-kertaisesti */
export const bpmAt = (id, en) => { const b = SONGS[id].bpm; return b * .92 + (Math.min(184, b * 1.7) - b * .92) * en; };
export class Band {
  constructor(c, noise) {
    this.c = c; this.nb = noise; this.n = 0; this.t = 0; this.id = ''; this.en = 0; this.v = 0; this.acc = 0; const g = this.g = c.createGain(); g.gain.value = 0;
    const d = this.d = c.createDelay(1), f = c.createGain(), lp = c.createBiquadFilter(); d.delayTime.value = .4; f.gain.value = .34; lp.type = 'lowpass'; lp.frequency.value = 2200; d.connect(lp); lp.connect(f); f.connect(d); f.connect(g);
  }
  /* d = sormen matka ruudun leveyksinä */
  swipe(d) { this.acc += d; }
  kick(x) { this.en = Math.min(1, this.en + x); }
  feel(dt, still) { // vauhti nousee heti ja laskee pehmeästi, ettei tahti poukkoile vedon kääntyessä
    if (dt <= 0) return; this.v += (this.acc / dt - this.v) * Math.min(1, dt * 7); this.acc = 0; const w = still ? 0 : Math.min(1, Math.max(0, (this.v - .2) / 3)) ** .8; this.en += (w - this.en) * Math.min(1, dt * (w > this.en ? 2.6 : still ? 1.6 : .55));
  }
  run(on, id, base) {
    const c = this.c, now = c.currentTime; this.g.gain.setTargetAtTime(on ? 1 : 0, now, on ? .4 : .12); if (!on) { this.t = now + .1; return; } if (this.t < now - .05) this.t = now + .04;
    while (this.t < now + .16) { if (!this.id || this.n % 16 === 0 && this.id !== id) { this.id = id; this.n = 0; } const s = 60 / bpmAt(this.id, this.en) / 4; if (this.n % 4 === 0) this.d.delayTime.setTargetAtTime(Math.min(.9, s * 3), this.t, .05); this.step(this.n, this.t, s, Math.min(1, base + (1 - base) * this.en), SONGS[this.id], this.en); this.n++; this.t += s; }
  }
  vo(f, t, d, ty, v, cut, at, wet) { const c = this.c, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = ty; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.linearRampToValueAtTime(cut * .6, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, t + Math.max(at, d * .6)); g.gain.linearRampToValueAtTime(0, t + d); o.connect(l); l.connect(g); g.connect(this.g); if (wet) g.connect(this.d); o.start(t); o.stop(t + d + .03); }
  drum(t, k, v) { // 0 basari, 1 tomi, 2 virveli, 3 pelti
    const c = this.c, g = c.createGain(); g.connect(this.g); if (k < 2) { const o = c.createOscillator(); o.frequency.setValueAtTime(k ? 150 : 130, t); o.frequency.exponentialRampToValueAtTime(k ? 62 : 42, t + (k ? .22 : .12)); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (k ? .42 : .3)); o.connect(g); o.start(t); o.stop(t + .45); return; }
    const n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = this.nb; f.type = k === 2 ? 'bandpass' : 'highpass'; f.frequency.value = k === 2 ? 1500 : 7500; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (k === 2 ? .2 : .05)); n.connect(f); f.connect(g); n.start(t, Math.random() * .7); n.stop(t + .25);
  }
  /* I = soittimien määrä 0..1, D = käden vauhti 0..1 */
  step(n, t, s, I, G, D) {
    const b = n / 16 | 0, q = n % 16, [r, c] = G.ch[b % 4];
    if (q === 0) { for (const m of c) { this.vo(F(m) * 1.003, t, s * 16.4, 'sawtooth', .02 + .01 * I, 520 + 1500 * I, .3); this.vo(F(m) * .997, t, s * 16.4, 'sawtooth', .018, 420 + 1100 * I, .4); } this.vo(F(r - 12), t, s * 15.5, 'sine', .13, 300, .08); }
    if (I > .26) for (const [x, up] of G.ba) if (x === q) this.vo(F(r - 12 + up), t, s * 1.8, 'triangle', .14 * ss(.2, .45, I), 500 + 500 * I, .01);
    if (I > .3 && G.ar[q] >= 0) this.vo(F(c[G.ar[q]] + (G.au || 12)), t, s * 1.7, G.aw || 'square', (G.aw ? .034 : .016) * ss(.28, .6, I), 1700 + 1900 * D, .005, 1);
    for (const [x, m, l] of G.me) if (x === n % 64) { this.vo(F(m), t, s * l * .92, 'triangle', .07, 2400, .012, 1); if (D > .6) this.vo(F(m + 12), t, s * l * .7, 'square', .014 * ss(.6, .9, D), 3400, .01, 1); }
    if (I > .36 && (G.k.includes(q) || D > .62 && q % 4 === 0)) this.drum(t, 0, q % 8 ? .32 : .42); if (I > .42 && G.s.includes(q)) this.drum(t, 2, .13); if (I > .62 && G.t.includes(q) && b % 2 === 1) this.drum(t, 1, .2 * ss(.55, .85, I) * (q % 4 ? .7 : 1));
    if (I > .34 && (q % 2 === 0 || D > .35)) this.drum(t, 3, (q % 4 === 2 ? .05 : .022) * ss(.3, .6, I) * (1 + D));
  }
}
