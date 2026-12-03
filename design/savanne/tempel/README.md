# De tempel van The Raid (Co-op Survival, savanne)

De laatste stand van het team, helemaal links in het dorp: een lemen plateau met aan beide kanten vier lage treden, en
achteraan op het plateau een klein heiligdom. Alle vijanden lopen de treden op en af, ook slangen en schorpioenen (opstapjes, `tempelTrede`,
`OPSTAP`, de treden zijn 29 px, onder `OPSTAP.max` 32). Een plek om te vechten, geen paleis.

Stijl: dezelfde familie als de savannehutten en de dorpsmuur: het verweerde oker en roodbruine leem van de koepelhut,
kleine plekjes leemsteen, de bovenvlakken van donkere aangestampte aarde zoals de kap van de wal. Heel en rond, geen
afgebrokkelde hoeken, geen puin. Recht van voren. Alles op **259 px per Amir**.

Nagekeken in de stijlproef (Test 97), zie onder.

## Het plateau: `tempel_plateau.png`

**1716 x 200.** Geknipt uit Grok 960a1379 en per trede op exacte maat gezet (zie `bron/v2/plateau_v2_knip.py`). Elke trede
en het bovenvlak is een echte vloer van aangestampte aarde, net als het dak en de galerij.

- **Looplijn (grond): y = 146.** Zet de plaat met deze rij op de looplijn van het level, niet met zijn onderkant.
- **Voet: tot y = 196.** Onder de eerste trede een zachte rok van aangestampte aarde met platte stenen, vanaf y 160, die
  de laatste 12 px uitloopt in doorzichtig: geen harde onderrand.
- **x-randen:** de plaat heeft 4 px witruimte rondom; het plateau zelf loopt van **x 4 tot 1712** (6,6 Amir).
- Elk loopvlak is een zichtbaar bovenvlak van **52 px diep** (een vijfde Amir, zo diep als de galerij), van schuin
  boven gezien. De voeten staan in het midden ervan: de looplijn van een trede ligt 26 px boven zijn voorrand.

| | x links | x rechts | voorrand y | looplijn y | boven de grond |
| --- | --- | --- | --- | --- | --- |
| grond | | | | 146 | 0 |
| trede 1 | 4 tot 116 | 1600 tot 1712 | 143 | 117 | 29 px (0,11 Amir) |
| trede 2 | 116 tot 228 | 1488 tot 1600 | 114 | 88 | 58 px |
| trede 3 | 228 tot 340 | 1376 tot 1488 | 85 | 59 | 87 px |
| bovenvlak (trede 4) | 340 | 1376 | 56 | 30 | 116 px (0,45 Amir) |

- Elke trede is **112 px breed** (0,43 Amir), elke stap **29 px** hoog, vier stappen van de grond naar het bovenvlak.
- Het **bovenvlak** is **1036 px breed** (4 Amir) en helemaal vrij om te lopen; de achterrand ligt op y 4.
- De stootborden (de verticale randjes tussen de treden) liggen op x 116, 228, 340 en 1376, 1488, 1600.
- Botsing voorstel: per trede een opstapje (`opstap: true`) of een onzichtbaar loopvlak op de hoogtes hierboven. In de
  wereld is een plaat-px in de hoogte 251/259 eenheid (treden 28, 56, 84, 112), in de breedte `CHAR_H * nowScale() / 259`.

## Het heiligdom: `tempel.png`

**969 x 514.** Een lemen achterwand met een ronde bovenkant en een ronde nis, onder de nis een leeg stenen altaar, rechts
daarvan een laag stenen plateautje met een kom en een kalebas, een plat dak van palen op twee kromme palen, en twee
gesneden totempalen met een rode band, net naast de muur. Het dak is beloopbaar, met een zichtbaar bovenvlak zoals de galerij.

- **Grondlijn: y = 513** (de onderste rij, recht afgesneden, geen eigen grond).
- **Het dak:** het bovenvlak loopt van y 6 tot 58, **52 px diep zoals de galerij** (Grok gaf 28 px, het knipscript rekt die
  strook op), de looplijn op **y 32**, beloopbaar van x 50 tot 925; de balk eronder houdt op bij y 90. Op het plateau:
  looplijn y -469, onderkant y -411, x 423 tot 1298 (2,4 Amir boven de grond).
- 1,9 Amir hoog en 3,7 Amir breed (met de totempalen). De muur zelf is 1,6 Amir hoog, het dak ligt erboven.
- **Op het plateau:** in het midden, **links op x 373** van `tempel_plateau.png` (rechts 1342), met zijn **grondlijn op
  y 12** van het plateau: 8 px in de achterrand van het bovenvlak. Zo staat hij achteraan, en blijft het bovenvlak ervoor
  (looplijn y 30) vrij om te vechten. Teken het heiligdom achter de personages en na het plateau.
- Los van het plateau, dus te verschuiven. De totempalen staan wel vast in de plaat.

## Grok

| plaat | Grok-ID | wat |
| --- | --- | --- |
| plateau | **960a1379** | edit van de silhouetgids `bron/v2/gids_plateau2.png` (`bron/v2/gids2.py`) met `bron/v2/stijlref3.jpg` (galerij, dak van de tempel, koepelhut): elke trede een echte vloer met voor- en achterrand, een zachte voet (de huidige versie) |
| plateau | 949411db | edit van de silhouetgids `bron/gids_plateau.png` (`bron/gids_plateau.py`) met `bron/stijlref.jpg` (koepelhut en wal) als stijlreferentie |
| heiligdom | d0be20d2 | eerste ronde: drie bijna gelijke ontwerpen naast elkaar, stijlreferentie `bron/stijlref2.jpg` (ronde hut, koepelhut, wal) |
| heiligdom | 44403a75 | edit: een ontwerp, groter, gesneden totempalen (de eerste versie, `bron/tempel_grok_44403a75.png`) |
| heiligdom | 8b799097 | edit: een kwart breder, de kom en de kalebas van het altaar naar een laag stenen plateautje ernaast |
| heiligdom | 178fdd62 | edit: de bovenkant van de muur weer rond |
| heiligdom | **7a24b336** | edit van 178fdd62 met de galerij als tweede beeld (alleen de kijkhoek): het afdak een plat dek van palen met een zichtbaar bovenvlak (de huidige versie) |

- `bron/v2/plateau_grok_960a1379.png` is de rij y 250 tot 850 van het origineel (1888 x 1040). Het knipscript zet per
  trede het bovenvlak op 52 px, de voorkant op 29 px per stap en de voet eronder; naast elk stootbord blijft een schuin
  stukje van de hogere trede zichtbaar, zoals Grok het tekende. `bron/v2/contactblad.jpg` toont Amir op elke looplijn
  (`bron/v2/contactblad.py`).
- Kleur voor The Raid: Grok gaf een lichter, roziger leem. Het knipscript zet het plateau in Lab op het warme leem van
  de muur van het heiligdom (sterkte 0,7) en de voet op de kleigrond (0,75), zodat het plateau bij het heiligdom en de wal
  past en de voet in de grond wegloopt. Het origineel van Grok staat als `bron/v2/plateau_grok_960a1379.jpg`.
- `bron/plateau_grok_949411db.png` (de vorige versie, met `bron/tempel_knip.py`) is de rij y 400 tot 900 van het origineel (1728 x 1152), op ware grootte.
- `bron/tempel_grok_7a24b336.png` is het hele origineel (2336 x 848); `bron/tempel_grok_178fdd62.png` de uitsnede (200, 100)
  tot (2128, 800) van de vorige versie.
- Grok hield de treden even hoog (33 px), maar niet op de maat van de gids; het knipscript zet ze op 29 px. Grok zette
  de totempalen een eind buiten de palen van het afdak; het knipscript schuift ze tot net naast de palen.

## In het spel

Live als los bouwstuk, klaar voor de map The Raid (die er nog niet is): het levelveld `tempels: [{x, f}]` (`TEMPEL` in de HTML).

- Het spel tekent het plateau en het heiligdom achter de personages, met de looplijn van de plaat op de grond.
- De treden zijn onzichtbare opstapjes (`opstap: true`, look `geen`), de hogere over de lagere heen, op 28, 56, 84 en 112
  (het bovenvlak). Amir en de bandieten lopen ze op, slangen en schorpioenen niet. Ze schalen mee met het beeld (`tempelStap`).
- **De kalebas op het altaar:** aan het begin van elke ronde van Co-op trekt de host uit een knikkerzak van 6 met 2 raak
  (`TEMPEL.kalebas`) of er een kalebas op het lege altaar komt; ligt er nog een, dan niet. Hij zweeft een stukje (0,12 Amir) boven het
  altaar en deint heel licht op en neer (`zweef`, `bob`); je pakt hem bovenop het plateau. De gasten krijgen hem met `tkal`, wie hem pakt meldt `tkalPak` (doorgestuurd via `MP_DOOR`).
- **Het dak** is een onzichtbare zwevende laag (`tempelDak`) op 596 (2,4 Amir), de onderkant op 540: je loopt eronderdoor
  op het plateau en staat erop als je er komt. Hoe je erop komt is nog open.
- Sandbox, rij Savannedorp: **Tempel** (een per klik, links van Amir), **Altar gourd** (meteen een kalebas), **Weg**.
- Proefrit: `node tools/tempel_test.js [map]`.

## Opnieuw maken

```
cd design/savanne/tempel
python3 bron/tempel_knip.py          # tempel_plateau.png, tempel.png en bron/proef_plateau_tempel.png
node bron/proef_test97.js            # de stijlproef (heeft design/savanne/wal/wal_heel.png van de muurbranch nodig)
```

Na het inbouwen: `python3 tools/gen-offline-manifest.py`.

## Stijlproef (Test 97)

`bron/proef_test97.js` speelt een kopie van Test 97 met het plateau en het heiligdom, de dorpsmuur en de drie hutten, met
onzichtbare loopvlakken op de maten hierboven. Amir landt op hoogte 28, 56 en 112, precies op de treden.

- `bron/proef_trede.jpg`, `bron/proef_trede2.jpg`: Amir op de eerste en de tweede trede.
- `bron/proef_plateau.jpg`: Amir op het plateau, voor het heiligdom.
- `bron/proef_overzicht.jpg`: het plateau naast de wal, Amir op de grond.
- `bron/proef_hutten.jpg`: de wal naast de hutten, ter vergelijking.
