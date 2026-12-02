# Spawnrots voor The Raid (savannemap van Co-op Survival)

De rots midden op de vlakte tussen de bandietentent (rechts) en de dorpsmuur met de poort (links). Drie spawnplekken:
rechts laag een opening naar de tent, bovenop een plateau met een opening in de laag erachter, links laag een opening naar de
poort die eerst dicht zit met een losse kei. Vijanden komen achter de rots vandaan, niet eroverheen.

Stijl: de familie van `design/savanne/rotsen/` (warm grijsbeige graniet, rots_warm.py eroverheen, dezelfde dunnere
buitenrand). Schaal: **259 px per Amir** in alle drie de platen, zoals gevraagd. Let op: het kopje, de tafelrots en de
gespleten rots staan in de engine op `k: 1.52` (zo'n 165 px per Amir); naast elkaar in Test 97 valt het verschil in
textuurgrootte niet op (zie `bron/proef_*.jpg`).

## Bestanden

| bestand | maat | wat |
| --- | --- | --- |
| `spawnrots.png` | 1536 x 777 | de rots met alle drie de openingen open (de kei zit er niet in) |
| `achtergrond.png` | 1536 x 1144 | een rotsmassa achter en boven de rots, zodat hij deel lijkt van een grotere kopje |
| `kei.png` | 414 x 321 | de losse kei voor links zoals hij voor de opening ligt: in het zand gezakt, de onderkant plat |
| `kei_zand.png` | 560 x 70 | een zandheuveltje tegen de voet van de kei, uit de kleigrond van de savanne |
| `kei_rond.png` | 414 x 416 | dezelfde kei als hele bal, 1,6 Amir, voor als hij wegrolt |
| `trede.png` | 363 x 184 | een losse lage steen met een plat bovenvlak, in de kleur van de rots, looplijn op 0,65 Amir |
| `kei_gruis.png` | 259 x 107 | een hoopje brokken met wat stof, voor waar de kei lag, 1 Amir breed |
| `bron/` | | de Grok-originelen, het knipscript, de maten en de stijlproef |

Opnieuw maken: `python3 design/savanne/spawnrots/bron/spawnrots_knip.py` (vanuit de root), daarna
`python3 tools/gen-offline-manifest.py`.

## Grok

| plaat | Grok-ID | bron |
| --- | --- | --- |
| de rots, eerste versie (openingen te smal) | de177b23 | niet gebruikt |
| edit: openingen onderin twee keer zo breed | 60ec51b5 | niet gebruikt (eerste levering) |
| edit: een derde laag met een opening op het plateau | **4bcc4d28** | `bron/rots_4bcc4d28.jpg` |
| de achtergrond (edit van spawnrots.png op wit) | **8917fe4c** | `bron/achtergrond_8917fe4c.jpg` |
| afgekeurd: achtergrond twee keer zo breed als de rots (te vol) | cdf7dab3 | niet gebruikt |
| de kei | **b298f815** | `bron/kei_b298f815.jpg` |
| de trede (de linker van twee blokken), omgekleurd naar de rots | **4934cdd6** | `bron/trede_4934cdd6.jpg` |
| afgekeurd: treden als een plaat op twee blokken (een tafeltje met een donker gat eronder) | 89ddc734 | niet gebruikt |
| afgekeurd: een hoge trede (werd een gestapelde boomstronk, geen bovenvlak) | 22a9013d | niet gebruikt |
| het gruis | **34551e20** | `bron/gruis_34551e20.jpg` |
| het gruis, platte versie (afgekeurd: ingame een zwevende schijf) | 2bc214a2 | `bron/gruis_plat_2bc214a2.jpg` |
| afgekeurd: rechter richel lager (de rechteropening verdween) | 9967e41e | niet gebruikt |
| afgekeurd: derde laag zonder opening, wel een extra opening onderin | 25910401 | niet gebruikt |
| afgekeurd: de opening boven groter (edit op edit, veranderde vrijwel niets) | afd55870 | niet gebruikt |
| afgekeurd: nieuwe plaat met drie gelijke openingen (opening boven nog steeds klein, onderin weer smal) | dbd085fc | niet gebruikt |

Grok tekende de opening boven steeds te klein (0,7 Amir). Daarom rekt `spawnrots_knip.py` de bovenste laag (alles
boven de achterrand van het plateau) 1,2 keer breder en 1,45 keer hoger op, op dezelfde plek; zo is die opening even
hoog als de andere. Stijlreferentie bij de eerste rots: het kopje en de gespleten rots op wit. Kei en gruis zijn
"Create a NEW image" met de rots 60ec51b5 als stijlreferentie. De originelen zijn uit schermtegels op schaal 1 aan
elkaar geplakt (`bron/plak_tegels.py`, zie `claude/grok_ophalen_via_browser.md` in het project): jpeg, iets minder
scherp dan het origineel.

## Maten (px van de plaat)

Alles gemeten in de uitgeknipte platen. Hoogtes in Amir rekenen met 259 px. In de engine: wereld per px
`k = CHAR_H / 259 = 0,969`. Ook machineleesbaar in `bron/maten.json`.

### spawnrots.png

- **Looplijn (grondlijn): y = 766.** Daaronder loopt de rand nog 7 px zacht uit.
- **Linkeropening (naar de poort), op de grond:** x 205 tot 395 (190 px, 0,73 Amir breed), bovenkant y 476:
  **290 px hoog (1,12 Amir)**. Binnen een lichte stenen binnenwand links en diep donker naar achteren.
- **Rechteropening (naar de tent), op de grond:** x 1148 tot 1300 (152 px, 0,59 Amir breed), bovenkant y 506:
  **260 px hoog (1,0 Amir)**. De rechter richel is haar bovendorpel.
- **Bovenste richel (het plateau):** looplijn y 385, dus **381 px (1,47 Amir) boven de grond**. Bovenvlak van y 370
  (achter) tot y 400 (voorrand), 30 px diep. Loopbaar van **x 190 tot 1110** (920 px, 3,55 Amir), over de hele
  lengte voor de bovenste laag langs.
- **Bovenste laag op het plateau:** x 360 tot 1088, top y 4. Staat op de achterkant van het plateau.
- **Opening boven:** x 640 tot 775 (135 px, 0,52 Amir breed), bovenkant y 100, vloer y 365 (de achterrand van het
  plateau): **265 px hoog (1,02 Amir)**. Een bandiet stapt eruit op het plateau.
- **Rechter (lagere) richel:** looplijn y 450, dus **316 px (1,22 Amir) boven de grond**. Bovenvlak y 436 tot 465.
  Loopbaar van **x 950 tot 1385** (435 px, 1,68 Amir). Van deze richel naar het plateau is 65 px (0,25 Amir).

### achtergrond.png

- Teken hem **eerst**, en `spawnrots.png` erop. Zijn linkerbovenhoek ligt op **x -1, y -366** ten opzichte van de
  linkerbovenhoek van `spawnrots.png` (zelfde schaal, 259 px per Amir); zijn grondlijn is y 1132, dezelfde als die van
  de rots (766).
- Hij is even breed als de rots en steekt er zo'n 1,4 Amir bovenuit: achter de bovenste laag een hoge ronde kop, en
  opzij een paar blokken tot boven het plateau. Zo lijkt de rots het voorste stuk van een grotere kopje.
- Grok tekende de rots zelf kleiner na in deze plaat; het knipscript schaalt de plaat 1,281 keer en schuift hem zo dat
  zijn rots precies onder `spawnrots.png` valt (ingemeten op de twee openingen onderin en de grondlijn).
- Alleen decor: geen loopvlak, geen botsing. De treden staan ervoor.

### kei.png en kei_rond.png

- Midden op **x 300** van de rots (het midden van de linkeropening).
- Een bal op de grond oogt raar en sluit een rechthoekig gat aan de onderkant niet af. Daarom ligt hij **95 px diep in
  het zand**: `kei.png` is de bal met de onderste 95 px eraf, en staat met zijn onderkant op de looplijn (y 766 van de
  rots), bovenkant op y 445. Zo is de onderkant plat, dekt hij de hele opening (top 476) en steekt hij er rondom buiten.
- Over de snede ligt **`kei_zand.png`**: een heuveltje zand uit het bovenvlak van de kleigrond (`design/savanne/grond/grond.png`),
  dus dezelfde korrel en kleur als de grond van The Raid. Teken het na de kei, midden op x 300, met **45% van zijn
  hoogte onder de looplijn** (de kruin 0,15 Amir erboven). De onderste rand van de kei is al iets donkerder, als
  contactschaduw. Ligt het level op een andere grond, maak het heuveltje dan uit die grond (`kei_zand()` in het knipscript).
- Rolt hij weg, wissel dan naar `kei_rond.png` (de hele bal, 414 hoog): op de plek ligt die met zijn midden op y 654,
  onderkant 95 px onder de looplijn, dus wat onder de grond zit tekent de grond eroverheen of knip je af. Zodra hij
  rolt komt hij omhoog tot zijn onderkant op de looplijn staat.

### trede.png

- Een losse lage granietsteen met een plat bovenvlak (Grok 4934cdd6). Het knipscript kleurt hem om naar de steen van
  de rots (gemiddelde en spreiding per kleurkanaal), zodat hij dezelfde kleur heeft.
- **Looplijn: y 14**, onderkant (grondlijn) y 183: de looplijn ligt **169 px (0,65 Amir, 164 wereld) boven de grond**.
  Een sprong haalt 208 wereld, dus je springt er van de grond op; van de trede naar de rechter richel is 142 wereld.
- Loopbaar van **x 11 tot 351** van de trede.
- **Plek rechts: midden op x 1480 van de rots** (in px van `spawnrots.png`, met dezelfde grondlijn). Loopbaar van x 1310
  tot 1650 van de rots, en het overlapt de rechter richel (tot 1385): eerst de trede, dan de richel, dan het plateau.
- **Hij blokkeert niets.** Op de grond loop je er gewoon voorlangs; de bovenkant draagt alleen van bovenaf. In de proef
  is dat een plat met `thin: true` (zie `blockByPlatforms`: "onder een richel loop je gewoon door"), niet een zwever:
  een zwever met zo'n lage onderkant duwt Amir eronder in een buk. Een hogere trede is dezelfde plaat groter
  geschaald, elke trede hooguit 0,7 Amir boven de vorige.

### Optie: treden links

Links is er geen lagere richel en ligt het plateau op 1,47 Amir (369 wereld), dus daar zijn twee treden nodig. In de
proef staan ze gespiegeld (`f`), op twee groottes (in px van `spawnrots.png`):

- **laag:** midden op x -470, grootte 1: looplijn 0,65 Amir (164 wereld)
- **hoog:** midden op x -150, grootte 1,6: looplijn 1,04 Amir (262 wereld)

Van de grond naar laag 164, naar hoog 98, naar het plateau 107: allemaal ruim binnen een sprong. Ze staan links van de
rots, zodat ze de linkeropening en de kei vrij laten. Ook hier een plat met `thin: true`.

### kei_gruis.png

- Midden op **x 300** van de rots, onderkant op de looplijn (in de proef zakt hij 12% van zijn hoogte, een beetje in
  het zand). Het hoopje is zo'n 0,4 Amir hoog.

## Waar het afwijkt van de opdracht

- **De rots is 5,9 Amir breed en 3,0 hoog** (gevraagd 5 bij 2,5). Met de derde laag is hij hoger geworden; de
  verhouding komt uit Grok, geschaald op de openingen.
- **Het plateau ligt op 1,47 Amir** (gevraagd 1,6): de edit met de derde laag zette het iets lager.
- **De rechter richel ligt op 1,22 Amir in plaats van 0,8**: Grok zette hem als dorpel boven de rechteropening, en een
  edit om hem lager te krijgen haalde de opening weg (9967e41e). Vanaf de grond kom je er niet met een sprong op (een
  sprong haalt 208 wereld, veilig zo'n 180 tot 190). Daarom is er de losse trede (`trede.png`, 0,65 Amir) rechts tegen
  de rots. Van de rechter richel naar het plateau gaat makkelijk (0,25 Amir).
- **De rechteropening en de opening boven zijn 1,0 Amir hoog** (gevraagd 1,25), de linker 1,12. Een bandiet past er
  net onder.
- **De bovenvlakken zijn ondieper dan de galerij**: 30 px (0,12 Amir) in plaats van een vijfde Amir. In de proef staan
  de voeten wel in het vlak (zie `bron/proef_richel_*.jpg`). Een schaduwband onder de richels zoals bij
  `kopjeRotsBeeld` kan het uitsteken nog sterker maken.

## Nakijken

`bron/proef_test97.js` zet de rots in Test 97 als `KOPJE`-soort (alleen in de browser, de HTML blijft onaangeroerd) met
de twee richels als loopvlak en de achtergrond erachter, links naast het kopje en rechts een hut, en maakt:

- `proef_open_links.jpg`, `proef_open_rechts.jpg`, `proef_open_boven.jpg`: Amir voor elke opening
- `proef_richel_boven.jpg`, `proef_richel_rechts.jpg`: Amir op elke richel
- `proef_trede_voorlangs.jpg`, `proef_trede_op.jpg`: Amir op de grond voor de trede langs, en erop geland (van boven
  laten vallen, dus de botsing zelf)
- `proef_trede_links_laag.jpg`, `proef_trede_links_hoog.jpg`: de optie links, op elke trede geland
- De proef zet de kleigrond van de savanne onder Test 97 (`savGrond`, en `bodemPic` op de kleitegel), want daar ligt The Raid op.
- `proef_kei_dicht.jpg`, `proef_kei_weg.jpg`: de linkeropening dicht met de kei, en open met het gruis

```
node design/savanne/spawnrots/bron/proef_test97.js
```

## Inbouwen (voor Claude Code)

Eerst `achtergrond.png` (zie boven), dan de rots. De rots past op de manier van `KOPJE`: een soort `{ src: 'design/savanne/spawnrots/spawnrots.png', w: 1536, h: 777,
grond: 766, k: 0.969 }` als achtergrond, met de twee richels als loopvlak (zwevers met look `geen`) volgens de maten
hierboven, zoals de proef doet. De trede net zo als soort `{ w: 363, h: 184, grond: 183, k: 0.969 }`, met als loopvlak
een plat met `thin: true` (voorlangs lopen, erop springen). De kei is een los voorwerp dat moet kunnen rollen (draaien om zijn midden), en zolang hij
er ligt is de linkeropening dicht.

**De treden zijn los en mogen weg.** De rots, de achtergrond, de kei en het gruis werken zonder treden: elke trede is
een eigen plaatje en een eigen loopvlak, niets ervan zit in de rots gebakken. Haal je de trede rechts weg, dan kom je
alleen niet meer op de rechter richel (1,22 Amir) en het plateau; daar moet dan iets anders voor komen. Links is de
optie met twee treden nog niet definitief. `amir-king-of-africa.html` is in deze branch niet aangeraakt.
