/* ===== Virtaavan betonin demovalu =====
   Laatta on korkeuskartta: G × G solua, h = betonin paksuus millimetreinä, tavoite T0 mm.
   Betoni valuu naapuriin, kun korkeusero ylittää myötörajan, joten kasat painuvat mutta eivät tasoitu itsestään.
   Kaikki työkalut siirtävät samaa massaa: mitään ei synny eikä katoa muuten kuin pumpusta ja muotin yli. */
const $=id=>document.getElementById(id),cv=$('cv'),ctx=cv.getContext('2d');
const G=84,GG=G*G,T0=100,CUBE=GG*T0/3.6;/* 6 × 6 m, 10 cm = 3,6 m³ */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* pikseligrafiikan tarvitsemat pelin muuttujat */
var N=6,cs=56,pad=0,OX=0,OY=0,VW=0,VH=0,THK=null,vd=new Uint8Array(36),pxBG=null,job={g:'#5d8a3a',reg:-1};
var HD={tx:0,cast(){},castFlat(){}},PI=()=>0,trucks=true;function pumping(){return trucks}
let q=4,SW=336,dpr=1;

/* ---- laatan tila ---- */
const h=new Float32Array(GG),dh=new Float32Array(GG),yl=new Float32Array(GG),sm=new Float32Array(GG),dirV=new Uint8Array(GG),pin=new Uint8Array(GG),
  born=new Float32Array(GG),hd=new Float32Array(GG),fl=new Float32Array(GG),gl=new Float32Array(GG),ru=new Float32Array(GG),ref=new Float32Array(GG),hv=new Float32Array(GG);
let phase,tool,T,truck,used,orders,waste,pts,down,tgt,noz,brd,mac,hold,done,dirty,laser=false,spills,floats,blade,skip,lastPt,shine,best=null;
try{best=JSON.parse(localStorage.getItem('betoniVirta'))}catch(e){}
function reset(){
  for(const a of[h,sm,dirV,pin,hd,fl,gl,ru])a.fill(0);born.fill(-1);for(let i=0;i<GG;i++)yl[i]=.5+pxHs(i%G,i/G|0,61)*.6;
  phase='valu';tool=0;T=0;truck=4.3*CUBE;used=0;orders=0;waste=0;down=false;tgt=null;noz={x:G/2,y:8,flip:0};brd=null;mac=null;hold=null;done=false;dirty=true;spills=[];floats=[];blade=0;skip=0;lastPt=4;shine=-1;trucks=true;HD.tx=0;
  pts=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++)pts.push({x:14+i*28,y:14+j*28,set:0,e:0});
  if(mk)mk.fill(0);setLaser(false);
}

/* ---- virtaus ---- */
function flow(){
  dh.fill(0);let mx=0;const K=.21;
  for(let y=0;y<G;y++)for(let x=0;x<G;x++){const i=y*G+x,a=h[i];
    for(let e=0;e<2;e++){if(e?y===G-1:x===G-1)continue;const j=e?i+G:i+1,b=h[j];if(a<.01&&b<.01)continue;if(pin[i]||pin[j])continue;
      const d=a-b,ad=d<0?-d:d,hi=d>0?a:b,lim=(yl[i]+yl[j])*.5*(1+Math.min(1,age(i)/50)*.7)*(hi<25?.8:1);if(ad<=lim)continue;
      let f=Math.min((ad-lim)*K,hi*.2);if(f>mx)mx=f;if(d<0)f=-f;dh[i]-=f;dh[j]+=f}}
  if(mx<.004)return false;
  for(let i=0;i<GG;i++){const d=dh[i];if(!d)continue;h[i]+=d;if(born[i]<0&&h[i]>30)born[i]=T;if(d>.12||d<-.12)sm[i]=Math.max(0,sm[i]-.04)}
  /* muotin yli valuva massa menee hukkaan */
  for(let k=0;k<G;k++)for(const i of[k,(G-1)*G+k,k*G,k*G+G-1])if(h[i]>122){const s=(h[i]-122)*.2;h[i]-=s;lose(i%G,i/G|0,s)}
  return true}
const age=i=>born[i]<0?0:T-born[i];
function lose(x,y,v){waste+=v;if(v<1||spills.length>260||Math.random()>v/14)return;const o=2+Math.random()*7;let X=x*q+Math.random()*q,Y=y*q+Math.random()*q;
  if(x<2)X=-8-o;else if(x>G-3)X=SW+8+o;else if(y<2)Y=-8-o;else if(y>G-3)Y=SW+8+o;else return;spills.push([X,Y,1+Math.random()*2.6|0])}

/* ---- 1 levitys: mitä hitaammin puomi liikkuu, sitä enemmän massaa samaan paikkaan ---- */
function pour(dt){
  if(!tgt)return;const dx=tgt.x-noz.x,dy=tgt.y-noz.y,d=Math.hypot(dx,dy),s=Math.min(d,34*dt,d*9*dt+.02);if(d>.05){noz.x+=dx/d*s;noz.y+=dy/d*s;if(Math.abs(dx)>1)noz.flip=dx<0?1:0}
  noz.x=clamp(noz.x,1,G-2);noz.y=clamp(noz.y,1,G-2);noz.on=false;if(!down||truck<=0)return;
  noz.on=true;let v=Math.min(truck,29000*dt),w=0;const R=4,cx=noz.x,cy=noz.y,L=[];
  for(let y=Math.max(0,cy-R|0);y<=Math.min(G-1,cy+R);y++)for(let x=Math.max(0,cx-R|0);x<=Math.min(G-1,cx+R);x++){const r=((x+.5-cx)**2+(y+.5-cy)**2)/9;if(r>1.6)continue;const g=Math.exp(-r*2);L.push([y*G+x,g]);w+=g}
  for(const[i,g]of L){if(pin[i])unpin(i);h[i]+=v*g/w;sm[i]*=.6;if(born[i]<0)born[i]=T}
  truck-=v;used+=v;A.lv=1;A.k=0;
  if(truck<=0){truck=0;toast('Auto tyhjeni. Napauta laattaa, niin tulee lisäkuorma.')}}
/* pumppu tai kasa päälle: korkopiste häviää massan alle */
function unpin(i){const x=i%G,y=i/G|0;for(const p of pts)if(p.set&&Math.hypot(p.x-x,p.y-y)<4){p.set=0;disc(p.x,p.y,3,k=>pin[k]=0);toast('Korkopiste jäi massan alle')}}
function disc(cx,cy,r,f){for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(G-1,cy+r);y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(G-1,cx+r);x++){const d=Math.hypot(x+.5-cx,y+.5-cy);if(d<=r)f(y*G+x,d)}}
const mean=(x,y,r)=>{let s=0,n=0;disc(x,y,r,i=>{s+=h[i];n++});return n?s/n:0};

/* ---- 2 korko: lattaa nostetaan tai lasketaan, betoni seuraa jäljessä ---- */
function startHold(p,Y){const P=pts[p],m=mean(P.x,P.y,3);if(m<45){toast('Tässä ei ole vielä tarpeeksi betonia');return}
  hold={p,y0:Y,from:m-T0,want:m-T0,e:m-T0,v:0};lastPt=p;disc(P.x,P.y,3,k=>pin[k]=0);P.set=0}
function korko(dt){if(!hold)return;const P=pts[hold.p];hold.v+=((hold.want-hold.e)*38-hold.v*8.5)*dt;hold.e+=hold.v*dt;
  const lv=T0+hold.e;disc(P.x,P.y,6,(i,d)=>{const a=d<3?1:1-(d-3)/3;h[i]+=(lv-h[i])*a*Math.min(1,dt*14);sm[i]=Math.max(sm[i],a*.7)});dirty=true;
  const ok=Math.abs(hold.e)<2;A.lo(ok?1250:hold.e>0?820:480,ok?1:.5,ok)}
function endHold(){if(!hold)return;const P=pts[hold.p];P.e=hold.e;P.set=1;disc(P.x,P.y,6,(i,d)=>{const a=d<3?1:1-(d-3)/3;h[i]+=(T0+hold.e-h[i])*a});disc(P.x,P.y,2.2,k=>pin[k]=1);A.lo(0,0);
  const a=Math.abs(P.e);if(a<2){beep(1320,.08,'sine',.14);beep(1760,.12,'sine',.14,.09)}else beep(200,.2,'triangle',.1);
  float(P.x*q,P.y*q-46,mm(P.e),a<2?'#7ae08a':a<5?'#ffc21a':'#ff8a6a');hold=null;
  if(pts.every(p=>p.set))toast('Kaikki korot paikallaan. Sitten liipataan.')}
const mm=e=>{const v=Math.round(e);return(v>0?'+':v<0?'−':'±')+Math.abs(v)+' mm'};

/* ---- 3 liippaus: lauta ratsastaa korkopisteiden varassa ja työntää ylimäärän edellään ---- */
const LN=69,WR=[.3,.26,.2,.14,.1];
function refPlane(){/* pinnan ohjaava korko: asetetut pisteet, muuten se mitä alla sattuu olemaan */
  const v=pts.map(p=>p.set?T0+p.e:mean(p.x,p.y,8));
  for(let y=0;y<G;y++)for(let x=0;x<G;x++){const u=clamp((x+.5-14)/28,0,1.999),w=clamp((y+.5-14)/28,0,1.999),i=u|0,j=w|0,a=u-i,b=w-j,k=j*3+i;
    ref[y*G+x]=(v[k]*(1-a)+v[k+1]*a)*(1-b)+(v[k+3]*(1-a)+v[k+4]*a)*b}}
function startBoard(){refPlane();brd={x:tgt.x,y:tgt.y,a:brd?brd.a:Math.PI/2,go:false,c:new Float32Array(LN),dist:0,sp:0,on:true,walk:brd?brd.walk:0}}
function ahead(f){const dx=Math.cos(brd.a),dy=Math.sin(brd.a);for(let l=0;l<LN;l++){const c=brd.c[l];if(c<.05)continue;const o=(l-(LN-1)/2)*.5,X=brd.x-dy*o,Y=brd.y+dx*o;
  for(let k=0;k<5;k++){const x=Math.floor(X+dx*(k+1.4)),y=Math.floor(Y+dy*(k+1.4));f(x,y,c*WR[k])}}}
function drop(){if(!brd)return;ahead((x,y,v)=>{if(x<0||y<0||x>=G||y>=G)lose(clamp(x,0,G-1),clamp(y,0,G-1),v);else if(pin[y*G+x]){const j=y*G+(x+3<G?x+3:x-3);h[j]+=v}else{h[y*G+x]+=v;sm[y*G+x]*=v>.6?.2:1}});brd.c.fill(0);dirty=true}
function board(dt){
  if(!brd||!brd.on||!tgt)return;let dx=tgt.x-brd.x,dy=tgt.y-brd.y,d=Math.hypot(dx,dy);
  if(!brd.go){if(d<1.5)return;brd.a=Math.atan2(dy,dx);brd.go=true}
  let load=0;for(const c of brd.c)load+=c;load/=LN;const s=Math.min(d,50/(1+load/170)*dt,d*10*dt+.01);brd.sp+=(s/dt-brd.sp)*Math.min(1,dt*8);if(d<.3||s<.01)return;
  let t=Math.atan2(dy,dx)-brd.a;t=((t+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
  if(Math.abs(t)>1.75){if(d<2.5)return;drop();brd.a=Math.atan2(dy,dx)}else brd.a+=clamp(t,-.09*s,.09*s);
  const ux=dx/d,uy=dy/d,n=Math.max(1,Math.ceil(s/.5));
  for(let k=0;k<n;k++){brd.x+=ux*s/n;brd.y+=uy*s/n;brd.dist+=s/n;scrape()}
  brd.walk+=s*q;A.lv=Math.min(1,brd.sp/30);A.k=1;dirty=true}
function scrape(){const c=brd.c,cx=Math.cos(brd.a),cy=Math.sin(brd.a),rip=brd.sp>36?Math.sin(brd.dist*1.25)*Math.min(3,(brd.sp-36)*.24):0,ver=Math.abs(cy)>Math.abs(cx)?1:0;
  for(let l=0;l<LN;l++){const o=(l-(LN-1)/2)*.5,x=Math.floor(brd.x-cy*o),y=Math.floor(brd.y+cx*o);
    if(x<0||y<0||x>=G||y>=G){if(c[l]>0){lose(clamp(x,0,G-1),clamp(y,0,G-1),c[l]);c[l]=0}continue}
    const i=y*G+x;if(pin[i])continue;const R=ref[i]+rip+Math.max(0,c[l]-420)*.1;
    if(h[i]>R){c[l]+=h[i]-R;h[i]=R}else{const f=Math.min(c[l],R-h[i]);c[l]-=f;h[i]+=f}
    dirV[i]=ver;const e=Math.abs(h[i]-ref[i]);sm[i]=e<3.2?1:e<8?.55:.2;if(born[i]<0&&h[i]>30)born[i]=T}
  let p=c[0];for(let l=1;l<LN-1;l++){const o=c[l];c[l]+=((p+c[l+1])*.5-o)*.1;p=o}}

/* ---- 4 hierto: kone kulkee omalla painollaan ja puoltaa ---- */
const BL=[{n:'Lautanen',s:'tasoittaa',a:.48,b:1.0},{n:'Siivet 5°',s:'loiva',a:.68,b:.95,g:.4},{n:'Siivet 15°',s:'puoliväli',a:.86,b:1.16,g:.75},{n:'Siivet 25°',s:'jyrkkä',a:1.05,b:1.42,g:1}];
const HV=1/125;
function startHierto(){
  let a=1e9,b=0;for(let i=0;i<GG;i++)if(born[i]>=0){a=Math.min(a,born[i]);b=Math.max(b,born[i])}
  for(let i=0;i<GG;i++)hd[i]=.28+.2*(1-(Math.max(a,born[i])-a)/Math.max(1,b-a))+(pxVn(i%G,i/G|0,16,71)-.5)*.08;
  phase='hierto';tool=4;brd=null;mac={x:SW/2,y:-34,vx:0,vy:0,sp:0,ph:0,hm:.3,tr:0};setLaser(false);blade=0;ui();toast('Vesi haihtuu pinnasta. Ensin valettu kohta kuivuu ensin.')}
let mk=null;
function hierto(dt){
  const k=skip>0?9:1;if(skip>0)skip-=dt;for(let i=0;i<GG;i++)hd[i]+=HV*dt*k;
  const m=mac;let ax=0,ay=0;const run=down&&tgt&&!done;
  if(run){const dx=tgt.x*q-m.x,dy=tgt.y*q-m.y,d=Math.hypot(dx,dy)||1,f=Math.min(300,d*6.5);ax=dx/d*f;ay=dy/d*f;
    /* roottorit vetävät sivulle: mitä kovempi vauhti, sitä enemmän kone puoltaa oikealle kulkusuunnastaan */
    ax+=-m.vy*.75+Math.sin(T*.9)*16;ay+=m.vx*.75+Math.cos(T*.7)*16}
  m.sp+=((run?1:0)-m.sp)*Math.min(1,dt*4);m.ph+=dt*(4+blade*2)*4*m.sp;
  const wet=m.hm<.47&&m.y>4,dr=(run?1.9:3.2)+(wet?4:0);m.vx+=(ax-m.vx*dr)*dt;m.vy+=(ay-m.vy*dr)*dt;const v=Math.hypot(m.vx,m.vy);if(v>130){m.vx*=130/v;m.vy*=130/v}
  m.x+=m.vx*dt;m.y+=m.vy*dt;const X0=16,X1=SW-16,Y1=SW-4;if(m.x<X0||m.x>X1){m.x=clamp(m.x,X0,X1);m.vx*=-.25}if(m.y<-40||m.y>Y1){m.y=clamp(m.y,-40,Y1);m.vy*=-.25}
  A.mo=m.sp*(.5+Math.min(.5,v/200));A.bl=blade;
  const B=BL[blade],rx=20/q,ry=16/q;let hs=0,hn=0,bad=0;
  for(const s of[-22,22]){const cx=(m.x+s)/q,cy=(m.y-2)/q;
    for(let y=Math.max(0,Math.floor(cy-ry));y<=Math.min(G-1,cy+ry);y++)for(let x=Math.max(0,Math.floor(cx-rx));x<=Math.min(G-1,cx+rx);x++){const e=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(e>1)continue;const i=y*G+x,H=hd[i];hs+=H;hn++;if(m.sp<.3)continue;
      const r=dt*m.sp,win=H<B.a?clamp(1-(B.a-H)/.1,0,1):H>B.b?clamp(1-(H-B.b)/.12,0,1):1;
      if(H<.46){/* löysä pinta: kone uppoaa ja jättää renkaan */const g=r*(.46-H)*26;h[i]+=g*(e>.7?.8:-1);ru[i]=Math.min(1,ru[i]+r*1.4);sm[i]=Math.max(.3,sm[i]-r);bad++;continue}
      if(blade&&H<B.a-.09){/* siivet liian pystyssä pehmeään: viiltoja */ru[i]=Math.min(1,ru[i]+r*1.1);gl[i]=Math.max(0,gl[i]-r);bad++;continue}
      if(!win)continue;
      const n=(h[x?i-1:i]+h[x<G-1?i+1:i]+h[y?i-G:i]+h[y<G-1?i+G:i])/4,z=r*win*(blade?1.5:6);h[i]+=(n-h[i])*Math.min(.6,z);
      if(!blade){fl[i]=Math.min(1,fl[i]+r*win*3.4);ru[i]=Math.max(0,ru[i]-r*win*2.6)}
      else if(gl[i]<B.g)gl[i]=Math.min(B.g,gl[i]+r*win*2.6*(.25+.75*fl[i])*(1-ru[i]*.8))}}
  if(hn)m.hm=hs/hn;m.bad=hn&&bad>hn*.4;
  m.tr+=v*dt;if(m.tr>8&&m.sp>.4&&m.hm>.46){m.tr=0;for(const s of[-22,22])stamp(m.x+s,m.y-2,Math.random()*6.28)}
  dirty=true}
/* kaarikuvio jää pintaan siihen, mistä kone on kulkenut */
function stamp(cx,cy,a0){const R=20;for(let y=Math.max(0,Math.floor(cy-R/1.25));y<=Math.min(SW-1,cy+R/1.25);y++)for(let x=Math.max(0,Math.floor(cx-R));x<=Math.min(SW-1,cx+R);x++){const dx=x-cx,dy=(y-cy)*1.25,d=Math.hypot(dx,dy);if(d>R||d<3||((Math.atan2(dy,dx)-a0+12.6)%6.283)>2.5)continue;mk[y*SW+x]=Math.sin(d*.62)*100}}

/* ---- pinnan piirto: valo korkeuserosta, raudoitus paistaa ohuen massan läpi ---- */
let sc=null,sg,im,hp,bs,mesh,nz,n2,rf,ci,i0,i1,fr,cr=new Float32Array(GG),cg=new Float32Array(GG),cb=new Float32Array(GG);
function slabInit(){const M=SW*SW;sc=pxCanvas(SW,SW);sg=sc.getContext('2d');im=sg.createImageData(SW,SW);im.data.fill(255);hp=new Float32Array(M);bs=new Uint8Array(M*3);mesh=new Uint8Array(M);nz=new Float32Array(M);n2=new Float32Array(M);rf=new Float32Array(M);ci=new Uint16Array(M);mk=new Int8Array(M);
  i0=new Uint8Array(SW);i1=new Uint8Array(SW);fr=new Float32Array(SW);for(let x=0;x<SW;x++){const u=clamp((x+.5)/q-.5,0,G-1);i0[x]=u|0;i1[x]=Math.min(G-1,(u|0)+1);fr[x]=u-(u|0)}
  const hh=(a,b)=>pxVn(a,b,3,1)*.6+pxVn(a,b,1.6,7)*.4;
  for(let y=0;y<SW;y++)for(let x=0;x<SW;x++){const i=y*SW+x;let c=(x%44===0||y%30===0)?[205,214,218]:pxHs(x,y,4)>.97?[223,230,232]:[238,243,244];
    const d=y%18-9-Math.sin(x*.12)*2;if(Math.abs(d)<1.1)c=d<0?[240,96,106]:[200,48,56];const mx=x%11,my=y%11;if(mx<2||my<2){c=(mx===0||my===0)?[176,106,60]:[122,66,36];mesh[i]=1}if(mx<2&&my<2)c=[90,46,24];if((mx===2||my===2)&&c[0]===238)c=[196,204,208];bs.set(c,i*3);
    nz[i]=hh(x-1,y-1)-hh(x+1,y+1);n2[i]=pxHs(x,y,9);rf[i]=pxVn(x*.45+y*.2,y*1.5,18,21)*.78+pxVn(x,y,5,22)*.22;
    ci[i]=clamp((y+(pxVn(x,y,5,13)-.5)*7)/q|0,0,G-1)*G+clamp((x+(pxVn(x,y,5,12)-.5)*7)/q|0,0,G-1)}}
const LUM=[.78,.87,.96,1.05,1.12];
function drawSlab(){
  hv.set(h);if(brd&&brd.on)ahead((x,y,v)=>{if(x>=0&&y>=0&&x<G&&y<G)hv[y*G+x]+=v*.55});
  const fin=phase==='hierto'||done;
  for(let i=0;i<GG;i++){const s=sm[i],w=fin?clamp((hd[i]-.3)/.35,0,1):clamp(age(i)/80,0,1)*.35,f=fl[i],g=gl[i];
    let r=184+(208-184)*s,G1=186+(209-186)*s,b=180+(201-180)*s;const k=.86+.14*w;r*=k;G1*=k;b*=k*(1.03-.03*w);
    r+=(214-r)*f;G1+=(207-G1)*f;b+=(187-b)*f;const u=1-.3*g;cr[i]=r*u;cg[i]=G1*u;cb[i]=b*u*(1+.05*g)}
  for(let y=0;y<SW;y++){const a=i0[y]*G,b=i1[y]*G,v=fr[y],o=y*SW;for(let x=0;x<SW;x++){const p=i0[x],r=i1[x],u=fr[x],t=hv[a+p]+(hv[a+r]-hv[a+p])*u,m=hv[b+p]+(hv[b+r]-hv[b+p])*u;hp[o+x]=t+(m-t)*v}}
  const d=im.data,kk=.055*q/4;
  for(let y=0;y<SW;y++)for(let x=0;x<SW;x++){const i=y*SW+x,j=i*4,H=hp[i];
    const Q=H+nz[i]*5;if(Q<3.5){const e=i*3;let k=1;if(x>1&&y>1&&hp[i-2-2*SW]>=5)k=.72;d[j]=bs[e]*k;d[j+1]=bs[e+1]*k;d[j+2]=bs[e+2]*k;continue}
    if(Q<4.8){d[j]=112;d[j+1]=114;d[j+2]=108;continue}
    const c=ci[i],s=sm[c],f=fl[c],rgh=ru[c],A1=hp[(y?i-SW:i)-(x?1:0)],B1=hp[(y<SW-1?i+SW:i)+(x<SW-1?1:0)];
    let n=(A1-B1)*-kk+nz[i]*((1-s)*1.0+rgh*.9)*(1-f*.5);
    if(mesh[i]){if(H<44){const e=i*3,a=.35+H/80;d[j]=bs[e]*(1-a)+150*a;d[j+1]=bs[e+1]*(1-a)+148*a;d[j+2]=bs[e+2]*(1-a)+140*a;continue}if(H<62)n-=.1}
    if(s>.5&&f<.6){const t=(dirV[c]?x:y)%6;n+=(t===0?-.13:t===1?.09:0)*s*(1-f)}
    const M=mk[i];if(M&&f>.2)n+=M*.0021*(1-gl[c]*.55);
    let L=n>.2?4:n>.07?3:n>-.07?2:n>-.2?1:0,l=LUM[L];if(n2[i]>.985)l+=.09;
    let r=cr[c]*l,g=cg[c]*l,b=cb[c]*l;const z=gl[c];
    if(z>.12){const t=rf[i];if(t>.80-z*.17){const a=z*.5;r+=(236-r)*a;g+=(240-g)*a;b+=(244-b)*a}}
    else if(!f&&s>.6&&rf[i]>.76&&(!((x+y)&1))){const a=.35*(fin?clamp((.5-hd[c])*5,0,1):1);r+=(232-r)*a;g+=(238-g)*a;b+=(242-b)*a}
    if(shine>=0){const t=x+y*.6-shine;if(t>0&&t<46&&((x+y)&1||t<30)){const a=.12+z*.4;r+=(255-r)*a;g+=(250-g)*a;b+=(228-b)*a}}
    if(laser){const e=H-T0,ae=(e<0?-e:e)+(((x&1)^(y&1))?.9:-.9);if(ae>2.4){const a=ae>18?.58:ae>11?.46:ae>6?.33:.2;if(e>0){r+=(226-r)*a;g+=(58-g)*a;b+=(44-b)*a}else{r+=(44-r)*a;g+=(120-g)*a;b+=(232-b)*a}}}
    d[j]=r;d[j+1]=g;d[j+2]=b}
  sg.putImageData(im,0,0)}

/* ---- kuva ---- */
function layout(){dpr=Math.min(window.devicePixelRatio||1,3);VW=cv.clientWidth||300;VH=cv.clientHeight||500;const o=q;q=clamp(Math.floor(Math.min((VW-18)/G,(VH-214)/G)),2,8);
  const k=q/o;SW=G*q;cs=SW/6;OX=Math.round((VW-SW)/2);OY=Math.round(VH-102-SW);cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);if(!sc||k!==1||mk.length!==SW*SW){slabInit();if(mac){mac.x*=k;mac.y*=k}}dirty=true;$('toast').style.top=Math.max(112,OY+10)+'px'}
const LOOK={me:PXME,lii:[pxCrewLook(1,0),pxCrewLook(1,1)],kor:PXCREW[3]},ST={me:{},boss:{},a:{},b:{},k:{}};for(const k in ST)pxState(ST[k]);
function pxBoomTarget(){return tool===0&&!done?{x:noz.x*q-9*(noz.flip?-1:1),y:noz.y*q,hose:1,flip:noz.flip,on:noz.on}:phase==='hierto'?{x:pxTruckXY()[0]+40,y:pxTruckXY()[1]+66,hose:1,flip:1,on:0}:{x:SW+34,y:-6,hose:1,flip:1,on:0}}
function draw(){
  const g=ctx;g.setTransform(dpr,0,0,dpr,OX*dpr,OY*dpr);g.imageSmoothingEnabled=false;g.drawImage(pxBackground(),-OX,-OY);
  if(dirty){drawSlab();dirty=false}g.drawImage(sc,0,0);
  for(const[x,y,r]of spills){pxDisc(g,x,y,r,'#7f817b');pxDisc(g,x-1,y-1,Math.max(0,r-1),'#b8bab4')}
  const list=[],busy=down&&!done;
  if(HD.tx>-460)pxTrucks(g,list);
  /* työnjohtaja kopin ovella */
  if(pxBG.door){const x=pxBG.door[0]-OX,y=pxBG.door[1]-OY,s=pxState(ST.boss),[op,b]=done?pxParty(s):pxIdle(s,false);list.push({y,f:()=>pxUkkoAt(g,'boss',{hel:'#f4f6f8',look:2,stache:1,tool:done?null:'pl'},op,x,y,0,b,s)})}
  if(phase==='valu')for(const p of pts)point(g,p);
  if(done){[['me',LOOK.me],['a',LOOK.lii[0]],['b',LOOK.lii[1]],['k',LOOK.kor]].forEach(([k,L],i)=>{const s=pxState(ST[k]),[op,b]=pxParty(s);list.push({y:-14,f:()=>pxUkkoAt(g,k,Object.assign({},L,{tool:null}),op,SW*(.14+i*.24),-14,0,b,s)})})}
  else if(tool===0){const x=noz.x*q-9*(noz.flip?-1:1),y=noz.y*q,s=pxState(ST.me),mv=pxTrack(s,x,y);let op,b;if(noz.on){const f=(pxT*8|0)%4;op={f,eyes:'focus',mouth:'flat'};b=f%2?1:0}else[op,b]=mv?pxWalkOp(s):pxIdle(s,false);
    list.push({y,f:()=>{if(noz.on)pxPuddle(g,noz.x*q,y+1,5+((pxT*3)%1)*2);pxUkkoAt(g,'me',Object.assign({},LOOK.me,{tool:'lev'}),op,x,y,noz.flip,b,s)}})}
  else if(tool===3){const P=pts[hold?hold.p:lastPt],x=P.x*q-12,y=P.y*q+2,s=pxState(ST.k);let op,b=0;if(hold){const f=(pxT*8|0)%4;op={rod:Math.round(clamp(hold.e/3,-3,4)),eyes:'focus',mouth:'flat'}}else[op,b]=pxIdle(s,true);
    laserRig(g,list);list.push({y,f:()=>pxUkkoAt(g,'kor',LOOK.kor,op,x,y,0,b,s)})}
  else if(tool===1)boardMen(g,list,busy);
  else if(tool===4){const m=mac,s=pxState(ST.me),b=m.sp>.3;[0,1].forEach(i=>{const x=SW*(.2+i*.16),y=-14,s2=pxState(i?ST.b:ST.a),[op,bb]=pxIdle(s2,true);list.push({y,f:()=>pxUkkoAt(g,'l'+i,Object.assign({},LOOK.lii[i],{tool:null}),op,x,y,0,bb,s2)})});
    list.push({y:m.y,f:()=>{const sink=m.hm<.47&&m.y>4?2:0;pxRide(g,PXME,m.bad?{eyes:'wide',mouth:'grit'}:b?{eyes:'focus',mouth:'flat'}:{},m.x,m.y+sink,s,m.ph,b)}})}
  list.sort((a,b)=>a.y-b.y);for(const o of list)o.f();
  if(trucks)pxBoom(g);
  if(hold)gauge(g);
  g.textAlign='center';g.lineJoin='round';for(const f of floats){f.t+=pxDt;g.globalAlpha=clamp((1.5-f.t)*3,0,1);g.font='900 17px Archivo,system-ui,sans-serif';g.lineWidth=4;g.strokeStyle='#2b1d1a';g.strokeText(f.s,f.x,f.y-f.t*16);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y-f.t*16)}g.globalAlpha=1;floats=floats.filter(f=>f.t<1.5)}
function float(x,y,s,c){floats.push({x:clamp(x,40,SW-40),y,s,c,t:0})}
function point(g,p){const x=Math.round(p.x*q),y=Math.round(p.y*q),a=Math.abs(p.e),c=!p.set?'#6a5a50':a<2?'#3fb950':p.e>0?'#e0382c':'#3e8fe0';
  if(!p.set&&tool===3&&!hold)pxRing(g,x,y,9+((pxT*3|0)%3),9+((pxT*3|0)%3),'#ffc21a');
  pxDisc(g,x,y,5,'#2b1d1a');pxDisc(g,x,y,4,p.set?c:'#f4e6c4');pxR(g,x-3,y,7,1,'#2b1d1a');pxR(g,x,y-3,1,7,'#2b1d1a')}
/* pyörivä laser jalustalla laatan kulmalla */
function laserRig(g,list){const x=SW+3,y=-10;list.push({y,f:()=>{pxShadowE(g,x,y,9,2);for(const s of[-7,0,7])for(let k=0;k<20;k++)pxR(g,x+s*(k/20)-1,y-20+k,2,1,'#a06a34');pxR(g,x-5,y-31,10,11,'#2b1d1a');pxR(g,x-4,y-30,8,9,'#ffc21a');pxR(g,x-2,y-34,4,4,'#8d969c');pxR(g,x-1,y-33,2,2,'#ff3a2a')}});
  const a=pxT*5,tx=x+Math.cos(a)*900,ty=y-32+Math.sin(a)*900;if(Math.sin(a)>-.1&&Math.cos(a)<.2){g.globalAlpha=.45;g.strokeStyle='#ff3a2a';g.lineWidth=1;g.beginPath();g.moveTo(x,y-32);g.lineTo(tx,ty);g.stroke();g.globalAlpha=1}}
/* laservastaanotin: nuoli kertoo suunnan ja vihreä viiva oikean koron */
function gauge(g){const P=pts[hold.p],w=112,H=60,x=Math.round(clamp(P.x*q-w/2,-OX+6,VW-OX-w-6)),y=Math.round(Math.max(104-OY,P.y*q-128)),e=hold.e,ok=Math.abs(e)<2;
  pxR(g,x,y,w,H,'#2b1d1a');pxR(g,x+2,y+2,w-4,H-4,'#ffc21a');pxR(g,x+6,y+6,w-12,H-12,'#1c2a22');
  const c=ok?'#7ae08a':e>0?'#ff6a5a':'#6ab8ff';if(ok)pxR(g,x+12,y+28,18,4,c);else for(let k=0;k<9;k++)pxR(g,x+21-k,(e>0?y+38-k*2:y+22+k*2),k*2+1,2,c);
  g.font='900 20px Archivo,system-ui,sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(mm(e),x+71,y+30);g.font='800 13px Archivo,system-ui,sans-serif';g.fillText(ok?'Päästä nyt':e>0?'Laske':'Nosta',x+71,y+47)}
function boardMen(g,list,busy){let b=brd||{x:G/2,y:5,a:Math.PI/2,walk:0};const half=(LN-1)/4,cx=Math.cos(b.a),cy=Math.sin(b.a),E=[-1,1].map(s=>[(b.x-cy*half*s)*q,(b.y+cx*half*s)*q]);if(E[0][0]>E[1][0])E.reverse();
  const run=busy&&brd&&brd.on&&brd.go&&brd.sp>1;
  g.globalAlpha=.25;pxSeg(g,[E[0][0]+2,E[0][1]+4],[E[1][0]+2,E[1][1]+4],[[3,'#2a1a30']]);g.globalAlpha=1;
  pxSeg(g,E[0],E[1],[[3,'#3a3438'],[2,'#aab2b8'],[0,'#f0f4f6',0,-1]]);
  const lev=Math.abs(E[1][1]-E[0][1])<30;
  E.forEach((p,i)=>{const s=pxState(i?ST.b:ST.a),x=p[0]+(i?7:-7),y=p[1]+(lev?5:i===(E[0][1]>E[1][1]?0:1)?14:0);let op,bob=0;if(run){const f=(b.walk/5|0)%4;op={step:f===0?1:f===2?2:0,eyes:'focus',mouth:f%2?'grit':'flat'};bob=f%2?-1:0}else[op,bob]=pxIdle(s,true);
    list.push({y,f:()=>pxUkkoAt(g,'l'+i,Object.assign({},LOOK.lii[i],{tool:null}),op,x,y,i,bob,s)})})}

/* ---- äänet ---- */
const A={c:null,on:true,lv:0,k:0,mo:0,bl:0,lo(f,v,ok){if(!A.c)return;const t=A.c.currentTime,p=ok||!f?1:((pxT*(4+Math.min(8,30/Math.max(3,Math.abs(hold?hold.e:9)))))%1<.5?1:0);if(f)A.lf.frequency.setTargetAtTime(f,t,.005);A.lg.gain.setTargetAtTime(A.on?.05*v*p:0,t,.006)}};
function audioInit(){if(A.c){if(A.c.state!=='running')A.c.resume().catch(()=>{});return}
  try{const c=A.c=new(window.AudioContext||window.webkitAudioContext)();A.m=c.createGain();A.m.gain.value=.7;A.m.connect(c.destination);const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const n=c.createBufferSource();n.buffer=b;n.loop=true;A.f=c.createBiquadFilter();A.sw=c.createGain();A.sw.gain.value=0;n.connect(A.f);A.f.connect(A.sw);A.sw.connect(A.m);n.start();
    const o=c.createOscillator(),l=c.createBiquadFilter();o.type='sawtooth';l.type='lowpass';l.frequency.value=260;A.mg=c.createGain();A.mg.gain.value=0;o.connect(l);l.connect(A.mg);A.mg.connect(A.m);o.start();A.mf=o;
    A.lf=c.createOscillator();A.lf.type='triangle';A.lg=c.createGain();A.lg.gain.value=0;A.lf.connect(A.lg);A.lg.connect(A.m);A.lf.start()}catch(e){A.c=null}}
function beep(f,dur,type,vol,delay){if(!A.c||!A.on)return;const c=A.c,t=c.currentTime+(delay||0),o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(A.m);o.start(t);o.stop(t+dur+.02)}
function sound(){if(!A.c)return;const t=A.c.currentTime,on=A.on?1:0;A.f.type=A.k?'bandpass':'lowpass';A.f.frequency.setTargetAtTime(A.k?1300:620,t,.03);A.sw.gain.setTargetAtTime(on*A.lv*(A.k?.26:.42),t,.05);A.mg.gain.setTargetAtTime(on*A.mo*.17,t,.08);A.mf.frequency.setTargetAtTime(44+A.mo*26+A.bl*6,t,.1);A.lv*=.8;if(phase!=='hierto'||done)A.mo=0}

/* ---- käyttöliittymä ---- */
const HINT={0:'Pidä sormea laatalla ja liikuta puomia. Hidas liike jättää paksun kerroksen, nopea ohuen.',3:'Paina korkopistettä ja vedä ylös tai alas, kunnes lukema on nollassa. Sitten päästä.',1:'Vedä lautaa pitkin, rauhallisin vedoin ja vie ylimäärä muotin yli. Punainen on korkealla, sininen matalalla.'};
let toastT=0;function toast(s){$('toast').textContent=s;$('toast').classList.add('show');toastT=2.8}
function setLaser(v){laser=v;$('bLaser').setAttribute('aria-pressed',v);dirty=true}
const TL=[[0,'Levitä',0],[3,'Korko',3],[1,'Liippaa',1],[4,'Hierrä',4]];
function ui(){const v=phase==='valu';$('tools').hidden=!v||done||!$('intro').hidden;$('blades').hidden=$('bCof').hidden=$('bEnd').hidden=v||done;
  document.querySelectorAll('#tools button').forEach(b=>b.classList.toggle('on',+b.dataset.t===tool));document.querySelectorAll('#blades [data-b]').forEach(b=>b.classList.toggle('on',+b.dataset.b===blade));
  $('ttl').textContent=done?'Laatta valmis':v?{0:'Levitys',3:'Korko',1:'Liippaus'}[tool]:'Hierto';$('hint').textContent=done?'Pinta on hierretty ja koneet hiljenivät.':v?HINT[tool]:$('hint').textContent}
function pick(t){if(t===4){if(prog(1)<.75){toast('Liippaa pinta ensin suoraksi');return}endAll();startHierto();return}
  endAll();tool=t;tgt=null;if(t===1)brd={x:G/2,y:3,a:Math.PI/2,go:false,c:new Float32Array(LN),dist:0,sp:0,on:false,walk:0};else brd=null;setLaser(t!==0);ui();if(VH<640)toast(HINT[t])}
const prog=t=>{let n=0;if(t===0){for(let i=0;i<GG;i++)if(h[i]>=88)n++;return n/GG}if(t===3)return pts.filter(p=>p.set).length/9;if(t===1){for(let i=0;i<GG;i++)if(sm[i]>.5&&h[i]>80)n++;return n/GG}return 0};
/* suoruus: 90 % pinnasta mahtuu tämän rajan sisään */
function flat(){const H=new Uint32Array(400);for(let i=0;i<GG;i++)H[Math.min(399,Math.abs(h[i]-T0)*4|0)]++;let s=0,k=0;for(;k<400&&s<GG*.9;k++)s+=H[k];return k/4}
const avg=a=>{let s=0;for(let i=0;i<GG;i++)s+=a[i];return s/GG},fi=(v,d)=>v.toFixed(d).replace('.',',');
let uiT=0;function stats(){
  if(phase==='valu'){document.querySelectorAll('#tools button').forEach(b=>{b.querySelector('u').style.width=Math.round(prog(+b.dataset.t)*100)+'%'});
    $('stat').textContent=tool===0?'Autossa '+fi(truck/CUBE,1)+' m³':tool===3?pts.filter(p=>p.set).length+' / 9 pistettä':'Suoruus ±'+Math.round(flat())+' mm';return}
  if(done)return;const m=mac.y>4?mac.hm:avg(hd);let sug=m<.48?-1:m<.74?0:m<.9?1:m<1.1?2:m<1.45?3:-1;if(sug>0&&avg(fl)<.75&&m<.92)sug=0;
  document.querySelectorAll('#blades [data-b]').forEach(b=>b.classList.toggle('sug',+b.dataset.b===sug));
  $('stat').textContent='Kiilto '+Math.round(avg(gl)*100)+' %';
  $('hint').textContent=skip>0?'Kahvitauko on pyhä. Laatta kerkiää.':m<.48?'Pinta on vielä löysää ja kone uppoaa. Odota tai pidä kahvitauko.':mac.bad?'Siivet viiltävät pehmeää pintaa. Laske kulmaa.':sug===0?'Aja lautasella koko laatta limittäin. Kone puoltaa, joten ohjaa vastaan.':sug<0?'Pinta on kovettunut. Hierto on ohi.':'Nyt '+BL[sug].n.toLowerCase()+'. Nosta kulmaa sitä mukaa, kun pinta kovettuu.';
  let mn=9;for(let i=0;i<GG;i+=7)mn=Math.min(mn,hd[i]);if(mn>1.5)finish()}
function endAll(){if(hold)endHold();if(brd&&brd.on){drop();brd.on=false}down=false}
function finish(){if(done)return;endAll();done=true;const f=flat(),g=avg(gl),p=avg(fl),r=avg(ru),w=waste/CUBE,sF=clamp((16-f)/13,0,1),sG=clamp(g/.85,0,1);
  const s=Math.round(100*(sF*.5+sG*.35+p*.15)-r*20-clamp(w-.35,0,1)*15-orders*4),pt=clamp(s,0,100),gr=pt>=90?'A1':pt>=78?'A':pt>=60?'B':'C',nb=!best||pt>best.p;if(nb){best={p:pt};try{localStorage.setItem('betoniVirta',JSON.stringify(best))}catch(e){}}
  const L=[['Suoruus','±'+Math.round(f)+' mm'],['Kiilto',Math.round(g*100)+' %'],['Lautasella hierretty',Math.round(p*100)+' %'],['Betonia hukkaan',Math.round(w*1000)+' l'],['Paras tulos',best.p+' / 100']];
  const tip=sF<.6?'Suoruus ratkeaa koroissa ja liippauksessa.':sG<.6?'Kiilto syntyy, kun siipien kulmaa nostetaan pinnan kovettuessa.':r>.15?'Kone kävi liian aikaisin löysällä pinnalla.':'Tästä kelpaa ajaa vaikka trukilla.';
  $('res').innerHTML='<div id="grade"><strong>'+gr+'</strong><p><b>'+pt+' / 100</b><br>'+tip+'</p></div>'+L.map(l=>'<div class="l"><span>'+l[0]+'</span><b>'+l[1]+'</b></div>').join('')+'<div class="btns"><button id="bLook">Katso laattaa</button><button class="go" id="bAgain">Vala uudestaan</button></div>';
  ui();$('stat').textContent=gr;shine=-60;[523,659,784,1047].forEach((n,i)=>beep(n,.22,'triangle',.13,i*.11));setTimeout(()=>{if(done)$('res').hidden=false},1900);
  $('bAgain').onclick=again;$('bLook').onclick=()=>{$('res').hidden=true;shine=-60;$('hint').textContent='Napauta laattaa, niin tulokset palaavat.'}}
function again(){$('res').hidden=true;reset();ui()}

{const drop=k=>pxSpr('icon'+k,Object.assign({},PXCREW[k],{tool:null}),0,24).toDataURL();
$('tools').innerHTML=TL.map(([t,n,k])=>'<button data-t="'+t+'"><img alt="" src="'+drop(k)+'">'+n+'<i'+(t===4?' style="visibility:hidden"':'')+'><u></u></i></button>').join('');
$('blades').innerHTML=BL.map((b,i)=>'<button data-b="'+i+'">'+(i?'Siivet':'Lautanen')+'<small>'+(i?[0,5,15,25][i]+'°':'tasoittaa')+'</small></button>').join('')}
$('tools').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.t)};
$('blades').onclick=e=>{const b=e.target.closest('[data-b]');if(b){blade=+b.dataset.b;beep(650,.03,'sine',.05);ui()}};
$('bCof').onclick=()=>{skip=1.1};$('bEnd').onclick=()=>{if(avg(fl)<.3){toast('Hierrä pintaa ensin koneella');return}finish()};
$('bLaser').onclick=()=>setLaser(!laser);$('bSnd').onclick=()=>{A.on=!A.on;$('bSnd').setAttribute('aria-pressed',A.on)};$('bNew').onclick=again;
$('bGo').onclick=()=>{audioInit();$('intro').hidden=true;ui();if(VH<640)toast(HINT[0])};

/* ---- kosketus: työkalu kulkee sormen yläpuolella, jotta sen näkee ---- */
let pid=null;const at=e=>{const o=e.pointerType==='touch'&&tool!==3?36:0;return{x:(e.clientX-OX)/q,y:(e.clientY-OY-o)/q}};
cv.addEventListener('pointerdown',e=>{audioInit();if(pid!==null||!$('intro').hidden)return;e.preventDefault();if(done){$('res').hidden=false;return}
  pid=e.pointerId;try{cv.setPointerCapture(pid)}catch(_){}const p=at(e);
  if(tool===0&&truck<=0){truck=CUBE;orders++;toast('Lisäkuorma tuli: 1 m³')}
  tgt=p;down=true;
  if(tool===3){let b=-1,d=13;pts.forEach((c,i)=>{const r=Math.hypot(c.x-p.x,c.y-p.y);if(r<d){d=r;b=i}});if(b>=0)startHold(b,e.clientY)}
  if(tool===1){tgt={x:clamp(p.x,-3,G+3),y:clamp(p.y,-3,G+3)};startBoard()}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;tgt=at(e);if(tool===1)tgt={x:clamp(tgt.x,-3,G+3),y:clamp(tgt.y,-3,G+3)};if(hold)hold.want=hold.from+(hold.y0-e.clientY)*.42});
const up=e=>{if(e.pointerId!==pid)return;pid=null;endAll()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
document.addEventListener('touchmove',e=>{if(e.target===cv)e.preventDefault()},{passive:false});cv.addEventListener('contextmenu',e=>e.preventDefault());

/* ---- silmukka ---- */
function step(dt){if(!$('intro').hidden)return;T+=dt;
  if(phase==='valu'){if(tool===0)pour(dt);else if(tool===3)korko(dt);else if(tool===1)board(dt);for(let k=0;k<3;k++)if(flow())dirty=true;else break}
  else{hierto(dt);if(HD.tx>-470)HD.tx-=dt*90;else trucks=false}
  if(shine>-100&&done){shine+=dt*230;dirty=true;if(shine>SW*1.7)shine=-100}
  if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('show')}
let last=0,acc=0;function frame(t){const dt=Math.min(.1,(t-last)/1000||0);last=t;pxDt=Math.min(.05,dt);pxT+=pxDt;acc+=dt;let n=0;while(acc>=1/60&&n<5){step(1/60);acc-=1/60;n++}if(n===5)acc=0;
  uiT-=dt;if(uiT<=0&&$('intro').hidden){uiT=.25;stats()}sound();draw();requestAnimationFrame(frame)}
layout();reset();new ResizeObserver(layout).observe(cv);requestAnimationFrame(frame);
