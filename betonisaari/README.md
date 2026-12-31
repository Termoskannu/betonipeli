# Betonisaari

Oma, Betonipelistä erillinen puhelinpeli: valat laattoja sormella, ja jokaisesta laatasta nousee rakennus saarelle. Viisi saarta, 40 rakennusta. Tallennus on selaimessa avaimella `betonisaari1`, joten Betonipelin tallennus (`betoni3`) ei sekoitu tähän.

Pelaa avaamalla `index.html`. Kun haara on yhdistetty, peli löytyy osoitteesta https://termoskannu.github.io/betonipeli/betonisaari/

## Pelin kulku

1. **Valu:** kaada betoni, tasoita kasat (oranssi on liikaa, sininen liian vähän) ja kiillota hiertokoneella. Yhtenäinen liike kasvattaa virtausta. Kissat, lokit ja Kuun kivet pitää hätistää.
2. **Tähdet:** laatu tulee ajasta (40), hukasta (30) ja jäljestä (30). Kolme tähteä 88 pisteestä, kaksi 66 pisteestä.
3. **Firma:** rakennukset tienaavat koko ajan, myös poissa ollessa. Rahalla parannetaan rakennuksia ja kalustoa ja ostetaan seuraava kohde.
4. **Paluusyyt:** kultasementti, päivän tehtävät, työviikko, viikkovalu ja limupullot. Lähteet ja hinnat ovat valuutta- ja koukuttavuussuunnitelmasta. Mikään ei nollaudu, vaikka päivä jäisi väliin, eikä pelissä ole ostoja tai mainoksia.

## Tiedostot

| Tiedosto | Sisältö |
|---|---|
| `js/talous.js` | Kohteet, hinnat, valuutat, tehtävät ja tallennus. Ei piirtoa |
| `js/mallit.js` | Rakennukset, porukka ja autot. Uusi rakennus on yksi funktio `R`-taulussa |
| `js/saari.js` | Saaret, meri, liikenne, kamera |
| `js/valu.js` | Betonin käyttäytyminen ja valun vaiheet |
| `js/peli.js` | Valikot, ohjaus ja pääsilmukka |
| `js/aani.js` | Äänet ja musiikki |
| `pikseli.html` | Kokeiluversio: sama HUD ja pelirakenne, mutta Betonipelin grafiikka ja työvaiheet |
| `js/pikseli/` | Kokeiluversion saaret, rakennukset ja valun liitos. `grafiikka.js` on poimittu Betonipelistä, älä muokkaa sitä käsin |
| `tyokalut/poimi.js` | Poimii Betonipelin piirron ja työmaan uudelleen, kun `../index.html` muuttuu (`liima.js` on liitoskohta) |
| `tyokalut/simulaatio.js` | Botti pelaa talouden läpi: `node tyokalut/simulaatio.js` |
| `tyokalut/graafi.js` | Etenemisgraafi kuvaksi: `node tyokalut/graafi.js graafi.png` |

Etenemisen vauhti säädetään `talous.js`:n `V`-taulusta. Aja simulaatio aina muutoksen jälkeen. Kun muutat tiedostoja, nosta `sw.js`:n välimuistin numeroa.

Kirjastot: three.js r160 (MIT). Fontit Lilita One ja Nunito (OFL, `fontit/LISENSSIT.txt`).
