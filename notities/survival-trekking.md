# De trekking van Survival: welke vijanden een ronde krijgt

Status (24-12-2026): ingebouwd. Kop in de HTML: `// ---- de trekking van Survival: rollen, gewichten per kaart, het budget ----`
(net boven `mpcRonde`). Gekozen door Tom op 21-12-2026 na een analyse: met elke soort even vaak stapelden de kooimannen
zich achteraan op (`KOOI_EEN`), en het uitzetten van soorten veranderde de zwaarte van een ronde ongemerkt tot een factor 6.

Geldt voor de rondes van Co-op Survival en Survival solo op The Dye Yard, Ishmul en The Raid (`mpcRonde`). Niet voor
The Heist, The Caravan, de karavaanrondes van Ishmul (`HEIST_VIJ`, `KV_RONDE`) en de episodes.

## Rollen en aandelen

Elke soort hoort bij een rol (`MPC_TREK.rol`). Per kaart heeft elke rol een vast aandeel (`MPC_TREK.aandeel`), binnen
de rol heeft elke soort een gewicht (`MPC_TREK.gewicht`). Een andere kaart rekent als The Dye Yard.

| rol | soorten (gewicht) | Dye Yard | Ishmul | The Raid |
| --- | --- | --- | --- | --- |
| dieren | slang 4, schorpioen 2, hyena 3 | 40% | 35% | 30% |
| voetvolk | bandiet 2, chaser 1, zweepman 1, jasusi 1 (niet op The Raid) | 35% | 40% | 45% |
| specialisten | kruisboog 2, schildbandiet 2, kooiman 1 | 25% | 25% | 25% |

Waarom zo per kaart: The Dye Yard is compact met galerij en balkon (chaser en kruisboog op hun best); Ishmul is breed en
de dieren komen alleen van links, dus iets meer mensen; op The Raid komt de druk op de poort van de mensen.

Binnen de dieren komen er twee slangen op een schorpioen en blijft de hyena een derde (Tom, 24-12-2026; was alle drie even
vaak): de slang verdeelt zijn deel nog over groen, zwart, knock en fosfor, dus de slang van een Serpent Ward was te zeldzaam.

Met alles aan op The Dye Yard: slang 18%, schorpioen 9%, hyena 13%, bandiet 18%, chaser en zweepman elk 8%, kruisboog en
schildbandiet elk 10%, kooiman 5% (was alles 11%).

**Staat een soort uit**, dan verdeelt zijn rol haar aandeel over wat er in de rol overblijft. **Staat een hele rol uit**,
dan gaat haar aandeel naar de andere rollen, naar verhouding (`mpcTrekKansen`).

## Het puntenbudget: hoeveel vijanden

`mpcRondeTal(n, c, kaart)`: het oude aantal (`start + (n-1) * erbij`) maal de gemiddelde punten per vijand met alles aan,
gedeeld door die met de keuze van de host, tussen `MPC_TREK.budget` (0,5 en 2 keer). Met alles aan is het aantal dus
precies het oude. De punten (`MPC_TREK.punten`, makkelijk en moeilijk) komen uit `PUNTEN` van
`tools/ronde_moeilijkheid.py`, behalve de kooiman: die meet daar 3,4, maar alleen; zijn zwaarte zit in de combinatie,
dus hier 6. De versies tellen niet mee (Hard is bewust zwaarder): een soort die uit staat rekent met Both.

Voorbeelden, ronde 10 op Normal met The Dye Yard: alles aan 10, geen dieren 7, alleen dieren 20 (het plafond), alleen
kooimannen 8. De lobby zegt het onder de vijanden (blok Enemies): "Round 10: about 7 enemies (10 with every enemy on...)".

Reinier staat erbuiten en neemt nog steeds de plek van `MPC.reinier.telt` vijanden in.

## Trekken, maxima en ontgrendeling

- **Knikkerzak** (regel 16): `mpcZak(naam, knikkers)` in `pvp.coop.zakken`, per potje vers. De zak van de soorten heeft
  `MPC_TREK.knikkers` (90) knikkers naar de kansen, met als sleutel de kaart en wat aan staat. Ook de versie bij Both
  (`hard:<soort>`) en de vorm van een moeilijke slang (`slangvorm`: zwart, knock of een groep fosfor, elk een derde, in
  `mpcMaak`) gaan uit een zak.
- **Ontgrendeling** (`MPC_TREK.vanaf`): kruisboog en schildbandiet pas vanaf ronde 3.
- **De spion** (`MPC_TREK.jas`, 29-12-2026): hij is zwak en telt als een halve vijand (`telt`), dus er komt eerder iemand bij. Vanaf ronde 2, hooguit een
  per ronde en vanaf ronde 6 twee. Hij komt niet uit een deur (`JAS_COOP`, `notities/spion.md`).
- **Maxima per ronde** (`mpcTrekMag`): kooiman hooguit 1 tot ronde 8, daarna 2 (`MPC_TREK.kooi`); kruisboog en
  schildbandiet samen hooguit een kwart van de ronde (minstens 1, `specMax`).
- Een getrokken knikker die nog niet mag gaat opzij en na de ronde terug in de zak, op een willekeurige plek. Staat er
  niets anders aan, dan komt hij toch (alleen kooimannen aan: `KOOI_EEN` houdt de tweede dan in de rij).
- **De kooimannen verspreid** over de ronde (een op de helft, twee op een derde en twee derde), niet achteraan in de
  wachtrij van `KOOI_EEN` (`mpcRijVolgende` blijft als vangnet).

## De amuletknikker

Laadt iemand in het team een amulet van Bibi Shani (gebonden, in het vak, niet vol en niet wakker: `wardLaadt`), dan
komt zijn soort elke ronde minstens twee keer (`MPC_TREK.amulet`), in de vorm waaraan het gebonden is (`sp.vorm`: zwart, knock of fosfor; de
schorpioen). Hij neemt de plek in van een ander dier. Alleen de eerste mag, als er
geen ander dier is, de plek van een voetvolk innemen; de tweede blijft dan weg. Een schorpioen die al in de ronde zit telt
mee; een gewone slang niet, want zijn vorm staat dan nog niet vast. Laden twee spelers een andere soort, dan pakt de een
niet weg wat al voor de ander telt (`bezet`); laden ze dezelfde, dan telt die een keer (`mpcWardLaden`). Een gast meldt de host wat hij laadt
met `wardL` (`wardLaadStap`, net als `tasHeb`), de host bewaart het in `pvp.coop.wardL`.

Kan de soort in dit potje niet komen (de schorpioen uit, of de slang uit of op Easy: het amulet wil de moeilijke slangen),
dan zegt de uitleg van het amulet "But this game has no ...: it cannot drink here." (`wardKanLaden`).

## Nakijken

Er is geen eigen proef. Zo is het nagekeken (21-12-2026): `mpcRonde` 200 keer per ronde 1 tot 20 aanroepen met een
nagemaakte `pvp` in de pagina (per kaart, met soorten uit, met een amulet) en de aandelen, het aantal in ronde 10, het
maximum aan kooimannen en hun plek in de rij tellen; daarna een potje met `node tools/mptest.js --spelers 2 --taai`.
Op 24-12-2026 opnieuw, na de nieuwe gewichten en de tweede amuletknikker: 2000 tot 3000 keer ronde 1 en 10, zonder amulet
en met een, twee en vier soorten. Met een amulet staan er in ronde 10 altijd 10 vijanden, komt de soort altijd minstens
een keer en in 97% van de rondes minstens twee keer, en blijft het aandeel van het voetvolk gelijk.
`tools/ronde_moeilijkheid.py --rondes` trekt met dezelfde aandelen (Ishmul) en maxima.
