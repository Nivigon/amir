# De levels van de arena van Ishmul (gebouwd op de kaart The Arena, nog niet in Ishmul zelf)

Op verzoek van Tom (27-12-2026): voor de arena wat The Heist voor de karavaan is: 30 levels, elk berekend op dezelfde schaal als Survival op
Ishmul. Ze draaien op de testkaart **The Arena of Ishmul (test)**, zie "In het spel". Een bezoek aan de arena vanuit Ishmul speelt nog zijn oude drie rondes
(`arnPlan`, zie "De arena van Ishmul" in `notities/multiplayer.md`). De levels staan in `tools/arena_levels.js`, de rekenkant in `tools/arena_sim.js`.

## Wat Tom koos

- **Een level is een arenaronde.** Hoeveel rondes een bezoek duurt stel je in de lobby in.
- **Precies zo zwaar als Survival, met de instellingen van dat potje**, ook Custom. Zit je in ronde 7 en staan er drie arenarondes in de lobby, dan
  zijn die zo zwaar als ronde 7, 8 en 9.
- **De rondes tellen door.** Na de arena gaat Ishmul verder boven de ronde waar de arena eindigde: 7, 8, 9 en dan 10.
- **Eerst een losse testkaart**, zoals The Heist maar dan altijd in de arena, met af en toe de winkel. Het eindplaatje blijft de arena binnen Ishmul.
- **De schaal houdt niet op.** Het wordt zwaarder tot het onmogelijk is, met 1, 2, 3 en 4 spelers.
- **Het gaat om het algemene krachtniveau**, niet om welke wapens of items goed samengaan.
- **Boven**: mensen uit het huisje en van beide zijkanten; dieren uit het roostertje en uit het gat rechts, geen hyena's. **Beneden**: dieren uit de
  beestenpoorten, soms een kooiman, en Reinier uit een zijpoort.
- **Alleen de chaser wisselt van verdieping.** De rest blijft boven, ook de schildbandiet (elders springt die wel omlaag). De schutter schiet door de
  bres schuin omlaag, alleen op de strook eronder.
- **Een eigen maximum tegelijk**, los van Ishmul.
- Straks vervangt dit de oude drie rondes, staan de twee lagen altijd aan, en komt er een testlevel waarin je elk level los kiest.

## In het spel (`ARN_LV`)

**De kaart**: `MPC_KAARTEN.arena` met `MP_ARENA_LEVEL` (het level van Ishmul, want de Water Court hoort erbij, plus een speerrek in de arena). Hij staat in de
kaartenlijst van Co-op Survival en Survival solo, niet in Random. Het team begint in de arena (`arnStart`), of met Start with the shop in de Water Court. Ready bij
Mfalme Mchanga, dan `winkelNa` rondes (`arnTot`), de Water Court, Ready bij de arenapoort, enzovoort. De toespraak is er alleen bij het eerste bezoek.
Het licht wisselt en de tonnen komen terug zoals op Ishmul. De blokken Rounds, Scaling en Enemies in de lobby bepalen de zwaarte.

**De schakelaar**: `arnLvAan()` (nu: de kaart heeft `arena: true`) en `arnTot()` (hoeveel rondes een bezoek duurt). Straks gaan die ook aan bij een bezoek
vanuit Ishmul; de rest van de code is al gedeeld.

- **De lijst** staat in index.html tussen `arena-levels begin` en `eind`. Pas hem aan in `tools/arena_levels.js` en draai `node tools/arena_spel.js`.
- **Een ronde** (`arnLvBegin`, `arnLvStap`, `arnLvSpawn`, bij de host): `C.ronde` telt door, `A.rij` is de rij. De eerste uit de rij komt waarvan de verdieping nog
  plek heeft (`arnLvMax`, `soortMax`). De poort gaat open als er iemand uit moet (`arnPoortKlaar`, `arnP` naar de gasten), een zijpoort zakt daarna weer dicht.
- **De looprand draagt iedereen** (`arnVloerVast` in `stadVloerBij`), met de bres als ravijn. Wie boven is blijft boven; wie eraf geslagen wordt valt.
- **De speer blijft in de arena** (`arnSpeerRand`, ook bij een bezoek vanuit Ishmul en in Stad 19): vliegt hij over een zijpoort heen, dan valt hij er net
  binnen neer, waar je erbij kunt. Test: `--deel speer`.
- **Het gif van een slang** spat op de looprand en op de richels, zoals op een galerij in de stad (`updateVenom`); door de bres valt het wel.
- **De chaser** klimt over de drie richels naar wie boven is (`arnKlimDoel`), springt over de bres (`arnBresOver`; een keuze van Claude, anders is links boven een
  veilige plek) en van de looprand omlaag (`arnChaserAf`).
- **De schutter boven** met Amir beneden loopt naar de rand van de bres op zijn kant, mikt schuin omlaag en wacht tot er iemand in zijn strook staat
  (`arnKrbRand`, `arnKrbStap`). Een tweede staat er iets achter.
- **De schildbandiet** springt hier niet omlaag (`schbAfDoel`).
- **Soorten die in de lobby uit staan** kunnen in een level toch komen, ook Reinier. De lobby bepaalt de zwaarte, niet de soorten (keuze van Claude, zoals bij de karavaan).
- **De bres** kiest de host per bezoek; op deze kaart gaat hij ook met de stand mee (`ab` in `cs`).

Testen: `node tools/arenalevel_test.js` (een speler) en `node tools/mptest.js --arenakaart --spelers 2 --cb`, zie `notities/tools.md`.

## Hoe het gerekend is

**De maat is de kracht**: hoe sterk een team moet zijn om de helft van de keren te winnen. 1 is een gemiddelde tester met de basiskit; 2 doodt twee keer
zo snel en wordt half zo vaak geraakt. Het cijfer van de karavaan loopt bij 10 vast, de kracht niet, en hij geldt voor elk aantal spelers. Hetzelfde
team speelt Ishmul en de arena, dus gelijke kracht is gelijke zwaarte, wat het team ook gekocht heeft.

De simulatie is die van `tools/karavaan_puzzel_sim.py` (dezelfde vijanden en spelers), met twee verdiepingen, 1 tot 4 spelers en Mwenge erbij. Op een
vlakke straat geeft hij dezelfde uitkomst als `tools/ronde_moeilijkheid.py` (68, 88 en 50% winst tegen 68, 87 en 46%).

**Van lobby naar level** (in het spel: `arnRondeKracht`, `arnLvKies`, `arnLvPas`):
1. `kracht = exp(a + b x ln(punten) + teg x ln(tegelijk / 10) + tus x ln(tussentijd / 1,5))`, met a en b per aantal spelers. De punten zijn de gemiddelde
   vijanden van die ronde: het aantal bij de start en erbij, welke soorten aan staan en in welke versie. Alles staat in `tools/arena_formule.json`.
2. Uit de drie levels het dichtst bij die kracht een, die dit potje nog niet geweest is.
3. Dat level bijstellen: leden erbij uit zijn rij `groei`, of van achteren eraf. Voorbij niveau 10 komen er zo steeds leden bij.

**De proef** (`--pas`): 100 willekeurige Custom-lobby's (1 tot 4 spelers, soorten uit, ander tempo, ander maximum), niet gebruikt voor de formule, de arena en
de Survival-ronde allebei gespeeld. Gemiddeld 1% te zwaar, de helft zit binnen 6%, negen van de tien binnen 17%. Een ronde verder is op Normal rond ronde 10
zo'n 8%.

**Wat het model niet weet**
- Het is geen speelrobot: het zegt iets over de volgorde en de afstanden, niet over het gevoel. De kracht van een echt, vol opgewaardeerd team is niet gemeten.
- Mwenge is een aanname: gezet tussen de speer en de stokken, een tikje dichter bij de stokken.
- Omhoog via de richels is op 2,4 s gezet en de val door de bres op 0,7 s. Na het bouwen nameten.
- Omhoog gooien met de speer, uitlokken en vijanden van de looprand slaan kent het niet.
- Het rekent met een gemiddelde ronde. Een echte Survival-ronde trekt haar soorten los en kan zwaarder of lichter uitvallen.

## Het maximum tegelijk

| spelers | samen | beneden | boven |
| --- | --- | --- | --- |
| 1 | 6 | 4 | 3 |
| 2 | 8 | 5 | 4 |
| 3 | 10 | 6 | 5 |
| 4 | 12 | 7 | 6 |

Vanaf niveau 8 een erbij (samen en boven), op niveau 10 twee. Nooit meer dan twee schutters, een kooiman en een Reinier tegelijk. Een verdieping is zo'n
16 Amir breed, ongeveer als de straat van Ishmul, maar boven links van de bres is het maar 4,6 Amir. Voor de zwaarte maakt het maximum weinig uit (`--max`: van 8 naar 16
tegelijk hooguit 5% zwaarder), dus het is vrij te kiezen op wat er leesbaar uitziet.

## De levels

Geteld voor 2 spelers. Elke: zoveel seconden tussen twee vijanden. Easy, Normal en Hard: de Survival-ronde die even zwaar is.

### Niveau 1

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 1a | Open Gate | alleen dieren, alleen beneden | 2 hyena, 1 zandslang | - | 3 | 1,6 s | 0,35 / 0,23 / 0,18 / 0,15 | 1 | 1 | 1 |
| 1b | Broken Grate | het roostertje leert je naar boven kijken | 1 schorpioen, 1 hyena | 2 zandslang | 4 | 1,6 s | 0,43 / 0,25 / 0,18 / 0,14 | 1 | 1 | 1 |
| 1c | Man in the Window | een bandiet uit het huisje: je moet omhoog | 1 hyena | 1 bandiet, 1 zandslang | 3 | 1,6 s | 0,55 / 0,29 / 0,20 / 0,15 | 2 | 2 | 1 |

### Niveau 2

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 2a | Three Gates | alle poorten open, de meute beneden | 3 hyena, 1 schorpioen | - | 4 | 1,2 s | 0,50 / 0,34 / 0,26 / 0,21 | 2 | 2 | 1 |
| 2b | Runner | een chaser springt omlaag, dieren van twee kanten | 1 hyena | 1 chaser, 1 schorpioen | 3 | 1,5 s | 0,61 / 0,34 / 0,24 / 0,19 | 2 | 2 | 1 |
| 2c | Eye of the Breach | een schutter bij de bres, hyena's jagen je zijn strook in | 2 hyena | 1 kruisboog, 1 schorpioen | 4 | 1,5 s | 0,61 / 0,33 / 0,25 / 0,19 | 2 | 2 | 1 |

### Niveau 3

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 3a | Snake Basket | alle slangen, op twee verdiepingen | 1 fosforslang, 1 zwarte slang, 1 hyena | 2 zwarte slang, 1 knockslang | 6 | 1,2 s | 0,65 / 0,39 / 0,29 / 0,23 | 3 | 2 | 1 |
| 3b | Two Doors | bandieten van beide zijkanten boven, de bres ertussen | 2 hyena | 2 bandiet, 1 schorpioen, 1 zandslang | 6 | 1,5 s | 0,82 / 0,49 / 0,34 / 0,25 | 4 | 3 | 2 |
| 3c | Shield Walk | een schild houdt de looprand, de chaser komt je halen | 1 hyena | 1 schild (licht), 1 chaser, 1 schorpioen | 4 | 1,5 s | 0,94 / 0,49 / 0,32 / 0,26 | 4 | 3 | 2 |

### Niveau 4

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 4a | Stampede | een snelle meute beneden en een zweep boven | 5 hyena, 1 schorpioen | 1 zweepman, 1 zwarte slang | 8 | 0,8 s | 0,90 / 0,55 / 0,40 / 0,36 | 4 | 4 | 2 |
| 4b | Chase | twee chasers wisselen steeds van verdieping | 2 hyena | 2 chaser, 2 zwarte slang, 2 schorpioen | 8 | 1,5 s | 1,27 / 0,62 / 0,42 / 0,33 | 5 | 5 | 2 |
| 4c | Whip and Bow | boven een zweep voor een schutter | 3 hyena, 1 schorpioen | 1 zweepman, 1 kruisboog, 1 bandiet | 7 | 1,5 s | 1,31 / 0,68 / 0,48 / 0,37 | 6 | 5 | 2 |

### Niveau 5

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 5a | The Cage | de kooiman komt beneden, door de zijpoort | 1 kooiman, 4 hyena | 1 chaser, 1 bandiet, 1 zwarte slang | 8 | 1,5 s | 1,17 / 0,70 / 0,50 / 0,43 | 6 | 5 | 2 |
| 5b | Bow and Shield | boven een schutter naast een schild, hyena's beneden: haal hem eerst | 4 hyena | 1 kruisboog, 1 schild (licht), 3 schorpioen, 2 bandiet | 11 | 1,5 s | 1,51 / 0,87 / 0,57 / 0,45 | 8 | 7 | 3 |
| 5c | Elite Post | een elite in het huisje, dieren houden je beneden | 3 hyena, 2 schorpioen | 1 elite, 1 bandiet, 1 zwarte slang | 8 | 1,4 s | 1,66 / 0,93 / 0,61 / 0,46 | 9 | 8 | 3 |

### Niveau 6

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 6a | Pincer | twee paren van buiten naar binnen, boven | 3 hyena | 2 bandiet, 2 schild (licht), 3 chaser, 2 schorpioen | 12 | 1,4 s | 2,14 / 1,12 / 0,77 / 0,59 | 12 | 10 | 4 |
| 6b | Venom Rain | gif op beide verdiepingen met chasers ertussen | 2 zwarte slang, 2 fosforslang, 1 hyena | 4 zwarte slang, 3 chaser | 12 | 1,1 s | 1,84 / 1,12 / 0,80 / 0,61 | 12 | 10 | 4 |
| 6c | Crossfire | twee schutters, een aan elke kant van de bres | 5 hyena | 2 kruisboog, 1 zweepman, 2 chaser, 2 schild (licht) | 12 | 1,4 s | 2,63 / 1,24 / 0,82 / 0,68 | 14 | 12 | 5 |

### Niveau 7

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 7a | Hunting Party | drie chasers met een meute | 4 hyena | 5 chaser, 2 elite | 11 | 1 s | 2,38 / 1,21 / 0,82 / 0,66 | 14 | 11 | 5 |
| 7b | Iron Loge | zware schilden rond het huisje, een kooi eronder | 1 kooiman, 4 hyena | 5 schild (zwaar), 4 zweepman, 3 elite | 17 | 1,3 s | 2,99 / 1,52 / 1,03 / 0,83 | 19 | 16 | 7 |
| 7c | Guard Change | elites van drie kanten, een voor een | 3 hyena | 6 elite, 3 chaser, 3 bandiet | 15 | 1,6 s | 2,95 / 1,60 / 1,15 / 0,84 | 21 | 17 | 7 |

### Niveau 8

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 8a | Both Floors | even zwaar boven als beneden, de chasers verbinden ze | 4 hyena, 1 kooiman | 3 elite, 3 schild (zwaar), 3 chaser | 14 | 1,1 s | 3,32 / 1,74 / 1,23 / 0,93 | 23 | 20 | 8 |
| 8b | Archer Loge | twee bogen achter een schild | 3 hyena | 3 schild (zwaar), 5 kruisboog, 4 elite | 15 | 1,3 s | 3,81 / 1,93 / 1,38 / 1,06 | 27 | 23 | 10 |
| 8c | No Floor Safe | alles tegelijk, op een hoog tempo | 7 hyena | 7 chaser, 10 elite, 1 zwarte slang, 4 schorpioen | 29 | 0,8 s | 4,48 / 2,14 / 1,60 / 1,27 | 31 | 27 | 11 |

### Niveau 9

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 9a | The Veteran | Reinier uit de zijpoort, chasers eromheen | 7 hyena, 1 Reinier | 8 chaser, 11 elite | 27 | 1,3 s | 4,82 / 2,44 / 1,60 / 1,23 | 38 | 32 | 14 |
| 9b | Steel Rain | zware schilden, elites en schutters boven | - | 6 schild (zwaar), 6 kruisboog, 11 elite | 23 | 1,1 s | 4,82 / 2,73 / 1,82 / 1,31 | 45 | 37 | 16 |
| 9c | Beast King | een meute met een kooiman beneden, de jagers boven | 12 hyena, 1 kooiman | 2 zwarte slang, 6 chaser, 11 elite, 4 schild (zwaar) | 36 | 0,6 s | 5,06 / 3,07 / 2,30 / 1,78 | 53 | 45 | 19 |

### Niveau 10

| | naam | idee | beneden | boven | aantal | elke | kracht 1 / 2 / 3 / 4 spelers | Easy | Normal | Hard |
|---|---|---|---|---|---|---|---|---|---|---|
| 10a | War of Two Floors | een leger boven, een leger beneden | 1 kooiman, 2 hyena | 10 elite, 5 schild (zwaar), 4 kruisboog, 3 chaser | 25 | 0,8 s | 6,90 / 3,26 / 2,20 / 1,59 | 58 | 48 | 21 |
| 10b | Last Champion | Reinier komt vroeg, de elites blijven komen | 2 hyena, 1 Reinier | 21 elite, 8 chaser, 1 schild (zwaar), 6 kruisboog | 39 | 0,8 s | 7,32 / 3,62 / 2,38 / 1,79 | 67 | 55 | 24 |
| 10c | The Sand Wins | niet bedoeld om te winnen | 1 Reinier, 1 kooiman | 20 elite, 2 chaser, 7 kruisboog, 5 schild (zwaar) | 36 | 0,5 s | 7,32 / 4,01 / 2,63 / 2,09 | 79 | 66 | 28 |

## Na niveau 10

The Sand Wins heeft kracht 4,0 met twee spelers. De winstkans (`--eind`), voor een team van kracht 2 en 3:

| leden in 10c | 1 speler | 2 spelers | 3 spelers | 4 spelers |
| --- | --- | --- | --- | --- |
| 36 (zoals in de lijst) | 0% en 2% | 3% en 17% | 15% en 62% | 41% en 93% |
| 66 | 0% en 1% | 0% en 4% | 0% en 9% | 2% en 24% |
| 116 | 0% en 0% | 0% en 1% | 0% en 2% | 0% en 5% |

Een gemiddeld team (kracht 1) wint 10c nooit, ook niet met vier.

## Nog open

- Een soort die in de lobby uit staat komt in de arena toch, zoals bij de karavaan. Voor de zwaarte telt hij niet mee. Dat is een keuze van Claude.
- Te bouwen, na het spelen van de testkaart: de levels bij een bezoek vanuit Ishmul in plaats van de oude drie rondes, met het aantal rondes in de lobby en `C.ronde` die
  doortelt; twee lagen daar altijd aan; het testlevel waarin je elk level los kiest.
- Nameten hoe lang de chaser over de richels doet, tegen de 2,4 s van de simulatie.

## Opnieuw rekenen

`node tools/arena_sim.js` zonder iets erachter toont de opdrachten. Verandert een vijand in `VIJ`: eerst `--lobby 300 1 uit.json` en
`python3 tools/arena_formule.py uit.json`, dan `--maak`, `--lobby 100 7 proef.json` en `--pas proef.json`, en `--levels` voor de tabel hierboven. Elke stap duurt
een minuut of korter op vier kernen.

## De camera boven op de looprand (Tom, 31-12-2026)

De camera klom helemaal mee, dus wie boven stond zag niet wat er beneden liep. In de arena klimt hij nu hooguit `ARN_KIJK` (0,13 van de
schermhoogte, in `camHoogte`): de vloer beneden blijft onder in beeld en boven blijft er ruimte voor een dubbele sprong.
