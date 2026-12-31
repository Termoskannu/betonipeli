/* Poimii Betonipelin (../index.html) piirtokoodin Betonisaaren pikseliversiolle.
   Käyttö: npm i --no-save acorn acorn-walk && node tyokalut/poimi.js
   Tulos: js/pikseli/grafiikka.js. Älä muokkaa tulosta käsin, vaan aja tämä uudelleen, kun Betonipelin grafiikka muuttuu. */
const fs=require('fs'),path=require('path'),req=n=>require(require.resolve(n,{paths:[process.cwd(),process.env.ACORN||'.',__dirname]})),acorn=req('acorn'),walk=req('acorn-walk');
const html=fs.readFileSync(path.join(__dirname,'../../index.html'),'utf8'),src=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];
const ast=acorn.parse(src,{ecmaVersion:2023}),body=ast.body.length<5?ast.body.find(b=>b.type==='BlockStatement').body:ast.body;
/* pelin tila korvataan alkuosassa, joten näitä ei poimita */
const OMA='restoreJob,tileOffer,snapJob,renderRows,PI,PL,pxEnv,st,co,HIM,terr,$,A,on,TS,SHAPES,thPaint,thDone,thW,lvGrid,REGK,KI,TUT,setView,save,ui,SFX,beep,nburst,buzz,audioInit,box,boxPos,openBox,pendingModal,cBanner,drawWx,drawMissing,hudBottom,pxLocal,pxBigA,bigA,thList,legendMul,gainXp,inc,kjCheck,wxf,snowFx,envOfJob,regOf,SC,mN,mPad,mCs,mXY,mLayout,MZ,drawMap,pxHub,pxHubOn,pxHubLay,pxMapTop,HDMAP,sizeM,WX,thSet,recLvl,resize,cv,ctx,endJob,startJob,showOffers,draw,thPartyXYx,rc,ci,LQ,EARTH,TER,save,nomOf,applyPlanet,PLANETS,pickWx,EGG_P,slipTick,fmt'.split(',');
const JUURET='m3Esine,M3P,m3Kit,m3New,m3Shot,m3Kone,m3S,m3W,m3Vari,m3Lauta,m3Tukki,m3Auto2,m3Puu,pxRigAt,pxRigC,pxRide,pxUkko,pxBackground,pxLayerCols,pxArcs,pxTrucks,pxBoom,pxCrate,pxShadowE,pxSpr,lvIm,pxDrum,pxStarI,pxPartyAt,pxRestAt,pxTrack,pxFace,pxBackFace,pxStep,pxGo,pxBar,pxSeg,pxPuddle,pxBubble,pxEmote,PXCREW,PXKOLA,PXME,pxGround,pxBuf,pxLib,pxVn,pxVnM,pxHs,pxToCanvas,pxShape,TP,thProp,pxDisc,pxR,LV,pxMut,pxState,act,ageCells,applyAt,LAS,updHelpers,kolaUpd,HD,pxMe,pxHelper,pxKolaM,pxBoss,pxPasser,pxApart,fxTick,gauge,siteTick,passerby,pxDrawSite,rebuildHelpers,stats,fpTodo,hierReady,doneR,behindT,PSG_CURSE,eggT'.split(',');
const D={},tpt=[];for(const n of body){const nm=[];if(n.type==='FunctionDeclaration')nm.push(n.id.name);else if(n.type==='VariableDeclaration')n.declarations.forEach(d=>walk.full(d.id,q=>q.type==='Identifier'&&nm.push(q.name)));
 else if(n.type==='ExpressionStatement'&&/^(tp\(|Object\.assign\(M3P)/.test(src.slice(n.start,n.end)))tpt.push(n);for(const k of nm)D[k]=n}
const refs=n=>{const s=new Set();walk.full(n,q=>{if(q.type==='Identifier')s.add(q.name)});return s};
const oma=new Set(OMA),nahty=new Set(),q=[...JUURET];for(const n of tpt)q.push(...refs(n));for(const j of JUURET)if(!D[j])console.warn('puuttuu:',j);
while(q.length){const k=q.shift();if(nahty.has(k)||oma.has(k)||!D[k])continue;nahty.add(k);for(const r of refs(D[k]))q.push(r)}
const solmut=[...new Set([...[...nahty].map(k=>D[k]),...tpt])].sort((a,b)=>a.start-b.start);
const alku=`/* Tämä tiedosto on tehty komennolla node tyokalut/poimi.js Betonipelin index.html:stä. Älä muokkaa käsin. */
(function(){
'use strict';
let cv=null,ctx=null,ENV={k:'grass',g:'#5d8a3a',rg:null},box=null,pendingModal=null;
const thW={},TS={},SHAPES={},st={up:[0,0,0,0,0],crew:[0,0,0,0,0],wl:[0,0,0,0,0],use:[0,0],xp:[0,0,0,0,0],gear:[0,1],ret:0,jobs:0,tut:99},A={tool:0,lv:0,c:null,last:{}},bigA={},$=k=>k!=='hdflow'?null:({querySelector:()=>null,classList:{add(){},remove(){},toggle(){}},hidden:true}),on=()=>false,PI=()=>ENV.k==='moon'?1:0,PL=()=>({}),pxEnv=()=>ENV,thDone=()=>false,thPaint=()=>{},lvGrid=()=>null,
 SFX=new Proxy({},{get:(_,n)=>(...a)=>cbTyo(n,...a)}),buzz=n=>cbTyo('varina',n),beep=()=>{},nburst=()=>{},cBanner=()=>{},drawWx=()=>{},drawMissing=()=>{},hudBottom=()=>158,pxBigA=()=>{},thList=()=>{},legendMul=()=>1,gainXp=()=>{},inc=()=>{},kjCheck=()=>{},wxf=k=>k==='ripe'?.5:1.15,snowFx=()=>ENV.k==='ice'?.6+.25*Math.sin(now*.23):0,HDMAP='precision mediump float;void main(){gl_FragColor=vec4(0.);}',recLvl=()=>0,
 envOfJob=()=>({skin:['#e8b48c','#c98a5e','#8a5a3a'],hair:['#2b2320','#5a3a26','#d9b25a']}),pxLife0=()=>{};
`;
const pois=/^(HD|doneR|pxDt|pxT|pxBoomE|pxPour|pxTr|PXNAT|THM|pxBG|M3H)$/,vienti=[...nahty].filter(k=>D[k].type==='FunctionDeclaration'||D[k].kind==='const').filter(k=>!pois.test(k));
const loppu=`
${fs.readFileSync(path.join(__dirname,'liima.js'),'utf8')}
window.G={tila(o){if("env"in o)ENV=o.env;if("nat"in o)PXNAT=o.nat},${vienti.join(',')},thW,PXC,TYO,kello(dt){pxDt=dt;pxT+=dt},get t(){return pxT}};
})();
`;
const ulos=alku+solmut.map(n=>src.slice(n.start,n.end)).join('\n')+loppu;fs.writeFileSync(path.join(__dirname,'../js/pikseli/grafiikka.js'),ulos);console.log(nahty.size+' nimeä, '+Math.round(ulos.length/1024)+' kt');
