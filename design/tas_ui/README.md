# Het nieuwe tasscherm (inventory, toets I)

Ontwerp van 21-12-2026, goedgekeurd door Tom, en dezelfde dag gebouwd (hoe het in de code zit: `notities/tassen.md`, "Het
tasscherm"). Bij de bouw koos Tom: niet stapelen (een plek per ding, `×n` alleen voor charges) en de speren en uitrusting in
een smal paneel rechts naast de tas. Dit was de opdracht voor de bouw. De voorbeelden in
`voorbeelden/` zijn mock-ups (in elkaar gezet met Python, niet uit het spel); de bronnen in `bron/` zijn de echte
Grok-beelden. De ontwerpgeschiedenis staat in het claude.ai-project in `claude/tasscherm_overdracht.md`.

**De vijfde tas (12 plekken, 22-12-2026)** heeft zijn eigen overdracht: `caravan_pack.md`. Nog niet gebouwd, eerst met Tom sparren.

**Wat niet verandert:** de actiebalk onderin het spel (de vaardigheden en de itemvakjes) blijft er precies zo uitzien
als nu. Geen riem, geen zakjes, geen nieuwe plaatjes in de balk. Alleen de toetsletters op de itemvakjes worden
cijfers (zie "De itemknoppen").

## Het idee

Het tasscherm is de tas zelf: je kijkt van bovenaf in de opengeklapte tas. Alle vier de tassen gebruiken **dezelfde
bruine basistas**; elke tas krijgt een **eigen laag erachter** die je herkent. Zo blijft alles bruin in bruin (het past
bij het hout van de knoppen) en voelt elke upgrade toch anders. De tas wordt in beeld groter naarmate hij meer vakjes
heeft (in de mock-ups schaal 0,52 / 0,56 / 0,60 / 0,64 van de bron).

| tas | vakjes | laag erachter | voorbeeld |
| --- | --- | --- | --- |
| Cloth Bundle | 4 (1 rij) | linnen doek met knoop, knoop steekt boven de klep uit | `voorbeelden/1_cloth_bundle.jpg` |
| Ochre Pouch | 6 (3 x 2) | rood-oker suède met touwtje | `voorbeelden/2_ochre_pouch.jpg` |
| Trader's Sack | 8 (5 + 3) | goudgeel suède, draagband rechts, touw met kralen boven de rand | `voorbeelden/3_traders_sack.jpg` |
| Hunter's Pack | 10 (5 x 2) | groene opgerolde mat, de riempjes verdwijnen achter de klep | `voorbeelden/4_hunters_pack.jpg` |

## De bronnen (`bron/`)

Alle beelden op wit (#FFFFFF): wit wegknippen, geen eigen schaduw. Zet de schaduw in de code.

| bestand | wat | Grok |
| --- | --- | --- |
| `tas_basis_235d807e-a69f-49f6-832d-2d2b94e1e95e.jpg` | de bruine basistas, open van bovenaf, zonder mat en zonder sluiting; klep bovenaan, binnenvoering waar de vakjes in komen | https://grok.com/imagine/post/235d807e-a69f-49f6-832d-2d2b94e1e95e |
| `laag_cloth_bundle_a3f1c457-d9d9-4935-890f-942d296c5d16.jpg` | laag Cloth Bundle | https://grok.com/imagine/post/a3f1c457-d9d9-4935-890f-942d296c5d16 |
| `laag_ochre_pouch_6aaf2034-d96a-40e7-9d67-5df531d294b2.jpg` | laag Ochre Pouch | https://grok.com/imagine/post/6aaf2034-d96a-40e7-9d67-5df531d294b2 |
| `laag_traders_sack_5914785b-c17c-41fe-a7f4-ea5e5267f207.jpg` | laag Trader's Sack | https://grok.com/imagine/post/5914785b-c17c-41fe-a7f4-ea5e5267f207 |
| `laag_hunters_pack_mat_1b68508f-c2a3-4418-aaa8-91368d7e0ac9.jpg` | laag Hunter's Pack (mat met lange riempjes) | https://grok.com/imagine/post/1b68508f-c2a3-4418-aaa8-91368d7e0ac9 |
| `vakjes_f8bb7bdb-af0c-4992-bb3b-1bb4bb40819a.jpg` | links een leren paneel (niet gebruikt), midden het leren vakje, rechts hetzelfde vakje met gouden rand (geselecteerd) | https://grok.com/imagine/post/f8bb7bdb-af0c-4992-bb3b-1bb4bb40819a |
| `uitlegbord_0203c6fc-6a0b-467f-9a2a-79b5ac45fa39.jpg` | breed houten bord in het hout van `design/winkel_ui/knop.png`, enkele lijst | https://grok.com/imagine/post/0203c6fc-6a0b-467f-9a2a-79b5ac45fa39 |

Uitknippen hoe het in de mock-ups ging: alles wat lichter is dan ongeveer 238 en aan de rand van het beeld vastzit is
achtergrond; zachte overgang op de rand. De laag ligt iets breder dan de tas (zo'n 1,12 keer de breedte van de tas)
en schuift zo ver omhoog dat zijn bovenrand of knoop boven de klep uitkomt; de mat zakt met zijn riempjes achter de
klep. Tas, lagen en vakjes zijn één keer goed uit te knippen en te bewaren als PNG met alpha naast de bronnen (bijv.
`design/tas_ui/tas_basis.png`, `laag_*.png`, `vak.png`, `vak_goud.png`, `uitlegbord.png`).

## Opbouw van het scherm (van boven naar onder)

1. **De laag van de tas**, dan **de basistas** eroverheen.
2. **Op de klep, links:** de naam van de tas (Bree Serif, licht crème met donkere rand), daaronder het tellertje
   (bezet / totaal, bijv. `6 / 10`) en het goud met de munt uit `design/winkel_ui/munt.png`.
3. **Op de klep, rechts:** de drie itemknoppen 1, 2 en 3 (zie hieronder).
4. **In de binnenvoering:** de vakjes van de tas, gecentreerd, het leren vakje; het geselecteerde vakje met de gouden
   rand. Een aantal (`×5`) in een klein rond labeltje onder in het vakje. Zeldzaamheid (ZELD) en het groene stipje
   voor nieuw blijven zoals ze nu werken, over het vakje heen.
5. **Het korte uitlegbord** onder de tas: het houten bord, links het plaatje van het item, rechts de naam en
   **hooguit twee regels** uitleg, klein rechtsonder de hint "Hover or hold Shift for details". Het bord heeft een vaste
   hoogte; houd ruimte onder de laatste regel (Tom: de tekst mag de onderrand niet raken).
6. **De knoppen** eronder in het hout van `design/winkel_ui/knop.png`: Put in quick slot, Drop, Close (plus Equip waar
   dat nu al zo is, bij een tas of amulet).

De achtergrond van het spel loopt door en wordt iets donkerder en waziger achter het scherm.

## Meer uitleg: het zwevende kaartje

Hang je met de muis boven een vakje (of houd je Shift ingedrukt bij het geselecteerde vakje), dan verschijnt naast het
vakje een zwevend kaartje op hetzelfde houten bord met de volledige uitleg: alle cijfers, cooldowns en de hele sfeerzin
van Duka of Kivuli (oranje). Het kaartje zweeft over het spel heen en mag zo lang zijn als nodig: het bord groeit door
de houtnerf in het midden te **herhalen**, niet uit te rekken (de lijst bovenaan en onderaan blijft heel). Voorbeeld:
`voorbeelden/hover_kaartje.jpg`. Elk item heeft dus twee teksten nodig: een korte (twee regels) en een lange.

## De itemknoppen 1, 2 en 3 (besluit Tom, 21-12-2026)

- **De itemknoppen worden 1, 2 en 3**, in plaats van R en T. R en T komen vrij voor andere dingen.
- Er komt een **derde itemvakje** bij (3). Een vierde of vijfde later wordt 4 of 5.
- In de actiebalk onderin verandert alleen de letter op de bestaande itemvakjes (R wordt 1, T wordt 2) en komt vakje 3
  erbij, in dezelfde stijl. Verder blijft de balk zoals hij is.
- Op de klep staan dezelfde drie vakjes klein (zie de voorbeelden), in de stijl van de balk: donker vierkant, het cijfer
  linksboven, het aantal rechtsonder, een leeg vakje met een plusje.

Koppelen in het tasscherm, alle drie de manieren tegelijk:

1. **Item selecteren en de toets drukken** (1, 2 of 3): het item gaat in dat vakje. Dat is de snelste manier.
2. **Slepen** van een vakje in de tas naar een vakje op de klep.
3. **Put in quick slot**: in het eerste lege vakje; zijn ze allemaal vol, dan licht de rij op en kies je er een.

Verder:

- Opnieuw dezelfde toets of klikken op een gevuld vakje maakt het leeg; een item op een vol vakje wisselt (het oude
  terug in de tas).
- Een vakje onthoudt de **soort**, niet het ene stuk. Is de laatste op, dan blijft een grijs plaatje met 0 staan; koop
  je er weer een, dan staat hij er vanzelf weer. Niets komt vanzelf in een leeg vakje (zoals nu: de speler zet ze zelf).
- Het vakje toont altijd de toets die is ingesteld, zodat eigen toetsen later vanzelf kloppen.
- Koppelen kan ook in de winkel (dezelfde toetsdruk), zodat je de tas niet eerst hoeft te openen.

Waar de code op moet letten:

- Het emote-menu (Y) gebruikt 1 tot 5 alleen als het openstaat; dat gaat voor, zoals nu.
- De instelling "3 = toch speer oprapen" (`speerDwingToets` '3') botst met itemvakje 3: die keuze vervalt, Ctrl+E blijft.
- G blijft Silver Pride en de veren (en de woede), X blijft de duw, Q blijft de kalebas.
- `islotToets` en alles wat nu op R/T leest (`ISLOT`, `islotVakken`, de shop van Bibi Shani, de README, Settings >
  Controls) moet naar 1, 2, 3; het oefendoel op Y blijft.
- Bij de kleinste tas (Cloth Bundle) raakt de naam de drie knoppen: maak daar de knoppen of de naam iets kleiner.

## Volgorde voor de bouw

1. Bronnen uitknippen naar PNG met alpha (gedaan, 21-12-2026: `python3 tools/tas_ui_bak.py` maakt ze opnieuw), daarna `python3 tools/gen-klein.py` en `python3 tools/gen-offline-manifest.py`.
2. Het tasscherm (`invUIOpen`) ombouwen naar deze opbouw, per tas zijn laag en schaal.
3. De itemknoppen naar 1, 2, 3, het derde vakje, en koppelen zoals hierboven.
4. Het korte bord en het zwevende kaartje, met een korte en lange tekst per item.
5. Testen in de sandbox (rij Tas) met elke tas, en `tools/tassen_test.js`, `tools/islot_test.js`.
6. README (speler: de nieuwe toetsen 1, 2, 3) en de notities bijwerken.
