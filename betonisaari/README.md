# Betonisaari

**Tämä on pääpeli, jota kehitetään.** Vanha Betonipeli on tallessa repon juuressa (`../index.html`) ja netissä osoitteessa https://termoskannu.github.io/betonipeli/. Siihen ei kosketa.

Puhelinpeli, jossa valat laattoja sormella ja jokaisesta laatasta nousee kohde kartalle. Kulku on vanhasta Betonipelistä: Kortteli, Kaupunki, Suomi, seitsemän mannerta vapaassa järjestyksessä, Kuu ja Mars. Kohteita on 120. Kartat, maapallo, grafiikka ja työvaiheet ovat Betonipelistä. Tallennus on selaimessa avaimella `betonisaari1`, joten Betonipelin tallennus (`betoni3`) ei sekoitu tähän.

**Pelaa:** https://termoskannu.github.io/betonipeli/betonisaari/ (tai avaa `index.html`). iPhonella: Safarissa **Jaa → Lisää Koti-valikkoon**.

## Miten peliä kehitetään

1. Kaikki muutokset tehdään tähän `betonisaari/`-kansioon. Repon juuren tiedostot kuuluvat vanhalle pelille, niitä ei muuteta.
2. Kerro Claudelle, mitä haluat muuttaa, ja sano, että kyse on Betonisaaresta. Claude tekee muutoksesta pull requestin.
3. Kokeile peliä ja yhdistä pull request `main`-haaraan. Netissä oleva peli päivittyy muutamassa minuutissa.

## Pelin kulku

1. **Valu:** levitä betoni, ota korot (kolme pistettä, napauta kun valkoinen rengas osuu keltaiseen), liippaa, hierrä ja ruiskuta jälkihoito. Ensimmäisessä valussa hiertoa ei vielä ole.
2. **Tähdet:** laatu tulee ajasta (40), koroista (30) ja pinnasta (30). Kolme tähteä 86 pisteestä, kaksi 64 pisteestä.
3. **Firma:** kohteet tienaavat koko ajan, myös poissa ollessa. Rahalla parannetaan kohteita ja kalustoa ja ostetaan seuraava kohde.
4. **Keräily:** noin 5 prosentissa valuista laatalle tulee vieras. Kun sen nappaa, siltä saa harvinaisen asun. Lisäksi on kypärätarroja ja 47 maamerkkikorttia, jotka saa valamalla kartan maamerkin alle.
5. **Paluusyyt:** kultasementti, päivän tehtävät, työviikko ja viikkovalu. Lähteet ja hinnat ovat valuutta- ja koukuttavuussuunnitelmasta. Mikään ei nollaudu, vaikka päivä jäisi väliin, eikä pelissä ole ostoja tai mainoksia.

## Tiedostot

| Tiedosto | Sisältö |
|---|---|
| `js/talous.js` | Kohteet, hinnat, valuutat, tehtävät ja tallennus. Ei piirtoa |
| `js/grafiikka.js` | Pikseligrafiikka, hahmot, autot ja työmaan työvaiheet. Lähtökohta on poimittu Betonipelistä, nyt Betonisaaren omaa koodia |
| `js/kartta.js` | Alueiden kartat, maapallo, kohteiden paikat ja kamera |
| `js/keraily.js` | Asujen, tarrojen ja maamerkkikorttien kuvat |
| `kuvat/` | Kohteiden pikkukuvat 0–119 |
| `js/valu.js` | Liittää työmaan valikoihin, kalustoon ja palkkioihin |
| `js/peli.js` | Valikot, ohjaus ja pääsilmukka |
| `js/aani.js` | Äänet ja musiikki |
| `tyokalut/simulaatio.js` | Botti pelaa talouden läpi: `node tyokalut/simulaatio.js` |
| `tyokalut/graafi.js` | Etenemisgraafi kuvaksi: `node tyokalut/graafi.js graafi.png` |

Etenemisen vauhti säädetään `talous.js`:n `V`-taulusta. Aja simulaatio aina muutoksen jälkeen. Kun muutat tiedostoja, nosta `sw.js`:n välimuistin numeroa.

Vanhemmat versiot ovat tallessa git-historiassa: saaret commitissa `fb9e370`, ensimmäinen 3D-versio commitissa `2a3e108`. Fontit Lilita One ja Nunito (OFL, `fontit/LISENSSIT.txt`).
