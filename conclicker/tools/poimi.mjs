// Poimii vanhan pelin (../vanha/index.html) pikseligrafiikan uuden pelin käyttöön: src/vanha.js.
// Piirtokoodi tulee sellaisenaan. Alkuun tulee piirtimen tarvitsema tila (src/vanha.alku.js) ja loppuun liitäntä (src/vanha.loppu.js).
// Aja uudelleen vain, jos vanhan pelin grafiikka muuttuu: npm run poimi
import fs from 'fs';
const L = fs.readFileSync(process.argv[2] || '../vanha/index.html', 'utf8').split('\n');
const at = (p, a = 0) => { const i = L.findIndex((l, k) => k >= a && l.startsWith(p)); if (i < 0) throw new Error('Kohtaa ei löydy: ' + p); return i; };
const cut = (a, b) => { const i = at(a); return L.slice(i, at(b, i)).join('\n'); };
let s = [
  cut('/* ===== Valun muodot ja liukuvalu', '/* reitti laattaa pitkin'), cut('const thLive=', 'function thStep('), cut('/* ===== TEHOSTEET', '/* kolikot lentävät'), cut('function cellXY(', 'const runCost='), cut('function stats()', 'function checkDone()'),
  cut('/* ===== Pikseligrafiikka (ks', '/* työkalunapit: pikselöity'), cut('/* ===== EEPPINEN ILME =====', 'HD.init();'), cut('/* raketti: 56 x 104', 'const pxSpace={')].join('\n');
const drop = (a, b, w = '') => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Poisto ei osu: ' + a + ' … ' + b); s = s.slice(0, i) + w + s.slice(j); };
const sub = (a, b) => { if (!s.includes(a)) throw new Error('Korvaus ei osu: ' + a); s = s.replace(a, () => b); };
/* pelilogiikka, valikot ja äänet pois */
drop('const PHN=', 'function burst('); drop('  if(shownM!==null&&Math.abs', 'function cellXY(', '}\n'); drop('function stats()', '  return{L,a,b,c,h,d,bad,ck}}', 'function stats(){let L=0,a=0,b=0,c=0,h=0,d=0,bad=0,ck=0;for(let k=0;k<N*N;k++){if(vd[k])continue;L++;const p=ph[k];if(p>=1)a++;if(p>=2)b++;if(p>=3)h++;if(p===4)c++}\n');
drop('let vd=new Uint8Array(36);', 'const SHAPES='); drop("const HDMAP=HDN+`", 'const FLOWN='); drop('const FLOWN=', 'const HD={'); sub('this.pM=pr(HDMAP);', '');
drop('  /* ---- kartta ja pallo', '  korko(x,y,ok)', '  hold(){return false},finLen(){return 1.5},thunder(){BUS.thunder()},\n'); drop('  /* virtaus: omien', '  perf(dt)', '  flowQ(){return 0},\n');
/* Bossman: tulo, huuto ja lähtö ohjataan uudesta pelistä */
drop('const BIGA={', 'const bigACar='); drop('function bigAMood()', '/* Bossmanin musta', 'const BIGA_NYT=[],bigAMood=()=>BUS.mood==="kehu"?1:0,bigACase=()=>BUS.mood;\n'); drop('function bigACase(){', "/* työntekijöiden vastaus", ''); drop('const BIGA_VASTAUS=', 'function bigAStep(', "function bigAShout(c){const B=bigA;B.c=c;B.txt=' ';B.t=0;B.wait=--B.left>0?3+Math.random()*2:.6;BUS.boss()}\n");
drop('  if(B.ans){', '  pxRoverAt(g,list,B.car'); sub('at:bigAVisit(),left:bigAHuudot()', 'at:null,left:0'); sub("bigAShout(q.bad<=q.L*0.1&&now-job.start<=job.time?'loppu':'loppuhuono')", "bigAShout('loppu')");
drop('function pxSpeech(', '/* ---- alueen asu', 'function pxSpeech(){}\n');
/* ruutujen varoitukset ja korkopisteet: uudessa pelissä omat (vanha.loppu.js) */
drop('function pxCellOver(', '/* korkopisteet:', ''); drop('function pxKorko(', '/* jalanjäljet märässä', '');
/* työmaataulun kuva näkyy uudessa pelissä yläreunassa */
sub("if(!thDone())list.push({y:-5000,f:()=>thSign(g)});", '');
/* oma ukko pitää letkua itse, ja vatupassi näkyy korossa */
sub('return{x:worker.x,y:worker.y,hose:0,on:down}', 'return{x:worker.x,y:worker.y,hose:1,flip:pxMeS.fc===\'l\',on:down}');
sub('if(!job||(tool===0&&pumping()))return;', 'if(!job)return;'); sub('if(tool===3&&hold){', "if(tool===0&&busy){s.lw=((s.lw||0)+pxDt*7)%8;pxRigAt(g,'lev',PXME,s.fc||'f',s.lw|0,s.mv>.3?pxStep(s):-1,x,y,s);return}\n    if(tool===3&&busy){"); sub("const K={1:'lin'", "const K={0:'lev',1:'lin'"); sub('if(tool===1||tool===2||tool===6)pxBackFace', 'if(tool<3||tool===6)pxBackFace');
/* oma auto työmaan reunalla (vanhan pelin kolamies ei ole mukana) */
drop('/* kolamies liippaajan takana */', '/* koneet: levityskone', 'function pxKolaM(g,list){BUS.extra(g,list)}\n');
/* taustan kohina lasketaan etukäteen pieninä paloina (pxNoise), ettei peli pysähdy, kun laatta kasvaa valujen välissä */
sub("const inSite=(x,y)=>{const m=(pxVn(x,y,10,4)-0.5)*14;", "pxNoise(w,h);const inSite=(x,y)=>{const m=(pxNz(2,x,y)-0.5)*14;");
sub("const n=pxVn(x,y,7,1)*0.7+pxVn(x,y,2.5,2)*0.3;c=SA[Math.min(3,n*4.2|0)]", "const n=pxNz(0,x,y);c=SA[Math.min(3,n*4.2|0)]");
sub("const n=pxVn(x,y,9,5)*0.6+pxVn(x,y,3,6)*0.4;c=G[", "const n=pxNz(1,x,y);c=G[");
sub("pxVn(x,y,9,5)*.6+pxVn(x,y,3,6)*.4;return Gc[", "pxNz(1,x,y);return Gc["); sub("pxVn(x,y,7,1)*.7+pxVn(x,y,2.5,2)*.3;return SAc[", "pxNz(0,x,y);return SAc[");
/* laatan pintojen kohina muistetaan pikseleittäin, joten isompi laatta laskee vain uudet reunat */
sub("const hh=(a,b)=>pxVn(a,b,3,1)*0.6+pxVn(a,b,1.6,7)*0.4,", "const hh=pxM1,"); sub("sh=pxVn(X*0.45+Y*0.2,Y*1.5,18,21)*0.78+pxVn(X,Y,5,22)*0.22", "sh=pxM2(X,Y)");
sub("jx=(pxVn(x,y,5,12)-0.5)*amp,jy=(pxVn(x,y,5,13)-0.5)*amp,ci=Math.max(0,Math.min(N-1", "jx=(pxM3(x,y)-0.5)*amp,jy=(pxM4(x,y)-0.5)*amp,ci=Math.max(0,Math.min(N-1");
/* vanhan pelin omat jutut jäävät pois: vanha konkari ja letkun tukos */
drop('/* ---- vanha konkari', '/* ---- apulaiset'); sub(',vk=h===konkari();\n  if(vk){Object.assign(look,PXKONK);konkStep(h,x,y)}', ';'); drop('  const vs=vk&&konkSays()', '  if(role===0&&!hq&&!moving'); drop('  if(vs)list.push', '  list.push({y,f:()=>{'); sub("\n  if(TUKOS.on())list.push({y:1e6,f:()=>pxSpeech(g,px,py-50,'Tukos!',1)})}", '}'); sub('function pxBoomTarget(){const t=pxBoomTarget0();if(t&&TUKOS.on())t.on=false;return t}\nfunction pxBoomTarget0(){', 'function pxBoomTarget(){');
/* tauko: porukka hengailee ilman työkaluja, kone jää parkkiin ja pumpun letku paikoilleen */
sub('    if(role===4&&kj){/* kuski nousee', '    if(h.brk&&!party){pxTauko(g,h,look,x,y,s,moving,ddx,ddy);return}\n    if(role===4&&kj){/* kuski nousee'); sub('  list.push({y,f:()=>{\n    if(h.brk', '  if(h.brk&&h.park&&!party){const mx=Math.round(pad+h.park[0]*cs-42),my=Math.round(pad+h.park[1]*cs-44);list.push({y:my+44,f:()=>{pxShadowE(g,mx+42,my+48,40,6);g.drawImage(pxRiderBack(),mx,my);g.drawImage(pxRider(),mx,my);HD.cast(pxRider(),mx+42,my+48,mx,my)}})}\n  list.push({y,f:()=>{\n    if(h.brk'); sub('if(h.gone||h.leaving||h.role!==0)continue;const x=hX(h)', 'if(h.gone||h.leaving||h.brk||h.role!==0)continue;const x=hX(h)');
/* katsekontakti: porukka katsoo pelaajaa ja sormea, puhuu suu auki ja vilkuttaa. Oma ukko ei käännä selkäänsä */
sub('if(dry&&op.lookDir&&!moving)rop.lookDir=op.lookDir;', 'pxKatse(h,s,rop,op,x,dry&&!moving);'); sub('    if(h.brk&&!party){', '    if(h.hi>0&&!working&&!moving&&!party&&role!==4){pxMoi(g,h,look,x,y,s);return}\n    if(h.brk&&!party){'); sub("pxRide(g,look,party?{pose:'cheer'", "pxRide(g,look,party||h.hi>0&&!working?{pose:'cheer'");
sub("pxRigAt(g,'lev',PXME,s.fc||'f'", "pxRigAt(g,'lev',PXME,pxEteen(s)"); sub("pxRigAt(g,'lin',Object.assign({len:pxLinLen()},PXME),s.fc||'f'", "pxRigAt(g,'lin',Object.assign({len:pxLinLen()},PXME),pxEteen(s)"); sub("pxRigAt(g,tool===2?'jal':'sir',PXME,s.fc||'f'", "pxRigAt(g,tool===2?'jal':'sir',PXME,pxEteen(s)");
/* mannervalut: meri, valtamerialus ja merenelävät työmaan tilalla (src/vanha.manner.js) */
sub('function pxBackground(){const key=pxBgKey();if(pxBG&&pxBG.key===key)return pxBG.cv;', 'function pxBackground(){const key=pxBgKey();if(pxBG&&pxBG.key===key)return pxBG.cv;if(MANNER())return pxMeri(key);if(AVI())return avTausta(key);');
sub('const pxTruckXY=()=>[', 'const pxTruckXY=()=>AV()?avXY():MANNER()?[laivaXY()[0]+172,laivaXY()[1]+36]:['); sub('function pxTrucks(g,list){', 'function pxTrucks(g,list){if(AV())return avAlukset(g,list);if(MANNER())return pxLaiva(g,list);');
for (const q of ['g', 's']) sub(`pxPasser(${q},list);pxBoss(${q},list);pxBigA(${q},list);pxLocal(${q},list);pxLife(list,${q});`, `if(MANNER()||AVI()){pxBigA(${q},list);MANNER()?pxMeriElo(${q},list):avElo(${q},list)}else{pxPasser(${q},list);pxBoss(${q},list);pxBigA(${q},list);pxLocal(${q},list);pxLife(list,${q})}`);
sub('try{this.masts(list,s);', 'try{if(!MANNER()&&!AVI())this.masts(list,s);'); sub('function thList(list,g){if(!THK)return;', 'function thList(list,g){if(!THK)return;if(AVI()){if(thDone())avValmis(g,list);return}if(MANNER()){if(thDone())pxMannerValmis(g,list);return}');
sub('const w=i<2?3:2,c=i%2', 'const w=(i<2?3:2)+(MANNER()?2:0),c=i%2');
sub('pad+N*cs*0.72:pad-4),moving', 'pad+N*cs*0.72:MANNER()?laivaXY()[1]+116:pad-4),moving'); sub('pq=THK&&party?thPartyXY(i+1)', 'pq=THK&&party&&!(MANNER()&&h.k>1)?thPartyXY(i+1)'); sub('pq=THK&&finishing>0?thPartyXY(0)', 'pq=THK&&finishing>0&&!(MANNER()&&meK>1)?thPartyXY(0)'); sub('const thPartyXY=i=>[', 'const thPartyXY=i=>MANNER()?[laivaXY()[0]+40+i%7*66,laivaXY()[1]+114-(i/7|0)*12]:['); sub('if(!job||!s||s.job!==job||s.gone){pxBoomE=null;pxPour=[];return}', 'if(!job||!s||s.job!==job||s.gone){pxBoomE=null;pxPour=[];return}if(MANNER()&&mnLip<1){const[x,y]=laivaXY();pxBoomE=[x+300,y+50];pxPour=[];return}');
sub('const pxRoverXY=()=>', 'const pxRoverXY=()=>AVI()?[VW-OX-118,avYla+96]:MANNER()?[laivaXY()[0]+374,laivaXY()[1]+110]:');
/* avaruus (src/vanha.avaruus.js): alukset, rakettireput, leijuva hiertokone ja kaukaa katsotut kohteet */
sub('function pxRigAt(g,kind,look,fc,w,st,x,y,s,bob){', 'function pxRigAt(g,kind,look,fc,w,st,x,y,s,bob){if(AV())return avUkko(g,kind,look,fc,w,st,x,y,s,bob||0);');
sub('function pxRide(g,look,op,x,y,s,spin,shake){', 'function pxRide(g,look,op,x,y,s,spin,shake){if(AV())avLeiju(g,x,y);');
sub("Math.sin(a/72*tau)*11.5,'#dfe8ee')});", "Math.sin(a/72*tau)*11.5,'#dfe8ee');if(suit)for(const[a,b]of[[-9,-4],[-9,-3],[-9,-2],[-8,-6],[-8,-5],[-7,-7],[-6,-8]])q(cx+a,cy+b,'#ffffff')});");
sub('function pxBoom(g){', 'function pxBoom(g){if(AVI())return avLetkut(g);'); sub('B=[TX+PXTRK.tx,TY+PXTRK.ty],un=', 'B=AV()?[TX+96,TY+12]:[TX+PXTRK.tx,TY+PXTRK.ty],un=');
sub('FO=[[-84,-5],[-8,-9],[-76,-13],[-18,-1]]', 'FO=[[-70,-4],[-8,-8],[-62,-12],[-18,-1]]');
sub('cast(img,x,y,dx,dy){if(!this.cap)return;', 'cast(img,x,y,dx,dy){if(!this.cap||AVI())return;'); sub('castFlat(img,dx,dy,k){if(!this.cap)return;', 'castFlat(img,dx,dy,k){if(!this.cap||AVI())return;');
sub('list.push({y,f:()=>{const c=pxRover(mv', 'if(AV())return avRover(g,list,x,y,mv);\n  list.push({y,f:()=>{const c=pxRover(mv');
sub('MANNER()?laivaXY()[1]+116:pad-4),moving', 'AVI()?avYla+104:MANNER()?laivaXY()[1]+116:pad-4),moving');
sub("if(p===1)D={amb:", "if(AVI())D={amb:[.66,.66,.72],sun:[.36,.35,.32],sky:[.02,.02,.05],sx:.6,sy:.4,night:0,ray:0};else if(p===1)D={amb:"); sub("    if(p!==1){const k=this.gloom", "    if(p!==1&&!AVI()){const k=this.gloom");
/* tukirangat ja jättiläiset: koko (h.k) ja rangan taso (h.exo) tulevat uudesta pelistä */
sub("const toe=[ft[0]+3,ft[1],ft[2]-.4];", "if(o.exo)pxExoRaaja(L,P,cap,[h0,kn,ft],o.exo,sd,1);const toe=[ft[0]+3,ft[1],ft[2]-.4];"); sub("      const[x,y]=P(hand);L.ell(x,y,2.8,2.6,GL)", "      if(o.exo)pxExoRaaja(L,P,cap,[sh,el,hand],o.exo,sd,0);const[x,y]=P(hand);L.ell(x,y,2.8,2.6,GL)");
sub("  /* pää */\n  const hd=bent", "  if(o.exo)add(dir==='f'?2:dir==='b'?2:.3,()=>pxExoRunko(L,P,hip,ct,dir));\n  /* pää */\n  const hd=bent");
sub("const urgent=working&&role===1", "if((h.k||1)>1){list.push({y,f:()=>pxKone(g,look,x,y,s,h.k,{h,r:[0,2,4,1,3][role],tyo:working,liike:moving,moi:h.hi>0,juhla:party,tauko:h.brk})});return}\n  const urgent=working&&role===1");
sub("  if(h.mach){list.push({y,f:()=>pxMachine", "  {const L0=list;list={push:o=>L0.push({y:o.y,f:()=>pxIso(g,h.k,o.ax??x,o.ay??y,o.f)})}}\n  if(h.mach){list.push({y,f:()=>pxMachine"); sub("list.push({y:my+44,f:()=>{pxShadowE(g,mx+42", "list.push({y:my+44,ax:mx+42,ay:my+44,f:()=>{pxShadowE(g,mx+42");
sub("o.role===role&&!o.mach).length);", "o.role===role&&!o.mach).length);if(h.exo)look.exo=h.exo;"); sub("s.mv=Math.max(0,s.mv-pxDt*5);\n  const party=finishing>0,busy", "s.mv=Math.max(0,s.mv-pxDt*5);\n  {const L0=list;list={push:o=>L0.push({y:o.y,f:()=>pxIso(g,meK,x,y,o.f)})}}\n  const party=finishing>0,busy"); sub("busy=down&&!finishing;\n  list.push({y,f:()=>{", "busy=down&&!finishing;\n  if(meK>1){list.push({y,f:()=>pxKone(g,PXME,x,y,s,meK,{r:{0:0,1:2,2:4,3:1,4:3}[tool]??9,tyo:busy,liike:s.mv>.3,juhla:party})});return}\n  list.push({y,f:()=>{");
sub("hose:1,flip:pxMeS.fc==='l',on:down}", "hose:1,k:meK,flip:pxMeS.fc==='l',on:down}"); sub("tg={h,x,y,hose:!h.mach", "tg={h,x,y,k:h.k,hose:!h.mach"); sub("E0=tg.hose?[tg.x+(tg.flip?-13:13),tg.y-58]", "E0=tg.hose?[tg.x+mnOte(tg)[0],tg.y-mnOte(tg)[1]-14]"); sub("const X=tg.x+(tg.flip?-13:13),Y=tg.y-44,", "const X=tg.x+mnOte(tg)[0],Y=tg.y-mnOte(tg)[1],"); sub("A.push([h,h.role===4?34:h.mach?26:13", "A.push([h,h.k>1?40*KM(h.k):h.role===4?34:h.mach?26:13");
/* työvaiheiden pinnat erottuvat selvemmin toisistaan */
sub('pxArcs(S,-44,SW+44);pxLayerCols(S,0,SW);\n  const amp', 'pxArcs(S,-44,SW+44);pxLayerCols(S,0,SW);pxTone(S);\n  const amp');
s = s.replace(/900 (\$?\{?[^ ]*?px) Archivo/g, '400 $1 Lilita');
/* omien asujen värit */
sub("HV=civ?civ.coat:suit?'#eef1f4':", "HV=civ?civ.coat:suit?'#eef1f4':o.vest?o.vest:"); sub("TR=civ?civ.pants:suit?'#e4e8ec':", "TR=civ?civ.pants:suit?'#e4e8ec':o.leg?o.leg:");
/* kamera: laatta pysyy kuvassa myös lopussa */
sub('tz=1.2;ty=m*.7;tx=0', 'tz=1.05;ty=0;tx=0'); sub("this.c.style.display='';if(this.c.nextSibling!==cv)cv.before(this.c);", "this.c.style.display='';");
const head = fs.readFileSync('src/vanha.alku.js', 'utf8'), tail = fs.readFileSync('src/vanha.loppu.js', 'utf8') + '\n' + fs.readFileSync('src/vanha.manner.js', 'utf8') + '\n' + fs.readFileSync('src/vanha.avaruus.js', 'utf8');
fs.writeFileSync('src/vanha.js', '// Luotu automaattisesti (tools/poimi.mjs). Älä muokkaa käsin.\n' + head + s + '\n' + tail);
console.log('src/vanha.js', (s.length / 1024).toFixed(0) + ' kt vanhasta pelistä');
