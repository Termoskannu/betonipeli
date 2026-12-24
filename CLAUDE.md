# Betonipeli: ohjeet Claudelle

Selaimessa ja iPhonen kotivalikosta pelattava idle-peli betonilattioiden valamisesta. Pelin kuvaus on `README.md`:ssä, ulkoasun säännöt `TYYLI.md`:ssä ja ideat `IDEAT.md`:ssä ja GitHubin issueissa.

## Työtapa

- Pelin tekijät eivät kirjoita koodia itse. Kerro muutoksista suomeksi ja pelaajan näkökulmasta: mitä pelissä näkyy tai tuntuu erilaiselta.
- Pelin tekstit, koodin kommentit, commitit ja dokumentit kirjoitetaan suomeksi.
- Lue `TYYLI.md` ennen kuin muutat ulkoasua, hahmoja, karttaa tai puhekuplia.
- Päivitä `README.md` tai `TYYLI.md` samalla, jos muutos vanhentaa niiden tekstiä.

## Tiedostot

- `index.html`: koko peli (HTML, CSS ja JavaScript). Ei kirjastoja, riippuvuuksia, käännösvaihetta eikä kuva- tai äänitiedostoja: grafiikka piirretään koodilla ja äänet syntetisoidaan Web Audiolla.
- `sw.js`: välimuisti, jotta peli toimii ilman nettiä. Hakee ensin verkosta, joten versiota ei tarvitse nostaa joka muutoksessa.
- `manifest.webmanifest` ja `icon-*.png`: kotivalikon sovellus.

`index.html` on noin 600 kt ja siinä on hyvin pitkiä rivejä. Älä lue sitä kokonaan, vaan hae ensin oikea kohta. Osiot löytyvät näin:

```sh
grep -nE '/\* (=====|----)' index.html | cut -c1-140
```

## Missä mikäkin on

| Asia | Hae |
|---|---|
| Pelin tila ja tallennus | `fresh`, `save`, `snapJob`, `restoreJob` |
| Urakan aloitus ja lopetus | `startJob`, `endJob`, `tileOffer` |
| Laatan muodot | `SHAPES` |
| Nimetyt kohteet ja niiden esineet | `TS`, `TP` |
| Kartan vaiheet ja mantereet | `SC`, "Valuyhtiö" |
| Maamerkit | `PXLM`, `pxLm…` |
| Pikselipiirto | `px…`-funktiot |
| Valot, kamera ja WebGL-ilme | `HD` |
| Äänet | `SFX` |

## Varo näitä

- **Vanhat tallennukset:** pelaajien edistyminen on localStoragessa avaimella `betoni3`. Älä vaihda avainta tai kenttien merkitystä. Uusi kenttä tarvitsee oletusarvon, jotta vanha tallennus latautuu. Keskeneräinen urakka on kentässä `st.cur`.
- **WebGL ei toimi kaikilla:** entinen piirtotapa on varalla, joten pelin pitää toimia myös ilman WebGL:ää.
- **Puhelin ensin:** kokeile muutos kapealla pystynäytöllä.
- Pelin koodi on lohkon sisällä, joten sen muuttujia ei voi lukea selaimen konsolista tai testistä. Tilan näkee tallennuksesta (`localStorage.betoni3`).

## Testaaminen

Automaattisia testejä ei ole. Avaa peli selaimessa, katso kuvakaappaus ja varmista, ettei tule JavaScript-virheitä. Osoitteen loppuun voi lisätä:

- `#job=<JSON URL-koodattuna>`: aloittaa valun suoraan ilman avausruutua
- `#hiiva`: hiivalaatikko löytyy aina
- `#ohikulkija`: ohikulkija voi tulla jokaiseen tavalliseen valuun
- `#laatu`: grafiikan laatu ei laske hitaalla laitteella

Esimerkki Playwrightilla (`shape` on `SHAPES`- tai `TS`-taulun avain):

```js
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', e => console.log('VIRHE', e.message));
  const job = { n: 'Autokatos', size: 8, shape: 'carport', g: '#5d8a3a', cls: 1, minQ: 80, pay: 300, time: 240, wx: 'norm' };
  await p.goto('file://' + process.cwd() + '/index.html#job=' + encodeURIComponent(JSON.stringify(job)));
  await p.waitForTimeout(4000);
  await p.screenshot({ path: process.argv[2] || '/tmp/peli.png' });
  await b.close();
})();
```
