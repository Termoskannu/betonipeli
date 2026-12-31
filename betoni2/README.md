# Betonipeli 2

Oma erillinen pelinsä Betonipelin rinnalla. Ei koske vanhaan peliin eikä sen tallennuksiin (tallennusavain on `betoni2`).

Pelaa: https://termoskannu.github.io/betonipeli/betoni2/ (kun muutos on yhdistetty mainiin).

## Kulku

24 kohdetta kuudessa luvussa: pihalaatasta kaupunkiin, maapallon ympäri, Kuuhun ja Marsiin. Kohteessa on viisi valua, ja viides on Bossmanin tarkastus aikarajalla. Valussa on viisi vaihetta: levitys, korot, liippaus, hierto ja jälkihoito. Porukka jatkaa jokaista vaihetta itsestään, sormi nopeuttaa ja parantaa laatua.

Luvut ja isot koneet aukeavat pelaajan tasoilla. Lukujen tasorajat ovat `CHAPTERS`-taulukossa.

## Muuttaminen

`index.html` rakennetaan lähteistä. Muuta tiedostoja kansiossa `src/`, älä valmista `index.html`-tiedostoa.

```
cd betoni2
npm install
npm run build
```

| Tiedosto | Sisältö |
|---|---|
| `src/data.js` | Kohteet, porukka, koneet, taidot, laatikot, laskut ja tekstit |
| `src/econ.js` | Raha, tasot, hinnat, uusi firma, poissaolo ja tallennus |
| `src/game.js` | Valun vaiheet, korot, Bossman ja yllätykset |
| `src/mini.js` | Viisi pikahommaa |
| `src/goals.js` | Ohjatut tavoitteet |
| `src/models.js`, `src/site.js`, `src/slab.js`, `src/fx.js` | 3D-mallit, työmaa, betoni ja hiukkaset |
| `src/rig.js` | Ihmisten liikkeet ja työkalut (vanhan pelin animaatioista) |
| `src/map.js` | Kartta |
| `src/ui.js`, `src/style.css` | Valikot ja ulkoasu |
| `src/main.js` | Kamera, kosketus ja näkymien vaihto |

Tahdin voi laskea ilman peliä: `npm run simu`. Se tulostaa, monessako minuutissa kukin kohde valmistuu.

3D-kirjasto on three.js (MIT), kuvakkeet Lucide (ISC) ja fontti Archivo (OFL).
