// Vanhan pelin piirtimen tarvitsema tila. Uusi peli täyttää nämä (ks. vanha.loppu.js), piirtokoodi vain lukee niitä.
let N = 16, cs = 21, pad = 60, W = 456, VW = 400, VH = 400, OX = 0, OY = 0, dpr = 1, now = 0, planet = 0, zoom = 1;
let vd = new Uint8Array(256), ph = new Uint8Array(256), prog = new Float32Array(256), t0 = new Float32Array(256), def = new Uint8Array(256), chk = new Uint8Array(256), rw = def, cov = def, tsp = t0, fp = t0, sr = def, seed = Array.from({ length: 256 }, () => Math.random()), pt = [];
let job = null, finishing = 0, helpers = [], kolaM = null, tool = 0, down = false, hold = null, box = null, view = 'site', banT = -1, worker = { x: 0, y: 0, a: 0, phs: 0 };
let splats = [], rings = [], mist = [], confetti = [], floats = [];
const BUS = { boss() {}, over() {}, extra() {}, thunder() {}, mood: 'muu' }, NX = 0, NB = 0, st = { up: [3, 3, 3, 3, 3], gear: [0, 0], tut: 1 }, TUT = [], FREEZE = 1e9, MACH = [{ r: 1.5 }, { r: 1.3 }], cSKIN = '#e0a988', WX = { norm: { n: '' } };
const cv = document.getElementById('cv'), ctx = cv.getContext('2d'), $ = id => document.getElementById(id);
const PI = () => planet, PL = () => ({ storm: null }), SET = () => 1e9, SPRAY = SET, HARD = SET, RIPE = () => 1e9, needSr = () => false, hierReady = () => false, toast = () => false, behind = () => false, fpTodo = () => 0, nextTool = () => 0, src = () => 0, pOk = () => false, pPos = k => [k % N + .5, (k / N | 0) + .5], pCell = () => 0, canSet = () => false;
const rainState = () => job && job.rain ? 'rain' : 'none', snowFx = () => job && job.snow ? .7 : 0, pumping = () => !!(job && job.pump), hX = h => pad + h.x * cs, hudBottom = () => 0, boxPos = () => [0, 0], sizeM = () => '', gauge = () => 0, zone = () => 0, clsOf = () => 0, thr = () => false;
const envOfJob = () => ({ hair: ['#2a211c'], skin: [{ AF: '#8d5a3a', SA: '#c98d6a', AS: '#eec39a' }[PXRG[job && job.reg]] || '#e0a988'] });
const beep = () => {}, nburst = () => {}, addFloat = () => {}, drawMissing = g => BUS.over(g), cBanner = () => {}, drawWx = () => {}, LAS = { draw() {}, gear() {}, gold: () => 0 }, lwRR = () => {}, lwPath = () => {};
