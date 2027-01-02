# De brandende bandiet: de finishing move van Mwenge

De klap die een bandiet zou doden, wordt een korte film in het spel. Code: de sectie "de brandende bandiet" (`BRB`, `fin...`).

**Stand (31-12-2026):** in het testlevel **Mwenge 16: Burning bandit** (`VUUR_16`, `vuur.finisher: 'altijd'`) elke keer, en in Survival, Co-op en de episodes af en toe
(`finPotje`, `BRB_BEURT`). Niet in het Duel.

## In Survival en Co-op

Tom, 31-12-2026: de snelle in Co-op, de trage in solo; "in beide gevallen moet het wel afgesteld staan dat het leuk en vet is maar niet irritant is". Solo staat het spel even stil.

| | solo | samen |
| --- | --- | --- |
| versie | 85% snel (3,4 s), 15% lang (8,4 s): `BRB_BEURT.lang` | snel (3,4 s) |
| de wereld | staat stil, ook de rondes en de deuren (`finR.vries`, `pvpStap`) | loopt door; Amir staat vast en is onraakbaar |
| laatste van de ronde | 13 op 20 (in een episode telt dit niet) | altijd |
| midden in het gevecht | 13 op 20 (in een episode 1 op 12, hooguit eens per 2 levels: `BRB_BEURT.ep`) | 1 op 8, alleen als er binnen 3 Amir niemand anders bij hem staat |

- **Solo gemiddeld 4 per potje** (Tom, 2-1-2027: de lange kwam te vaak en ging irriteren; geen vast maximum, met geluk en pech, en in een langer potje vanzelf vaker). Gerekend met 20 minuten.
  Uit de testlog (drie potjes op 1-1-2027, samen 49 minuten) geschat dat hij per 20 minuten zo'n 6,5 keer kan: de klap van de fakkel doodt een bandiet die er beelden voor heeft, op vlakke grond.
  Dat is een schatting; `finKans` (zo vaak kon hij) en `finLang` in `effect` van de testlog meten het vanaf nu. Kloppen de 4 niet, stel dan `BRB_BEURT.solo` bij. Dat ook de snelle solo de wereld stilzet is een keuze van Claude.
- Nooit twee keer in een ronde (een level van een episode telt als een ronde). De kansen zijn knikkerzakken (`ardhiKnikker`), en er wordt pas getrokken als het echt zou kunnen (`finKan`).
- Alleen op vlakke grond (`finVlak`): op een trap zou de bandiet zweven. Alleen de klap met de fakkel, op de gewone bandiet, de chaser, de zwarte bandiet en Joyembe.
- De film laadt tijdens het spelen, niet achter het laadscherm (`finWarm`). Is hij er nog niet, dan is het een gewone kill.
- **Outfits:** de film is geschilderd in Baobab Smoke. `finKleed` kleurt zijn bladen een keer om met de zonekaarten `zone_<n>.png` (`tools/brandbandiet/zones.py`, opnieuw draaien na `bak.py`, `stil.py` of `ogen.py`).
- **Het netwerk:** de host beslist. Een gast stuurt met zijn klap mee of hij zelf kan (`fk`, `finZelf`); de host stuurt `fin` (welke vijand, welke speler, welke kant, laatste van de ronde) en iedereen
  speelt de film zelf af: mijn eigen in `finR`, die van een teamgenoot in `finA`. Hij is pas dood als de film bij de host klaar is, op naam van wie hem deed, dus de ronde wacht vanzelf. `s.fin` (de as) gaat niet over de lijn.
- **Wat een teamgenoot ziet** (`BRB_ANDER`): de hele film op zijn plek, terwijl hij gewoon doorspeelt. Bij de laatste van de ronde wordt zijn beeld wat donkerder en trilt het licht mee; midden in het gevecht niet, en dan is het geluid zachter. Buiten beeld hoort hij niets.
- Testen: `node tools/brandbandiet_test.js - 4` (solo) en `node tools/mptest.js --vuur gast --spelers 2 --deel finisher --soorten bandiet` (ook met `--vuur host`).

## Twee versies: snel en lang (`BRB_VERSIE`)

Tom, 30-12-2026: "een versnelde versie voor iedereen, zonder de spreuk, erin, pauze en eruit met geluiden". Beide staan in Mwenge 16: toets **1** is de snelle (standaard), **2** de lange.

- **Snel** (`snel.json`, 3,4 s vanaf de treffer): de fakkel erin, een korte pauze met een hartslag (`TB` 1,34 tot `TX` 1,70), de vlam en meteen de ruk (`TU` 2,12); hij ligt op 3,30.
  Geen uitademing, geen stoom, geen "Moto husema". De as is in 1,6 s weg.
- **Lang** (`regie.json`, 8,4 s): alles hieronder.
- `snel.json` heeft alleen wat anders is; de bladen zijn dezelfde, dus het kost geen extra geheugen. `finKies` zet tijdlijn, vonken, geluid en muziekdemping klaar. Een lijk houdt de versie
  waarin hij stierf (`s.fin.v`). Getallen: `SNEL` in `tools/brandbandiet/regie.py`.
- **Zijn schreeuw** als hij vlam vat zit in beide: opname "Paniek 4" (Tom koos hem uit acht), laag `gil` in `geluid15.py`. Vuur, vlees en Amirs kreet gaan er even voor opzij.

## Wat je ziet (de lange, 5,6 seconden, `regie.json`, `tijd`)

De tijden zijn die van de film; de treffer is `TR`, 0,56 s.

| moment | tijd | wat |
| --- | --- | --- |
| `TR` tot `TW` | 0,56 tot 0,68 | de klap raakt, alles staat even stil |
| `TA`, `TD` | 1,08 en 1,42 | zware stap, de fakkel zit in zijn buik |
| `TB` | 1,44 | Amir komt overeind en kijkt hem aan, stoom uit zijn neus, het vuur kruipt langs de ribben omhoog |
| `TX` | 2,36 | vroem: de bandiet staat in brand |
| `TR2` tot `TU` | 2,78 tot 3,22 | hoofd omlaag, tweede hand erbij, de fakkel er met een ruk uit |
| `TS`, `TV` | 4,17 en 4,97 | hij valt achterover en ligt |
| `TV` + 0,5 | 5,47 | de vlammen zijn bijna uit, hij is grijs en verwaait in 2,1 s tot as (`BRB.as`) |
| `EIND` | 6,12 | de speler heeft Amir terug; de laatste as waait nog tot ongeveer 10 s weg, en dan is hij uit het spel |

## Hoe het werkt

- **Wanneer** (`finKan`, vanuit `vsTref`): de klap zou hem doden, Amir staat op de grond op dezelfde vloer, en het is een gewone bandiet,
  chaser, zwarte bandiet of Joyembe. De Duinwacht en de sparringpartner hebben er geen beelden voor.
- **Het spel staat stil** (`finR`: `dt = 0` in de hoofdlus). Niemand kan Amir raken, toetsen doen niets, de pauze houdt ook het geluid vast.
- **De bandiet is pas dood in `finEinde`** (`banDoodTel`). Een ronde, teller of eindpoort die op de laatste vijand wacht, wacht dus vanzelf op de film.
- **Beide kanten**: de film is getekend met Amir rechts van hem; `finR.m` spiegelt. Amir glijdt in 0,11 s naar zijn plek (`BRB.schuif`).
- **Geheugen**: de vellen zijn groot. Hooguit twee soorten bandiet tegelijk uitgepakt (`finVel`, `finWarm`), alles weg in een ander level.
- **Vloeiend** (Tom, 29-12-2026: "heel vet wel laggy", ook op een gewone computer; `BRB_VAART`):
  - de vellen zijn in kleine bladen van hooguit 2000x1000 geknipt, op volgorde van de film (`amirP`, `bandietP` in `regie.json`). Een vel van
    2400x3985 kostte de videochip bijna 40 MB voor een enkel beeld;
  - de bandiet met zijn vuur staat op twee eigen doeken (`finLagen`) en wordt 30 keer per seconde opgebouwd; schuiven en schudden gaat elk beeld;
  - het masker van de as wordt bij het laden gemaakt en niet meer van het scherm teruggelezen; vonken gaan met drie lijnen per beeld;
  - light mode (`BRB_LICHT`): eigen bladen op 55% in `licht/`, 20 keer per seconde, minder rook, vonken en asvlokken;
  - haalt een ander toestel tijdens de film geen 42 beelden per seconde, dan schakelt hij vanzelf naar de lichte opbouw (`fin.zuinig`, `finStap`).
- **As** (`finAsMaak`, `finAsKaart`, `finAsTeken`): hij laat van zijn voeten naar zijn hoofd los in schilfers en gruis, die met de wind over hem heen omhoog trekken
  (Tom, 30-12-2026: "bijna zoals bij Avengers"). De vlokken worden per kleur in een keer getekend, dus 2100 stuks kosten maar een paar tekenopdrachten. Ook zijn zwaard verdwijnt. Er blijft geen lijk om weg te vegen.
- **Outfit**: Amir draagt in de film altijd Baobab Smoke. Voor de andere outfits moeten er nog kleuren bij.

## Bouwen

Bak altijd beide sets: `bak.py [werkmap]` en `bak.py [werkmap] licht`. Daarna `stil.py [werkmap]` en `stil.py [werkmap] licht`, dan `regie.py` en `ogen.py`.
`tools/brandbandiet/bak.py` bakt de goedgekeurde film (v3, `tools/brandbandiet/film/`) om. De werkmap met de geknipte beelden staat op
`/mnt/project-files/torch-finisher/bouw/`, de originelen van Grok in `karakters/amir/vuur/brandbandiet/bron/`. Het geluid staat in lagen in
`tools/brandbandiet/film/geluid15.py` (in de werkmap draaien, een keer gewoon en een keer met `snel`, daarna `tools/brandbandiet/geluid.py`): de klap en de inslag, de krachtkreet, het schroeien als de fakkel erin
gaat, de steekvlam, het brandende vlees, de fakkel die uit de wond komt, de uitademing door zijn neus en de whoosh naar de vlam, elk met vier versies; `KEUS` en `VOL` zijn de versies en volumes die Tom koos in de luisterproef (30-12-2026; 80 is gewoon, zijn neus staat op 8, de hartslag op 54 en het branden in de stilte, `gloei`, voorlopig op 40). De houten klap van een gewone slag speelt hier niet vanzelf (`vsTref` geeft
bij de finisher `null` terug), daarom zit hij in de opname. Opnames in
`karakters/amir/vuur/brandbandiet/bron/geluid/`. De kreet komt uit `amirpijn2` en `amirpijn4` op hun eigen toonhoogte: lager en trager klonk hij als een
volwassen man (Tom, 29-12-2026). De fakkel die uit de wond komt (`eruit`) is sinds 30-12-2026 het vleesgeluid van de executie
(`sounds/beheaded.mp3`, zijn klap precies op `TU`; Tom vond de nieuwe opnames `ruk1` tot `ruk8` niet goed); vuur, vlees en kreet zakken daar even, anders hoor je hem niet.

**De timing** (Tom, 30-12-2026: "kijk er eens filmisch naar") staat in `tools/brandbandiet/regie.py`. Dat script zet de houdingen uit de film (`regie_film.json`) op een
nieuwe tijdlijn en schrijft `regie.json` (ook `licht/`). Amir en de bandiet hebben elk hun eigen lijn. Vuur, stoom en rook lopen altijd op gewone snelheid. In seconden vanaf
de treffer (`TR` = 0,56): treffer blijft even staan (0 tot 0,16), doorduwen en zware stap (tot 1,0), langzaam overeind tot oog in oog (tot 2,0), lange uitademing (2,3 tot 3,2),
stilte met de hartslag en het zachte branden (`TH`, 3,2), direct daarin zijn zin "Moto... husema" (`ZIN`, 3,2 tot 4,8), gefluisterd en zonder schreeuw (Tom, 30-12-2026, na twee pogingen met een harde MA), driekwart seconde later whoosh en vlam (`TX`, 5,5). Op precies dat
beeld komt Amir in beweging: tweede hand erbij en in een vloeiende beweging door in de ruk (6,0), de bandiet kantelt traag en slaat neer (7,3).
De hele film duurt 8,4 s. Amir perst kort als hij versnelt en schreeuwt als de fakkel loskomt. "Moto husema" is Swahili voor "het vuur spreekt", de spreuk van de Mwenge (`notities/lore.md`).
Tom, 30-12-2026: eerst uitademen, dan kort stil met alleen de hartslag, en dan pas de vlam en de versnelling; die drie lopen dus nooit in elkaar over.
In de stilte is ook het vuur in zijn buik bijna uit en klopt het licht mee met de hartslag (`finHart`). Vanaf het overeind komen zakt al het andere geluid weg (`STIL` in
`geluid15.py`), ook de muziek (`BRB.stil`, via `deurDemp`); op de vlam is alles in een keer terug. `BRB.adem` laat Amir inademen; uitademen, buigen en "Moto husema" zeggen zijn eigen beelden (`tools/brandbandiet/stil.py`, `STIL_AMIR` en `STIL_BAN` in `regie.py`), net als de bandiet die trilt en zijn hoofd optilt. Na de vlam blijft het donker en verlicht het vuur zelf de grond (`BRB.vuurlicht`, `finDonker`); het daglicht komt pas terug als hij ligt. De stoom spuit in twee stralen uit zijn neus schuin naar beneden: hij blaast met kracht, dus de stoom stijgt niet (Tom, 30-12-2026). Na een wijziging in `regie.py` het geluid opnieuw maken: `geluid15.py`
leest de momenten uit `regie.json`. `ogen.py` maakt roze oogwit uit de clip weer wit. Test: `node tools/brandbandiet_test.js`.

## Hierna

- In rondes: alleen als hij de laatste vijand is. Alleen in je eentje soms vaker, met een knikkerzak en nooit een losse kans.
- Co-op: de andere speler moet de film ook zien.
- Na de ruk staat de bandiet ongeveer een seconde vrij stijf te branden. Een Grok-clip waarin hij wankelt kan dat verbeteren.
- Een eigen geluid; de teksten voor ElevenLabs eerst met Tom afstemmen.
