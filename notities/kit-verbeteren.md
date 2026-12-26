# De kit van Amir verbeteren: takenlijst

> Sinds 26-12-2026 zijn er geen talents en geen tribekeuze meer (`notities/tribes.md`). Lees "talent" hieronder als: iets uit de winkel.

Een beoordeling van de basiskit van Amir (wat iedereen kan), met per onderdeel een cijfer
en de taken om het naar ongeveer een 9 te krijgen. Gemaakt op 9 november 2026, met stof in de ogen
(`STOF`) gerekend als vast onderdeel van de basis. Ideeën die nog los rondzweven staan in
`notities/kit-ideeen.md`.

## Zo werken we (lees dit eerst)

Vraagt de opdrachtgever om de **kit-lijst** ("verbeter Amir kit", "kit-lijst", "laat de kit-taken zien"),
dan gaat het zo:

1. **Laat de lijst zien.** Geef de open taken kort, per onderdeel, met hun code (bijvoorbeeld `G1`) en
   de punten die ze opleveren. Bouw nog niets.
2. **De opdrachtgever kiest er een.** Zeg in een zin wat je oppakt, lees de notitie die erbij hoort
   (regel 11) en bouw het eerst in de sandbox (regel 2).
3. **Bijsturen tot het goed is.** Pas als de opdrachtgever zegt dat het goed is, is de taak klaar.
4. **Afstrepen.** Zet het vinkje (`[x]`), schrijf erachter wat er gebouwd is en welke pull request, en
   werk het cijfer van het onderdeel bij in "Stand". Commit dat mee.

Altijd geldig: de regels uit `CLAUDE.md` (echte episodes niet aanraken, sandbox eerst, geen testlevel
of baas zonder toestemming, aansluiten op wat er is). Een taak per keer, liefst in een eigen, korte chat
(regel 10).

## Wat stof in de ogen doet aan de basis

- Een antwoord op een vijand die Amir aankijkt: verblinden, dan een dubbele treffer (een bandiet met
  twee levens in een klap dood). Het vult het gat tussen sneak en het open gevecht.
- Werkt tegen alles uit De Gouden Poort; de afkoeling van 8 s maakt het een keuze per gevecht.
- Risico's: de aanloop van 0,58 s (een stormer is er al), een gegarandeerde kill elke 8 s kan een
  1-op-1 te makkelijk maken, en het is weer een knop erbij.

## Stand

| onderdeel | cijfer | doel |
| --- | --- | --- |
| Melee (steek, lage zwaai) | 6,5 | 9 |
| Werpen en ophalen | 8 (met W5) | 9 |
| Beweging (rol, renstoot, sprong) | 7 | 9 |
| Groepsgevecht en controle | 6,5 (zonder stof 5) | 9 |
| Sneak | 6,5 | 9 |
| Gevoel en feedback | 7 | 9 |
| Leerbaarheid | 7 (met L1) | 9 |
| **gemiddeld** | **6,9** | **9** |

## Taken

### Melee (M)

- [ ] **M1** Derde slag na twee steken: een duw die de vijand terugzet, met een timingvenster. **+1**
  *Onderweg (Test 68, sandbox Combo):* alleen contact telt (een treffer of een parade, een misser zet de reeks op nul),
  de terugslag klinkt als een doffe houtklap, zet verder terug en de vijand staat daarna stil en komt traag op gang.
  Zie `notities/combo.md`. Bijlage: de speer omdraaien, hieronder.
  *Nieuwe richting (gebouwd, nog bijsturen):* geen derde slag meer maar het talent Full Circle van Mkuki: een steek naar
  een open vijand (verblind, of net mis geslagen) wordt de draaislag, 1 schade en een kleine terugslag; daaronder de keuze
  Crushing Circle (1,5 en ver terug) of Wide Circle (alles voor je). Zie "Full Circle" in `notities/combo.md`.
- [ ] **M2** Neerhalende sweep: de lage zwaai legt een vijand op de grond, daarna een steek naar beneden. **+1**
- [ ] **M3** Spin strike op een verblinde vijand, raakt ook achter Amir. **+0,5**

### Werpen en ophalen (W)

- [ ] **W1** Een speer uit de grond plukken vanuit een sprint, zonder te stoppen. **+0,5**
- [ ] **W2** Een hoeklijntje bij de schaalworp, alleen zolang je vasthoudt. **+0,5**
- [ ] **W3** Even slow motion bij de worp die de laatste vijand doodt. **+0,5**
- [ ] **W4** Doorvliegen: een worp die een vijand doodt vliegt door hem heen, met bloed en een eigen geluid,
  en raakt wie erachter staat of landt verderop in de grond. Basis: elke dodelijke worp. Het idee in
  `notities/kit-ideeen.md` (doorboren) bouwt op `krbSpeerVolg`; let op `javRaakt`/`jav.hit` (een worp raakt nu
  maar een vijand). Als talent erbovenop: een crit raakt de tweede ook met een crit. **+1**
- [x] **W5** De dubbele worp: vlak na het loslaten (rond 0,3 s) F nog eens, en Amir grijpt over zijn schouder
  en gooit meteen een tweede, vlak en snel. Vraagt een speer op de rug (`RUG`, `rugTrekKlaar`). Voorstel: de
  tribe-ability van Mkuki (zie `notities/kit-ideeen.md`), niet de basis, zodat Mkuki zijn eigen gezicht houdt.
  Eerste versie met de gewone worp versneld, echte frames later. **+1** (voor wie Mkuki speelt)
  *Gebouwd:* twee talents bij Mkuki, Second Spear (na een gewone worp) en Tumbling Spear (ook na de rol-worp, een
  verbetering van de eerste). `DUBBEL`, `jav2`, `dubbelKan`, `javWissel`; zie `notities/tribes.md`.

### Beweging (B)

- [ ] **B1** Plunge: van een kei of rand springen met een steek naar beneden. **+1**
- [ ] **B2** Een steek afbreken met een rol (rol-cancel). **+0,5**
- [ ] **B3** Stof meteen uit de hurk na een rol. **+0,5**

### Groepsgevecht en controle (G)

- [ ] **G1** De aanloop van stof inkorten naar ongeveer 0,4 s, of stof vanuit de rol, zodat het ook tegen een stormer werkt. **+1**
- [ ] **G2** Een verblinde bandiet slaat in paniek om zich heen en kan een maat raken (`vriendVuur`). **+1**
- [ ] **G3** De bandiet draait mee als je erdoorheen rent (zie `notities/kit-ideeen.md`). **+0,5**

### Sneak (S)

- [ ] **S1** Een steentje of de speer gooien als afleiding (`lawaaiPuls`). **+1**
- [ ] **S2** Na een sluipkill een kort venster voor een tweede. **+1**
- [ ] **S3** Hoog gras of schaduw om in weg te zakken. **+0,5**

### Gevoel en feedback (F)

- [ ] **F1** Hitstop en een tikje schok op elke treffer, niet alleen op een crit. **+0,5**
- [ ] **F2** Een korte kreet van Amir bij stof of een dubbele treffer. **+0,5**
- [ ] **F3** Killcam bij de laatste vijand van een golf. **+1**

### Leerbaarheid (L)

- [x] **L1** Stof op de knop van de lage zwaai: tikken is zwaaien, vasthouden is stof. Scheelt een knop. **+1,5**
  *Gebouwd:* overal, ook in de bestaande levels en bij Mkuki: gebukt F tikken is de lage zwaai, vasthouden (`STOF.houdT`,
  0,22 s; `zwaaiHoud`, `zwaaiNu`) is stof. X en de telefoonknop voor stof zijn weg. Kan stof niet, dan gaat de zwaai meteen
  af. Uitgeprobeerd in Test 66, Nacht in de stad (Nivigon/amir#675), standaard gemaakt in de pull request daarna.
- [ ] **L2** Een oefenkamer per vaardigheid met een kleine uitdaging (nieuw testlevel: eerst toestemming, regel 3). **+1**
- [ ] **L3** Een icoontje boven een vijand zolang een treffer dubbel telt. **+1**

## Grootste winst eerst

G1 en M2. Voor de worp: W4.

## Bijlage: de speer omdraaien bij de terugslag (bij M1)

Een idee voor later, nog niet gebouwd. De terugslag is een duw, dus Amir slaat dan met de achterkant van de speer
(de schacht, stomp) en niet met de punt. Dat past bij de houtklap en de stofwolk zonder bloed. De schade-variant
houdt de punt naar voren en wordt een talent: de speer omgedraaid, dubbele schade (Perks, of een T-splitsing
terugslag tegen schade).

- **Snel:** een script dat in de 15 frames van `aanval/combo/` de grijze punt van het voorste eind haalt, daar
  een stompe, omwikkelde kont tekent en de punt achteraan zet. `COMBO.punt` blijft staan, want hij raakt nog
  steeds met het voorste eind. De frames met de punt naar voren blijven bewaard voor het schade-talent.
- **Mooier:** een nieuwe Grok-clip met de speer al omgekeerd in de handen; dan kloppen de handen beter.
