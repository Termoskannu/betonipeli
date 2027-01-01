/* Betonisaaren kartta: kortteli, kaupunki, Suomi, mantereet, Kuun ja Marsin alueet sekä pyöritettävä pallo.
   Piirto tulee Betonipelin kartasta (G.KARTTA). Tämä tiedosto jakaa alueen maaruudut kohteille: kun kohde on valettu, sen ruudut muuttuvat betoniksi. */
(function(){
'use strict';
const K=G.KARTTA,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),KA={alue:0,pallo:false,valussa:false,c:null};window.KA=KA;
let S=null,kohteet=[],oma=null,sade=0,asema=-1,nousut=[],kuvat={},kt=0,pomppu={};
KA.kohteet=()=>kohteet;
KA.alusta=(c,ilm)=>{KA.c=c;G.TYO.alusta(c,ilm);K.koko()};
KA.koko=()=>{if(KA.valussa)return;K.koko()};
const kuva=i=>{let k=kuvat[i];if(!k){k=kuvat[i]=new Image();k.src='kuvat/'+i+'.webp'}return k.complete&&k.naturalWidth?k:null};KA.kuva=i=>'kuvat/'+i+'.webp';

/* ---- alueen jako: kohteiden paikat kauas toisistaan, jokainen ruutu lähimmälle kohteelle ---- */
const jaot={};
function jako(a){if(jaot[a])return jaot[a];const A=T.ALUEET[a],n=K.n(),maa=[],vap=[],rn=T.siemen('kartta'+A.n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(K.maa(i,j)){const m=K.maasto(i,j);if(m===5)continue;maa.push([i,j,m]);if(m!==3&&m!==4&&!K.maamerkki(i,j)&&!K.maamerkki(i,j+1))vap.push([i,j])}
 const k=(n-1)/2,et=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 /* asema keskelle, sitten kohteet: aina se ruutu, joka on kauimpana jo valituista */
 const as=vap.slice().sort((p,q)=>Math.hypot(p[0]-k,p[1]-k)-Math.hypot(q[0]-k,q[1]-k))[0];let ko=[],pd=-1;
 for(let y=0;y<60;y++){const l=[vap[rn()*vap.length|0]];while(l.length<A.lkm){let b=null,bd=-1;for(const p of vap){const d=Math.min(et(p,as)*.9,...l.map(q=>et(p,q)))+rn()*.4;if(d>bd){bd=d;b=p}}l.push(b)}
  let m=99;l.forEach((p,i)=>{m=Math.min(m,et(p,as)*.95);for(let j=0;j<i;j++)m=Math.min(m,et(p,l[j]))});if(m>pd){pd=m;ko=l}}
 /* järjestys: aseman läheltä alkaen aina lähimpään seuraavaan, jotta betoni leviää yhtenäisesti */
 const jar=[];let nyt=as;while(ko.length){ko.sort((p,q)=>et(p,nyt)-et(q,nyt));nyt=ko.shift();jar.push(nyt)}
 const o={n,as:as[1]*n+as[0],p:jar,ruudut:jar.map(()=>[]),om:new Map()};
 for(const[i,j,m]of maa){let b=0,bd=99;jar.forEach((q,x)=>{const d=et([i,j],q)+(T.siemen(a+'|'+i+'|'+j+'|'+x)()-.5)*.5;if(d<bd){bd=d;b=x}});o.om.set(j*n+i,b);if(m!==3)o.ruudut[b].push(j*n+i)}
 o.ruudut.forEach((r,x)=>{const q=jar[x];r.sort((p,s)=>et([p%n,p/n|0],q)-et([s%n,s/n|0],q))});return jaot[a]=o}
/* alueen ruudut betonina: kokonaan valetut kohteet ja osa nousevasta kohteesta */
function ruudut(a,osat){const o=jako(a),d=[],A=T.ALUEET[a];for(let j=0;j<A.lkm;j++){const f=osat&&osat[j]!==undefined?osat[j]:S.k[A.alku+j].l?1:0,r=o.ruudut[j];for(let x=0;x<Math.ceil(r.length*f);x++)d[r[x]]=1}return d}
let tilaAvain='';
function tila(pakko){const a=KA.alue,A=T.ALUEET[a];if(KA.pallo){const cont={},osuus={};T.ALUEET.forEach((B,b)=>{if(B.pl!==KA.pl||!B.pl&&b<3)return;if(T.alueValmis(S,b))cont[B.sc]=1;else if(S.jarj&&S.jarj.includes(b))osuus[B.sc]=Math.max(.001,T.alueTehty(S,b)/B.lkm)});K.osuus=osuus;K.tila({done:[],plants:[],act:[],cont});return}
 const o=jako(a),osat={};for(const u of nousut)osat[u.j]=Math.min(1,u.t/u.T);const s=T.seuraava(S),on=s!==null&&T.KOHTEET[s].a===a&&!nousut.length,h=on?T.hinta(S,s):1,p=on?(S.k[s].m||!h?1:cl(S.eur/h,0,1)):0,av=a+'|'+S.k.slice(A.alku,A.alku+A.lkm).map(k=>k.l?1:0).join('')+'|'+nousut.map(u=>u.j+':'+(osat[u.j]*6|0)).join()+'|'+(on?s+':'+(p*12|0):'');
 if(av===tilaAvain&&!pakko)return;tilaAvain=av;const act=[];if(on){const q=o.p[T.KOHTEET[s].j];act.push({k:q[1]*o.n+q[0],p:.12+p*.88})}
 K.tila({done:ruudut(a,osat),plants:[o.as],act})}
KA.nayta=function(a,S0){S=S0||S;KA.alue=a;KA.pallo=false;const A=T.ALUEET[a];KA.pl=A.pl;K.alue(A.pl,A.sc);K.koko();nousut=[];tilaAvain='';kohteet=[];const o=jako(a);for(let j=0;j<A.lkm;j++)kohteet.push({i:A.alku+j,j,p:o.p[j]});
 K.MZ.k='';tila(1);for(let j=0;j<A.lkm;j++)if(S.k[A.alku+j].l)kuva(A.alku+j)};
KA.naytaPallo=function(pl,S0,valittu,alku){S=S0||S;K.alkukuva=alku;KA.pallo=true;KA.pl=pl;K.alue(pl,pl?0:3);K.koko();tila(1);if(valittu!=null)K.valitse(valittu);else G.pxHub.tilt=12};
KA.paivita=()=>tila(1);
/* ruudun (kohteen) paikka näytöllä */
KA.ruutu=j=>{const o=kohteet[j];return o?K.piste(o.p[0],o.p[1]):{x:innerWidth/2,y:innerHeight/2}};
KA.kohdeKohdassa=(x,y)=>{const[i,j]=K.kohta(x,y),o=jako(KA.alue);let b=-1,bd=.95;kohteet.forEach((k,n)=>{const q=K.piste(k.p[0],k.p[1]),d=Math.hypot(q.x-x,q.y-y)/Math.max(44,K.ruutu);if(d<bd){bd=d;b=n}});if(b>=0)return b;const v=o.om.get(j*o.n+i);return v===undefined?-1:v};
KA.maamerkkiKohdassa=(x,y)=>{const[i,j]=K.kohta(x,y);return K.maamerkki(i,j)||K.maamerkki(i,j+1)};
/* maamerkit, joiden ympäristö on valettu: niistä saa kortin */
KA.kortit=function(a){const A=T.ALUEET[a],o=jako(a);return K.maamerkit().filter(m=>{const c=Math.min(o.n-1,Math.round((m.b[0]+m.b[2])/2)),r=Math.min(o.n-1,Math.round((m.b[1]+m.b[3])/2));let b=o.om.get(r*o.n+c);if(b===undefined){let bd=99;o.p.forEach((q,x)=>{const d=Math.hypot(q[0]-c,q[1]-r);if(d<bd){bd=d;b=x}})}return S.k[A.alku+b].l>0}).map(m=>m.n)};
/* uusi kohde: betoni leviää ruutu kerrallaan, sitten kuva ponnahtaa esiin */
KA.nousu=(j,valmis)=>{kuva(KA.kohteet()[j].i);const n=jako(KA.alue).ruudut[j].length;nousut.push({j,t:0,T:Math.min(1.5,.5+n*.07),valmis,n:0})};
KA.pomppaa=j=>{pomppu[j]=0};

/* ---- kohteiden pikkukuvat kartalla ---- */
K.lisa=(spr,k)=>{if(KA.pallo||!S)return;const mCs=K.mCs,mPad=K.mPad;for(const o of kohteet){const st=S.k[o.i];if(!st.l||nousut.some(u=>u.j===o.j))continue;const im=kuva(o.i);if(!im)continue;let f=1;if(pomppu[o.j]!==undefined){const t=pomppu[o.j];f=t<.45?1+Math.sin(t/.45*Math.PI)*.28:1}
  const w=Math.round(cl(mCs*1.5,42*K.det/K.MZ.z**.4,mCs*2.1)*f),x=Math.round(mPad+(o.p[0]+.5)*mCs),y=Math.round(mPad+(o.p[1]+.5)*mCs),b=Math.max(2,Math.round(w*.045));
  spr.push({y:y+w*.3,d(){const g=KA.g,X=x-(w>>1),Y=y-(w>>1);g.fillStyle='rgba(40,26,20,.35)';g.fillRect(X+b,Y+b*2,w,w);g.fillStyle='#2b1d1a';g.fillRect(X-b,Y-b,w+b*2,w+b*2);g.fillStyle=st.t>2?'#ffc21a':'#f4e6c4';g.fillRect(X,Y,w,w);g.fillStyle=KA.pl?'#8e9096':'#7aa04e';g.fillRect(X+b,Y+b,w-b*2,w-b*2);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,X+b,Y+b,w-b*2,w-b*2);g.imageSmoothingEnabled=false;
   /* tähdet kuvan alareunassa */const r=Math.max(2,Math.round(w*.075));for(let q=0;q<3;q++)G.pxStarI(g,x+(q-1)*r*2.9,Y+w-b,r,q<st.t?'#ffc21a':'#6a5648')}})}};

/* ---- kosketus ---- */
KA.siirra=(dx,dy)=>{const z=K.MZ;if(z.z>1.01){z.to=null;z.x+=dx;z.y+=dy;z.clamp()}};
KA.nipista=(f,x,y)=>{const z=K.MZ;z.to=null;z.at(z.z*f,x,y)};
KA.zoomaa=d=>K.MZ.step(d);KA.zoomit=()=>({max:KA.pallo?1:K.MZ.max(),z:K.MZ.to?K.MZ.to.z:K.MZ.z});

KA.piirra=function(dt){if(!S)return;KA.g=KA.g||KA.c.getContext('2d');kt+=dt;for(const j in pomppu)if((pomppu[j]+=dt)>.5)delete pomppu[j];
 for(const u of nousut){u.t+=dt;const o=jako(KA.alue),r=o.ruudut[u.j],n=Math.ceil(r.length*Math.min(1,u.t/u.T));while(u.n<n){const k=r[u.n++];K.kipina(k%o.n,k/o.n|0);KA.pala&&KA.pala(u.n)}if(u.t>=u.T+.1){u.ok=1;pomppu[u.j]=0}}
 const v=nousut.filter(u=>u.ok);nousut=nousut.filter(u=>!u.ok);if(!KA.pallo)tila();K.piirra();for(const u of v)u.valmis&&u.valmis()};
})();
