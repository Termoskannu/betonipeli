/* Betonisaari: talous ja tallennettava tila. Pelkkää laskentaa ilman piirtoa,
   jotta sama koodi pyörii pelissä ja etenemissimulaatiossa (tyokalut/simulaatio.js). */
(function(root){
'use strict';
const SAARET=[
 {n:'Kotisaari',d:'Pihoja, saunoja ja ensimmäiset oikeat talot'},
 {n:'Kaupunkisaari',d:'Kerrostaloja, kahviloita ja iso torni'},
 {n:'Satamasaari',d:'Nostureita, tuulivoimaa ja lentokenttä'},
 {n:'Talvisaari',d:'Mökkejä, jäätä ja revontulia'},
 {n:'Kuu',d:'Kupoleita ja raketteja, painovoimaa vähän'}];
// Pienestä isoon: jokainen saari alkaa pienellä valulla. n = nimi, m = rakennuksen malli, f = laatan muoto, r = laatan koko ruutuina, e = erikoisvalu
const KOHTEET=[
 ['Terassi','terassi','ell',5],['Rantasauna','sauna','suora',5],['Autotallin laatta','autotalli','nelio',6],['Jäätelökioski','kioski','kuusi',6],
 ['Leikkipuisto','leikki','ympyra',7],['Omakotitalo','talo','tee',8],['Lähikauppa','kauppa','levea',8],['Kyläkoulu','koulu','uu',9,1],
 ['Kahvila','kahvila','ell',7],['Huoltoasema','huolto','levea',7],['Kirjasto','kirjasto','kuusi',7],['Paloasema','palo','tee',8],
 ['Kerrostalo','kerrostalo','nelio',8],['Uimahalli','uima','allas',9],['Jäähalli','halli','soikio',9],['Tornitalo','torni','plus',10,1],
 ['Majakka','majakka','ympyra',7],['Kalatori','kalatori','levea',7],['Varasto','varasto','suora',8],['Tuulivoimala','tuuli','kuusi',8],
 ['Betonitehdas','tehdas','ell',9],['Konttisatama','kontti','levea',9],['Telakka','telakka','uu',10],['Lentokenttä','kentta','plus',11,1],
 ['Erämökki','mokki','nelio',7],['Poropirtti','poro','tee',8],['Iglukylä','iglu','soikio',8],['Hissiasema','hissi','suora',8],
 ['Tähtitorni','tahti','ympyra',9],['Kylpylä','kylpyla','allas',9],['Hyppyrimäki','hyppyri','ell',10],['Lumilinna','linna','plus',11,1],
 ['Mönkijätalli','monkija','suora',8],['Kuukasvihuone','kasvi','soikio',8],['Asuinkupoli','kupoli','ympyra',9],['Antenniasema','antenni','tee',9],
 ['Kraatterikaivos','kaivos','kuusi',10],['Aurinkovoimala','aurinko','levea',10],['Polttoaineasema','sailio','uu',11],['Laukaisualusta','raketti','plus',12,1]
].map((a,i)=>({i,n:a[0],m:a[1],f:a[2],r:a[3],e:!!a[4],s:i>>3}));
// vanhojen tallennusten järjestys (ennen kuin kohteet järjestettiin pienestä isoon)
const VANHA='autotalli terassi sauna talo leikki kioski kauppa koulu huolto kahvila kerrostalo palo uima kirjasto halli torni majakka kalatori varasto tuuli tehdas kontti telakka kentta mokki poro iglu hissi kylpyla hyppyri tahti linna kupoli aurinko monkija kasvi kaivos antenni sailio raketti'.split(' ');

const NK=KOHTEET.length,V={
 hinta0:120,hintaG:2.2,            // kohteen hinta = hinta0*hintaG^i, ensimmäinen ilmainen
 takaisin0:1500,takaisinG:1.22,     // montako sekuntia kohde maksaa itseään takaisin tasolla 1
 par0:.6,parG:1.3,               // parannuksen hinta suhteessa kohteeseen ja sen kasvu
 rajat:[10,25,50,75,100],          // näillä tasoilla tulot tuplaantuvat
 saari:.25,tahti:.02,keikkaS:60,poissa:[4,6,8,12],
 alku:[1.1,1.1,1.1,1.1,.7,.7,.7,.7],kohdeOsa:[.7,.4,.28,.15,.08], // valmis valu maksaa näin ison osan seuraavasta kohteesta
 keikkaOsa:[.4,.27,.16,.07,.035]};
const hinta=i=>i===0?0:Math.round(V.hinta0*Math.pow(V.hintaG,i-1));
const perus=i=>(i===0?.3:hinta(i)/(V.takaisin0*Math.pow(V.takaisinG,i)));
const tasoKerroin=l=>V.rajat.reduce((m,r)=>l>=r?m*2:m,1);

const KALUSTO=[
 {k:'pumppu',n:'Pumppuauto',d:'Betoni tulee nopeammin ja leveämmin',h:80},
 {k:'linjaari',n:'Linjaari',d:'Leveämpi lauta tasoittaa kerralla enemmän',h:140},
 {k:'hierto',n:'Hiertokone',d:'Isompi kone kiillottaa nopeammin',h:220},
 {k:'auto',n:'Betoniauto',d:'Keikoista 15 % enemmän rahaa',h:300},
 {k:'pomo',n:'Työnjohtaja',d:'Kaikki rakennukset tienaavat 8 % enemmän',h:600}];
const KMAX=25,KG=3.1;
const kalustoHinta=(S,k)=>{const a=KALUSTO.find(x=>x.k===k);return Math.round(a.h*Math.pow(KG,S.kal[k]))};

// Pullosarjat: 5 tavallista, 4 harvinaista, 2 eeppistä, 1 legendaarinen
const PULLOT=[['Työmaan limu',0,'#e8a33a'],['Sitruuna\u00ADpora',0,'#e6d63a'],['Vadelma\u00ADvasara',0,'#d8405e'],['Päärynä\u00ADpuomi',0,'#8cc152'],['Kolamiehen kola',0,'#6b3a24'],
 ['Mustikka\u00ADmylly',1,'#4a55b8'],['Lakka\u00ADlinjaari',1,'#f08a24'],['Tyrni\u00ADtärytin',1,'#f2b01e'],['Karpalo\u00ADkärry',1,'#b3203a'],
 ['Revontuli\u00ADsooda',2,'#2fd6a0'],['Kuukupla',2,'#b9c4f0'],['Kulta\u00ADsementti 1952',3,'#ffcf3a']].map((a,i)=>({i,n:a[0],r:a[1],c:a[2]}));
const HARV=[{n:'Tavallinen',p:.70,c:'#7d8b99'},{n:'Harvinainen',p:.245,c:'#2f86d6'},{n:'Eeppinen',p:.05,c:'#a14bd6'},{n:'Legendaarinen',p:.005,c:'#e8a200'}];
const SARJAT=[{r:0,k:'jammu',n:'Jammu',d:'Linjaarimestari: tasoitus 30 % nopeammin'},{r:1,k:'raimo',n:'Raimo',d:'Pumppumestari: betonia tulee 30 % enemmän'},
 {r:2,k:'sirkka',n:'Sirkka',d:'Hiertomestari: kone kiillottaa 30 % nopeammin'},{r:3,k:'kulta',n:'Kultainen betoniauto',d:'Kultainen pytty ja keikoista 50 % enemmän'}];

const TEHTAVAT=[{k:'valut',t:3,n:'Tee 3 valua'},{k:'tahdet',t:7,n:'Kerää 7 tähteä valuista'},{k:'tipit',t:12,n:'Kerää 12 tippiä rakennuksilta'},
 {k:'parannus',t:15,n:'Paranna rakennuksia 15 kertaa'},{k:'puhdas',t:1,n:'Tee valu ilman hukkaa'},{k:'kissa',t:2,n:'Hätistä 2 vierasta laatalta'},{k:'virtaus',t:2,n:'Pääse virtaukseen kahdessa valussa'}];
const SAAVUT=[
 {k:'v1',n:'Ensimmäinen laatta',f:S=>S.t.valut>=1},{k:'v10',n:'10 valua',f:S=>S.t.valut>=10},{k:'v50',n:'50 valua',f:S=>S.t.valut>=50},{k:'v200',n:'200 valua',f:S=>S.t.valut>=200},
 {k:'k5',n:'5 rakennusta',f:S=>rakennettu(S)>=5},{k:'k20',n:'20 rakennusta',f:S=>rakennettu(S)>=20},{k:'k40',n:'Kaikki 40 rakennusta',f:S=>rakennettu(S)>=40},
 {k:'t3',n:'Kolmen tähden valu',f:S=>S.t.kolme>=1},{k:'p5',n:'Viiden valun putki',f:S=>S.t.putkiMax>=5},{k:'l25',n:'Rakennus tasolle 25',f:S=>S.k.some(k=>k.l>=25)},
 {k:'l50',n:'Rakennus tasolle 50',f:S=>S.k.some(k=>k.l>=50)},{k:'kis',n:'Hätistä 20 vierasta',f:S=>S.t.kissa>=20},{k:'pul',n:'8 erilaista pulloa',f:S=>S.pul.filter(x=>x).length>=8},
 {k:'vk',n:'Neljä viikkovalua',f:S=>S.t.viikko>=4}];

// Kultasementin (KS) lähteet ja hinnat suoraan suunnitelmasta
const KS={tehtava:1,kaikki3:2,tyoviikko:10,viikkovalu:10,erikois:2,saavutus:5,saari:10,planeetta:50,yovuoro:[40,80,160],kahvi:10};
const ULKO=[
 {k:'ky_kelt',l:'kypara',n:'Keltainen kypärä',h:0,c:'#ffc21a'},{k:'ky_pun',l:'kypara',n:'Punainen kypärä',h:30,c:'#e23b2e'},{k:'ky_sin',l:'kypara',n:'Sininen kypärä',h:30,c:'#2878d8'},{k:'ky_pin',l:'kypara',n:'Pinkki kypärä',h:30,c:'#f0569a'},
 {k:'au_or',l:'auto',n:'Oranssi raita',h:0,c:'#f26a1b'},{k:'au_tur',l:'auto',n:'Turkoosi raita',h:60,c:'#12a5a0'},{k:'au_vio',l:'auto',n:'Violetti raita',h:60,c:'#7a4bd0'},{k:'au_mus',l:'auto',n:'Yönmusta',h:60,c:'#23262e'},
 {k:'pu_huo',l:'puku',n:'Huomioliivi',h:0,c:'#c6ee2e'},{k:'pu_mer',l:'puku',n:'Merimiesporukka',h:120,c:'#2b5fb0'},{k:'pu_avar',l:'puku',n:'Astronauttiporukka',h:120,c:'#eef2f6'}];

const pv=n=>n<10?'0'+n:''+n,paiva=d=>d.getFullYear()+'-'+pv(d.getMonth()+1)+'-'+pv(d.getDate());
const viikko=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);x.setDate(x.getDate()-(x.getDay()+6)%7);return paiva(x)};
function siemen(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function uusi(nyt){return{v:1,j:2,eur:0,ks:0,aika:nyt,alku:nyt,peliaika:0,k:KOHTEET.map(()=>({l:0,t:0,m:0})),saari:0,
 kal:{pumppu:0,linjaari:0,hierto:0,auto:0,pomo:0},pul:PULLOT.map(()=>0),laat:0,laatTyhja:0,yo:0,boost:0,
 omat:['ky_kelt','au_or','pu_huo'],puk:{kypara:'ky_kelt',auto:'au_or',puku:'pu_huo'},putki:0,
 pvt:null,vk:null,vv:null,saav:{},t:{valut:0,kolme:0,putkiMax:0,kissa:0,viikko:0,tienattu:0},
 his:[],ase:{musa:1,aani:1,tarina:1,tavoitteet:1},ohje:0}}
const rakennettu=S=>S.k.reduce((n,k)=>n+(k.l>0),0),tahdet=S=>S.k.reduce((n,k)=>n+k.t,0);
const saariValmis=(S,s)=>S.k.slice(s*8,s*8+8).every(k=>k.l>0),valmiitSaaret=S=>SAARET.reduce((n,_,i)=>n+saariValmis(S,i),0);
const kerroin=S=>(1+V.saari*valmiitSaaret(S))*(1+V.tahti*tahdet(S))*(1+.08*S.kal.pomo);
const kohdeTulo=(S,i)=>{const k=S.k[i];return k.l?perus(i)*k.l*tasoKerroin(k.l)*kerroin(S):0};
const tulo=(S,nyt)=>{let t=0;for(let i=0;i<NK;i++)t+=kohdeTulo(S,i);return t*(nyt&&S.boost>nyt?2:1)};
const parHinta=(S,i)=>Math.max(5,(i?hinta(i):25)*V.par0*Math.pow(V.parG,S.k[i].l-1));
function parMonta(S,i,n){let h=0,k=0,l=S.k[i].l;while(k<(n||1)){const x=Math.max(5,(i?hinta(i):25)*V.par0*Math.pow(V.parG,l-1));if(n==='max'&&h+x>S.eur)break;h+=x;l++;k++;if(n!=='max'&&k>=n)break;if(k>200)break}return{h,k}}
const sarja=(S,r)=>PULLOT.filter(p=>p.r===r).every(p=>S.pul[p.i]>0);
const seuraava=S=>{const i=S.k.findIndex(k=>!k.l);return i<0?null:i};

function lisaa(S,e){S.eur+=e;S.t.tienattu+=e}
function kuluta(S,dt,nyt){lisaa(S,tulo(S,nyt)*dt);S.aika=nyt}
/* Poissaolon tuotto: enintään yövuoron sallima tuntimäärä, kahvitauon tupla vain sen omalta ajalta */
function poissa(S,nyt){const s=Math.max(0,(nyt-S.aika)/1000),max=V.poissa[S.yo]*3600,a=Math.min(s,max),b=Math.min(a,Math.max(0,(S.boost-S.aika)/1000));
 const e=tulo(S)*(a+b);lisaa(S,e);S.aika=nyt;return{e,s,a,taynna:s>max}}

function paivita(S,nyt){const d=new Date(nyt),p=paiva(d),v=viikko(d);
 if(!S.pvt||S.pvt.p!==p){const r=siemen('pv'+p),a=TEHTAVAT.map((t,i)=>i),o=[];while(o.length<3)o.push(a.splice(Math.floor(r()*a.length),1)[0]);
  if(!o.includes(0)&&!o.includes(1))o[0]=0;S.pvt={p,t:o.map(i=>({i,n:0,ok:0})),bonus:0}}
 if(!S.vk||S.vk.v!==v)S.vk={v,p:[],ok:0};
 if(!S.vv||S.vv.v!==v)S.vv={v,paras:0,t:0,ok:0}}
/* Kirjaa tapahtuman päivän tehtäviin. Palauttaa valmistuneiden nimet */
function kirjaa(S,k,n,nyt){paivita(S,nyt);const o=[];for(const t of S.pvt.t){const T=TEHTAVAT[t.i];if(T.k!==k||t.ok)continue;t.n=Math.min(T.t,t.n+n);if(t.n>=T.t){t.ok=1;S.ks+=KS.tehtava;o.push({n:T.n,ks:KS.tehtava})}}
 if(!S.pvt.bonus&&S.pvt.t.every(t=>t.ok)){S.pvt.bonus=1;S.ks+=KS.kaikki3;o.push({n:'Kaikki päivän tehtävät',ks:KS.kaikki3})}return o}
function saavutukset(S){const o=[];for(const a of SAAVUT)if(!S.saav[a.k]&&a.f(S)){S.saav[a.k]=1;S.ks+=KS.saavutus;o.push({n:a.n,ks:KS.saavutus})}return o}

const putkiKerroin=S=>1+.2*Math.min(5,S.putki);
/* Keikka maksaa aina vähintään sovitun osan seuraavasta kohteesta, joten siihen ei tarvitse grindata */
const osaSeur=(S,f)=>{const n=seuraava(S);return n===null?0:hinta(n)*f(n)};
const keikkaPalkka=(S,nyt)=>Math.max(30,tulo(S)*V.keikkaS*(1+.15*S.kal.auto)*(sarja(S,3)?1.5:1),osaSeur(S,n=>V.keikkaOsa[n>>3]));
/* Valun tulos. laji: 'kohde' | 'keikka' | 'viikko'. r={tahdet,laatu,hukka,kissa,virtaus} */
function valuValmis(S,laji,i,r,nyt,rnd){rnd=rnd||Math.random;paivita(S,nyt);const o={eur:0,ks:0,tav:[],tahdet:r.tahdet,putki:0};
 S.t.valut++;S.t.kissa+=r.kissa||0;if(r.tahdet>=3){S.t.kolme++;S.putki=Math.min(5,S.putki+1)}else S.putki=Math.max(0,S.putki-1);
 S.t.putkiMax=Math.max(S.t.putkiMax,r.tahdet>=3?(S.t.putkiNyt=(S.t.putkiNyt||0)+1):(S.t.putkiNyt=0));
 const pal=keikkaPalkka(S)*(.5+r.tahdet*.25)*putkiKerroin(S);
 if(laji==='kohde'){const k=S.k[i],eka=!k.l;k.t=Math.max(k.t,r.tahdet);if(eka){k.l=1;k.m=0;
   if(KOHTEET[i].e){S.ks+=KS.erikois;o.tav.push({n:'Erikoisvalu',ks:KS.erikois})}
   if(saariValmis(S,KOHTEET[i].s)){const g=KOHTEET[i].s===3?KS.planeetta:KOHTEET[i].s===4?KS.planeetta:KS.saari;S.ks+=g;o.saari=KOHTEET[i].s;o.tav.push({n:SAARET[KOHTEET[i].s].n+' valmis',ks:g})}}
  o.eur=Math.max(pal*.6,eka?osaSeur(S,()=>i<8?V.alku[i]:V.kohdeOsa[i>>3])*(i<4?1:.5+r.tahdet*.25):0)}
 else if(laji==='keikka')o.eur=pal;
 else{o.eur=pal;const p=Math.round(r.pisteet||0);o.ennatys=p>S.vv.paras;if(o.ennatys){S.vv.paras=p;S.vv.t=r.tahdet}if(!S.vv.ok){S.vv.ok=1;S.t.viikko++;S.ks+=KS.viikkovalu;o.tav.push({n:'Viikkovalu tehty',ks:KS.viikkovalu})}}
 lisaa(S,o.eur);
 const p=paiva(new Date(nyt));if(!S.vk.p.includes(p))S.vk.p.push(p);
 if(!S.vk.ok&&S.vk.p.length>=4){S.vk.ok=1;S.ks+=KS.tyoviikko;o.tav.push({n:'Työviikko täynnä',ks:KS.tyoviikko})}
 o.tav.push(...kirjaa(S,'valut',1,nyt),...kirjaa(S,'tahdet',r.tahdet,nyt));
 if(!r.hukka)o.tav.push(...kirjaa(S,'puhdas',1,nyt));if(r.kissa)o.tav.push(...kirjaa(S,'kissa',r.kissa,nyt));if(r.virtaus)o.tav.push(...kirjaa(S,'virtaus',1,nyt));
 o.tav.push(...saavutukset(S));
 S.laatTyhja++;if(S.t.valut===2||rnd()<.32+(r.tahdet>=3?.18:0)||S.laatTyhja>=4){S.laatTyhja=0;o.laatikko=1;S.laat++}
 o.ks=o.tav.reduce((a,t)=>a+t.ks,0);o.putki=S.putki;return o}
/* Limulaatikko: 1–3 pulloa. Vain pelaamalla, ei koskaan rahalla */
function avaaLaatikko(S,rnd){rnd=rnd||Math.random;if(S.laat<1)return null;S.laat--;S.avattu=(S.avattu||0)+1;const n=1+(rnd()<.45)+(rnd()<.15),o=[];
 for(let j=0;j<n;j++){let x=rnd(),r=0;while(r<3&&(x-=HARV[r].p)>0)r++;if(S.avattu%60===0&&j===0)r=3;
  let ps=PULLOT.filter(p=>p.r===r);const u=ps.filter(p=>!S.pul[p.i]);if(u.length&&rnd()<.35)ps=u;const p=ps[Math.floor(rnd()*ps.length)],uusiP=!S.pul[p.i],en=sarja(S,r);
  S.pul[p.i]++;let e=0;if(!uusiP){e=Math.max(20,tulo(S)*[20,60,240,900][r]);lisaa(S,e)}o.push({p,uusi:uusiP,pantti:e,sarja:!en&&sarja(S,r)?SARJAT[r]:null})}
 return{pullot:o,tav:saavutukset(S)}}

const osta={
 kohde(S,i){if(seuraava(S)!==i||S.k[i].m)return S.k[i].m===1;const h=hinta(i);if(S.eur<h)return false;S.eur-=h;S.k[i].m=1;return true},
 parannus(S,i,n,nyt){const p=parMonta(S,i,n);if(!p.k||p.h>S.eur)return null;S.eur-=p.h;const a=tasoKerroin(S.k[i].l);S.k[i].l+=p.k;return{k:p.k,tupla:tasoKerroin(S.k[i].l)>a,tav:[...kirjaa(S,'parannus',p.k,nyt),...saavutukset(S)]}},
 kalusto(S,k){if(S.kal[k]>=KMAX)return false;const h=kalustoHinta(S,k);if(S.eur<h)return false;S.eur-=h;S.kal[k]++;return true},
 yovuoro(S){if(S.yo>2||S.ks<KS.yovuoro[S.yo])return false;S.ks-=KS.yovuoro[S.yo];S.yo++;return true},
 kahvi(S,nyt){if(S.ks<KS.kahvi)return false;S.ks-=KS.kahvi;S.boost=Math.max(nyt,S.boost)+30*60000;return true},
 ulko(S,k){const u=ULKO.find(x=>x.k===k);if(!S.omat.includes(k)){if(S.ks<u.h)return false;S.ks-=u.h;S.omat.push(k)}S.puk[u.l]=k;return true}};

/* Yksi näkyvä seuraava tavoite kerrallaan */
function tavoite(S){const i=seuraava(S);if(i===null)return{t:'Saaristo on valmis. Hio valut kolmeen tähteen!'};const s=KOHTEET[i].s,j=s*8+8-i,h=hinta(i);
 if(S.k[i].m||S.eur>=h)return{i,ok:1,t:KOHTEET[i].n+' odottaa valua',a:j===1?SAARET[s].n+' valmistuu tästä':'Vielä '+j+' valua, ja '+SAARET[s].n+' on valmis'};
 return{i,t:KOHTEET[i].n,p:S.eur/h,h,a:j===1?SAARET[s].n+' valmistuu tästä':'Vielä '+j+' valua, ja '+SAARET[s].n+' on valmis'}}

const YKS=['','t','M','mrd','bilj.','brd','trilj.','trd'];
function raha(x){x=Math.floor(x);if(x<10000)return x.toLocaleString('fi-FI')+' €';let e=0;while(x>=1000&&e<YKS.length-1){x/=1000;e++}return x.toLocaleString('fi-FI',{maximumFractionDigits:x<100?1:0})+' '+YKS[e]+' €'}
const sek=x=>x<10?x.toLocaleString('fi-FI',{maximumFractionDigits:1})+' €':raha(x);

function lataa(txt,nyt){const o=JSON.parse(txt);if(!o||o.v!==1||!Array.isArray(o.k))throw Error('Tallennus ei kelpaa');if(!o.j){o.k=KOHTEET.map(k=>o.k[VANHA.indexOf(k.m)]);o.j=2}const u=uusi(nyt),S=Object.assign(u,o);S.k=KOHTEET.map((_,i)=>Object.assign({l:0,t:0,m:0},o.k[i]));
 S.kal=Object.assign(uusi(nyt).kal,o.kal);S.t=Object.assign(uusi(nyt).t,o.t);S.ase=Object.assign(uusi(nyt).ase,o.ase);S.puk=Object.assign(uusi(nyt).puk,o.puk);S.pul=PULLOT.map((_,i)=>(o.pul||[])[i]||0);
 for(const f of['eur','ks'])if(!isFinite(S[f])||S[f]<0)S[f]=0;if(!isFinite(S.aika)||S.aika>nyt)S.aika=nyt;return S}

root.T={SAARET,KOHTEET,KALUSTO,KMAX,PULLOT,HARV,SARJAT,TEHTAVAT,SAAVUT,KS,ULKO,V,NK,hinta,perus,tasoKerroin,kalustoHinta,paiva,viikko,siemen,uusi,rakennettu,tahdet,saariValmis,valmiitSaaret,kerroin,kohdeTulo,tulo,parHinta,parMonta,sarja,seuraava,lisaa,kuluta,poissa,paivita,kirjaa,saavutukset,putkiKerroin,keikkaPalkka,valuValmis,avaaLaatikko,osta,tavoite,raha,sek,lataa};
if(typeof module!=='undefined')module.exports=root.T;
})(typeof globalThis!=='undefined'?globalThis:this);
