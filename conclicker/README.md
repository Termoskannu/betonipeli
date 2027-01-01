# Conclicker

Repon pääpeli, joka aukeaa etusivulta. Vanha Betonipeli on kansiossa `../vanha`, ja sen tallennukset (avain `betoni3`) ovat ennallaan. Conclickerin tallennusavain on `betoni2`.

Pelaa: https://termoskannu.github.io/betonipeli/

## Kulku

32 kohdetta seitsemässä luvussa: pihalaatasta kaupunkiin, maapallon ympäri, Kuuhun ja Marsiin. Kohteessa on viisi valua, ja viides on Bossmanin tarkastus aikarajalla. Valussa on viisi vaihetta: levitys, korot, liippaus, hierto ja jälkihoito. Porukka jatkaa jokaista vaihetta itsestään, sormi nopeuttaa ja parantaa laatua.

Luvut ja isot koneet aukeavat pelaajan tasoilla. Lukujen tasorajat ovat `CHAPTERS`-taulukossa.

## Muuttaminen

Repon juuren `index.html` rakennetaan tämän kansion lähteistä. Muuta tiedostoja kansiossa `src/`, älä valmista `index.html`-tiedostoa.

```
cd conclicker
npm install
npm run build
```

| Tiedosto | Sisältö |
|---|---|
| `src/data.js` | Kohteet, porukka, koneet, taidot, laatikot, laskut ja tekstit |
| `src/econ.js` | Raha, tasot, hinnat, uusi firma, poissaolo ja tallennus |
| `src/game.js` | Valun vaiheet, korot, Bossman ja yllätykset |
| `src/audio.js`, `src/musiikki.js` | Äänet ja musiikki, jonka tahti seuraa pyyhkäisyä |
| `src/mini.js` | Viisi pikahommaa |
| `src/goals.js` | Ohjatut tavoitteet (näkyvät Tehtävät-valikossa) |
| `src/site.js`, `src/slab.js` | Työmaa, porukan paikat ja betonin tila |
| `src/vanha.js` | Vanhan pelin pikselipiirrin. Syntyy komennolla `npm run poimi`, älä muuta käsin |
| `src/vanha.alku.js`, `src/vanha.loppu.js` | Piirtimen liitos uuteen peliin |
| `src/vanha.manner.js` | Mannervalut viidessä osassa (`OSUUS`), osakartta, laatan ja laivan sommittelu (`mnSatama`), alun yleiskuva, valtamerialus, tukirangat ja ohjattavat jättiläiskoneet (`EXO` tiedostossa `data.js`) |
| `src/vanha.avaruus.js` | Kuun ja Marsin kohteet: maisemat kaukaa, pallo viidessä viipaleessa (`AVE`), muodot (`avMuoto`), avaruuspumppu ja laivue (`avLaivue`), jetpackit (`avUkko`) ja valmis pinta (`avValmis`) |
| `src/kuvat.gen.js` | Valmiiden kohteiden kuvat. Syntyy komennolla `npm run kuvat` (vaatii Playwrightin) |
| `src/map.js` | Kartta |
| `src/kuvakkeet.js` | Värikuvakkeet |
| `src/ui.js`, `src/style.css` | Valikot ja ulkoasu |
| `src/matka.js` | Siirtymät Maasta Kuuhun ja Kuusta Marsiin |
| `src/main.js` | Kosketus ja näkymien vaihto |

Tahdin voi laskea ilman peliä: `npm run simu`. Se tulostaa, monessako minuutissa kukin kohde valmistuu. Jokainen epäonnistunut tarkastus antaa seuraavaan lisäaikaa (`T.bossLisa`), joten mikään kohde ei jää jumiin.

Grafiikka on vanhan Betonipelin pikseligrafiikkaa. Kun vanhan pelin piirrokset muuttuvat, aja `npm run poimi`, `npm run build`, `npm run kuvat` ja `npm run build`.

Kuvakkeet ovat Lucide (ISC), värikuvakkeet ja valikoiden ulkoasu Betonisaaresta, fontit Lilita One ja Nunito (OFL, `fontit/LISENSSIT.txt`).
