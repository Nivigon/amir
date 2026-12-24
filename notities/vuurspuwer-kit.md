# De kit van de vuurspuwer: het concept, en de basis in Mwenge 10

Het ontwerp uit het gesprek met Tom van 24-12-2026. **De basiskit staat in Mwenge 10** (`VUUR_10`, het veld `punten: true` in `vuur`, `VS.punten`,
`vsPunten()`). De upgrades, wapens en items zijn alleen een voorstel en nog niet gebouwd. City Survival (Torch) speelt sinds 24-12-2026
dezelfde kit: `mpWapenLevel` neemt `VUUR_10.vuur`. Alle getallen
zijn een eerste gok van Claude, om op gevoel bij te stellen. Hoe de vuurspuwer technisch werkt: `notities/vuurspuwer.md`.

**In een zin:** een trage, harde macevechter die de grond in brand zet, erdoorheen rolt en dan toeslaat. Geen firebender (Tom: niet zoals in Avatar):
vuur is schaars, komt alleen uit zijn mond of van zijn fakkel, en het hoofdwerk is slaan.

## De basiskit (gebouwd, `VS.punten`)

| onderdeel | wat |
| --- | --- |
| **Tik** | raakt na 0,4 s, 0,75 schade, een vijand; hij blijft 1,35 s wankelen tot de klap er is |
| **Klap** | raakt na 0,6 s, 1,75 schade en ver weg, hooguit twee anderen 0,5. Wie de tik kreeg gaat voor (`vsTikO`). Tussen tik en klap kun je omdraaien |
| **Schouderstoot** | als in Mwenge 9 (omlaag, een kant op en F, 8 s), maar de voorste vliegt verder en wie erachter staat maar een klein stukje (`VS.punten.stoot`) |
| **Vuurpunten** | 2. Een punt per 15 s vanzelf; een slok (C, 0,8 s) is een punt, daarna 20 s wachten. Raak slaan laadt niets op |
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
- **Projectielen**: elke spuw, ook die van de backjump, verbrandt gif, bouten en dolken in de straal (`vsBrandWeg`). Geen blok: dat is van de stokken.
- **F in de rol** telt zodra hij staat (`vsWil`, `vsWilStap`): los is slaan, vast is inademen, met omlaag en een kant op de stoot. Bij een gewone rol pas in de
  tweede helft (`rolWil`, `vsRolVroeg`; wie F vasthoudt tot over de helft telt ook), door eigen vuur de hele rol.
- **Klaarzetten**: tijdens de tik telt F meteen voor de klap, tijdens de klap pas vanaf de treffer. Een rol wist de slag en wat er klaarstond (`vsRolBreek`);
  eerst liep die slag door in de rol, en sloeg hij vanzelf (24-12-2026).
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

## Voorstel: upgrades en wapens (nog niet gebouwd)

| laag | wat |
| --- | --- |
| **De rol door vuur** (los, 40, 50, 60 goud) | slaan: de versterkte klap zet ook de twee anderen 1 s stil. Spuwen: de versterkte spuw komt 4 in plaats van 3 Amir ver. Stoten: na de rol is de stoot meteen weer klaar |
| **De kalebas** (hooguit twee van de drie) | sterkere drank: 1 op de 3 slokken een extra vuurpunt (knikkerzak; vol zit het als tijdelijk punt erbij). Snellere kalebas: 14 in plaats van 20 s. Grotere kalebas: 3 punten, de duurste. De drie kalebassen van vel D in `notities/vuurspuwer.md` kunnen dit worden |
| **Zwaardere fakkel** | tik 1, klap 2,5: een bandiet dood in een combo (de stokken met Lion Claw: 3 slagen) |
| **daarna een van drie** | ijzeren korf: de klap doet 1 in plaats van 0,5 op de twee anderen. Leer met koper: tik en klap verbranden projectielen. Ardhi-fakkel: de klap heeft 1 op 10 kans op een geleend leven voor 10 s; raak een empowered actie en je houdt het (met volle levens komt het erbovenop) |
| **Schouderstuk** (item) | de stoot blokt een projectiel, al vanaf het schrap zetten; de afkoeling ben je dan kwijt |
| **Legendarisch** (drop van een baas) | violet vuur, en de grote spuw wordt de vuurzwaai: de ene kant, door de camera heen, dan harder de andere kant; onkwetsbaar tijdens het spuwen, niet bij het inademen. Kern bijna wit, voor de nacht. Vraagt een eigen animatie |

**Voor later**

- **De finisher met de kalebas** (idee van Tom): kalebas opgooien en met de fakkel als honkbalknuppel tegen iemands hoofd slaan, een vuurbal in zijn gezicht.
  Voorstel: de kruisboogbandiet, alleen met volle vuurpunten; de kalebas is dan stuk en op afkoeling.
- **Andere drank**: honing (1 op 3 een half leven), peper (1 op 3 meteen empowered; gevaarlijk, want het slaat de rol over).
- **Tijdelijke levens**: Tom wil hier ooit een systeem voor. Zelfde taal als de vuurpunten: achteraan de balk, andere kleur met een rand, gaat als eerste op.
- **Levens en schade grover maken** (Tom dacht aan maal 3): kan ooit, dan liever maal 4, omdat het spel met kwarten rekent. Raakt elk wapen, elke vijand en
  multiplayer, dus een klus apart.

**Afgevallen:** blauw vuur (dat is Avatar), de kleikom die brandende grond achterlaat (gratis vuur), de klap rondom, een ring van vuur, de stoot vanuit de sprint,
sneller slaan na de rol.
