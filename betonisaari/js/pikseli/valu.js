/* Betonisaaren valu Betonipelin omalla työmaalla. Kaikki työvaiheet, ajoitus, porukka, pumppu ja valaistus ovat Betonipelin koodia
   (G.TYO, poimittu tiedostoon grafiikka.js). Tämä tiedosto vain liittää työmaan Betonisaaren HUDiin, kalustoon ja palkkioihin. */
(function(){
'use strict';
const Y=G.TYO,L=8.8,cl=(x,a,b)=>Math.max(a,Math.min(b,x));let v=null;const VALU={get v(){return v}};window.VALU=VALU;
const muodot=Object.keys(M.MUODOT);VALU.muoto=rnd=>muodot[Math.floor(rnd()*muodot.length)];
T.TEHTAVAT.find(x=>x.k==='puhdas').n='Tee valu, jossa korot ovat oikein';
/* työvaiheet Betonipelin järjestyksessä: t = työkalu */
const VAIHE={0:['Levitä','Vedä sormella: pumppu valuttaa betonin raudoitukselle'],3:['Korko','Paina ja päästä, kun kupla on keskellä. Vedä sitten kasat tasaisiksi.'],1:['Liippaa','Liippaa pinta ennen kuin se kovettuu'],4:['Hierrä','Hierrä, kun ruudun reuna on vihreä'],2:['Ruiskuta','Ruiskuta jälkihoitoaine, ettei pinta halkeile']};
const HUUTO={3:'Ota korot!',1:'Liippaa!',4:'Hierrä!',2:'Jälkihoito!'};

/* oma kangas työmaalle: valo (WebGL) alla, tekstit ja hiukkaset päällä. Kosketus menee läpi peliin */
let pohja=null;
function teePohja(){if(pohja)return;pohja=document.createElement('div');pohja.id='tyomaa';pohja.style.cssText='position:fixed;inset:0;pointer-events:none;overflow:hidden';const c=document.createElement('canvas');c.style.cssText='position:absolute;inset:0;width:100%;height:100%';pohja.append(c);W.c.after(pohja);
 Y.alusta(c,(n,...a)=>v&&aani(n,a));for(const q of pohja.children)q.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated';pohja.hidden=true}
/* Betonipelin äänitapahtumat Betonisaaren ääniin */
function aani(n,a){const c=v.cb;if(n==='varina')return A.varina(a[0]);if(n==='cell'){c.tyo&&c.tyo(v.ty,1);return}if(n==='korkoOk')return A.s('vaihe');if(n==='korkoBad'||n==='hard'||n==='crack')return A.s('ei');if(n==='korkoBot')return a[0]&&A.s('tippi',4);if(n==='wet')return A.s('askel')}

VALU.koko=()=>{if(v)Y.koko(ALA)};const ALA=92;
const lapio=l=>1-Math.exp(-l/7);
VALU.aloita=function(a,cb){VALU.lopeta();teePohja();const k=a.kal,s=a.saari,T0=W.TEEMA[s],P=M.MUODOT[a.f],q=W.paikka(s,a.paikka),rnd=a.siemen?T.siemen(a.siemen):Math.random;
 /* laatan koko: kohteella oma, keikka on aina pienempi kuin saaren kohteet */const n=a.koko||(a.viikko?8:[5,6,6,7,7][s]),X0=Math.min(...P.map(p=>p[0])),X1=Math.max(...P.map(p=>p[0])),Z0=Math.min(...P.map(p=>p[1])),Z1=Math.max(...P.map(p=>p[1])),I=Math.max(X1-X0,Z1-Z0),nx=Math.max(4,Math.round((X1-X0)/I*n)),nz=Math.max(4,Math.round((Z1-Z0)/I*n)),ex=n-nx>>1,ez=n-nz>>1,
 /* kohteen muoto venytetään täysiin ruutuihin, jotta reunat osuvat ruudukkoon */muoto=(u,w)=>{const a=(u*n-ex)/nx,b=(w*n-ez)/nz;return a>=0&&b>=0&&a<=1&&b<=1&&M.sisalla(P,X0+cl(a,.004,.996)*(X1-X0),Z0+cl(b,.004,.996)*(Z1-Z0))},ty=a.ohje?[0,3,1,2]:[0,3,1,4,2];
 /* kaluston tasot ovat Betonipelin työkalujen tasoja. Porukka tulee mukaan, kun kalusto kasvaa */
 const up=[1+k.pumppu*.34+(a.sarjat[1]?1:0),1+k.linjaari*.34+(a.sarjat[0]?1:0),1+k.hierto*.34,Math.min(5,2+k.linjaari*.2),1+k.hierto*.34+(a.sarjat[2]?1:0)],wl=x=>Math.min(4,Math.max(0,(x-4)/5|0));
 const crew=[k.pumppu>=3,k.linjaari>=3,k.hierto>=7,k.linjaari>=7,k.hierto>=3&&!a.ohje].map(Number);
 const suit=a.puk.puku==='pu_avar'||s===4?1:0,o=v={...a,cb,t:0,aika:0,vaihe:0,ty:0,saari:s,x0:q.x,z0:q.z,rnd,ty_:ty,VA:ty.map(t=>VAIHE[t][0]),OH:ty.map(t=>VAIHE[t][1]),HU:ty.map(t=>HUUTO[t]||''),osuus:ty.map(()=>0),virtaus:0,taso:1,vmax:0,vieraat:[],karkoitettu:0,jaljet:0,hukka:0,loppu:0,kovat:0};
 const kyp=(T.ULKO.find(x=>x.k===a.puk.kypara)||{}).c||'#ffc21a';Object.assign(G.PXME,{hel:kyp,suit,ov:a.puk.puku==='pu_mer'?1:0});for(const c of G.PXCREW)c.suit=s===4?1:0;
 let ruutuja=0;Y.aloita({N:n,tr:!a.ohje,tut:a.ohje?1:0,muoto,env:T0.env,ala:ALA,h0:[6.6,8,13,8.5,12][s],h1:[18.4,21.4,20.4,17.6,20][s],wx:s===3?'viil':'norm',par:60,st:{up,crew,wl:[wl(k.pumppu),wl(k.linjaari),wl(k.hierto),wl(k.linjaari),wl(k.hierto)],ret:0}});
 for(const x of Y.vd)if(!x)ruutuja++;o.ala=ruutuja;o.par=(a.ohje?48:34+ruutuja*.42);Y.job.time=o.par;o.vN=a.ohje?0:1+Math.min(3,s+(a.erikois?1:0));o.vT=3+rnd()*3;
 W.valussa=1;pohja.hidden=false;Y.lisaa=lisaa;return o};
VALU.lopeta=function(){if(!v)return;v=null;W.valussa=0;Y.lopeta();pohja.hidden=true};

/* työmaan koordinaatit: ruudun pisteet ja saaren yksiköt */
const s1=()=>Y.cs*Y.N/L;
VALU.maaPiste=(sx,sy)=>{const p=Y.inv(sx,sy);return{x:v.x0+(p.x-Y.pad)/s1()-L/2,z:v.z0+(p.y-Y.pad)/s1()-L/2}};
const paikka=(x,z)=>({x:(x-v.x0+L/2)*s1()+Y.pad,y:(z-v.z0+L/2)*s1()+Y.pad});
VALU.ruutu=(x,y,z)=>{const p=paikka(x,z);return{x:p.x+Y.OX,y:p.y+Y.OY-y*s1()}};
VALU.osoitin=(x,z,p)=>{if(!v)return;const o=v,q=paikka(x,z);o.kx=x-o.x0;o.kz=z-o.z0;
 if(p&&!o.pai){o.pai=1;o.eka=1;if(vieras(q))return void(o.ohi=1);Y.alas(q)}else if(p){if(!o.ohi)Y.liiku(q)}else{o.pai=0;o.lepo=0;if(!o.ohi)Y.ylos();o.ohi=0}};
VALU.peru=()=>{if(v){v.pai=0;v.ohi=0;Y.peru()}};
/* työkalun voi vaihtaa myös itse napauttamalla vaihetta */
VALU.valitse=i=>{const o=v;if(!o||o.loppu||o.osuus[i]>=1||i===o.vaihe)return false;asetaVaihe(o,i);o.oma=1;return true};
function asetaVaihe(o,i){o.vaihe=i;o.ty=o.ty_[i];Y.tool=o.ty;o.lepo=o.pai&&!o.ohi?.35:0;if(o.pai)o.ohi=1}

/* ---- vieraat: Betonipelin ohikulkija sekä kissa, lokki ja kuukivi. Kaikki jättävät jälkiä, jotka pitää korjata ---- */
function vieras(q){const o=v;for(const f of o.vieraat)if(!f.pois&&Math.hypot(f.x-q.x,f.y-(f.h||0)-14-q.y)<34){f.pois=1;f.v=170;f.a=Math.atan2(f.y-Y.pad-Y.cs*Y.N/2,f.x-Y.pad-Y.cs*Y.N/2);o.karkoitettu++;o.cb.vieras&&o.cb.vieras({x:(f.x-Y.pad)/s1()-L/2,z:(f.y-Y.pad)/s1()-L/2});return true}
 const p=Y.kulkija;if(p&&!p.pois&&Math.hypot(Y.pad+p.x*Y.cs-q.x,Y.pad+p.y*Y.cs-16-q.y)<34){p.pois=1;Y.huuto();o.karkoitettu++;o.cb.vieras&&o.cb.vieras({x:p.x/Y.N*L-L/2,z:p.y/Y.N*L-L/2});return true}return false}
function uusiVieras(o){const r=o.rnd,SW=Y.cs*Y.N,s=r()<.5?-1:1,y=Y.pad+SW*(.22+r()*.56);
 if(o.saari!==4&&r()<.34&&!Y.kulkija){Y.ohikulkija();o.cb.varoitus&&o.cb.varoitus('ohikulkija');return}
 if(o.saari===4){let x,yy;for(let i=0;i<60;i++){x=r()*Y.N;yy=r()*Y.N;if(!Y.vd[(yy|0)*Y.N+(x|0)])break}o.vieraat.push({laji:'kivi',x:Y.pad+x*Y.cs,y:Y.pad+yy*Y.cs,h:300,vh:0,t:0});o.cb.varoitus&&o.cb.varoitus('kivi');return}
 const laji=r()<.62?'kissa':'lokki',ty=Y.pad+SW*(.2+r()*.6);o.vieraat.push({laji,vari:r()*3|0,x:s<0?Y.pad-46:Y.pad+SW+46,y,v:laji==='kissa'?46:54,a:Math.atan2(ty-y,-s*(SW+92)),t:0,m:0,s:1});o.cb.varoitus&&o.cb.varoitus(laji)}
function vieraat(o,dt){for(const f of o.vieraat){f.t+=dt;
  if(f.laji==='kivi'){if(f.pois){f.h+=dt*420;if(f.h>420)f.ohi=1}else if(f.h>0){f.vh+=dt*90;f.h-=f.vh*dt;if(f.h<=0){f.h=0;f.t=0;for(let i=0;i<7;i++){const a=i*.9,d=i?Y.cs*.9:0;if(Y.jalki((f.x-Y.pad+Math.cos(a)*d)/Y.cs,(f.y-Y.pad+Math.sin(a)*d)/Y.cs,a,1))o.jaljet++}Y.HD.kick(0,.6);o.cb.tomahdys&&o.cb.tomahdys()}}else if(f.t>2.4)f.ohi=1;continue}
  f.x+=Math.cos(f.a)*f.v*dt;f.y+=Math.sin(f.a)*f.v*dt;if(f.pois){f.h=f.laji==='lokki'?Math.min(120,(f.h||0)+dt*130):0}
  else{f.m+=f.v*dt;if(f.m>Y.cs*.45){f.m=0;f.s=-f.s;if(Y.jalki((f.x-Y.pad-Math.sin(f.a)*4*f.s)/Y.cs,(f.y-Y.pad+Math.cos(f.a)*4*f.s)/Y.cs,f.a,f.s)){o.jaljet++;o.cb.askel&&o.cb.askel()}}}
  if(f.x<-Y.OX-60||f.x>W.w-Y.OX+60||f.y<-Y.OY||f.y>W.h-Y.OY+60)f.ohi=1}o.vieraat=o.vieraat.filter(f=>!f.ohi)}
function kissa(g,x,y,f,vari,fl){const P=[['#e8923c','#b8641e','#ffd8a8'],['#4a4a56','#2e2e38','#8a8a98'],['#f4f0e6','#c8c0b0','#ffffff']][vari],R=(a,b,w,h,c)=>G.pxR(g,fl?x-a-w:x+a,y+b,w,h,c),a=f%2;g.fillStyle='rgba(50,34,64,.3)';g.fillRect(x-12,y-1,25,3);
 for(const[p,k]of[[-9,0],[-6,1],[4,1],[7,0]])R(p+(k===a?1:-1),-6,2,6,P[1]);R(-11,-14,21,9,'#3a2420');R(-10,-13,19,7,P[0]);R(-10,-8,19,2,P[1]);for(const p of[-7,-3,1])R(p,-13,2,4,P[1]);R(-14,-21+a,2,10,'#3a2420');R(-13,-21+a,2,10,P[0]);R(6,-21,11,11,'#3a2420');R(7,-20,9,9,P[0]);R(7,-23,3,3,P[0]);R(13,-23,3,3,P[0]);R(8,-22,1,1,'#f4a0a0');R(14,-22,1,1,'#f4a0a0');R(9,-17,2,2,'#2a1a22');R(13,-17,2,2,'#2a1a22');R(10,-14,4,2,P[2]);R(11,-14,2,1,'#e87a7a')}
function lintu(g,x,y,f,fl,ilma){const R=(a,b,w,h,c)=>G.pxR(g,fl?x-a-w:x+a,y+b,w,h,c);g.fillStyle='rgba(50,34,64,.28)';g.fillRect(x-8,y+ilma-1,17,2);if(!ilma){R(-2,-4,1,4,'#f2a01a');R(2,-4,1,4,'#f2a01a')}R(-9,-13,17,9,'#4a5468');R(-8,-12,15,7,'#ffffff');R(-8,-7,15,2,'#d0d8e4');if(ilma){const u=f%2?-9:3;R(-5,-12+(f%2?u:0),9,f%2?10:8,'#8a98ac');R(-4,-11+(f%2?u:0),7,f%2?8:6,'#aebacc')}else{R(-8,-11,10,4,'#9aa8bc');R(-11,-10,4,3,'#2e3444')}R(4,-19,8,9,'#4a5468');R(5,-18,6,8,'#ffffff');R(11,-15,4,2,'#f2a01a');R(8,-16,1,2,'#20242e')}
function lisaa(g,list){const o=v;if(!o)return;for(const f of o.vieraat){const x=Math.round(f.x),y=Math.round(f.y),fl=Math.cos(f.a||0)<0;
  if(f.laji==='kivi'){list.push({y,f(){const h=f.h;g.globalAlpha=.4;G.pxDisc(g,x,y,Math.max(3,15-h*.04),'#24163a');g.globalAlpha=1;if(!f.pois&&h>6&&(f.t*6|0)%2)for(let i=0;i<24;i++){const q=i/24*6.283;G.pxR(g,x+Math.cos(q)*22-1,y+Math.sin(q)*22-1,3,3,'#ff5a3c')}const e=G.m3Esine('mini|1.2|kivi|#a4a6b4');g.drawImage(e.im,Math.round(x-34-e.w/2),Math.round(y-h-26-e.h))}});continue}
  list.push({y:y+1,f(){const hy=f.pois?Math.abs(Math.sin(f.t*13))*9|0:0;if(f.laji==='kissa')kissa(g,x,y-hy,f.t*(f.pois?14:7)|0,f.vari,fl);else{const i=(f.h||0)|0;lintu(g,x,y-i,f.t*(f.pois?12:6)|0,fl,i)}
   if(!f.pois&&(f.t*3|0)%3){G.pxR(g,x-2,y-39,5,8,'#5a2018');G.pxR(g,x-1,y-38,3,6,'#ffd24a');G.pxR(g,x-2,y-30,5,5,'#5a2018');G.pxR(g,x-1,y-29,3,3,'#ffd24a')}}})}}

/* ---- kulku ---- */
VALU.paivita=function(dt){if(!v)return;const o=v,c=o.cb;o.t+=dt;if(o.eka&&!o.loppu&&!Y.hold)o.aika+=dt;/* sormi saa jatkaa vetoa seuraavaan vaiheeseen. Korko ja hierto alkavat aina uudella painalluksella */if(o.lepo>0){o.lepo-=dt;if(o.lepo<=0&&o.pai&&o.ty!==3&&o.ty!==4&&o.kx!==undefined){o.ohi=0;Y.alas(paikka(o.kx+o.x0,o.kz+o.z0))}}
 Y.askel(dt);if(!v)return;const st=Y.stats(),nL=st.L;let kp=0,kn=0;const LA=Y.LAS;for(let p=0;p<Y.pt.length;p++)if(Y.pt[p]===1)kp++;
 /* korkopisteet, joilla on laattaa */const tot=o.kpt||(o.kpt=(()=>{const N=Y.N,B=Math.ceil(N/4);let n=0;for(let j=0;j<B;j++)for(let i=0;i<B;i++){let s=0;for(let y=j*4;y<Math.min(N,j*4+4);y++)for(let x=i*4;x<Math.min(N,i*4+4);x++)if(!Y.vd[y*N+x])s=1;n+=s}return n})());
 const kor=!LA.todo()&&st.a===nL?1:Math.min(.99,kp/tot),fp=Y.fpTodo(),os={0:st.a/nL,3:kor,1:st.b/nL,4:st.h/nL,2:st.c/nL};
 o.ty_.forEach((t,i)=>o.osuus[i]=os[t]);
 if(!o.loppu){if(Y.finishing>0){o.loppu=.001;o.vaihe=o.ty_.length;o.osuus.fill(1);c.vaihe&&c.vaihe(o.vaihe);Y.juhli()}
  else{const eka=o.ty_.findIndex((t,i)=>o.osuus[i]<1);
   if(fp&&!Y.kulkija&&!o.vieraat.some(f=>!f.pois)&&(o.ty===2||o.ty===4||o.ty===0&&o.osuus[0]>=1)){const t=fp&1?1:4,i=o.ty_.indexOf(t);if(o.ty!==t&&i>=0){asetaVaihe(o,i);o.kor=1;c.korjaa&&c.korjaa(t)}}
   else if(eka>=0&&(o.osuus[o.vaihe]>=1&&!(o.kor&&fp))){o.kor=0;const uusi=o.osuus.findIndex((x,i)=>i>=0&&x<1);if(uusi!==o.vaihe){asetaVaihe(o,uusi);o.oma=0;c.vaihe&&c.vaihe(uusi)}}}
 }else{o.loppu+=dt;if(Y.valmis()&&!o.val){o.val=1;c.valmis&&c.valmis(VALU.tulos(o))}}
 /* virtaus on Betonipelin putki: tauoton työ kasvattaa sitä */
 const fq=Y.HD.act()?Y.HD.flowQ():0,ta=fq>=80?3:fq>=35?2:1;o.virtaus+=(Math.min(1,fq/80)-o.virtaus)*Math.min(1,dt*8);if(ta>o.taso)c.virtaus&&c.virtaus(ta);o.taso=ta;o.vmax=Math.max(o.vmax,ta);
 o.paalla=!!(Y.down&&o.pai&&!o.ohi);o.kaataa=o.paalla&&o.ty===0;o.vauhti=Y.lv*9;
 if(o.vN>0&&!o.loppu&&st.a/nL>.35&&!Y.hold){o.vT-=dt;if(o.vT<0){o.vN--;uusiVieras(o);o.vT=6+o.rnd()*6}}vieraat(o,dt)};
VALU.piirra=()=>{if(v)Y.piirra()};
/* laatu 0–100: aika 40, korot 30, pinta 30 (kovettuneet, löysänä hierretyt ja haljenneet ruudut vähentävät) */
VALU.tulos=o=>{const s=Y.stats(),yli=Math.max(0,o.aika/o.par-1),ap=Math.round(40*Math.max(0,1-yli*1.1)),ko=s.ck/s.L,hp=Math.round(30*Math.min(1,ko/.95)),jp=Math.round(30*Math.max(0,1-Math.max(0,s.bad/s.L-.02)*2.4)),l=ap+hp+jp;
 return{laatu:l,ap,hp,jp,rivit:[['Aika',ap,40],['Korot',hp,30],['Pinta',jp,30]],tahdet:l>=88?3:l>=66?2:1,hukka:ko<.9?1:0,jaljet:o.jaljet,kissa:o.karkoitettu,virtaus:o.vmax>=3,aika:o.aika,par:o.par,pisteet:l+Math.round(20*Math.max(0,Math.min(1,1-o.aika/o.par)))}};
})();
