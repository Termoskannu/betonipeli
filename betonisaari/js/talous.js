/* Betonisaari: talous ja tallennettava tila. Pelkkää laskentaa ilman piirtoa,
   jotta sama koodi pyörii pelissä ja etenemissimulaatiossa (tyokalut/simulaatio.js). */
(function(root){
'use strict';
/* Alueet samassa järjestyksessä kuin Betonipelissä: kortteli, kaupunki, Suomi, sitten maapallon mantereet, Kuu ja Mars.
   pl = planeetta, sc = kartan numero (grafiikka.js SC), k = kohteet pienestä isoon. Viimeinen kohde on erikoisvalu. */
const ALUEET=[
 {n:'Kortteli',d:'Terasseja, katoksia ja ensimmäiset laatat',pl:0,sc:0,r:5,k:['Terassi','Grillipaikka','Kuistin laatta','Pihakivetys','Saunan lattia','Pyöräkatos','Autokatos','Autotallin pohja']},
 {n:'Kaupunki',d:'Kauppoja, kerrostaloja ja iso stadion',pl:0,sc:1,r:7,k:['Leikkipaikka','Kaupan lattia','Koulun piha','Rivitalo','Parkkihalli','Kerrostalon pohja','Silta','Stadion']},
 {n:'Suomi',d:'Navetoita, tehtaita, pato ja lentokenttä',pl:0,sc:2,r:8,k:['Navetta','Laituri','Varasto','Tehdas','Rautatieasema','Kauppakeskus','Pato','Lentokenttä']},
 {n:'Eurooppa',d:'Linnoja, tuulimyllyjä ja ristikkotaloja',pl:0,sc:4,r:11,k:['Vanhakaupunki','Jokikaupunki','Tehdaskaupunki','Rannikkokaupunki','Suurlentokenttä','Pääkaupunki','Satama','Vuoritunneli']},
 {n:'Aasia',d:'Pagodeja, bambua ja kirsikkapuita',pl:0,sc:5,r:11,k:['Temppelikaupunki','Palmusaari','Elektroniikkatehdas','Satamakaupunki','Teknologiakaupunki','Megakaupunki','Temppeliaukio','Luotijunan rata']},
 {n:'Afrikka',d:'Savannia, akaasioita ja kirahveja',pl:0,sc:6,r:11,k:['Savannikaupunki','Savannin jokikaupunki','Kaivoskaupunki','Satamakaupunki','Aavikon lentokenttä','Miljoonakaupunki','Savannin silta','Aavikkokaupunki']},
 {n:'Pohjois-Amerikka',d:'Pilvenpiirtäjiä, preeriaa ja kaktuksia',pl:0,sc:7,r:11,k:['Esikaupunki','Jokikaupunki','Autotehtaat','Rantakaupunki','Jättilentokenttä','Pilvenpiirtäjäkaupunki','Moottoritieliittymä','Pilvenpiirtäjä']},
 {n:'Etelä-Amerikka',d:'Sademetsää, laamoja ja karnevaalit',pl:0,sc:8,r:11,k:['Karnevaalikaupunki','Viidakkokaupunki','Kahvipaahtimon varasto','Rantakaupunki','Vuoriston lentokenttä','Vuoristokaupunki','Sademetsän silta','Karnevaalikatu']},
 {n:'Australia',d:'Punaista hiekkaa, kenguruita ja Uluru',pl:0,sc:9,r:11,k:['Puutarhakaupunki','Saarikaupunki','Villavarasto','Rannikkokaupunki','Kaivoskaupunki','Outbackin kaupunki','Outbackin lentokenttä','Oopperatalo']},
 {n:'Etelämanner',d:'Jäätä, pingviinejä ja tutkimusasemia',pl:0,sc:10,r:11,k:['Tutkimushalli','Jääkaupunki','Voimala-alue','Jääsatama','Jäätikkökaupunki','Jäälentokenttä','Tutkimuskaupunki','Napa-asema']},
 {n:'Rauhan meri',d:'Tasanko, jonne ensimmäiset kävijät laskeutuivat',pl:1,sc:1,r:9,k:['Aurinkovoimala','Mönkijätalli','Asuntomoduuli','Laskeutumisalusta']},
 {n:'Myrskyjen valtameri',d:'Valtava tumma tasanko Kuun länsilaidalla',pl:1,sc:2,r:9,k:['Kaukoantennit','Happitehdas','Aurinkovoimala','Kuuasema']},
 {n:'Tycho-kraateri',d:'Kirkas kraateri ja paljon lohkareita',pl:1,sc:3,r:10,k:['Mönkijätalli','Asuntomoduuli','Kaukoantennit','Teleskooppi']},
 {n:'Etelänapa',d:'Ikuisen varjon kraatereissa on jäätä',pl:1,sc:4,r:10,k:['Happitehdas','Aurinkovoimala','Asuntomoduuli','Jääkaivos']},
 {n:'Pimeä puoli',d:'Puoli, jota Maasta ei koskaan näe',pl:1,sc:5,r:11,k:['Kaukoantennit','Mönkijätalli','Massakiihdytin','Kuukaupunki']},
 {n:'Utopia-tasanko',d:'Laaja tasanko, hyvä paikka siirtokunnalle',pl:2,sc:1,r:9,k:['Perunakasvimaa','Mönkijätalli','Asuntomoduuli','Kasvihuonekupoli']},
 {n:'Valles Marineris',d:'Aurinkokunnan suurin kanjoni',pl:2,sc:2,r:10,k:['Vesisäiliöt','Aurinkovoimala','Asuntomoduuli','Kanjonisilta']},
 {n:'Hellas-allas',d:'Syvä allas, jossa pölymyrskyt viihtyvät',pl:2,sc:3,r:10,k:['Mönkijätalli','Perunakasvimaa','Vesisäiliöt','Vesitehdas']},
 {n:'Pohjoinen napajää',d:'Jäätä ja hiilidioksidihuurretta',pl:2,sc:4,r:11,k:['Asuntomoduuli','Aurinkovoimala','Vesisäiliöt','Napajäätikön kaivos']},
 {n:'Olympus Mons',d:'Aurinkokunnan korkein tulivuori',pl:2,sc:5,r:11,k:['Aurinkovoimala','Perunakasvimaa','Olympus-asema','Terraformaattori']}];
const PLANEETAT=[{n:'Maa',ga:'Maan',ill:'Maahan'},{n:'Kuu',ga:'Kuun',ill:'Kuuhun'},{n:'Mars',ga:'Marsin',ill:'Marsiin'}],PAD=/halli|varasto|tehdas|talli|kaupan|kauppakeskus|navetta|laboratorio/i;
/* n = nimi, a = alue, j = monesko alueella, r = laatan koko ruutuina, e = erikoisvalu, pad = sirotelattia */
const KOHTEET=[];ALUEET.forEach((A,a)=>{A.i=a;A.alku=KOHTEET.length;A.k.forEach((n,j)=>KOHTEET.push({i:KOHTEET.length,n,a,j,r:A.r+(A.k.length>4?j>>1:j),e:j===A.k.length-1,pad:a>0&&PAD.test(n)}));A.lkm=A.k.length});
// vanhojen tallennusten järjestys (ennen kuin kohteet järjestettiin pienestä isoon)
const VANHA='autotalli terassi sauna talo leikki kioski kauppa koulu huolto kahvila kerrostalo palo uima kirjasto halli torni majakka kalatori varasto tuuli tehdas kontti telakka kentta mokki poro iglu hissi kylpyla hyppyri tahti linna kupoli aurinko monkija kasvi kaivos antenni sailio raketti'.split(' ');

const NK=KOHTEET.length,V={
 hinta0:120,hintaG:2.2,hintaG2:1.4,taite:23, // hinta kasvaa nopeasti Suomen loppuun asti ja mantereilla rauhallisemmin
 takaisin0:1500,takaisinG:1.22,takaisinG2:1.02, // montako sekuntia kohde maksaa itseään takaisin tasolla 1
 par0:.6,parG:1.3,               // parannuksen hinta suhteessa kohteeseen ja sen kasvu
 rajat:[10,25,50,75,100],          // näillä tasoilla tulot tuplaantuvat
 saari:.25,tahti:.02,planeetta:.25,keikkaS:60,poissa:[4,6,8,12],
 alku:[1.1,1.1,1.1,1.1,.7,.7,.7,.7],kohdeOsa:[.7,.42,.3,.34,.32,.3,.28,.26,.25,.24,.3], // valmis valu maksaa näin ison osan seuraavasta kohteesta (alueen järjestyksen mukaan)
 keikkaOsa:[.4,.27,.2,.2,.19,.18,.17,.16,.15,.15,.2]};
const osa=(l,o)=>l[Math.min(o,l.length-1)];
/* hinta ja tuotto riippuvat siitä, monentenako kohde valetaan: mantereet saa valita vapaassa järjestyksessä */
const sijaC=new WeakMap(),sija=(S,i)=>{const a=KOHTEET[i].a,key=S.jarj.join();let c=sijaC.get(S);if(!c||c.key!==key){c={key,m:{}};let n=0;for(const q of S.jarj){c.m[q]=n;n+=ALUEET[q].lkm}c.n=n;sijaC.set(S,c)}return(c.m[a]==null?c.n:c.m[a])+KOHTEET[i].j};
const hintaN=n=>n<=0?0:Math.round(V.hinta0*Math.pow(V.hintaG,Math.min(n,V.taite)-1)*Math.pow(V.hintaG2,Math.max(0,n-V.taite)));
const hinta=(S,i)=>hintaN(sija(S,i));
const perusN=n=>(n===0?.3:hintaN(n)/(V.takaisin0*Math.pow(V.takaisinG,Math.min(n,V.taite))*Math.pow(V.takaisinG2,Math.max(0,n-V.taite))));
const perus=(S,i)=>perusN(sija(S,i));
const tasoKerroin=l=>V.rajat.reduce((m,r)=>l>=r?m*2:m,1);

const KALUSTO=[
 {k:'pumppu',n:'Pumppuauto',d:'Betoni tulee nopeammin ja leveämmin',h:80},
 {k:'linjaari',n:'Linjaari',d:'Leveämpi lauta tasoittaa kerralla enemmän',h:140},
 {k:'hierto',n:'Hiertokone',d:'Isompi kone kiillottaa nopeammin',h:220},
 {k:'auto',n:'Betoniauto',d:'Keikoista 15 % enemmän rahaa',h:300},
 {k:'pomo',n:'Työnjohtaja',d:'Kaikki kohteet tienaavat 8 % enemmän',h:600}];
const KMAX=40,KG=3.1;
const kalustoHinta=(S,k)=>{const a=KALUSTO.find(x=>x.k===k);return Math.round(a.h*Math.pow(KG,S.kal[k]))};

/* Keräily: harvinaiset asut, kypärätarrat ja maamerkkikortit (kortit saa kartalta, katso kartta.js) */
const ASUT=[
 {k:'viikinki',n:'Viikinki',a:3},{k:'panda',n:'Panda',a:4},{k:'leijona',n:'Leijona',a:5},{k:'cowboy',n:'Cowboy',a:6},{k:'laama',n:'Laama',a:7},{k:'kenguru',n:'Kenguru',a:8},{k:'pingviini',n:'Pingviini',a:9},
 {k:'robotti',n:'Robotti',p:0},{k:'astro',n:'Astronautti',p:1},{k:'marsu',n:'Marsilainen',p:2},
 {k:'merirosvo',n:'Merirosvo'},{k:'karhu',n:'Karhu'},{k:'kummitus',n:'Kummitus'},{k:'bossman',n:'Kultainen Bossman'}];
const TARRAT=[['grilliauki','Grilli','#e2483b'],['varjo','Päivänvarjo','#ffffff'],['kioski','Kioski','#ffc21a'],['bussi','Bussi','#3fae4a'],['lato','Lato','#c0392b'],['puu|32|0','Koivu','#7fbf4a'],['torni','Linnantorni','#3a5a8a'],['ristikko','Ristikkotalo','#d8683a'],['kirsikka','Kirsikkapuu','#f48ab0'],['lPandametsä','Panda','#f4f4f4'],
 ['lNorsut','Norsu','#8a8aa0'],['baobab','Baobab','#5fa040'],['kaktus','Kaktus','#3f9a50'],['lBiisonit','Biisoni','#7a4a28'],['palmu','Palmu','#35b050'],['sakki','Kahvisäkki','#c89a5a'],['lKengurut','Kenguru','#c8783a'],['lKoala','Koala','#a4a4b4'],['lKeisaripingviinit','Pingviini','#26262e'],['jaalohkare','Jäälohkare','#9ad0f0'],
 ['paneeli','Aurinkopaneeli','#3a6ac8'],['kupu','Kuukupoli','#f0e8d8'],['kivi','Kuukivi','#8a8278'],['jaa','Kuun jää','#c8e8ff'],['moduuli','Asuntomoduuli','#dfe6ea'],['pensas','Marsin pensas','#4fb050'],['lGrand Canyon','Kanjoni','#e07a48'],['isosailio','Vesisäiliö','#3fb0d8'],['asema','Napa-asema','#e0402c'],['lCotopaxi','Tulivuori','#ff6a1a']].map((t,i)=>({i,k:t[0],n:t[1],c:t[2],a:i<20?i>>1:i-10}));
/* tekijät liittyvät porukkaan, kun asuja on tarpeeksi */
const TEKIJAT=[{t:1,k:'jammu',n:'Jammu',d:'Linjaarimestari: liippaus 30 % nopeammin'},{t:3,k:'raimo',n:'Raimo',d:'Pumppumestari: betonia tulee 30 % enemmän'},
 {t:6,k:'sirkka',n:'Sirkka',d:'Hiertomestari: kone hiertää 30 % nopeammin'},{t:ASUT.length,k:'kulta',n:'Kultainen betoniauto',d:'Kultainen pytty ja keikoista 50 % enemmän'}];
const VIERAS=.05; // näin suuressa osassa valuista laatalle tulee vieras, jolla on harvinainen asu

const TEHTAVAT=[{k:'valut',t:3,n:'Tee 3 valua'},{k:'tahdet',t:7,n:'Kerää 7 tähteä valuista'},{k:'tipit',t:12,n:'Kerää 12 tippiä kartalta'},
 {k:'parannus',t:15,n:'Paranna kohteita 15 kertaa'},{k:'puhdas',t:1,n:'Tee valu, jossa korot ovat oikein'},{k:'korko',t:5,n:'Ota 5 täydellistä korkoa'},{k:'virtaus',t:2,n:'Pääse virtaukseen kahdessa valussa'}];
const SAAVUT=[
 {k:'v1',n:'Ensimmäinen laatta',f:S=>S.t.valut>=1},{k:'v10',n:'10 valua',f:S=>S.t.valut>=10},{k:'v50',n:'50 valua',f:S=>S.t.valut>=50},{k:'v200',n:'200 valua',f:S=>S.t.valut>=200},
 {k:'k5',n:'5 kohdetta',f:S=>rakennettu(S)>=5},{k:'k20',n:'20 kohdetta',f:S=>rakennettu(S)>=20},{k:'k40',n:'40 kohdetta',f:S=>rakennettu(S)>=40},
 {k:'t3',n:'Kolmen tähden valu',f:S=>S.t.kolme>=1},{k:'p5',n:'Viiden valun putki',f:S=>S.t.putkiMax>=5},{k:'l25',n:'Kohde tasolle 25',f:S=>S.k.some(k=>k.l>=25)},
 {k:'l50',n:'Kohde tasolle 50',f:S=>S.k.some(k=>k.l>=50)},{k:'kor50',n:'50 täydellistä korkoa',f:S=>S.t.korot>=50},{k:'man',n:'Ensimmäinen manner valettu',f:S=>ALUEET.some((A,a)=>a>2&&alueValmis(S,a))},
 {k:'pl0',n:'Maapallo valettu',f:S=>planeettaValmis(S,0)},{k:'pl1',n:'Kuu valettu',f:S=>planeettaValmis(S,1)},{k:'pl2',n:'Mars valettu',f:S=>planeettaValmis(S,2)},
 {k:'asu1',n:'Ensimmäinen harvinainen asu',f:S=>S.asut.length>=1},{k:'asu7',n:'7 harvinaista asua',f:S=>S.asut.length>=7},{k:'tar10',n:'10 kypärätarraa',f:S=>S.tarrat.filter(x=>x).length>=10},{k:'kor10',n:'10 maamerkkikorttia',f:S=>S.kortit.length>=10},
 {k:'vk',n:'Neljä viikkovalua',f:S=>S.t.viikko>=4}];

// Kultasementin (KS) lähteet ja hinnat suoraan suunnitelmasta
const KS={tehtava:1,kaikki3:2,tyoviikko:10,viikkovalu:10,erikois:2,saavutus:5,alue:10,kortti:1,tupla:5,planeetta:50,yovuoro:[40,80,160],kahvi:10};
const ULKO=[
 {k:'ky_kelt',l:'kypara',n:'Keltainen kypärä',h:0,c:'#ffc21a'},{k:'ky_pun',l:'kypara',n:'Punainen kypärä',h:30,c:'#e23b2e'},{k:'ky_sin',l:'kypara',n:'Sininen kypärä',h:30,c:'#2878d8'},{k:'ky_pin',l:'kypara',n:'Pinkki kypärä',h:30,c:'#f0569a'},
 {k:'au_or',l:'auto',n:'Oranssi raita',h:0,c:'#f26a1b'},{k:'au_tur',l:'auto',n:'Turkoosi raita',h:60,c:'#12a5a0'},{k:'au_vio',l:'auto',n:'Violetti raita',h:60,c:'#7a4bd0'},{k:'au_mus',l:'auto',n:'Yönmusta',h:60,c:'#23262e'},
 {k:'pu_huo',l:'puku',n:'Huomioliivi',h:0,c:'#c6ee2e'},{k:'pu_mer',l:'puku',n:'Merimiesporukka',h:120,c:'#2b5fb0'},{k:'pu_avar',l:'puku',n:'Astronauttiporukka',h:120,c:'#eef2f6'}];

const pv=n=>n<10?'0'+n:''+n,paiva=d=>d.getFullYear()+'-'+pv(d.getMonth()+1)+'-'+pv(d.getDate());
const viikko=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);x.setDate(x.getDate()-(x.getDay()+6)%7);return paiva(x)};
function siemen(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function uusi(nyt){return{v:1,j:3,eur:0,ks:0,aika:nyt,alku:nyt,peliaika:0,k:KOHTEET.map(()=>({l:0,t:0,m:0})),alue:0,jarj:[0],
 kal:{pumppu:0,linjaari:0,hierto:0,auto:0,pomo:0},asut:[],asu:null,porukkaAsu:0,tarrat:TARRAT.map(()=>0),tarra:null,kortit:[],tek:{},valuja:0,yo:0,boost:0,
 omat:['ky_kelt','au_or','pu_huo'],puk:{kypara:'ky_kelt',auto:'au_or',puku:'pu_huo'},putki:0,
 pvt:null,vk:null,vv:null,saav:{},t:{valut:0,kolme:0,putkiMax:0,kissa:0,korot:0,viikko:0,tienattu:0},
 his:[],ase:{musa:1,aani:1,tarina:1,tavoitteet:1},ohje:0}}
const rakennettu=S=>S.k.reduce((n,k)=>n+(k.l>0),0),tahdet=S=>S.k.reduce((n,k)=>n+k.t,0);
const alueTehty=(S,a)=>{const A=ALUEET[a];let n=0;for(let j=0;j<A.lkm;j++)n+=S.k[A.alku+j].l>0;return n},alueValmis=(S,a)=>alueTehty(S,a)>=ALUEET[a].lkm,valmiitAlueet=S=>ALUEET.reduce((n,_,a)=>n+alueValmis(S,a),0);
const planeettaValmis=(S,p)=>ALUEET.every((A,a)=>A.pl!==p||alueValmis(S,a)),valmiitPlaneetat=S=>PLANEETAT.reduce((n,_,p)=>n+planeettaValmis(S,p),0);
const kerroin=S=>(1+V.saari*valmiitAlueet(S))*(1+V.planeetta*valmiitPlaneetat(S))*(1+V.tahti*tahdet(S))*(1+.08*S.kal.pomo);
const tekija=(S,i)=>!!S.tek[TEKIJAT[i].k]||S.asut.length>=TEKIJAT[i].t;
const kohdeTulo=(S,i)=>{const k=S.k[i];return k.l?perus(S,i)*k.l*tasoKerroin(k.l)*kerroin(S):0};
const tulo=(S,nyt)=>{let t=0;for(let i=0;i<NK;i++)t+=kohdeTulo(S,i);return t*(nyt&&S.boost>nyt?2:1)};
const parHinta=(S,i)=>Math.max(5,Math.max(25,hinta(S,i))*V.par0*Math.pow(V.parG,S.k[i].l-1));
function parMonta(S,i,n){let h=0,k=0,l=S.k[i].l;while(k<(n||1)){const x=Math.max(5,Math.max(25,hinta(S,i))*V.par0*Math.pow(V.parG,l-1));if(n==='max'&&h+x>S.eur)break;h+=x;l++;k++;if(n!=='max'&&k>=n)break;if(k>200)break}return{h,k}}
/* työn alla oleva alue on järjestyksen viimeinen. Kun se on valmis, seuraava alue avataan (avaaAlue) */
const seuraava=S=>{const A=ALUEET[S.jarj[S.jarj.length-1]];for(let j=0;j<A.lkm;j++)if(!S.k[A.alku+j].l)return A.alku+j;return null};
/* alueet, jotka voi nyt avata: ensin kortteli, kaupunki ja Suomi, sitten planeetan alueet vapaassa järjestyksessä */
const avattavat=S=>{if(seuraava(S)!==null)return[];if(S.jarj.length<3)return[S.jarj.length];const pl=ALUEET[S.jarj[S.jarj.length-1]].pl,v=p=>ALUEET.filter(A=>A.pl===p&&!S.jarj.includes(A.i)).map(A=>A.i);const o=v(pl);return o.length?o:pl<2?v(pl+1):[]};
const avaaAlue=(S,a)=>{if(!avattavat(S).includes(a))return false;S.jarj.push(a);S.alue=a;return true};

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
const osaSeur=(S,f)=>{const n=seuraava(S);if(n!==null)return hinta(S,n)*f(S.jarj.length-1);return S.jarj.length<ALUEET.length?hintaN(rakennettu(S))*f(S.jarj.length):0};
const keikkaPalkka=(S,nyt)=>Math.max(30,tulo(S)*V.keikkaS*(1+.15*S.kal.auto)*(tekija(S,3)?1.5:1),osaSeur(S,o=>osa(V.keikkaOsa,o)));
/* Valun tulos. laji: 'kohde' | 'keikka' | 'viikko'. r={tahdet,laatu,hukka,kissa,virtaus} */
function valuValmis(S,laji,i,r,nyt,rnd){rnd=rnd||Math.random;paivita(S,nyt);const o={eur:0,ks:0,tav:[],tahdet:r.tahdet,putki:0};
 S.t.valut++;S.valuja++;S.t.kissa+=r.kissa||0;S.t.korot+=r.taydet||0;if(r.tahdet>=3){S.t.kolme++;S.putki=Math.min(5,S.putki+1)}else S.putki=Math.max(0,S.putki-1);
 S.t.putkiMax=Math.max(S.t.putkiMax,r.tahdet>=3?(S.t.putkiNyt=(S.t.putkiNyt||0)+1):(S.t.putkiNyt=0));
 const pal=keikkaPalkka(S)*(.5+r.tahdet*.25)*putkiKerroin(S);
 if(laji==='kohde'){const k=S.k[i],eka=!k.l;k.t=Math.max(k.t,r.tahdet);if(eka){k.l=1;k.m=0;
   if(KOHTEET[i].e){S.ks+=KS.erikois;o.tav.push({n:'Erikoisvalu',ks:KS.erikois})}
   const a=KOHTEET[i].a,A=ALUEET[a];if(alueValmis(S,a)){S.ks+=KS.alue;o.alue=a;o.tav.push({n:A.n+' valettu',ks:KS.alue});const u=ASUT.find(q=>q.a===a);if(u)annaAsu(S,u.k,o);
    if(planeettaValmis(S,A.pl)){S.ks+=KS.planeetta;o.planeetta=A.pl;o.tav.push({n:PLANEETAT[A.pl].n+' valettu umpeen',ks:KS.planeetta});annaAsu(S,ASUT.find(q=>q.p===A.pl).k,o)}}}
  o.eur=Math.max(pal*.6,eka?osaSeur(S,()=>i<8?V.alku[i]:osa(V.kohdeOsa,S.jarj.indexOf(KOHTEET[i].a)))*(i<4?1:.5+r.tahdet*.25):0)}
 else if(laji==='keikka')o.eur=pal;
 else{o.eur=pal;const p=Math.round(r.pisteet||0);o.ennatys=p>S.vv.paras;if(o.ennatys){S.vv.paras=p;S.vv.t=r.tahdet}if(!S.vv.ok){S.vv.ok=1;S.t.viikko++;S.ks+=KS.viikkovalu;o.tav.push({n:'Viikkovalu tehty',ks:KS.viikkovalu})}}
 lisaa(S,o.eur);
 const p=paiva(new Date(nyt));if(!S.vk.p.includes(p))S.vk.p.push(p);
 if(!S.vk.ok&&S.vk.p.length>=4){S.vk.ok=1;S.ks+=KS.tyoviikko;o.tav.push({n:'Työviikko täynnä',ks:KS.tyoviikko})}
 o.tav.push(...kirjaa(S,'valut',1,nyt),...kirjaa(S,'tahdet',r.tahdet,nyt));
 if(!r.hukka)o.tav.push(...kirjaa(S,'puhdas',1,nyt));if(r.taydet)o.tav.push(...kirjaa(S,'korko',r.taydet,nyt));if(r.virtaus)o.tav.push(...kirjaa(S,'virtaus',1,nyt));
 /* vieraan harvinainen asu ja kypärätarra alueelta */
 if(r.asu)annaAsu(S,r.asu,o);
 const al=laji==='kohde'?KOHTEET[i].a:S.alue,omat=TARRAT.filter(t=>t.a===al),uudet=omat.filter(t=>!S.tarrat[t.i]);
 if(S.t.valut===2||rnd()<(uudet.length?.4:.12)){const l=uudet.length?uudet:omat,t=l[Math.floor(rnd()*l.length)],uusiT=!S.tarrat[t.i];S.tarrat[t.i]++;o.tarra={t,uusi:uusiT,eur:0};if(uusiT&&!S.tarra)S.tarra=t.k;if(!uusiT){o.tarra.eur=Math.max(20,tulo(S)*40);lisaa(S,o.tarra.eur)}}
 o.tav.push(...saavutukset(S));
 o.ks=o.tav.reduce((a,t)=>a+t.ks,0);o.putki=S.putki;return o}
/* Asun saa vieraalta tai valmiista mantereesta ja planeetasta. Tupla vaihtuu kultasementiksi */
function annaAsu(S,k,o){const a=ASUT.find(q=>q.k===k),uusi=!S.asut.includes(k),en=S.asut.length;if(uusi)S.asut.push(k);else{S.ks+=KS.tupla;o.tav.push({n:'Sama asu uudelleen',ks:KS.tupla})}(o.asut=o.asut||[]).push({a,uusi,tekija:uusi?TEKIJAT.find(t=>t.t===en+1&&!S.tek[t.k]):null})}
/* Vieraan asu: ensisijaisesti sellainen, jota ei vielä ole */
function vieraanAsu(S,rnd){const l=ASUT.filter(a=>a.p===undefined),u=l.filter(a=>!S.asut.includes(a.k)),p=u.length&&rnd()<.75?u:l;return p[Math.floor(rnd()*p.length)].k}
/* Maamerkkikortti, kun maamerkin ympäristö on valettu */
function annaKortit(S,l){const o=[];for(const n of l)if(!S.kortit.includes(n)){S.kortit.push(n);S.ks+=KS.kortti;o.push({n:'Maamerkkikortti: '+n,ks:KS.kortti})}return o.concat(saavutukset(S))}

const osta={
 kohde(S,i){if(seuraava(S)!==i||S.k[i].m)return S.k[i].m===1;const h=hinta(S,i);if(S.eur<h)return false;S.eur-=h;S.k[i].m=1;return true},
 parannus(S,i,n,nyt){const p=parMonta(S,i,n);if(!p.k||p.h>S.eur)return null;S.eur-=p.h;const a=tasoKerroin(S.k[i].l);S.k[i].l+=p.k;return{k:p.k,tupla:tasoKerroin(S.k[i].l)>a,tav:[...kirjaa(S,'parannus',p.k,nyt),...saavutukset(S)]}},
 kalusto(S,k){if(S.kal[k]>=KMAX)return false;const h=kalustoHinta(S,k);if(S.eur<h)return false;S.eur-=h;S.kal[k]++;return true},
 yovuoro(S){if(S.yo>2||S.ks<KS.yovuoro[S.yo])return false;S.ks-=KS.yovuoro[S.yo];S.yo++;return true},
 kahvi(S,nyt){if(S.ks<KS.kahvi)return false;S.ks-=KS.kahvi;S.boost=Math.max(nyt,S.boost)+30*60000;return true},
 ulko(S,k){const u=ULKO.find(x=>x.k===k);if(!S.omat.includes(k)){if(S.ks<u.h)return false;S.ks-=u.h;S.omat.push(k)}S.puk[u.l]=k;return true}};

/* Yksi näkyvä seuraava tavoite kerrallaan */
function tavoite(S){const i=seuraava(S);if(i===null){const l=avattavat(S);if(!l.length)return{t:'Maa, Kuu ja Mars on valettu. Hio valut kolmeen tähteen!'};const A=ALUEET[l[0]],pl=A.pl,ed=ALUEET[S.jarj[S.jarj.length-1]].pl;
  return pl!==ed&&!(S.lennot>=pl)?{avaa:l,lento:pl,ok:1,t:'Lennä '+PLANEETAT[pl].ill,a:PLANEETAT[ed].n+' on valettu umpeen'}:l.length===1&&l[0]<3?{avaa:l,ok:1,t:'Siirry: '+A.n,a:A.d}:{avaa:l,valitse:1,ok:1,t:pl?'Valitse seuraava alue':'Valitse seuraava manner',a:(pl?'Alueita':'Mantereita')+' jäljellä '+l.length}}
 const a=KOHTEET[i].a,A=ALUEET[a],j=A.lkm-KOHTEET[i].j,h=hinta(S,i),l=j===1?A.n+' valmistuu tästä':'Vielä '+j+' valua, ja '+A.n+' on valettu';
 if(S.k[i].m||S.eur>=h)return{i,ok:1,t:KOHTEET[i].n+' odottaa valua',a:l,h};return{i,t:KOHTEET[i].n,p:S.eur/h,h,a:l}}

const YKS=['','t','M','mrd','bilj.','brd','trilj.','trd','kvadr.','kvadrd'];
function raha(x){x=Math.floor(x);if(x<10000)return x.toLocaleString('fi-FI')+' €';let e=0;while(x>=1000&&e<YKS.length-1){x/=1000;e++}return x.toLocaleString('fi-FI',{maximumFractionDigits:x<100?1:0})+' '+YKS[e]+' €'}
const sek=x=>x<10?x.toLocaleString('fi-FI',{maximumFractionDigits:1})+' €':raha(x);

/* Saarten aikaiset tallennukset: 40 rakennusta olivat samassa järjestyksessä kuin 40 ensimmäistä kohdetta nyt. Täydet pullosarjat jäävät voimaan tekijöinä */
function muunna(o){const n=o.k.filter(k=>k&&k.l).length;o.jarj=[0];for(let a=1;a<5;a++)if(n>=a*8)o.jarj.push(a);o.alue=o.jarj[o.jarj.length-1];o.tek={};const P=o.pul||[];[[0,5,'jammu'],[5,9,'raimo'],[9,11,'sirkka'],[11,12,'kulta']].forEach(([a,b,k])=>{if(P.length&&P.slice(a,b).every(x=>x>0))o.tek[k]=1});
 o.t=Object.assign({},o.t);if(o.saav){delete o.saav.kis;delete o.saav.pul}o.pvt=null;o.eur=Math.min(o.eur||0,hintaN(Math.max(1,n))*3);o.asut=[];o.kortit=[];o.his=[];for(const f of['pul','laat','laatTyhja','saari','avattu'])delete o[f];o.j=3}
function lataa(txt,nyt){const o=JSON.parse(txt);if(!o||o.v!==1||!Array.isArray(o.k))throw Error('Tallennus ei kelpaa');if(!o.j){o.k=KOHTEET.map(k=>o.k[VANHA.indexOf(k.m)]);o.j=2}if(o.j<3)muunna(o);const u=uusi(nyt),S=Object.assign(u,o);S.k=KOHTEET.map((_,i)=>Object.assign({l:0,t:0,m:0},o.k[i]));
 S.kal=Object.assign(uusi(nyt).kal,o.kal);S.t=Object.assign(uusi(nyt).t,o.t);S.ase=Object.assign(uusi(nyt).ase,o.ase);S.puk=Object.assign(uusi(nyt).puk,o.puk);S.tarrat=TARRAT.map((_,i)=>(o.tarrat||[])[i]||0);if(!ALUEET[S.alue])S.alue=S.jarj[S.jarj.length-1];
 for(const f of['eur','ks'])if(!isFinite(S[f])||S[f]<0)S[f]=0;if(!isFinite(S.aika)||S.aika>nyt)S.aika=nyt;return S}

root.T={ALUEET,PLANEETAT,KOHTEET,KALUSTO,KMAX,ASUT,TARRAT,TEKIJAT,VIERAS,TEHTAVAT,SAAVUT,KS,ULKO,V,NK,sija,hinta,hintaN,perus,tasoKerroin,kalustoHinta,paiva,viikko,siemen,uusi,rakennettu,tahdet,alueTehty,alueValmis,valmiitAlueet,planeettaValmis,valmiitPlaneetat,kerroin,tekija,kohdeTulo,tulo,parHinta,parMonta,seuraava,avattavat,avaaAlue,lisaa,kuluta,poissa,paivita,kirjaa,saavutukset,putkiKerroin,keikkaPalkka,valuValmis,vieraanAsu,annaKortit,osta,tavoite,raha,sek,lataa};
if(typeof module!=='undefined')module.exports=root.T;
})(typeof globalThis!=='undefined'?globalThis:this);
