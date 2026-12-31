/* Betonisaari: valu. Betoni on korkeuskenttä, joka leviää, tasoittuu ja kiillottuu.
   Kolme vaihetta: 0 valu, 1 tasoitus, 2 hierto. */
(function(){
'use strict';
const N=80,L=8.8,C=L/N,TH=.34,TAU=Math.PI*2,{Kit}=M;let v=null;const VALU={get v(){return v}};window.VALU=VALU;
const ruutu=x=>Math.floor((x+L/2)/C),ind=(i,j)=>j*N+i;
function maski(P){const m=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)*C-L/2,z=(j+.5)*C-L/2;let s=false,d=9;for(let a=0,b=P.length-1;a<P.length;b=a++){const[ax,az]=P[a],[bx,bz]=P[b];if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)s=!s;const ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(x-ax-ex*t,z-az-ez*t))}m[ind(i,j)]=s?d:-d}return m}
/* satunnainen muoto viikkovaluun ja keikkoihin */
const muodot=Object.keys(M.MUODOT);
VALU.muoto=rnd=>muodot[Math.floor(rnd()*muodot.length)];

function teeBetoni(o){const g=new THREE.PlaneGeometry(L,L,N,N);g.rotateX(-Math.PI/2);o.D=new Uint16Array(N*N*4);o.tx=new THREE.DataTexture(o.D,N,N,THREE.RGBAFormat,THREE.HalfFloatType);o.tx.magFilter=o.tx.minFilter=THREE.LinearFilter;
 const S=new Float32Array(N*N*4);for(let i=0;i<N*N;i++)S[i*4]=o.m[i];const sh=new Uint16Array(N*N*4);for(let i=0;i<sh.length;i++)sh[i]=THREE.DataUtils.toHalfFloat(S[i]);o.mt=new THREE.DataTexture(sh,N,N,THREE.RGBAFormat,THREE.HalfFloatType);o.mt.magFilter=o.mt.minFilter=THREE.LinearFilter;o.mt.needsUpdate=true;
 o.u={uH:{value:o.tx},uM:{value:o.mt},uP:{value:C/L},uDev:{value:0},uVih:{value:0},uT:{value:0},uKi:{value:-9},uVa:{value:0},uSav:{value:new THREE.Color(o.kuu?'#a7abba':'#b9b8b2')}};
 const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.6,envMapIntensity:.42});m.onBeforeCompile=s=>{Object.assign(s.uniforms,o.u);
  s.vertexShader='uniform sampler2D uH;varying vec2 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=vec2(uv.x,1.-uv.y);transformed.y+=texture2D(uH,vB).r;');
  s.fragmentShader=`uniform sampler2D uH,uM;uniform float uP,uDev,uVih,uT,uKi,uVa;uniform vec3 uSav;varying vec2 vB;
  float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+vec2(1,1)),f.x),f.y);}
  vec4 bS;float bK;\n`+s.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
   bS=texture2D(uH,vB);float ms=texture2D(uM,vB).r;if(ms<-.02||bS.r<.085+.05*no(vB*60.))discard;
   vec2 w=vB*8.8;float sp=no(w*26.),ka=no(w*7.);float A=smoothstep(.25,.75,bS.g),K=smoothstep(.15,.95,bS.b);bK=K;
   vec3 marka=mix(vec3(.15,.155,.16),vec3(.245,.25,.25),ka*.65+sp*.35);marka=mix(marka,vec3(.42,.41,.38),smoothstep(.72,.9,no(w*19.))*.4);
   float vana=.5+.5*sin((w.x+no(w*1.3)*.5)*46.);vec3 tas=mix(vec3(.33,.335,.33),vec3(.4,.4,.39),vana*.55+ka*.3);
   vec2 q=fract(w*.8)-.5;vec2 id=floor(w*.8);float ar=sin((length(w-(id+.5+.4*vec2(ha(id),ha(id+3.)))/.8))*42.);vec3 kii=uSav*(.93+.045*ar+.05*ka);
   vec3 c=mix(mix(marka,tas,A),kii,K);
   float dv=(bS.r-.34)*14.;vec3 dc=dv>0.?vec3(1.,.42,.08):vec3(.1,.5,1.);c=mix(c,dc*(.55+.3*sp),uDev*(1.-A)*clamp(abs(dv)*.9+.12,0.,.62));
   float kesk=uVa<1.5?1.-A:1.-K;c=mix(c,vec3(1.,.78,.1),uVih*smoothstep(.35,.7,kesk)*(.35+.3*sin(uT*7.)));
   float re=smoothstep(.16,0.,ms);c*=1.-re*.18;
   float ki=exp(-pow((w.x+w.y*.4-uKi)*1.6,2.));c+=ki*.35;
   diffuseColor.rgb=c;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.42,.6,smoothstep(.25,.75,bS.g)),.16,bK);')
  .replace('#include <normal_fragment_maps>',`{float h0=bS.r,hx=texture2D(uH,vB+vec2(uP,0)).r,hy=texture2D(uH,vB+vec2(0,uP)).r,lx=texture2D(uH,vB-vec2(uP,0)).r,ly=texture2D(uH,vB-vec2(0,uP)).r;vec2 w2=vB*8.8;
   vec2 gr=vec2(hx-lx,hy-ly)/(2.*uP*8.8);float kar=(1.-bK)*mix(.3,.06,smoothstep(.2,.8,bS.g));gr+=kar*(vec2(no(w2*13.+.3)-no(w2*13.-vec2(.3,0.)),no(w2*13.+.3)-no(w2*13.-vec2(0.,.3)))*1.5);
   normal=normalize((viewMatrix*vec4(normalize(vec3(-gr.x,1.,-gr.y)),0.)).xyz);}`)};
 o.mesh=new THREE.Mesh(g,m);o.mesh.position.y=.06;o.mesh.receiveShadow=true;o.mesh.frustumCulled=false;o.g.add(o.mesh)}
function vie(o){const D=o.D,f=THREE.DataUtils.toHalfFloat;for(let i=0;i<N*N;i++){const k=i*4;if(o.m[i]<-.25)continue;D[k]=f(o.H[i]);D[k+1]=f(o.A[i]);D[k+2]=f(o.K[i])}o.tx.needsUpdate=true}

/* raudoitus, eriste ja muotit */
function teeMuotti(o,P){const b=new Kit();b.pohja(P,.0,.05,o.kuu?'#c9ccd8':'#eef3f5');const viivat=(vaaka)=>{for(let k=-3.85;k<4;k+=.35){const x=[];for(let a=0,c=P.length-1;a<P.length;c=a++){const p=vaaka?[P[a][1],P[a][0]]:P[a],q=vaaka?[P[c][1],P[c][0]]:P[c];if((p[0]>k)!==(q[0]>k))x.push(p[1]+(k-p[0])/(q[0]-p[0])*(q[1]-p[1]))}x.sort((a,b)=>a-b);for(let i=0;i+1<x.length;i+=2){const l=x[i+1]-x[i]-.12,c=(x[i]+x[i+1])/2;if(l<.2)continue;vaaka?b.box(c,.11,k,l,.035,.035,'#b5532f',{r:0}):b.box(k,.135,c,.035,.035,l,'#c4623a',{r:0})}}};viivat(0);viivat(1);o.g.add(b.verkko());
 const r=new Kit();for(let a=0;a<P.length;a++){const p=P[a],q=P[(a+1)%P.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]),an=-Math.atan2(q[1]-p[1],q[0]-p[0]),nx=(q[1]-p[1])/l,nz=-(q[0]-p[0])/l,cx=(p[0]+q[0])/2+nx*.05,cz=(p[1]+q[1])/2+nz*.05;r.box(cx,0,cz,l+.1,.44,.09,a%2?'#d9a062':'#cf9354',{r:0,ry:an});for(let s=0;s<l-.3;s+=1.3){const t=(s+Math.min(.65,l/2))/l;r.box(p[0]+(q[0]-p[0])*t+nx*.14,0,p[1]+(q[1]-p[1])*t+nz*.14,.09,.5,.09,'#a8713c',{r:0,ry:an})}}
 o.muotti=r.verkko();o.g.add(o.muotti)}

/* laji: kohde|keikka|viikko; asetukset: {f muoto, saari, kal, sarjat, siemen, puk, ohje} */
VALU.aloita=function(a,cb){VALU.lopeta();const o=v={...a,cb,t:0,aika:0,vaihe:0,H:new Float32Array(N*N),A:new Float32Array(N*N),K:new Float32Array(N*N),g:new THREE.Group(),poly:M.MUODOT[a.f],kuu:a.saari===4,rnd:a.siemen?T.siemen(a.siemen):Math.random,
  px:0,pz:0,paalla:false,kaadettu:0,hukka:0,jaljet:0,karkoitettu:0,virtaus:0,vmax:0,tyhja:0,vieraat:[],seurV:0,pct:0,loppu:0,osuus:[0,0,0],ed:null};
 o.m=maski(o.poly);o.n=0;for(const x of o.m)if(x>0)o.n++;o.ala=o.n*C*C;const q=W.paikka(a.saari,a.paikka);o.g.position.set(q.x,0,q.z);o.x0=q.x;o.z0=q.z;W.valussa=1;W.paivitaKohde(a.paikka);W.tyo.add(o.g);teeMuotti(o,o.poly);teeBetoni(o);
 // teho kalustosta
 const k=a.kal,te=l=>1+1.15*(1-Math.exp(-l/9));o.pR=.52+.16*(te(k.pumppu)-1);o.pV=5.6*te(k.pumppu)*(a.sarjat[1]?1.3:1);o.lW=(1.7+.75*(te(k.linjaari)-1))*(a.sarjat[0]?1.15:1);o.hR=.66+.28*(te(k.hierto)-1);o.hV=5.2*te(k.hierto)*(a.sarjat[2]?1.3:1);
 o.apu=Math.min(3,Math.floor((k.pumppu+k.linjaari+k.hierto)/6));
 o.par=12+o.ala*.72+(a.ohje?25:0);
 // autot ja porukka
 const vA=(T.ULKO.find(x=>x.k===a.puk.auto)||{}).c||'#f26a1b',pu=o.pumppu=M.pumppuauto(vA),ba=o.auto=M.betoniauto(vA,a.kulta);pu.position.set(9,0,-5.55);ba.position.set(3.6,0,-5.55);o.g.add(pu,ba);
 const kyp=(T.ULKO.find(x=>x.k===a.puk.kypara)||{}).c,avar=a.puk.puku==='pu_avar'||o.kuu,liivi=a.puk.puku==='pu_mer'?'#2b5fb0':'#c6ee2e';const mk=(x,z,kk,e)=>{const u=M.ukko({kypara:kk,liivi,avaruus:avar,...e});u.position.set(x,0,z);o.g.add(u);return u};
 o.min=mk(3.2,-4.4,kyp);o.pomo=mk(4.3,3.9,'#ffffff',{parta:'#6b4630'});o.pomo.rotation.y=-2.2;o.aput=[];for(let i=0;i<Math.max(1,o.apu);i++)o.aput.push({u:mk(-4.3,2.6-i*1.1,['#e23b2e','#3a9e5a','#2878d8'][i]),x:-4.3,z:2.6-i*1.1,tx:0,tz:0,s:0});
 // letku ja suihku
 const lm=new THREE.MeshStandardMaterial({color:'#23262b',roughness:.6});o.letku=new THREE.Group();o.lp=[];for(let i=0;i<9;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.3,8),lm);c.castShadow=true;o.letku.add(c);o.lp.push(c)}o.g.add(o.letku);
 o.suihku=new THREE.Mesh(new THREE.CylinderGeometry(.09,.16,1,9),new THREE.MeshStandardMaterial({color:'#767d82',roughness:.5}));o.suihku.visible=false;o.g.add(o.suihku);
 o.lauta=M.linjalauta(o.lW);o.lauta.visible=false;o.g.add(o.lauta);o.kone=M.hiertokone(k.hierto);o.kone.visible=false;o.kone.scale.setScalar(o.hR/.66*(o.kone.userData.iso?.8:1));o.g.add(o.kone);
 const re=new THREE.Mesh(new THREE.RingGeometry(.86,1,36),new THREE.MeshBasicMaterial({color:'#ffd23a',transparent:true,opacity:.85,depthTest:false}));re.rotation.x=-Math.PI/2;re.renderOrder=5;re.visible=false;o.keha=re;o.g.add(re);
 o.nx=0;o.nz=-1.5;o.kulma=0;o.px=0;o.pz=0;W.kohti(q.x,q.z-.35,W.sovita(9.7),1.2);vie(o);return o};
VALU.lopeta=function(){if(!v)return;const o=v;v=null;W.tyo.remove(o.g);o.g.traverse(m=>{if(m.geometry)m.geometry.dispose()});o.tx.dispose();o.mt.dispose();W.valussa=0};

VALU.osoitin=(x,z,p)=>{if(!v)return;const o=v;o.kx=x-o.x0;o.kz=z-o.z0-(p?.35:0);if(p&&!o.paalla){o.eka=1;// vieraan hätistys
  for(const f of o.vieraat)if(!f.pois&&Math.hypot(f.x-(x-o.x0),f.z-(z-o.z0))<1.15){f.pois=1;f.v=5;f.a=Math.atan2(f.z,f.x);o.karkoitettu++;W.roiske(o.x0+f.x,.7,o.z0+f.z,8,{c:['#fff','#ffc21a'],k:.09,y:3});o.cb.vieras&&o.cb.vieras(f);o.ohita=1;return}}
 if(!p)o.ohita=0;o.paalla=p&&!o.ohita&&!(o.lepo>0);o.pito=p&&!o.ohita};

/* ---- Simulaatio ---- */
function levia(o,kert){const H=o.H,m=o.m,ta=.028;for(let r=0;r<kert;r++)for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const a=j*N+i;if(m[a]<=0)continue;const h=H[a];if(h<.002)continue;for(const b of[a+1,a+N,a-1,a-N]){if(m[b]<=0)continue;const d=h-H[b]-ta;if(d>0){const s=d*.17;H[a]-=s;H[b]+=s}}}}
function alue(x,z,r,fn){const i0=Math.max(0,ruutu(x-r)),i1=Math.min(N-1,ruutu(x+r)),j0=Math.max(0,ruutu(z-r)),j1=Math.min(N-1,ruutu(z+r));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*N+i;if(o_m[k]<=-.02)continue;const dx=(i+.5)*C-L/2-x,dz=(j+.5)*C-L/2-z,d=Math.hypot(dx,dz);if(d<r)fn(k,d/r,dx,dz)}}
let o_m=null;
function kaada(o,x,z,dt){let w=0,taysi=0,n=0;alue(x,z,o.pR,(k,d)=>{const g=1-d*d;w+=g;n++;if(o.H[k]>TH*1.22)taysi++});if(w<1){o.hukka+=dt*.25;return false}const vol=o.pV*dt*.5/(C*C)*.1;let h=0;alue(x,z,o.pR,(k,d)=>{const a=vol*(1-d*d)/w*8.2;if(o.H[k]>TH*1.75)h+=a;else o.H[k]+=a});o.kaadettu+=vol*8.2;
 if(taysi>n*.82){o.tayt=(o.tayt||0)+dt;if(o.tayt>.45){o.hukka+=dt*.55;return'hukka'}}else o.tayt=0;return true}
function tasoita(o,x,z,ku,w,dt,vo){let n=0;const c=Math.cos(ku),s=Math.sin(ku);alue(x,z,w/2,(k,d,dx,dz)=>{const a=dx*c+dz*s,b=-dx*s+dz*c;if(Math.abs(b)>.2||Math.abs(a)>w/2)return;const e=1-Math.exp(-dt*vo);o.H[k]+=(TH-o.H[k])*e;if(o.A[k]<.5&&o.A[k]+e>=.5)n++;o.A[k]=Math.min(1,o.A[k]+e*.9)});return n}
function hierra(o,x,z,r,dt,vo){let n=0;alue(x,z,r,(k,d)=>{const e=dt*vo*(1.15-d*.75);if(o.K[k]<.5&&o.K[k]+e>=.5)n++;o.K[k]=Math.min(1,o.K[k]+e);o.H[k]+=(TH-o.H[k])*e*.5;o.A[k]=Math.min(1,o.A[k]+e)});return n}
function osuus(o){let n=0;const vv=o.vaihe;for(let i=0;i<N*N;i++)if(o.m[i]>0&&(vv===0?o.H[i]>TH*.55:vv===1?o.A[i]>.5:o.K[i]>.5))n++;return n/o.n}
VALU.jalki=(o,x,z,r,syv)=>{o_m=o.m;alue(x,z,r,(k,d)=>{const e=1-d*d;o.H[k]-=syv*e;o.A[k]=Math.min(o.A[k],1-e*1.3);o.K[k]=Math.min(o.K[k],1-e*1.3);if(o.A[k]<0)o.A[k]=0;if(o.K[k]<0)o.K[k]=0})};
/* keskeneräinen kohta lähellä: apurit ja testibotti käyttävät samaa hakua */
VALU.kesken=(o,x,z)=>{let b=null,bd=1e9;for(let t=0;t<N*N;t+=3){if(o.m[t]<=.12)continue;const ok=o.vaihe===0?o.H[t]>TH*.62:o.vaihe===1?o.A[t]>.5:o.K[t]>.5;if(ok)continue;const X=(t%N+.5)*C-L/2,Z=(Math.floor(t/N)+.5)*C-L/2,d=(X-x)**2+(Z-z)**2;if(d<bd){bd=d;b=[X,Z]}}return b};

function vieras(o){const r=o.rnd,s=r()<.5?-1:1,z=(r()-.5)*5,laji=o.saari===4?'kivi':r()<.62?'kissa':'lokki';if(laji==='kivi'){let x,zz,k;do{x=(r()-.5)*6;zz=(r()-.5)*6;k=ind(ruutu(x),ruutu(zz))}while(o.m[k]<.4);const g=new THREE.Mesh(new THREE.IcosahedronGeometry(.24,0),M.mat.p.clone());g.material.vertexColors=false;g.material.color.set('#8d909c');g.castShadow=true;o.g.add(g);o.vieraat.push({laji,g,x,z:zz,y:8,vy:-1.5,t:0});o.cb.varoitus&&o.cb.varoitus(laji);return}
 const g=laji==='kissa'?M.kissa(['#e8923c','#3a3a42','#f2efe8'][Math.floor(r()*3)]):M.lokki();g.scale.setScalar(laji==='kissa'?1.75:1.7);o.g.add(g);o.vieraat.push({laji,g,x:s*5.2,z,a:Math.atan2((r()-.5)*4-z,-s*5.2),v:laji==='kissa'?1.15:1.35,t:0,ask:0});o.cb.varoitus&&o.cb.varoitus(laji)}
function vieraat(o,dt){for(const f of o.vieraat){f.t+=dt;
  if(f.laji==='kivi'){if(f.pois){f.y+=dt*6;f.g.scale.multiplyScalar(1-dt*3)}else if(f.y>.35){f.vy-=dt*1.5;f.y+=f.vy*dt;if(f.y<=.35){f.y=.35;VALU.jalki(o,f.x,f.z,.62,.14);o.jaljet+=2;W.tarina=.6;W.roiske(o.x0+f.x,.4,o.z0+f.z,18,{c:'#8b909c',y:3,v:1.6});o.cb.tomahdys&&o.cb.tomahdys();f.t=0}}else if(f.t>2)f.ohi=1;f.g.position.set(f.x,f.y,f.z);f.g.rotation.x+=dt*3;if(f.pois&&f.y>9)f.ohi=1;continue}
  f.x+=Math.cos(f.a)*f.v*dt;f.z+=Math.sin(f.a)*f.v*dt;const i=ruutu(f.x),j=ruutu(f.z),sis=i>=0&&j>=0&&i<N&&j<N&&o.m[ind(i,j)]>0;f.g.position.set(f.x,(sis?.4:.05)+(f.pois?Math.abs(Math.sin(f.t*13))*.35+(f.laji==='lokki'?Math.min(4,(f.py=(f.py||0)+dt*4)):0):0),f.z);f.g.rotation.y=-f.a+Math.PI/2;M.animoi(f.g,f.t);
  if(sis&&!f.pois){f.ask+=dt*f.v;if(f.ask>.36){f.ask=0;f.s=-(f.s||1);VALU.jalki(o,f.x-Math.sin(f.a)*.12*f.s,f.z+Math.cos(f.a)*.12*f.s,.2,.05);o.jaljet++;o.cb.askel&&o.cb.askel()}}
  if(Math.hypot(f.x,f.z)>6.6)f.ohi=1}
 o.vieraat=o.vieraat.filter(f=>{if(f.ohi)o.g.remove(f.g);return!f.ohi})}

function vaihto(o){const b=o.vaihe;o.osuus[b]=1;o.vaihe++;o.paalla=false;o.lepo=.45;o.cb.vaihe&&o.cb.vaihe(o.vaihe);
 if(b===0){o.tas=0;let s=0;for(let i=0;i<N*N;i++)if(o.m[i]>0)s+=o.H[i];o.kor=(TH*o.n)/s}
 if(o.vaihe===3){o.loppu=.001;for(let i=0;i<N*N;i++)if(o.m[i]>-.2){o.A[i]=1;o.H[i]=TH}}else{o.nx=Math.max(-3,Math.min(3,o.nx))}}

VALU.paivita=function(dt){if(!v)return;const o=v;o_m=o.m;o.t+=dt;if(o.lepo>0){o.lepo-=dt;if(o.lepo<=0&&o.pito)o.paalla=true}o.u.uT.value=o.t;o.u.uVa.value=o.vaihe;const l=k=>1-Math.exp(-dt*k),t=o.t;
 // autojen saapuminen
 const tu=Math.min(1,o.t/1.1),te=1-Math.pow(1-tu,3),pois=o.vaihe>0?Math.min(1,(o.poisT=(o.poisT||0)+dt)/1.8):0,pp=pois*pois*16;o.pumppu.position.x=9.5-7.6*te+pp;o.auto.position.x=4.1-7.6*te+pp;M.animoi(o.auto,t);if(o.poisT>2)o.pumppu.visible=o.auto.visible=false;
 if(o.eka&&!o.loppu&&(o.paalla||o.aika>0))o.aika+=dt;
 const liik=o.kx!==undefined;let tx=liik?o.kx:o.nx,tz=liik?o.kz:o.nz;tx=Math.max(-4.3,Math.min(4.3,tx));tz=Math.max(-4.3,Math.min(4.2,tz));
 if(o.vaihe<3){const nop=o.vaihe===0?16:14,ox=o.nx,oz=o.nz;if(o.paalla||o.vaihe===0){o.nx+=(tx-o.nx)*l(nop);o.nz+=(tz-o.nz)*l(nop)}const dx=o.nx-ox,dz=o.nz-oz,vv=Math.hypot(dx,dz)/Math.max(dt,.001);o.vauhti=vv;
  // virtaus: yhtäjaksoinen liike ilman pysähdyksiä
  if(o.paalla&&vv>.8){o.virtaus=Math.min(1,o.virtaus+dt/4.5)}else o.virtaus=Math.max(0,o.virtaus-dt*(o.paalla?.18:.45));const ta=o.virtaus>=1?3:o.virtaus>.55?2:1;if(ta>(o.taso||1))o.cb.virtaus&&o.cb.virtaus(ta);o.taso=ta;o.vmax=Math.max(o.vmax,ta);const ker=1+.22*(ta-1);
  if(o.vaihe===0){let tila=0;const ka=o.paalla&&o.t>.7;if(ka){tila=kaada(o,o.nx,o.nz,dt*ker);if(Math.random()<dt*30)W.roiske(o.x0+o.nx,.5,o.z0+o.nz,1,{c:['#7d858b','#8e969b'],k:.07,y:1.6,v:1})}o.kaataa=ka;o.hukkaNyt=tila==='hukka';levia(o,2)}
  else if(o.vaihe===1){if(o.kor){const a=Math.min(1,o.tas/.8),b=Math.min(1,(o.tas+=dt)/.8),f=(1+(o.kor-1)*b)/(1+(o.kor-1)*a);for(let i=0;i<N*N;i++)if(o.m[i]>0&&o.A[i]<.5)o.H[i]*=f;if(b>=1)o.kor=0}if(o.paalla){if(vv>.5){let a=Math.atan2(dz,dx)+Math.PI/2,d=a-o.kulma;while(d>Math.PI/2)d-=Math.PI;while(d<-Math.PI/2)d+=Math.PI;o.kulma+=d*l(9)}const n=tasoita(o,o.nx,o.nz,o.kulma,o.lW,dt,15*ker);if(n)o.cb.tyo&&o.cb.tyo(1,n)}}
  else{if(o.paalla){const n=hierra(o,o.nx,o.nz,o.hR,dt,o.hV*ker);if(n)o.cb.tyo&&o.cb.tyo(2,n)}}
  // apurit
  if(o.vaihe>0)for(const a of o.aput.slice(0,o.apu)){a.s-=dt;if(a.s<=0){const k=VALU.kesken(o,a.x+(Math.random()-.5)*4,a.z+(Math.random()-.5)*4);if(k){a.tx=k[0];a.tz=k[1]}a.s=.8}const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d>.12){a.x+=dx/d*dt*1.3;a.z+=dz/d*dt*1.3;a.ka=Math.atan2(dx,dz)}if(o.vaihe===1)tasoita(o,a.x,a.z,a.ka||0,.8,dt,7);else hierra(o,a.x,a.z,.34,dt,2.4)}
  // vieraat
  if(o.vaihe>0&&!o.ohje){o.seurV-=dt;if(o.seurV<0){if(o.vN===undefined){o.vN=1+Math.min(3,o.saari+(o.erikois?1:0));o.seurV=1.6+o.rnd()*2.5}else if(o.vN>0&&o.pct<.8){o.vN--;vieras(o);o.seurV=3.2+o.rnd()*4}}}
  o.pct=osuus(o);o.osuus[o.vaihe]=o.pct;const raja=o.vaihe===0?.975:.965;o.u.uVih.value+=((o.pct>.72&&o.vaihe>0?1:0)-o.u.uVih.value)*l(3);
  if(o.pct>=raja)vaihto(o)}
 vieraat(o,dt);
 o.u.uDev.value+=((o.vaihe===1?1:0)-o.u.uDev.value)*l(3);
 // loppukiilto ja muottien purku
 if(o.loppu){o.loppu+=dt;for(let i=0;i<N*N;i++)if(o.m[i]>-.2)o.K[i]+=(1-o.K[i])*l(6);o.u.uKi.value=-2+o.loppu*11;o.u.uVih.value=0;if(o.loppu>.5){o.muotti.position.y-=dt*1.2}if(o.loppu>1.25&&!o.val){o.val=1;o.cb.valmis&&o.cb.valmis(VALU.tulos(o))}}
 if(o.vaihe>0||o.kaataa||o.t<3||o.vaihe===0)vie(o);
 // näkyvät osat
 const mu=o.min,ka=o.vaihe===0;o.letku.visible=ka;o.suihku.visible=ka&&!!o.kaataa;
 if(ka){const hx=o.nx,hz=o.nz,ty=3.1;M.puomiKohti(o.pumppu,hx-o.pumppu.position.x+Math.sin(t*1.3)*.05,ty,hz+5.55-.25);const y0=1.02;for(let i=0;i<9;i++){const f=(i+.5)/9,c=o.lp[i],be=Math.sin(f*Math.PI)*.16;c.position.set(hx+Math.sin(t*2.2+f*3)*.05*f+be,ty-(ty-y0)*f,hz-.25+f*.25+be*.4);c.rotation.z=Math.cos(f*Math.PI)*-.2}o.suihku.scale.y=.75;o.suihku.position.set(hx,.72,hz);const i=ind(Math.min(N-1,Math.max(0,ruutu(hx+.42))),Math.min(N-1,Math.max(0,ruutu(hz+.1))));mu.position.set(hx+.42,o.m[i]>0?.1:0,hz+.12);mu.rotation.y=-Math.PI/2-.2;M.ukkoAsento(mu,'letku',t,o.kaataa?8:3)}
 else if(o.vaihe===1){o.lauta.visible=true;o.lauta.position.set(o.nx,.4,o.nz);o.lauta.rotation.y=-o.kulma;const s=Math.cos(o.kulma)>=0?-1:1,nx=-Math.sin(o.kulma)*s,nz=Math.cos(o.kulma)*s;mu.position.set(o.nx+nx*.5,.36,o.nz+nz*.5);mu.rotation.y=Math.atan2(-nx,-nz);M.ukkoAsento(mu,'tyo',t,o.paalla?9:2)}
 else{o.lauta.visible=false;const kn=o.kone;kn.visible=o.vaihe===2;const iso=kn.userData.iso;kn.position.set(o.nx,.41,o.nz);if(o.vauhti>.6&&o.paalla){const a=Math.atan2(tx-o.nx,tz-o.nz);let d=a-(o.ks||0);while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;o.ks=(o.ks||0)+d*l(5)}kn.rotation.y=o.ks||0;if(o.paalla)o.kt=(o.kt||0)+dt;M.animoi(kn,(o.kt||0)+t*.25);if(o.loppu){mu.position.y=.4;mu.rotation.y+=(0-mu.rotation.y)*l(5);M.ukkoAsento(mu,'juhli',t,8)}else if(iso){mu.position.set(o.nx,.62,o.nz);mu.rotation.y=o.ks||0;M.ukkoAsento(mu,'aja',t)}else{mu.position.set(o.nx-Math.sin(o.ks||0)*1.02*kn.scale.x,.4,o.nz-Math.cos(o.ks||0)*1.02*kn.scale.x);mu.rotation.y=o.ks||0;M.ukkoAsento(mu,'tyo',t,o.paalla?8:2)}}
 const r=o.keha,vih=o.ohje&&!o.eka;r.visible=o.vaihe<3&&(o.paalla||vih);r.position.set(o.nx,.5,o.nz);const rr=(o.vaihe===0?o.pR:o.vaihe===1?.3:o.hR)*(1+.05*Math.sin(t*9));r.scale.setScalar(rr);r.material.color.set(o.hukkaNyt?'#ff3b30':o.taso>2?'#3df0a0':o.taso>1?'#7fe0ff':'#ffd23a');
 for(const[i,a]of o.aput.entries()){const u=a.u;if(o.loppu){M.ukkoAsento(u,'juhli',t,8);continue}if(i<o.apu&&o.vaihe>0){u.position.set(a.x,.38,a.z);u.rotation.y=a.ka||0;M.ukkoAsento(u,'tyo',t,8)}else M.ukkoAsento(u,'seiso',t)}
 M.ukkoAsento(o.pomo,o.loppu?'juhli':'seiso',t,8);if(o.vaihe>0&&!o.loppu)o.pomo.position.y=0;
};
/* laatu 0–100: aika 40, hukka 30, jälki 30 */
VALU.tulos=o=>{const yli=Math.max(0,o.aika/o.par-1),ap=Math.round(40*Math.max(0,1-yli*1.25)),hp=Math.round(30*Math.max(0,1-Math.max(0,o.hukka-.25)/1.6)),jp=Math.round(30*Math.max(0,1-Math.max(0,o.jaljet-2)/14)),l=ap+hp+jp;
 return{laatu:l,ap,hp,jp,tahdet:l>=88?3:l>=66?2:1,hukka:o.hukka>.25?1:0,jaljet:o.jaljet,kissa:o.karkoitettu,virtaus:o.vmax>=3,aika:o.aika,par:o.par,pisteet:l+Math.round(20*Math.max(0,Math.min(1,1-o.aika/o.par)))}};
})();
