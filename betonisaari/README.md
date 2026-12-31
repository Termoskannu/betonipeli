# Betonisaari

**Tämä on pääpeli, jota kehitetään.** Vanha Betonipeli on tallessa repon juuressa (`../index.html`) ja netissä osoitteessa https://termoskannu.github.io/betonipeli/. Siihen ei kosketa.

Puhelinpeli, jossa valat laattoja sormella ja jokaisesta laatasta nousee rakennus saarelle. Viisi saarta, 40 rakennusta. Grafiikka ja työvaiheet ovat Betonipelin tyyliä. Tallennus on selaimessa avaimella `betonisaari1`, joten Betonipelin tallennus (`betoni3`) ei sekoitu tähän.

**Pelaa:** https://termoskannu.github.io/betonipeli/betonisaari/ (tai avaa `index.html`). iPhonella: Safarissa **Jaa → Lisää Koti-valikkoon**.

## Miten peliä kehitetään

1. Kaikki muutokset tehdään tähän `betonisaari/`-kansioon. Repon juuren tiedostot kuuluvat vanhalle pelille, niitä ei muuteta.
2. Kerro Claudelle, mitä haluat muuttaa, ja sano, että kyse on Betonisaaresta. Claude tekee muutoksesta pull requestin.
3. Kokeile peliä ja yhdistä pull request `main`-haaraan. Netissä oleva peli päivittyy muutamassa minuutissa.

## Pelin kulku

1. **Valu:** levitä betoni, ota korot, liippaa, hierrä ja ruiskuta jälkihoito. Ensimmäisessä valussa hiertoa ei vielä ole.
2. **Tähdet:** laatu tulee ajasta (40), koroista (30) ja pinnasta (30). Kolme tähteä 88 pisteestä, kaksi 66 pisteestä.
3. **Firma:** rakennukset tienaavat koko ajan, myös poissa ollessa. Rahalla parannetaan rakennuksia ja kalustoa ja ostetaan seuraava kohde.
4. **Paluusyyt:** kultasementti, päivän tehtävät, työviikko, viikkovalu ja limupullot. Lähteet ja hinnat ovat valuutta- ja koukuttavuussuunnitelmasta. Mikään ei nollaudu, vaikka päivä jäisi väliin, eikä pelissä ole ostoja tai mainoksia.

## Tiedostot

| Tiedosto | Sisältö |
|---|---|
| `js/talous.js` | Kohteet, hinnat, valuutat, tehtävät ja tallennus. Ei piirtoa |
| `js/grafiikka.js` | Pikseligrafiikka, hahmot, autot ja työmaan työvaiheet. Lähtökohta on poimittu Betonipelistä, nyt Betonisaaren omaa koodia |
| `js/mallit.js` | Saarten rakennukset ja niiden pikkukuvat |
| `js/saari.js` | Saaret, meri, liikenne, kamera |
| `js/valu.js` | Liittää työmaan valikoihin, kalustoon ja palkkioihin |
| `js/peli.js` | Valikot, ohjaus ja pääsilmukka |
| `js/aani.js` | Äänet ja musiikki |
| `tyokalut/simulaatio.js` | Botti pelaa talouden läpi: `node tyokalut/simulaatio.js` |
| `tyokalut/graafi.js` | Etenemisgraafi kuvaksi: `node tyokalut/graafi.js graafi.png` |

Etenemisen vauhti säädetään `talous.js`:n `V`-taulusta. Aja simulaatio aina muutoksen jälkeen. Kun muutat tiedostoja, nosta `sw.js`:n välimuistin numeroa.

Pelin ensimmäinen 3D-versio on tallessa git-historiassa (commit `2a3e108`). Fontit Lilita One ja Nunito (OFL, `fontit/LISENSSIT.txt`).
