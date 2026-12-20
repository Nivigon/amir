# De tassen (bag upgrades)

Status (20-12-2026): plan en plaatjes staan klaar, ingebouwd is nog niets. Nu werkt de tas zo (`TAS` in "het gif",
`notities/gif.md`): je begint met 2 plekken (`TAS.start`) en koopt in de winkel van Co-op en het Duel per stuk een plek
erbij (**Bigger bag**, `MPC_WINKEL` 'tas', teller `K.tas`) tot 8 (`TAS.max`), prijzen `[5, 10, 20, 40, 55, 75]`.

## Wat Tom wil (20-12-2026)

- Tot **10 plekken**, in **4 stappen** in plaats van per plek. Elke stap is een eigen tas met een naam en een plaatje.
- De eerste drie koop je in de winkel, op volgorde. De vierde (10 plekken) is **niet te koop: alleen als drop**.
- De eerste tassen bewust simpel en de vierde niet te episch, zodat er later nog grotere en mooiere kunnen komen.
- Het tasscherm (de inventory) mag bij een grote tas niet alles op een rij zetten: **maximaal 4 vakken breed**, bij de
  grootste tas (10) **5 breed**.

## De vier tassen

| | naam (in het spel) | plekken | prijs | hoe | plaatje |
| --- | --- | --- | --- | --- | --- |
| 1 | Cloth Bundle | 4 | 15 | winkel | `items/tassen/cloth_bundle.png` |
| 2 | Ochre Pouch | 6 | 50 | winkel, na de Cloth Bundle | `items/tassen/ochre_pouch.png` |
| 3 | Trader's Sack | 8 | 100 | winkel, na de Ochre Pouch | `items/tassen/traders_sack.png` |
| 4 | Hunter's Pack | 10 | geen | alleen als drop | `items/tassen/hunters_pack.png` |

Elke tas vervangt de vorige (je hebt er een, de grootste die je hebt). Tot 8 plekken kost het samen 165 goud (was 205).

Korte teksten voor in de winkel en de inventory (voorstel, Tom heeft de namen goedgekeurd, de teksten nog niet):

1. "Knotted cloth. It holds more than it looks."
2. "Dyed with red earth. A hunter's first real pouch."
3. "Merchants swear by it. So do thieves."
4. "Only the best hunters carry one. You won't find it for sale."

## De plaatjes

Gemaakt in Grok Imagine met de drie vaste stijlvoorbeelden voor items (`notities/art-stijl.md`, Items), de rode buidel
en de draagzak eerst goedgekeurd en daarna als voorbeeld meegegeven voor de rest van de reeks.

| plaatje | Grok | op het vel |
| --- | --- | --- |
| `cloth_bundle.png` | `05f26d35-8f6a-480b-acb4-e3d778cd2dfb` | het midden (het bundeltje) |
| `ochre_pouch.png`, `traders_sack.png`, `hunters_pack.png` | `448b548a-2b06-4212-a077-c004bb95c4af` | tweede, derde en vierde (het kleine tasje links niet) |

https://grok.com/imagine/post/05f26d35-8f6a-480b-acb4-e3d778cd2dfb en
https://grok.com/imagine/post/448b548a-2b06-4212-a077-c004bb95c4af. De vellen staan in `items/tassen/bron/`;
`python3 tools/tassen_bak.py` knipt ze opnieuw (hoogte 256, wit weg, randkleur zonder witte zoom).

Stijlcheck (`python3 tools/stijlcheck.py items/tassen/*.png --reeks`): de Cloth Bundle en het Hunter's Pack passen; de
Ochre Pouch is net iets warm en kaal, de Trader's Sack net iets warm. Met het oog passen ze bij de kalebas; de vier zijn
goed uit elkaar te houden (de reeks-check is schoon).

Afgekeurd onderweg (niet gebruiken): een eerste reeks met metalen gespen en een moderne rugzak
(`750f571b-e05f-42e0-aee4-6fdc12e8dc99`), een tweede die te realistisch was met bontharen en vier keer hetzelfde bruin
(`151bd330-3c3f-486a-8613-fd4d73e32bdd`), en uit de derde de schoudertas (te vrouwelijk) en de mand (geen tas)
(`7981c4b7-e3b6-4cd2-8d83-ffdad389b07f`).

## Nog te beslissen (Tom, met Claude Code)

- **De drop van het Hunter's Pack:** welke kans (knikkerzak, regel 16) en waar hij valt (welke vijand, kist of baas,
  welke levels of modi). Claude Code doet een voorstel.
- Of de korte teksten goed zijn.
