// Käynnistys, kuva-alueen sovitus, kosketus ja näkymien vaihto (työmaa, pikahomma, kartta).
import * as E from './econ.js';
import { S } from './econ.js';
import { SITES, CHAPTERS, CREW } from './data.js';
import { PX, pxRigC, pxCanvas, pxR, pxHs, pxRocketAt, pxStarI, ownCar, PXCREW } from './vanha.js';
import { Yard, look } from './site.js';
import { Game } from './game.js';
import { UI, $, icon, lives } from './ui.js';
import { Mini, GAMES } from './mini.js';
import { WorldMap } from './map.js';
import KUVAT from './kuvat.gen.js';
import * as A from './audio.js';

E.load(); E.newDay(); PX.init();
const cv = $('#cv'), ctx = cv.getContext('2d'), real = devicePixelRatio || 1;
let view = 'yard', mini = null, map = null, t = 0, dpr = Math.min(2, real), W = 1, H = 1, paused = 0, box = [1, 1, 0, 0];
const yard = new Yard(), h = { layout, look: () => yard.look(), game: () => game, map: openMap, pause: n => { paused = n; game.pause = n; }, osat: (k, p, z) => PX.osat(k, p, z), thumb, thumbClear: k => { delete TH[k]; delete TH.cme; }, project: (x, z) => PX.toScr(x, z), projObj: o => o.scr, view: () => view, putki, practice, restart, double }, ui = new UI(h);
const game = new Game(yard, ui, { shake: v => PX.shake(v * 2), swap, rocket: rocketTrip, alku, mini: (id, god, cb) => runMini(id, { god }, cb) });
yard.say = (k, m) => { A.sfx.boss(); ui.bossSay(m); }; PX.onThunder(() => A.sfx.thunder?.());

/* ---- koko: työmaa näkyy yläpalkin ja alapalkin välissä, kartta ja pikahommat koko ruudulla ---- */
let dirty = 1; const safe = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
function layout() { /* innerHeight voi olla puhelimen selaimessa näkyvää aluetta suurempi, joten koko mitataan elementistä */ const u = $('#mitta'); W = u.offsetWidth; H = u.offsetHeight; const top = $('#job').offsetTop + 28, al = $('#ala').offsetHeight + 12, sl = Math.max(0, H - top - al - W * 1.02); /* ylimääräinen korkeus jaetaan laatan ylä- ja alapuolelle, alas ainakin tehostenappien verran */ box = [W, H, top, al + Math.min(120, Math.max(Math.min(56, sl), sl * .5)), al]; dirty = 1; }
function fit() { dirty = 0; if (view === 'yard') { PX.plain(false); PX.size(box[0], box[1], box[2], box[3], dpr, box[4]); } else { PX.plain(true); cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); (view === 'mini' ? mini : map)?.resize(W, H); } }
addEventListener('resize', layout); new ResizeObserver(layout).observe($('#mitta'));
const sky = () => document.body.classList.toggle('space', !!E.chapOf(S.site).space);

/* ---- kosketus ---- */
let pid = null, py = 0, sx = 0, sy = 0;
function hit(e, down) { const [x, z] = PX.hit(e.clientX, e.clientY); if (game.ph === 1 && down || Math.abs(x) < 4.2 && Math.abs(z) < 4) game.touch(x, z, down); }
cv.addEventListener('pointerdown', e => { A.init(); if (pid !== null) { if (view === 'yard') hit(e, true); return; } pid = e.pointerId; py = sy = e.clientY; sx = e.clientX; try { cv.setPointerCapture(pid); } catch (x) {} if (view === 'mini') return mini.ev('down', e.clientX, e.clientY); if (view === 'map') { map.hold(true); return; } if (game.hello(e.clientX, e.clientY)) return; game.hold = 1; hit(e, true); });
cv.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; A.swipe(Math.hypot(e.clientX - sx, e.clientY - sy) / Math.min(W, 520)); sx = e.clientX; sy = e.clientY; if (view === 'map') { map.drag(e.clientY - py); py = e.clientY; return; } const L = e.getCoalescedEvents?.() || []; for (const q of L.length ? L : [e]) view === 'mini' ? mini.ev('move', q.clientX, q.clientY) : hit(q, false); });
const up = e => { if (e.pointerId !== pid) return; pid = null; game.hold = 0; map?.hold(false); if (view === 'mini') mini.ev('up', e.clientX, e.clientY); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { if (view === 'map') map.drag(-e.deltaY); }, { passive: true }); addEventListener('contextmenu', e => { if (!e.target.closest?.('textarea')) e.preventDefault(); }); /* iPhone sallii äänen vasta sormen noustessa, joten käynnistystä yritetään molemmissa */ for (const k of ['pointerdown', 'pointerup', 'touchend', 'click']) document.addEventListener(k, A.init, { capture: true, passive: true });
// näppäimistö: välilyönti ottaa koron tai tekee työtä, nuolet selaavat karttaa
addEventListener('keydown', e => { if (e.target.closest?.('button,textarea')) return; if (view === 'map') { if (e.key === 'ArrowUp') map.drag(60); if (e.key === 'ArrowDown') map.drag(-60); if (e.key === 'Escape') openMap(false); } else if (view === 'yard' && e.key === ' ') { e.preventDefault(); const s = yard.slab, k = s.cells.find(k => s.v[k] < s.area + 1), p = game.ph === 1 || k === undefined ? [0, 0] : s.pos(k); game.touch(p[0], p[1], true); } });

/* ---- pienoiskuvat valikoihin: samat pikselihahmot ja talot kuin työmaalla ---- */
const TH = {};
function thumb(k) {
  if (TH[k]) return TH[k]; if (k.startsWith('site')) return TH[k] = KUVAT[SITES[+k.slice(4)].id]; const old = PX.space(0); let c;
  const man = (l, act, w) => { const s = pxRigC('act', { eyes: 'happy', mouth: 'smile', ...l, act }, 'f', w, -1), q = pxCanvas(46, 56), g = q.getContext('2d'); g.fillStyle = 'rgba(50,34,64,.28)'; g.beginPath(); g.ellipse(23, 51, 12, 3.4, 0, 0, 7); g.fill(); g.drawImage(s, 23 - 52, 51 - 62); return q; };
  const face = l => { const a = man(l, 'free', 0), q = pxCanvas(32, 32); q.getContext('2d').drawImage(a, -7, -3); return q; };
  if (k === 'cme') c = face(look(S.wear)); else if (k[0] === 'c' && k.length === 2) c = face({ ...PXCREW[[0, 3, 1, 4, 2][+k[1]]], tool: undefined }); else if (k === 'me') c = man(look(S.wear), 'hips', 0); else if (k[0] === 'o') c = man(look(k.slice(2)), 'hips', 0); else if (k.startsWith('s_')) { const r = +k.slice(2); c = man({ ...PXCREW[[0, 3, 1, 4, 2][r]], tool: undefined, vest: '#ffc21a' }, 'pump', 2); pxStarI(c.getContext('2d'), 9, 10, 7, '#ffc21a'); }
  else { const s = ownCar(+k.slice(3)); c = pxCanvas(110, 62); const g = c.getContext('2d'); for (let j = 0; j < 7; j++) pxR(g, 8 + j, 50 + j, 94 - 2 * j, 1, 'rgba(50,34,64,.25)'); g.drawImage(s, Math.round(55 - s.width / 2), 54 - s.height); }
  PX.space(old); const z = 4, o = pxCanvas(c.width * z, c.height * z), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return TH[k] = o.toDataURL('image/png');
}

/* ---- mannervalun alku: koko manner näkyy ensin, sitten kuva zoomaa valettavaan osaan ja laiva lipuu viereen. Kosketus ohittaa ---- */
let lento = null, lentoK = '';
function alku(viive = 0) {
  const k = S.site + '.' + S.pour; if (lentoK === k) return; lentoK = k; loppui(); if (view !== 'yard' || E.siteOf(S.site).c !== 4) return; if (dirty) { layout(); fit(); } const L = PX.lento(); if (!L) return;
  const e = L.c; e.id = 'lento'; e.style.width = L.w + 'px'; e.style.height = L.h + 'px'; document.body.prepend(e); lento = { ...L, e, t: -viive, els: [$('#gl'), cv].filter(Boolean) }; for (const q of [e, ...lento.els]) q.style.transformOrigin = `${L.x}px ${L.y}px`; game.alku = 1; lennä(0);
}
function loppui() { if (!lento) return; for (const q of lento.els) { q.style.transform = ''; q.style.opacity = ''; } lento.e.remove(); lento = null; game.alku = 0; PX.lipu(1); }
function lennä(dt) {
  const q = lento, c = (a, b) => { const x = Math.min(1, Math.max(0, (q.t - a) / b)); return x * x * (3 - 2 * x); }; q.t += dt; if (view !== 'yard' || q.t >= 2.9) return loppui(); const k = c(.55, 1.35), m = q.F ** k, o = Math.min(1, Math.max(0, (k - .7) / .28)); q.e.style.transform = `scale(${m})`; for (const e of q.els) { e.style.transform = k < 1 ? `scale(${m / q.F})` : ''; e.style.opacity = o; } const l = Math.min(1, Math.max(0, (q.t - 1.35) / 1.5)); PX.lipu(1 - (1 - l) ** 2.4);
}
addEventListener('pointerdown', e => { if (lento && lento.t > .2 && !e.target.closest?.('button,#modal,#sheet')) { loppui(); e.stopPropagation(); } }, true);

/* ---- siirtymät ---- */
const wait = ms => new Promise(r => setTimeout(r, ms)), fade = v => { $('#fade').classList.toggle('on', v); return wait(360); };
async function swap(f) { await fade(true); ui.clearBubs(); f(); sky(); await wait(80); await fade(false); }
let trip = null;
async function rocketTrip() { // betoniauton pytystä tehty raketti lähtee Kuuhun
  await fade(true); document.body.classList.add('mini'); ui.clearBubs(); view = 'trip'; trip = { t: -2.1, y: 0, v: 0, n: 3, puff: [] }; dirty = 1; await wait(60); await fade(false); for (const n of [3, 2, 1]) { ui.toast(String(n), 'Betonipytty lähtee'); A.sfx.tick(); await wait(650); } A.sfx.rocket(); A.vib([200, 50, 300]); trip.t = 0; await wait(5200); await fade(true); view = 'yard'; trip = null; document.body.classList.remove('mini'); dirty = 1;
}
function drawTrip(dt) { // taivas tummuu ja maa jää alas
  const r = trip, z = W < 860 ? 2 : 3, w = Math.ceil(W / z), hh = Math.ceil(H / z), g = ctx, fly = r.t >= 0; r.t += dt; if (fly) { r.v += dt * 55; r.y += r.v * dt; } const k = Math.min(1, r.y / 420); g.setTransform(dpr * z, 0, 0, dpr * z, 0, 0); g.imageSmoothingEnabled = false; const mix = (a, b) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)).join() + ')';
  for (let i = 0; i < 24; i++) { const q = i / 23, c = [120 + 90 * q, 190 + 40 * q, 230 - 10 * q]; g.fillStyle = mix(c, [14 + 26 * q, 14 + 14 * q, 36 + 40 * q]); g.fillRect(0, Math.floor(i * hh / 24), w, Math.ceil(hh / 24) + 1); } if (k > .3) for (let i = 0; i < 90; i++) { g.globalAlpha = Math.min(1, (k - .3) * 2) * (.4 + .6 * pxHs(i, 4, 1)); const s = pxHs(i, 3, 1) > .85 ? 2 : 1; pxR(g, pxHs(i, 1, 1) * w, (pxHs(i, 2, 1) * hh + r.y * (.1 + .2 * s)) % hh, s, s, '#fff'); } g.globalAlpha = 1;
  const gy = hh * .74 + r.y; if (gy < hh + 60) { for (let j = 0; j < 7; j++) pxR(g, 0, gy + j * 9, w, 10, ['#94cc5e', '#78b84e', '#62a447', '#62a447', '#4f8f3e', '#4f8f3e', '#3f7a3a'][j]); pxR(g, 0, gy + 60, w, hh, '#3f7a3a'); pxR(g, w / 2 - 46, gy + 6, 92, 10, '#8a8d88'); pxR(g, w / 2 - 46, gy + 6, 92, 2, '#c8cac4'); }
  for (let i = 0; i < 9; i++) { const y = (pxHs(i, 7, 2) * 700 - 640 + r.y * 1.2), x = pxHs(i, 8, 2) * w; if (y > -20 && y < hh && k < .9) { g.globalAlpha = .85 * (1 - k); for (const [a, b, q] of [[0, 0, 11], [13, 3, 9], [-13, 4, 8], [26, 6, 6]]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(Math.round(x + a), Math.round(y + b), q * 1.4, q * .7, 0, 0, 7); g.fill(); } g.globalAlpha = 1; } }
  const cx = w / 2 + (fly ? Math.sin(t * 60) * (1 - k) : 0), cy = Math.max(hh * .42, hh * .74 - 44 - r.y); if (fly) for (let i = 0; i < 2; i++) r.puff.push({ x: cx + (Math.random() - .5) * 16, y: cy + 56, vx: (Math.random() - .5) * 50, vy: 40 + r.v * .6, t: 0 }); for (const p of r.puff) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.t / 1.1; if (a > 0) { g.globalAlpha = a * .8; g.fillStyle = p.t < .25 ? '#ffd65a' : p.t < .5 ? '#ff9a3c' : '#e8e4dc'; g.beginPath(); g.arc(Math.round(p.x), Math.round(p.y), 3 + p.t * 12, 0, 7); g.fill(); } } g.globalAlpha = 1; r.puff = r.puff.filter(p => p.t < 1.1); pxRocketAt(g, cx, cy, 0, 1, t * 8, fly ? 1 : 0, t);
}
function restart() { game.tauko = yard.tauko = 0; game.ev = null; ui.event(null); game.mode = 'work'; delete TH.me; ui.html = ''; ui.shown = S.m; sky(); game.begin(); ui.phase(); E.save(); }

/* ---- pikahommat ---- */
const cmd = (a, b) => { const c = $('#miniC'); c.classList.remove('z'); void c.offsetWidth; c.innerHTML = a ? `${a}${b ? `<small>${b}</small>` : ''}` : ''; c.classList.add('z'); };
function runMini(id, o, cb) {
  game.pause = 1; view = 'mini'; ui.clearBubs(); document.body.classList.add('mini'); const el = $('#mini'), G = GAMES[id]; el.hidden = false; $('#miniI').textContent = ''; $('#miniT span').textContent = o.god ? 'Taivaan keikka' : G.timer || G.n; $('#miniH').innerHTML = o.lives !== undefined ? lives(o.lives) : ''; cmd(G.cmd, G.hint); A.sfx.phase(); A.music(2, o.god ? 1 : 2);
  mini = new Mini(id, o.god, o.sp || 1, { host: el, icon, info: x => { $('#miniI').textContent = x; }, say: (m, x) => ui.bubble(m, x), go: () => cmd(''), time: k => { const b = $('#miniT b'); b.style.transform = `scaleX(${k})`; b.style.background = k < .3 ? '#ec4b35' : ''; }, result: (ok, why) => cmd(ok ? ['Hyvin meni!', 'Kelpaa!', 'Siisti homma!'][Math.random() * 3 | 0] : 'Voi ei!', ok ? '' : why) }, ok => { if (!o.keep) closeMini(); cb(ok); }); dirty = 1; fit();
}
function closeMini() { ui.clearBubs(); mini?.dispose(); mini = null; view = 'yard'; $('#mini').hidden = true; cmd(''); document.body.classList.remove('mini'); sky(); game.pause = paused; pid = null; dirty = 1; A.music(Math.min(3, game.pi), 0); }
function practice(id) { runMini(id, {}, ok => ui.toast(ok ? 'Onnistui' : 'Uudestaan vain', GAMES[id].n)); }
function double(m) { runMini(['letku', 'tukos', 'ruisku', 'tr', 'perehdytys'][Math.random() * 5 | 0], {}, ok => { if (ok) { S.m += m; E.stat('mini'); ui.toast('Tuotto tuplattu', '+' + E.eur(m)); } else ui.toast('Ei tuplaa tällä kertaa', 'Alkuperäinen tuotto on jo tilillä'); E.save(); }); }
function putki() { let n = 0, L = 3, bag = [], lastId = ''; const next = () => { if (!bag.length) { bag = Object.keys(GAMES).sort(() => Math.random() - .5); if (bag[bag.length - 1] === lastId) bag.unshift(bag.pop()); } const id = lastId = bag.pop(); runMini(id, { sp: Math.min(1.9, 1 + Math.floor(n / 3) * .13), lives: L, keep: 1 }, ok => { ui.clearBubs(); mini.dispose(); mini = null; if (ok) { n++; E.stat('mini'); } else L--; if (L > 0) return next(); closeMini(); const rec = n > S.putki, f = S.putkiDay !== E.today(); S.putki = Math.max(S.putki, n); const r = { m: E.scale() * n * (f ? 1 : .25), xp: n * (f ? 6 : 2) }; S.m += r.m; const u = E.addXp(r.xp); if (f && n >= 3) { r.bottle = E.addBottle(true); } if (n) S.putkiDay = E.today(); ui.dlg(`<h2>Potkut!</h2><p>${rec ? 'Uusi ennätys: ' : 'Hommia hoidettu: '}<b>${n}</b>. ${f ? 'Päivän ensimmäinen putki maksaa parhaiten.' : 'Paras putki on ' + S.putki + '.'}</p>${ui.gotRow(r)}`, 'Takaisin työmaalle'); if (u) ui.levelUp(u); ui.refresh(); E.save(); }); }; next(); }

/* ---- kartta ---- */
let labs = [];
async function openMap(on) { if (on === (view === 'map') || view === 'mini' || view === 'trip') return; await fade(true); if (on) { map ??= new WorldMap(); await map.load(); game.pause = 1; view = 'map'; ui.clearBubs(); document.body.classList.add('mapo'); S.seen.map = 1; $('#map').hidden = false; $('#labs').innerHTML = SITES.map((s, i) => { const l = S.lvl < CHAPTERS[s.c].lvl ? CHAPTERS[s.c].lvl : 0; return `<div class="lab ${i === S.site ? 'now' : i > S.site ? 'lk' : ''}">${i > S.site ? icon('lock') : ''}${s.n}${i > S.site && l ? ', taso ' + l : ''}</div>`; }).join(''); labs = [...$('#labs').children]; dirty = 1; fit(); map.open(); } else { view = 'yard'; $('#map').hidden = true; document.body.classList.remove('mapo'); game.pause = paused; sky(); dirty = 1; } await wait(60); fade(false); }
function mapTick(dt) { map.tick(dt, t, dpr); const c = CHAPTERS[map.chap()], n = S.site; document.body.classList.toggle('space', !!c.space); const key = c.n + n; if ($('#mapN').dataset.k !== key) { $('#mapN').dataset.k = key; $('#mapN').innerHTML = `${c.n}<small>${Math.min(n, SITES.length)} / ${SITES.length} kohdetta valettu</small>`; } labs.forEach((l, i) => { const [x, y] = map.lab(i), v = y > 60 && y < H + 20; l.style.display = v ? '' : 'none'; if (v) { l.style.left = x + 'px'; l.style.top = y + 'px'; } }); }

/* ---- silmukka ---- */
let last = performance.now(), slow = 0, fast = 0, sv = 0;
function frame(n) {
  requestAnimationFrame(frame); const raw = (n - last) / 1000, dt = Math.min(.05, Math.max(0, raw)); last = n; t += dt; if (dirty) fit(); A.tick(raw > 0 ? Math.min(.1, raw) : 0, view, game.tauko); if (view !== 'yard') PX.clock(t, dt);
  if (view === 'mini' && mini) { mini.tick(dt, t, dpr); ui.bubTick(); } else if (view === 'map') { S.m += E.rent() * dt; mapTick(dt); } else if (view === 'trip') drawTrip(dt); else if (view === 'yard') { if (lento) lennä(Math.min(.25, Math.max(0, raw))); game.tick(dt, t); yard.tick(dt, t, game.st); ui.tick(t, dt); }
  // jos puhelin ei pysy mukana, kuvaa piirretään karkeammin
  if (raw > .028 && raw < .2) slow++; else fast++; if (slow + fast > 90) { if (slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - .35); dirty = 1; } slow = fast = 0; } sv += dt; if (sv > 5) { sv = 0; E.save(); }
}
let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = 1; E.save(); } else if (hid) { hid = 0; back(); } }); addEventListener('pagehide', () => E.save());
function back() { E.newDay(); const o = E.offline(); if (o.m > 0) { S.m += o.m; if (o.s > 300 && view === 'yard' && $('#modal').hidden) ui.offline(o); else if (o.s > 60) ui.toast('Sillä välin', '+' + E.eur(o.m)); } last = performance.now(); }
layout(); sky(); game.begin(); ui.phase(); back(); if (!S.n.pour && !S.runs) ui.intro(); layout(); requestAnimationFrame(frame);
window.__b2 = { A, E, game, ui, yard, PX, runMini, openMap, get S() { return E.S; }, view: () => view, mini: () => mini, map: () => map, thumb, restart, rocketTrip };
if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) navigator.serviceWorker.register('sw.js').catch(() => {});
