// Ohjattu eteneminen: aina yksi tavoite kerrallaan. Alku on käsin kirjoitettu, sen jälkeen tavoite päätellään tilanteesta.
import * as E from './econ.js';
import { S, eur } from './econ.js';
import { CREW, SITES, STORY, CHAPTERS, TIERS } from './data.js';
const cash = k => ({ rt: () => '+' + eur(Math.ceil(E.scale() * k)), give: () => { S.m += Math.ceil(E.scale() * k); } }), keh = n => ({ rt: () => n + (n === 1 ? ' kehu' : ' kehua'), give: () => { S.kehut += n; } });
const hire = k => ({ t: 'Palkkaa ' + CREW[k].n.toLowerCase(), i: 'user-plus', tab: 'crew', sel: `.row[data-k="${k}"]`, p: () => [Math.min(1, S.crew[k]), 1], ...cash(.3) }), pour = (n, t) => ({ t, i: 'layers', p: () => [S.site > 0 ? n : Math.min(n, S.pour), n], ...cash(.4) }), site = (n, r) => ({ t: 'Bossmanin tarkastus: ' + SITES[n - 1].n, i: 'megaphone', p: () => [Math.min(1, Math.max(0, S.site - n + 1)), 1], ...(r || keh(1)) }), cnt = (id, n, t, i, r, tab) => ({ t, i, tab, p: () => [S.n[id] || 0, n], ...(r || cash(1)) }), lv = (k, n) => ({ t: `Kouluta ${CREW[k].n.toLowerCase()} tasolle ${n}`, i: 'users', tab: 'crew', sel: `.row[data-k="${k}"]`, p: () => [S.crew[k], n], ...cash(1) });
export const GOALS = [
  pour(1, 'Levitä ensimmäinen laatta sormella'), hire(0), pour(2, 'Ota korot: napauta, kun renkaat kohtaavat'), hire(1), pour(3, 'Liippaa laatta korkojen mukaan'), hire(2), pour(4, 'Hierrä pinta sileäksi'), hire(3), site(1), hire(4),
  { t: 'Osta ensimmäinen työkalu', i: 'forklift', tab: 'gear', p: () => [Math.min(1, Object.keys(S.gear).length), 1], ...cash(1) }, lv(0, 10), cnt('mini', 1, 'Selvitä yksi pikahomma', 'zap', cash(2)), site(2),
  { t: 'Maksa puhelinlasku', i: 'phone', tab: 'me', p: () => [Math.min(1, S.story), 1], ...cash(2) }, { t: 'Osta betonimylly', i: 'factory', tab: 'crew', sel: '.row[data-k="6"]', p: () => [Math.min(1, S.st), 1], ...cash(1) }, site(3), { t: 'Opi taito Bossmanin kehuilla', i: 'thumbs-up', tab: 'me', sel: '#sk', p: () => [Math.min(1, Object.keys(S.sk).length), 1], ...cash(2) }, cnt('perf', 8, 'Osu 8 täydellistä korkoa', 'crosshair'), site(4),
  { t: 'Katso karttaa: valmiit kohteet elävät', i: 'map', tab: 'map', p: () => [S.seen.map ? 1 : 0, 1], ...cash(1) }, { t: 'Osta turvakengät', i: 'footprints', tab: 'me', p: () => [Math.min(2, S.story), 2], ...cash(2) }, lv(2, 25), cnt('star3', 5, 'Tee viisi kolmen kypärän valua', 'hard-hat', keh(1)), site(5), cnt('open', 1, 'Avaa pullolaatikko', 'package-open', keh(1), 'box'), site(6), { t: 'Hanki auto katsastettua', i: 'car', tab: 'me', p: () => [Math.min(3, S.story), 3], ...cash(2) }, site(7, keh(2)), site(8, keh(2)), site(9, keh(2))
];
const dyn = {};
export function goal() {
  if (S.goal < GOALS.length) return GOALS[S.goal]; const n = Math.max(S.site, 1), k = S.goal + '/' + S.runs; if (dyn.k === k) return dyn.g; dyn.k = k; const s0 = S.site, r = S.goal % 4, st = STORY[S.story];
  const lock = E.lvlLock(Math.min(S.site + 1, SITES.length - 1)); let g;
  if (lock && S.pour >= 4) g = { t: `Nouse tasolle ${lock}: valut tuovat kokemusta`, i: 'star', tab: 'me', p: () => [S.lvl, lock], ...keh(2) };
  else if (r === 1) { const c = S.crew.indexOf(Math.min(...S.crew)), m = E.nextMile(S.crew[c]); g = lv(c, m); }
  else if (r === 2 && st && S.site >= st.at) { const q = S.story + 1; g = { t: 'Maksa lasku: ' + st.n, i: 'receipt', tab: 'me', p: () => [S.story >= q ? 1 : 0, 1], ...keh(1) }; }
  else if (r === 3) { const a = (S.n.star3 || 0) + 5, b = a - 5; g = { t: 'Tee viisi kolmen kypärän valua', i: 'hard-hat', p: () => [(S.n.star3 || 0) - b, 5], ...keh(1) }; }
  else { const run = S.runs; g = { t: 'Bossmanin tarkastus: ' + E.siteOf(s0).n, i: 'megaphone', p: () => [S.site > s0 || S.runs > run ? 1 : 0, 1], ...keh(2) }; }
  return dyn.g = g;
}
