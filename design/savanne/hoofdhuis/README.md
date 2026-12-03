# Het huis van het dorpshoofd (The Raid on Ndarakwe)

Het huis waar de dorpelingen naartoe vluchten, links van de tempel, helemaal aan de dorpskant. Later het voorwerp
dat het team verdedigt: is de poort van de wal kapot, dan slaan de bandieten (die van rechts komen) op de deur van
dit huis, en is de deur weg, dan heeft het team verloren. Nu alleen het huis en de deur in vijf standen; kar, manden
en barricade komen later los.

Vastgelegd met Tom (3-12-2026):
- **Het huis van het dorpshoofd, niet een gewone hut.** Een groot rond huis met een rieten kegeldak, hoorns op de
  top, links een graanschuur op een stenen voet, een witte zigzagband met stippen en een paar kinderhandjes. Zo
  onderscheidt het silhouet zich van de hutten (variant F1a uit zes, `bron/proef_varianten_hoofdhuis.jpg`).
- **Twee keer zo hoog als `hut_rond`:** 5,2 Amir (1346 px), 6,1 Amir breed. Dat is hoger dan het scherm bij de
  standaardgrootte (op 1080p past er zo'n 3,7 Amir boven de grond), dus het dak valt er deels af tenzij de camera
  meegaat of The Raid uitzoomt (`bron/proef_spelgrootte.jpg`). Lager kan niet met deze deur: bij 4 Amir is de muur
  onder de balkkoppen lager dan de deur.
- **Een schuurdeur:** 2,2 Amir hoog met de boog (570 px), ongeveer 1,7 keer de poort van de wal.
- **De deur zit op de rechterkant, om de hoek,** zoals de poort van de wal: de bandieten komen van rechts. Twee derde
  van de deur staat aan deze kant, het laatste derde draait weg.
- **Verloop V1** (zie hieronder), deur 2 van de drie dubbele deuren.

Alles op **259 px per Amir**.

## Waarom een dubbele deur (de truc)

Grok tekent een deur niet om de hoek: negen keer gevraagd, negen keer kwam hij plat op de voorkant
(`bron/proef_ronde2_deur_voorkant.jpg`). Een enkele deur zelf om de ronde rand buigen las als een afgesneden sticker:
een rond huis heeft geen hoek, en een deur die bij de rand ophoudt of daar smal wordt geeft het oog niets om een draai
in te zien. Echt doorrekenen helpt ook niet: op een rond huis van 6 Amir breed is een deur die voor een derde achter de
rand zit een reepje van 35 px.

Wat het oog wel als draai leest is een **vlakwissel**: een harde lijn met een sprong in licht. De naad van een dubbele
deur is daar de natuurlijke plek voor:

- de linkerdeur staat vlak naar ons toe,
- de rechterdeur is om de bocht gedraaid: verkort tot 36% van zijn breedte,
- het licht loopt over de hele deur af (linkerdeur 100% naar 88%, op de naad een kleine stap, rechterdeur 80% naar 66%),
  niet alleen over de achterste helft; een hard verschil (48%) zag er te zwart uit (`bron/proef_licht.jpg`),
- links in het deurgat een smalle donkere dag: de binnenkant van de dikke leemmuur,
- het huis zelf wordt naar de ronde rechterkant tot 22% donkerder, zoals de wal,
- de deur volgt per rij de rand van het huis, dus hij helt een fractie mee met de bolle muur.

## De platen

| bestand | wat |
| --- | --- |
| `hoofdhuis_heel.png` | het huis met de deur dicht en heel |
| `hoofdhuis_schade1.png` | een gat in de rechterdeur, barsten |
| `hoofdhuis_schade2.png` | de rechterdeur ingeslagen, splinters, een hangende band; een barst in de linker |
| `hoofdhuis_schade3.png` | de rechterdeur grotendeels weg, een groot gat in de linker |
| `hoofdhuis_kapot.png` | alleen stompen onderin, de boog open en donker |
| `deurstuk_<stand>.png` | alleen het vak waar de standen verschillen, om over `hoofdhuis_heel.png` te leggen (zie hieronder) |
| `hoofdhuis_zonder_deur.png` | het huis met de schaduw, zonder deur |
| `deur/deur_<stand>.png` | de dubbele deur recht van voren, per stand (de bron voor het bakken) |

Alle `hoofdhuis_*.png` zijn **1580 x 1346**, zodat je ze zonder verschuiven wisselt.

### Lijnen (in het kader)

- **Grondlijn: y = 1345** (de onderste rij, recht afgesneden, geen eigen grond). Zet het kader met die rij op de
  looplijn. De stenen voet van de graanschuur loopt tot daar; de ronde muur van het huis heeft een zacht afgeronde voet
  vanaf zo'n y 1330.
- **De deur:** van x 1288 (met de dag) of 1300 (het hout) tot **x 1564**, de boogtop op **y 776** (2,2 Amir boven de
  grond). De naad tussen de deuren ligt rond x 1480 op de grond; rechts daarvan de gedraaide deur.
- **De rechterrand van het huis:** x 1569 op de grond, naar boven loopt hij iets naar binnen. Daar stuiten de
  bandieten op de deur: een botsing op de rechterrand van het huis, zoals de poort van de wal op x 881 van zijn kader.
- **De graanschuur:** het linkerdeel van het kader (ongeveer een derde), het hoofdhuis daarnaast.

### De deurstukken

`deurstuk_<stand>.png` is het vak **x 1280 tot 1580, y 760 tot 1346** (300 x 586) uit de volle plaat van die stand. Teken
`hoofdhuis_heel.png` een keer en leg het deurstuk van de stand op **(1280, 760)** van het kader: dat geeft pixel voor
pixel de volle plaat (nagekeken). Zo hoeft het spel maar een grote plaat te laden (2,1 MB) en vijf kleine (130 tot 250 kB)
in plaats van vijf grote.

## Grok

| wat | Grok-ID | hoe |
| --- | --- | --- |
| huizen, ronde 1 | 341fb5d6, 1ff5beed, 67b97cc4 | nieuw, met Ishmul, de koepelhut en de tempel als stijlreferentie; deur op de voorkant gevraagd |
| huizen, ronde 2 | c2b9810c, 182a89d0, **6600640f** | nieuw, met `wal_heel.png` als eerste referentie; de deur om de hoek gevraagd, kwam plat op de voorkant |
| F1 zonder deur | **e1232afc** | edit van F1 uit 6600640f: "remove the door and its arch completely" |
| E1 zonder deur | 6c6679f0 | dezelfde edit op E1 (182a89d0), niet gekozen |
| huis van het dorpshoofd | **78de5382** (F1a) | edit van e1232afc: graanschuur, hoorns, witte band en handjes, rechterkant vrij |
| varianten, niet gekozen | ccac66b6, 925dba47 (F1); 0441cffa, 24c34d2b, ffe62585 (E1) | dezelfde edit, opnieuw gegenereerd |
| enkele schuurdeur | 191795d8 | nieuw, drie versies, met `wal_heel.png` als stijlreferentie; om de hoek gebogen las als een sticker |
| dubbele schuurdeur | **7c1003a4** (deur 2) | nieuw, drie versies, twee deuren met eigen beslag en een middennaad |
| schade 1 | **cee2789d** | edit van de hele deur: een gat in de rechterdeur |
| schade 2 | **ab078368** | edit van de hele deur: de rechterdeur ingeslagen |
| schade 3 | **264afca9** | edit van de hele deur: rechts bijna weg, gat links |
| kapot | **823ae18f** | edit van de hele deur: alleen stompen |

Elke schadestand is een edit van de **hele** deur, nooit een edit op een edit. In `bron/` staan de volle beelden
(`*_grok_<id>.png`), het uitgeknipte huis (`huis_knip.png`) en de proefvellen (`proef_*.jpg`).

- Waar het hout weg is liet Grok soms wit in plaats van donker (schade 3, kapot): `deur/deur_<stand>.png` vult alles
  binnen de omtrek van de hele deur met een donker binnenwerk (donkerbruin, iets lichter naar onder).
- De stompen van "kapot" stonden 16 px te hoog en zijn op de onderkant van de deur gezet.
- Een plaat werd ingeschaald op de hoogte van de muur van het huis (van de grond tot de dakrand), want elke edit
  verkleint het huis in het beeld een beetje.

## Opnieuw maken

```
python3 tools/hoofdhuis_bak.py
```

Leest `bron/huis_knip.png` en `deur/deur_<stand>.png` en schrijft de vijf standen, de deurstukken en
`hoofdhuis_zonder_deur.png`. De knoppen staan bovenin het script: `HUIS_H`, `DEUR_H`, `VERKORT`, `VERLOOP`, `DAG`.
Na het inbouwen in het spel: `python3 tools/gen-offline-manifest.py`.

## In het spel

Ingebouwd (3-12-2026) als het stuk `huis` in `RAID` (`RAID.stuk.huis`), naast `wal`, `rots` en `tent`, in The Raid
(`MP_RAID_LEVEL`) en Test 105 op `x: -12900`, links van de tempel. De uitleg van het gedrag staat bij The Raid in
`notities/multiplayer.md`; kort:

- **Tekenen**: `hoofdhuis_heel.png` achter de personages (de grondlijn 12 px boven de looplijn, `grond: 1357`, zoals de tent),
  en de stand van de deur als deurstuk op (1280, 760) (`standen`, de laag met `als: 'poort'`); bij heel geen deurstuk. Lui
  geladen met de rest van The Raid (`raidLaad`).
- **Botsing**: een terras van x 40 tot de deur (x 1566), tot boven het dak: geen loopvlak, een muur waar een vijand tegen stopt.
- **De deur**: `poort: { x: 1566, mid: 1428, balk: 740 }` (de rechterrand, het midden van de deur en de balk boven de boog),
  twaalf levens (`RAID.huis.levens`, vijf meer dan de poort van de wal). Is de poort kapot, dan is de deur het doel van de bandieten (`raidDoelStuk`,
  `raidDeurDoel`), en valt de deur, dan is het potje van Co-op verloren ("The chief's house has fallen").
- **Sandbox**, onder Savannedorp: **Chief house**, **Door hit**, **Door broken**, **Door whole**.
- **Testen**: `node tools/raid_test.js` en `node tools/mptest.js --proef --kaart raid`.
