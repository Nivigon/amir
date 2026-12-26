# Plan: reputatie bij Kivuli

Status (22-12-2026): **een plan, niets gebouwd.** Tom vroeg eerst een notitie; bouwen pas als hij het zegt. Wat in de tabel
"Van wie" bij Tom staat is zijn wens, de rest (vooral de getallen) is een voorstel van Claude dat hij nog niet bevestigde.
Hoe Kivuli nu werkt: `notities/multiplayer.md`. De economie eromheen is op 22-12-2026 wel gebouwd: `notities/economie.md`.

## Waarom

Uit de tester-log (Co-op en Survival solo, 23-11 tot 22-12-2026):

- Sinds 5 december kochten 104 spelers die ronde 6 haalden samen 62 dingen bij Kivuli. 47 van hen gingen dood met een ding
  van hem nog in de tas; 16 van die 47 hadden nooit bij hem gekocht (vrijwel zeker uit de kist van Reinier).
- Spelers kiezen voor blijvend: een ding van 30 goud is na een paar keer op, een speer van 40 heb je het hele potje.
- Een amulet bij Kivuli is 1 op 4 winkels keer 1 op 20, dus 1 op 80 winkelbezoeken: dat maakt hem niet belangrijker.

Het doel: Kivuli wordt een speelstijl die je kiest, zonder dat hij voor de rest gewoon wordt.

## De reputatie

Per potje, per speler. Je bouwt hem op door bij hem te **kopen** (niet door gebruik, dat wees Tom af).

| niveau | gekocht | beloning |
| --- | --- | --- |
| 0 | 0 | zoals nu: 1 op 4 winkels, een ding per bezoek |
| 1 | 1 | hij komt vaker (1 op 2 winkels) en je mag twee dingen per bezoek kopen |
| 2 | 2 | een gebruik extra per ding |
| 3 | 3 | de grotere versies te koop, voor de volle prijs |
| 4 | 5 | hij is er altijd voor jou, op zijn eigen plek |

- **Eerste bezoek**: zeker in een van de eerste twee winkels. Dan is niveau 4 haalbaar rond ronde 18, voor zo'n 150 goud.
- **Terugverkocht telt niet mee**, anders koop je reputatie voor een prikkie.
- **De Larger Sack o' Bones** (al 5 keer) krijgt geen extra gebruik.
- **Co-op**: hoe vaak hij komt volgt de speler met de hoogste reputatie; wat hij verkoopt gaat naar je eigen niveau.
- **Zichtbaar**: een klein metertje in de tas en een zinnetje van hem per niveau (Engels, eerst alleen tekst).
- De beloningen zijn gratis, dus zijn spullen blijven geld kosten, ook op niveau 4.

## Zijn eigen plek (niveau 4)

- **Ishmul**: de kelder (idee van Tom). Let op: die is nu dicht (`notities/kelder-voor.md`) en Martine is ook voor een kelder
  bedacht (`notities/martine.md`). Anders de kamer boven Duka, waar de wacht op de galerij je dan doorlaat.
- **The Raid**: buiten het dorp, waar hij je opwacht (idee van Tom); de tempel is al zijn plek. Tijdens de markt mag niemand
  het dorp uit tot iedereen Ready is, dus de dorpswachter moet alleen deze speler doorlaten.
- **The Dye Yard**: in de kelder van The Dye Court (sinds 26-12-2026, `notities/verfhof.md`).

## De grotere versies

Die verdien je straks bij Kivuli (niveau 3). Bij het bouwen vervallen dus twee kansen: `BUIT.groot` (nu 1 op 4 van de dingen in
de kist van Reinier) en `KIV.groot` (nu bij 2 op 6 van zijn bezoeken). Tot die tijd blijven ze, anders zijn ze nergens te krijgen.
De rest van de kist is al zuiniger: een ding van Kivuli een op de drie keer (`BUIT.item`). Alle kansen met een knikkerzak (regel 16).

## Volgorde

1. Reputatie niveau 1 tot en met 3, met het metertje, en het reputatieniveau in de log (zijn bezoeken staan er al in,
   `kivuliBezoek`).
2. De eigen plekken: het meeste werk, pas als blijkt dat spelers niveau 3 halen.

## Van wie

| Tom | nog te bevestigen |
| --- | --- |
| een relatie met Kivuli: vaker komen, extra gebruik, grotere versies verdienen, een eigen plek | de drempels 1, 2, 3 en 5, en per potje in plaats van voor altijd |
| kopen telt, niet gebruiken | terugverkocht telt niet; het eerste bezoek zeker in de eerste twee winkels |
| | van wie de kelder van Ishmul wordt: Kivuli of Martine |
