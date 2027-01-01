// Äänet ja musiikki syntetisoidaan, joten äänitiedostoja ei ole. Musiikki saa lisää kerroksia, kun valu etenee.
import { S } from './econ.js';
let c = null, out, mus, buf, next = 0, step = 0, layer = 0, mood = 0, delay;
export function init() {
  if (c) { if (c.state !== 'running') c.resume().catch(() => {}); return; }
  try { c = new (window.AudioContext || window.webkitAudioContext)(); const comp = c.createDynamicsCompressor(); comp.connect(c.destination); out = c.createGain(); out.gain.value = .6; out.connect(comp); mus = c.createGain(); mus.gain.value = 0; mus.connect(comp); delay = c.createDelay(1); delay.delayTime.value = .33; const fb = c.createGain(); fb.gain.value = .32; delay.connect(fb); fb.connect(delay); delay.connect(mus); buf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; next = c.currentTime + .1; } catch (e) { c = null; }
}
function tone(f, d, ty = 'triangle', v = .1, at = 0, f2 = 0, dst = out, atk = .004) { const t = Math.max(c.currentTime, at || 0), o = c.createOscillator(), a = c.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + atk); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(dst); o.start(t); o.stop(t + d + .03); return a; }
function noise(d, f, v, at = 0, dst = out, ty = 'lowpass', q = 1) { const t = Math.max(c.currentTime, at || 0), n = c.createBufferSource(), l = c.createBiquadFilter(), a = c.createGain(); n.buffer = buf; l.type = ty; l.frequency.value = f; l.Q.value = q; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(l); l.connect(a); a.connect(dst); n.start(t, Math.random() * .4); n.stop(t + d + .03); }
const on = f => (...a) => { if (c && S.snd && c.state === 'running') f(...a); };
export const sfx = {
  tap: on(ph => { if (ph === 0) noise(.09, 420, .22); else if (ph === 2) noise(.12, 1500, .07, 0, out, 'bandpass', 2); else if (ph === 3) { tone(95, .08, 'sawtooth', .035); noise(.07, 900, .05); } else noise(.12, 4200, .05, 0, out, 'highpass'); }),
  crit: on(() => { tone(740, .1, 'triangle', .12); tone(1110, .16, 'triangle', .1, c.currentTime + .05); }),
  good: on(() => tone(520, .14, 'triangle', .13, 0, 660)), perfect: on(i => { const f = [523, 587, 659, 784, 880][i % 5]; tone(f, .3, 'sine', .16); tone(f * 2, .4, 'sine', .07, c.currentTime + .03); tone(f * 1.5, .3, 'sine', .07, c.currentTime + .06); }),
  miss: on(() => tone(190, .14, 'square', .05, 0, 120)), phase: on(() => { tone(392, .1, 'triangle', .09); tone(587, .16, 'triangle', .09, c.currentTime + .07); }),
  buy: on(() => { tone(330, .06, 'square', .035); tone(660, .1, 'triangle', .1, c.currentTime + .04); }), no: on(() => tone(150, .1, 'square', .04)),
  coin: on(() => { for (let i = 0; i < 4; i++) tone(880 + i * 180, .1, 'triangle', .06, c.currentTime + i * .045); }),
  pop: on(() => tone(260, .16, 'sine', .16, 0, 620)), mile: on(() => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'triangle', .1, c.currentTime + i * .06))),
  win: on(() => { [392, 523, 659, 784, 1047].forEach((f, i) => { tone(f, .5, 'triangle', .11, c.currentTime + i * .09); tone(f / 2, .5, 'sawtooth', .025, c.currentTime + i * .09); }); }),
  fail: on(() => [330, 294, 247, 196].forEach((f, i) => tone(f, .24, 'sawtooth', .05, c.currentTime + i * .13))),
  boss: on(() => { for (let i = 0; i < 5; i++) tone(150 + Math.random() * 70, .1, 'sawtooth', .07, c.currentTime + i * .11, 100); }), okay: on(() => { tone(230, .08, 'square', .04); tone(185, .13, 'square', .04, c.currentTime + .12); }),
  ring: on(() => { for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) tone(i % 2 ? 960 : 800, .05, 'square', .04, c.currentTime + k * .7 + i * .05); }), hit: on(() => { tone(190, .16, 'square', .1, 0, 90); noise(.16, 900, .4); }), clang: on(() => tone(1250, .2, 'triangle', .1, 0, 1100)), tick: on(() => tone(880, .06, 'square', .045)), page: on(() => noise(.09, 3200, .16)), engine: on(k => { for (let i = 0; i < 4 + k * 3; i++) tone(68 + k * 14, .06, 'sawtooth', .08, c.currentTime + i * .07); }),
  chest: on(() => { noise(.2, 700, .2); [440, 554, 659, 880].forEach((f, i) => tone(f, .35, 'sine', .1, c.currentTime + .15 + i * .08)); }), choir: on(() => [262, 330, 392, 523].forEach(f => tone(f, 2.2, 'sine', .07, 0, 0, out, .5))), rocket: on(() => { noise(4, 300, .6); noise(4, 90, .7); })
};
export const vib = ms => { try { if (S.snd && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
// Musiikki: rento D-duuri, neljä sointua. mood 1 = avaruus (hitaampi, avoimempi), 2 = tarkastus (tiukempi)
const CH = [[[146.8, 220, 277.2, 370], [123.5, 185, 246.9, 293.7], [98, 196, 246.9, 293.7], [110, 220, 277.2, 329.6]], [[130.8, 196, 246.9, 329.6], [110, 164.8, 220, 261.6], [87.3, 174.6, 220, 329.6], [98, 196, 246.9, 293.7]], [[123.5, 185, 246.9, 293.7], [98, 196, 246.9, 293.7], [146.8, 220, 293.7, 370], [110, 220, 277.2, 329.6]]];
const MEL = [2, -1, 3, -1, -1, 2, -1, 1, -1, 3, -1, 2, -1, -1, 1, -1];
export function music(l, m) { layer = l; mood = m; }
export function tick() {
  if (!c || c.state !== 'running') return; const want = S.mus && !document.hidden ? .5 : 0; mus.gain.value += (want - mus.gain.value) * .06; if (!want) { next = c.currentTime + .1; return; }
  while (next < c.currentTime + .15) { const T = next, q = step % 16, b = (step / 16 | 0) % 4, C = CH[mood][b], sp = [60 / 92 / 4, 60 / 76 / 4, 60 / 112 / 4][mood];
    if (q === 0) for (let i = 1; i < 4; i++) tone(C[i], sp * 15, 'sine', .035, T, 0, mus, .3);
    if (q % 4 === 0 || q === 10 && mood !== 1) tone(C[0] / 2 * (q === 10 ? 1.5 : 1), sp * 3, 'triangle', .13, T, 0, mus);
    if (layer > 0 && (q % 8 === 0)) { tone(110, .16, 'sine', .22, T, 45, mus); } if (layer > 0 && q % 4 === 2) noise(.04, 7000, .045, T, mus, 'highpass'); if (layer > 1 && q % 8 === 4) noise(.12, 1800, .09, T, mus, 'bandpass', .8);
    if (layer > 2 && q % 2 === 1) noise(.03, 8000, .025, T, mus, 'highpass'); const k = MEL[(q + b * 5) % 16]; if (layer > 1 && k >= 0 || layer === 1 && q % 8 === 2) { const f = C[Math.max(1, k)] * 2; tone(f, .28, 'triangle', .05, T, 0, mus); tone(f, .2, 'sine', .035, T, 0, delay); }
    next += sp * (q % 2 ? .94 : 1.06); step++; }
}
