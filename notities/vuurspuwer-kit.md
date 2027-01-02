# De kit van de vuurspuwer: het concept, en de basis in Mwenge 10

Het ontwerp uit het gesprek met Tom van 24-12-2026. **De basiskit staat in Mwenge 10** (`VUUR_10`, het veld `punten: true` in `vuur`, `VS.punten`,
`vsPunten()`). **Mwenge 11** (`VUUR_11`, `schouders: true`, `VS.schouders`) heeft de schouderstoot met zijn drie upgrades. **Mwenge 12** (`VUUR_12`, `mega: true, vaart: true, duw: true`, `VS.mega`, `VS.vaart`, `VS.duw`) heeft Mega scorched, Momentum en de schouderduw. **Mwenge 13** (`VUUR_13`, `bash: true`, `VS.bash`) is de nieuwste: drie schouderupgrades, en vuurblokjes die opgloeien bij het inademen. De
overige upgrades, wapens en items zijn alleen een voorstel en nog niet gebouwd. Torch in Survival en de Co-op episodes speelt sinds 25-12-2026
de kit van Mwenge 13: `mpWapenLevel` neemt `VUUR_13.vuur`, en de drie upgrades koop je daar in de winkel ("Mwenge 13 live" hieronder). Alle getallen
zijn een eerste gok van Claude, om op gevoel bij te stellen. Hoe de vuurspuwer technisch werkt: `notities/vuurspuwer.md`.

**In een zin:** een trage, harde macevechter die de grond in brand zet, erdoorheen rolt en dan toeslaat. Geen firebender (Tom: niet zoals in Avatar):
vuur is schaars, komt alleen uit zijn mond of van zijn fakkel, en het hoofdwerk is slaan.

## De basiskit (gebouwd, `VS.punten`)

| onderdeel | wat |
| --- | --- |
| **Tik** | raakt na 0,4 s, 0,75 schade, een vijand; hij blijft 1,35 s wankelen tot de klap er is |
| **Klap** | raakt na 0,6 s tot 1,2 Amir (de tik 1,05), 1,75 schade en ver weg, hooguit twee anderen 0,5. Wie de tik kreeg gaat voor (`vsTikO`). Tussen tik en klap kun je omdraaien |
| **Schouderstoot** | als in Mwenge 9 (omlaag, een kant op en F, 8 s), maar de voorste vliegt verder en wie erachter staat maar een klein stukje (`VS.punten.stoot`) |
| **Vuurpunten** | 2. Een punt per 15 s vanzelf; een slok (C, 0,8 s) is een punt, daarna 20 s wachten. In Survival en de episodes geen wachttijd, maar 4 slokken die op kunnen: zie "De kalebas". Raak slaan laadt niets op |
| **Kleine spuw** | F 0,6 s vast: 1 punt, 1 schade, de voorste |
| **Grote spuw** | F 1,2 s vast: 2 punten, 2 schade, iedereen in de straal |
| **Backjump** | F in de lucht: 1 punt, 4,5 s brandende grond (half tempo, 0,25 schade per tik) |
| **Empowered** | rol door je eigen vuur, een keer per vuur (`vuur.op`), en je volgende actie binnen 2,5 s is sterker: |
| - slaan | de volgende twee slagen, raak of mis: 1 en 3, en 1 op de twee anderen; onkwetsbaar tijdens de klap en 0,3 s erna (`vsKlapEmp`, `erbij`) |
| - spuwen | de grote spuw voor 1 punt, na 0,28 s inademen; met F nog vast uit de rol komt hij vanzelf |
| - stoten | de hele rij vliegt ver weg en brandt twee tikken (`vsBrandNa`) |

- **Schilden**: een schildbandiet telt treffers, geen schade (drie stukken schild, dan een treffer). De klap telt voor de voorste dubbel en gaat door zijn
  dekking (`vsKlapSchild`, `vsSchildHap`); wat over is gaat door naar hemzelf. Een seconde in je vuur kost een stuk, hooguit een per vuur (`o.vsHap`). Dus: tik,
  klap, tik; of eerst vuur en dan een combo.
- **Zwaar zonder slow motion** (Tom vond de eerste versie te traag, 24-12-2026): de beelden liepen in hun geheel op 68 en 49% van hun tempo. Nu heeft elke
  slag een tijdlijn (`tijd` in `VS.punten.tik` en `.klap`, `vsKlapTijd`): rustig uithalen, de fakkel even hoog houden, op vol tempo slaan en vlot weer los (na
  0,7 en 1,05 s; was 1,0 en 1,4). Bij het indrukken klinkt meteen een zachte uithaal (`haal`). Voelt hij nog te traag of te licht: draai aan `tijd`, niet aan
  het tempo van de zwaai zelf. Na de klap ben je weer vrij terwijl de voorste nog wegvliegt: blind doorslaan mist dan.
- **Projectielen**: elke spuw, ook die van de backjump, verbrandt gif, bouten en dolken in de straal (`vsBrandWeg`), ook de dolk van N'dondo en het gif van de Mfezi als elite; zijn zware zwaard valt, zijn gouden zwaard (licht) gaat erdoorheen. Geen blok: dat is van de stokken.
- **F in de rol** telt zodra hij staat (`vsWil`, `vsWilStap`): los is slaan, vast is inademen, met omlaag en een kant op de stoot. Bij een gewone rol pas in de
  tweede helft (`rolWil`, `vsRolVroeg`; wie F vasthoudt tot over de helft telt ook), door eigen vuur de hele rol.
- **Klaarzetten**: tijdens de tik telt F meteen voor de klap, tijdens de klap pas vanaf de treffer. Een rol wist de slag en wat er klaarstond (`vsRolBreek`);
  eerst liep die slag door in de rol, en sloeg hij vanzelf (24-12-2026).
- **V tijdens een slag** (26-12-2026): de rol staat klaar (`vsRolOnthoud`, `vsRolKnopStap`, `VS.rolKnop` 0,8 s). Hij rolt zodra de treffer voorbij is (`uit` van de
  slag, hetzelfde moment waarop V anders ook weer telt), naar de kant die hij dan op wil, en een tweede slag die klaarstond vervalt. Eerst ging zo'n druk verloren en
  kwam die tweede slag er toch. Geraakt, dood of van de grond wist de rol; koelt de rol langer af dan 0,8 s (PvP), dan blijft alles zoals het was.
- **Dubbel slaan met een druk** (25-12-2026): omdat F al vanaf het begin van de tik telt, werd een toets die nastuitert een tweede slag. Binnen 50 ms na het
  loslaten telt F niet (`VS.stuiter`, `vsStuitert`). In de meter (F9) staat `F key`: het aantal genegeerde drukken en de kortste tussentijd die wel telde. Slaat
  hij nog dubbel en staat daar iets net boven de 50, dan mag `stuiter` omhoog; staat er 150 of meer, dan is het een echte tweede druk en ligt het aan het
  klaarzetten zelf (F tijdens de tik).
- **De balk** (`vsPuntBalk`, de kleuren in `VS_PUNT`): dieprode blokjes onder zijn levens, een per punt, met hetzelfde lichte randje als de levensbalk maar platter.
  Een punt dat laadt blijft donker met vooraan een gloeirand die feller wordt; pas vol springt het naar de volle kleur. De balk blijft even breed, dus met een
  derde of vierde punt (`vuur.max` in het level) worden de blokjes smaller. Tijdelijke punten (`vsExtra`) staan achteraan in lichtgeel en gaan als eerste op;
  niets in het spel geeft ze nog.
- **Weg** ten opzichte van Mwenge 9: de gratis blast na de rol, de fontein, de slok die het vuur groter maakt, sneller laden door te slaan.
- **Zwak, met opzet**: een groep zonder vuur of stoot, vijanden van twee kanten, een tik die mist. De tik houdt daarom alleen de voorste tegen. Voelt dat
  oneerlijk, dan kan wie er vlak achter staat 0,4 s struikelen.
- **De baan** is die van de andere negen, met aan het eind 5 bandieten en 3 schildbandieten die samen komen (`zicht: false`): de proef uit het gesprek.
- **Proef**: `node tools/vuurlevels_test.js [map] 10`.

**Uitgangspunten**

- Trager dan de stokken op elk punt (die raken na 0,36 en 0,19 s, de combo duurt 1,1 s; de fakkel ongeveer 1,8 s), maar harder. Een bandiet: 3 slagen,
  gemeten 3,3 s (hij moet na de klap eerst terugkomen).
- De stokken zijn het best tegen een vijand en, met de grondklap, tegen een massa; de fakkel tegen een kluitje van 2 of 3. Geen grondklap of ring van vuur
  voor hem, ook niet als upgrade. Tegen een massa knipt hij de groep in stukken: vuur houdt de ene helft, de stoot legt een rij om.
- Ketemba Clay (dubbele schade, niet springen) blijft zoals hij is: zonder sprong geen backjump, dus geen vuur en geen empowered.

**Nog te voelen**: is 15 s per punt te traag, voelt de combo nu zwaar genoeg, doet hij niet te veel schade nu hij sneller is, is hij te kwetsbaar voor kruisbogen, telt de stoot misschien toch als eerste
hit, en hoe ver moet hij na de rol voorbij het vuur uitkomen (nu 0,6 Amir).

## Mwenge 11: Both shoulders (gebouwd, `VS.schouders`)

De schouderstoot wordt zijn **core ability**, zoals Full Circle bij de speer en Ground slam bij de stokken: de basis is gratis en er zijn drie upgrades van
40 goud, die je **alle drie** kunt hebben. Daarom begint de basis zwakker dan de stoot van Mwenge 10. Alles behalve de stoot blijft als in Mwenge 10, en
Mwenge 10 verandert niet mee. De getallen zijn een eerste gok van Claude.

| basis | Mwenge 10 | Mwenge 11 |
| --- | --- | --- |
| Charges | 1 | **2** (Double Shoulder) |
| Laden | 8 s | **10 s per charge, een voor een** (leeg naar vol: 20 s) |
| Verdoven | 2 s, de voorste en wie er direct achter staat | **1,5 s, alleen de voorste**; wie erachter staat wankelt 0,6 s |
| Duw van de voorste | 1150 | **900** |
| Schade | geen | geen (alleen met Bowling) |

- **Links en rechts**: draai je je om, dan mag de tweede stoot al beginnen zodra het rammen van de eerste voorbij is (na `tot`, 0,64 s) in plaats van na
  `los` (1,0 s). De eerste kant staat dan nog stil. Dezelfde kant op wacht tot `los`.
- **Niet stapelen**: wie nog verdoofd is wordt wel geduwd, maar zijn verdoving begint niet opnieuw.
- **Empowered** (na de rol door vuur) blijft: de hele rij vliegt ver weg en brandt twee tikken. Het kost gewoon een charge.

| upgrade (40 goud) | wat |
| --- | --- |
| **Momentum** | een rake zware klap haalt 1 s van het laden af, een keer per klap, hoeveel vijanden hij ook raakt. De tik telt niet |
| **Bowling** | de voorste vliegt met 1150 en ramt wie hij onderweg raakt: 0,5 schade en 0,6 s wankelen, hooguit 3 anderen, elk een keer per stoot |
| **Harden** | na de stoot die je laatste charge opmaakt is Amir 1 s onaantastbaar, vanaf het moment dat hij weer kan bewegen. Slaan mag. Zichtbaar: een stofring, een doffe dreun en een aardkleurige rand die wegtrekt |

**Waarom dit in balans kan zijn** (gerekend, niet gespeeld): Mwenge 10 verdooft hooguit 2 van de 8 s (25%). De nieuwe basis doet 1,5 van de 10 s (15%). Met
Momentum en een combo van 1,75 s die steeds raakt is een charge na ongeveer 6,4 s terug, dus 24%. Harden hoort bij de laatste charge: wie alles
opmaakt krijgt iets, en staat daarna lang zonder stoot.

**In de code** (kop "Mwenge 11: twee charges, en de upgrades")

- `vsSchouders()` is het veld, `vsUp('momentum' | 'bowling' | 'harden')` of een upgrade aanstaat: in een level uit `duoKeuze` (`vuurMomentum`, `vuurBowling`,
  `vuurHarden`), in de sandbox uit `sbVuurUp`. De sprong zelf (tijden, bereik, rij) blijft die van `VS.ritme.stoot`.
- Charges: `vsStootN`, en `vsStootKoel` telt af naar de volgende. `vsStootLaad(s)` laadt, vanzelf en voor Momentum; wat over is gaat naar de volgende charge.
- Links-rechts: F met omlaag en de andere kant, vanaf het moment van de klap, staat klaar (`vsStoot.weer`) en begint op `tot`.
- Verdoven of wankelen: `vsStootStun(k, o, kant, snel, T, wk)`. Een hyena schuift niet, die heeft geen terugduw (ook niet in Mwenge 9 en 10).
- Bowling: `vsBowls` volgt de voorste in zijn vlucht (`vsBowlStap`). Harden: `vsHard`, `vsHardRand` (de rand trekt van zijn hoofd naar zijn voeten weg, dus je
  ziet hoeveel tijd er nog is) en `vsHardTeken` (de stofring).
- Sandbox: de derde stand van de knop Vuurkit (`Mwenge 11`), met de knoppen Momentum, Bowling en Harden. `vsVeld()` geeft dan het veld `vuur` van `VUUR_11`.

**Gekozen door Claude, nog niet door Tom gespeeld**: wie achter de voorste staat krijgt duw 315 (0,35 van de voorste, ook met Bowling); na de rol door vuur
vliegt de hele rij met 1150, maar ook dan is alleen de voorste verdoofd; wie door Bowling geraakt wordt krijgt een duwtje van 300; een klap op een schild telt
als raak voor Momentum; Harden werkt ook als de laatste stoot mist, maar niet als Amir voor het eind van die stoot geraakt wordt.

**Gemeten** (`node tools/vuurlevels_test.js [map] 11`): de charges na 10,0 en 20,0 s, de stun 1,5 s, ook na een tweede stoot. De andere kant op begint na 0,65 s,
dezelfde kant na 1,05 s. De voorste vliegt 1,3 Amir, met Bowling 1,7. In de tang is de eerste van elke kant na 2,6 s bij hem als hij blijft staan.

**Te sterk?** Draai in deze volgorde: Momentum naar 0,5 s, de botsschade van Bowling naar 0,25, Harden naar 0,7 s. **Te zwak?** Eerst laden naar 8 s.

**Het level**: de baan van Mwenge 10 met dezelfde groep aan het eind (2100 verder), en daarvoor een stuk waar twee bandieten van voren en twee van achteren
tegelijk komen (`vanAchter`), want daar is de dubbele stoot voor; daarna een extra kalebas. Bij Play en na opnieuw (Shift+O) kies je welke upgrades aanstaan (elk los aan of uit, standaard alle drie uit), zodat je elke combinatie kunt
vergelijken; zoals de keuze aan het begin van Mwenge 6 (`duoKeuze.vuurRol`). Dezelfde drie schakelaars staan in de sandbox. Goud en de winkel doen nog niet mee.

**Tom na het spelen (24-12-2026): dit is hem niet.** Mwenge 11 blijft staan om te vergelijken, maar is niet de richting. Zijn ideeën, nog niet gebouwd en nog
niet gekozen:

- **De schouderduw** in plaats van Bowling: harder, een langere sprong, en iedereen binnen een bepaalde afstand voor hem gaat mee, met een gedeelde verdoving.
  Tom stelt bereik en vlucht zelf af op een proefpagina (een artifact, "Schouderduw afstellen"). Gebouwd als derde schakelaar in Mwenge 12, hieronder, met
  de getallen van het voorstel op die pagina.
- **Momentum** anders: na een hele combo (tik en klap) gaat de volgende combo sneller. Gebouwd in Mwenge 12, hieronder.
- **Hot feet**: een korte snelheidsboost na het spuwen, of altijd.
- **Mega scorched**: twee keer de backjump, met de rol door vuur ertussen, geeft veel sterker verkoolde grond.
  Gebouwd in Mwenge 12, hieronder.

**Te voelen**: is de zwakkere basis zonder upgrades nog leuk, zie je dat je op je laatste charge zit, en is links-rechts vlot genoeg.

## Mwenge 12: Scorched earth (gebouwd, `VS.mega`, `VS.vaart` en `VS.duw`)

De baan en de kit van Mwenge 10, met twee ideeën van Tom erbij: **Mega scorched** en **Momentum** (24-12-2026). Los aan en uit te zetten, zodat je ze apart kunt
voelen. De schouderstoot is die van Mwenge 10 (een charge); sinds 24-12-2026 is de nieuwe schouderduw een derde schakelaar (zie "De schouderduw" hieronder). Hot feet doet nog niet mee. Mwenge 1
tot en met 11 en Torch in City Survival veranderen niet mee. Alle getallen zijn een eerste gok van Claude.

**Mega scorched**: de versterkte backjump. Na de rol door je eigen vuur zijn slaan, spuwen en stoten al sterker; de backjump nog niet. Dat gat vult dit.
De volgorde: backjump (een punt), door dat vuur rollen, en binnen de 2,5 s weer een backjump (het tweede punt).

| | gewone verkoolde grond | mega |
| --- | --- | --- |
| Lengte | 2,2 Amir | **3,4 Amir** |
| Duur | 4,5 s | **6,5 s** |
| Schade per tik | 0,25 | **0,5** |
| Tempo van wie erin loopt | 50% | 50% |

- Hij verbruikt de versterking (`vsGloed`), zoals elke andere versterkte actie. Je kiest dus: een harde klap, of de grond.
- Door mega rollen mag en gaat er helemaal doorheen, maar geeft **geen nieuwe versterking**. Anders houdt de kring zichzelf in stand.
- Waar hij over je oude vuur valt, verdwijnt het oude: schade en traagheid stapelen niet. Een schild verliest er hooguit een stuk aan, zoals bij gewoon vuur.
- Zonder tweede vuurpunt geen mega: de backjump doet dan wat hij in Mwenge 10 zonder punt doet, en de versterking blijft staan.
- **Je moet het zien**: hogere vlammen, gloeiende barsten in bijna zwarte grond, een zware lage dreun en een korte schok bij het leggen. Geen blauw vuur, geen
  ring om hem heen, geen losse embers.

**Momentum**: raken de tik en de klap allebei, dan gaat de volgende combo **20% sneller**.

| | gewoon | met Momentum |
| --- | --- | --- |
| Tik raakt na | 0,4 s | 0,32 s |
| Klap raakt na | 0,6 s | 0,48 s |
| Hele combo | 1,75 s | 1,4 s |

- Het staat **3 s** klaar vanaf de treffer van de klap: die slaat de bandiet weg, dus hij moet eerst terugkomen. De tik moet binnen die tijd beginnen.
- Het geldt voor een hele combo. Raken die twee ook weer, dan staat het opnieuw klaar, maar het wordt **nooit sneller dan 20%**.
- Weg als een van de twee slagen mist, als Amir geraakt wordt of als de 3 s om is. Een rol laat het staan. Een klap op een schild telt als raak.
- Alleen de slagen, niet het lopen, spuwen of de stoot. Schade en duw blijven gelijk.
- **Je moet het zien en horen**: de vlam op de fakkel is groter en trekt een langere staart zolang het klaarstaat, en de uithaal klinkt iets hoger. Geen nieuwe
  balk. Het mag niet lijken op de versterking na de rol; botsen die twee, dan gaat de versterking voor.
- Eerder afgevallen was "sneller slaan na de rol". Dit is iets anders: je verdient het door te raken.

**De schouderduw** (de derde schakelaar, voorstel van Tom van 24-12-2026): uit is het de stoot van Mwenge 10, aan de nieuwe duw. Een charge, 8 s, geen schade.

| | uit (Mwenge 10) | aan |
| --- | --- | --- |
| Wie gaat mee | de voorste en wie in een rij vlak achter hem staat | **iedereen binnen 2 Amir** voor hem op het moment van de klap |
| Duw | de voorste 1150, de rest 35% daarvan | **iedereen 1268** (1,8 Amir vlucht) |
| Verdoving | 2 s | **1,5 s, iedereen even lang** |
| Sprong | | **0,4 Amir langer**: tussen de klap en de landing duwt hij zelf door, dus hij is ook langer bezig |
| Na de rol door vuur | de hele rij vliegt met 1150 en brandt twee tikken | **iedereen binnen het bereik vliegt met 1760** (2,5 Amir) en brandt twee tikken |

- De voorste moet nog steeds binnen de sprong staan (`VS.ritme.stoot.ver`, 0,62 Amir bij de klap); anders mist hij en gebeurt er niets met wie verder staat.
- De getallen zijn die van het voorstel op de proefpagina (bereik 2, vlucht 1,8, sprong 0,4, verdoving 1,5 s, even lang en even hard). Toms eigen instelling
  op die pagina staat in zijn browser; plakt hij die tekst ("Kopieer voor Claude"), dan gaan de getallen in `VS.duw`. De duw is 704 per Amir vlucht.
- In de code: `vsDuw()`, het veld `duw` op `vsStoot`, `vsStootRij(kant, duw)` (wie meegaat), de tak `b.duw` in `vsStootRaak` (duw, verdoving, stof over het
  bereik, een lagere dreun en een hardere schok) en het stuk in `vsStootStap` dat de sprong rekt. De verdovingsbalk boven een vijand rekent dan met 1,5 s.
- **Gemeten**: uit vliegt de voorste 1,8 Amir en de twee erachter 0,6, 2,0 s verdoofd; aan vliegen alle drie 1,9 Amir, 1,5 s verdoofd, en wie op 3,4 Amir stond
  blijft staan. Amir zelf komt 1,2 Amir ver in plaats van 0,8 (hij loopt nu ook niet meer vast op wie blijft staan) en is 1,07 in plaats van 0,93 s bezig. Na
  de rol: uit 1,75 Amir, aan 2,7 Amir, in beide een halve schade van het branden.
- **Te voelen**: is 2 Amir bereik met 8 s afkoeling te sterk tegen de groep, en mist hij de 2 s verdoving van de oude stoot.

**In de code** (kop "Mwenge 12: Mega scorched, Momentum en de schouderduw"): twee eigen velden in `level.vuur`, `mega: true` en `vaart: true`, met de getallen in `VS.mega` en
`VS.vaart`. `vsMega()` en `vsVaartAan()` zeggen of ze aanstaan (`vsTwaalf`): in een level uit `duoKeuze.vuurMega`, `vuurVaart` en `vuurDuw`, in de sandbox uit `sbVuur12`.

- **Mega**: `vsBackjump` kijkt of `vsGloed` klaarstaat, zet hem dan op nul en geeft `vsKoolZet` de lengte en de duur mee, met `mega`. Het vuur krijgt
  `{ op: true, mega: true, schade: 0,5 }`: `op` vanaf het begin, dus `vsGloedStap` geeft er geen versterking voor. `vsBrandStap` neemt de schade per tik van
  het vuur waar hij in staat (`b.vuur.schade`), anders `VS.brand.schade`; het tempo blijft `VS.kool.traag`. `vsKoolRuim` haalt eerst je oudere plekken weg
  waar mega komt te liggen en geeft wat er van dat oude vuur overblijft nieuwe stroken. De spuw van de sprong zelf reikt zo ver als de strook (`VS.mega.tot`)
  en doet de gewone 0,25.
- **Zien en horen**: `vsMegaTeken` tekent de grond breder, dieper naar voren en bijna zwart, met twee gekartelde barsten per plek die langzaam pulseren (vast per
  plek, uit `vlRuis`; gewone lijnen, geen filter). De vlammen staan 1,9 keer zo hoog (`VS.mega.hoog` in `vfGrondTeken`). Bij het leggen twee lage dreunen
  (`VS.mega.dreun`, via `vsKlank`), een schok (`schok`) en een korte hapering (`stop`).
- **Momentum**: `vsVaart` is de tijd die het nog klaarstaat, `vsVaartTik` of de tik van deze combo raakte, `vsVaartCombo` of deze combo snel loopt.
  `vsVaartSlag` (uit `vsKlapStart`) kort de tijdlijn `tijd` in op een kopie, en maakt de uithaal (`haal`) en de zwiep hoger; `vsVaartRaak` (uit `vsKlapStap`,
  alleen de voorste) zet het klaar na de klap van een rake tik; `vsVaartEind` haalt het weg na een misser; `vsVaartStap` telt af en haalt het weg als Amir
  geraakt wordt. `vsVaartToon()` zegt of je het ziet: de vlam is 1,15 keer zo groot (`vsVlamPunt`) en 1,6 keer zo lang (`vlVlamTeken`).
  In de buffrij staat dan een vakje met de seconden (`vsVaartHud`, id `vaart`, de lichte tekening van de stoot uit de actiebalk, `BALK_SVG.stoot`: het plaatje van de winkelkaart was zo klein te donker; met de muis erop staat er wat het doet; wens van Tom, 25-12-2026), ook in Mwenge 13 en bij Torch.
  Loopt de snelle combo nog als de tijd om is, dan blijft het zonder cijfer staan. Niet `vsVaartToon()` als voorwaarde: die is onwaar tijdens de versterking na de rol.

**Kiezen**: bij Play, na opnieuw (Shift+O) en via de pauzeknop (`vsTwaalfKeuze`, de rijen `dkvuurmega`, `dkvuurvaart` en `dkvuurduw`), **standaard alle drie aan**. In de
sandbox de vierde stand van Vuurkit (`scorched`, op de knop `Mwenge 12`) met de knoppen Mega, Momentum 12 en Duw; de eerste druk op zo'n knop buiten die kit kiest
alleen de kit.

**Het level** (`VUUR_12`, 18600 lang; Mwenge 10 is 12800): de baan van Mwenge 10 met dezelfde groep aan het eind. Daarvoor twee proefstukken: drie bandieten
260 uit elkaar (Momentum; een vijand verschijnt pas als hij in beeld komt, dus de volgende komt als je doorloopt), dan 2800 rust met een kalebas en een tip om te drinken tot beide vuurpunten vol zijn, en vier bandieten met een schildbandiet in
het midden, samen van voren (Mega). Daarna nog een kalebas en 1900 tot de groep.

**Gekozen door Claude, nog niet door Tom gespeeld**

- De lengte is van hart tot hart van de plekken: mega 3,4 Amir (`van` 0,1 tot `tot` 3,5), gewoon 2,0. Met de rand erbij brandt een vijand over 3,8 tegen 2,5 Amir.
- Mist de tik van een snelle combo, dan is de klap erna weer gewoon. De 3 s lopen door tijdens de snelle combo; raakt de klap, dan beginnen ze opnieuw.
- Een rol midden in een snelle combo breekt de slag af, maar het staat nog klaar zolang de 3 s lopen.
- Een versterkte combo (na de rol door vuur) telt ook als rake combo, en loopt ook snel als het klaarstond. Alleen het beeld is dan dat van de versterking.
- Staat Mega uit, dan doet een backjump met de versterking klaar wat hij in Mwenge 10 doet: gewone grond, en de versterking blijft staan.
- Elk vuur kost een schild hooguit een stuk; ligt mega over een oud vuur waar hij al een stuk aan verloor, dan kan mega er nog een nemen.
- Een zacht hoog geluidje en een pufje vlam op de fakkel op het moment dat Momentum klaarstaat.

**Gemeten** (`node tools/vuurlevels_test.js [map] 12`, 24-12-2026)

| | ontwerp | gemeten |
| --- | --- | --- |
| Mega: lengte, duur | 3,4 Amir, 6,5 s | 3,36 Amir (gewoon 1,96), 6,5 s |
| Mega: per tik | 0,5 om de 0,7 s, tempo 50% | 0,5 om de 0,72 s (gewoon 0,25), tempo 50% |
| Erdoorheen rollen | geen versterking | geen, en hij komt 0,46 Amir voorbij het eind uit |
| Over oud vuur | stapelt niet | 0 oude plekken onder mega |
| Zonder tweede punt | geen sprong, versterking blijft | klopt |
| Een bandiet loopt er helemaal door | 2,5 s en 1,5 tot 2 schade (gewoon 1,7 s en 0,5) | **2,8 s en 2 schade** (gewoon 1,8 s en 0,75) |
| Momentum: tik, klap, combo | 0,32, 0,48 en 1,4 s (gewoon 0,4, 0,6 en 1,75) | 0,35, 0,48 en 1,45 s (gewoon 0,42, 0,62 en 1,8; een beeld en de hapering van de treffer tellen mee) |
| Een derde combo | niet sneller | even snel als de tweede |
| Weg | misser, treffer op Amir, 3 s | alle drie; een rol laat het staan, een schild telt als raak |
| `slow` in de meter (F9) bij mega | 0 | 0 |

De schatting voor de bandiet was dus aan de lage kant: hij is 2,8 s bezig en krijgt vier tikken, de bovengrens van de schatting. Gewoon vuur doet 0,75 in plaats
van 0,5.

**Te sterk?** Mega eerst naar 0,35 per tik, dan naar 5,5 s. Momentum naar 15%. **Te zwak?** Mega naar 40% tempo. Momentum naar 4 s, niet sneller dan 20%.

**Te voelen**: is de volgorde van Mega te lang om in een gevecht te halen, is hij de versterkte klap waard, en voelt de snellere combo nog als een zwaar wapen.

## Mwenge 13: Strong shoulders (gebouwd, `VS.bash`)

De kit van Mwenge 10 met drie upgrades van de schouderstoot en vuurblokjes die opgloeien bij het inademen (24-12-2026, opdracht en toestemming van Tom). Het idee: een groep van 3
tot 5 in je vuur houden. **Backjump, duw ze in het vuur, rol erdoorheen, duw ze terug.** De schouder doet gewone vijanden zelf nooit schade: de fakkel en de spuw doden (elites en bazen wel, zie hieronder). Zo blijft hij
een van de vier gereedschappen (slaan, spuwen, backjump, schouder), zoals Ground slam bij de stokken. Mwenge 1 tot en met 12 veranderen niet mee.

| upgrade | wat |
| --- | --- |
| basis (alles uit) | de stoot van Mwenge 10, met hooguit 4 man: de voorste ver, de rij erachter een stukje, 2 s verdoofd, 8 s afkoeling |
| **Strong shoulders** (`sterk`) | de **4 dichtstbijzijnde** binnen 2 Amir (`VS.bash.sterk.aantal`, sinds 25-12-2026) vliegen terug en komen **op een kluitje** neer, 1,5 s verdoofd; wie daarachter staat wordt niet geduwd en niet verdoofd. Ligt er vuur voor hem, dan komt het kluitje daarin terecht |
| **Both shoulders** (`beide`) | twee charges, 8 s per stuk, een voor een; de andere kant op mag meteen na het rammen. Wie nog verdoofd is wordt geduwd, maar zijn verdoving begint niet opnieuw |
| **Momentum** (`vaart`) | de volgende combo 20% sneller na een rake tik en klap (3 s klaar, als in Mwenge 12) en ook na een rake stoot (5 s, want ze moeten eerst terugkomen) |

- **Waarom een kluitje**: in Mwenge 12 vloog iedereen even ver, dus wie achteraan stond vloog over het vuur heen. Nu rekent `vsBashDuw` per vijand uit hoe hard hij moet
  (`doel`, `tussen`, `rand` in `VS.bash.sterk`). Na de rol door vuur vliegen ze daarom niet verder, maar zijn ze 2 s verdoofd en branden ze twee tikken.
- **Sneller**: de hele stoot loopt 1,3 keer zo snel (`tempo`), ook zonder upgrades: Tom vond de uitvoering te traag.
- **Het vuur blijft 6,5 s** (`vuur`) in plaats van 4,5: gemeten duurt de hele kring minstens 3,5 s, en met 4,5 s was het vuur bij de tweede duw net uit.
- Geen Mega scorched: dat vuur kost een bandiet 2 van zijn 3 levens, en Tom wil dat vuur vooral vertraagt.
- In de code: `vsBash()` is het veld, `vsBashUp('sterk' | 'beide' | 'vaart')` of een upgrade aanstaat (`duoKeuze.vuurSterk`, `vuurBeide`, `vuurBashVaart`, standaard aan;
  in de sandbox `sbVuur13`, de vijfde stand van Vuurkit; in Multiplayer wat je kocht, `VS_13_KOOP`). `vsCharges()` geeft de charges van Mwenge 11 of 13, of null.

**Op elites en bazen** (`vsStootTaai`, `vsStootBaas`, 28-12-2026, keuze van Tom): een gewone treffer van 1, geen verdoving, geen duw en geen vuur. Dubbel waar een gewone
klap dat ook doet (een open moment). Zijn eigen antwoord blijft: Reinier wankelt en kapt terug. Amir stopt tegen hem aan (`vsStoot.stop`), Momentum telt mee, en wie vlak om een
elite heen staat vliegt en is wel verdoofd. Alleen met `VS.bash` (Torch overal en Mwenge 13); Mwenge 9 tot en met 12 houden de stoot die langs een elite gaat.

- Elites zijn `reinieren` (Reinier, Reinier v2, Reina, N'ondo). Is hij net geraakt (`inv`), dan probeert een volgend beeld van de sprong het weer. Ze tellen niet mee in `aantal`.
- Bazen (Nyundo, Murghtaan in beide vormen, de panter) staan niet in `vsVijanden`: hun tekenlus vergelijkt `vsStootVak` met hun lijf. De panter alleen in zijn herstel, zoals bij de
  speer. De baviaan niet: die is voor geen enkele slag raakbaar (`BAV_VECHT.raakbaar`), alleen voor de speerval.
- Proef: `node tools/vuurstoot_elite_test.js` (zo'n 40 seconden).

**Het vuur laait op** (`VS.bash.laai`, `vsLaaiZet`, `vsLaaiStap`, `vsLaaiVlam`, 25-12-2026, keuze van Tom uit drie voorstellen). Belandt een vijand door de stoot in brandende
grond, dan krijgt hij daar meteen een tik van 0,25 bij, met een steekvlam en een zucht vuur: een keer per stoot per vijand, met of zonder Strong shoulders. Voor Torch,
Mwenge 13 en de sandbox (vijfde kit), ook in het vuur van een teamgenoot.

- **Waarom 0,25**: het vuur doet over 6,5 s zo'n 2,25 en een bandiet heeft 3 levens. Met twee stoten erbij is dat 2,75: het vuur alleen doodt hem net niet. Na 3 s vuur is hij
  met een zware klap (1,75) dood; zonder de extra tik niet. Alles sneller laten tikken (0,5 s) viel af: dan doodt het vuur hem vanzelf.
- Hij telt pas als de vijand ligt (trager dan `stil`, binnen `tot` seconden). Vliegt hij het vuur uit, dan niets. Een schildbandiet met schild ook niet: eerst brandt zijn schild.
- De host rekent en stuurt de gasten de steekvlam (`vbr` met `l`). `vsBrandTik` is de gedeelde tik van het grondvuur, dus een kill staat op naam van wie stootte.

**Inademen in de vuurblokjes** (`vuur.ademgloed`, `vsAdemDeel`, getekend in `vsPuntBalk`; wens van Tom): zolang F vast is loopt het eerste rode blokje vol gloed (na
0,6 s klaar: de kleine spuw) en dan het tweede (na 1,2 s: de grote). Een blokje dat klaar is klopt licht. Heeft hij maar een vuurpunt, dan blijft het tweede donker. De
blokjes zijn zolang iets hoger. Alleen in Mwenge 13 en bij Torch. Eerst was dit een aparte balk boven de levens; Tom vond drie balken te druk.

- **Hij gaat niet vanzelf af** (Tom vroeg het, advies van Claude): loslaten spuwt, zodat je op een bout of een groepje kunt wachten, en vuur is te schaars om te
  verspillen. Alleen na de rol door vuur komt de grote spuw vanzelf, zoals in Mwenge 10; daar gloeien de blokjes niet.

**Het woord boven zijn hoofd** (`VS_STATUS`, `vsStatus`, `vsStatusTeken`; keuze van Tom, 26-12-2026, uit drie voorstellen): in het geel, in de stijl van STUNNED, boven zijn
levens (of zonder levensbalk boven de vuurblokjes). **SMALL FIRE** zodra loslaten de kleine spuw geeft, **BIG FIRE** bij de grote, en anders **MOMENTUM** zolang het vakje in de
buffrij er staat (`vsVaartNu`, dus ook in Mwenge 12); in de laatste 0,3 s vervaagt het. Zonder vuurpunt staat er niets. Alleen boven je eigen vuurspuwer. Dazed, Disarmed,
Shaken en het bommetje staan op dezelfde plek en gaan voor.

**Het level** (`VUUR_13`, een eigen baan van 15500): na een korte aanloop vier gevechten die elk iets anders vragen: vier bandieten van voren; drie van voren met een
kruisboog in je rug (`vanAchter` werkt nu ook voor de kruisboog); twee schilden met een bandiet; en alles samen van twee kanten.

**Gemeten** (`node tools/vuurlevels_test.js [map] 13`): bandieten op 1,0, 1,5 en 2,0 Amir liggen na de duw 0,3 Amir uit elkaar (eerst 1,0), en in het vuur als dat er ligt,
ook van de andere kant. De stoot raakt na 0,3 s en is klaar na 0,9 s (Mwenge 12: 1,07 s). In de kring is Amir na de tweede duw nog 2 s vuur over.

### Mwenge 13 live: Torch in Survival en Co-op (25-12-2026, opdracht van Tom)

- **Gratis voor elke Torch**: de snellere stoot, 6,5 s vuur en de opgloeiende vuurblokjes. **Te koop** (reeks `stoot` in `MPC_WINKEL`, 40, 50 en 60 goud in de volgorde
  waarin je koopt): Strong shoulders (`stootsterk`), Both shoulders (`stootbeide`) en Momentum (`stootvaart`). Shoulder slam (`stoot`) is de basis, altijd Owned.
- `vsBashUp` kijkt in Multiplayer in `kitKoop()`, zoals `gkZwaarNu`. In het testlevel blijft het `duoKeuze`, in de sandbox `sbVuur13`; het keuzescherm komt in Multiplayer niet (`vsBashKeuze`).
- Koop je Both shoulders, dan zijn beide stoten meteen vol (`vsBeideVers`), ook als er een aan het laden was. Een nieuwe ronde houdt alles, een nieuw potje begint leeg.
- **Bij een gast** rekent de gast het kluitje uit en stuurt per vijand de plek waar die hoort te landen (`nx`), hoe lang hij verdoofd is (`du`) en of hij charges heeft (`ch`).
  De host duwt met `vsKluitKracht` vanaf waar de vijand bij hem staat, anders ligt het kluitje door de vertraging naast het vuur.
- **Let op**: `max` in `VS.bash.sterk` is hoe ver het kluitje hooguit vliegt, `aantal` hoeveel er meegaan.
- **De gewone stoot neemt ook hooguit 4 mee** (`VS.bash.aantal`, 25-12-2026): de voorste en wie er vlak achter staat, 2 s verdoofd. Zonder maximum zette hij een dichte
  groep van zes helemaal stil, meer dan het gekochte Strong shoulders. Geldt in Mwenge 13, de sandbox (vijfde kit) en voor Torch; Mwenge 10 tot en met 12 houden de oude.

**Is hij nog te sterk?** (Tom, 25-12-2026.) Dan een ding tegelijk, in deze volgorde. **Nu nog niet doen.**

1. het vuur van 6,5 naar 5,5 s (`VS.bash.vuur`);
2. de verdoving van 1,5 naar 1,2 s (`VS.bash.sterk.stun`);
3. het laden van 8 naar 10 s (`VS.bash.beide.laad`, en `VS.ritme.stoot.koel` voor wie Both shoulders niet heeft).

**Gekozen door Claude, nog niet door Tom gespeeld**: alle getallen, dat het kluitje het vuur opzoekt, dat de stoot ook zonder upgrades sneller is, en de 6,5 s vuur.

**Te voelen**: kom je overal met de schouder weg, is twee keer duwen te sterk, en kies je na de rol ook weleens voor de spuw of de fakkel?

**Daarna** (nog niet gebouwd): een keuze voor het vuur, Long Burn of Dragon's Reach (zie het voorstel hieronder). Het langere vuur van Long Burn zit hier al half in.

### De gewone fakkel: de Kampvuurtak (29-12-2026, besluit van Tom)

- Een tak met een verkoolde kop, uit het Grok-beeld in `karakters/amir/vuur/bron/kampvuurtak/`. `python3 tools/vuuramir/tak.py` bakt per kantelstand twee plaatjes in `items/`: `tak_N` (brandend, de naden
  van de houtskool gloeien) en `tak_N_uit` (koud). De maten staan in `VA.tak`; `vaFakkelMaat` geeft ze en `vaFakkelItem` het beeld. Hij is even lang als de vorige en de vlam zit even hoog.
- Hij geldt overal, ook in de lobby en in de Mwenge-levels. Alleen het uiterlijk is anders: schade en bereik niet.
- De vorige fakkel (`fakkel_N.png`, een wortelklauw om een kool) blijft staan: Ilúvatar is dat beeld met een witte steel en een zwarte klauw en kool (`vaWitItem`, `VA.wit`; besluit van Tom, 29-12-2026), en `vuur.json` rekent met zijn namen en de plek van de vlam (`kop`).

### Heavy Iron Torch: de zware fakkel (25-12-2026, opdracht van Tom; tot 29-12-2026 Heavy torch)

- `zwarefakkel` in `MPC_WINKEL`, 40 goud, een keer, te verkopen zoals Hardwood sticks. Op het bordje Torch. De tik doet 1 in plaats van 0,75 en de klap 2,5 in
  plaats van 1,75 (`VS.punten.zwaar`): samen 3,5, dus een gewone bandiet (3 levens) valt in een combo. Op de twee ernaast doet de klap 1 in plaats van 0,5 (`naast`, sinds 25-12-2026). Het schild, het vuur
  en Reinier (telt treffers) veranderen niet. Na de rol door vuur komt `erbij` er gewoon bovenop: 1,25 en 3,75, en 1,5 op wie ernaast staat.
- `vsZwaar()` zegt of hij hem heeft: in Multiplayer uit `kitKoop()`, in de sandbox de knop **Zware fakkel** (`sbVuurZwaar`, met de kit van Mwenge 13). In de Mwenge-levels niet.
- **Het beeld** (29-12-2026): een ijzeren korf met kolen, uit het Grok-beeld in `karakters/amir/vuur/bron/heavy_iron_torch/`. `python3 tools/vuuramir/korf.py` bakt per kantelstand drie plaatjes in
  `items/`: `zwaar_N` (brandend), `zwaar_N_uit` (de kolen smeulen na) en `zwaar_N_korf` (de voorste spijlen). De maten staan in `VA.korf`, want hij is dikker en langer dan de gewone; `vaFakkelMaat` geeft ze.
  De vlam zit even hoog als bij de gewone fakkel en brandt in de korf: `vaKorfTeken` legt de spijlen eroverheen. Is de fakkel achter zijn lijf (rennen, de rol), dan ligt de vlam achter het hele beeld en
  gloeit het vuur in de korf zelf (`vaKorfGloed`).
- **Het geluid** (`vsRaakKlank`, `VS_IJZER`): de tik en de klap klinken als ijzer, met `sounds/bijl_raak.mp3` over een zachtere houtklap, en de zwaai is 12% lager. Tijdelijk, tot er een eigen geluid is.
  Sinds 2-1-2027 (Tom hoorde solo nauwelijks verschil) is de tik lichter en droger, ligt onder de klap de knots van Brutus (`sounds/brutus_inslag.mp3`, `vsInslagSnd`), en begint
  de doodskreet van wie aan de klap doodgaat 0,2 s later (`VS_IJZER.kreet`, `vsKreetLaat`, `banSterf`), want die viel er precies overheen. Berekend is de klap ruim 10 dB harder dan de tik (was 7 tot 8).
  Teamgenoten horen het ook (`z` in het bericht `vp`).
- `vaDoek` bewaart de beelden met deze fakkel apart (`|z` achter de
  sleutel, `|w` voor Ilúvatar: `vaFakkelNu`). Teamgenoten zien het aan `|z` in `_vaNaam` (`vaVan`). Na de koop zet het hele team alle beelden klaar, en dan pas wisselt hij (Preparing weapons, `WAPK`, notities/wapens.md). In de lobby altijd de gewone fakkel.
- Het winkelplaatje: `node tools/zwarefakkel_icoon.js`, opnieuw na `korf.py`.
- **Waar Torch op achterloopt** (testlog, solo-potjes van Tom tot 25-12-2026): in de potjes die uiterlijk in ronde 6 eindigden doodde hij sneller dan speer en stokken (8,5 tegen 5,5 per minuut), maar werd hij ook
  vaker geraakt (2,4 tegen 1,7 per minuut), vooral door bandieten en schorpioenen. Meer schade alleen lost dat dus niet zeker op. Later nagerekend: hij stond in die potjes ook 2 tot 3 keer zo druk, en per kill
  wordt hij even vaak geraakt als de speer. Zie "Balans" in `notities/plan-torch.md`.

### Ilúvatar torch: levens winnen (25-12-2026, opdracht van Tom)

- `iluvatar` in `MPC_WINKEL`, 40 goud, op het bordje Torch. Een fakkel tegelijk: hij en Heavy Iron Torch sluiten elkaar uit (`sluit`, zoals Lion Claw en Gold King sticks). Wisselen is
  de ene verkopen (16 goud) en de andere kopen. Schade, spuw en stoot zijn die van de gewone fakkel.
- **Hoe het werkt**: 1 op 12 kills (tot en met 25-12-2026 was het 1 op 15) (knikkerzak) brengt een **tijdelijk leven**, een paars vakje naast de levensbalk. Een klap eet het op, en aan het eind van de
  ronde verdwijnt het (Tom, 25-12-2026; eerst een klok van 20 s). Haal eerst 5 kills zonder klap en het is van jou: is er een leeg
  vakje, dan glijdt het daarheen (0,9 s) en is het een gewoon leven. Altijd 5, in elke ronde. Alleen voor jezelf.
- **Bijstellen**: alle getallen staan in **`ILUVATAR`** (kop "Ilúvatar torch: levens winnen"): `kans`, `kills`, `vangt`, `glij` en het beeld.
  De tekst in de winkel leest ze daaruit. Alleen de prijs staat in `MPC_WINKEL`.
- De kans kwam uit een simulatie van de balans, met de oude klok erbij; de regel zonder klok is nog niet gemeten of door Tom gespeeld. Draai eerst aan de kans.

**Van Tom**: de naam, de witte fakkel, levens winnen, het tijdelijke leven dat een klap vangt, 5 kills zonder klap en weg aan het eind van de ronde, alleen voor jezelf, en het paarse vakje naast de balk
dat naar het lege vakje glijdt. **Ingevuld door Claude, nog niet door Tom gespeeld**:

- De kans hierboven, en de prijs.
- Een treffer eet het paarse leven eerst op, hoe klein hij ook is. Kost hij meer dan een leven, dan gaat de rest van de echte levens af. Ook een val en de fosforslang, maar
  geen dodelijke val of ravijn. Vangt de Gris-gris de klap, dan blijft het staan.
- Met volle levens blijft een verdiend leven paars naast de balk, ook na de ronde, tot er een heel vakje leeg is of een treffer het opeet. Het maximum gaat er nooit door omhoog.
  Een half leeg vakje telt niet als leeg: anders ging er een half leven verloren.
- Zolang er een paars leven is trekt een kill geen knikker. De kill die het brengt telt zelf niet mee.
- Tot het binnen is blijft het paars: een treffer tijdens het glijden eet het nog op, en teamgenoten zien het leven er pas daarna bij.
- Het eind van de ronde (`ilvRondeUit`) is de pauze, de winkel of een nieuw rondenummer. De pauzes binnen een ronde (de arena, de karavaan) tellen niet.
- Doodgaan of de fakkel verkopen: weg (terugkopen in hetzelfde bezoek kan). Een nieuw potje en een nieuw level van een episode beginnen leeg. Een refresh in Co-op houdt het.
- Teamgenoten zien de witte fakkel, maar niet het paarse vakje.
- **Wat telt**: elke kill die de log aan Torch toeschrijft: `fakkel.*`, `vuur.*` en `stoot`. Geen items, vallen of keien.

**In de code**: `ilv` is de stand (`los`, `vast` of `glij`), `ilvAan` of je hem hebt. `ilvKill` hangt in `tlogKill` (solo en de host) en `tlogKillGast` (een gast, op `tk`);
`ilvVang` in `hurtPlayer`, de val en `fosforBijt`; `ilvStap` in `vsStap`; `ilvTeken` in `amirHpBalk`. Er gaat niets nieuws over de lijn behalve `|w` achter `_vaNaam` (`vaFakkelNu`,
`VA.wit`). In de sandbox de knop **Ilúvatar** (`sbVuurIlu`): 1 op 3 (`kansSandbox`), je levensbalk staat aan en treffers tellen, maar het laatste leven raak je niet kwijt.

Het winkelplaatje: `node tools/iluvatar_icoon.js`. Proef: `node tools/iluvatar_test.js`, en in Co-op `mptest.js --vuur host,gast --spelers 2 --deel winkel`.

**Te voelen**: komt het vaak genoeg, zijn 5 kills zonder klap te halen voor de ronde om is, en lees je de streepjes tijdens het slaan.

### De aambeeldslag: een upgrade van de Heavy Iron Torch (Mwenge 15, 29-12-2026, proef)

Je vuur maakt vijanden gloeiend, je fakkel is de hamer: smeedwerk, geen magie (die bewaart Tom voor epische wapens). Alleen in **Mwenge 15** (`VUUR_15`, `vuur.aambeeld`), met de basiskit van Mwenge 13 en de
Heavy Iron Torch in de hand (`vsZwaar`). De schakelaar bij Play (`VS_15_RIJ`) zet alleen de aambeeldslag uit. Niet in de winkel en niet in Co-op: Tom bewaart hem als idee (29-12-2026, tabblad Ideeën van de Sheet "Amir testers log"). Een voorstel voor later: een upgrade van ongeveer 50 goud onder de
zwarefakkel (`eis: 'zwarefakkel'`), zoals Marked Prey bij de Pathfinder, als Tom hem goed vindt voelen. Dan ook regelen: de gloed en de klap van een gast via de host (`vsTref`, `vsMeld`), en wat Sell doet.

Hij begon als een derde fakkel (werknaam Forge torch), met sneller inademen, een langere vlam en een spuw meteen na de klap. Tom vond de slag heel vet, maar een derde fakkel niet nodig: Mwenge kan zijn kalebas al
upgraden. Die andere drie dingen zijn eruit.

- **Gloeien** (`o.gloei`, `vsGloeiZet`): wie het vuur raakt gloeit `gloei` (4) seconden. De kleine spuw raakt de voorste, de grote iedereen. Elites en bazen gloeien niet.
- **De aambeeldslag** (`vsAambeeld`, `VS.punten.aambeeld.slag`): staat er een gloeiende vijand binnen `reik` (1,7 Amir), dan is elke tik op F meteen de zware klap, op hem (`vsGloeiVoor`). De schade is die van de
  zware fakkel (2,5), zonder extra: na een kleine spuw (1) is dat al genoeg voor een gewone bandiet. Hij dooft de gloed en geeft vonken (`vsVonkRegen`) en een metalen klank (`vsAambeeldKlank`, in code). Een schild of
  een kooi breekt in een keer, in welke staat ook; alleen een schildbandiet in zijn sprong is niet te raken.
- **Omvallen** (`banSmak`, `BAN_OM`): een bandiet vliegt achteruit, ligt even en staat op, met de beelden van zijn dood vooruit en terug. Een golf (`golf`) laat tot 3 vijanden achter hem ook vallen, zonder
  schade. Andere soorten hebben geen beelden om te vallen: die wankelen terug (`vsStootStun`).
- **Spuwen**: inademen, schade en vlam zijn gewoon. Wie geraakt is wankelt 1,2 of 1,3 s, ook midden in zijn slag. De kleine duwt zacht (260), zodat hij in reik blijft.
- **De gloed tekenen** (`gloeiTeken`, vanuit de drawImage-wrapper van `prooiGloedS`): per plaatje een keer een kopie gebakken in de kleuren van heet ijzer, en een klein opgerekt silhouet als licht. Geen filters.
- **Gemeten** (`node tools/aambeeld_test.js`): zes soorten vijanden midden in hun aanval, op 0,6, 1,2 en 2,2 Amir: wie het vuur raakt slaat niet zolang de spuw duurt. Een klap die al valt voor het vuur uit zijn
  mond is (0,08 s) telt wel, en tijdens het inademen ben je kwetsbaar.

### De robijnfakkel: Heating the Iron (Mwenge 17, proef)

Het epic wapen van Mwenge (`ROB`, `robAan`: het veld `vuur.robijn`). Het spelidee is van Tom (31-12-2026) en hoort bij het brandijzer van Brinta (`notities/brinta.md`). Alleen in Mwenge 17, solo. Alle getallen zijn een
eerste gok en hebben een schuif in het paneel **Torch: tune** (`ROB.zet`, `ROB.schuif`, bewaard in de browser).

- **Het ijzer heet maken** (`robN`, heet bij 8, `robHeet`): een kleine spuw die raakt 2, een grote 4, een keer per spuw. Een backjump 1, alleen in gevecht. Buiten gevecht (`vaKalmT` boven 2 s) heel langzaam: 60 s, en hooguit tot
  de helft (`robStap`), zodat je voor elke greep moet vechten (vraag van Tom: niet constant kunnen vastpakken). Mwenge 17 heeft daarom gewone vuurpunten; de schuif `vrij` maakt ze eindeloos.
- **Vastpakken** (`robPakt`, `robGrijp`, `robGreep`): alleen met heet ijzer, met de zware klap die raakt. Een misser kost niets. Slangen en schorpioenen kosten het ijzer niet. Amir is onkwetsbaar tot vlak erna.
- **Een gewone vijand** gaat mee in een smijtdraai en vliegt achter Amir weg (`robGreepLos`, 2 schade). In de draai verbrandt elk projectiel aan beide kanten (`vsBrandWeg`) en wankelt wie dichtbij staat. Leeft hij nog, dan is hij
  **Branded** (`robMerkZet`): hij brandt 5 s langzaam (`vsBrandNa`) en loopt half zo snel (`mobTraagK`). Een schild, een kooi, of geen plek achter hem (`robPlek`): het ijzer drukt erin zonder worp.
- **Een elite** (`robElite`: alles in `reinieren`, en Joyembe) wordt niet opgepakt, niet verdoofd en niet trager: 1 schade, en 5 s Branded. Elke treffer op hem telt dan 1,5 keer, van welk wapen en van wie ook (`merkX`, in
  `hitReinier`). Dezelfde regel solo en samen (besluit van Tom). Joyembe zit in `bandieten` en krijgt die 1,5 nog niet.
- **Let out steam** (`robStoomT`, `robStoomBlast`): binnen 5 s na de greep is de volgende spuw enorm (4,8 Amir, 3 schade, iedereen) en gratis. Hij warmt het ijzer niet op.
- **De fakkel** (ontwerp D, keuze van Tom, 1-1-2027): Brinta's brandijzer met de robijn in de barsten van de ring. `tools/vuuramir/robijn.py` maakt `robijn_N` en `robijn_N_heet` (alleen de gloeiende ring, die het spel
  eroverheen tekent, `robRing`). In beelden waarin de fakkel achter zijn lijf zit laat `vaDoek` hem weg en tekent `robTeken` hem, anders kan de ring daar niet gloeien.
- **Opladen zie je aan de fakkel** (`robT`, `robToonStap`, wens van Tom): de vlam zakt van de ring naar de doek (`zak`, `lik`, `robLikken`), de ring loopt van onder naar boven vol (`ring`) en om Amir komt een lichte rode aura
  (`aura`, `robAura`: zijn omtrek klein en uitgesmeerd, per beeld een keer gebakken, zonder filter). Het vuur op zijn rug is weg (Tom).
- **Het vastpakken**: de vlam trekt zich terug, de ring gloeit vol en flitst (`wit`), met gesis (`sounds/robijn_sis.mp3`, `tools/vuuramir/robijn_sis.py`) en stoom; pas dan de draai. Vasthouden 1,15 s (schuif `houd`), een elite, een
  schild of een kooi 0,8 s. Alleen hij en de vijand staan stil, de rest loopt door.
- **De draai** duurt 0,8 s (schuif `draai`; was 0,46, Tom vond dat te snel): een korte aanzet terug (`haal`), dan de beelden `ROB_DRAAI` uit slag 1 en slag 2, rustig beginnend en het snelst bij de worp (`robDraaiU`).
  De vijand hangt aan de kop (`robGreepPlek`) en kantelt in de drawImage-wrapper (`robHoek`). Het merk met de M boven zijn hoofd loopt leeg (`robMerkTeken`).
- **Kleur**: toets 1 robijnrood (standaard), 2 paars, 3 blauw, 4 turkoois (`robVerf`, `robVel`, `robCel`).
- **Nog niet**: Co-op (`robAan` is daar uit: greep, merk en stoom gaan nog niet over het netwerk), een eigen animatie, een eigen geluid (nu dat van Brinta, ook het lange gesis), de winkel. Idee van Tom voor later: Amir blaast door het ijzer het merk erin.
- Weg: het zandvuur en de zandkorrels van de eerste proef (door Tom afgewezen), en het plan voor een zandwolk wacht op Tom.
- De vlam zit koud 1,2 keer zo ver van zijn hand als bij de andere fakkels (`ROB.kop`), in de ring. Test: `node tools/robijn_test.js`.

## De kalebas (KAL)

In Survival met een winkel en in elke episode, solo en samen (`kalAan`, regel 22), zitten er 4 slokken in de kalebas (`kal.n`). Een slok geeft een vuurpunt en is dan op; de wachttijd van 20 s (`VS.punten.drinkKoel`) geldt daar
niet. Vanzelf komt er nog steeds een punt per 15 s bij. Het vakje C toont het aantal, leeg is hij grijs. In de testlevels (Mwenge, Reinier), de sandbox en een potje Survival met de winkel uit
blijft de oude slok met wachttijd. **In een episode** begint elk level met een volle kalebas (`kalVol` in `mpEpNaStart`), met de upgrades die je al had. Een level telt daar als een ronde voor de Dew Gourd (`kalPer`), er komen geen fonteintjes, en zonder marktplein staat hij in het volgende level vanzelf in een leeg vakje. Een nieuw potje begint met een volle (`kalReset`); een gast die terugkomt houdt de zijne (`kalf` in `mpTerugBewaar`).

| in de winkel (`kal: true`, bordje Torch) | goud | wat |
| --- | --- | --- |
| `vuurdrank` (Calabash, `vul: true`) | 10, met de big belly 15 (`KAL.vul`) | vult hem helemaal, kan altijd weer. Op het haakje staat "Fill up" met hoeveel erin zit, en "Full" als hij vol is (`wkkLabel`) |
| `kalgroot` (big belly) | 40 | 6 slokken (was 8), en je krijgt hem vol |
| `kalpunt` (strong brew) | 50 | een derde vuurpunt (`vsPunMax`) |
| `dauw` (Dew Gourd) | 60 | hieronder |

Het is steeds dezelfde kalebas, die luxer wordt en alles houdt wat hij al kon. De upgrades gaan op volgorde (`na`) en zijn niet te verkopen. Undo zet terug wat er in zat (`mpcLaatste.kal`), tot je eruit dronk.

**Brighter Burning Oil** (`helolie`, 27-12-2026, opdracht van Tom), te koop bij Jeradi en nergens anders: 35 goud, na ronde 12 elke 3 rondes 1 goud meer. Alles wat er op dat moment in de kalebas zit wordt
helder (`kal.b`): 4 slokken, met Big belly 6. Een heldere slok gaat als eerste op en geeft een helder, goudgeel vuurpunt (`vsHel`). Elke spuw met een heldere punt verbruikt er een (`vsNeemHel`) en doet
0,25 meer (`KAL.hel.meer`): klein 1,25, groot 2,25 op iedereen, en de vlam van de backjump. De brandende grond blijft 0,25 per tik, want die zou anders verdubbelen. Met de gewone fakkel is een kleine
heldere spuw plus de zware klap precies een bandiet (1,25 + 1,75 = 3), en een grote plus een tik ook (2,25 + 0,75). Wat er later bij komt is gewone drank. Kopen kan niet met een lege kalebas of als alles al
helder is; er is geen Undo en verkopen kan niet. In een episode gaat het mee naar het volgende level (`hel` in `tas0`). Hoeveel heldere slokken er nog zijn staat als cijfer in de buffrij boven de actiebalk (`kalHelHud`; de gouden rand om vakje C is weg, Tom, 31-12-2026). Is het volgende vuur helder, dan zijn de vlam op
zijn fakkel en de spuw witter (`KAL.hel.heet` en `wit`, `vfHeet`, `vsHelNu`), ook bij teamgenoten (het vierde getal van `vv`). De kalebas in zijn hand verandert niet: dat zou midden in een gevecht een nieuwe set van 300 beelden vragen. Proef: `kalebas_test.js --deel olie`.

**Dew Gourd**: in de tas zonder plek te kosten (`isl_dauw`), je zet hem zelf in itemvakje 1, 2 of 3. Een keer per ronde 2 slokken (`kalDauw`), en een keer per tussenronde 3 slokken met C bij
water (`kalWaterBij`): een fontein, of de put in het dorp van The Raid (`putDeksel`). Nooit verder dan 5 (van de 6): vol krijg je hem alleen bij Duka. Kan hij niet, dan zegt hij waarom en is hij niet
verbruikt. Tussen de rondes komen er hooguit twee fonteintjes uit de grond (`kalBron`), op de plekken van de map het dichtst bij je (`dauw` in `MPC_KAARTEN`) en niet vlak bij ander water. Het zijn
gewone wateren met `klein` en `rijs`, zonder botsing; na het vullen of bij de ronde zakken ze weg. Het hele team ziet ze, ook wie een ander wapen heeft: `kalEigen` gaat als `kb` mee in de stand, en ieder tekent alles (`kalBronStap` in `mpCoopStap`). Drinken kan alleen wie zelf de Dew Gourd heeft. Een druppel (`kalTeken`) wijst het water aan.

Bij een winkelbezoek met alleen Kivuli is er geen Duka om te vullen: dan is de kalebas na afloop vol (`kalStap`), anders stond je zes rondes droog.

**Het uiterlijk** (`kalTrap`, 0 tot 3): bruin, dan rood met ivoor en koper (Big belly, met een dikkere buik), zwart met gloeiend oranje, goud en een vuursteen (Strong brew), en blauw met goud en een
waterblauwe steen (Dew Gourd). Aan zijn riem, bij het drinken en op het plaatje van bijvullen. Teamgenoten zien het ook: het cijfer staat achter de fakkel in `_vaNaam` (`vaSpulNu`, bijvoorbeeld
`z3`). Elke stap is een eigen set van zo'n 300 beelden, `vaRuim` gooit de vorige weg.

Beelden en winkelplaatjes: `python3 tools/kalebas_icoon.py`. Proef: `node tools/kalebas_test.js` (`--deel regels|olie|beeld|kamer|dye|ishmul|raid`, `--shots map`), en samen `mptest.js --vuur gast --spelers 2 --deel kalebas`.

**Te voelen**: zijn 4 slokken genoeg (was 5, op 27-12-2026 verlaagd) voor drie rondes, is de derde upgrade zijn 60 goud waard, en zie je de fonteintjes op tijd.

## Voorstel: upgrades en wapens (nog niet gebouwd)

| laag | wat |
| --- | --- |
| **De schouderstoot** (3 keer 40 goud) | Momentum, Bowling en Harden: gebouwd in Mwenge 11 (hierboven), nog zonder goud |
| **Het vuur** (kies een van de drie) | Long Burn: verder terugspringen, de strook 3 in plaats van 2,2 Amir lang en 6,5 in plaats van 4,5 s. Deep Breath: dezelfde strook, maar 35 in plaats van 50% tempo en 0,5 in plaats van 0,25 schade per tik. Dragon's Reach: de grote spuw 4 in plaats van 3 Amir ver en 0,5 in plaats van 0,24 s lang, dus hij vangt ook projectielen die later komen. De eerste twee houden een vijand ongeveer even lang op (zo'n 40% langer); samen bijna dubbel, daarom kiezen |
| **Na de grote spuw** (basis) | wie geraakt is loopt na het wankelen nog 2 s op half tempo, zodat hij niet meteen terug is |
| **De kalebas** | gebouwd als drie upgrades na elkaar: zie "De kalebas" hierboven. Nog over: 1 op de 3 slokken een extra vuurpunt (knikkerzak), sneller drinken, en de drie kalebassen van vel D in `notities/vuurspuwer.md` als beeld |
| **Zwaardere fakkel** (gebouwd, hierboven) | tik 1, klap 2,5: een bandiet dood in een combo (de stokken met Lion Claw: 3 slagen) |
| **daarna een van drie** | ijzeren korf: de klap doet 1 in plaats van 0,5 op de twee anderen. Leer met koper: tik en klap verbranden projectielen. De Ardhi-fakkel uit dit voorstel is **Ilúvatar torch** geworden (gebouwd, hierboven): een andere naam, los te koop, en kills in plaats van een empowered actie |
| **Legendarisch** (drop van een baas) | violet vuur, en de grote spuw wordt de vuurzwaai: de ene kant, door de camera heen, dan harder de andere kant; onkwetsbaar tijdens het spuwen, niet bij het inademen. Kern bijna wit, voor de nacht. Vraagt een eigen animatie |

**Voor later**

- **De finisher met de kalebas** (idee van Tom): kalebas opgooien en met de fakkel als honkbalknuppel tegen iemands hoofd slaan, een vuurbal in zijn gezicht.
  Voorstel: de kruisboogbandiet, alleen met volle vuurpunten; de kalebas is dan stuk en op afkoeling.
- **Andere drank**: honing (1 op 3 een half leven), peper (1 op 3 meteen empowered; gevaarlijk, want het slaat de rol over).
- **Tijdelijke levens**: Tom wil hier ooit een systeem voor. Ilúvatar torch heeft het eerste: paars, naast de balk, en het gaat als eerste op.
- **Levens en schade grover maken** (Tom dacht aan maal 3): kan ooit, dan liever maal 4, omdat het spel met kwarten rekent. Raakt elk wapen, elke vijand en
  multiplayer, dus een klus apart.

**Afgevallen:** blauw vuur (dat is Avatar), de kleikom die brandende grond achterlaat (gratis vuur), de klap rondom, een ring van vuur, de stoot vanuit de sprint,
sneller slaan na de rol, embers bij de laatste schouderstoot (Tom: dat is het niet),
de drie upgrades van de rol door vuur (de rol blijft gratis in de basis), Follow-up (de zware klap meteen na de stoot: de voorste is dan al weggevlogen) en het
schouderstuk dat een projectiel blokt (lijkt te veel op Harden).

## Het vuur van de backjump bij een laag muurtje (Tom, 31-12-2026)

Een muurtje (hooguit `VS_MUURTJE.breed` breed en `hoog` Amir hoog, `vsMuurtjes`) hield het vuur helemaal tegen. Nu rekent `vsMuurRaak` vanaf de mond:
komt de straal eroverheen, dan ligt er ook vuur achter, met een kale strook vlak achter de muur (de luwte), en vuur bovenop. Komt hij er niet
overheen, dan breekt hij af op de steen (`vsInslag`, `b.klets`: de vlammen slaan terug) en ligt er alleen vuur aan jouw kant. Wie achter het
muurtje staat krijgt dan geen schade (`vsKegel`). Test: `node tools/vuurdak_test.js --deel muurtje`.
