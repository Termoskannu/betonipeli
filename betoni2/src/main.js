// Käynnistys, kamera, kosketus ja näkymien vaihto (työmaa, pikahomma, kartta).
import * as THREE from 'three';
import * as E from './econ.js';
import { S } from './econ.js';
import { SITES, CHAPTERS, OUTFITS, CREW } from './data.js';
import { Yard, carLevel } from './site.js';
import { Game } from './game.js';
import { UI, $, icon, lives } from './ui.js';
import { Mini, GAMES } from './mini.js';
import { WorldMap, POS } from './map.js';
import { B, MODELS, person, pose, ownCar, rocket, trowel } from './models.js';
import * as A from './audio.js';
import { Hands } from './hands.js';

E.load(); E.newDay();
const cv = $('#cv'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.06; R.setClearColor(0, 0);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 1, 140), hemi = new THREE.HemisphereLight('#e2f3ff', '#a08c6c', 1.75), sun = new THREE.DirectionalLight('#fff0d0', 2.9);
sun.position.set(-9, 15, 8); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 9, bottom: -9, near: 2, far: 40 }); sun.shadow.normalBias = .045; sun.shadow.radius = 3; scene.add(hemi, sun);
let view = 'yard', mini = null, map = null, t = 0, dpr = Math.min(2, devicePixelRatio || 1), shake = 0, orb = 0, orbT = 0, camY = 0, camYT = 0, W = 1, H = 1, free = [0, 0, 1, 1], paused = 0;
let pov = 0, idle = 0; const yard = new Yard(scene), hands = new Hands(scene), aim = new THREE.Vector3(), H0 = new THREE.Vector3(), cp = new THREE.Vector3(), cl = new THREE.Vector3(), fr = [0, 0, 1, 1]; const h = { layout, look: () => { yard.look(); }, game: () => game, map: openMap, pause: n => { paused = n; game.pause = n; }, thumb, thumbClear: k => { delete TH[k]; }, project, projObj, putki, practice, restart, double, endWork, press: () => { hands.hit = 1; } }, ui = new UI(h);
const game = new Game(yard, ui, { shake: v => { shake = Math.max(shake, v); }, orbit: v => { orbT = v; }, swap, rocket: rocketTrip, mini: (id, god, cb) => runMini(id, { god }, cb), press: h.press });
yard.say = (k, m) => { A.sfx.boss(); ui.bossSay(m); };

/* ---- koko ja kamera ---- */
function layout() { W = innerWidth; H = innerHeight; R.setPixelRatio(dpr); R.setSize(W, H, false); const wide = W >= 860, sh = document.body.classList.contains('min') || document.body.classList.contains('work') ? 64 : H * (H <= 730 ? .37 : .41); free = wide ? [0, 60, W - 416, H - 60] : [0, 128, W, H - sh - 58]; cam.aspect = W / H; mini?.resize(W, H); map?.resize(W, H); }
addEventListener('resize', layout);
const mixv = (a, b, k) => a + (b - a) * k;
// Kaksi kuvakulmaa: yleiskuva saaresta ja oma silmäkulma laatan reunalta. pov liukuu niiden välillä.
function placeCam(dt) {
  for (let i = 0; i < 4; i++) fr[i] = Math.abs(fr[i] - free[i]) < 1 || fr[3] === 1 ? free[i] : mixv(fr[i], free[i], 1 - Math.exp(-dt * 9));
  const want = game.mode !== 'site' && !camYT && orbT === 0 && idle < 9; pov = want ? Math.min(1, pov + dt * 1.7) : Math.max(0, pov - dt * 1.3); const k = pov * pov * (3 - 2 * pov); yard.pov = k;
  orb += (orbT - orb) * (1 - Math.exp(-dt * 2)); camY += (camYT - camY) * (1 - Math.exp(-dt * 3)); const fw = fr[2] - fr[0], fh = Math.max(120, fr[3] - fr[1]), tan = Math.tan(12 * Math.PI / 180), need = Math.max(10.2 / fw, 9.9 / fh) * H / 2 / tan, d = Math.min(95, need) * (1 + orb * .16), az = .42 + orb * (Math.sin(t * .35) * .35 - .25), el = .76 - orb * .1, ty = .4 + orb * .9 + camY;
  cp.set(Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d + .55); cl.set(0, ty, .55); let ln = Math.log(tan);
  if (k > 0) { const F = Math.tan(36 * Math.PI / 180), D = Math.min(13, Math.max(6.4, 5.5 * H / fw / 2 / F, 4.3 * H / fh / 2 / F)), T = game.ph === 1 && game.pts ? game.pts[game.k] : game.tip; aim.x = mixv(aim.x, T[0] * .42, 1 - Math.exp(-dt * 4)); aim.z = mixv(aim.z, T[1] * .12, 1 - Math.exp(-dt * 4)); const bob = game.hold ? Math.sin(t * 6) * .02 : 0, p = .76;
    // etäisyys ja polttoväli liukuvat yhdessä, jotta laatta pysyy ruudulla koko ajan
    ln = mixv(ln, Math.log(F), k); const f = Math.exp(ln), dist = Math.exp(mixv(Math.log(d), Math.log(D), k)), A2 = mixv(az, 0, k), E2 = mixv(el, p, k); cl.set(mixv(0, aim.x, k), mixv(ty, .2 + bob, k), mixv(.55, 1.05 + aim.z, k)); cp.set(cl.x + Math.sin(A2) * Math.cos(E2) * dist, cl.y + Math.sin(E2) * dist, cl.z + Math.cos(A2) * Math.cos(E2) * dist); }
  cam.fov = Math.atan(Math.exp(ln)) * 360 / Math.PI; cam.near = k > .5 ? .2 : 1; cam.position.copy(cp); if (shake > 0) { const q = shake * (k > .5 ? .5 : 1); cam.position.x += Math.sin(t * 70) * q; cam.position.y += Math.cos(t * 83) * q; shake = Math.max(0, shake - dt * 1.4); } cam.lookAt(cl); const cx = (fr[0] + fr[2]) / 2, cy = (fr[1] + fr[3]) / 2; cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); cam.updateMatrixWorld();
  const on = k > .6 && game.mode === 'work'; hands.show(on); if (on) { H0.set(cx / W * 2 - 1 + .16, 1 - (fr[3] + 6) / H * 2, .5).unproject(cam).sub(cam.position).normalize(); const a = H0.multiplyScalar(2.7).add(cam.position), T = game.ph === 1 ? game.pts[game.k] : game.tip; hands.tick(dt, t, a, { x: T[0], z: T[1] + .9 }, game.ph, game.hold, game.ph === 0 && game.hold); } }
// Kun sormi tekee töitä, alalevy väistyy ja palaa hetken päästä
function presence(dt) { const b = document.body.classList; if (game.pause) return; if (game.hold) idle = 0; else idle += dt; if (game.hold && game.mode === 'work' && !b.contains('work') && W < 860) { b.add('work'); layout(); } else if (b.contains('work') && idle > 3) endWork(); }
function endWork() { if (document.body.classList.contains('work')) { document.body.classList.remove('work'); layout(); return true; } return false; }
const V = new THREE.Vector3(); function project(x, y, z) { V.set(x, y, z).project(view === 'mini' ? mini.cam : cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; } function projObj(o, hh) { o.getWorldPosition(V); return project(V.x, V.y + hh * o.scale.y, V.z); }
function sky() { const c = E.chapOf(S.site), b = document.body; b.style.setProperty('--s0', c.sky[0]); b.style.setProperty('--s1', c.sky[1]); b.classList.toggle('space', !!c.space); hemi.color.set(c.space ? '#cfd6ff' : '#e2f3ff'); hemi.intensity = c.space ? 1.4 : 1.75; sun.color.set(S.site >= 8 && S.site < 12 ? '#ffdcb0' : '#fff0d0'); }

/* ---- kosketus ---- */
const RC = new THREE.Raycaster(), P = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.2); let pid = null, py = 0;
const nd = e => [e.clientX / W * 2 - 1, 1 - e.clientY / H * 2];
function hit(e, down) { const [x, y] = nd(e); RC.setFromCamera(V.set(x, y, 0), cam); const p = RC.ray.intersectPlane(P, new THREE.Vector3()); if (!p) return; const z = p.z - .9; if (game.ph === 1 && down || Math.abs(p.x) < 4.4 && Math.abs(z) < 3.7) game.touch(p.x, z, down); }
cv.addEventListener('pointerdown', e => { A.init(); if (pid !== null) { if (view === 'yard') hit(e, true); return; } pid = e.pointerId; py = e.clientY; try { cv.setPointerCapture(pid); } catch (x) {} if (view === 'mini') return mini.ev('down', ...nd(e)); if (view === 'map') { map.held = 1; return; } game.hold = 1; hit(e, true); });
cv.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; if (view === 'map') { map.drag(e.clientY - py, H); py = e.clientY; return; } const L = e.getCoalescedEvents?.() || []; for (const q of L.length ? L : [e]) view === 'mini' ? mini.ev('move', ...nd(q)) : hit(q, false); });
const up = e => { if (e.pointerId !== pid) return; pid = null; game.hold = 0; if (map) map.held = 0; if (view === 'mini') mini.ev('up', ...nd(e)); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { if (view === 'map') { map.z += e.deltaY * .02; } }, { passive: true }); addEventListener('contextmenu', e => { if (!e.target.closest?.('textarea')) e.preventDefault(); }); document.addEventListener('pointerdown', A.init, { capture: true });
// näppäimistö: välilyönti ottaa koron tai lyö laattaa, nuolet selaavat karttaa
addEventListener('keydown', e => { if (e.target.closest?.('button,textarea')) return; if (view === 'map') { if (e.key === 'ArrowUp') map.z -= 3; if (e.key === 'ArrowDown') map.z += 3; if (e.key === 'Escape') openMap(false); } else if (view === 'yard' && e.key === ' ') { e.preventDefault(); const s = yard.slab, p = game.ph === 1 ? [0, 0] : s.pos(s.order[Math.min(s.order.length - 1, s.i)] ?? 0); game.touch(p[0], p[1], true); } });

/* ---- pienoiskuvat: malleista kuvia valikoihin ---- */
const TH = {}; let ts, tc;
function thumb(k) {
  if (TH[k]) return TH[k]; if (!ts) { ts = new THREE.Scene(); tc = new THREE.PerspectiveCamera(24, 1.3, .1, 90); const l = new THREE.DirectionalLight('#fff0d0', 3); l.position.set(-5, 9, 8); ts.add(new THREE.HemisphereLight('#e2f3ff', '#b09a78', 2), l); }
  const g = new THREE.Group(); ts.add(g); let w = 360, hh = 270, d = 9, y = .8, a = .5, e = .25;
  if (k === 'me' || k[0] === 'o') { const o = OUTFITS.find(q => q.id === (k === 'me' ? S.wear : k.slice(2))); const m = person({ hel: o.hel, vest: o.vest, leg: o.leg, gold: o.gold, plain: o.id === 'puku' }); pose(m, 'idle', 0); m.rotation.y = .1; g.add(m); w = 200; hh = 226; d = 4.7; y = .8; a = .3; }
  else if (k.startsWith('s_')) { const r = +k.slice(2), m = person({ hel: CREW[r].hel, tool: ['lev', 'kor', '', '', 'jal'][r], tank: r === 4, star: 1, hair: ['#7a4a2c', '#d8a040', '#b8b0a4', '#3a2a22', '#a0492c'][r], beard: r === 0 || r === 3, stache: r === 2 }); pose(m, r === 1 ? 'idle' : 'cheer', .6); m.userData.T.visible = r !== 2; g.add(m); w = 240; hh = 200; d = 5; y = .85; a = .3; }
  else if (k.startsWith('car')) { g.add(ownCar(+k.slice(3))); d = 6.6; y = .5; a = .6; }
  else { const s = SITES[+k.slice(4)], b = new B(3); b.box(0, 0, .9, 6.6, .24, 5, '#c9cdcc'); MODELS[s.id].f.forEach((f, i) => { b.at(0, i === 4 ? .22 : 0, 0); f(b); }); b.at(0, 0, 0); const c = E.chapOf(+k.slice(4)); b.box(0, -.5, -.3, 13, .5, 11.4, s.mars ? '#c8683e' : s.moon ? '#a9abb3' : s.snow ? '#f2f8fa' : c.ground); g.add(b.mesh()); w = 720; hh = 420; d = 31; y = 1.3; a = .42; e = .5; }
  tc.aspect = w / hh; tc.position.set(Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); tc.lookAt(0, y, 0); tc.updateProjectionMatrix(); const rt = new THREE.WebGLRenderTarget(w, hh, { samples: 4, colorSpace: THREE.SRGBColorSpace }), old = R.shadowMap.enabled; R.setRenderTarget(rt); R.clear(); R.render(ts, tc); const px = new Uint8Array(w * hh * 4); R.readRenderTargetPixels(rt, 0, 0, w, hh, px); R.setRenderTarget(null); R.shadowMap.enabled = old; const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'), im = x.createImageData(w, hh); for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) { const q = (j * w + i) * 4, p = ((hh - 1 - j) * w + i) * 4; for (let n = 0; n < 3; n++) im.data[p + n] = px[q + n]; im.data[p + 3] = px[q + 3]; } x.putImageData(im, 0, 0); ts.remove(g); g.traverse(o => o.geometry?.dispose()); rt.dispose(); return TH[k] = c.toDataURL('image/png');
}

/* ---- siirtymät ---- */
const wait = ms => new Promise(r => setTimeout(r, ms)), fade = v => { $('#fade').classList.toggle('on', v); return wait(360); };
async function swap(f) { await fade(true); ui.clearBubs(); f(); sky(); await wait(60); await fade(false); }
async function rocketTrip() { // betoniauton pytystä tehty raketti lähtee Kuuhun
  document.body.classList.add('mini'); orbT = 0; ui.clearBubs(); free = [0, H * .16, W, H * .92]; const m = rocket(); m.scale.setScalar(.95); m.position.set(0, .3, .9); yard.parts.forEach((p, i) => { if (i === 4) p.visible = false; }); scene.add(m); for (const n of [3, 2, 1]) { ui.toast(String(n), 'Betonipytty lähtee'); A.sfx.tick(); await wait(650); } A.sfx.rocket(); A.vib([200, 50, 300]); let v = 0, T0 = performance.now(), last = T0; document.body.classList.add('fly'); await new Promise(r => { const f = () => { const n = performance.now(), dt = Math.min(.05, (n - last) / 1000), q = (n - T0) / 1000; last = n; if (q > .7) { v += dt * 5; m.position.y += v * dt; } camYT = Math.max(0, m.position.y - 1.5); shake = Math.max(shake, .06); for (let i = 0; i < 3; i++) yard.fx.one(m.position.x + (Math.random() - .5), m.position.y + .3, .9 + (Math.random() - .5), (Math.random() - .5) * 2.5, -4 - Math.random() * 3, (Math.random() - .5) * 2.5, .24, .8, ['#ffc21a', '#ff7a1a', '#f1ece0'][i], 0); const k = Math.min(1, Math.max(0, (q - 1.2) / 2.6)), mix = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(); document.body.style.setProperty('--s0', mix('#5cc0d8', '#0d1230')); document.body.style.setProperty('--s1', mix('#fdf0cf', '#3a2f63')); if (k > .8) document.body.classList.add('space'); q < 4.4 ? requestAnimationFrame(f) : r(); }; f(); }); camYT = camY = 0; document.body.classList.remove('mini', 'fly'); setTimeout(() => { scene.remove(m); layout(); }, 300); }
function restart() { yard.boss.on = 0; yard.boss.man.visible = false; game.ev = null; ui.event(null); game.mode = 'work'; orbT = 0; delete TH.me; ui.html = ''; ui.shown = S.m; sky(); game.begin(); ui.phase(); E.save(); }

/* ---- pikahommat ---- */
const cmd = (a, b) => { const c = $('#miniC'); c.classList.remove('z'); void c.offsetWidth; c.innerHTML = a ? `${a}${b ? `<small>${b}</small>` : ''}` : ''; c.classList.add('z'); };
function runMini(id, o, cb) {
  game.pause = 1; view = 'mini'; ui.clearBubs(); document.body.classList.add('mini'); const el = $('#mini'), G = GAMES[id]; el.hidden = false; $('#miniI').textContent = ''; $('#miniT span').textContent = o.god ? 'Taivaan keikka' : G.timer || G.n; $('#miniH').innerHTML = o.lives !== undefined ? lives(o.lives) : ''; document.body.style.setProperty('--s0', o.god ? '#ffd977' : '#7fc4e0'); document.body.style.setProperty('--s1', o.god ? '#fffaf0' : '#eef3e6'); document.body.classList.remove('space'); cmd(G.cmd, G.hint); A.sfx.phase(); A.music(2, o.god ? 1 : 2);
  mini = new Mini(id, o.god, o.sp || 1, { host: el, icon, info: x => { $('#miniI').textContent = x; }, say: (m, x) => ui.bubble(m, x), go: () => cmd(''), time: k => { const b = $('#miniT b'); b.style.transform = `scaleX(${k})`; b.style.background = k < .3 ? '#ff5a36' : ''; }, result: (ok, why) => cmd(ok ? ['Hyvin meni!', 'Kelpaa!', 'Siisti homma!'][Math.random() * 3 | 0] : 'Voi ei!', ok ? '' : why) }, ok => { if (!o.keep) closeMini(); cb(ok); }); mini.resize(W, H);
}
function closeMini() { ui.clearBubs(); mini?.dispose(); mini = null; view = 'yard'; $('#mini').hidden = true; cmd(''); document.body.classList.remove('mini'); sky(); game.pause = paused; pid = null; A.music(Math.min(3, game.pi), 0); }
function practice(id) { runMini(id, {}, ok => ui.toast(ok ? 'Onnistui' : 'Uudestaan vain', GAMES[id].n)); }
function double(m) { runMini(['letku', 'tukos', 'ruisku', 'tr', 'perehdytys'][Math.random() * 5 | 0], {}, ok => { if (ok) { S.m += m; E.stat('mini'); ui.toast('Tuotto tuplattu', '+' + E.eur(m)); } else ui.toast('Ei tuplaa tällä kertaa', 'Alkuperäinen tuotto on jo tilillä'); E.save(); }); }
function putki() { let n = 0, L = 3, bag = [], lastId = ''; const next = () => { if (!bag.length) { bag = Object.keys(GAMES).sort(() => Math.random() - .5); if (bag[bag.length - 1] === lastId) bag.unshift(bag.pop()); } const id = lastId = bag.pop(); runMini(id, { sp: Math.min(1.9, 1 + Math.floor(n / 3) * .13), lives: L, keep: 1 }, ok => { ui.clearBubs(); mini.dispose(); mini = null; if (ok) { n++; E.stat('mini'); } else L--; if (L > 0) return next(); closeMini(); const rec = n > S.putki, f = S.putkiDay !== E.today(); S.putki = Math.max(S.putki, n); const r = { m: E.scale() * n * (f ? 1 : .25), xp: n * (f ? 6 : 2) }; S.m += r.m; const u = E.addXp(r.xp); if (f && n >= 3) { r.bottle = E.addBottle(true); } if (n) S.putkiDay = E.today(); ui.dlg(`<h2>Potkut!</h2><p>${rec ? 'Uusi ennätys: ' : 'Hommia hoidettu: '}<b>${n}</b>. ${f ? 'Päivän ensimmäinen putki maksaa parhaiten.' : 'Paras putki on ' + S.putki + '.'}</p>${ui.gotRow(r)}`, 'Takaisin työmaalle'); if (u) ui.levelUp(u); ui.refresh(); E.save(); }); }; next(); }

/* ---- kartta ---- */
let labs = [];
async function openMap(on) { if (on === (view === 'map') || view === 'mini') return; await fade(true); if (on) { map ??= new WorldMap(); map.resize(W, H); map.open(); R.render(map.scene, map.cam); game.pause = 1; view = 'map'; ui.clearBubs(); document.body.classList.add('mapo'); S.seen.map = 1; $('#map').hidden = false; $('#labs').innerHTML = SITES.map((s, i) => { const l = S.lvl < CHAPTERS[s.c].lvl ? CHAPTERS[s.c].lvl : 0; return `<div class="lab ${i === S.site ? 'now' : i > S.site ? 'lk' : ''}">${i > S.site ? icon('lock') : ''}${s.n}${i > S.site && l ? ', taso ' + l : ''}</div>`; }).join(''); labs = [...$('#labs').children]; } else { view = 'yard'; $('#map').hidden = true; document.body.classList.remove('mapo'); game.pause = paused; sky(); } await wait(40); fade(false); }
function mapTick(dt) { map.tick(dt, t); const c = CHAPTERS[map.chap()], k = map.spaceK(), n = S.site, mx = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString(); document.body.style.setProperty('--s0', mx('#4aa3c4', '#0d1230')); document.body.style.setProperty('--s1', mx('#8fd0dd', '#2a2550')); document.body.classList.toggle('space', k > .6); const key = c.n + n; if ($('#mapN').dataset.k !== key) { $('#mapN').dataset.k = key; $('#mapN').innerHTML = `${c.n}<small>${Math.min(n, 24)} / 24 kohdetta valettu</small>`; } labs.forEach((l, i) => { const p = POS[i]; V.set(p[0], .1, p[1] + 1.62).project(map.cam); const v = Math.abs(V.y) < 1.1 && V.z < 1; l.style.display = v ? '' : 'none'; if (v) { l.style.left = (V.x + 1) / 2 * W + 'px'; l.style.top = (1 - V.y) / 2 * H + 'px'; } }); }

/* ---- silmukka ---- */
let last = performance.now(), slow = 0, fast = 0, sv = 0;
function frame(n) { requestAnimationFrame(frame); const raw = (n - last) / 1000, dt = Math.min(.05, Math.max(0, raw)); last = n; t += dt; A.tick(); if (view === 'mini' && mini) { mini.tick(dt, t); ui.bubTick(); if (mini) R.render(mini.scene, mini.cam); } else if (view === 'map') { S.m += E.rent() * dt; mapTick(dt); R.render(map.scene, map.cam); } else { game.tick(dt, t); presence(dt); yard.tick(dt, t, game.st); placeCam(dt); ui.tick(t, dt); R.render(scene, cam); }
  // jos puhelin ei pysy mukana, kuvaa piirretään karkeammin
  if (raw > .028 && raw < .2) slow++; else fast++; if (slow + fast > 90) { if (slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - .35); layout(); if (dpr <= 1.3) sun.shadow.mapSize.set(1024, 1024), sun.shadow.map?.dispose(), sun.shadow.map = null; } slow = fast = 0; } sv += dt; if (sv > 5) { sv = 0; E.save(); } }
let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = 1; E.save(); } else if (hid) { hid = 0; back(); } }); addEventListener('pagehide', () => E.save());
function back() { E.newDay(); const o = E.offline(); if (o.m > 0) { S.m += o.m; if (o.s > 300 && view === 'yard' && $('#modal').hidden) ui.offline(o); else if (o.s > 60) ui.toast('Sillä välin', '+' + E.eur(o.m)); } last = performance.now(); }
layout(); sky(); game.begin(); ui.phase(); back(); if (!S.n.pour && !S.runs) ui.intro(); requestAnimationFrame(frame);
window.__b2 = { E, game, ui, yard, runMini, openMap, get S() { return E.S; }, view: () => view, mini: () => mini, map: () => map, thumb, restart, rocketTrip };
