/* Betonisaari: maailma. Saari, meri, tiet, liikenne, kamera ja rakennusten nousu. */
(function(){
'use strict';
const V3=THREE.Vector3,TAU=Math.PI*2,{Kit}=M;
const TEEMA=[
 {maa:['#8fce58','#7dc04b','#a5d868'],hiekka:'#f3dca2',tie:'#c9b58c',tieR:'#f7ecd0',vesi:['#6fe3dc','#1fa5c9','#0f6fae'],tausta:'#127ab5',aur:'#fff0d0',auV:2.25,hemi:['#d8f0ff','#b7a878'],hv:1.15,puu:['l','l','k'],pc:['#6fbd45','#5fae3d','#86cc52']},
 {maa:['#a9cf7a','#9cc56e','#b8d98c'],hiekka:'#e6dcc2',tie:'#59626c',tieR:'#ffffff',vesi:['#7fe0e6','#2c96cf','#175fa6'],tausta:'#1b68ad',aur:'#fff4e0',auV:2.25,hemi:['#dcecff','#a8a08c'],hv:1.15,puu:['l'],pc:['#5da657','#6fb463','#4f9a52']},
 {maa:['#dcc98d','#d3be80','#e8d8a2'],hiekka:'#f7e7b8',tie:'#707880',tieR:'#ffd75a',vesi:['#79e8d6','#1b9fb8','#0b5f92'],tausta:'#0f6896',aur:'#ffe6b8',auV:2.35,hemi:['#d9f1ff','#c4a878'],hv:1.1,puu:['l','p','p'],pc:['#8fb848','#7aa83e']},
 {maa:['#f2f8fc','#e6f0f7','#ffffff'],hiekka:'#cfe0ea',tie:'#b9cbd8',tieR:'#f2a03c',vesi:['#a9dbe8','#3c7fae','#1f4f86'],tausta:'#22578c',aur:'#ffe2cc',auV:1.9,hemi:['#cfe0ff','#a9b8cf'],hv:1.2,puu:['j'],pc:['#2d6f55','#37806a']},
 {maa:['#a9abb8','#9b9dab','#b7b9c6'],hiekka:'#8a8c9a',tie:'#7b7d8b',tieR:'#ffc21a',vesi:null,tausta:'#070a18',aur:'#ffffff',auV:2.7,hemi:['#93a4d8','#5c5f74'],hv:.95,puu:['c'],pc:['#8d909c']}];
const W={};window.W=W;
const RIVI=12.6,ZA=[25.2,12.6,0,-12.6,-25.2],tieX=(z,s)=>1.5*Math.sin(z*.085+s*1.7);
/* paikat: 0–7 kohteet, 8 keikkatontti, 9 konttori */
W.paikka=(s,i)=>{const r=i>=8?0:1+(i>>1),v=i===8?-1:i===9?1:(i%2?1:-1),z=ZA[r];return{x:tieX(z,s)+v*6.5,z}};
const kohina=(x,y)=>{const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
W.kohina=kohina;
const sd=(x,z,s)=>{const cz=Math.max(-28,Math.min(28,z)),dx=x-tieX(cz,s),dz=z-cz;return Math.hypot(dx,dz)-(15+2.6*(kohina(z*.11+s*9,x*.05+3)-.5)*2+1*(kohina(x*.35,z*.35+s)-.5)*2)};

W.alusta=function(canvas){
 const r=W.r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});W.dpr=Math.min(window.devicePixelRatio||1,2);r.setPixelRatio(W.dpr);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const s=W.s=new THREE.Scene();W.c=new THREE.PerspectiveCamera(30,1,1,400);W.kam={x:0,z:20,d:58,e:.92,tx:0,tz:20,td:58,te:.92,sivu:0};
 const pm=new THREE.PMREMGenerator(r),es=new THREE.Scene(),g=new THREE.SphereGeometry(50,24,16),c=[],p=g.attributes.position,a=new THREE.Color();
 for(let i=0;i<p.count;i++){const y=p.getY(i)/50;a.set(y>0?'#bfe2fa':'#b7a98a');if(y>0)a.lerp(new THREE.Color('#5fa9dc'),y*.8);const q=new V3(p.getX(i),p.getY(i),p.getZ(i)).normalize().dot(new V3(-.5,.75,.4).normalize());if(q>.93)a.lerp(new THREE.Color(6,5.4,4.4),(q-.93)/.07);c.push(a.r,a.g,a.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));s.environment=pm.fromScene(es,.03).texture;
 W.hemi=new THREE.HemisphereLight('#fff','#888',1);s.add(W.hemi);const d=W.aur=new THREE.DirectionalLight('#fff',2.2);d.castShadow=true;d.shadow.mapSize.set(2048,2048);d.shadow.bias=-.0006;d.shadow.normalBias=.035;s.add(d,d.target);
 W.juuri=new THREE.Group();s.add(W.juuri);W.tyo=new THREE.Group();s.add(W.tyo);teeSavu();teeRoiske();W.koko()};
W.koko=()=>{const w=window.innerWidth,h=window.innerHeight;W.r.setPixelRatio(W.dpr);W.r.setSize(w,h,false);W.c.aspect=w/h;W.c.updateProjectionMatrix();W.w=w;W.h=h};

/* ---- Rakennuksen nousu: osat ponnahtavat paikoilleen järjestyksessä ---- */
function nousuMat(u){const o={};for(const k in M.mat){const m=M.mat[k].clone();m.onBeforeCompile=s=>{s.uniforms.uN=u;s.vertexShader='uniform float uN;attribute vec4 aO;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {float q=clamp((uN*1.35-aO.w)*3.2,0.,1.);float e=q<=0.?0.:1.+2.2*pow(q-1.,3.)+1.2*pow(q-1.,2.);transformed=mix(aO.xyz,transformed,e);transformed.y+=(1.-q)*(1.-q)*2.6;}`)};o[k]=m}return o}
function skaalaaO(G){let n=G.userData.n||1;G.traverse(m=>{const a=m.geometry&&m.geometry.attributes.aO;if(a&&!a.ok){for(let i=0;i<a.count;i++)a.setW(i,a.getW(i)/n);a.ok=1}})}
W.teeRakennus=function(k,nousu){const b=new Kit();M.R[k.m](b);let G;if(nousu){const u={value:0};G=b.verkko(nousuMat(u));skaalaaO(G);G.userData.u=u;for(const o of G.userData.osat)o.h.visible=false}else G=b.verkko();return G};
const laatta=(f,c)=>{const b=new Kit();b.pohja(M.MUODOT[f],0,.16,c||'#c9cccb');return b.verkko()};

/* ---- Saaren rakentaminen ---- */
W.lataaSaari=function(s,S){W.saari=s;W.S=S;const T0=TEEMA[s],J=W.juuri;J.traverse(o=>{if(o.geometry)o.geometry.dispose()});J.clear();W.kohteet=[];W.liike=[];W.anim=[];
 W.s.background=new THREE.Color(T0.tausta);W.hemi.color.set(T0.hemi[0]);W.hemi.groundColor.set(T0.hemi[1]);W.hemi.intensity=T0.hv;W.aur.color.set(T0.aur);W.aur.intensity=T0.auV;W.s.environmentIntensity=1;
 // maasto
 const NX=84,NZ=120,LX=62,LZ=96,g=new THREE.PlaneGeometry(LX,LZ,NX,NZ);g.rotateX(-Math.PI/2);const p=g.attributes.position,c=[],A=T0.maa.map(x=>new THREE.Color(x)),H=new THREE.Color(T0.hiekka),TI=new THREE.Color(T0.tie),q=new THREE.Color(),kuu=s===4;
 const korkeus=(x,z)=>{const d=sd(x,z,s);let y=0;if(d>-2.4)y=-Math.pow((d+2.4)/2.4,1.5)*(kuu?.5:.42);if(kuu&&d>0)y-=d*2.2;const poh=Math.max(0,(-z-31)/8);if(d<0&&poh>0&&s!==1)y+=Math.min(1,poh)*Math.min(1,-d/3)*(2.4+1.6*kohina(x*.3,z*.3));return Math.max(kuu?-9:-3,y)};W.maaY=korkeus;
 for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const y=korkeus(x,z);p.setY(i,y);const n=kohina(x*.22+7,z*.22),n2=kohina(x*.9,z*.9+4),d=sd(x,z,s);q.copy(A[0]).lerp(A[1],Math.min(1,Math.max(0,n*2-.5))).lerp(A[2],n2*.45);if(!kuu)q.lerp(H,Math.min(1,Math.max(0,(d+2.7+n2)/.9)));else q.multiplyScalar(.86+.2*n2);
  c.push(q.r,q.g,q.b)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();const mm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.35});mm.onBeforeCompile=q=>{q.vertexShader='varying vec2 vG;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=position.xz;');q.fragmentShader='varying vec2 vG;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float a=nn(vG*vec2(5.,8.)),b=nn(vG*1.7+3.),c=smoothstep(.68,.8,nn(vG*3.1+9.));diffuseColor.rgb*=.9+.13*a+.1*b;diffuseColor.rgb*=1.-.13*c*step(.35,b);}')};const maa=new THREE.Mesh(g,mm);maa.receiveShadow=true;J.add(maa);
 // tie
 const nauha=(w,y,col,osa)=>{const P=[],I=[];let n=0;for(let i=0;i<=80;i++){const z=-29+i*.725,x=tieX(z,s),t=(tieX(z+.1,s)-x)/.1,l=Math.hypot(1,t);P.push(x-w/l,y,z+t*w/l,x+w/l,y,z-t*w/l);if(i<80&&(!osa||i%3===0)){const a=n;I.push(a,a+2,a+1,a+1,a+2,a+3)}n+=2}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:col,roughness:.95,envMapIntensity:.3}));m.receiveShadow=true;J.add(m)};
 const ympyr=(z,r,y,col)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,30),new THREE.MeshStandardMaterial({color:col,roughness:.95,envMapIntensity:.3}));m.rotation.x=-Math.PI/2;m.position.set(tieX(z,s),y,z);m.receiveShadow=true;J.add(m)};
 const reuna='#'+new THREE.Color(T0.tieR).lerp(new THREE.Color(T0.hiekka),.55).getHexString();nauha(1.32,.02,reuna);for(const z of[-29.5,29.5]){ympyr(z,2.75,.022,reuna);ympyr(z,2.45,.035,T0.tie)}nauha(1.08,.04,T0.tie);nauha(.05,.055,T0.tieR,1);
 // koristeet yhdeksi verkoksi
 const b=new Kit(),rn=T.siemen('saari'+s),vapaa=(x,z,r)=>{if(Math.abs(x-tieX(z,s))<1.7+r&&Math.abs(z)<32)return false;for(let i=0;i<10;i++){const q=W.paikka(s,i);if(Math.abs(x-q.x)<4.9+r&&z>q.z-7.1-r&&z<q.z+4.5+r)return false}return true};
 let n=0;for(let i=0;i<2600&&n<(kuu?75:170);i++){const x=(rn()-.5)*40,z=(rn()-.5)*84,d=sd(x,z,s);if(d>-2.3||!vapaa(x,z,.35)||(s===1&&z<-33.5))continue;const y=korkeus(x,z),t=T0.puu[Math.floor(rn()*T0.puu.length)],k=.65+rn()*.65,pc=T0.pc[Math.floor(rn()*T0.pc.length)];n++;
  b.at(x,y-.03,z,rn()*6,1,q=>{if(t==='l')rn()<.3?M.pensas(q,0,0,k*1.2,pc):M.lehtipuu(q,0,0,k*1.05,pc);else if(t==='k')M.kuusi(q,0,0,k*1.15,'#3a8a50');else if(t==='j')M.kuusi(q,0,0,k*1.25,pc,1);else if(t==='p')palmu(q,k);else rn()<.35?kraatteri(q,k*1.3):q.ico(0,.12,0,.3*k,'#8d909c',{sy:.7})})}
 for(let i=0;i<260;i++){const x=(rn()-.5)*36,z=(rn()-.5)*80,d=sd(x,z,s);if(d>-2.4||!vapaa(x,z,-.3))continue;const y=korkeus(x,z);if(s===0||s===1){const c=['#ffffff','#ffd84a','#ff8fb0','#ffffff'][i%4];for(let j=0;j<3;j++)b.box(x+rn()*.5,y+.02,z+rn()*.5,.07,.1,.07,c,{r:0})}else if(s===3||s===2)b.ico(x,y,z,.12+rn()*.14,s===3?'#ffffff':'#c2ad78',{sy:.6});else b.ico(x,y,z,.08+rn()*.1,'#7f828f',{})}
 if(!kuu)for(let i=0;i<22;i++){const a=rn()*TAU,z=Math.sin(a)*41,x=Math.cos(a)*16.8+tieX(Math.max(-28,Math.min(28,z)),s),d=sd(x,z,s);if(d>-1.6&&d<1.2)b.ico(x,-.35,z,.35+rn()*.5,s===3?'#dbe9f2':'#9aa3a3',{ry:rn()*6,sy:.7})}
 if(s!==4)for(let i=0;i<7;i++){const z=-27+i*9;M.lamppu(b,tieX(z,s)-1.5,z)}
 // pohjoispään maisema
 if(s===3)for(const[x,z,h]of[[-6,-37,7],[1,-39,9.5],[7,-37,6.5]]){b.cyl(x,-.3,z,h*.72,h,'#8fa6ba',{r2:.1,s:7,c2:'#ffffff',ry:x})}
 if(s===2)for(const[x,z,h]of[[-6,-36,3.6],[-1,-38,5],[5,-37,4]])b.cyl(x,0,z,h*.8,h,'#b08d62',{r2:h*.45,s:8,c2:'#d9bd85',ry:x});
 if(s===1){b.at(0,0,-37,0,1,q=>{for(let i=0;i<9;i++)q.box(-8+i*2,0,(i%3-1)*1.3,1.5,1.4+((i*7)%5)*.75,1.4,['#8fa9bd','#b7c3cc','#7d98ad'][i%3],{c2:'#e6eef3'})})}
 if(kuu){for(let i=0;i<9;i++){const a=i*.7;kraatteriAt(b,Math.cos(a)*9,-36+Math.sin(a)*3,1.2+rn())}const e=new THREE.Mesh(new THREE.SphereGeometry(9,32,24),new THREE.ShaderMaterial({vertexShader:'varying vec3 n;varying vec3 p;void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;varying vec3 p;float h(vec3 a){return sin(a.x*.7+sin(a.y*.9))*sin(a.y*.6+a.z*.8)+.5*sin(a.z*1.7+a.x*1.1)*sin(a.y*1.9);}void main(){float v=h(p*.75);vec3 c=v>.18?mix(vec3(.12,.42,.14),vec3(.45,.4,.18),clamp(v*1.4-.4,0.,1.)):vec3(.03,.2,.62);if(h(p*.9+4.)>.42||abs(p.y)>7.6)c=vec3(.9);float l=max(.04,dot(n,normalize(vec3(-.6,.6,.6))));c*=l*1.35;c+=vec3(.1,.35,.9)*pow(1.-n.z,2.5)*.9;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));e.position.set(-22,-16,-34);J.add(e);W.anim.push(t=>{e.rotation.y=t*.03});
  const sp=[];for(let i=0;i<500;i++)sp.push((rn()-.5)*200,-40-rn()*10,(rn()-.5)*200);const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));J.add(new THREE.Points(sg,new THREE.PointsMaterial({color:'#cfd8ff',size:1.6,sizeAttenuation:false})))}
 J.add(b.verkko());
 if(T0.vesi)teeVesi(s,T0,J);
 // konttori ja keikkatontti
 {const q=W.paikka(s,9),k=new Kit();k.pohja([[-4,-3.8],[4,-3.8],[4,3.8],[-4,3.8]],0,.05,'#b9b2a2');k.box(-1.2,.05,-1.8,4.4,1.6,2,'#f2efe6');k.box(-1.2,1.65,-1.8,4.6,.16,2.2,'#f28a1c');for(let i=0;i<3;i++)k.ikk(-2.6+i*1.1,.55,-.78,.7,.6);k.ovi(.6,.1,-.78,'#2b6cb0');k.box(2.6,.05,-1.8,1.6,1.9,1.4,'#2b86c4');k.box(2.6,.15,-1.09,.7,1.3,.04,'#dfe5e8',{r:0});for(let i=0;i<3;i++)k.box(-3+i*.85,.05,2.7,.7,.45,.7,'#cfd5d8');for(let i=0;i<4;i++)k.box(.4+i*.12,.06+i*.08,2.7,2,.07,.5,'#c98a55',{r:0});if(!kuu)M.lehtipuu(k,3.4,.4,.7);k.box(-1.2,1.8,-1.2,2.6,.6,.1,'#2e231e');k.box(-1.2,1.95,-1.14,2.1,.3,.03,'#ffc21a',{r:0});const G=k.verkko();G.position.set(q.x,0,q.z);J.add(G)}
 W.maaPohja=new THREE.Group();J.add(W.maaPohja);
 for(let i=0;i<8;i++)W.paivitaKohde(i);teeLiikenne(s);W.paivitaKohde(8)};
const palmu=(q,k)=>{for(let i=0;i<5;i++)q.cyl(i*i*.03*k,i*.38*k,0,.09*k,.42*k,i%2?'#a87b4a':'#96693c',{r2:.08*k,s:7});for(let i=0;i<7;i++){const a=i*.9;q.at(.5*k,1.95*k,0,a,1,w=>{w.box(.38*k,-.02,0,.8*k,.04,.2*k,'#5fae48',{r:0,rz:-.15});w.box(.9*k,-.24*k,0,.5*k,.04,.15*k,'#4c9a3c',{r:0,rz:-.8})})}};
const kraatteri=(q,k)=>kraatteriAt(q,0,0,k),kraatteriAt=(q,x,z,k)=>{const g=new THREE.TorusGeometry(.6*k,.14*k,6,16);g.rotateX(Math.PI/2);g.scale(1,.7,1);g.translate(x,.03,z);q.add(g,'#b4b6c4');q.cyl(x,.02,z,.55*k,.02,'#7d7f8c',{s:16})};

/* ---- Vesi: rannan etäisyys tekstuurina, vaahto ja aallot varjostimessa ---- */
function teeVesi(s,t,J){const w=96,h=144,LX=90,LZ=132,D=new Uint8Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=Math.max(0,Math.min(1,(sd((i/(w-1)-.5)*LX,(j/(h-1)-.5)*LZ,s)+3)/22)),k=(j*w+i)*4;D[k]=v*255;D[k+1]=(v*255%1)*255;D[k+3]=255}
 const tx=new THREE.DataTexture(D,w,h);tx.magFilter=tx.minFilter=THREE.LinearFilter;tx.needsUpdate=true;const u=W.uV={t:{value:0},d:{value:tx},a:{value:new THREE.Color(t.vesi[0])},b:{value:new THREE.Color(t.vesi[1])},c:{value:new THREE.Color(t.vesi[2])},L:{value:new THREE.Vector2(LX,LZ)},jaa:{value:s===3?1:0}};
 const m=new THREE.Mesh(new THREE.PlaneGeometry(260,260),new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float t,jaa;uniform sampler2D d;uniform vec3 a,b,c;uniform vec2 L;
 float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 q=p/L+.5;float e=20.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)e=texture2D(d,q).r*22.-3.;float w=n(p*.35+vec2(t*.25,t*.1))+.5*n(p*.9-t*.3);
 float s=e+w*.9-.7;vec3 k=mix(a,b,smoothstep(0.,4.5,s));k=mix(k,c,smoothstep(4.,17.,s));
 float r=abs(n(p*.55+vec2(t*.12,-t*.09))-n(p*.55+vec2(-t*.1,t*.13)+9.));k+=vec3(.5,.7,.7)*smoothstep(.05,.0,r)*.16*(1.-smoothstep(6.,24.,s)*.6);
 float f=smoothstep(.45,.0,abs(s-.12-.18*sin(t*.9)));float f2=smoothstep(.16,0.,abs(s-1.25-.55*sin(t*.5+p.x*.1)))*.55*step(.35,n(p*1.3+t*.1));k=mix(k,vec3(1.),clamp(f*.9+f2,0.,1.));
 if(jaa>.5){vec2 g=p*.16;vec2 i=floor(g),o=fract(g);float md=9.;vec2 bi;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 z=vec2(x,y);vec2 r2=z+vec2(h(i+z),h(i+z+7.))*.7-o;float l=dot(r2,r2);if(l<md){md=l;bi=i+z;}}float il=smoothstep(.1,.07,md)*step(.45,h(bi+3.))*smoothstep(3.,5.,s);k=mix(k,vec3(.88,.95,1.)-.1*w*.3,il);}
 gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`}));m.rotation.x=-Math.PI/2;m.position.y=-.5;J.add(m)}

/* ---- Kohteen tila maastossa ---- */
W.paivitaKohde=function(i,nousu){const s=W.saari,S=W.S,o=W.kohteet[i]||(W.kohteet[i]={g:new THREE.Group()}),q=W.paikka(s,i);o.g.traverse(m=>{if(m.geometry)m.geometry.dispose()});o.g.clear();o.g.position.set(q.x,0,q.z);if(!o.g.parent)W.juuri.add(o.g);
 const keikka=i===8,gi=s*8+i,k=keikka?null:T.KOHTEET[gi],st=keikka?null:S.k[gi],b=new Kit(),sora=TEEMA[s].hiekka;
 const tontti=c=>{const pts=[];for(let a=0;a<72;a++){const t=a/72*TAU,e=.36,c0=Math.cos(t),s0=Math.sin(t),r=1.02+.035*Math.sin(t*3+i)+.02*Math.sin(t*7);pts.push([Math.sign(c0)*Math.pow(Math.abs(c0),e)*4.45*r,Math.sign(s0)*Math.pow(Math.abs(s0),e)*4.25*r])}b.pohja(pts,-.05,.075,c)};
 const vari='#'+new THREE.Color(sora).lerp(new THREE.Color(s===4?'#6f7180':s===3?'#b7c9d6':'#c79a62'),.55).getHexString();
 if(keikka){tontti(vari);if(!W.valussa){for(const[x,z]of[[-3.4,-3],[3.4,-3],[3.4,3],[-3.4,3]]){b.cyl(x,.02,z,.16,.42,'#ff7a1c',{r2:.03,s:8});b.cyl(x,.17,z,.12,.09,'#fff',{r2:.09,s:8})}b.ico(2.2,.2,-2.2,.7,'#a8957a',{sy:.6});b.box(-2,.02,-2.2,1.6,.35,.8,'#c98a55')}}
 else if(!st.l){const seur=T.seuraava(S)===gi;if(seur){tontti(vari);if(!W.valussa){M.aita(b,-4,-3.9,4,-3.9,'#ffb02e');for(const x of[-3.8,3.8])b.cyl(x,.02,3.6,.16,.42,'#ff7a1c',{r2:.03,s:8});const P=M.MUODOT[k.f];for(let j=0;j<P.length;j++){const a=P[j],c=P[(j+1)%P.length],l=Math.hypot(c[0]-a[0],c[1]-a[1]);b.box((a[0]+c[0])/2,.03,(a[1]+c[1])/2,l,.05,.09,'#ffffff',{r:0,ry:-Math.atan2(c[1]-a[1],c[0]-a[0])})}}}
  else for(const[x,z]of[[-3,-2.8],[3,-2.8],[3,2.8],[-3,2.8]]){b.box(x,0,z,.09,.6,.09,'#c98a55',{r:0});b.box(x,.46,z,.11,.14,.11,'#ff5a3c',{r:0})}}
 else tontti(s===4?'#9698a6':s===3?'#dfeaf2':vari);
 o.g.add(b.verkko());if(st&&st.l){const L=laatta(k.f,s===4?'#b9bdc9':0);o.g.add(L);const R=W.teeRakennus(k,nousu);R.position.y=.16;R.scale.setScalar(1);o.g.add(R);o.r=R;if(nousu)o.nousu={t:0,R}}else o.r=null;return o};

/* ---- Liikenne, kävelijät, veneet, linnut ---- */
function teeLiikenne(s){const S=W.S,n=S.k.slice(s*8,s*8+8).filter(k=>k.l).length,J=W.juuri,rn=T.siemen('liik'+s),C=['#e8503a','#3f8fd6','#f0c23a','#36a56f','#ffffff','#7a5bd0'];
 const kierto=u=>{const L=58,R=1.55,K=Math.PI*R,Y=2*L+2*K;let d=((u%Y)+Y)%Y;const f=.56;if(d<L){const z=29-d;return[tieX(z,s)+f,z]}d-=L;if(d<K){const a=d/K*Math.PI;return[tieX(-29,s)+Math.cos(a)*(f+(R-f)*Math.sin(a)),-29-Math.sin(a)*R]}d-=K;if(d<L){const z=-29+d;return[tieX(z,s)-f,z]}d-=L;const a=d/K*Math.PI;return[tieX(29,s)-Math.cos(a)*(f+(R-f)*Math.sin(a)),29+Math.sin(a)*R]};
 for(let i=0;i<1+Math.ceil(n*.6);i++){const b=new Kit();if(s===4){b.box(0,.2,0,.9,.2,.5,C[(i+2)%6]);b.box(.15,.4,0,.35,.28,.4,'#27506e',{m:'g'});for(const a of[-.32,0,.32])for(const z of[-.28,.28])b.cyl(a,.02,z,.13,.1,'#4a5058',{ax:'z',s:9})}else M.auto(b,0,0,0,C[i%6],s===1&&i%3===2?'#ffd400':0);const g=b.verkko();g.scale.setScalar(.92);J.add(g);let u=i*21+rn()*8;const v=2+rn()*.9;W.liike.push(dt=>{u+=v*dt;const p=kierto(u),q=kierto(u+.4);g.position.set(p[0],.05,p[1]);g.rotation.y=-Math.atan2(q[1]-p[1],q[0]-p[0])})}
 for(let i=0;i<2+Math.min(7,n);i++){const vv=['#e2483b','#2b86c4','#f0b62e','#8a5bd0','#36a56f','#ff8fb0'],u=M.ukko(s===4?{avaruus:1}:{kypara:['#5a3a26','#d9b25a','#2b2320','#a5572c'][i%4],liivi:vv[i%6],hiha:vv[i%6],housut:['#33415a','#5b4a3a','#6b7a89'][i%3],iho:['#e0a988','#c98a62','#8d5a3c'][i%3]});u.scale.setScalar(.9);J.add(u);let z=-24+rn()*48,d=rn()<.5?1:-1,sv=rn()<.5?1:-1,tauko=0;const v=.55+rn()*.35;W.liike.push((dt,t)=>{if(tauko>0){tauko-=dt;M.ukkoAsento(u,'seiso',t)}else{z+=v*d*dt;if(Math.abs(z)>27)d*=-1;if(Math.random()<dt*.05)tauko=2+Math.random()*3;M.ukkoAsento(u,'kavele',t,s===4?4:7.5);u.rotation.y=d>0?0:Math.PI}u.position.set(tieX(z,s)+sv*1.55,s===4?.05+Math.abs(Math.sin(t*3+i))*.22:.03,z)})}
 if(s<4){for(let i=0;i<3;i++){const b=new Kit(),c=C[(i*2+s)%6];if(i===2){b.box(0,0,0,.9,.35,2.6,c,{r:.15});b.box(0,.35,-.7,.7,.6,.8,'#ffffff');b.box(0,.65,-.28,.6,.24,.05,'#27506e',{m:'g',r:0});b.cyl(0,.95,-.8,.12,.3,'#f28a1c');for(let j=0;j<3;j++)b.box(0,.35,.2+j*.36,.6,.3,.3,C[j],{r:0})}else{b.box(0,0,0,.55,.25,1.5,c,{r:.12});b.cyl(0,.2,.1,.03,2,'#fff',{s:5});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,.45,.05,0,2.15,.05,0,.45,-.95, 0,.45,.05,0,.45,-.95,0,2.15,.05, 0,.45,.2,0,1.8,.12,0,.45,.8, 0,.45,.2,0,.45,.8,0,1.8,.12],3));g.computeVertexNormals();b.add(g,'#ffffff')}
   const g=b.verkko(),R=21+i*4,RZ=47+i*3;J.add(g);let a=i*2.2+s;const v=(i%2?-1:1)*(.018+.008*i);W.liike.push((dt,t)=>{a+=v*dt;g.position.set(Math.cos(a)*R,-.48+Math.sin(t*1.3+i)*.05,Math.sin(a)*RZ);const dx=-Math.sin(a)*R*v,dz=Math.cos(a)*RZ*v;g.rotation.set(0,Math.atan2(dx,dz),Math.sin(t*1.1+i)*.06)})}
  for(let i=0;i<5;i++){const g=M.lokki();g.scale.setScalar(1.3);J.add(g);let a=i*.5+rn();const R=11+i*1.5,cz=(i%2?-1:1)*12;W.liike.push((dt,t)=>{a+=dt*.16;g.position.set(Math.cos(a)*R,8+Math.sin(t*.4+i)*.6,cz+Math.sin(a)*R);g.rotation.y=-a;M.animoi(g,t*.7+i);g.visible=!W.valussa})}
  // pilvet
  for(let i=0;i<4;i++){const b=new Kit();for(let j=0;j<5;j++)b.ico((j-2)*1.1,Math.sin(j*2)*.2,Math.cos(j*3)*.5,1.1-Math.abs(j-2)*.22,'#ffffff',{d:2,sy:.7});const g=b.verkko();g.traverse(m=>{if(m.isMesh){m.castShadow=false;m.material=pilviM}});J.add(g);let x=-40+i*22;W.liike.push(dt=>{x+=dt*.5;if(x>42)x=-42;g.position.set(x,10,(i%2?-1:1)*(37+i*2));g.visible=!W.valussa})}}
}
const pilviM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.82,depthWrite:false});

/* ---- Savu ja roiskeet: yhteiset ilmentymäverkot ---- */
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_s=new V3(),_p=new V3(),NS=70,NR=260;let savut=[],roi=[],savuA=0;
function teeSavu(){W.sm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.3,1),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.42,depthWrite:false}),NS);W.sm.frustumCulled=false;W.s.add(W.sm)}
function teeRoiske(){const m=W.rm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:.6}),NR);m.frustumCulled=false;m.setColorAt(0,new THREE.Color('#fff'));W.s.add(m)}
W.savu=(x,y,z,k)=>{if(savut.length<NS)savut.push({x,y,z,t:0,k:k||1})};
/* o: v nopeus, y ylös, k koko, c väri(t), t kesto, g painovoima, lat litteä (konfetti) */
W.roiske=(x,y,z,n,o)=>{o=o||{};for(let i=0;i<n&&roi.length<NR;i++){const a=Math.random()*TAU,v=(o.v||1)*(.3+Math.random());roi.push({x,y,z,vx:Math.cos(a)*v,vy:(o.y||1.5)*(.5+Math.random()*.7),vz:Math.sin(a)*v,k:(o.k||.06)*(.6+Math.random()*.8),t:0,T:(o.t||.6)*(.7+Math.random()*.6),g:o.g===undefined?7:o.g,r:Math.random()*9,l:o.lat,c:new THREE.Color(Array.isArray(o.c)?o.c[Math.floor(Math.random()*o.c.length)]:o.c||'#7d858b'),m:o.m||0})}};
function hiukkaset(dt){let n=0;savut=savut.filter(s=>(s.t+=dt)<2.6);for(const s of savut){_p.set(s.x+s.t*.25,s.y+s.t*.75,s.z-s.t*.1);const k=s.k*Math.sin(Math.min(1,s.t/2.6)*Math.PI)*(.5+s.t*.5);_m.compose(_p,_q.identity(),_s.setScalar(Math.max(.001,k)));W.sm.setMatrixAt(n++,_m)}W.sm.count=n;W.sm.instanceMatrix.needsUpdate=true;
 n=0;roi=roi.filter(r=>(r.t+=dt)<r.T);const e=new THREE.Euler();for(const r of roi){r.vy-=r.g*dt;if(r.l){r.vx*=1-dt*1.5;r.vz*=1-dt*1.5;r.vy=Math.max(r.vy,-1.6)}r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;if(r.y<r.m&&!r.l){r.y=r.m;r.vx=r.vz=0}const q=Math.min(1,(r.T-r.t)/(r.T*.3));e.set(r.r+r.t*6,r.r*2+r.t*4,0);_m.compose(_p.set(r.x,r.y,r.z),r.l?_q.setFromEuler(e):_q.identity(),r.l?_s.set(r.k*q,r.k*.12,r.k*1.5*q):_s.setScalar(r.k*q));W.rm.setMatrixAt(n,_m);W.rm.setColorAt(n++,r.c)}W.rm.count=n;W.rm.instanceMatrix.needsUpdate=true;if(W.rm.instanceColor)W.rm.instanceColor.needsUpdate=true}
W.konfetti=(x,z)=>{for(let i=0;i<5;i++)W.roiske(x+(i-2)*1.6,1.5,z+(i%2)*2,32,{v:2.2,y:8,k:.2,t:2.6,g:6,lat:1,c:['#ffc21a','#ff5d3c','#2fb7d8','#5fce5a','#ff7fb0','#ffffff']})};

/* ---- Kamera ---- */
W.kohti=(x,z,d,e,heti)=>{const k=W.kam;k.tx=x;k.tz=z;if(d)k.td=d;if(e)k.te=e;if(heti){k.x=x;k.z=z;k.d=k.td;k.e=k.te}};
W.sovita=w=>{const f=Math.tan(W.c.fov*Math.PI/360),a=W.w/W.h;return Math.max(w/2/(f*a),w*.95/2/f)};
W.maaPiste=(sx,sy,y)=>{const v=new V3(sx/W.w*2-1,-(sy/W.h)*2+1,.5).unproject(W.c),o=W.c.position;v.sub(o).normalize();const t=((y||0)-o.y)/v.y;return{x:o.x+v.x*t,z:o.z+v.z*t}};
W.ruutu=(x,y,z)=>{const v=_p.set(x,y,z).project(W.c);return{x:(v.x+1)/2*W.w,y:(1-v.y)/2*W.h}};
W.rajaa=()=>{const k=W.kam;k.tz=Math.max(-30,Math.min(29,k.tz));k.tx=Math.max(-9,Math.min(9,k.tx));k.td=Math.max(26,Math.min(105,k.td))};
let aika=0;
W.piirra=function(dt,S){aika+=dt;const t=aika,k=W.kam,l=1-Math.exp(-dt*(W.valussa?4.2:6));k.x+=(k.tx-k.x)*l;k.z+=(k.tz-k.z)*l;k.d+=(k.td-k.d)*l;k.e+=(k.te-k.e)*l;
 const tar=W.tarina||0;W.tarina=Math.max(0,tar-dt*2.2);const tx=tar?Math.sin(t*70)*tar*.18:0;
 W.c.position.set(k.x+tx,Math.sin(k.e)*k.d,k.z+Math.cos(k.e)*k.d);W.c.lookAt(k.x+tx,0,k.z);W.c.updateMatrixWorld();
 const sh=W.aur.shadow.camera,R=W.valussa&&k.d<44?10:Math.min(38,k.d*.42);W.aur.position.set(k.x-R*1.2,R*2.1+8,k.z+R*.75);W.aur.target.position.set(k.x,0,k.z);if(Math.abs(sh.right-R)>.4){sh.left=-R;sh.right=R;sh.top=R*1.15;sh.bottom=-R*1.15;sh.near=1;sh.far=R*5+30;sh.updateProjectionMatrix()}
 if(W.uV)W.uV.t.value=t;for(const f of W.liike)f(dt,t);for(const f of W.anim)f(t);
 for(const o of W.kohteet){if(!o)continue;if(o.r)M.animoi(o.r,t);if(o.nousu){const n=o.nousu;n.t+=dt/2.1;n.R.userData.u.value=n.t;if(n.t<1&&Math.random()<dt*24)W.roiske(o.g.position.x+(Math.random()-.5)*6,.2,o.g.position.z+(Math.random()-.5)*6,2,{c:'#e8dcc2',k:.16,y:1,v:1.4});if(n.t>.8)for(const q of n.R.userData.osat)q.h.visible=true;if(n.t>=1.08){const i=W.kohteet.indexOf(o),f=n.valmis;o.nousu=null;W.paivitaKohde(i);f&&f()}}}
 savuA+=dt;if(savuA>.28){savuA=0;for(const o of W.kohteet)if(o&&o.r&&!o.nousu)for(const v of o.r.userData.savu)if(Math.random()<.6)W.savu(o.g.position.x+v[0],.16+v[1],o.g.position.z+v[2],.7)}
 hiukkaset(dt);W.r.render(W.s,W.c)};
W.TEEMA=TEEMA;
})();
