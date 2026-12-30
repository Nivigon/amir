# Reina (Rubywarden)

Elite-vijand (geen baas, regel 12): een oude vrouw uit de bandietenclan met een glazen oog en twee houten
schilden met een robijn, een op elke onderarm. Codenaam Reina. Ontwerp, kleuren en Grok-ID's staan in het
project (claude/rubywarden_overdracht.md, claude/rubywarden_nachtrun.md, claude/rubywarden_dunk.md,
claude/rubywarden_naar_repo.md).

## De nieuwe Reina (REINA_N, 29-12-2026)

Tom maakt haar opnieuw als derde elite op het niveau van N'dondo (sinds 30-12-2026 een hekserige krijger in as: grijze versleten jurk, dofrode doek, roetzwarte kraag en broek). Er is nu een stuk om
te voelen: **New Reina: Test 1** (Test Lab, Elite tests, Reina), de ren en de jab. De oude tests staan achter **Old Reina** in
hetzelfde menu (`REINA_OUD_LEVELS`). Alles hieronder deze kop gaat over de oude Reina.

- **Code**: `s.reina` met `s.nieuw`, dus dezelfde plek in `reinieren`; `REINA_N`, `makeReinaN`, `updateReinaN`, `hitReinaN`,
  `reinaNTeken`, `reinaNLaad`. Spawn `{x, k: 'reina', nieuw: true}`. Geluid en stem zijn van de oude.
- **Beelden**: `enemies/reina/nieuw/`: 20 webp voor de jab, 24 voor de ren, 56 voor de dunk, 60 voor het oude vrouwtje en 69 voor de zandveeg (schilden ingebakken, figuur 420 px) en `nieuw.json` met per stap van de jab het
  beeld (`b`), de duur in ms (`ms`), tot waar haar schild reikt vanaf het midden van haar lijf (`tip`, spritepixels), en het begin van de slag en de raak.
- **De jab**: uithaal 0,73 s (de waarschuwing), slag 0,21 s, dan terugveren (de slag achterstevoren). Ze begint vanaf `jabAf` 2,2
  Amir. De uitval zit in de code (`uitval` 1,1 Amir, verdeeld met `baan`): ze stopt zodra haar schild bij Amir is, en levert bij
  het terugveren geen terrein in. Na een misser staat ze dus 1,1 Amir verder. Eroverheen springen kan (`hoog`), wegstappen ook.
- **De ren** (`REINA_N.ren`): 24 beelden, twee passen. Ze rent 1,75 maal de loopsnelheid van Amir (de oude 1,15), want met zulke
  lange passen glijden haar voeten anders. Het beeld volgt de afgelegde weg (`pas`: een cyclus is 2,79 Amir; `tot` in
  `nieuw.json` zegt tot waar in de cyclus elk beeld staat). Uit de ren begint ze zonder stoppen de jab en glijdt ze kort uit;
  is ze Amir voorbij, dan remt ze en draait ze om.
- **Maat**: `REINA_N.hShare` 1,15 Amir (de oude 1,3): ze is een oude vrouw en hoort kleiner te zijn dan N'dondo en Reinier.
- **De dunk** (`REINA_N.dunk`, `reinaNDunk`, `reinaNDunkStap`): haar aanval van afstand, van 2,9 tot 4,7 Amir, twee van de drie
  keer (knikkerzak), anders rent ze en jabt ze. Bij de afzet (beeld `af`) ligt vast waar ze landt, dus wegstappen helpt. Ze
  buigt door tot de schilden op de grond staan (raak vanaf beeld `raak`), dus bukken helpt niet. Kost 2.
  De beelden hebben elk een eigen maat en plek: `k` in `nieuw.json` is `[x, y, breed, hoog]` vanaf haar voeten. `hg` is de
  sprong die al in de clip zat, daar komt `boog` bij. Haar lijf schuift in de beelden naar voren: `schuif` zet dat aan het eind om.
- **Het oude vrouwtje** (`REINA_N.oud`, standen `oud`, `wek`, `zak`): zo wacht ze, laag en gebogen. Binnen `wek` 4,2 Amir, of als
  je haar slaat, laadt ze op en barst ze los. Na twee of drie aanvallen (zak `na`) zakt ze terug en is ze even open (`open`).
- **Haar robijnen** geven altijd een beetje licht (`REINA_GLOED`, `reinaNGloed`): een zachte rode gloed die langzaam ademt, en fel als ze
  oplaadt. De plek staat per beeld in `nieuw.json` (`rob`: x en y vanaf haar voeten, grootte 0 tot 1). Een gebakken vlek, geen filter,
  zodat het op een Chromebook niets kost.
- **De zandveeg** (`REINA_N.veeg`, stand `veeg`, `reinaNVeeg`, `reinaNVeegStap`; Tom koos variant B, 30-12-2026): 3,1 s. Schild neer
  0,6 s (klap op de grond), langzaam de andere kant op kijken en plots terug 1,3 s, dan in een haal rond 1,2 s. Vanaf 2,6 tot 4,7
  Amir: de eerste keer altijd, daarna een op de drie (zak), en als antwoord op een worp. `hang` maakt het wegkijken soms iets korter
  of langer. Ze komt 1,8 Amir naar voren; `x` in `nieuw.json` zegt per beeld hoever, zodat je haar raakt waar je haar ziet, en ze
  stopt `houd` Amir voor hem. `tip` is waar haar schild de grond raakt (daar stuift het). De veeg zelf doet geen schade.
- **Haar wolk** (stand `stof`, `reinaNStofStap`): de wolk en de plannen van `REINA_WOLK` hieronder, maar hij ligt om haar heen
  (`rond`): 1 Amir jouw kant op en 1,7 achter haar. Tijdens de draai liggen zeven van de tien pluimen achter haar (`reinaWolkVoor`), zodat
  je haar rug ziet draaien; daarna sluit hij. Twee flitsen: de dunk. Een flits: de jab (staat Amir ver, dan sprint ze eerst).
  Raak je haar erin, dan telt het dubbel en zakt ze open in tot het oude vrouwtje; dunt de wolk uit, dan ook.
- **Haar stem**: aankondiging, kreten, kreunen en dood zoals de oude. Raakt ze Amir, dan soms "Stay down" (dunk) of "Your knees are shaking"
  (zijn laatste leven), via `reinaTaunt`. In de wolk geraakt vloekt ze of schreeuwt ze van de pijn, om de beurt. Nog ongebruikt: `brul` en `karfi`.
- **Nog niet**: geraakt en dood (een flits en een duwtje; op is ze na 2 s weer terug, zonder goud of
  kill), de andere aanvallen. Die komen pas als Tom de jab goedkeurt; dan ook de Grok-originelen in `bron/`.
- **Test**: `node tools/reina_nieuw_test.js [map] [kort | veeg]`.

## Stand (06-12-2026)

Eerste proef in code: **Reina: Test 1** (Test Lab, Elite tests, Reina; met toestemming van de opdrachtgever), een rij
**Reina** in de sandbox onder Vijanden, en `tools/reina_test.js`. Het volledige gevechtsontwerp (dekking, counter, spreuk,
stofschraap, de Robijnspeer) staat in `notities/rubywarden.md` op de branch `claude/festive-johnson-5jg9nx`; dit is het
eerste stuk ervan, om te voelen hoe ze speelt.

## In het spel (REINA)

Ze zit als variant in `reinieren` (`s.reina`, zoals Reinier v2 `s.v2`): de treffers, Kovu en de vijandlijsten nemen haar
zo vanzelf mee. Eigen code: `REINA`, `makeReina`, `updateReina`, `hitReina`, `reinaTeken`, lui geladen met `reinaLaad`
(`reinaLaadLevel` in `laadLevel`, `reinaVrij` in `laadVrij`). Spawn: `{x, k: 'reina'}`. Play kiest wapen en
levens (de reeks telt als testreeks, `testReeks`).

- **Rust, op gang, ren, rem**: binnen `zicht` (6 Amir) komt ze op gang (`start`, de eerste 8 beelden overgeslagen), rent
  (`run`, `renV` 1,15 maal Amir), en jabt meteen als ze bij hem is, uit de ren, zonder te remmen (Tom: als ze bij je is, jab!). De `stop` speelt alleen als hij buiten zicht raakt. Dichtbij (binnen `renAf`) rent ze
  meteen. In rust af en toe de `loer`.
- **Jab en dunk om en om** (`s.volgende`). De tell (het eerste stuk) uit een knikkerzak per aanval: `jabTell`,
  `dunkTell` (beelden per s). De jab raakt op beeld 40 tot `jab.reik` voor haar anker, niet als Amir hoger springt dan
  `jab.hoog` (1 leven). De dunk hopt `dunkStap` naar voren en raakt op beeld 62 (2 levens; springen helpt niet).
- **De brul**: na elke aanval trekt ze uit `brulZak` (a, a, b) of hij komt; vlak na een brul nooit meteen weer een
  (`naBrul`). Tell tot beeld 26 met de robijnflits (`reinaGlansVan`: de felrode pixels van de schilden, per beeld
  uitgeknipt, met een gloed eroverheen, `reinaGlansSterk`). Op beeld 28 raakt hij wie binnen `brulAf` (2,3 Amir) voor haar
  staat en niet rolt: `reinaBangStart`. Amir draait zich om en loopt bang weg op `bangV` (0,38) van zijn tempo, zonder
  besturing ("Shaken" boven zijn hoofd, `reinaBangNu` in `amirVast`, `reinaBang.dir` in de invoer). Vanaf beeld 50 de
  **dash**: ze rent hem achterna (`dashV` 2,6, de ren-beelden 18 tot 33 herhalen tot hij in bereik is, hooguit 2,4 s), de
  slag op beeld 54 raakt zijn rug (1 leven, de terugslag maal 1,8), en dan is hij weer vrij.
- **Mis**: buiten bereik of een rol door de brul, dan staat ze `openT` (1,5 s) hijgend open (`st: 'open'`, ademen in code,
  regel 19), daarna verder.
- **Open** (`reinaOpen`): de dunk van beeld 63 tot 92, de dash vanaf 56, en de gemiste brul. Een treffer telt dan `borst`
  (2), een worp `borstWorp` (3), met de crit-flits, en ze wankelt (`zwaar`). Anders telt hij 1; in rust, klaarstand of ren
  deinst ze (`licht`) en slaat ze terug na een wachttijd uit `gok` (zoals de gok van Reinier). Een aanval loopt door als je
  haar raakt.
- **Dood**: `dood` op 30 fps, dan `doodLig` s liggen en vervagen. Geen buitkist: haar drop wordt de robijn.
- **Leven**: `hp` 16 (een voorstel), met de health-balk. Grootte `hShare` 1,3, in haar bokshouding: eerst 1,1 (zo groot als Amir, zijn figuur is 276 van `CHAR_H` 251), maar dan voelde ze iel; nu duidelijk groter dan Amir en Reinier (Tom, 06-12-2026). `aanvalAf` groeide mee naar 0,9.
- **Geluid**: nog geleend (zoef `kop_zoef`, de jab op Amir `houtraak`, de dunk `bijl_grond`, de brul `rei_brul`, geraakt
  `brutus_speerraak`). Een eigen stem (een oude vrouw, krijsend) moet nog. Zie ook "De dunk en de geluiden" hieronder.
- **Het anker**: `rok` per animatie in `reina.json` (`tools/reina_anker.py`): het midden van haar rok, rustiger dan `voetx`.
  Een animatie tekent `rok[0]` op `s.x`; aan het eind (of bij een onderbreking) schuift `reinaEind` het anker naar waar
  haar lijf nu staat. Het lijf voor de treffers is `reinaLijfX`.

Nog niet: de dekking en de counter, de spreuk, haar antwoord bij Co-op (aggro, de dash naar een van
de spelers), de robijn als drop, en `hoek` uit de bestanden (die laadt ze al niet).

Na een nieuwe bak (`bak.py`): `python3 tools/reina_anker.py`, dan `gen-offline-manifest.py`.

## Bestanden

- `enemies/reina/<anim>/<anim>_NNN.png`: de speelframes, schilden ingebakken, 24 fps, RGBA.
- `enemies/reina/reina.json`: `fps` en per animatie `n` (aantal beelden), `w` en `h` (canvas, 497 x 368,
  de dunk 497 x 478), `voet` (de voetlijn in het canvas, mediaan) en `voetx` (per beeld het midden van de voeten).
- `enemies/reina/bron/`: alles om opnieuw te bakken (zie hieronder). Het spel laadt hier niets uit.

## Animaties

| sleutel | wat | beelden |
| --- | --- | --- |
| idle | tijger-idle, lus (in het spel op 1,5x) | 32 |
| loer | af en toe (eens per 6 tot 10 s) in plaats van idle | 73 |
| start | idle naar rennen | 48 |
| run | ren-lus (in het spel 1,3 tot 1,4x) | 24 |
| stop | rennen naar idle, remmen | 49 |
| jab | aanval 1, met een pas naar voren | 58 |
| dunk | aanval 2, hop naar voren, beide schilden omlaag op hoofdhoogte | 108 |
| brul | Screech deel 1: schrap zetten, adem, brul (de robijnflits komt in code) | 85 |
| dash | Screech deel 2: dash, rugslag, herstel | 70 |
| licht | licht geraakt | 24 |
| zwaar | zwaar geraakt, wankelt, klauwt terug | 51 |
| dood | dood (koppig, laatste stoot, voorover) | 162 |
| overgang | niet meer gebruikt (24-12-2026, niet geladen): vechtidle naar de beginpose van de sand scrape (hand naar de grond, kijkt over haar schouder) | 24 |
| scrape | sand scrape: schild over de grond naar voren, een pas, eindigt met de rug naar de camera in een rechtop dekking (het stof komt in code) | 66 |
| hoek | oude aanval 2, vervangen door dunk: na het testen weghalen (ook uit de offline-download) | 47 |

Niet in de frames, dus in code: de robijnflits, stof en geluid.

## Root motion

De aanvallen verplaatsen haar binnen het beeld (de jab zo'n 100 px). `voetx` is ruw: in de lucht (dunk, dash)
springt hij, want hij meet het midden van de onderste rijen. Gebruik hem gladgestreken of neem per animatie een
vaste verplaatsing in de wereld, en zet de sprite terug zodat ze aan het eind niet terugspringt. Bij de dunk eindigt
`voetx` weer waar hij begon, terwijl ze in de clip vooruit hopt: daar is de verplaatsing in de wereld een keuze.

## Opnieuw bakken

Na een nieuwe plaatsing in de schildentool (artifact 49e08cd2, knop Kopieer JSON):

```
cd enemies/reina/bron
python3 bak.py schilden.json /tmp/reina_uit          # alle animaties, of: ... /tmp/reina_uit jab dunk
python3 ontgroen.py /tmp/reina_uit                   # groene restjes van het placeholderschild weg
python3 ontoker.py /tmp/reina_uit dunk               # de fel oker onderarmen onder de schilden naar huid
python3 ../../../tools/reina_kleur.py /tmp/reina_uit # het palet Indigo (zie "Kleuren")
python3 ../../../tools/reina_rand.py /tmp/reina_uit  # de dunne donkere rand (zie "De rand"), altijd als laatste
```

Kopieer daarna `/tmp/reina_uit/<anim>/` en `reina.json` naar `enemies/reina/` en draai
`python3 tools/gen-offline-manifest.py`. `ontgroen.py` laat de olijfgroene lapjes op de jurk heel (compact,
grijzig groen, minstens 60 pixels) en kleurt de rest donkerbruin. Er is geen kleine set: de telefoon ligt stil
(regel 17), dus `gen-klein.py` doet niets met Reina.

## Bekende punten in de frames

- Dunk: op beeld 61 komen de schilden met de voorkant neer, vanaf 62 liggen ze plat op hoofdhoogte (van opzij
  een dunne plank). Dat is de bedoeling. De fel oker onderarmen eronder zijn met `ontoker.py` naar huid gekleurd.
- Dunk, rond beeld 20: een paar paarsige plekjes aan vuist en voet (restjes van het magenta).
- Start (rond beeld 30): de onderbenen zijn half doorzichtig (van het wegkleuren van het groen).
- Kleuren: het palet Indigo (zie "Kleuren" hieronder).

## Bijgesteld (06-12-2026)

- **De jab** begint op beeld `jabVan` (16), de trage coil ervoor slaat ze over, en de tell is 72, 60 of 50 beelden per s: de stoot zit nu na zo'n 0,3 tot 0,4 s.
- **De dunk vliegt naar Amir**: bij de afzet (beeld 18) meet ze hoe ver ze moet om met Amir op `dunkLand` (110 spritepixels) voor zich neer te komen, minstens `dunkStap` en hooguit `dunkSprong` (1,9 Amir). In de vechthouding mag de dunk al vanaf `dunkAf` (1,8 Amir) beginnen.
- **Geen hop meer bij het op gang komen**: in `start` schuift ze in de beelden 40 pixels naar voren en dan in een keer 48 terug. `start` en `stop` (`REINA_VAST`) tekent het spel daarom met het gladde midden van haar rok (`rokGlad`, een lopend gemiddelde van 9 beelden) op `s.x`; de code doet de beweging.
- **Geluid** (bestaand): `banditslag` bij de jab, `banditafzet` bij de afzet van de dunk, `kooihitground` als ze bij haar dood neerslaat (beeld 104). Een eigen stem voor een oude vrouw (pijn, dood) is er nog niet.

## De dunk en de geluiden (06-12-2026)

Tom: de dunk is een snelle, felle sprong op redelijke afstand, niet mega. Ze blijft een elite-vijand, maar moet wat meer als een
baas voelen.

- **De dunk**: de tell `dunkTell` is 80, 64 of 52 beelden per s (0,22 tot 0,35 s), met een korte glinster op de robijnen
  als waarschuwing (een boog, zachter dan het kloppen van de brul, zodat je ze uit elkaar houdt) (`reinaGlansSterk`). In de lucht speelt ze op `dunkFps`: snel omhoog (`op`), het zweven bovenin haast
  overgeslagen (`hang`) en de klap omlaag (`slag`), samen zo'n 0,4 s (`reinaDunkLucht`). De sprong loopt in de tijd, niet per beeld:
  ze schiet weg en remt pas vlak voor de landing (`1 - (1 - p)^1,7`). Afstand: `dunkAf` 2,2 en `dunkSprong` 2,3 Amir, minstens
  `dunkStap` 0,6. Bij de landing hitstop 0,06 (0,1 als hij raakt), meer schudden en stof naar twee kanten. Daarna open op
  `dunkFps.open` (34), zo'n 0,9 s. Gemeten met de klaarstand op 1,6 en 2,1 Amir: de klap na 0,7 s (was 1,6 tot 1,9 s).
- **Geluiden** (de stem is inmiddels haar eigen, zie "De stem" hieronder), eerst geleend: geraakt `brutus_hit1` tot `6` uit een zak om de beurt (naast `brutus_speerraak`), open
  `bijl_raak` erbij; haar pijnkreet `zweepgeraakt` 1,3 keer hoger (`reinaHoog`), 1 op 2 uit een dubbele zak; licht geraakt
  zonder kreet `schildgrom` hoger. De dunk: `kop_zoef` bij de afzet en de klap, de landing `bijl_grond` met `bavland`, raakt hij
  Amir dan `brutus_inslag` met `houtraak`. De ren: `murc_stap` zacht op beeld 7 en 19; remmen `murc_slip`; de dash `murc_aanzet`.

Nog te doen (Tom: na deze merge): het tempo (op gang komen, de ren), de keuze op afstand in plaats van de vaste wissel, weerstand
(niet elke treffer zet haar in `licht`, of de schilden vangen van voren), en een tweede fase onder de helft van haar levens.

## Kleuren: Indigo (07-12-2026)

Tom koos uit drie paletten (Indigo, Bandietclan, Oker) Indigo: een beenwitte hoofddoek, een verwassen indigo shirt, een
diep indigo rok, roestkleurige lappen, en haar huid lichter en warmer, zodat haar gezicht niet meer wegvalt in de donkere
kraag. Ze is een donkerblauw blok met een lichte kop, en de robijnen zijn het enige rood. Het blauw sluit aan op de jas van
de bandieten. Het oude ontwerp (beige hoofddoek, donkerblauw bovenstuk, beige broek, in `notities/rubywarden.md` op de
branch `claude/festive-johnson-5jg9nx`) kwam niet meer overeen met de animaties (een rok, blote voeten).

`tools/reina_kleur.py` doet het, als laatste stap na een bak (voor `reina_anker.py`): per beeld haar lijf uit de vellen in
`bron/` (zonder schilden) en de schilden die ervoor liggen (zoals `bak.py`), dan per pixel een zacht gewicht voor hoofddoek,
shirt, rok, lappen en huid, en per klas een verloop (donker, midden, licht) op de lichtheid van het oude pixel. De rok en
haar huid zijn in de Grok-kleuren bijna hetzelfde bruin: de rok is geler (groen boven blauw), lichter, en vooral breed (per
rij een stuk lijf breder dan `BREED`, 45 px); een been of voet is smal, roder en donkerder. De schilden en robijnen blijven
zoals ze zijn. `reina.json` krijgt `"kleur": "indigo"`, en een map die al indigo is slaat het over. `--blad bestand` maakt
een contactblad (oud boven, nieuw onder).

### De rand

Gekozen door de opdrachtgever (08-12-2026): Reina had geen getekende omtrek, en haar huid liep zo over in de achtergrond
(arm, gezicht, voeten). De bandiet, de kooiman, Reinier, Jasusi en Amir hebben die lijn wel. `tools/reina_rand.py` zet om
elk beeld een rand van 1 px, donkerbruin (28, 18, 12), iets zacht; een dikke rand van 2 px werd te trapjesachtig. Alleen
de buitenkant krijgt een lijn, binnenlijnen (arm voor de hoofddoek) niet. Losse vlekjes onder 25 px (druppels, stof)
krijgen geen rand, anders worden het zwarte stippen. Draai het als allerlaatste stap, na `reina_kleur.py`; `reina.json`
krijgt `"rand": 1`, en een map die al een rand heeft slaat het over. Het anker (`rok`) verandert er niet door: de rand
groeit aan beide kanten even ver.

Bekend: de punten van de gerafelde zoom blijven hier en daar bruin (leest als een stoffige zoom), en in de dood (plat) zitten
een paar bruine vlekken in de rok. Het randlicht van de zon (`persLicht`) krijgt ze nog niet, net als Reinier.

## De stem (07-12-2026)

Haar eigen stem uit ElevenLabs: de stem **Reina v2** (Voice Design v3, een oude Hausa-matriarch, koel en beheerst, als krijger
geremixt: kort en strak). De teksten zijn Engels met accentspelling ("Hardah", "dey", "shakin'"), zodat het accent blijft. De
effort-geluiden komen uit Text to Speech met Eleven v3 op Stability Creative (Sound Effects kan de stem niet). Getrimd en op
-16 LUFS gezet met de ffmpeg-regel uit de skill `elevenlabs-stemmen`. Alles in `sounds/`:

| bestand | wat | wanneer (code) |
| --- | --- | --- |
| `reina_aankondig.mp3` | "I bury fathers." | een keer, als ze Amir voor het eerst ziet (`s.gezien`, in `rust`) |
| `reina_jab.mp3` | "Hah!" | de jab, bij de zoef (beeld 34) |
| `reina_kracht1/2.mp3` | krachtkreet | de afzet van de dunk en de slag van de dash (zak) |
| `reina_brul.mp3` | de krijs (Screech), 6 dB opgehaald met een limiter (07-12-2026; de zachte staat in `sounds/bron/reina_brul_zacht.mp3`) | de brul, beeld 25 (was `rei_brul`) |
| `reina_hit1` tot `4.mp3` | korte kreun, uitademing | licht geraakt, 1 op 2 (zak `pijnZak`) |
| `reina_pijn.mp3` | pijnkreet | licht geraakt (de andere helft), en zwaar geraakt |
| `reina_vloek.mp3` | "Hah! SHEGE!" | zwaar geraakt (open), 3 op 6 (zak `zwaarZak`, met de pijnkreet) |
| `reina_dood.mp3` | doodskreet | haar dood, in `hitReina` |
| `reina_staydown.mp3` | "Stay down." | na een dunk of dash die raakt, 2 op 6 (`stayZak`), 0,45 s na de klap |
| `reina_knieen1/2.mp3` | "Your knees are shakin'" met een vals lachje | na elke slag die raakt als Amir op zijn laatste leven staat, 2 op 4 (`knieZak`) |
| `reina_karfi1/2.mp3` | "Karfi. Hardah skin." | **nog niet gekoppeld**: voor een buff die er nog niet is (levende vijanden om haar heen krijgen een extra leven). Geladen in `reinaGeluid.karfi`; zeg hem met `reinaStem(s, 'karfi')` als de buff afgaat |

Zo werkt het: `reinaStem(s, soort, voor)` zegt een regel en houdt haar mond zolang hij duurt (`REINA.stemDuur`, `s.stemT`), zodat
twee regels niet over elkaar heen praten. Een treffer, de brul en de dood gaan met `voor` altijd door. Een soort met meer bestanden
(kracht, knieen, karfi, hit) trekt uit een knikkerzak per soort. Het volume per soort staat in `REINA.vol`. De taunts lopen via
`reinaTaunt` (een tel na de klap, niet als Amir dood is of zij al dood is).

**Sandscrape** (de veeg van Reina, de animatie wordt nu gemaakt): gebruik het geluid van Amirs stofveeg, `sounds/stofveeg.mp3`
(`STOFA.snd`, piekt van 0,15 tot 0,45 s), via `banStemmen` in `reinaGeluid` en `reinaZeg` op het beeld waar haar schild de grond raakt.

## Sand scrape (07-12-2026)

Het tempo en de aansluiting hieronder zijn vervangen, zie "Sneller en vloeiend (24-12-2026)".

Frames klaar, en in code (zie "De sand scrape in het spel" hieronder). Ze zet een schild op de grond, grijnst over haar schouder, en schraapt het
met een pas naar voren over de grond: stof over een stuk van het level, waar ze in loopt en ergens uit kan komen.
Het stof, de wolk en waar ze uitkomt zijn code.

- `overgang` (24 beelden): van de vechtidle (idle beeld 0) naar de beginpose. Rond beeld 18 staat ze stil; de clip
  herhaalt elke pose zo'n 3 beelden. Speel hem op 1,5x: 36 beelden per s in `reinaFps` (zoals de idle), dat maskeert
  de herhaling en hij duurt dan zo'n 0,7 s.
- `scrape` (66 beelden): op 24 beelden per s (het tempo zit al in de framekeuze: de aanloop dubbel versneld, het
  schrapen zelf rond beeld 39 tot 57 op echte snelheid, ongeveer even snel als de stofsweep van Amir).
- Na de scrape: geen animatie terug naar de vechtidle nodig. Ze eindigt met de rug naar de camera en loopt de wolk in;
  de wolk dekt de wissel naar de ren (of ze verdwijnt erin), en waar ze uitkomt begint ze met de ren of meteen een
  aanval (jab, dunk), nooit met de eindpose. Wordt de zet afgebroken voor het schrapen (geraakt tijdens de overgang),
  dan kan de `overgang` achterstevoren terug naar de idle; de `scrape` zelf achterstevoren afspelen ziet er niet uit.
- Bron: `bron/clip_grok_fbbe73a8.mp4` (overgang) en `bron/clip_grok_0f30e467.mp4` (scrape), de versies die de
  opdrachtgever bewerkte; Grok-posts a90831ce (beginpose) en 1805cd85 (eindpose). Alternatieve clip c124e0ed.
- Schilden geplaatst in de schildentool (bijgesteld door de opdrachtgever), gebakken zoals onder "Opnieuw bakken",
  ook in Indigo. Het glazen oog is in deze twee sets niet nagewerkt.

## De sand scrape in het spel (07-12-2026)

Gebouwd op verzoek ("maak wat het hoogste belevingscijfer geeft"), met de keuzes hieronder. Code: `REINA_WOLK` (alle getallen),
`reinaWolk` (de wolk, een tegelijk), `reinaWolkStap`, `reinaWolkTeken`, de staten `scrape` en `stof` in `updateReina`,
`reinaStofTell`, `reinaStofUit`, `reinaFlare`. Sandbox: de knop **Sand scrape** in de rij Reina. Test: `tools/reina_test.js`
(stilstaan, de wolk in, een worp op het rode licht).

- **Wanneer**: na een aanval uit een knikkerzak (2 op 6, `scrapeZak`, niet als de brul al klaarstaat), en altijd als een worp
  haar raakt terwijl ze niet open is: zo antwoordt ze op wie haar op afstand houdt. Alleen vanuit de vechthouding en als Amir
  1,3 tot 4,5 Amir weg staat. Geraakt voor het zand komt (beeld 34) breekt ze af (licht); daarna maakt ze de veeg altijd af.
- **De richting** (bijgesteld 07-12-2026, op verzoek): ze haalt het schild over de grond naar Amir, dus het zand stuift **naar Amir toe**, en ze stapt er
  recht vooruit in. De wolk loopt van vlak voor haar lijf (`los`, 0,05 Amir) tot 3,1 aan jouw kant, maar houdt 0,6 Amir voor Amir op (`voorAmir`,
  minstens 1,2: `minNaar`), zodat hij er niet meteen in staat. 1,75 Amir hoog, 44 pluimen die vanaf de
  punt van het schild (beeld 34 tot 54) de wolk in waaien. Het geluid is de stofveeg van Amir (`veeg`, beeld 28).
- **Sneller en vloeiend (24-12-2026)**, op verzoek van Tom: van het begin tot de stap de wolk in duurt nu 1,05 s (was 3,4).
  De `overgang` is eruit: beeld 4 van de `scrape` past vrijwel op de gespiegelde idle, dus ze begint daar direct (`veeg.in`)
  en klapt niet meer in een beeld om. Aanhalen (de tell) duurt 0,5 s, de veeg 0,5 s, en op beeld 56 (`veeg.uit`) stapt ze op
  volle ren de wolk in in plaats van de eindpose uit te zitten. De pluimen vullen van haar schild naar Amir; eerst was dat
  andersom, waardoor het zand bij Amir begon. Zij vervaagt pas als ze er echt in stapt.
  In de wolk wisselde ze steeds een beeld tussen ren en idle (haar lijf wiegt in de idle); nu loopt ze pas weer vanaf 45 px.
- **In de wolk** (`st: 'stof'`): haar lijf vervaagt met de dichtheid van de wolk (`reinaWolkDek`), net als haar schaduw en haar
  health-balk (die zou verraden waar ze zit). De robijnen worden na de wolk getekend (`reinaTeken(..., true)`): dof kloppend
  met een rode halo. Ze loopt eerst diep de wolk in, dan naar de rand aan jouw kant.
- **Het plan** (een zak, `plan`): `uitval` 3 op 6, `jab` 2 op 6, `wacht` 1 op 6, met een wachttijd uit `planT`.
  - **uitval**: beide robijnen flitsen met een ster (`reinaFlare`) en een dubbele glasklank (`reinaTing`, in code), 0,5 s, dan
    springt ze eruit met de dunk vanaf de afzet, tot 3,4 Amir ver (`sprong`; gewoon 2,3). Stap terug of rol.
  - **jab**: alleen de robijn van het voorste schild flitst (`reinaGlansDeel`, de robijnen voor de rok), een enkele ting,
    0,38 s, en ze sprint eruit (`snel`, 1,9 maal haar ren) met een jab met een korte coil. Spring eroverheen.
  - **wacht**: ze blijft staan. Dunt de wolk uit (of is hij weg), dan komt ze hijgend en uitgeblazen naar buiten: 2 s open.
- **Wie de wolk inloopt** ziet een armlengte (`zie`, `zieTot`: het stof rond Amir wordt dun, ook over haar), het beeld wordt
  zandkleurig aan de randen, en zij jabt meteen na een korte flits (`tell.kort`, 0,22 s). Hebberigheid kost.
- **Tegen de wolk**: een rol slaat een gat dat weer dichtloopt (`reinaWolkStoot`), lopen duwt het stof zacht opzij, de
  grondklap van de stokken blaast alleen een gat zo ver als de golf, plus een halve Amir (`reinaWolkKlap`, `klap`, in `gkInslag`),
  dat in 1,6 s dichtloopt. Zit zij in dat gat, dan raakt de golf haar gewoon (niet dubbel, `reinaGkKlap`), wankelt ze open
  de wolk uit (2 s, de echte straf moet je dan nog halen) en dunt de wolk uit. Mis je haar, dan weet ze waar je staat en
  springt ze er na de korte flits uit (de uitval). Eerst blies de klap de hele wolk weg en zette haar open: te sterk. Een treffer op haar in
  de wolk telt als open (`reinaOpen`: dubbel, een worp driedubbel), de wolk scheurt open en ze wankelt eruit.
- **Na het uitspringen** staat de wolk nog 1,1 s (`naUit`) en dunt dan in 1,4 s uit; zonder uitspringen staat hij 5,2 s.
- Nog niet: de wolk in Co-op (de host zou hem moeten zenden; Reina staat nu alleen in de testlevels en de sandbox), en
  een eigen geluid voor de flits (nu een glasklank in code).

## De beving onder de brul (07-12-2026)

Op verzoek van Tom: de brul voelt nu als een aardbeving.

- **Harder**: `reina_brul.mp3` stond al op volume 1 (`REINA.vol.brul`) maar was gemiddeld -17 dB, zachter dan de dreun van Reinier.
  Het bestand is 6 dB opgehaald met een limiter (piek -1,3 dB, gemiddeld -11,7). Het origineel staat in `sounds/bron/reina_brul_zacht.mp3`.
- **Het geluid**: onder de krijs speelt `rei_dreun.mp3` (de dreun van Reinier) op 0,8 van het tempo, dus dieper (`reinaGeluid.beving`,
  `REINA.beving.rate`, `REINA.vol.beving`). Geleend; een eigen beving uit ElevenLabs Sound Effects ("deep earth rumble, ground tremor,
  low sub bass, 2.5 seconds") kan hem later vervangen.
- **De schok**: vanaf beeld 25 trilt het beeld mee zolang ze krijst (`reinaBeving`, `reinaBevingStap`): aanzwellen in `aan` (0,35 s) tot
  `top`, dan in `af` (2 s) wegebben naar niets. De tik van beeld 28 (shake 0,18) blijft erbovenop.
- **De stofring**: op beeld 28 rolt in `ringDuur` (0,32 s) een golf stof over de grond van haar lijf naar voren tot `brulAf`, het bereik
  van de brul (`reinaRing`, `reinaRingStart`): per stap de stofwolk van de baviaan (`stofWolk`) en grind (`stofKorrel`), aan het eind
  een dikkere wal. Zo zie je hoe ver de brul reikt. Boven een ravijn niets (`inGap`).
