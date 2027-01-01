# Pelin tyyliopas

Valittu suunta: **lämmin, yksityiskohtainen pikselityömaa ylhäältä päin** (oma tyyli, henkenä rento farmipeli, ei kopio mistään pelistä). Viitekuva: [docs/tyyliluonnos-pikseli.png](docs/tyyliluonnos-pikseli.png).

Vanha sarjakuvasuunta ([docs/tyyliluonnos.png](docs/tyyliluonnos.png)) on korvattu tällä.

Kohderyhmä: yläasteikäisistä ylöspäin. Huumori on työmaamaista, mutta peli pysyy kirkkaana ja selkeänä.

## Periaate

**Ympäristö on rauhallinen ja lämmin, pelin kannalta tärkeä on kirkas.**

- Maa, metsä, aidat, koppi ja koneet: lämpimät, hieman murretut sävyt.
- Betonin työvaiheet, varoitukset (punainen kiire, oranssi halkeama, violetti hierto), huomiotakit ja kypärät: kirkkaat ja selvästi erottuvat.

## Pikselit

- 1 taidepikseli = 1 CSS-pikseli. Kuvan reunat pysyvät terävinä (`imageSmoothingEnabled=false`, `image-rendering:pixelated`).
- Ruudun koko (`cs`), reunus (`pad`) ja siirrot (`OX`, `OY`) ovat kokonaislukuja, jotta pikselit eivät puuroudu.
- Ääriviiva on värillinen (sel-out): tummempi versio kappaleen omasta väristä, ei musta.
- Varjot ovat lämpimiä (vähän violettia ruskeaa), eivät harmaita.
- Tausta ja laatan pinnat lasketaan kerran valmiiksi puskureihin. Hahmot ja koneet ovat välimuistissa olevia spritejä.

## Laatta

| Vaihe | Ulkonäkö |
|---|---|
| Valamaton | Valkoinen eriste, punainen lämpökaapeli ja ruskea raudoitus |
| Märkä | Tumma, kuprulainen betoni |
| Liipattu | Vaaleampi, vaakasuorat liippausjäljet |
| Hierretty | Hiertokoneen kaarikuviot |
| Sirotettu (sirotelattia) | Rakeinen harmaanruskea jauho, joka tummuu kosteudesta |
| Koneliipattu (sirotelattia) | Tumma, kiiltävä pinta ja kaarikuviot |
| Jälkihoidettu | Hieman tummempi, tasainen pinta |

Valmiissa laatassa ei näy ruudukkoa, vaan se on yhtä betonia. Vaihe leviää rosoisesti ruutujen yli eikä suorakaiteina.

## Kohteensa näköiset valut

- Valu tehdään kohteen muotoon (esim. sillan kansi tai juoksurata), ja ympärillä näkyy oikea paikka: joki, katsomo, terminaali.
- Kesken: raudoitus ja muotit. Valmiina: maalaukset, autot, ihmiset ja kalusteet ilmestyvät, ja porukka juhlii laatan takana.
- Valmis kohde istuu maisemaan: luonnolliset värit ja ääriviivat ilman violettia (`PXNAT`), kulumaa ja likaa pinnoissa (`pxAge`, `tsKulu`), varjo jokaisen esineen alla (`thShade`), ja ympäröivä maa kasvaa epätasaisesti laatan reunan yli (`K.reuna`). Puistot käyttävät maiseman omaa pintaa: lattian väri `'@g'`. Pienet litteät yksityiskohdat piirretään `tsOsa`-osana, jotta ne eivät saa omaa ääriviivaa.
- Muodon reuna on pehmeä kaari, ei ruutujen portaita. Porukka kulkee laatalla, ei veden tai kentän yli.
- Työmaan taulussa näkyy valun aikana pieni kuva valmiista kohteesta (`thSign`).
- Uusi kohde koodissa: yksi rivi `TS`-tauluun. `of` = valujen nimet, `w` = muoto, `bg` = maan väri, `pre` = ympäristön esineet, `fin` = valmis kohde, `tf` = lisäaika kiertelevälle muodolle. Esineet ovat `TP`-taulussa (`tp('nimi', leveys, korkeus, piirto)`).
- Kaupungit, tehdasalue, kehäkaupunki, palmusaari ja suurlentokenttä ovat pienoismalleja (`m3Scene`): rakennukset annetaan korkeuksina (`box`, `gable`, `cyl`, `tree`), ja sama aurinko laskee kaikille seinät ja varjot. Malli kattaa koko näkyvän maan. Laatan reuna ei saa näkyä: tyhjä väri näyttää taustan oman pellon, tiet jatkuvat kuvan reunaan ja reunat harvenevat puiksi (`m3Maisema`). Liikenne piirretään maan ja talojen väliin.
- Pienempien kohteiden rakennukset, puut ja kalusteet ovat samoja pienoismalleja: `M3P`-taulussa on esineen malli samalla nimellä ja koolla kuin `TP`:ssä, ja `m3Esine` tekee siitä kuvan ja varjon. Valmiin laatan reuna sulautuu maisemaan (`tsReuna`): ruohon ja hiekan vieressä reuna rapisee epätasaisesti, veden rannassa ja seinien alla se on suora. Vanhojen erikoiskohteiden pinta annetaan `TSV`-taulussa.
- Mantereilla yksi valu on kokonainen kaupunki, lentokenttä tai tehdasalue ilmasta katsottuna. `m` = montako metriä yksi ruutu esittää, ja talojen tyyli tulee mantereesta (`TSC`). `mini|0.5|nimi` piirtää minkä tahansa esineen pienennettynä.
- `pre`-kohtaan laitettu eläin, vene tai mönkijä alkaa elää itsestään, jos sen nimi on `LV`-taulussa (nopeus, jalat, pää, mitä se puuhaa). Mantereen asukkaat ovat taulussa `LVR`. Elävä tausta ei saa peittää laattaa eikä vaikuttaa peliin.
- Laatan pitää olla yhtenäinen ja vähintään kaksi ruutua leveä, ja yläreunasta pitää päästä sisään.

## Värit

| Käyttö | Väri |
|---|---|
| Huomiotakki | `#c6ee2e` |
| Iho | `#e0a988` |
| Käyttöliittymän muste | `#2b1d1a` |
| Kermanvaalea nappi | `#f4e6c4` |
| Paneelit | `#2e231e` / `#3a2a22` |
| Korostus | `#ffc21a` |

Kypärän väri kertoo tehtävän:

| Tehtävä | Kypärä |
|---|---|
| Pelaaja | keltainen, suojalasit |
| Levittäjä | oranssi |
| Liippaaja (linjaari) | valkoinen, t-paita ja huomiohousut, alumiininen linjalauta |
| Kolamies | punainen, huomiohousut ja kola |
| Jälkihoitaja | sininen |
| Korkomies | vihreä |
| Hiertäjä | violetti, ajaa punaista ajettavaa hiertokonetta |
| Työnjohtaja | valkoinen, viikset ja kahvikuppi kopin ovella |
| Bossman (pomo) | valkoinen, iso vartalo, viikset, vihaiset kulmat ja megafoni laatan takareunalla, ajaa itse mustaa Range Roveria, paikalla vain osassa valuista |
| Vanha konkari (yksi porukasta) | oman tehtävänsä väri, valkoinen tukka, parta ja tuuheat kulmakarvat |

## Hahmot

- Käsin pikselöidyt 24 × 39 -spritet: kypärä, huomiotakki heijastinraidoilla, työhousut ja saappaat.
- Ilmeet vaihtuvat tilanteen mukaan: keskittynyt työssä, hikoilu kiireessä, "!" kun porukka on jäljessä, iloinen juhlissa.
- Animaatiot ovat eläviä: kävely, työliike, odotellessa venyttely ja vilkuilu, urakan lopussa juhlat ja kaljalle lähtö.
- Linjaari, kolamies, levittäjä, korkomies, jälkihoitaja ja sirottelija piirretään samalla nivelletyllä mallilla (`pxRig`) edestä, takaa ja sivulta. Saappaissa on kuraroiskeita, ja ne uppoavat märkään betoniin. Työliikkeessä ja peruuttaessa on 8 kuvaa, ja katse on poispäin kulkusuunnasta.
- Myös muut ihmiset käyttävät samaa mallia (`pxRig`, kind `act`): Bossman, työnjohtaja, pumppari, ohikulkijat, asukkaat ja porukan juhlat. `o.act` on teko (`free`, `cup`, `mega`, `rc`, `wave`, `fist`, `cheer`, `pump`, `clap`, `toast`, `hips`, `stretch`) ja `o.hold` se, mitä kädessä on. Siviilivaatteet tulevat `pxRegCiv`-taulusta.
- Eläimillä on nivelletyt jalat, niska, pää ja häntä. Nelijalkaisen mitat ovat taulussa `LVQ`, ja muut lajit piirtää `lvOdd`. Asennot ovat `idle`, `look`, `walk`, `hop` ja `eat`.
- Ei pulleita naamoja tai isoja silmiä (ne tekevät pelistä lastenpelin).

## Ajoneuvot

- Betoniauto seisoo pumppuauton perässä. Rumpu sekoittaa hitaasti yhteen suuntaan ja purkaa toiseen, ja kura liukuu kourua pitkin suppiloon. Tyhjä auto vaihtuu eriväriseen.
- Pumpussa näkyy, miten se toimii: sekoitin pyörii suppilossa, kaksi mäntää työntää vuorotellen, keltainen venttiiliputki vaihtaa puolta ja kura kulkee sykäyksinä puomin putkessa.
- Perille tultaessa tukijalat menevät ulos ja puomi aukeaa lohko kerrallaan. Kun kaikki on levitetty, puomi taittuu ja autot ajavat pois. Kaikki on pelkkää piirtoa (`pxTrTick`).
- Pumppuauton puomi taipuu nivelistä, ja letkun pää seuraa levittäjää tai pelaajan sormea.

## Kartta ja alkutarina

- Kaupunkikartta on samaa pikselityyliä: tontit, talot, metsä, rannat ja valmiit laatat yhtenäisenä betonina.
- Kaupunkia isommilla kartoilla tontin raja aaltoilee eikä ole neliö. Betoni ulottuu rantaan asti mutta ei mene mereen (`pxOwnG`, `pxCastG`). Kartan elämä (`MLA`, `mlAdd`, `mlSky`) on pelkkä tehoste: se ei peitä tonttien merkkejä pitkäksi aikaa eikä vaikuta peliin.
- Mantereilla on 5–9 isoa maamerkkiä, ei enempää: kartta pysyy luettavana. Vuoret, metsät ja kasvit seuraavat oikeaa maantiedettä.
- Uusi maamerkki koodissa: piirto `pxLm…`, paikka ja varatut tontit `PXLM`, maasto `PXGT`. Erikoiskohteen tontin päälle ei laiteta maamerkkiä.
- Alkutarina on pikselihuone yöllä, ja maapallo pyörii pikselipallona.

## Huumori

- Työmaahuumori puhekuplissa, esim. "Kahvitauko on pyhä. Laatta kerkiää."
- Ei kiroilua eikä tupakointia. Sarjakuvamainen merkkikiroilu puhekuplassa (esim. 🤬💢 #@%!) on sallittu.

## Kuvakulma

- Suoraan ylhäältä päin, hahmot ja rakennukset näkyvät hieman edestä (farmipelien tapaan).
- Takana metsä ja aita, edessä metsän reuna.
