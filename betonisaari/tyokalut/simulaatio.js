/* Etenemissimulaatio: botti pelaa pelin oikealla talouskoodilla.
   node tyokalut/simulaatio.js [json]  → tulostaa milloin mikäkin kohde valmistuu */
const T=require('../js/talous.js');
const PELAAJAT={
 rento:{n:'Rento pelaaja',i:[[8,6],[20,6]],tahdet:r=>r<.35?3:r<.85?2:1},             // [kellonaika, minuuttia]
 tavallinen:{n:'Tavallinen pelaaja',i:[[8,8],[16,10],[21,12]],tahdet:r=>r<.55?3:r<.95?2:1},
 ahkera:{n:'Ahkera pelaaja',i:[[7,10],[12,15],[17,20],[21,25]],tahdet:r=>r<.75?3:r<.98?2:1}};
function pelaa(P,paivia,siemen){const rnd=T.siemen('sim'+siemen),t0=new Date(2027,0,4,0,0,0).getTime();let nyt=t0+P.i[0][0]*3600e3;const S=T.uusi(nyt),his=[],mil=[];let akt=0,ksYht=0,kk=0;
 const kirj=()=>his.push([+((nyt-t0)/864e5).toFixed(4),+(akt/60).toFixed(2),T.rakennettu(S),T.tulo(S),S.t.tienattu,S.ks]);
 const kulu=s=>{T.kuluta(S,s,nyt+=s*1000);akt+=s;T.lisaa(S,T.tulo(S)*s*.12)}; // tipit noin 12 %
 const osta=()=>{for(let g=0;g<400;g++){const n=T.seuraava(S);let b=null,ba=1e9;
   for(let i=0;i<T.NK;i++)if(S.k[i].l){const h=T.parHinta(S,i),l=S.k[i].l,k0=T.kohdeTulo(S,i);S.k[i].l++;const d=T.kohdeTulo(S,i)-k0;S.k[i].l=l;if(h/d<ba){ba=h/d;b=i}}
   if(n!==null&&!S.k[n].m){const h=T.hinta(S,n);if(S.eur>=h){T.osta.kohde(S,n);continue}
     const odota=(h-S.eur)/Math.max(1e-9,T.tulo(S));if(b!==null&&(ba<Math.max(60,odota*1.2))&&S.eur>=T.parHinta(S,b)){T.osta.parannus(S,b,1,nyt);continue}}
   else if(b!==null&&S.eur>=T.parHinta(S,b)&&n===null){T.osta.parannus(S,b,1,nyt);continue}
   let ok=0;for(const a of T.KALUSTO)if(S.kal[a.k]<T.KMAX&&T.kalustoHinta(S,a.k)<S.eur*.25){T.osta.kalusto(S,a.k);ok=1}if(!ok)break}
  if(S.yo<3&&S.ks>=T.KS.yovuoro[S.yo])T.osta.yovuoro(S)};
 const avaa=()=>{const l=T.avattavat(S);if(l.length)T.avaaAlue(S,l[Math.floor(rnd()*l.length)])};
 for(let d=0;d<paivia;d++)for(const[h,min]of P.i){const alku=t0+d*864e5+h*3600e3;if(alku>nyt){nyt=alku;T.poissa(S,nyt)}
   const loppu=nyt+min*60e3;let vv=0;while(nyt<loppu){avaa();osta();const n=T.seuraava(S);let laji='keikka',i=0;if(n!==null&&S.k[n].m){laji='kohde';i=n}else{T.paivita(S,nyt);if(!S.vv.ok&&T.rakennettu(S)>=4)laji='viikko'}
     kulu(62-Math.min(20,S.kal.pumppu+S.kal.linjaari+S.kal.hierto));const ks0=S.ks;
     const th=P.tahdet(rnd());T.valuValmis(S,laji,i,{tahdet:th,hukka:rnd()<.4?0:1,kissa:0,taydet:2,asu:rnd()<T.VIERAS?T.vieraanAsu(S,rnd):null,virtaus:rnd()<.5,pisteet:50},nyt,rnd);
     ksYht+=S.ks-ks0;if(laji==='keikka')kk++;if(laji==='kohde')mil.push([mil.length,+((nyt-t0)/864e5+1).toFixed(2),+(akt/60).toFixed(1),kk]),kk=0;kulu(18);kirj()}}
 return{P:P.n,his,mil,ksYht,S}}
module.exports={PELAAJAT,pelaa};
if(require.main===module){for(const k in PELAAJAT){const r=pelaa(PELAAJAT[k],60,1);const f=i=>{const m=r.mil.find(m=>m[0]===i);return m?'pv '+m[1].toFixed(1)+' / '+m[2]+' min':'-'};
 console.log(r.P,'| 2.:',f(1),'| Kortteli:',f(7),'| Kaupunki:',f(15),'| Suomi:',f(23),'| 1. manner:',f(31),'| Maa:',f(79),'| Kuu:',f(99),'| Mars:',f(119),'| KS/vk',(r.ksYht/60*7).toFixed(0),'yö',r.S.yo,'kal',Object.values(r.S.kal).join(),'asut',r.S.asut.length,'tarrat',r.S.tarrat.filter(x=>x).length,'maxL',Math.max(...r.S.k.map(k=>k.l)),'valuja',r.S.t.valut,'eur',T.raha(r.S.eur));let n=0;console.log('  keikkoja ennen kohdetta:',r.S.jarj.map(a=>r.mil.slice(n,n+=T.ALUEET[a].lkm).map(m=>m[3]).join(' ')).join(' | '))}}
