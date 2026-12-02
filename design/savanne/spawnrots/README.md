# Spawnrots voor The Raid (savannemap van Co-op Survival)

De rots midden op de vlakte tussen de bandietentent (rechts) en de dorpsmuur met de poort (links). Drie spawnplekken:
rechts laag een opening naar de tent, bovenop een richel met een hoger blok erachter, links laag een opening naar de
poort die eerst dicht zit met een losse kei. Vijanden komen achter de rots vandaan, niet eroverheen.

Stijl: de familie van `design/savanne/rotsen/` (warm grijsbeige graniet, rots_warm.py eroverheen, dezelfde dunnere
buitenrand). Schaal: **259 px per Amir** in alle drie de platen, zoals gevraagd. Let op: het kopje, de tafelrots en de
gespleten rots staan in de engine op `k: 1.52` (zo'n 165 px per Amir); naast elkaar in Test 97 valt het verschil in
textuurgrootte niet op (zie `bron/proef_*.jpg`).

## Bestanden

| bestand | maat | wat |
| --- | --- | --- |
| `spawnrots.png` | 1535 x 611 | de rots met alle drie de openingen open (de kei zit er niet in) |
| `kei.png` | 363 x 364 | de losse kei voor links, rond (raakt de grond in een punt), 1,4 Amir |
| `kei_gruis.png` | 259 x 107 | een hoopje brokken met wat stof, voor waar de kei lag, 1 Amir breed |
| `bron/` | | de Grok-originelen, het knipscript, de maten en de stijlproef |

Opnieuw maken: `python3 design/savanne/spawnrots/bron/spawnrots_knip.py` (vanuit de root), daarna
`python3 tools/gen-offline-manifest.py`.

## Grok

| plaat | Grok-ID | bron |
| --- | --- | --- |
| de rots, eerste versie (openingen te smal) | de177b23 | niet gebruikt |
| de rots, edit: openingen twee keer zo breed | **60ec51b5** | `bron/rots_60ec51b5.jpg` |
| de kei | **b298f815** | `bron/kei_b298f815.jpg` |
| het gruis | **34551e20** | `bron/gruis_34551e20.jpg` |
| het gruis, platte versie (afgekeurd: ingame een zwevende schijf) | 2bc214a2 | `bron/gruis_plat_2bc214a2.jpg` |
| edit om de rechter richel lager te krijgen (afgekeurd: de rechteropening verdween) | 9967e41e | niet gebruikt |

Stijlreferentie bij de eerste rots: het kopje en de gespleten rots op wit (`ref_rotsen.png`, niet in de repo). Kei en
gruis zijn "Create a NEW image" met de rots 60ec51b5 als stijlreferentie. De originelen zijn uit schermtegels op schaal
1 aan elkaar geplakt (`bron/plak_tegels.py`, zie `claude/grok_ophalen_via_browser.md` in het project): jpeg, iets minder
scherp dan het origineel.

## Maten (px van de plaat)

Alles gemeten in de uitgeknipte platen. Hoogtes in Amir rekenen met 259 px. In de engine: wereld per px
`k = CHAR_H / 259 = 0,969`. Ook machineleesbaar in `bron/maten.json`.

### spawnrots.png

- **Looplijn (grondlijn): y = 600.** Daaronder loopt de rand nog 7 px zacht uit.
- **Linkeropening (naar de poort):** x 205 tot 390 (185 px, 0,71 Amir breed), bovenkant y 310: **290 px hoog (1,12 Amir)**.
  Binnen een lichte stenen binnenwand links en diep donker naar achteren.
- **Rechteropening (naar de tent):** x 1148 tot 1305 (157 px, 0,61 Amir breed), bovenkant y 341: **259 px hoog (1,00 Amir)**.
  De rechter richel is haar bovendorpel.
- **Bovenste richel:** looplijn y 160, dus **440 px (1,70 Amir) boven de grond**. Bovenvlak van y 145 (achter) tot
  y 175 (voorrand), 30 px diep. Loopbaar van **x 270 tot 1010** (740 px, 2,86 Amir).
- **Hoger blok achter op de bovenste richel:** x 593 tot 855, top y 3. Daar stapt een bandiet of kruisboog van
  achter vandaan.
- **Rechter (lagere) richel:** looplijn y 280, dus **320 px (1,24 Amir) boven de grond**. Bovenvlak y 268 tot 290.
  Loopbaar van **x 950 tot 1370** (420 px, 1,62 Amir). Van deze richel naar de bovenste is 120 px (0,46 Amir).

### kei.png

- Rond, raakt de grond in een punt. Midden op **x 297** van de rots (het midden van de linkeropening).
- Een bal sluit een rechthoekig gat aan de onderkant niet helemaal af. Daarom zakt hij **36 px onder de looplijn**:
  onderkant op y 636 van de rots, midden op y 454. Dan dekt hij de hele opening (ook de onderhoeken) en steekt hij er
  boven 36 px uit.

### kei_gruis.png

- Midden op **x 297** van de rots, onderkant op de looplijn (in de proef zakt hij 12% van zijn hoogte, net als de kei
  een beetje in het zand). Het hoopje is zo'n 0,4 Amir hoog.

## Waar het afwijkt van de opdracht

- **De rots is 5,9 Amir breed en 2,36 hoog** (gevraagd 5 bij 2,5). De verhouding komt uit Grok; ik heb geschaald op
  de bovenste richel (1,7 Amir) en de openingen, niet op de buitenmaat.
- **De rechter richel ligt op 1,24 Amir in plaats van 0,8**: Grok zette hem als dorpel boven de rechteropening en een
  edit om hem lager te krijgen haalde de opening weg (9967e41e). Vanaf de grond kom je er niet met een sprong op (een
  sprong haalt zo'n 180 tot 190 wereld, 0,75 Amir; ook 0,8 Amir is 201 wereld en net te hoog). Een opstap is dus nodig:
  een kei (`rocks`) of een losse richel (`KOPJE.richel`) van zo'n 0,6 Amir rechts van de rots, of rechts tegen de
  rots bij x 1370 tot 1500. Van de rechter richel naar boven gaat wel (0,46 Amir).
- **De rechteropening is 1,0 Amir hoog** (gevraagd 1,25), de linker 1,12. Een bandiet past er net onder.
- **De bovenvlakken zijn ondieper dan de galerij**: 30 px (0,12 Amir) boven, 22 px rechts, in plaats van een vijfde
  Amir. In de proef staan de voeten wel in het vlak (zie `bron/proef_richel_*.jpg`). Een schaduwband onder de richels
  zoals bij `kopjeRotsBeeld` kan het uitsteken nog sterker maken.

## Nakijken

`bron/proef_test97.js` zet de rots in Test 97 als `KOPJE`-soort (alleen in de browser, de HTML blijft onaangeroerd) met
de twee richels als loopvlak, links naast het kopje en rechts een hut, en maakt:

- `proef_open_links.jpg`, `proef_open_rechts.jpg`: Amir voor elke opening
- `proef_richel_boven.jpg`, `proef_richel_rechts.jpg`: Amir op elke richel
- `proef_kei_dicht.jpg`, `proef_kei_weg.jpg`: de linkeropening dicht met de kei, en open met het gruis

```
node design/savanne/spawnrots/bron/proef_test97.js
```

## Inbouwen (voor Claude Code)

De rots past op de manier van `KOPJE`: een soort `{ src: 'design/savanne/spawnrots/spawnrots.png', w: 1535, h: 611,
grond: 600, k: 0.969 }` als achtergrond, met de twee richels als loopvlak (zwevers met look `geen`) volgens de maten
hierboven, zoals de proef doet. De kei is een los voorwerp dat moet kunnen rollen (draaien om zijn midden), en zolang hij
er ligt is de linkeropening dicht. `amir-king-of-africa.html` is in deze branch niet aangeraakt.
