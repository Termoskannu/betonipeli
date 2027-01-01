/* Betonisaari: äänet syntetisoidaan lennossa, tiedostoja ei tarvita */
(function(){
'use strict';
let c=null,ulos,mus,koh,jat={},musT=null,seur=0,askel=0;const A={aani:1,musa:1};window.A=A;
A.heraa=()=>{if(c){if(c.state==='suspended')c.resume();return}const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{c=new K()}catch(e){return}const k=c.createDynamicsCompressor();k.connect(c.destination);ulos=c.createGain();ulos.gain.value=A.aani?.7:0;ulos.connect(k);mus=c.createGain();mus.gain.value=A.musa?.22:0;mus.connect(k);
 const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.6+(Math.random()*2-1)*.4;d[i]=l}koh=b;soita()};
A.aseta=(a,m)=>{A.aani=a;A.musa=m;if(c){ulos.gain.setTargetAtTime(a?.7:0,c.currentTime,.05);mus.gain.setTargetAtTime(m?.22:0,c.currentTime,.1)}};
A.tauko=p=>{if(c)p?c.suspend():c.resume()};
const nuotti=(f,t,k,v,ty,o,liu)=>{const g=c.createGain(),s=c.createOscillator();s.type=ty||'triangle';s.frequency.setValueAtTime(f,t);if(liu)s.frequency.exponentialRampToValueAtTime(liu,t+k);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+k);s.connect(g).connect(o||ulos);s.start(t);s.stop(t+k+.02)};
const suhina=(t,k,v,f,q,o)=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=koh;s.loop=true;b.type='bandpass';b.frequency.value=f;b.Q.value=q||1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+k);s.connect(b).connect(g).connect(o||ulos);s.start(t,Math.random());s.stop(t+k)};
const AST=[0,2,4,7,9],hz=(i,b)=>(b||523.25)*Math.pow(2,(AST[((i%5)+5)%5]+12*Math.floor(i/5))/12);
const S={napsu(){nuotti(620,c.currentTime,.07,.25,'square',0,420)},osto(){const t=c.currentTime;nuotti(523,t,.12,.3);nuotti(784,t+.07,.2,.3)},ei(){nuotti(210,c.currentTime,.18,.3,'sawtooth',0,140)},
 tippi(i){const t=c.currentTime;nuotti(hz(5+(i||0)%9),t,.22,.32);nuotti(hz(7+(i||0)%9),t+.05,.25,.2)},tyo(i){nuotti(hz(i%13,392),c.currentTime,.13,.11,'sine')},virtaus(n){const t=c.currentTime;for(let i=0;i<3;i++)nuotti(hz(n*3+i*2),t+i*.05,.25,.25)},
 vaihe(){const t=c.currentTime;[0,2,4,5].forEach((n,i)=>nuotti(hz(n),t+i*.07,.3,.28))},tahti(i){const t=c.currentTime;nuotti(hz(5+i*2),t,.5,.4);nuotti(hz(7+i*2),t+.04,.5,.25,'sine');suhina(t,.25,.12,6000)},
 nousu(){const t=c.currentTime;for(let i=0;i<12;i++){nuotti(160+i*28,t+i*.13,.12,.22,'square',0,90);suhina(t+i*.13,.1,.35,900+i*90)}},juhla(){const t=c.currentTime;[[0,0],[2,.12],[4,.24],[5,.36],[4,.52],[5,.62],[7,.76]].forEach(([n,d])=>{nuotti(hz(n),t+d,.4,.3);nuotti(hz(n-5),t+d,.4,.2,'square')})},
 kissa(){const t=c.currentTime;nuotti(520,t,.18,.28,'sawtooth',0,860);nuotti(860,t+.17,.3,.25,'sawtooth',0,430)},lokki(){const t=c.currentTime;for(let i=0;i<3;i++)nuotti(1500,t+i*.16,.14,.18,'sawtooth',0,1050)},huis(){const t=c.currentTime;suhina(t,.25,.5,1800,.6);nuotti(500,t,.2,.2,'triangle',0,1300)},
 tomahdys(){const t=c.currentTime;nuotti(120,t,.4,.7,'sine',0,38);suhina(t,.35,.6,260)},askel(){suhina(c.currentTime,.07,.25,500)},laatikko(){const t=c.currentTime;suhina(t,.18,.5,1400);for(let i=0;i<5;i++)nuotti(hz(i*2),t+.12+i*.06,.3,.2)},pullo(r){const t=c.currentTime;nuotti(1250+r*160,t,.35,.3,'sine');nuotti(2540+r*200,t,.25,.12,'sine');if(r>1)S.juhla()},tuut(){const t=c.currentTime;for(const f of[277,349])nuotti(f,t,.35,.16,'square')}};
A.s=(n,x)=>{if(c&&A.aani&&S[n])try{S[n](x)}catch(e){}};
/* Betonipelin äänet: raketin lähtölaskenta ja pomon puhe */
A.piip=(f,k,ty,v)=>{if(c&&A.aani)try{nuotti(f,c.currentTime,Math.max(.03,k||.1),Math.min(.3,(v||.1)*1.6),ty)}catch(e){}};A.kohina=(k,v,f)=>{if(c&&A.aani)try{suhina(c.currentTime,Math.max(.05,k||.2),Math.min(.5,(v||.2)*1.4),f||700)}catch(e){}};
/* jatkuvat äänet: suihku, lauta, kone */
A.jatkuva=(n,v,p)=>{if(!c)return;let j=jat[n];if(!j){if(!v)return;const g=c.createGain();g.gain.value=0;g.connect(ulos);let s,f;if(n==='kone'){s=c.createOscillator();s.type='sawtooth';f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=420;s.frequency.value=62}else{s=c.createBufferSource();s.buffer=koh;s.loop=true;f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=n==='suihku'?520:1700;f.Q.value=n==='suihku'?.7:1.6}s.connect(f).connect(g);s.start();j=jat[n]={g,s,f}}
 j.g.gain.setTargetAtTime(v,c.currentTime,.06);if(p){if(n==='kone')j.s.frequency.setTargetAtTime(p,c.currentTime,.08);else j.f.frequency.setTargetAtTime(p,c.currentTime,.08)}};
/* rauhallinen marimbasilmukka */
const KUL=[[0,4,7],[9,0,4],[5,9,0],[7,11,2]],MEL=[[7,-1,4,-1,7,9,-1,4],[9,-1,7,-1,4,-1,2,4],[5,-1,9,-1,12,-1,9,7],[7,-1,2,-1,4,7,-1,-1]];
function soita(){seur=c.currentTime+.2;clearInterval(musT);musT=setInterval(()=>{if(!c||c.state!=='running')return;if(seur<c.currentTime-1)seur=c.currentTime+.1;while(seur<c.currentTime+.35){const b=askel>>3&3,k=askel&7,o=askel>>5&1;if(A.musa){const f=n=>261.63*Math.pow(2,n/12);if(k%4===0)nuotti(f(KUL[b][0]-12-(KUL[b][0]>6?12:0)),seur,.55,.5,'sine',mus);if(k%2)for(const n of KUL[b])nuotti(f(n),seur,.22,.12,'triangle',mus);const m=MEL[b][o?(k+4)&7:k];if(m>=0&&(askel>>6&1||k<6))nuotti(f(m+12),seur,.4,.3,'triangle',mus);if(k===4)suhina(seur,.05,.18,5200,1,mus)}askel++;seur+=.235}},120)}
A.varina=p=>{try{if(A.aani&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};
})();
