/* ---- Betonisaaren liitos: Betonipelin työmaa ilman sen valikoita. Tämä pätkä liitetään grafiikka.js:n loppuun (tyokalut/poimi.js). ---- */
Object.assign(HD,{flowUI(){},card(){},bars(){},engine(){},hold(){return this.intro>0}});
let cbTyo=()=>{},muotoN=0;
const TYO={get job(){return job},get N(){return N},get tool(){return tool},set tool(t){if(hold)hold=null;tool=t;last&&(last=null);down=false},get now(){return now},get cs(){return cs},get pad(){return pad},get OX(){return OX},get OY(){return OY},get down(){return down},get worker(){return worker},get hold(){return hold},get ph(){return ph},get vd(){return vd},get fp(){return fp},get pt(){return pt},get def(){return def},get finishing(){return finishing},get helpers(){return helpers},
 LAS,HD,stats,fpTodo,gauge,zone,addFloat,hierReady,ripe:k=>now-t0[k]>=RIPE(),kesken:k=>ph[k],valmis:()=>finishing>HD.finLen(),pvari(c){PXME.hel=c},inv:(x,y)=>HD.inv(x-OX,y-OY),
 alusta(c,ilm){cv=c;ctx=c.getContext('2d');cbTyo=ilm;HD.init()},
 koko(ala){dpr=Math.min(window.devicePixelRatio||1,2);VW=window.innerWidth;VH=window.innerHeight;const W0=Math.min(VW*1.17,VH*.75,720);cs=Math.max(4,Math.floor(W0*.76/N));pad=Math.round((W0-cs*N)/2);W=cs*N+2*pad;OX=Math.round((VW-W)/2);OY=Math.round(VH-ala-pad-cs*N);cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);ctx.setTransform(dpr,0,0,dpr,OX*dpr,OY*dpr);ctx.imageSmoothingEnabled=false},
 aloita(o){Object.assign(st,o.st);ENV=o.env;N=o.N;now=0;const L=N*N;job={n:'',size:N,time:o.par,start:0,cls:1,minQ:90,tr:o.tr,tut:o.tut,wx:o.wx||'norm',wg:0,mc:0,egg:0,h0:o.h0,h1:o.h1,reg:0,fps:[]};
  ph=new Uint8Array(L);prog=new Float32Array(L);t0=new Float32Array(L);def=new Uint8Array(L);chk=new Uint8Array(L);NB=Math.ceil(N/4);NX=NB;pt=new Uint8Array(NX*NB);rw=new Uint8Array(L);rp=new Float32Array(L);cov=new Uint8Array(L);tsp=new Float32Array(L);fp=new Float32Array(L);sr=new Uint8Array(L);kd=new Uint8Array(L);vd=new Uint8Array(L);seed=Array.from({length:L},()=>Math.random());
  for(const k in thW)delete thW[k];THK='saari'+(++muotoN);thW[THK]=o.muoto;THM=null;for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0;for(let b=0;b<5;b++)for(let a=0;a<5;a++)if(o.muoto((i+.1+a*.2)/N,(j+.1+b*.2)/N))s++;if(s<11){vd[j*N+i]=1;ph[j*N+i]=4}}
  /* irralliset ruudut pois: laatta on yhtenäinen */{const v=new Uint8Array(L);let paras=[];for(let k=0;k<L;k++){if(vd[k]||v[k])continue;const q=[k];v[k]=1;for(let a=0;a<q.length;a++){const e=q[a],x=e%N;for(const f of[x?e-1:-1,x<N-1?e+1:-1,e-N,e+N])if(f>=0&&f<L&&!vd[f]&&!v[f]){v[f]=1;q.push(f)}}if(q.length>paras.length)paras=q}const s=new Set(paras);for(let k=0;k<L;k++)if(!vd[k]&&!s.has(k)){vd[k]=1;ph[k]=4}}
  tool=0;down=false;last=null;hold=null;finishing=0;doneT=-1;doneR=[0,0,0,0,0];behindT=0;kolaM=null;splats=[];rings=[];confetti=[];floats=[];mist=[];fx=[];shake=0;wetMsgT=0;pxTr=null;pxBoomE=null;pxPour=[];pxBG=null;pxSlab=null;pxLife0();this.koko(o.ala);
  const e=thNear(N/2,N*.35);worker={x:pad+(e%N+.5)*cs,y:pad+((e/N|0)+.5)*cs,a:-Math.PI/2,phs:0};rebuildHelpers();
  HD.tod=HD.span(job)[0];HD.lastSpan=null;if(HD.wh){HD.wh.fill(0);HD.wv.fill(0)}HD.combo=HD.best=HD.comboT=0;HD.rain=HD.gloom=0;HD.sweep=-9;HD.after=0;HD.fin=false;HD.pend=null;HD.hp=[];HD.fl=[];HD.cut=true;HD.tx=HDCALM||!HD.act()?0:-330;HD.introL=HD.intro=HDCALM||!HD.act()?0:1.5},
 lopeta(){job=null;pxLastJob=null;helpers=[];kolaM=null;THK=null;finishing=0;hold=null;down=false;if(HD.c)HD.c.style.display='none';ctx.clearRect(-OX,-OY,VW,VH)},
 askel(dt){HD.tick(dt);if(!finishing&&!HD.hold())siteTick(dt);for(const f of floats)f.t+=dt*1.2;floats=floats.filter(f=>f.t<1);fxTick(dt);for(const m of mist)m.t+=dt*2;mist=mist.filter(m=>m.t<1);for(const q of splats){q.t+=dt*2.5;q.x+=q.vx*dt;q.y+=q.vy*dt}splats=splats.filter(q=>q.t<1);
  for(const q of confetti){q.t+=dt*.5;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=120*dt;q.r+=q.vr*dt}confetti=confetti.filter(q=>q.t<1&&q.y<VH);for(const q of rings)q.t+=dt*1.8;rings=rings.filter(q=>q.t<1);if(finishing>0)finishing+=dt;A.lv*=Math.exp(-dt*6)},
 piirra(){if(HD.act())HD.site();else pxDrawSite()},
 /* sormi: samat säännöt kuin Betonipelin työmaalla */
 alas(p){if(finishing||HD.hold()){HD.skip();return}down=true;last=p;if(tool===3){LAS.down();return}worker.x=p.x;worker.y=p.y;applyAt(p.x,p.y)},
 liiku(p){if(!down||!last)return;if(tool===3){LAS.move(last,p);last=p;return}const dx=p.x-last.x,dy=p.y-last.y,d=Math.hypot(dx,dy);if(d<1)return;const n=Math.max(1,Math.ceil(d/(cs*.25)));for(let k=1;k<=n;k++)applyAt(last.x+dx*k/n,last.y+dy*k/n);A.tool=tool;A.lv=Math.min(1,Math.max(A.lv,d/(cs*.5)));worker.a=Math.atan2(dy,dx);worker.phs+=d*.08;worker.x=p.x;worker.y=p.y;last=p},
 ylos(){down=false;LAS.up()},peru(){down=false;hold=null},get lv(){return A.lv},
 juhli(){for(let q=0;q<90;q++)confetti.push({x:W/2+(Math.random()-.5)*W*.3,y:W*.45,vx:(Math.random()-.5)*360,vy:-150-Math.random()*260,r:Math.random()*6,vr:(Math.random()-.5)*12,t:0,c:['#ffc21a','#3fb950','#4aa3ff','#ff6a1a','#fff'][q%5]})},
 jalki(x,y,a,s){const k=(y|0)*N+(x|0);if(x<0||y<0||x>=N||y>=N||vd[k]||!(ph[k]>=1&&ph[k]<=3))return false;fp[k]=1;if(job.fps.length<600)job.fps.push({x,y,a,s});return true},
 ohikulkija(){if(job&&!job.psg)job.egg=1;eggT=9},get kulkija(){return job&&job.psg},huuto(){const L=PSG_CURSE;const p=job.psg;p.bub=L[Math.random()*L.length|0];p.bt=now;p.wait=0;p.d=-99;const s=p.x<N/2?-1.5:N+1.5;p.tx=s;p.ty=p.y},
 lisaa:null};
/* omat hahmot (kissa, lokki, kuukivi) syvyysjärjestykseen */
function pxLocal(g,list){if(TYO.lisaa)TYO.lisaa(g,list)}
