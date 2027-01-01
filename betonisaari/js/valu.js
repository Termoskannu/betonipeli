/* Betonisaaren valu Betonipelin omalla työmaalla. Työvaiheet, ajoitus, porukka, pumppu ja valaistus ovat Betonipelin koodia
   (G.TYO tiedostossa grafiikka.js). Tämä tiedosto liittää työmaan HUDiin, kalustoon, säähän, vieraisiin ja palkkioihin. */
(function(){
'use strict';
const Y=G.TYO,KO=Y.KORKO,cl=(x,a,b)=>Math.max(a,Math.min(b,x));let v=null;const VALU={get v(){return v}};window.VALU=VALU;
/* työvaiheet Betonipelin järjestyksessä: avain = työkalu */
const VAIHE={0:['Levitä','Vedä sormella: pumppu valuttaa betonin raudoitukselle'],3:['Korot','Napauta, kun valkoinen rengas osuu keltaiseen'],1:['Liippaa','Liippaa korkojen mukaan ennen kuin pinta kovettuu'],6:['Sirota','Levitä sirote koko lattialle'],4:['Hierrä','Hierrä, kun ruudun reuna on vihreä'],2:['Ruiskuta','Ruiskuta jälkihoitoaine, ettei pinta halkeile']};
const HUUTO={3:'Ota korot!',1:'Liippaa!',6:'Sirota!',4:'Hierrä!',2:'Jälkihoito!'},ALA=92;
const SAA={norm:'',helle:'Helle: betoni kovettuu nopeasti',viil:'Viileää: betoni kovettuu hitaasti',sade:'Sadetta luvassa! Hierrä märät kohdat sen jälkeen'};
VALU.SAA=SAA;
/* Betonipelin äänitapahtumat */
VALU.aani=(n,...a)=>{if(n==='piip')return A.piip(...a);if(n==='kohina')return A.kohina(...a);if(!v)return;const c=v.cb;if(n==='varina')return A.varina(a[0]);if(n==='cell'){c.tyo&&c.tyo(v.ty,1);return}if(n==='korkoOk')return A.s('tahti',a[0]-1);if(n==='korkoBad'||n==='hard'||n==='crack')return A.s('ei');if(n==='wet')return A.s('askel')};
VALU.koko=()=>{if(v)Y.koko(ALA)};
/* sää alueen mukaan: pn = planeetta, a = alue */
VALU.saa=(a,rnd,pad)=>{const A=T.ALUEET[a],x=rnd();if(a===0)return'norm';if(A.pl===1)return'norm';if(!pad&&x<.12&&A.n!=='Etelämanner')return'sade';if(A.pl===2)return'norm';if(A.n==='Etelämanner')return'viil';if((A.n==='Afrikka'||A.n==='Australia')&&x>.6)return'helle';return x>.88?'viil':x>.8?'helle':'norm'};

VALU.aloita=function(a,cb){const k=a.kal,A=T.ALUEET[a.alue],SC=G.KARTTA.SC[A.sc],rnd=a.siemen?T.siemen(a.siemen):Math.random;
 /* kartan planeetta ratkaisee ympäristön: kaupunki, mannerten luonto, Kuu ja Mars */G.KARTTA.alue(A.pl,A.sc);
 const pad=!!a.pad&&!a.ohje,ty=a.ohje?[0,3,1,2]:pad?[0,3,1,6,4,2]:[0,3,1,4,2],wx=a.ohje?'norm':VALU.saa(a.alue,rnd,pad),tek=a.tek||[],
 up=[1+k.pumppu*.34+(tek[1]?1:0),1+k.linjaari*.34+(tek[0]?1:0),1+k.hierto*.34,Math.min(5,2+k.linjaari*.2),1+k.hierto*.34+(tek[2]?1:0)],wl=x=>Math.min(4,Math.max(0,(x-4)/5|0)),
 crew=[k.pumppu>=3,k.linjaari>=3,k.hierto>=7,0,k.hierto>=3&&!a.ohje].map(Number),av=A.pl>0?1:0;
 const asu=a.asu&&G.ASU[a.asu]||null,tarra=T.TARRAT.find(t=>t.k===a.tarra),pu=a.puk||{},hel=(T.ULKO.find(x=>x.k===pu.kypara)||{}).c||'#ffc21a';
 Object.assign(G.PXME,{civ:undefined,hel,suit:av||pu.puku==='pu_avar'?1:0,ov:pu.puku==='pu_mer'?1:0,tarra:tarra&&tarra.c},asu||{});
 for(const c of G.PXCREW)Object.assign(c,{civ:undefined,suit:av},asu&&a.porukkaAsu?asu:{});
 const o=v={...a,cb,t:0,aika:0,vaihe:0,ty:0,wx,rnd,ty_:ty,VA:ty.map(t=>VAIHE[t][0]),OH:ty.map(t=>VAIHE[t][1]),HU:ty.map(t=>HUUTO[t]||''),osuus:ty.map(()=>0),virtaus:0,taso:1,vmax:0,loppu:0,vieras:a.vieras||null,saatuAsu:null,pai:0,ohi:0,lepo:0};
 const klo=[[9,18],[8,20],[7,21]][a.alue%3];
 Y.aloita({N:a.koko,tm:a.tm,pad,tr:!a.ohje,tut:a.ohje?1:0,ala:ALA,h0:klo[0]+rnd()*4,h1:klo[1],wx,sadeA:wx==='sade'?16:undefined,sadeL:wx==='sade'?8:undefined,reg:SC.reg==null?-1:SC.reg,g:SC.reg==null?(SC.g||'#5d8a3a'):G.REG[SC.reg].g,par:60,koroja:a.koko>=10?4:3,
  st:{up,crew,wl:[wl(k.pumppu),wl(k.linjaari),wl(k.hierto),wl(k.linjaari),wl(k.hierto)],ret:0}});
 let n=0;for(const x of Y.vd)if(!x)n++;o.ala=n;o.par=a.ohje?52:30+n*.3+(pad?6:0)+(wx==='sade'?14:0);Y.job.time=o.par;KO.huti=0;o.vT=4+rnd()*3;
 KA.valussa=true;if(SAA[wx])cb.saa&&cb.saa(SAA[wx]);return o};
VALU.lopeta=function(){if(!v)return;v=null;KA.valussa=false;Y.lopeta()};

/* ---- sormi: näytön pisteet työmaalle ---- */
VALU.ruutu=p=>{const H=Y.HD,z=H.act()?H.cz||1:1,w=innerWidth/2,h=innerHeight/2;return{x:(p.x+Y.OX-w-(H.act()?H.cx||0:0))*z+w,y:(p.y+Y.OY-h-(H.act()?H.cy||0:0))*z+h}};VALU.ruudusta=(x,y)=>VALU.ruutu({x:Y.pad+x*Y.cs,y:Y.pad+y*Y.cs});
VALU.osoitin=(sx,sy,p)=>{if(!v)return;const o=v,q=Y.inv(sx,sy);o.px=sx;o.py=sy;
 if(p&&!o.pai){o.pai=1;o.eka=1;if(nappaa(q))return void(o.ohi=1);Y.alas(q)}else if(p){if(!o.ohi)Y.liiku(q)}else{o.pai=0;o.lepo=0;if(!o.ohi)Y.ylos();o.ohi=0}};
VALU.peru=()=>{if(v){v.pai=0;v.ohi=0;Y.peru()}};
/* työkalun voi vaihtaa myös itse, mutta korot otetaan aina ennen liippausta */
VALU.valitse=i=>{const o=v;if(!o||o.loppu||o.osuus[i]>=1||i===o.vaihe)return false;const t=o.ty_[i];if(t===3&&o.osuus[0]<1||t!==0&&t!==3&&KO.todo())return false;asetaVaihe(o,i);return true};
function asetaVaihe(o,i){o.vaihe=i;o.ty=o.ty_[i];Y.tool=o.ty;o.lepo=o.pai&&!o.ohi?.35:0;if(o.pai)o.ohi=1}

/* ---- harvinainen vieras: kävelee laatan yli eläin- tai muussa asussa. Napautus tuo saman asun pelaajalle ---- */
function nappaa(q){const o=v,p=Y.kulkija;if(p&&!p.pois&&Math.hypot(Y.pad+p.x*Y.cs-q.x,Y.pad+p.y*Y.cs-18-q.y)<44){p.pois=1;Y.huuto();o.saatuAsu=o.vieras;o.cb.napattu&&o.cb.napattu(o.vieras,VALU.ruudusta(p.x,p.y));return true}return false}

VALU.toinenSormi=(sx,sy)=>{if(v)nappaa(Y.inv(sx,sy))};
/* vieraan jaloissa sykkivä rengas ja pään päällä nuoli, jotta hänet huomaa */
Y.lisaa=(g,list)=>{const p=v&&v.vieras&&Y.kulkija;if(!p||p.pois)return;const x=Math.round(Y.pad+p.x*Y.cs),y=Math.round(Y.pad+p.y*Y.cs),t=v.t;list.push({y:y-1,f(){const r=17+Math.round(Math.sin(t*6)*3);for(const[d,c]of[[2,'#2b1d1a'],[1,'#ffc21a'],[0,'#ffc21a'],[-1,'#2b1d1a']])G.pxRing(g,x,y,r+d,(r+d)*.55,c)}},
 {y:y+400,f(){const b=Math.round(Math.abs(Math.sin(t*5))*6),Y0=y-78-b;for(let i=-1;i<10;i++){const w=i<0?11:Math.max(1,11-i);G.pxR(g,x-w-2,Y0+i,w*2+4,1,'#2b1d1a')}for(let i=0;i<8;i++){const w=9-i;G.pxR(g,x-w,Y0+i,w*2,1,'#ffc21a')}}})};

/* ---- kulku ---- */
VALU.paivita=function(dt){if(!v)return;const o=v,c=o.cb;o.t+=dt;if(o.eka&&!o.loppu&&!Y.HD.hold())o.aika+=dt;
 /* sormi saa jatkaa vetoa seuraavaan vaiheeseen. Korot ja hierto alkavat aina uudella painalluksella */
 if(o.lepo>0){o.lepo-=dt;if(o.lepo<=0&&o.pai&&o.ty!==3&&o.ty!==4){o.ohi=0;Y.alas(Y.inv(o.px,o.py))}}
 Y.askel(dt);if(!v)return;const s=Y.stats(),L=s.L,fp=Y.fpTodo(),os={0:s.a/L,3:KO.todo()?KO.k/KO.p.length:1,1:s.b/L,6:s.b>=L&&!Y.vd.some((x,k)=>!x&&Y.tarvitseeSir(k))?1:Math.min(.99,s.d/L),4:s.h/L,2:s.c/L};
 o.ty_.forEach((t,i)=>o.osuus[i]=os[t]);
 if(!o.loppu){if(Y.finishing>0){o.loppu=.001;o.vaihe=o.ty_.length;o.osuus.fill(1);c.vaihe&&c.vaihe(o.vaihe);Y.juhli()}
  else{const pese=o.wx==='sade'&&Y.marka();/* sateen jälkeen märät kohdat hierretään */
   if(pese||fp&&!Y.kulkija&&(o.ty===2||o.ty===4||o.ty===0&&o.osuus[0]>=1)){const t=pese?4:fp&1?1:4,i=o.ty_.indexOf(t);if(o.ty!==t&&i>=0){asetaVaihe(o,i);c.korjaa&&c.korjaa(pese?6:t)}o.kor=1}
   else if(o.kor||o.osuus[o.vaihe]>=1){const uusi=o.osuus.findIndex(x=>x<1);if(uusi>=0&&uusi!==o.vaihe){asetaVaihe(o,uusi);c.vaihe&&c.vaihe(uusi)}o.kor=0}}
 }else{o.loppu+=dt;if(Y.valmis()&&!o.val){o.val=1;c.valmis&&c.valmis(VALU.tulos(o))}}
 /* virtaus on Betonipelin putki: tauoton työ kasvattaa sitä */
 const fq=Y.HD.act()?Y.HD.flowQ():0,ta=fq>=80?3:fq>=35?2:1;o.virtaus+=(Math.min(1,fq/80)-o.virtaus)*Math.min(1,dt*8);if(ta>o.taso)c.virtaus&&c.virtaus(ta);o.taso=ta;o.vmax=Math.max(o.vmax,ta);
 o.paalla=!!(Y.down&&o.pai&&!o.ohi);o.kaataa=o.paalla&&o.ty===0;o.vauhti=Y.lv*9;
 if(o.vieras&&!o.tullut&&!o.loppu&&s.a>=L&&!KO.todo()){o.vT-=dt;if(o.vT<4){o.tullut=1;Y.ohikulkija(o.vieras);c.varoitus&&c.varoitus(o.vieras)}}};
VALU.piirra=()=>{if(v)Y.piirra()};
/* laatu 0–100: aika 40, korot 30, pinta 30 (kovettuneet, löysänä hierretyt ja haljenneet ruudut vähentävät) */
VALU.tulos=o=>{const s=Y.stats(),yli=Math.max(0,o.aika/o.par-1),ap=Math.round(40*Math.max(0,1-yli*1.1)),hp=Math.round(30*cl(KO.laatu()-.1*(KO.huti||0),0,1)),jp=Math.round(30*Math.max(0,1-Math.max(0,s.bad/s.L-.02)*2.4)),l=ap+hp+jp;
 return{laatu:l,rivit:[['Aika',ap,40],['Korot',hp,30],['Pinta',jp,30]],tahdet:l>=86?3:l>=64?2:1,hukka:hp<18?1:0,taydet:KO.taydet,asu:o.saatuAsu,virtaus:o.vmax>=3,aika:o.aika,par:o.par,pisteet:l+Math.round(20*cl(1-o.aika/o.par,0,1))}};
})();
