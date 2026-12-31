/* Betonisaari pikselityylillä: maailma ylhäältä. Sama rajapinta (W) kuin 3D-version saari.js:ssä.
   1 taidepikseli = 1 CSS-pikseli, saaren yksikkö = 12 pikseliä. Maa lasketaan kerran, muu piirretään syvyysjärjestyksessä. */
(function(){
'use strict';
const U=12,TAU=Math.PI*2,MW=62*U,MH=104*U,CX=MW/2,CY=MH/2,hs=G.pxHs,H=G.pxH,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const RUOHO=['#3f7a3a','#4f8f3e','#62a447','#78b84e','#94cc5e'],HIEKKA=['#a88454','#bc9862','#cfab70','#dcbc80'];
const TEEMA=[
 {maa:RUOHO,ranta:['#cfab70','#dcbc80','#e8cc92'],sora:HIEKKA,tie:['#b08a58','#bc9862','#c8a46a'],viiva:'#e8d8ac',reuna:'#94744a',vesi:['#8fd8d0','#54b4c4','#2f8fb4','#216f9c'],puu:['34|0','28|0','32|1'],env:{k:'grass',g:'#5d8a3a',rg:null}},
 {maa:['#4a7a42','#5a8d4a','#6c9e54','#80b05e','#98c26e'],ranta:['#a8a294','#b8b2a4','#c8c2b4'],sora:['#8a8478','#9a9488','#aaa498','#bab4a8'],tie:['#4e545a','#565c62','#5e646a'],viiva:'#f0ece0',reuna:'#b8b2a4',vesi:['#8fd0d0','#4aa4c0','#2a7ca8','#1f6290'],puu:['32|0','26|0'],env:{k:'yard',g:'#8d9094',rg:null}},
 {maa:['#a88e54','#b89e60','#c8ae6e','#d4bc7c','#e0ca8c'],ranta:['#dcbc80','#e8cc92','#f2dca6'],sora:['#b08a58','#c49c66','#d4ae76','#e2c28a'],tie:['#5e6266','#666a6e','#6e7276'],viiva:'#ffd24a',reuna:'#8d7a54',vesi:['#96e0cc','#48b8b4','#2488a0','#1a6688'],puu:['P','P','26|0'],env:{k:'dry',g:'#b8a050',rg:null}},
 {maa:['#b8cce0','#ccdcea','#dfeaf3','#ecf3f9','#fafdff'],ranta:['#a8c0d6','#b8cede','#c8dae8'],sora:['#b4c4d2','#c2d0dc','#d0dce6','#dce6ee'],tie:['#8d9cac','#98a6b4','#a4b2be'],viiva:'#f2a03c',reuna:'#d8e4ee',vesi:['#a8d4e4','#6aa4c4','#3f78a4','#2c5c8a'],puu:['34|1','28|1','38|1'],env:{k:'ice',g:'#dce8f0',rg:'AN'}},
 {maa:['#6e707e','#7e808e','#8e909e','#9c9eac','#acaebc'],ranta:['#7e808e','#8e909e','#9c9eac'],sora:['#7a7c8a','#868896','#9294a2','#9ea0ae'],tie:['#5c5e6c','#646674','#6c6e7c'],viiva:'#ffc21a',reuna:'#a4a6b4',vesi:null,puu:[],env:{k:'moon',g:'#8e9096',rg:null}}];
const W={TEEMA};window.W=W;
const ZA=[25.2,12.6,0,-12.6,-25.2],tieX=(z,s)=>1.5*Math.sin(z*.085+s*1.7);W.tieX=tieX;
W.paikka=(s,i)=>{const r=i>=8?0:1+(i>>1),v=i===8?-1:i===9?1:(i%2?1:-1),z=ZA[r];return{x:tieX(z,s)+v*6.5,z}};
const kohina=(x,y)=>G.pxVn(x,y,1,61),sd=(x,z,s)=>{const cz=cl(z,-28,28),dx=x-tieX(cz,s),dz=z-cz;return Math.hypot(dx,dz)-(15+2.6*(kohina(z*.11+s*9,x*.05+3)-.5)*2+(kohina(x*.35,z*.35+s)-.5)*2)};
let g=null,kangas=null;
W.alusta=c=>{kangas=c;W.c=c;g=c.getContext('2d',{alpha:false});W.kam={x:0,z:20,d:100,tx:0,tz:20,td:100,e:0,te:0};W.koko()};W.dpr=1;
W.koko=()=>{W.w=window.innerWidth;W.h=window.innerHeight;kangas.width=W.w;kangas.height=W.h;valo=null;if(window.VALU)VALU.koko()};

/* ---- Kamera: kokonaiset suurennokset pitävät pikselit terävinä ---- */
const zoomi=d=>{const z=100/d;return z<.75?.5:z<1.6?1:z<2.6?2:3};let nipT=0,edTd=0;
W.sovita=w=>{const z=Math.min(W.w/w,W.h/w*1.05)/U;return 100/zoomi(100/z)};
W.kohti=(x,z,d,e,heti)=>{const k=W.kam;k.tx=x;k.tz=z;if(d)k.td=100/zoomi(d);edTd=k.td;if(heti){k.x=x;k.z=z;k.d=k.td}W.rajaa()};
W.rajaa=()=>{const k=W.kam;k.tz=cl(k.tz,-32,31);k.tx=cl(k.tx,-11,11);k.td=cl(k.td,33,170);if(Math.abs(k.td-edTd)>.5){nipT=.25;edTd=k.td;k.d=k.td}};
const S=()=>U*100/W.kam.d;
W.maaPiste=(sx,sy,y)=>{if(window.VALU&&VALU.v)return VALU.maaPiste(sx,sy);const s=S();return{x:W.kam.x+(sx-W.w/2)/s,z:W.kam.z+(sy-W.h/2)/s+(y||0)}};
W.ruutu=(x,y,z)=>{if(window.VALU&&VALU.v)return VALU.ruutu(x,y,z);const s=S();return{x:W.w/2+(x-W.kam.x)*s,y:W.h/2+(z-y-W.kam.z)*s}};

/* ---- Maan laskenta ---- */
const nA=G.pxVnM(9,5,64),nB=G.pxVnM(3,6,256),nC=G.pxVnM(7,1,128),nD=G.pxVnM(26,8,40);
function teeMaa(s){const T0=TEEMA[s],P=G.pxBuf(MW,MH),d=P.d,Q=4,gw=MW/Q+2,gh=MH/Q+2,F=new Float32Array(gw*gh),kuu=s===4,A=T0.maa.map(H),R=T0.ranta.map(H),V=T0.vesi&&T0.vesi.map(H),TI=T0.tie.map(H),RE=H(T0.reuna),VI=H(T0.viiva);
 for(let j=0;j<gh;j++)for(let i=0;i<gw;i++)F[j*gw+i]=sd((i*Q-CX)/U,(j*Q-CY)/U,s);
 const E=(X,Y)=>{const i=X/Q|0,j=Y/Q|0,u=X/Q-i,v=Y/Q-j,k=j*gw+i;return(F[k]*(1-u)+F[k+1]*u)*(1-v)+(F[k+gw]*(1-u)+F[k+gw+1]*u)*v};
 const rnta=s===1?.9:s===3?1.4:2.3;
 for(let Y=0;Y<MH;Y++){const z=(Y-CY)/U,cx=CX+tieX(z,s)*U;for(let X=0;X<MW;X++){const a=nA(X-CX,Y-CY),b=nB(X-CX,Y-CY),e=E(X,Y)+(b-.5)*.22,o=(Y*MW+X)*4;let c,al=255;
  if(e<0){const q=e+rnta+(a-.5)*1.3;
   if(q<0){c=A[cl((a*.6+b*.4)*5.2-.3+(nD(X-CX,Y-CY)-.5)*1.4|0,0,4)];if(q>-.16)c=G.pxH(T0.maa[0])}
   else c=R[cl((nC(X-CX,Y-CY)*.6+b*.5)*3|0,0,2)];
   if(e>-.35&&!kuu)c=[c[0]*.84,c[1]*.82,c[2]*.8];
   if(kuu&&e>-.4)c=A[4]}
  else if(kuu){/* saaren kallioreuna eteläpuolella, sitten avaruus */const n=a*.5+b*.5;if(e<1.9+n*1.6){const k=(1-e/4.2)*(.5+n*.5);c=[70*k+16,72*k+16,92*k+24]}else{const h=hs(X,Y,17);c=h>.9985?[250,250,255]:h>.996?[140,150,200]:[9+a*7,10+a*7,24+a*12]}}
  else{/* vesi vyöhykkeinä: vaahto, matala, syvenevä. Ulompana näkyy liikkuva merikuvio läpi */const w=e+(a-.5)*1.1;
   if(e<.22+(b-.5)*.2)c=[240,250,248];else if(w<1.5)c=V[0];else if(w<3.4+(b-.5)*.5)c=V[1];else if(w<6.2+(b-.5)*.8)c=V[2];else{c=V[3];al=0}
   if(al&&s===3&&w>2.4&&nD(X*1.4,Y*1.9)>.66)c=nD(X*1.4,Y*1.9)>.69?[236,244,250]:[170,196,216]}
  /* tie */
  if(e<-1){const rz=Math.abs(z)>29.5-.01?Math.hypot((X-CX)/U-tieX(Math.sign(z)*29.5,s),z-Math.sign(z)*29.5):9,t=Math.abs(X-cx),pr=(b-.5)*(s===0?3:.6),on=Math.abs(z)<=29.5&&t<13+pr||rz<2.45+pr/U,re=Math.abs(z)<=29.5&&t<16+pr||rz<2.75+pr/U||Math.abs(Math.abs(z)-29.5)<2.7&&Math.hypot((X-CX)/U-tieX(Math.sign(z)*29.5,s),Math.abs(z)-29.5)<2.75;
   const ym=Math.hypot((X-CX)/U-tieX(Math.sign(z)*29.5,s),Math.abs(z)-29.5)<2.45+pr/U;
   if(on||ym){c=TI[cl((a*.5+b*.6)*3|0,0,2)];if(s===0&&Math.abs(t-6)<2)c=[c[0]*.9,c[1]*.89,c[2]*.87];if(t<1&&((Y/9|0)%2)&&Math.abs(z)<28&&s!==0)c=VI}
   else if(re)c=RE}
  d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=al}}
 return P}
/* tontti: soraa rosoisella reunalla */
const tontit={};function tontti(s){if(tontit[s])return tontit[s];const w=128,h=122,P=G.pxBuf(w,h),SA=TEEMA[s].sora.map(H);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=Math.abs(x-w/2)/56,v=Math.abs(y-h/2)/53,q=Math.pow(Math.pow(u,5)+Math.pow(v,5),.2)+(G.pxVn(x,y,8,4)-.5)*.13;if(q>1.02)continue;const n=G.pxVn(x,y,7,1)*.7+G.pxVn(x,y,2.5,2)*.3,k=q>.985?.86:1,c=SA[cl(n*4.2|0,0,3)];P.px(x,y,[c[0]*k,c[1]*k,c[2]*k])}return tontit[s]=P.flush()}
/* merikuvio: neljä vaihetta 128 pikselin laattana */
const meret={};function meri(s){if(meret[s])return meret[s];const V=TEEMA[s].vesi.map(H),o=[];const N=(x,y,q,k)=>{const f=(a,b)=>G.pxVn(a,b,q,k),u=x/128,v=y/128;return(f(x,y)*(1-u)+f(x-128,y)*u)*(1-v)+(f(x,y-128)*(1-u)+f(x-128,y-128)*u)*v};const a=[],b=[];for(let i=0;i<16384;i++){const x=i&127,y=i>>7;a.push(N(x,y*1,13,71));b.push(N(x,y,17,72))}
 for(let f=0;f<6;f++){const P=G.pxBuf(128,128),dx=Math.round(f/6*128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const p=a[y<<7|(x+dx)&127],q=b[y<<7|(x-dx+256)&127],r=Math.abs(p-q),c=V[3],k=r<.016?1.32:r<.035?1.12:p+q<.62?.93:1;P.px(x,y,[Math.min(255,c[0]*k+(k>1.3?14:0)),Math.min(255,c[1]*k),Math.min(255,c[2]*k)])}o.push(P.flush())}return meret[s]=o}
const puuKuva=(q,s)=>q==='P'?'palmu':'puu|'+q+(s===3?'|AN':'');
/* vuoret, kaupunki ja dyynit pohjoispäähän */
function maisema(s){const w=300,h=70,B=G.m3New(w,h,30,110,20);B.M.fill(65535);B.C0=B.C.slice();B.M0=B.M.slice();const K=G.m3Kit(B);
 if(s===3||s===2){const L=s===3?[[70,40,50,84],[150,34,62,104],[232,40,48,78]]:[[76,44,46,40],[150,40,56,54],[226,44,44,38]];for(const[x,y,r,ht]of L)B.form(x-r,y-r*.62,r*2,r*1.24,(a,b,X,Y)=>{const u=a/r-1,v=b/(r*.62)-1,n=G.pxVn(X,Y,11,3),q=Math.hypot(u,v)+(n-.5)*.24+Math.abs(Math.sin(Math.atan2(v,u)*4))*.06;if(q>1)return null;const z=ht*Math.pow(1-q,1.15),sn=s===3?z>ht*(.34+n*.18):0;return[z,sn?[238+n*16,244+n*10,252]:s===3?[118+n*36,128+n*34,150+n*30]:[176+n*36,142+n*30,96+n*26]]},()=>s===3?[110,120,140]:[160,128,88])}
 if(s===1){for(let i=0;i<9;i++){const x=22+i*28,hh=26+hs(i,2,3)*54;hs(i,1,3)>.5?K.torni(x,20+(i%2)*10,20,18,hh,['#5a8aa8','#6a9a9a','#7a8ab0'][i%3]):K.kerros(x,18+(i%2)*12,22,18,hh*.8,['#d8c4a0','#c89a78','#d8d4c8'][i%3])}}
 const c=G.m3Shot(B);return{im:c.talot,sh:c.maa,ox:30+w/2,oy:110+h}}
let maa=null,puut=[],pohja=null,maaKuva=[],vaahto=null;const muisti=[];
W.lataaSaari=function(s,S0){W.saari=s;W.S=S0;W.kohteet=[];savut=[];const T0=TEEMA[s],kuu=s===4,rn=T.siemen('saari'+s);
 if(!muisti[s]){const P=teeMaa(s),puu=[],vapaa=(x,z,r)=>{if(Math.abs(x-tieX(z,s))<1.7+r&&Math.abs(z)<33)return false;for(let i=0;i<10;i++){const q=W.paikka(s,i);if(Math.abs(x-q.x)<5+r&&z>q.z-5.2-r*2&&z<q.z+4.6+r*3)return false}return true};
  for(let i=0;i<420;i++){const x=(rn()-.5)*38,z=(rn()-.5)*82;if(sd(x,z,s)>-2.6||!vapaa(x,z,-.4))continue;const X=CX+x*U|0,Y=CY+z*U|0;
   if(kuu){if(i%5===0){const r=3+hs(i,1,2)*8|0;P.ellShade(X,Y,r,r*.6|0,.8);P.ellShade(X+1,Y+1,r-2,Math.max(1,r*.6-2|0),1.16)}else if(i%5===1){P.ellShade(X+1,Y+1,2,1,.7);P.px(X,Y,'#c0c2d0');P.px(X+1,Y,'#a4a6b4')}continue}
   if(s<2&&i%4===0){const c=['#fff6c8','#f6d34a','#f4a6c8','#ffffff'][i/4%4|0];for(let j=0;j<4;j++){const a=X+(hs(i,j,1)-.5)*12|0,b=Y+(hs(i,j,2)-.5)*8|0;P.px(a,b,c);P.px(a+1,b,c);P.px(a,b+1,T0.maa[0])}}
   else if(s===3){P.shade(X,Y,.9);P.shade(X+1,Y,.9)}else{const t=s===2?['#8a9a4a','#6a7a38']:['#a8dc6a','#4f8f3e'];P.px(X,Y,t[0]);P.px(X-1,Y+1,t[1]);P.px(X+1,Y+1,t[1]);P.px(X,Y+1,t[1])}}
  const c=P.flush(),x2=c.getContext('2d');
  for(let i=0,n=0;i<2600&&n<(kuu?0:s===1?74:105);i++){const x=(rn()-.5)*36,z=(rn()-.5)*82;if(sd(x,z,s)>-2.6||!vapaa(x,z,.5)||(s===1||s===2||s===3)&&z<-32||puu.some(p=>Math.abs(p.x-x)<1.5&&Math.abs(p.z-z)<1.1))continue;n++;const q=rn()<.16&&s<3?'pensas':puuKuva(T0.puu[rn()*T0.puu.length|0],s);puu.push({x,z,q})}
  if(!kuu)for(let i=0;i<7;i++)puu.push({x:tieX(-27+i*9,s)-1.75,z:-27+i*9,q:'mini|.62|lamppu'});
  if(s===2||s===4)for(let i=0,n=0;i<300&&n<16;i++){const x=(rn()-.5)*34,z=(rn()-.5)*80;if(sd(x,z,s)>-2.4||!vapaa(x,z,.4))continue;n++;puu.push({x,z,q:kuu?'mini|.8|kivi|#9a9cab':n%3?'mini|.8|kivi|#b09468':'mini|.8|kaktus'})}
  puu.sort((a,b)=>a.z-b.z);for(const p of puu){const e=G.m3Esine(p.q);p.e=e;p.X=Math.round(CX+p.x*U-34-e.w/2);p.Y=Math.round(CY+p.z*U-34-e.h);if(e.sh)x2.drawImage(e.sh,p.X,p.Y)}
  let ma=null;if(s>0&&!kuu){ma=maisema(s);ma.X=Math.round(CX+tieX(-28,s)*U-ma.ox);ma.Y=Math.round(CY-34.4*U-ma.oy+24);x2.drawImage(ma.sh,ma.X,ma.Y)}
  /* vaahtorengas hengittää */
  let va=null;if(!kuu){const F=G.pxBuf(MW,MH);for(let Y=0;Y<MH;Y++)for(let X=0;X<MW;X++){const e=sd((X-CX)/U,(Y-CY)/U,s);if(e<.2||e>2.2)continue;const w=e+(G.pxVn(X,Y,9,33)-.5)*.9;if(w>1.15&&w<1.3&&G.pxVn(X,Y,5,34)>.36)F.px(X,Y,'#e8f8f6')}va=F.flush()}
  muisti[s]={c,puu,ma,va}}
 const m=muisti[s];maa=m.c;puut=m.puu;pohja=m.ma;vaahto=m.va;for(let i=0;i<9;i++)W.paivitaKohde(i);teeLiikenne(s)};

W.paivitaKohde=function(i,nousu){const s=W.saari,q=W.paikka(s,i),o=W.kohteet[i]||(W.kohteet[i]={g:{position:{x:q.x,y:0,z:q.z}}}),gi=s*8+i,st=i===8?null:W.S.k[gi];o.nousu=null;o.r=null;o.i=i;if(i===8)o.tila='keikka';else if(st.l){o.tila='valmis';o.r=M.tee(gi);if(nousu)o.nousu={t:0}}else o.tila=T.seuraava(W.S)===gi?'seuraava':'tyhja';return o};

/* ---- Liikenne ---- */
const VARIT=['#d9412b','#3a7ac8','#f2b41c','#3fae4a','#e8e2d0','#7a5ac8'];let liike=[];
function ukkeli(x,y,c,h,f,suunta){const s=G.pxR;g.fillStyle='rgba(40,28,54,.3)';g.fillRect(x-3,y-1,7,2);const a=f&1;s(g,x-2,y-4,2,a?4:3,'#3a4660');s(g,x+1,y-4,2,a?3:4,'#2e3850');s(g,x-3,y-9,7,5,c);s(g,x-3,y-9,1,5,G.pxDrk(c,.35));s(g,x+3,y-9,1,5,G.pxDrk(c,.35));s(g,x-2,y-13,5,4,'#e8b48c');s(g,x-2,y-14,5,suunta<0?4:2,h);if(suunta>=0){s(g,x-1,y-11,1,1,'#2a1a22');s(g,x+2,y-11,1,1,'#2a1a22')}}
const pienet={};const pieni=(q,z)=>{const k=q+z;if(pienet[k])return pienet[k];const e=M.esine(q),c=G.pxCanvas(Math.round(e.width*z),Math.round(e.height*z)),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(e,0,0,c.width,c.height);return pienet[k]=c};
function teeLiikenne(s){const n=W.S.k.slice(s*8,s*8+8).filter(k=>k.l).length,rn=T.siemen('liik'+s);liike=[];
 const kierto=u=>{const L=58,R=1.55,K=Math.PI*R,Y=2*L+2*K;let d=((u%Y)+Y)%Y;const f=.56;if(d<L){const z=29-d;return[tieX(z,s)+f,z]}d-=L;if(d<K){const a=d/K*Math.PI;return[tieX(-29,s)+Math.cos(a)*(f+(R-f)*Math.sin(a)),-29-Math.sin(a)*R]}d-=K;if(d<L){const z=-29+d;return[tieX(z,s)-f,z]}d-=L;const a=d/K*Math.PI;return[tieX(29,s)-Math.cos(a)*(f+(R-f)*Math.sin(a)),29+Math.sin(a)*R]};
 for(let i=0;i<1+Math.ceil(n*.6);i++){let u=i*21+rn()*8;const v=2+rn()*.9,c=VARIT[i%6],o={t:'a'};liike.push(o);o.f=dt=>{u+=v*dt;const p=kierto(u),q=kierto(u+.3),dx=q[0]-p[0],dz=q[1]-p[1];o.x=p[0];o.z=p[1]+.7;if(s===4){o.im=pieni('monkija|'+c,.5);o.fl=dx<0;return}const e=Math.abs(dx)>Math.abs(dz)*1.3?G.m3Esine(`mini|.82|autoh|${c}|${dx<0?1:''}`):G.m3Esine(`mini|.82|${s===1&&i%3===2?'taksi|'+(dz<0?1:''):'auto|'+c+'|'+(dz<0?1:'')}`);o.e=e}}
 for(let i=0;i<2+Math.min(8,n+1);i++){const c=['#c6ee2e','#3a7ac8','#d9412b','#f2b41c','#7a5ac8','#e8729a'][i%6],h=['#ffc21a','#5a3a26','#2b2320','#d9b25a'][i%4],sv=rn()<.5?1:-1,v=.6+rn()*.35;let z=-24+rn()*48,d=rn()<.5?1:-1,tauko=0,w=0;const o={t:'u'};liike.push(o);o.f=dt=>{if(tauko>0)tauko-=dt;else{z+=v*d*dt;w+=dt*7;if(Math.abs(z)>27)d*=-1;if(Math.random()<dt*.05)tauko=2+Math.random()*3}o.x=tieX(z,s)+sv*1.6;o.z=z;const hy=s===4?Math.abs(Math.sin(w*.4))*4|0:0;o.p=(X,Y)=>ukkeli(X,Y-hy,s===4?'#e8ecf0':c,s===4?'#58a8d8':h,tauko>0?0:w|0,tauko>0?1:d)}}
 if(s<4)for(let i=0;i<3;i++){const R=20.5+i*3,RZ=45+i*3,v=(i%2?-1:1)*(.02+.008*i);let a=i*2.2+s;const o={t:'v',m:1};liike.push(o);const im=pieni(i===2?'lautta':i?'vene':'purje',i===2?.8:.85);o.f=(dt,t)=>{a+=v*dt;o.x=Math.cos(a)*R;o.z=Math.sin(a)*RZ;o.im=im;o.fl=-Math.sin(a)*v<0;o.dy=Math.sin(t*1.3+i)*1.2;o.va=1}}}
const lokit=[0,1,2,3,4].map(i=>({a:i*.5,R:11+i*1.5,cz:(i%2?-1:1)*12,i}));
function lokki(x,y,f){const c='#ffffff',d='#aab4c4';const w=f?[[-5,0],[-4,-1],[-3,-1],[-2,0],[3,0],[4,-1],[5,-1],[6,0]]:[[-4,-3],[-3,-2],[-2,-1],[3,-1],[4,-2],[5,-3]];for(const[a,b]of w)G.pxR(g,x+a,y+b,1,1,c);G.pxR(g,x-1,y,4,2,c);G.pxR(g,x,y+1,2,1,d);G.pxR(g,x+3,y,1,1,'#f2a01a')}
let pilviK=null;function pilvi(){if(pilviK)return pilviK;const P=G.pxBuf(110,54);for(let y=0;y<54;y++)for(let x=0;x<110;x++){let m=-1;for(const[a,b,r]of[[28,32,17],[50,24,21],[72,30,18],[90,35,12],[14,37,10]]){m=Math.max(m,1-Math.hypot(x-a,(y-b)*1.25)/r)}m+=(G.pxVn(x,y,6,91)-.5)*.3;if(m>0)P.px(x,y,m<.12?'#c4d8e8':y>34?'#dce8f2':'#ffffff')}return pilviK=P.flush()}

/* ---- Hiukkaset yksiköissä, piirto ruudun pikseleinä ---- */
let savut=[],roi=[],savuA=0;W.savu=(x,y,z,k)=>{if(savut.length<70)savut.push({x,y,z,t:0,k:k||1})};
W.roiske=(x,y,z,n,o)=>{o=o||{};for(let i=0;i<n&&roi.length<240;i++){const a=Math.random()*TAU,v=(o.v||1)*(.3+Math.random());roi.push({x,y,z,vx:Math.cos(a)*v,vy:(o.y||1.5)*(.5+Math.random()*.7),vz:Math.sin(a)*v,k:(o.k||.06)*(.6+Math.random()*.8),t:0,T:(o.t||.6)*(.7+Math.random()*.6),g:o.g===undefined?7:o.g,l:o.lat,r:Math.random()*9,c:Array.isArray(o.c)?o.c[Math.random()*o.c.length|0]:o.c||'#8a8c86',m:o.m||0})}};
W.konfetti=(x,z)=>{for(let i=0;i<5;i++)W.roiske(x+(i-2)*1.6,1.5,z+(i%2)*2,32,{v:2.2,y:8,k:.2,t:2.6,g:6,lat:1,c:['#ffc21a','#ff5d3c','#2fb7d8','#5fce5a','#ff7fb0','#ffffff']})};
function hiukkaset(dt,c){savut=savut.filter(s=>(s.t+=dt)<2.6);for(const s of savut){const p=W.ruutu(s.x+s.t*.35,s.y+s.t*1.1,s.z),k=Math.sin(Math.min(1,s.t/2.6)*Math.PI)*(.5+s.t*.5)*s.k*4*Math.max(1,S()/U);c.globalAlpha=.55*(1-s.t/2.6);G.pxDisc(c,Math.round(p.x),Math.round(p.y),k,'#eef0f2')}c.globalAlpha=1;
 roi=roi.filter(r=>(r.t+=dt)<r.T);for(const r of roi){r.vy-=r.g*dt;if(r.l){r.vx*=1-dt*1.5;r.vz*=1-dt*1.5;r.vy=Math.max(r.vy,-1.6)}r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;if(r.y<r.m&&!r.l){r.y=r.m;r.vx=r.vz=0}const p=W.ruutu(r.x,r.y,r.z),k=Math.max(2,Math.min(5,r.k*20)),f=r.l&&((r.r+r.t*7|0)%3===0);G.pxR(c,p.x,p.y,f?1:k,r.l?Math.max(1,k-1):k,r.c)}}

/* ---- Valaistus: lämmin iltapäivän aurinko vasemmalta, viileät reunat ---- */
let valo=null;W.valaise=(c,voima)=>{if(!valo){valo=[];for(const kuu of[0,1]){const v=G.pxCanvas(W.w,W.h),x=v.getContext('2d'),q=x.createRadialGradient(W.w*.3,W.h*.32,40,W.w*.5,W.h*.5,Math.hypot(W.w,W.h)*.62);q.addColorStop(0,kuu?'#ffffff':'#fff6e0');q.addColorStop(.55,kuu?'#dfe4f6':'#fbe6cc');q.addColorStop(1,kuu?'#8c94c0':'#c39ab0');x.fillStyle=q;x.fillRect(0,0,W.w,W.h);valo.push(v)}}c.save();c.globalCompositeOperation='multiply';c.globalAlpha=voima;c.drawImage(valo[W.saari===4||W.saari===3?1:0],0,0);c.restore()};

/* ---- Piirto ---- */
let aika=0,hav=0,edV=false;
W.piirra=function(dt){aika+=dt;const t=aika,k=W.kam,v=!!(window.VALU&&VALU.v);if(v!==edV){edV=v;hav=1}g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 if(nipT>0){nipT-=dt;if(nipT<=0){k.td=100/zoomi(k.td);edTd=k.td}}const l=1-Math.exp(-dt*6);k.x+=(k.tx-k.x)*l;k.z+=(k.tz-k.z)*l;k.d+=(k.td-k.d)*l;if(Math.abs(k.d-k.td)<.6)k.d=k.td;
 if(v){VALU.piirra(g,dt);hiukkaset(dt,g)}else kartta(dt,t);
 if(hav>0){g.globalAlpha=Math.min(1,hav);g.fillStyle='#1c1420';g.fillRect(0,0,W.w,W.h);g.globalAlpha=1;hav-=dt*3}};
function kartta(dt,t){const s=W.saari,z=100/W.kam.d,T0=TEEMA[s],k=W.kam,ta=W.tarina||0;W.tarina=Math.max(0,ta-dt*2.2);
 const w=W.w/z,h=W.h/z,x0=Math.round(CX+k.x*U-w/2+(ta?Math.sin(t*70)*ta*2:0)),y0=Math.round(CY+k.z*U-h/2);g.save();g.scale(z,z);g.translate(-x0,-y0);
 if(T0.vesi){const m=meri(s)[(t*2.2|0)%6];for(let y=Math.floor(y0/128)*128;y<y0+h;y+=128)for(let x=Math.floor(x0/128)*128;x<x0+w;x+=128)g.drawImage(m,x,y)}else{g.fillStyle='#0c0d1c';g.fillRect(x0,y0,w+1,h+1);maapallo(t)}
 g.drawImage(maa,0,0);if(vaahto){g.globalAlpha=.35+.35*Math.sin(t*.9);g.drawImage(vaahto,0,0);g.globalAlpha=1}
 const L=[],X=x=>Math.round(CX+x*U),Y=q=>Math.round(CY+q*U),nakyy=(a,b,c,d)=>a<x0+w&&a+c>x0&&b<y0+h&&b+d>y0;
 for(const o of W.kohteet){const q=o.g.position,cx=X(q.x),cy=Y(q.z);if(!nakyy(cx-110,cy-170,260,260))continue;const tt=tontti(s);
  if(o.tila==='tyhja'){for(const[a,b]of[[-40,-34],[40,-34],[40,34],[-40,34]]){G.pxR(g,cx+a-1,cy+b-1,4,2,'rgba(40,28,54,.3)');G.pxR(g,cx+a-1,cy+b-9,3,9,'#7a4e2c');G.pxR(g,cx+a-1,cy+b-9,2,9,'#c98f5a');G.pxR(g,cx+a-1,cy+b-10,3,3,'#ff5a3c')}continue}
  g.drawImage(tt,cx-64,cy-61);
  if(o.tila==='seuraava'){const P=M.MUODOT[T.KOHTEET[s*8+o.i].f],A=Math.sin(t*3)*.25+.75;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*U);for(let j=0;j<n;j++)if((j/5|0)%2===0||P.length>20)G.pxR(g,cx+(a[0]+(b[0]-a[0])*j/n)*U,cy+(a[1]+(b[1]-a[1])*j/n)*U,2,2,j%2?'#ffffff':'#fff6d8')}
   const e=G.m3Esine('mini|.8|aita|110');g.drawImage(e.sh,cx-44-34,cy-46-34-e.h+6);g.drawImage(e.im,cx-44-34,cy-46-34-e.h+6);for(const a of[-50,50])kartio(cx+a,cy+48);g.globalAlpha=1}
  else if(o.tila==='keikka'){const m=M.tee('keikka');g.drawImage(m.sh,cx-m.cx,cy-m.cy);L.push([cy+20,()=>g.drawImage(m.im,cx-m.cx,cy-m.cy)]);for(const[a,b]of[[-48,-42],[48,-42],[48,44],[-48,44]])kartio(cx+a,cy+b)}
  else if(o.r){const m=o.r,n=o.nousu;let u=1;if(n){n.t+=dt/2.1;u=Math.min(1,n.t);if(Math.random()<dt*24)W.roiske(q.x+(Math.random()-.5)*7,.2,q.z+(Math.random()-.5)*7,2,{c:T0.sora,k:.2,y:1.2,v:1.4})}
   const e=n?1-Math.pow(1-u,2):1;g.globalAlpha=e;g.drawImage(m.sh,cx-m.cx,cy-m.cy);g.globalAlpha=1;
   L.push([cy+38,()=>{const H0=m.im.height,ala=m.cy+58,yk=n?Math.round(ala-(ala-m.yla)*e):0,hy=n&&u>.86?Math.round(Math.sin((u-.86)/.14*Math.PI)*-5):0;g.drawImage(m.im,0,yk,m.im.width,H0-yk,cx-m.cx,cy-m.cy+yk+hy,m.im.width,H0-yk);
    if(n&&u<1){/* rakennustelineen reuna nousee mukana */const yy=cy-m.cy+yk;G.pxR(g,cx-52,yy-1,104,3,'#5a3418');G.pxR(g,cx-52,yy-1,104,2,(t*8|0)%2?'#ffd24a':'#f2a01a');for(const a of[-52,-18,17,50])G.pxR(g,cx+a,yy,2,Math.max(0,cy+40-yy),'#c98f5a')}
    else elava(m,cx,cy,t)}]);if(n&&n.t>=1.08){const f=n.valmis;o.nousu=null;f&&f()}}}
 {const q=W.paikka(s,9),cx=X(q.x),cy=Y(q.z),m=M.tee('konttori');g.drawImage(tontti(s),cx-64,cy-61);g.drawImage(m.sh,cx-m.cx,cy-m.cy);L.push([cy+28,()=>{g.drawImage(m.im,cx-m.cx,cy-m.cy);const f=(t*1.4|0)%8;G.pxRigAt(g,'act',{hel:'#f4f6f8',look:0,stache:1,act:'cup',blink:f===3?1:0},'f',f>5?4:0,-1,cx+34,cy+34,null)}])}
 if(pohja&&nakyy(pohja.X,pohja.Y,pohja.im.width,pohja.im.height))L.push([CY-34*U,()=>g.drawImage(pohja.im,pohja.X,pohja.Y)]);
 for(const p of puut)if(nakyy(p.X,p.Y,p.e.im.width,p.e.im.height))L.push([p.Y+34+p.e.h,()=>g.drawImage(p.e.im,p.X,p.Y)]);
 for(const o of liike){o.f(dt,t);const x=X(o.x),y=Y(o.z);if(!nakyy(x-50,y-60,100,100))continue;if(o.p){L.push([y,()=>o.p(x,y)]);continue}if(o.e){L.push([y,()=>{g.drawImage(o.e.sh,Math.round(x-34-o.e.w/2),y-34-o.e.h);g.drawImage(o.e.im,Math.round(x-34-o.e.w/2),y-34-o.e.h)}]);continue}
  L.push([y,()=>{const im=o.im,a=x-(im.width>>1),b=Math.round(y-im.height+(o.dy||0));if(o.va)for(let i=0;i<5;i++)G.pxR(g,x+(o.fl?1:-1)*(im.width*.3+i*5),y-4+(i%2)*3,5-i,1,'rgba(235,250,250,.7)');else{g.fillStyle='rgba(40,28,54,.3)';g.fillRect(a+2,y-3,im.width-3,3)}if(o.fl){g.save();g.translate(x*2,0);g.scale(-1,1);g.drawImage(im,a,b);g.restore()}else g.drawImage(im,a,b)}])}
 L.sort((a,b)=>a[0]-b[0]);for(const q of L)q[1]();
 savuA+=dt;if(savuA>.3){savuA=0;for(const o of W.kohteet)if(o.r&&!o.nousu)for(const v of o.r.savu||[])if(Math.random()<.6)W.savu(o.g.position.x+v[0]/U,v[2]/U,o.g.position.z+v[1]/U,.8)}
 if(s<4){for(const b of lokit){b.a+=dt*.16;const x=X(Math.cos(b.a)*b.R),y=Y(b.cz+Math.sin(b.a)*b.R);g.fillStyle='rgba(40,28,54,.2)';g.fillRect(x+22,y+34,6,2);lokki(x,y,(t*3+b.i|0)%2)}
  const p=pilvi();for(let i=0;i<4;i++){const x=Math.round(((i*230+t*6)%(MW+240))-180),y=i%2?CY-46*U-i*14:CY+41*U+i*10;g.globalAlpha=.9;g.drawImage(p,x,y);g.globalAlpha=1}}
 g.restore();hiukkaset(dt,g);W.valaise(g,s===3?.7:.85)}
function kartio(x,y){const R=G.pxR;R(g,x-3,y,9,2,'rgba(40,28,54,.3)');R(g,x-4,y-1,9,2,'#a83c1a');R(g,x-3,y-4,7,3,'#ff7a2a');R(g,x-2,y-6,5,2,'#ffffff');R(g,x-1,y-9,3,3,'#ff7a2a');R(g,x-1,y-9,1,8,'#ffa860')}
/* valmiin kohteen liikkuvat osat */
function elava(m,cx,cy,t){if(m.lavat){const[x,y,z]=m.lavat,X=cx+x-6,Y=cy+y-z;for(let i=0;i<3;i++){const a=t*1.6+i*TAU/3;G.pxBar(g,[X,Y],[X+Math.cos(a)*36,Y+Math.sin(a)*36],[[1.4,'#5a6270'],[.8,'#ffffff']]);G.pxR(g,X+Math.cos(a)*34-1,Y+Math.sin(a)*34-1,3,3,'#d9412b')}G.pxDisc(g,X,Y,3,'#5a6270');G.pxDisc(g,X,Y,2,'#e8ecec')}
 if(m.valo){const[x,y,z]=m.valo,p=.5+.5*Math.sin(t*2),X=cx+x-z*.06,Y=cy+y-z+8;g.globalAlpha=.16+.2*p;G.pxDisc(g,X,Y,15,'#ffe88a');G.pxDisc(g,X,Y,9,'#fff6c8');g.globalAlpha=1}
 if(m.valo2&&(t*1.5|0)%2){const[x,y,z]=m.valo2;G.pxDisc(g,cx+x-z*.06,cy+y-z,2,'#ff5a3c')}
 if(m.hissi){const P=m.hissi.map(([x,y,z])=>[cx+x-z*.06,cy+y-z]);for(let i=0;i<2;i++)G.pxBar(g,P[i],P[i+1],[[0,'#3a4048']]);for(let q=0;q<2;q++){const u=((t*.12+q*.5)%1)*2,i=Math.min(1,u|0),f=u-i,x=P[i][0]+(P[i+1][0]-P[i][0])*f,y=P[i][1]+(P[i+1][1]-P[i][1])*f;G.pxR(g,x,y,1,6,'#3a4048');G.pxR(g,x-5,y+6,11,9,'#5a2018');G.pxR(g,x-4,y+7,9,7,q?'#ffc21a':'#d9412b');G.pxR(g,x-3,y+8,7,3,'#a8d8f0')}}
 if(m.elain)for(const[q,x,y]of m.elain){const f=(t*.5+x|0)%3===0,im=G.lvIm(q,f?'look':'eat',(t*3|0)%2,x>0);if(im){g.fillStyle='rgba(40,28,54,.28)';g.fillRect(cx+x-10,cy+y-2,20,3);g.drawImage(im,Math.round(cx+x-im.width/2),Math.round(cy+y-im.height))}}}
let pallo=null;function maapallo(t){if(!pallo){const r=74,P=G.pxBuf(r*2+2,r*2+2);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const q=(x*x+y*y)/(r*r);if(q>1)continue;const zz=Math.sqrt(1-q),n=G.pxVn(x*(1.6-zz*.6)+90,y*1.1+40,26,7)*.7+G.pxVn(x+90,y+40,8,8)*.3,pi=G.pxVn(x*.5+y*.2+20,y*1.4+60,13,9);let c=n>.54?(n>.66?[196,170,104]:[86,150,74]):n>.5?[96,190,196]:[44,104,178];if(Math.abs(y)>r*.86-n*10||pi>.66)c=[240,246,250];const l=cl((-x*.55-y*.5)/r+zz*.7+.1,.08,1.1),k=(l*6|0)/6+.08;P.px(x+r+1,y+r+1,[Math.min(255,c[0]*k),Math.min(255,c[1]*k),Math.min(255,c[2]*k+16)])}pallo=P.flush()}g.drawImage(pallo,Math.round(CX-330),Math.round(CY-46*U))}
})();
