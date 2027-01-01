# Vanha Betonipeli

Koko peli on tiedostossa `vanha/index.html`.

Ylhäältä kuvattu idle-peli betonilattioiden valamisesta. Ensin valetaan pihalaatta betonipumpulla, lopulta koko maapallo (ja Kuu ja Mars) umpeen.

## Pelaa

Peli toimii selaimessa: pelaa osoitteessa https://termoskannu.github.io/betonipeli/vanha/ tai avaa `index.html`.

iPhonella: avaa pelin osoite Safarissa ja valitse **Jaa → Lisää Koti-valikkoon**. Peli aukeaa omasta kuvakkeestaan koko näytölle.

Isoja karttoja voi zoomata nipistämällä, hiiren rullalla tai napeista − ja +, ja lähennettyä karttaa siirretään sormella.

## Pelin rakenne lyhyesti

- **Työmaa:** levitys → korko → liippaus → (hierto) → jälkihoito. Betoni kovettuu ajan kanssa, joten porukan ja ajoituksen hallinta on peli.
- **Korot ja linjalaser:** levitetty betoni jää kasoille. Laser ajoitetaan vatupassilla kohdalleen, ja pyyhkäisy tasoittaa kasat oikeaan korkoon. Ajoituksen tarkkuus ratkaisee, kuinka monta pistettä laser kestää. Korkomies ottaa korkoja itsenäisesti. Koodi on oliossa `LAS`.
- **Linjaari ja kolamies:** liippaaja työskentelee kumarassa linjalauta käsissä ja peruuttaa. Kun hänet on koulutettu tasolle 2, mukaan tulee itsestään kolamies, joka tasoittaa levitettyä betonia kolalla hänen selkänsä takana. Kolattu ruutu liippautuu 1,6 kertaa nopeammin (myös pelaajalta), ja kasat madaltuvat. Kolamies ei maksa palkkaa. Koodi on funktiossa `kolaUpd`, animaatiot funktiossa `pxRig`.
- **Padec-sirotelattiat:** hallit, varastot, autotallit ja muut sisälattiat. Liippauksen jälkeen levitetään sirote, ja se ajetaan kiinni koneella. Kun kaikki jauhot ovat kiinni, porukka saa KJKK-kaljat ja tekee loppuvalun 25 % nopeammin. Pikakokeilu: alkuruudun näytösvalu Sirotelattia.
- **Urakat ja maine:** kohteet kasvavat kartan vaiheiden mukana, kartan täyttyessä ja jokaisesta valetusta mantereesta (6 ruudusta mantereiden 32 ruutuun). Isoissa valuissa aikaa on ruutua kohden vähemmän, joten ne vaativat koulutetumman porukan ja paremmat työkalut. Tontin ikkuna näyttää suositellun tason. Maine avaa koneita, ja huono työ laskee sitä.
- **Sää:** helle, viileä, sade (kastuneet ruudut hierretään lyhyessä ikkunassa), pakkanen. Etelämantereella sataa lunta, joka on pelkkä näkyvä tehoste.
- **Valuyhtiö:** kartta korttelista kaupunkiin, Suomeen ja pyöritettävälle maapallolle, jolla mantereet valitaan vapaassa järjestyksessä. Kartan Maapallo-napista pääsee palloon kesken valun, ja usealla mantereella voi olla betoniasemia ja valuja yhtä aikaa: porukat ovat yhteisiä ja jakautuvat avoimille mantereille. Aseman napautus avaa valikon, josta aseman voi siirtää tai myydä ja sen alla olevan ruudun valaa. Betoniasemat, maastot ja tekniikat, erikoisvalut tehdään käsin.
- **Kohteensa näköiset valut:** jokainen nimetty valu valetaan omaan muotoonsa omassa ympäristössään, ja valmiina se näyttää oikealta kohteelta (85 kohdetta: talot, torit, laiturit, asemat, sauna, navetta, linna, oopperatalo, kuuasema ja niin edelleen). Työmaan taulussa näkyy jo valun aikana kuva valmiista kohteesta. Kuun ja Marsin tonteilla on omat kohteensa, kuten aurinkovoimala ja mönkijätalli.
- **Elävä tausta:** työmaan ympärillä kävelee, syö ja touhuaa mantereen omia eläimiä: pingviinit vaappuvat, liukuvat mahallaan ja loikkivat vedestä, kengurut pomppivat, lampaat laiduntavat. Lintuja lentää ohi, veneet keinuvat ja tuulimylly pyörii. Pelkkä näkyvä tehoste: eläimet eivät mene laatalle eivätkä vaikuta valuun.
- **Työmaan näkymä:** yläreunassa on vain kello, josta urakan tiedot aukeavat. Työvaiheiden edistyminen näkyy työkalunappien palkeissa, ja valmis vaihe saa vihreän merkin.
- **Elävä kartta:** kartalla kulkee mantereen omia eläimiä, laivoja, valaita, lintuparvia, lentokone ja jalankulkijoita, ja asema höyryää töiden aikana. Valettu betoni on luonnollisen muotoinen: se seuraa rantaviivaa, leviää näkyvästi tontin reunoille, ja valmis manner valuu umpeen saaria myöten.
- **Mannervalut:** mantereilla yksi valu on kokonainen kaupunki, lentokenttä, tehdasalue tai saari (noin 4–10 km). Mitta on nimellinen: yksi ruutu esittää yleensä 200–300 metriä. Ruutuja on 22–32 suuntaansa, ja heikolla työkalulla samaa kohtaa pitää pyyhkiä monta kertaa, joten kalustoa kannattaa parantaa.
- **Virtausmittari:** näyttää yhtäjaksoisesti käsitellyt neliöt, ja kehut tulevat sen mukaan, kuinka suuri osa laatasta se on.
- **Maamerkit:** jokaisella mantereella on muutama tunnettu kohde oikealla paikallaan (esim. Kiinan muuri, Fuji, Eiffel-torni, Gizan pyramidit, Uluru). Ne jäävät pystyyn, kun niiden ympäristö valetaan.
- **Planeetat:** Maa → Kuu → Mars, jokaisesta pysyvä tuottobonus. Kun pallo on valettu, betoniauton pytystä tehty raketti lentää seuraavalle. Pallon näkymän Planeetat-napista voi selata planeettoja rivissä (Venuksesta eteenpäin vasta katseltavina).
- **Työmaaperehdytykset:** kun omalla työmaalla on uusi vaara (esim. helle, vesi, hiertokone, Kuu), työnjohtaja käy ennen valua läpi kolme sääntöä ja yhden kysymyksen. Kukin aihe tulee kerran, ja käydyt löytyvät Tavoitteiden perehdytyskortista.
- **Alkuopastus:** harjoitusvalussa tehdään kaikki viisi vaihetta numerojärjestyksessä, ja kartalla kerrotaan, miten peli etenee, sijoitetaan ensimmäinen asema ja aloitetaan oma valu.
- **Neuvoja:** kartalla, valun tuloksissa ja ostolistoissa (merkki Suositus) näkyy yksi neuvo siitä, mihin rahat kannattaa laittaa seuraavaksi. Neuvo riippuu kartan tilanteesta ja siitä, mikä edellisessä valussa meni pieleen. Logiikka on funktiossa `moneyTip`.
- **Bossman:** kiukkuinen pomo käy työmaalla harvoin, noin joka kuudennessa valussa. Hän ajaa itse paikalle mustalla ökymaasturillaan, huutaa megafoniin kerran tai kaksi, mitä pitää tehdä tai mihin on kiire, ja jatkaa matkaa. Jos valu on edennyt hyvin, hän voi kehua porukkaa. Työntekijät vastaavat hänelle aina ”Okay bossman”. Hän tulee mukaan harjoituksen jälkeen eikä vaikuta palkkaan tai laatuun.
- **Vanha konkari:** yksi palkatuista työmiehistä on noin 65-vuotias, valkopartainen ja tuuheakulmainen. Hän tekee työnsä kuten muutkin ja hokee samalla omiaan: "Törötörö!" ja "Täh?" Lisäksi hän kertoo juttuja, jotka alkavat "Kanadassa 69, kun tehtiin..." tai "Sillon imubetonin aikaan..." ja päättyvät joka kerta eri tavalla. Sama juttu tulee uudestaan vasta, kun kaikki on kerrottu. Hän on mukana, kun porukassa on vähintään yksi palkattu mies.
- **Letkun tukos (kokeilu):** näytösvalussa Iltavalu pumpun letku tukkeutuu kerran, kun 40 % laatasta on levitetty. Pumppua ajetaan edestakaisin vaihtamalla suuntaa vihreällä, ja neljä osumaa avaa tukoksen. Levitys seisoo sen ajan, muu porukka jatkaa. Koodi on oliossa `TUKOS`, ja tukos tulee valuun, jonka tiedoissa on `tukos` (osuus laatasta).
- **Tavoitteet:** päivän tehtävät, saavutukset ja porukan tasot.

Tallennus on selaimen muistissa (localStorage, avain `betoni3`). Keskeneräinen urakka tallentuu mukana, joten se jatkuu, kun peli avataan uudelleen. Kalusto-valikon kohdasta **Tallennus** pelin voi viedä tekstinä talteen tai toiseen laitteeseen ja tuoda takaisin.
