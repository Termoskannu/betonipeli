// Tahdin simulointi: node tools/simu.mjs. Pelaaja sormeilee 70 % ajasta ja ostaa suosituksen mukaan.
import * as E from '../src/econ.js';
import { SITES, SKILLS, STORY, GEAR } from '../src/data.js';
const real = Date.now; let clock = real(); Date.now = () => clock;
const act = +(process.argv[2] || .7), hours = +(process.argv[3] || 30), days = +(process.argv[4] || 2);
E.setS(E.fresh()); let t = 0, sess = 0, log = [], fails = 0, siteT = 0, mini = 0;
const S = () => E.S;
function shop() {
  for (let g = 0; g < 400; g++) {
    if (S().story < STORY.length && S().m > E.storyCost() && S().site >= STORY[S().story].at) { E.payStory(); continue; }
    if (E.stOpen() && S().m > E.price(6) * 3) { E.buy(6, 1); continue; }
    const a = E.advise(); if (!a) break; if (a.g) { if (!E.buyGear(a.g)) break; } else if (!E.buy(a.k, 1)) break;
  }
  for (let g = 0; g < 50; g++) { const c = SKILLS.filter(s => (E.sk(s.id)) < s.max && E.skCost(s) <= S().kehut).sort((a, b) => E.skCost(a) - E.skCost(b))[0]; if (!c) break; E.buySkill(c); }
  for (let k = 0; k < 4; k++) while (E.openBox(k));
}
while (t < hours * 3600 && S().site < SITES.length) {
  shop(); const lock = S().pour >= 4 ? E.lvlLock(Math.min(S().site + 1, SITES.length - 1)) : 0; const i = S().site, j = S().pour;
  const boss = E.isBoss() ; let d = 2.5;
  for (let p = 0; p < 5; p++) { if (i === 0 && S().runs === 0 && p > j) continue; const w = E.phaseWork(p); const c = E.crewRate(p, w), h = E.handRate(p, w) * 7 * act; if (p === 1) d += Math.min(1 / (c || 1e-9), E.korkoN() * 1.3 / act); else d += 1 / (c + h); }
  d = Math.max(d, 9);
  if (boss && (d > E.bossTime() || lock)) { S().pour = 3; const q = .5; const pay = E.payout(q, i, 3); S().m += pay; E.stat('pour'); E.addXp(13); fails++; if (!lock) S().fails++; S().pour = 4; d = d / 1.9; t += d; siteT += d; }
  else { t += d; siteT += d; { const w0 = E.phaseWork(0), c = E.crewRate(0, w0), h = E.handRate(0, w0) * 7 * act, r = E.finishPour(.55); S().m += (r.pay || 0) * E.OWN * h / (c + h); } if (S().site !== i) { log.push([S().runs, SITES[i].n, (t / 60).toFixed(0) + ' min', '+' + (siteT / 60).toFixed(1), 'lv' + S().lvl, 'k' + S().kehut, S().crew.join('/'), 'h' + S().hand, 'st' + S().st, 'f' + fails]); siteT = 0; fails = 0; } }
  S().m += E.rent() * d; clock += d * 1000; mini += d; if (mini > 130) { mini = 0; S().m += E.scale() * 3; E.addXp(12); }
  if (S().site >= E.PRES && siteT > 2400) { log.push(['--- uusi firma', E.presGain(), 'kehua', (t / 60).toFixed(0) + ' min', 'kohde ' + S().site]); E.prestige(); siteT = 0; fails = 0; }
}
for (const l of log) console.log(l.join('  ')); console.log('loppu', (t / 3600).toFixed(1) + ' h', 'kohde', S().site, 'taso', S().lvl, 'gear', Object.keys(S().gear).length + '/' + GEAR.length, 'tarina', S().story, 'kerrat', S().runs);
