// Pelin sisältö: kohteet, porukka, koneet, taidot, pullot, tarina ja tekstit.
// Luvut, jotka vaikuttavat pelin tahtiin, ovat tiedostossa econ.js.

export const CHAPTERS = [
  { n: 'Kotikulma', lvl: 1, sky: ['#8fd3f2', '#eaf6ee'], sea: '#7cc4de', ground: '#a3bd78' },
  { n: 'Kirkonkylä', lvl: 6, sky: ['#7fc6ee', '#fbeed2'], sea: '#6bb6d6', ground: '#a9bf6f' },
  { n: 'Kaupunki', lvl: 13, sky: ['#f7b184', '#fde6c6'], sea: '#5f9fc4', ground: '#a9b886' },
  { n: 'Suomi', lvl: 20, sky: ['#6fa8dc', '#d9edf7'], sea: '#4c8fbd', ground: '#8fae74' },
  { n: 'Maapallo', lvl: 28, sky: ['#5cc0d8', '#fdf0cf'], sea: '#3f9ec2', ground: '#c7b46a' },
  { n: 'Avaruus', lvl: 45, sky: ['#0d1230', '#3a2f63'], sea: '#1a1f45', ground: '#a9abb3', space: 1 }
];

// id = pienoismallin nimi tiedostossa models.js, m2 = laatan nimellinen koko
export const SITES = [
  { id: 'piha', n: 'Naapurin pihalaatta', c: 0, m2: 24 },
  { id: 'talli', n: 'Autotalli', c: 0, m2: 48 },
  { id: 'grilli', n: 'Grillikatos', c: 0, m2: 60 },
  { id: 'talo', n: 'Omakotitalo', c: 0, m2: 140 },
  { id: 'sauna', n: 'Rantasauna', c: 1, m2: 90 },
  { id: 'kioski', n: 'Torikioski', c: 1, m2: 260 },
  { id: 'koulu', n: 'Kyläkoulu', c: 1, m2: 900 },
  { id: 'kerrostalo', n: 'Kerrostalo', c: 1, m2: 1400 },
  { id: 'halli', n: 'Tehdashalli', c: 2, m2: 6000 },
  { id: 'silta', n: 'Jokisilta', c: 2, m2: 4200 },
  { id: 'stadion', n: 'Stadion', c: 2, m2: 18000 },
  { id: 'torni', n: 'Pilvenpiirtäjä', c: 2, m2: 32000 },
  { id: 'satama', n: 'Satama', c: 3, m2: 90000 },
  { id: 'voimala', n: 'Tuulimylly', c: 3, m2: 140000 },
  { id: 'kentta', n: 'Lentokenttä', c: 3, m2: 600000 },
  { id: 'eurooppa', n: 'Eurooppa', c: 4, m2: 1.0e13 },
  { id: 'afrikka', n: 'Afrikka', c: 4, m2: 3.0e13 },
  { id: 'aasia', n: 'Aasia', c: 4, m2: 4.4e13 },
  { id: 'australia', n: 'Australia', c: 4, m2: 7.7e12 },
  { id: 'etelaamerikka', n: 'Etelä-Amerikka', c: 4, m2: 1.8e13 },
  { id: 'pohjoisamerikka', n: 'Pohjois-Amerikka', c: 4, m2: 2.4e13 },
  { id: 'etelamanner', n: 'Etelämanner', c: 4, m2: 1.4e13, snow: 1 },
  { id: 'kuu', n: 'Kuu', c: 5, m2: 3.8e13, moon: 1 },
  { id: 'mars', n: 'Mars', c: 5, m2: 1.4e14, mars: 1 }
];

// Työvaiheet samassa järjestyksessä kuin porukka
export const PHASES = [
  { n: 'Levitys', do: 'Levitä betoni', hint: 'Vedä sormea laatan yli', icon: 'layers' },
  { n: 'Korko', do: 'Ota korko', hint: 'Napauta, kun renkaat kohtaavat', icon: 'crosshair' },
  { n: 'Liippaus', do: 'Liippaa korkojen mukaan', hint: 'Vedä pitkiä vetoja', icon: 'ruler' },
  { n: 'Hierto', do: 'Hierrä pinta', hint: 'Kiiltävä kohta on valmis: osu siihen', icon: 'fan' },
  { n: 'Jälkihoito', do: 'Ruiskuta hoitoaine', hint: 'Pyyhkäise pinta kiinni', icon: 'spray-can' }
];

export const CREW = [
  { id: 'lev', n: 'Levittäjä', hel: '#f47a22', d: 'Levittää betonia', cost: 15 },
  { id: 'kor', n: 'Korkomies', hel: '#35a852', d: 'Ottaa korot, jos et itse ehdi', cost: 45 },
  { id: 'lii', n: 'Linjaari', hel: '#f6f6f2', d: 'Liippaa korkojen mukaan', cost: 70 },
  { id: 'hie', n: 'Hiertäjä', hel: '#8a5cd6', d: 'Ajaa hiertokonetta', cost: 110 },
  { id: 'jal', n: 'Jälkihoitaja', hel: '#2f86e0', d: 'Ruiskuttaa hoitoaineen', cost: 160 }
];

// Koneet: rooli 0–4 = porukan rooli, 5 = oma käsi. Jokainen kaksinkertaistaa roolin tehon.
const G = [
  ['Leveä lapio', 'Isompi suppilo', 'Puomipumppu 36 m', 'Levityskone', 'Puomipumppu 52 m', 'Kaksoispumppu', 'Robottipuomi', 'Betonitykki'],
  ['Uusi vatupassi', 'Linjalaser', 'Tasolaser', 'Takymetri', 'Kelluva anturi', 'Drooni­mittaus', 'Satelliittikorko', 'Tähtikorko'],
  ['Suora lauta', 'Alumiinilinjaari', 'Tärypalkki', 'Kolamies avuksi', 'Laserliippakone', 'Leveä laserliippa', 'Liipparobotti', 'Mannerlinjaari'],
  ['Teräslasta', 'Hiertokone', 'Uudet siivet', 'Ajettava hierrin', 'Tuplahierrin', 'Timanttilaikat', 'Robottihierrin', 'Peililaikat'],
  ['Kastelukannu', 'Reppuruisku', 'Suojakalvot', 'Leveä suutin', 'Ruiskuvaunu', 'Sumutustykki', 'Ruiskudrooni', 'Sadepilvikone'],
  ['Nahkarukkaset', 'Polvisuojat', 'Terässaappaat', 'Tärysauva', 'Voimaliivi', 'Kaksi kättä', 'Tukiranka', 'Betoninyrkki']
];
export const GEAR = [];
G.forEach((names, r) => names.forEach((n, t) => {
  // porrastus: jokaisella kohteella on noin kaksi uutta konetta
  const at = t * 3 + [0, 1, 1, 2, 2, 0][r];
  GEAR.push({ id: r + '_' + t, n: n.replace('\u00ad', ''), r, t, at, lvl: t < 2 ? 1 : 2 + t * 4 });
}));
GEAR.sort((a, b) => a.at - b.at || a.t - b.t || a.r - b.r);

// Kehuilla ostettavat pysyvät taidot
export const SKILLS = [
  { id: 'crew', n: 'Kova porukka', d: 'Porukan teho +20 %', max: 25, c: 1, k: 1.35 },
  { id: 'hand', n: 'Raskas käsi', d: 'Oman käden teho +25 %', max: 25, c: 1, k: 1.35 },
  { id: 'pay', n: 'Kova neuvottelija', d: 'Palkkiot +20 %', max: 25, c: 1, k: 1.35 },
  { id: 'eye', n: 'Tarkka silmä', d: 'Koron osumahetki 20 % pidempi', max: 3, c: 2, k: 2 },
  { id: 'few', n: 'Harvempi korko', d: 'Yksi korkopiste vähemmän', max: 1, c: 6, k: 2 },
  { id: 'boss', n: 'Bossmanin luottomies', d: 'Tarkastusvaluun 5 s lisää aikaa', max: 4, c: 2, k: 1.8 },
  { id: 'fore', n: 'Työnjohtaja', d: 'Kouluttaa porukkaa puolestasi', max: 1, c: 5, k: 1 },
  { id: 'night', n: 'Yövuoro', d: 'Poissaolo tuottaa 4 h pidempään', max: 4, c: 2, k: 1.7 },
  { id: 'nose', n: 'Pullosilmä', d: 'Pulloja löytyy 25 % useammin', max: 4, c: 2, k: 1.7 },
  { id: 'start', n: 'Lentävä lähtö', d: 'Uusi firma aloittaa yhtä kohdetta pidemmältä', max: 10, c: 3, k: 1.4 }
];

export const TIERS = [
  { n: 'Tavallinen', c: '#8c979c', need: 4, w: 62, box: 'Puulaatikko' },
  { n: 'Harvinainen', c: '#2f86e0', need: 3, w: 27, box: 'Sininen kori' },
  { n: 'Eeppinen', c: '#8a5cd6', need: 2, w: 9, box: 'Violetti arkku' },
  { n: 'Legendaarinen', c: '#e0a100', need: 1, w: 2, box: 'STK-arkku' }
];
export const BOTTLES = [
  ['Kuraportteri', 'Valumiehen Vaalea', 'Liippari Lager', 'Hiertäjän Hiiva', 'Raudoittajan Ruskea'],
  ['Pakkasrapsakka', 'Sadepäivän Sahti', 'Korkomiehen Kuohu', 'Pumppuauton Pils'],
  ['Hidastin IPA', 'Kultapinta'],
  ['STK Legenda']
];

// Huipputekijät: tuplaavat oman vaiheensa, tuplakortti antaa +50 %
export const STARS = [
  { id: 'raimo', n: 'Raimo', t: 'Pumppumestari', r: 0, tier: 1 },
  { id: 'kaisa', n: 'Korko-Kaisa', t: 'Millin tarkka', r: 1, tier: 1 },
  { id: 'jammu', n: 'Jammu', t: 'Legendaarinen liippaaja', r: 2, tier: 3 },
  { id: 'hannu', n: 'Hierto-Hannu', t: 'Peilipinnan mies', r: 3, tier: 2 },
  { id: 'ritva', n: 'Ruisku-Ritva', t: 'Ei halkeamia', r: 4, tier: 2 }
];

// Oman ukon asut. hel = kypärä, vest = liivi, leg = housut
export const OUTFITS = [
  { id: 'perus', n: 'Keltainen kypärä', d: 'Tästä se lähtee', hel: '#ffc21a', vest: '#d4ec3a', leg: '#3d4a60', b: {} },
  { id: 'oranssi', n: 'Huomio-oranssi', d: 'Palkkiot +10 %', hel: '#ff8a1f', vest: '#ff7a1a', leg: '#2f3644', b: { pay: .1 }, tier: 0 },
  { id: 'farkku', n: 'Farkkuhaalarit', d: 'Käden teho +15 %', hel: '#ffc21a', vest: '#3f6ea8', leg: '#3f6ea8', b: { hand: .15 }, tier: 0 },
  { id: 'talvi', n: 'Toppahaalari', d: 'Porukan teho +15 %', hel: '#c8e6f5', vest: '#c4322a', leg: '#7d221d', b: { crew: .15 }, tier: 1 },
  { id: 'sadeasu', n: 'Sadeasu', d: 'Palkkiot +20 %', hel: '#1f7a5c', vest: '#1f8a68', leg: '#176a50', b: { pay: .2 }, tier: 1 },
  { id: 'camo', n: 'Hirviporukka', d: 'Käden teho +30 %', hel: '#e8562a', vest: '#6c7a45', leg: '#4c5733', b: { hand: .3 }, tier: 2 },
  { id: 'puku', px: { glasses: 1, beard: true }, n: 'Pikkutakki', d: 'Palkkiot +35 %', hel: '#f6f6f2', vest: '#23272f', leg: '#23272f', b: { pay: .35 }, tier: 2 },
  { id: 'kulta', n: 'Kultakypärä', d: 'Kaikki +40 %', hel: '#f2b705', vest: '#2b2620', leg: '#1c1916', b: { pay: .4, crew: .4, hand: .4 }, tier: 3, gold: 1 }
];

// Oman ukon tarina: lasku kerrallaan. at = kohde, jonka tienoilla lasku on sopivan kokoinen
export const STORY = [
  { n: 'Vuokra', at: 1, k: 3, t: 'Kolme kuukautta rästissä. Vuokranantaja on jo oppinut tekstiviestisi ulkoa.', d: 'Palkkiot +15 %', b: { pay: .15 } },
  { n: 'Puhelinlasku', at: 2, k: 4, t: 'Liittymä auki. Kohta voi soittaa kuka vain, aivan kuka vain.', d: 'Avaa yllätyspuhelut', b: {}, phone: 1 },
  { n: 'Auton katsastus', at: 3, k: 5, t: 'Hylätty neljästä syystä, hyväksytty yhdestä: konttorin väki halusi kotiin.', d: 'Porukan teho +15 %', b: { crew: .15 }, car: 1 },
  { n: 'Uudet turvakengät', at: 4, k: 6, t: 'Vanhoissa varpaat näkivät työmaan ennen sinua.', d: 'Käden teho +25 %', b: { hand: .25 } },
  { n: 'Hammaslääkäri', at: 6, k: 6, t: 'Kivi suppilossa on pahempi kuin kivi leivässä. Mutta ei paljon.', d: 'Palkkiot +20 %', b: { pay: .2 } },
  { n: 'Käytetty paku', at: 7, k: 8, t: 'Tuoksuu edellisen omistajan eväille. Työkalut mahtuvat kerralla.', d: 'Porukan teho +25 %', b: { crew: .25 }, car: 2 },
  { n: 'Asunnon käsiraha', at: 9, k: 8, t: 'Kaksio. Lattiat ovat vinossa, ja sinä huomaat sen joka aamu.', d: 'Palkkiot +25 %', b: { pay: .25 } },
  { n: 'Uusi avolava', at: 11, k: 9, t: 'Lavalle mahtuu puoli kuutiota ja koko porukan ylpeys.', d: 'Porukan teho +35 %', b: { crew: .35 }, car: 3 },
  { n: 'Mökki järveltä', at: 13, k: 9, t: 'Saunan lattian valoit itse. Kaato on täydellinen.', d: 'Käden teho +50 %', b: { hand: .5 } },
  { n: 'Jäännösverot', at: 15, k: 9, t: 'Verottaja lähetti onnittelukortin. Siinä oli viitenumero.', d: 'Palkkiot +40 %', b: { pay: .4 } },
  { n: 'Ökymaasturi', at: 17, k: 10, t: 'Bossman katsoi autoa, sitten sinua, ja nyökkäsi kerran.', d: 'Porukan teho +60 %', b: { crew: .6 }, car: 4 },
  { n: 'Oma avaruuslupa', at: 21, k: 10, t: 'Lomakkeessa kysyttiin matkan tarkoitusta. Vastasit: laatta.', d: 'Kaikki +50 %', b: { pay: .5, crew: .5, hand: .5 } }
];
export const CARS = ['Bussikortti', 'Vanha farmari', 'Käytetty paku', 'Uusi avolava', 'Ökymaasturi'];

// Valun olosuhteet: vaikeampi valu maksaa enemmän
export const CONDS = {
  sade: { n: 'Sadevalu', d: 'Työtä 30 % enemmän, palkkio +60 %', icon: 'cloud-rain', work: 1.3, pay: 1.6 },
  helle: { n: 'Hellevalu', d: 'Betoni jäykistyy: työtä 50 % enemmän, palkkio tuplana', icon: 'sun', work: 1.5, pay: 2 },
  tuuli: { n: 'Tuulivalu', d: 'Työtä 20 % enemmän, palkkio +40 %', icon: 'wind', work: 1.2, pay: 1.4 },
  kiire: { n: 'Kiirevalu', d: 'Ehdi 40 sekunnissa, niin palkkio on kolminkertainen', icon: 'alarm-clock', work: 1, pay: 1, rush: 40 }
};

export const BOOSTS = [
  { id: 'kahvi', n: 'Kahvitauko', d: 'Porukka ×3', icon: 'coffee', lvl: 3, dur: 20, cd: 100 },
  { id: 'talkoot', n: 'Talkoot', d: 'Naapurit auttavat', icon: 'hand-helping', lvl: 6, dur: 15, cd: 150 },
  { id: 'urakka', n: 'Urakkalisä', d: 'Palkkiot ×3', icon: 'badge-euro', lvl: 10, dur: 30, cd: 240 }
];

export const DAILY = [
  { id: 'pour', n: q => `Tee ${q} valua`, q: 12, ev: 'pour' },
  { id: 'perf', n: q => `Osu ${q} täydellistä korkoa`, q: 10, ev: 'perf' },
  { id: 'mini', n: q => `Selvitä ${q} pikahommaa`, q: 3, ev: 'mini' },
  { id: 'star', n: q => `Tee ${q} kolmen kypärän valua`, q: 5, ev: 'star3' },
  { id: 'boss', n: q => `Läpäise ${q} tarkastusvalua`, q: 2, ev: 'boss' },
  { id: 'train', n: q => `Kouluta porukkaa ${q} kertaa`, q: 25, ev: 'train' },
  { id: 'box', n: q => `Löydä ${q} pulloa`, q: 3, ev: 'bottle' }
];

export const ACH = [
  ['pour', [10, 100, 500, 2000], 'Valuja tehty', 'layers'],
  ['perf', [10, 100, 500, 2000], 'Täydellisiä korkoja', 'crosshair'],
  ['star3', [5, 50, 250, 1000], 'Kolmen kypärän valuja', 'hard-hat'],
  ['boss', [3, 12, 24, 60], 'Tarkastuksia läpi', 'megaphone'],
  ['mini', [3, 25, 100, 300], 'Pikahommia selvitetty', 'zap'],
  ['bottle', [5, 40, 150, 500], 'Pulloja löydetty', 'beer'],
  ['train', [50, 300, 1000, 4000], 'Koulutuksia', 'users'],
  ['god', [1, 5, 20, 50], 'Jumalan keikkoja', 'cloud-sun']
];

export const SAY = {
  crew: ['Kahvitauko on pyhä. Laatta kerkiää.', 'Kuka vei mun lapion?', 'Tässä on hyvä kura.', 'Suora kuin viiva.', 'Ei tää itsestään siliä.', 'Vielä yks veto.', 'Selkä sanoo päivää.', 'Kaato on lattiakaivoon, ei naapuriin.'],
  boss: ['Tänne sitä kuraa!', 'Mikä täällä kestää?!', 'Hopi hopi!', 'Näyttää suoralta. Epäilen.', 'Vatun tunarit!'],
  bossOk: ['Kelpaa.', 'Hmph. Hyvä.', 'Näin sen pitää olla.', 'Tästä maksetaan.'],
  bossBad: ['Uusiks!', 'Tuo kovettui jo!', 'Uutta kuraa tilalle!'],
  god: ['Terve. Täällä Jumala. Taivaan portilla on laatta halki.', 'Jumala tässä. Pilvi kolme painuu keskeltä.', 'No terve. Kuudes päivä jäi vähän kesken.', 'Täällä ylhäällä. Enkelit kompastuvat kynnykseen.']
};
