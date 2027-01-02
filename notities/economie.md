# De economie van Co-op (Survival)

Wat je verdient, wat er gemeten is en waarom de prijzen zo staan. De analyse is van 22-12-2026: de echte trekking van de rondes
nagespeeld in node, en de tester-log van 23-11 tot 22-12-2026 (267 potjes).

## Wat je verdient

Ieder krijgt per kill 1 (dier), 2 (mens) of 3 (zwaar), voor Reinier 15 (`MPC.killGoud`), en 5 per overleefde ronde
(`MPC.rondeGoud`), in Survival 9 in ronde 1 tot en met 3 (zie hieronder). De tabel is van voor die 9: tel er 12 bij op (solo 14), behalve bij
The Heist. Per speler, op Normal, zonder startgoud, tonnen, achterkamer en arena:

| tot en met ronde | 3 | 6 | 9 | 12 | 15 | 21 | 27 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The Raid | 25 | 68 | 128 | 206 | 300 | 543 | 853 |
| Ishmul | 25 | 67 | 125 | 201 | 294 | 531 | 833 |
| Ishmul, karavaan voor elke winkel | 41 | 96 | 169 | 277 | 384 | 653 | 961 |
| The Heist (voor het plafond op de kist) | 58 | 153 | 291 | 464 | 675 | 1211 | 1895 |

- De trekking van Survival, de tassen en de amuletten veranderen dit niet: een kill levert gemiddeld nog steeds zo'n 1,8 goud op.
- **Reinier** wel: potjes waarin hij iemand raakte verdienden rond 1,5 keer kills plus rondes, andere rond 1,1.
- **De achterkamer van Duka** (30 goud, een speler, de helft van de bezoeken) is hooguit 5 goud per ronde: laten zoals het is.
- **Startgoud** vertekent: de helft van de potjes begon met zo'n 200 of meer (geschat). Alles kopen wat blijft kost rond 1300.

## Wat er op 22-12-2026 veranderde

| wat | was | nu | waarom |
| --- | --- | --- | --- |
| kist van Reinier, goud (`BUIT.goud`) | 30 | 15 voor ieder | hij gaf ieder 45 en neemt de plek in van vijanden van samen zo'n 9 |
| kist van Reinier, ding van Kivuli (`BUIT.item`) | altijd | 1 op 3, anders een kalebas extra (`BUIT.extra`). Van 22 tot 30-12-2026 was het door een fout ruim 4 op 10 (de kans en de dingen deelden een zak), dus metingen uit die week vallen te hoog uit; test: `tools/buit_kans_test.js` | Kivuli is de plek waar je ze haalt |
| kist op de kar (`HEIST.kist`) | 4 plus 2 per niveau | hetzelfde, hooguit 24 | hij groeide zonder einde |
| ritueel van Bibi Shani (`WARD.wek`) | gratis | 25 goud, binden gratis | een blijvende immuniteit; zie `notities/amulet.md` |
| tegengif en Better Gourd (`shaniPrijs`) | 8 en 12 | plus 1 per ronde na ronde 6 | laat in het potje waren ze bijna gratis |
| gif (`duurder`, `mpcDuurder`) | 25 | plus 1 per 3 rondes na ronde 12 (ronde 15 26, ronde 18 27) | loopt licht mee, blijft betaalbaar |

Vast blijven de gewone kalebas, de wapens, de upgrades en de tassen.

## Meer goud in de eerste drie rondes (2-1-2027)

`MPC.rondeGoudBegin` (`mpcRondeGoud`): een overleefde ronde geeft in Survival 9 in plaats van 5 tot en met ronde 3, ook een karavaanronde op Ishmul.
Niet in The Heist (de kist op de kar), de arenarondes, The Arena en de episodes. Tom: zonder startgoud altijd rond de 40 bij de eerste winkel, want
het goedkoopste wapen kost 40. Nagerekend met de trekking zelf (4000 potjes per kaart, ronde 1 tot en met 3, zonder multikill, tonnen en karavaan), solo met de
1,2 van `MP_SOLO.goudFactor`: eerst meestal 27 tot 34, nu 42 tot 49. Samen vervalt de 1,2, dus daar ligt het lager: rond 38 per speler bij evenveel vijanden.

## Later misschien

- Iets duurs voor laat in het potje, maar pas als blijkt dat er ook zonder startgoud goud over blijft: speel daarvoor een
  paar potjes met 0 tot 50 startgoud.
- De patrouilles van The Raid: nog te weinig gespeeld om iets over te zeggen.

## Meten

Proef: `node tools/economie_test.js` (de kist, het ritueel, de log), `node tools/shani_winkel_test.js` (de prijzen).

De tester-log heeft in Co-op `startgoud`, `reinier` en `karavanen` (de lobby), en bij `effect` `reinierKist` en `kivuliBezoek`.
Meet het inkomen als het verschil tussen twee momenten in hetzelfde potje, dan valt het startgoud weg.
