# Tutorial: The First Hunt, de mentor en zijn tekstwolk

Kop in de HTML: `// ---- tutorial: de mentor en zijn tekstwolk (level.mentor, zie notities/tutorial.md) ----`, direct na
`checkTips`. Grep: `MENTOR`, `mentorReset`, `mentorUpdate`, `mentorTeken`, `mentorWolkTeken`, `mentorVal`, `mentorKleur`,
`mentorOpname`. Het level is `TUT_1` (The First Hunt, vroeger Test 89), in de reeks `TUT_LEVELS` en te spelen met de knop The First Hunt onder Rites of the Hunt (Single Player, `btnRites`, `menuRites`; `btnTutorial`; zolang hij nooit uitgespeeld is staat er "Start here" op, daarna een vinkje, `TUT_SLEUTEL`), de opname `tools/mentor_opname.js`, het spoor
`design/tutorial/mentor_spoor.json`.

## Wat het is

De eerste tutorial voor nieuwe spelers (ontwerp met de opdrachtgever, 22-11-2026): bewegen leren zonder speer en zonder
vijanden. Een andere jager loopt voor Amir uit. Voorlopig is dat een omgekleurde Amir: de broek in `MENTOR.broek` (turkoois,
via `broekBeeld`) en een donkerder huid (`MENTOR.huid`: de tinten van rood tot oranje, niet te licht, zodat het felle lint
blijft). Identiteit en verhaal komen later; dan kan hij eigen art krijgen.

Bij elk station doet hij het stuk eerst voor ("Watch me.", met zijn stem), draait zich om, en wacht in zijn idle tot de speler bij hem is
(`MENTOR.bij`, op de grond, en minstens een seconde na zijn aankomst) en gedaan heeft wat het station vraagt (`eis`: `rol`,
gemeld door `rolStart` via `mentorEvent`, of `sprint`, een halve seconde met Shift over de grond rennen). Staat de speler stil
bij hem zonder het gedaan te hebben, dan zegt hij `nog`. Dan "goed zo" (`ok`, met `okDuur` per station), en hij doet het
volgende voor. Voorbij hem lopen kan niet: zolang hij uitlegt, voordoet of aftelt houdt hij de speler `MENTOR.voor` achter
zich (niet in de race en niet bij het slot).

De rem (`MENTOR.rem`, `mentorRemLijn`, `mentorRem`): zolang hij uitlegt, "goed zo" zegt of voordoet houdt hij je verder weg,
`rem.afstand` (200, altijd binnen `bij`), zodat je ziet wat hij doet in plaats van op zijn neus te staan. Bij het voordoen
telt de plek waar hij begon (`demoX`), dus je loopt hem niet achterna; is hij verder dan `rem.volg` (520) weg, dan mag je
op die afstand volgen, zodat jullie samen in beeld blijven. Wie al dichterbij stond wordt niet teruggeduwd maar komt niet
verder, terugstappen mag. In de lucht houdt hij je alleen tegen als je daar veilig neerkomt (geen ravijn onder de lijn,
geen hogere grond), anders mag de sprong door. Loop je er tijdens het voordoen tegenaan, dan zegt hij om de beurt een
regel uit `rem.zeg` (hooguit eens per `rem.opnieuw` s). Een station met `kijk: false` (station 0, "Keep
up!") is meelopen: daar geen rem bij het voordoen. Waarom zo en niet vastzetten: de speler houdt de controle, en een
ervaren speler wacht alleen zolang het voordoen duurt.

De camera houdt hem in beeld zolang hij voordoet, uitlegt of wacht (niet in de race en niet bij het slot): horizontaal
schuift het midden alleen zover als nodig is tot hij binnen `MENTOR.cam.marge` van de rand staat (`mentorCamKlem`, in de
meekijkende camera), en in de hoogte kijkt de camera naar de laagste vloer van de twee, zolang de hoogste nog in beeld past
(`mentorCamH`, in `updateCamera`). Zo zie je hem ook van het hoge terras springen en onder de stam door kruipen als je
boven blijft staan. Amir zelf gaat altijd voor (31-12-2026): passen ze niet samen in beeld, dan blijft Amir op `MENTOR.cam.amir` van de
rand en loopt de gids eruit; zijn wolk staat dan aan de rand met een pijltje. Eerst won de gids, en op een
smal beeld stond Amir daardoor buiten beeld. Testen: `node tools/les_camera_test.js [--shots map]`.

Hij wordt getekend vlak voor Amir (na de lichtkaart), in dezelfde stand van de camera; eerder in het beeld stond hij op
een hogere laag te zweven.

## Het laadscherm (31-12-2026)

The First Hunt en The Spear hebben elk een eigen beeld: `#laad.hunt` en `#laad.spear` (`design/menu/laadscherm_hunt.jpg` en
`laadscherm_spear.jpg`), gezet in `laadPoort` op de naam van het level. The Blind Strike en The Snake Pit houden wat
ze hadden (het gewone of het stadsbeeld). De Grok-originelen in `design/menu/bron/` zijn nog niet bijgewerkt: bij hunt heeft de gids daar een tweede stok, bij
spear is zijn gezicht lichter.

## Niet in de tutorials (28-11-2026)

De rol-worp (en de contra-worp) en de blind sweep (stof in de ogen) staan uit in de levels van `TUT_LEVELS` (`tutAan`,
in `rolWorpDruk` en waar `STOF.aan` gezet wordt), behalve in een tutorial met `rolWorp: true` en `stof: true`. Sinds
14-12-2026 leert The Blind Strike (TUT_4) ze allebei, en The Snake Pit (TUT_3), die erna komt, heeft ze ook aan (Tom). Besluit van de
opdrachtgever: twee tutorials (The First Hunt: bewegen; tutorial 2: de speer, de lage zwaai, gooien, ontwijken met de rol,
besluipen en de panter), de rest leer je onderweg. Ontwerp van tutorial 2: `claude/tutorial_2_ontwerp.md` in het project.

## Tutorial 2: The Spear (TUT_2, 28-11-2026)

De tweede tutorial (ontwerp: `claude/tutorial_2_ontwerp.md` in het project), met een eigen knop onder Single Player
(`btnTutorial2`, vinkje `amir.tut2Gehaald`; "Start here" staat op de eerste die nog open is, `TUT_SLEUTELS`). Na The First
Hunt geeft het winscherm "Next: The Spear". `onsterfelijk: true`: een beet doet pijn maar kost niets.

- De gids doet de speer niet voor (keuze opdrachtgever 28-11-2026: geen Grok-clips voor steken, zwaai en gooien): hij
  legt uit vanaf zijn plek. Zijn spoor bevat dus alleen lopen, springen, rollen en sluipen.
- Eigen spoor en koppeling: `design/tutorial/mentor_spoor_2.json` (`node tools/mentor_opname.js --level 2`, de opdrachten
  staan in `SEGS_2`; opgenomen met `geenSpeer`, zodat het dezelfde beelden van Amir zijn als in The First Hunt) en
  `design/tutorial/gids/spoor_2.json` (`python3 tools/gids_bouw.py --spoor 2`: alleen de koppeling aan de vellen die er
  al zijn, de luchtstukken meteen gelijkmatig). Het level wijst ernaar met `mentor.gids`; `gidsSpoorNu` kiest die
  koppeling in plaats van `gids.spoor`. **Verander je het level, neem dan opnieuw op en draai die twee opnieuw.**
- De speer: zonder `speerInHand` staat hij voor je in de grond (`SPEAR_AHEAD`), de gids staat daarom op -520. De eis
  `speer` is gedaan zodra `spear` waar is.
- `eis` telt nu: `mentorEvent` hoogt op, `eisN` zegt hoe vaak (standaard 1). De lage zwaai meldt `zwaai` (in
  `startSweep`). `F` is een toets in de wolk.
- `golven` op een station (`mentorGolven`): is hij uitgepraat en is de speler een keer bij hem geweest (`G.bij`, weglopen mag daarna; tot
  31-12-2026 moest hij blijven staan, en dan kwam de slang nooit), dan komen de slangen per golf
  net buiten beeld van rechts (achter de speler), `{n, tussen, speed}`. Een golf weg: `golfZeg` (per golf), of `dubbel`
  als ze binnen 0,5 s vielen (een zwaai), na `golfPauze` (1,8 s) de volgende. Na de laatste is de eis `golven` gedaan.
  Met `beide: true` komt de tweede slang van links (`later`: zoveel verder weg, voor een andere timing): de lage zwaai
  raakt naar twee kanten, en dat laat het station zien (keuze opdrachtgever 28-11-2026). De slang van links glipt langs de
  rots van de gids (`tutOver`, in `slangSchuif`): een uitzondering op regel 7, op verzoek, alleen voor deze slangen.
- **Afstand houden** (26-12-2026), na de eerste slang: drie stations met de oefenpop van The Blind Strike, met `duw: true` op
  zijn doel. De eisen `popDuw` (dichtbij F: de shove), `popSteek` (de punt raakt hem) en `popDuwSteek` (een steek binnen
  `OEFENPOP.steekNa` na een duw). Hij schuift met `duwV` weg, hooguit `OEFENPOP.schuif` van zijn plek. Steekt de speler
  eerst van ver, dan zegt `steekZeg` dat hij dichterbij moet. In The Blind Strike staat `duw` niet: daar blijft hij staan.
- `vrij: true` op een station: geen grens, geen rem en de eis telt waar de speler ook staat (gooien en oprapen: het doel
  staat voorbij de gids). `doelen: [{x, h, heen, v}]` zet de oefendoelen van de rol-worp neer (`mentorDoelen`; `heen` en
  `v` laten het heen en weer gaan, `doelen: []` haalt ze weg). Een treffer meldt `doel`, en de speer valt voor de paal
  (in `rolDoelTreffer`: geen speren op de rug in de tutorial). `nogSpeer`: de tekst als hij gemist heeft en de speer nog
  ligt. De eis `speer` is ook het oprapen.
- De speerval: een rots als decor (`rotsen`, spits) met de speer in zijn flank (`speervallen`, x is de flank) en een
  zegel ervoor. `valDemo` op een station: tijdens zijn voordoen zet het spel de val zelf af (`mentorValStap`), op tijd
  zodat de speer bij hem is terwijl hij rolt (uit het eerste rolbeeld van zijn spoor), en de speer valt achter hem neer
  (`stopX`). De rem houdt je dan bij zijn startplek (niet achter hem aan over het zegel). De eis `ontwijk`: de speer
  vliegt langs de speler terwijl die rolt; gebukt geeft `bukZeg`, geraakt `raakZeg`. De opname laat het zegel en de val weg.
- `tot` op een vrij station: verder naar links mag je niet (tijdens het gooien kom je niet bij het zegel van de speerval).
- Een speer die je niet meer haalt komt terug (`mentorSpeerTerug`, `MENTOR.terugSpeer`, feedback opdrachtgever 28-11-2026):
  ligt hij voorbij `tot`, verder dan 1300 van de speler, of zit hij hoog vast, dan legt de gids na 1,6 s een nieuwe voor
  je neer met "Too far, little spear. Here, take this one." Test: `node tools/tut2_test.js --kwijt`.
- De hoge worp (op verzoek): een station met een doel hoog op een paal (`h: 2.5`), alleen te raken met F lang
  vasthouden (de tweede trap, `THR_CHARGE`); een gewone worp komt niet hoger dan zo'n 250. Bij een station met `doelen`
  houdt de camera het doel in beeld (`mentorCamKlem`).
- In de tutorials geen meldingen in de balk (`flashHint`): de gids praat.
- Live: deel 1 (speer pakken, een slang van achteren steken, de lage zwaai vanaf de rots (twee keer in de lucht),
  drie golven van twee, van links en rechts) en deel 2 (gooien op een stil en een bewegend doel,
  oprapen, en de speerval: hij doet het voor, dan jij). Nog te bouwen: sluipen in hoog gras en de panter.
- De stem: elke regel van de gids staat met zijn mp3 in `GIDS_REGELS`, zie "De stem van de gids".
- Testen: `node tools/tut2_test.js` speelt het uit met een simpele speler (`--shots map`, `--een`, `--debug`).

## De gids (27-11-2026): de Mkuki-ranger in plaats van de omgekleurde Amir

De mentor heeft nu eigen art: de nomadische Mkuki-ranger uit Grok (teal jas, roestrode sjaal en sjerp, speer). Het
spoor blijft dat van Amir (waar hij staat, hoe hoog, welke kant op, wanneer hij op de grond is); per beeld van het spoor
zegt `design/tutorial/gids/gids.json` welk frame van de gids erbij hoort. Kop in de HTML: `// ---- de gids: ...`, grep
`GIDS`, `gidsLaad`, `gidsNu`, `gidsTeken`, `gidsFx`, `gidsStapKijk`, `gidsKijkStap`, `gidsKant`. Zonder gids.json tekent hij weer de omgekleurde Amir.

- Bouwen: `python3 tools/gids_bouw.py` (leest de mp4's van Tom uit `design/tutorial/gids/bron/`, keyt ze, kleurt de groene
  speer om, maakt per animatie een blad en koppelt het spoor). **Neem je het spoor opnieuw op (`tools/mentor_opname.js`),
  draai dit daarna ook**, anders klopt de koppeling niet meer. Daarna `gen-offline-manifest.py`.
- Resolutie en geheugen (27-11-2026): de vellen staan op de resolutie van Amirs sprites. Amir staand is 276 px
  (`idle_ns.png`), de gids in zijn vellen 1,15 keer zo hoog (318 px; `AMIR_H`, `GIDS_KEER`). In de wereld blijft hij
  `LENGTE` (1,2 keer Amir); `px` in gids.json zegt hoeveel wereld-eenheden een pixel van het vel is. Elk frame staat strak
  ingepakt met een eigen rechthoek (`f`: x, y, breed, hoog, ankerX, ankerY) in vellen van hooguit 4096 breed. Het script
  maakt ook de halve set in `klein/design/tutorial/gids/` (Beeld: Licht); `gen-klein.py` laat die staan (`EIGEN`).
  Uitgepakt: 134,5 MiB voor de verkleining, nu 103,4 MiB, en 25,9 MiB met Licht. Moet het nog lichter, dan houdt `STAP`
  per animatie alleen elk zoveelste frame (bijvoorbeeld `{'idle': 2, 'verteller': 2, 'sprong': 2}`, rond 70 MiB).
- Animaties: idle (heen en terug), verteller, gebaar, knik en lach (als hij praat, zie "De gebaren lopen mee met zijn stem"; alleen handgebaren, mond dicht,
  kijkt niet naar de camera), ren (lus van 24 op afstand, sprinten gaat sneller door de lus), sprong (de hoge korte sprong;
  uit de ren zonder het rechtop staan; sinds 27-11-2026 ook bij het ravijn en in de race, op verzoek van de
  opdrachtgever, omdat die het meest op Amirs sprong lijkt: `SPRINT` in `gids_bouw.py` staat uit), groot (de
  sprintsprong, zit nog in de vellen maar het spoor gebruikt hem niet meer; terug met `SPRINT = 380`), buk, sluip (lus van 58), rol (roll1, roll2 en roll3 achter elkaar).
- Het roze in het haar: Grok tekent een paarse glans in het donkere haar en de knot. Het keyen haalt dat weg met despill
  (waar rood en blauw samen boven groen uitkomen gaat dat eraf).
- De speer is in de bron egaal groen (#00C800), zodat hij weg of te vervangen is. `SPEER` in het script kleurt hem om (de
  punt staal: het brede eind van de speer; de rest hout); `SPEER = None` haalt hem eruit.
- Schaal: per clip geijkt op het hoofd (`SCHAAL`), de gids staand 1,2 x Amir (ongeveer bandietmaat).
- Stof en geluid: elke voet die neerkomt geeft een losse voetstap (`GIDS.stap`, `gidsStapKijk`; de stappen uit `amirren.mp3`,
  zoals bij Andre en Jalusi), bij rennen, sluipen en omdraaien. Voluit tot `GIDS.geluid.vol` eenheden van je af, stil bij `ver`
  (`gidsVol`). Stof bij de afzet en de landing, en bij een landing van minstens `GIDS.geluid.landMin` hoog een plof
  (`bavland.mp3`, zoals de chaser); bij de rol het rolgeluid en het stof van `ROL_STOF`. Tot 31-12-2026 was het de renlus van
  Amir, zacht en op Amirs ritme: die hoorde Tom niet, en sluipen en omdraaien waren stil.
- Kreun bij elke afzet, ook bij het klimmen en in de race (`GIDS.kreun`, `gidsKreunKijk`, `sounds/gids_sprong.mp3`): het hardst op
  het moment dat hij loskomt, niet als hij net praat. Bij de duikrol geen kreun, wel het rolgeluid van Amir, even hard als bij hem.
- **Hij kijkt naar Amir (31-12-2026).** Het spoor laat hem na elk stuk naar rechts kijken, maar bij een station met `vrij` mag Amir
  hem voorbij. In rust draait hij daarom naar Amir toe (`gidsKijkStap`, `GIDS.kijk`): `draai_b` gespiegeld naar links, `draai`
  naar rechts, daarna de idle en de gebaren ongespiegeld (`gidsKant`). Een gebaar rondt hij eerst af (hand omlaag), een knik of
  lach helemaal. Bij het voordoen en in de race beslist het spoor; keek hij al naar links, dan vervalt de draai aan het begin
  (`gidsAlLinks`). De vellen van het staan zijn van voren belicht, ook naar links; op spelgrootte valt dat niet op.
- Schaduw (27-11-2026): dezelfde als die van Amir (`drawAmirSchaduw`, omgevingsschaduw en zonneschaduw, ijler in een
  sprong), via `gidsSchaduw`. amirSilhouet wil een los plaatje, dus elk frame wordt een keer klein uit het vel geknipt
  (`gidsSchaduwFrame`, `GIDS.schaduw.maat` hoog). Zonder gids.json blijft het oude ovaaltje.
- **De idle zoomde in (27-11-2026).** In de Grok-clip werd de gids van het eerste tot het laatste idle-frame 5 tot 6%
  groter (de hele figuur). De idle speelt heen en weer, dus hij zwol op en kromp weer, en bij de wissel naar de verteller
  (die even groot blijft) sprong hij tot 13 px kleiner. `ZOOM_VAST` in `gids_bouw.py` meet per frame de lijfhoogte, legt
  er een gladde kromme door en schaalt elk frame terug naar frame 0. Nu staan idle en verteller allebei op 316 tot 320 px
  in het vel. Alleen een animatie opnieuw bouwen: `python3 tools/gids_bouw.py idle` (het spoor blijft staan), dan
  `tools/gids_glad.py`.
- **Maat in beweging (27-11-2026).** Eerst ren, sprong, buk, sluip en rol op 1,135 gezet (hij leek rennend te krimpen),
  daarna leek hij rennend juist te groot. Gemeten met het idle-hoofd als sjabloon: op 1 is zijn hoofd in elke animatie even
  groot als in de idle, en bij Amir is dat ook zo. Rennend is hij lager door de houding, niet door de maat. Het krimpen kwam
  vooral van de inzoomende idle (ZOOM_VAST). Nu alles op 1, de sprintsprong op 1,05 (iets kleiner hoofd). `GROOTTE` in
  `gids_bouw.py`, `k` in gids.json. Les: ijk de maat op het hoofd, niet op de lichaamshoogte. Tool:
  https://claude.ai/artifact/SpQZiaU7nnS4NmwNtANnzQ
- **Rennend weer groter (28-11-2026).** Tom: rennend werd hij te veel kleiner dan in de idle. `GROOTTE['ren']` op 1,1
  (eerder 1,135 voelde te groot); alleen `k` verandert, het blad is opnieuw gebouwd met `gids_bouw.py ren`.
- Nog niet gebruikt: `gahurk`, `hurk_en_omkijk`, `hurkenwenk` (voor de panter-sluiples). Van `deelsbruikbaar_vertellen` zit het eerste deel in `gebaar`.
- Open: de speer los (nu omgekleurd in de frames), een klim voor de richel (hij springt nu), een rustig loopje.

## De stem van de gids (27-11-2026)

Op Nederlands blijft de stem Engels en is de wolk de vertaling (`tz` in `mentorTekstNu`, `notities/taal.md`).

De gids praat in alle drie de lessen: ingesproken regels uit ElevenLabs, in `design/tutorial/stem/`. Kop in de HTML:
`// ---- de stem van de gids`, grep `GIDS_REGELS`, `GIDS_STEM`, `gidsStemVan`, `gidsStemSpeel`, `gidsStemStap`, `gidsStemBezig`, `mentorZegNu`, `mentorDelen`.

- Sinds 31-12-2026 is hij geen maatje meer maar een jager die de clan stuurt om Amir te testen: kort, streng, droge humor. Hij noemt
  Amir "No-Spear" tot die in The Spear zijn speer pakt; pas in de allerlaatste zin van The Blind Strike zegt hij "Mkuki".
- De stem is "Guide No-Spear" (`oYx08OKGFmDR6XitJeJ6`). `GIDS_REGELS` zegt per tekst welke mp3 erbij hoort (`les1_`, `les2_`, `les3_`), ook voor
  hints, fouten en de roepen Sand en Roll throw. Verander je een tekst, neem hem dan opnieuw op en pas `GIDS_REGELS` en `TAAL_NL`
  aan, anders valt die regel stil. Uitgesproken wordt een lichte accentspelling (de, dis, dat), in de wolk staat gewoon Engels.
- `gidsStemLaad` vult `stem`, `nogStem`, `winStem`, `verliesStem` en `valStem` uit die lijst; die velden schrijf je dus niet meer zelf.
  Het aftellen is los: `les_aftel.mp3`, met de tellen 0,95 s uit elkaar.
- Per station `stem` (de uitleg) en `okStem` (de lof). `zeg` mag een rij zijn: dan toont de wolk steeds het deel dat hij
  nu zegt, met per deel een bestand in `stem` (station 0: twee regels).
- De uitleg klinkt pas als de speler binnen `GIDS_STEM.bij` van hem is, een keer per station (na een val niet opnieuw).
- Hij gaat pas verder (het "goed zo" en voordoen) als hij uitgepraat is, en zegt `nog` niet door zijn uitleg heen. Het
  "goed zo" blijft minstens zo lang staan als `okStem` duurt.
- Komt een regel niet binnen (staat het geluid `GIDS_STEM.hang` s stil), dan gaat de les door zonder stem (`gidsStemHang`).
- Nooit twee regels tegelijk; bij pauze stil en daarna verder; buiten het level weg (`gidsStemStap`, elk beeld). De
  regels tellen mee in `PRAAT_STEMMEN`, zodat Amir er niet doorheen roept.
- Niet achter het laadscherm: zolang `laadWacht` loopt begint hij niet, en een regel die al klinkt pauzeert.
- De wolk is de ondertitel (keuze 27-11-2026, uit de richtlijnen voor ondertitels in games): de tekst bij de spreker, in een
  keer als blok (geen meeschrijvende letters bij ingesproken tekst), donkere ondergrond, het naambordje als wie-praat, en
  buiten beeld aan de rand met een pijltje naar hem. Erbij: het spreekteken, drie golvende streepjes achter HUNTER
  zolang zijn stem klinkt (in `mentorWolkTeken`).
- Nu ingesproken (27-11-2026): alle stations van deel 1 (uitleg en lof), de race (station, aankondiging, aftellen, winst,
  verlies), de nog-regels en de valgrappen. Nog niet: de regels bij stilstaan (de functie bestaat nog niet) en deel 2.
- `nogStem` per station: de stem bij `nog`, hooguit eens per `GIDS_STEM.nogOpnieuw` (8 s) zolang de speler stilstaat.
  `valStem` op de mentor hoort per plek bij `vallen`; de grap komt uit een knikkerzak, nooit twee keer dezelfde achter
  elkaar.
- Nieuwe regel: mp3 in `design/tutorial/stem/` (stilte eraf, genormaliseerd), `stem`/`okStem` op het station, de `zeg`
  gelijk aan wat hij zegt (zonder tags als [chuckles]), dan `tools/gen-offline-manifest.py`.

## De gebaren lopen mee met zijn stem (29-12-2026)

Eerst deed hij een keer de vertel-clip zodra hij aankwam, ook als de speler er nog niet was, en stond hij daarna stil, ook bij "goed zo".
Nu maakt hij een gebaar bij elke regel die hij zegt, zo lang als de regel duurt: `gidsSpreekt(tekst, stem, soort)` onthoudt de start en de duur (de
stem, of zonder stem of geluid de leestijd), `gidsGebaarNu()` kiest het frame. De frames staan in `GIDS.gebaar`: `op` (de arm omhoog), `houd` (heen en
weer zolang hij praat) en `neer`.

- `vinger` (vel `gebaar.png`: de vinger omhoog, dan wijzen) bij de uitleg en bij `nog`; `open` (vel `verteller.png`: de open hand) bij het tweede deel van een
  uitleg, na een val en als hij de race wint; `beide` bij een regel langer dan `lang`, maar niet twee keer achter elkaar.
- `knik` (vel `knik.png`, 30-12-2026): bij de ok en als jij de race wint knikt hij eerst een keer, 1,6 s, met een glimlach (`GIDS.gebaar.knik.rij`: per frame tot welke
  seconde). Blijft er daarna minstens `rust` s van de regel over, dan komt de open hand erachteraan. De ok voor de race is geen compliment en houdt de open hand.
- `lach` (vel `lach.png`, 30-12-2026): als je valt kijkt hij om terwijl het beeld opengaat, doet hij een korte hehe van 0,34 s en kijkt hij weer voor zich. Houd hem klein:
  een schaterlach met zijn hele lijf vond Tom zwaar overdreven. De clip staat stil tijdens de grijns; de schokjes, met zijn knieen, heupen en kleed, maakt `HIK` in
  `gids_bouw.py`. Zijn stem wacht `MENTOR.val.stem` s na de val (`mentor.valStraks`), anders valt zijn "Ha!" in het zwarte beeld.
- Bij de uitleg pas als de speler binnen `GIDS_STEM.bij` is. Tijdens het voordoen en in de race niet.
- Zijn voeten staan bij het praten stil: `python3 tools/gids_glad.py praat` zet de ankers van die vier vellen op zijn achterste hiel. Een vel opnieuw maken:
  `gids_bouw.py gebaar`, `gids_uiterlijk.py gebaar`, `gids_glad.py praat` (of `knik`, `lach`).

## De gids neemt de tijd (29-12-2026)

Het spoor is een opname van Amir, en die reageert meteen op de toetsen. Daardoor had de gids bijna geen aanzet en geen nasleep: in een
beeld op volle vaart, en in een beeld weer stil. `tools/gids_timing.py` geeft de stukken een eigen verloop en schrijft dat
in `mentor_spoor.json` en `gids.json` (en in die van The Spear en The Blind Strike: `mentor_spoor_2.json`, `spoor_2.json` en zo verder). Nog een keer draaien geeft hetzelfde; draai hem altijd als laatste, na `gids_bouw.py` en `gids_glad.py`.

- **Stuk 0, de sprong over de steen** (goedgekeurd door Tom): omdraaien en kort inzakken, optrekken, 0,27 s diep inzakken voor de steen, de
  sprong even hoog en even lang als eerst, de landing 0,4 s vasthouden, uitlopen, afremmen en rechtop komen. Samen 3,1 s (was 2,4).
- Een stuk mag eigen punten hebben voor de houding in de lucht: `lucht` op het stuk in `mentor_spoor.json`, anders geldt `GIDS.lucht`.
- **Stuk 3, de rol onder de spies door** (goedgekeurd door Tom): inzakken en aanlopen, duiken, de rol zelf 0,6 s (was 0,87), laag vasthouden
  met de speer voor zich, dan pas rechtop. Samen 2,3 s (was 1,2).
- **Stuk 1, het terras op** (goedgekeurd door Tom): de drie sprongen van het spoor zelf, met voor elke sprong een diepe hurk. Op de richel
  vangt hij de landing op en laadt hij vanuit dezelfde hurk de laatste sprong. Boven de landing vasthouden, uitlopen, rechtop. Samen 6,6 s
  (was 4,9).
- **Stuk 2, het kruipen onder de boomstam** (goedgekeurd door Tom): nog even kijken en omdraaien, vallen met zijn benen omlaag, een diepe
  landing, dan rustig op gang en de hele weg laag. Alleen sluipframe 13 tot 55: in 56 tot 12 komt hij hoger en stak zijn knot midden in de
  stam boven de rand uit. Eruit: laag blijven en uit de hurk weg met `groot` (de hurk van `sprong` 1 tot 3 heeft de speer rechtop, dan klapte
  die heen en weer). Samen 7,0 s (was 6,3). De voorkant van de stam gaat voor hem open (`holstamGids`, zie `notities/wegwijzers.md`).
- **Stuk 4, de sprong over het gat**: dezelfde sprong, met de hurk een stukje voor de rand en een paar passen aanloop (`groot`). 3,0 s (was 1,9).
- **The Spear en The Blind Strike** (`mentor_spoor_2.json` en `_3`): dezelfde bewegingen (`loop`, `kei_op`, `kei_af`, `speerval`). Bij de
  speerval blijft de plek waar hij begint te rollen gelijk: het spel laat de speer los op het eerste `rol`-beeld (`mentorValStap`).
- **Stuk 5, de sprint**: diep inzakken als een loper in zijn startblok (`startblok`), in een ruk weg, en laag afremmen met zijn hand aan
  de grond. 3,8 s. In het oude spoor gleed hij hier 1,6 s staand door.
- **Stuk 6, het ravijn**: dezelfde start, een lage laatste pas en dan dezelfde sprong; in de lucht altijd `sprong`, nooit `groot`. 4,2 s.
- **Stuk 7, de race** (goedgekeurd door Tom, 31-12-2026): dezelfde bewegingen, maar hij rent door. De hurk voor een sprong is 0,13 s en de
  landing 0,2 s; het kruipen (6,25 per beeld) wint die tijd terug, dus hij is met 10,1 s net zo snel over de streep als eerst (10,2). Letterlijk
  overgenomen zou hij er 12,5 s over doen. Na de streep landt hij diep, loopt uit en draait om. Tijdens het aftellen draait hij om en zakt
  hij in zijn startblok: `aanloop` op het stuk is het aantal beelden daarvan (`mentorPos` telt terug vanaf Go!).
- Een stuk erbij is een functie in `SPOREN` (per spoor de stukken).
- **Omdraaien** (goedgekeurd door Tom, 29-12-2026): echte stappen op zijn plek, uit een eigen Grok-clip. `tools/gids_draai.py` maakt er twee
  vellen van: `draai` (na het rennen, van links naar rechts, 0,87 s) en `draai_b` (voor hij vertrekt, 0,7 s; het spel spiegelt hem, dus het licht
  zit aan de andere kant). In `gids_timing.py` zijn dat `vertrekken` en `aankomen`; elk stuk werd er zo'n 1,4 s langer van. Midden in de speerval
  draait hij niet om (`rechtop`). Samen 0,54 MB. Na `gids_bouw.py` zonder argumenten zijn de twee vellen uit
  `gids.json` weg: draai dan `gids_draai.py` opnieuw, voor `gids_timing.py`.
- Open: tussen rennen en inzakken zit geen tussenbeeld.

### Zon en bot, en scherp (31-12-2026)

De gids draagt een botwitte jas met een rode sjaal en sjerp, een donkere broek en een okeren bies. In nachtblauw met rood (Clanrood, dezelfde
dag) had hij precies de kleuren van de gewone bandiet. Zwart viel af omdat de elite bandiet dat draagt.

- `tools/gids_zonenbot.py` kleurt om, als allerlaatste. `gids_bouw.py`, `gids_uiterlijk.py` en `gids_draai.py` maken de vellen als png in indigo
  en geel; dit script maakt er webp van (ook in `klein/`), haalt de png weg en zet het nieuwe pad in `gids.json`.
- **Nooit meer naar 256 kleuren.** De vellen gingen er drie keer doorheen en hielden zo'n 160 kleuren per beeld over (een bandiet heeft er ruim
  15.000): dat was de korrel die Tom zag. Nu blijft alles in volle kleur. Het geheugen in het spel is gelijk, alleen het ophalen is groter.
- Jas en broek zijn apart: in de clips is de broek paarser dan de teal jas. `broek_los` in `gids_kleur.py` meet dat aan de bron en geeft de jas
  tint 215 en de broek tint 248, zodat het laatste script ze herkent. `BROEK` in `gids_bouw.py` is de grens per clip, `VAST` in
  `gids_zonenbot.py` zijn twee plekken met de hand.
- Op de lichte jas viel op dat de zwarte buitenlijn steeds onderbroken was, en dat er draadjes van de oude groene speer waren blijven staan.
  Het script trekt de lijn door, maakt de rand glad en haalt de draadjes weg.
- Uitgelopen beelden in de sprong tonen het schone buurbeeld (`GELIJK` in `gids_uiterlijk.py`).
- **Verandert alleen het uiterlijk, draai dan `tools/gids_anker_houden.py <map met de oude vellen>`** voor gids_zonenbot.py: die houdt de oude
  ankers, het spoor en de timing. Zo is dit ook gedaan; hij staat overal op dezelfde plek als eerst.
- Met de zon in de rug (rennen, springen, rollen, kruipen) telt de schaduw voor 0,4 (`RUG` in `gids_uiterlijk.py`); staand kijkt hij naar de zon
  en blijft de schaduw heel. In het omdraaien loopt hij per beeld mee (`gids_draai.py`).

### De eigen speer (29-12-2026)

De gids heeft in al zijn animaties dezelfde speer: de Mkuki-speer met een lint in de kleur van zijn sjaal (eerst geel, sinds 31-12-2026 rood; Tom: dat past beter bij zijn
outfit, dit is zijn standaard). `tools/gids_speer.py` maakt hem uit Amirs speer (`design/tutorial/gids/bron/speer.png`), `gids_bouw.py` zet hem in.

- Ook in de rol is hij te zien, net als bij Amir. In de clip houdt de gids daar niets vast; `SPEER_ROL` zegt per rolframe waar zijn hand is,
  hoe schuin de speer ligt en of hij voor zijn lijf langs gaat. `SPEER_GREEP` is waar hij hem vasthoudt.
- Let op: `gids_bouw.py` rekent de ankers (`f[4]`) nu 6 tot 10 px anders uit dan ze in `gids.json` stonden. Bij het wisselen van de speer zijn
  daarom de oude ankers gehouden, behalve van de rol. Doe dat weer als je alleen iets aan het beeld verandert (`tools/gids_anker_houden.py`), anders verschuift hij.

### Hoofd, licht en schaduw (29-12-2026)

`tools/gids_uiterlijk.py` gaat na het bouwen over de vellen (ook de halve set) en is goedgekeurd door Tom:

- **Hoofd 13% groter** (`GROOT`), geschaald vanaf de hals. Naast Amir was het 16% te klein.
- **Zacht licht en schaduw** (`STERK` 0,85; Tom: "misschien een tikkeltje minder" dan de zachte proef). De zon staat in het level rechts, maar
  het spel spiegelt de gids. Daarom krijgt elke animatie licht van de kant waar hij meestal heen kijkt: idle, verteller, gebaar, knik en lach van voren (`VOOR`),
  de rest van achteren. Er is dus maar een vel per animatie.
- **Schoongemaakt:** in snelle sprongbeelden had hij blauw haar, geel op zijn gezicht en een blauwe schim naast de speer. Daar staat nu het
  hoofd van een schoon beeld op (`VAN`). Beeld 10 en 75 hadden de speer verkeerd om en gebruiken beeld 9 en 76 (`GELIJK`).
- Een vel dat al gedaan is slaat hij over (`uiterlijk` in `gids.json`). Bouw je een animatie opnieuw met `gids_bouw.py`, draai hem dan weer.

## De gids beweegt glad (27-11-2026)

De opdrachtgever vond de gids naast Amir slecht bewegen. Gemeten (niet geschat) wat er mis was, en rechtgezet:

- **Hij hing aan Amirs anker.** `gidsTeken` zette hem per beeld op het anker van Amirs plaatje van dat moment. In Amirs
  renlus komen zijn voeten los: de gids huppelde 30 tot 36 eenheden op en neer en schoof 4 tot 20 opzij, op Amirs ritme in
  plaats van dat van zijn eigen benen. Nu staan zijn voeten op zijn eigen plek: de x van het spoor en `voet` (zijn hoogte).
- **Zijn anker was het midden van het hele plaatje,** speer en wapperende sjaal erbij: bij elke wissel van animatie sprong
  hij opzij, en in de renlus schoof zijn hoofd 23 eenheden heen en weer. `tools/gids_glad.py` zet het anker op het
  zwaartepunt van zijn silhouet; in de renlus nog 8.
- **De renlus hakkelde.** Het vel heeft 24 frames, maar het zijn 12 houdingen die elk twee keer staan, en het spoor gaf 24
  frames over 30 beelden: om en om 2 en 3 beelden per houding. Nu loopt hij op afgelegde afstand (`gidsRenFrame`,
  `GIDS.pas` 344: Amirs lus is 287, de gids is 1,2 keer zo groot), met de 12 oneven frames.
- **De sprong hing en jaagde.** Tien beelden dezelfde stijgende houding, dan frame 26 tot 62 in vier beelden. `gids_glad.py`
  verdeelt elk luchtstuk (sprong, groot) gelijkmatig over de tijd in de lucht.
- **In de lucht hing hij als een mediterende monnik.** De clip `jump_and_land` zelf zet af en zweeft dan bijna twee
  seconden met de knieen op (frame 24 tot 68 is een houding). Nu volgt de houding in de lucht zijn verticale snelheid, net
  als bij Amir: `gidsLuchtFrame`, `GIDS.vMax` en `GIDS.lucht` (sprong: strekken 16 tot 21, top 22 tot 40, vallen 66 tot
  76; groot: gestrekt, dan intrekken). Afzet en landing op de grond blijven uit het spoor. De gelijkmatige verdeling van
  `gids_glad.py` geldt nu alleen nog waar de snelheid niets kiest.
- **De grootte klopte wel.** Gemeten op zijn haarknot (rond, dus vanuit elke hoek even groot): 17 tot 19 eenheden in idle,
  ren, buk, sluip en groot. Lichaamshoogte zegt hier niets (een ren is lager), en een hoofd als maat ook niet (breder of
  smaller per kijkhoek). De les: meet schaal op iets ronds of iets dat in elke houding gelijk blijft.

Draai `tools/gids_glad.py` na `tools/gids_bouw.py` (en dus ook na een nieuwe opname van het spoor). Daarna `tools/gids_timing.py`.

## Het spoor: opgenomen, niet nagebouwd

**Les (27-11-2026): interpoleer het spoor.** Het spoor heeft 30 beelden per seconde, het spel tekent er 60. Zonder
tussenstap stond de gids elk tweede beeld stil en sprong hij dan 11 px: schokkerig naast Amir, die elk beeld schuift.
`mentorFrame` vult x en h nu in tussen dit beeld en het volgende. Bij een nieuw spoor of een andere opname: meet per
getekend beeld hoeveel hij verschuift (gelijkmatig, geen 0 en dubbel om en om).

De mentor heeft geen eigen natuurkunde. `tools/mentor_opname.js` speelt het level in Chromium met Amir (op vaste 60 fps,
met echte toetsaanslagen) en de haak `mentorOpname` (naast `pvpVang`) legt per beeld vast welk plaatje waar stond. Het spel
speelt dat terug op 30 fps. Elk stuk (`segs[i]`) eindigt met omdraaien en een idle; vanaf `lus` speelt hij die idle in een
lus. Per beeld: `[x, h, beeld, dx, dy, dw, dh, spiegel, opDeGrond]`, in sprite-eenheden zoals bij PvP.

Verander je het level (een kei, een gat, een terras), neem dan opnieuw op: `node tools/mentor_opname.js` (met `--spoor` zie
je per tiende seconde x, hoogte en op de grond, om de opdrachten bovenin het script af te stellen). Loopt hij ergens vast,
dan meldt het script FOUT en schrijft het niets weg. Verandert er iets aan Amirs sprites, dan ook.

## Het level: `mentor`

Het sprintstuk ("Run like the wind", seg 6) is sinds 28-11-2026 1200 lang in plaats van 400 (van -4700 tot -5900): alles
erachter (het brede ravijn, de race, de treden, de fakkels, finish en `terug`) schoof 800 naar links, en het spoor is
opnieuw opgenomen.

```
mentor: { spoor, finish, prijs: {x, h}, win, verlies, vallen: [grappen], stations: [
  { zeg, seg, ok, eis, nog, kijk, terug, race } ] }
```

- `zeg`: wat hij zegt terwijl hij wacht. Toetsen als `[LEFT]`, `[RIGHT]`, `[UP]`, `[DOWN]`, `[SHIFT]`, `[SPACE]`, `[V]`,
  `[E]` worden knopjes in de wolk (`MENTOR_TOETS`).
- `seg`: welk stuk hij daarna voordoet. Zonder `seg` (maar met `ok`) gaat hij meteen door naar het volgende station.
- `eis` en `nog`: wat de speler eerst moet doen, en wat hij zegt als de speler bij hem is zonder het gedaan te hebben.
- `kijk`: wat hij zegt aan het begin van het voordoen (`mentorKijk`, tekst en stem). Standaard de volgende uit `MENTOR.kijk`
  ("Watch me.", "Eyes on me.", "Watch closely."), `false` voor geen. De regel telt als eerste opmerking van de rem.
- `terug`: een veilige plek voor een stuk. Een val (`fallDeath`, via `mentorVal`) zet de speler op de dichtstbijzijnde
  `terug` achter hem (op plek, niet op station: in de race loopt het station al vooruit), met een korte fade
  (`MENTOR.val`) en een grap uit `vallen`; de uitleg van het station blijft achter de grap staan.
- `race`: aftellen (3, 2, 1, Go!), dan speelt hij zijn stuk op `MENTOR.race.tempo` (iets trager dan opgenomen). Wie het
  eerst voorbij `finish` is wint; een `prijs` (`{x, h}`, een kalebas) mag, maar The First Hunt heeft er sinds 31-12-2026 geen: drinken leer je later (DRANK).

`readLevel` neemt het veld over. In de sandbox doet de mentor niets.

## De kruipstam (weg)

Eerst stond er een omgevallen stam op twee keien om onderdoor te kruipen (`kruipstammen`). Sinds 26-11-2026 heeft The
First Hunt op beide plekken (-3175 en -7730) een korte holle stam van droog savannehout met een boma erop
(`holstamSoort: 'savanne'`, `holstammen: [{x, s: 0.45, n: 0.5, boma: true}]`, zie "de holle stam" in
`notities/wegwijzers.md`). De kruipstam is op 07-12-2026 met zijn plaat en zijn code eruit gehaald.

## De wolk

`mentorWolkTeken` tekent na alles (bij de HUD), op de plek boven zijn hoofd die `mentorTeken` in schermpixels vastlegt: een
licht vlak (sinds 31-12-2026, eerst donker met goud), een staartje naar zijn hoofd, het naambordje HUNTER, en de tekst met knopjes. Hij poppt even
op als de tekst wisselt. De grootte schaalt met de hoogte van het scherm. De balk met de toetsen bovenin gaat in dit level weg.

### Het keuzevak boven Amir (31-12-2026)

Praten is licht, doen is donker met goud. `mentorTaak` zegt wat de les nu van jou wacht, `keuzeVak` tekent het boven het hoofd van
Amir, een halve tel (`MENTOR.keuze.na`) nadat het nodig is. Met een pijl naar de kant waar je heen moet: "Go to the hunter" (hij wacht
tot je binnen `MENTOR.bij` bent), "Get your spear", "Step on the seal", "Go to the torches". Zonder pijl, met de toets: "[E] Pick up",
"[E] Continue" (elk station met `over`) en "[F] Train [E] Continue" (de vraag van `SPAR`). De wolk van de gids gaat ervoor opzij.
Bij een vraag laat zijn wolk de toetsen weg (`SPAR.kort`); zijn stem zoekt nog op de hele zin.

Heb je al gedaan wat hij vroeg, dan hoef je niet meer naar hem terug: dat hij je kan zien is genoeg (`GIDS_STEM.bij`, 650 px).

## Open

- De panter aan het eind (de sluiples: hoog gras, omkijken met een tell, de speer van de mentor, steken): het volgende stuk.
- De stem bij stilstaan (de wachtregels uit `claude/tutorial_stemteksten.md`) en deel 2 met de panter.
- `offline-assets.json` kent het spoor nog niet: draai `tools/gen-offline-manifest.py` op een volledige checkout. Zonder het
  spoor is het level gewoon speelbaar, alleen zonder mentor.
- Het level staat nu in Test levels; als het af is, krijgt het een eigen plek in Campaign.
- De klim: een laag savanneterras, dan een plateau van rots (een hoge savannelaag wordt onderin zwart) met een richel aan
  de wand.

## Tutorial: de lessen onder een knop (13-12-2026, omgebouwd 29-12-2026)

Onder Single Player staat de knop **Tutorial** (`btnRites`, het scherm `menuRites`; tot 29-12-2026 heette hij Rites of the Hunt, die
naam staat er nu klein onder). Erin: de vier lessen, **The Back Streets** (`btnWijk`) en **Practice your skills** (`btnOefen`).
`tutKnopToon` zet de merkjes: op elke les "Start here" (de eerste die open is) of het vinkje, op de knop zelf "Start here", `n/4` of
het vinkje. Terug uit een tutorial komt in `menuRites`. De volgorde is die van `TUT_LEVELS`: The First Hunt,
The Spear, The Blind Strike (`TUT_4`, `btnTutorial4`), The Snake Pit. De vinkjes staan in dezelfde volgorde in `TUT_SLEUTELS`
(`amir.tutGehaald`, `amir.tut2Gehaald`, `amir.tut4Gehaald`, `amir.tut3Gehaald`): The Blind Strike kwam later en kreeg tut4,
zodat een vinkje dat al op The Snake Pit stond blijft staan. Zoek een les op met `TUT_LEVELS.indexOf(TUT_3)`, niet met een
vast getal.

**Op slot** (Tom): The Back Streets (`wijkOpen`) en Practice your skills (`oefenOpen`) zijn dicht tot The Snake Pit gehaald is. De
designer komt er altijd in, zoals bij de Challenge; wie al een straat gehaald heeft houdt The Back Streets. Samen spelen via
Multiplayer heeft geen slot. Bij Mchanga kom je er pas na zijn drie slangen in (`amChOpen`).

### Practice your skills (`OEF_LEVELS`, `oefLevel`, `menuOefen`)

Zeven oefeningen in twee groepen (`OEF_GROEP`, de indeling van How to fight): **Core kit** met Push and stab en Sand in the eyes, **Advanced** met
Full Circle (alleen daar staat `fcLes` aan), Roll throw, Perfect throw, Turn and throw en Blind strike. Bij Turn and throw telt alleen de contra-worp (`popContra`, `jav.contra`): van de pop
weg rollen en met het pijltje terug gooien; `voorZeg` als je gewoon naar hem toe rolde, `misZeg` als je van hem af gooide. Elk is een kopie van `TUT_4` zonder poort en
bandiet, met de gids al bij de pop (`mentor.rust`: het stuk van zijn spoor waar hij aan het eind van staat). Station 0 legt uit,
station 1 heeft `lus: true` en komt steeds terug (`mentorLus`: het zand meteen klaar, de pop schuift terug naar zijn plek). E met de speer
in de hand stopt (`over`, `popOverE`) en gaat naar de lijst. Een oefening erbij is een regel in `OEF_LEVELS`, de naam in `OEF_GROEP` plus de Nederlandse
tekst in `TAAL_NL`; de knop komt vanzelf. De dieren staan er niet bij: die
kies je los bij Mchanga. Test: `node tools/blindstrike_test.js --oefen 0` (tot en met 6).

## Tutorial 3: The Snake Pit (TUT_3, 13-12-2026)

Vechten leren tegen de slangen, in de lege arena van Ishmul met de arenameester als leraar. Het level is gewoon de arena
van Stad 19 (`arenaPlaat` met `leeg: true`, `arenaMeester` met `les: 'slangen'`); het verloop staat in `AM_LES`, zie
"De les" in `notities/arenameester.md`. Het trucje van de Stoneglow werkt, zoals overal, alleen als Amir ze aankijkt (`fosforKijkt`). Na de drie lessen gaat de Challenge open (Easy, Normal, Hard; Hard geeft de titel Snake Stiller),
zie "De Challenge van The Snake Pit" in `notities/arenameester.md`. Voor de slangen staan sinds 28-12-2026 vier losse dieren (twee keer
een hyena, twee keer een schorpioen), waarin je niet doodgaat, met een kaart per dier en per slang (`DIERKAART`): "De vier dieren voor de slangen" en "De kaarten van de slangen" in dezelfde notitie.
Test: `node tools/slangles_test.js [uitmap]`.

### Een ability leren (LEER, 31-12-2026)

Een station met `leer: '<id van het vak in BALK>'` laat de kaart `#leerkaart` zien (`LEER.duur` 2,9 s) op het moment dat de gids
de ability noemt (Tom, 31-12-2026: eerst zijn tekst, dan de ability). `leerPlek` zoekt dat woord in `zeg`: `leerBij` op het station, anders de eerste
naam uit `LEER_NAAM`; hoe ver hij is volgt uit de duur van zijn stem. Zijn volgende regel wacht tot de kaart weg is. Dan vliegt het teken naar zijn
vak op de actiebalk. Tot dat moment staat het vak er niet (`leerZiet`); Amir kan gewoon lopen. `leerZij` zet de kaart naast het midden (de gids op de rots). Alles loopt op de klok van het spel
(`leerStap` in `mentorUpdate`). Nu: `rol` (The First Hunt), `zwaai` en `worp` (The Spear), `stof`, `fullcircle` en `rolworp` (The Blind Strike). Full
Circle heeft alleen in de les een vak; de worp en de rolworp hebben er geen (net als in het spel), daar vervaagt de kaart (`icoon` in `LEER`).
Tot de kaart geweest is doet de ability niets (`leerMag`, in `rolStart`, `thrPress`, `zwaaiNu`, `stofStart`, `rolWorpDruk` en `fcModus`): vasthouden
om te gooien is dan een gewone steek. `balkNiet` in een level verbergt vakken die nog niet aan de beurt zijn. Doe je de ability, dan licht zijn
vak op met zijn naam (`leerDeed`). In de tekstwolk krijgt elke naam uit `LEER_NAAM` een gouden balkje, ook de Nederlandse. Een nieuwe ability: een
regel in `LEER`, het vak in `BALK`, `leer` op het station, zijn namen in `LEER_NAAM` en de teksten in `TAAL_NL`. Op de telefoon is er geen kaart.
Test: `node tools/leer_test.js [uitmap] [--les 0, 1 of 2] [--laag]`. In een laag beeld (H onder 640) is de kaart kleiner (`#leerkaart.plat`), zodat hij de tekst van de gids vrij laat; `--laag` test dat venster.

**Drink potion** (`kalebas`, Q) leer je niet in de tutorials maar in straat 1 van The Back Streets (`DRANK`, zie `notities/achterbuurten.md`). In alle
tutorials staat het vak er dus niet en doet Q niets (`drankDicht`). De kaart staat los van de gids: `leerKaartToon` en `leerKaartStap`.

### Full Circle in The Blind Strike (31-12-2026)

Drie stations in `TUT_4`: twee na het zand op de pop, en een voor de proef. Eerst geprobeerd in Test 115 (29-12-2026), dat testlevel is
daarna vervallen.

- **`fcLes: true`** zet de draaislag aan buiten Co-op (`fcModus` geeft dan `basis`).
- **Na het zand, twee keer de draai op de pop**: `combo: {n: 1, venster: 10, draai: true}`. Na het stof is de pop open zolang het
  venster loopt (`popOpen`, in `fcOpenDoel`), een steek wordt dan de draai en telt (`e.draai` in `popCombo`). De pop schuift niet.
- **Voor de poort een bandiet die eerst moet missen**: een station met `spar: true` (`SPAR`, `sparStap`, `sparTref`,
  `sparKnoppen`). Hij haalt traag uit; mist hij, dan staat hij `SPAR.open` seconden uit te hijgen in zijn stahouding. Alleen de
  draai telt dan; te vroeg steken, een worp of zand ketst af en de gids zegt waarom. Na `SPAR.n` keer rent hij naar huis (`sparNaarHuis`). E slaat hem
  over (`over`), dan rent hij weg (`sparWeg`). Het wolkje boven zijn hoofd wisselt tussen Roll en Close: stab.
  Hij heeft een **houten zwaard** (variant `hout`, `BAN_HOUT_SETS`, `enemies/bandiet_hout/`, uit `tools/bandiet_hout.py`), en `fcLes`
  slaat de keuze Lives of Invulnerable over: je kunt hier niet dood (`onstKeuzeAan`), net als in de echte les.
- **De gouden ring** (`FC_RING`, `fcRingTeken`, `fcRingVijand`, aan met `fcRingAan`): om wie open is, en hij loopt leeg met de tijd
  die je nog hebt, met een tingel als hij verschijnt. Ook om de blinde pop, in plaats van de ring met seconden (`popRing`).
  Buiten deze les heeft een vijand die mis sloeg bewust geen teken (Tom: niet aan laten wennen, anders wordt hij te sterk); een blinde heeft de sterretjes (`stofTeken`).
- **Trainen op echte snelheid**: na de trage bandiet (`mentor.sp.fase` van `les` naar `vraag`) zegt de gids dat het in het echt
  sneller gaat. F: een bandiet op het gewone tempo met `FC.openT` en zonder ring of wolkje, zoals in Co-op (`echt`, `sparEcht`), na
  twee keer raak weer de vraag. E: door naar de poort. Gemeten: rol je weg en draai je meteen om, dan is hij nog 0,2 tot 0,3 s open (met zijn rug naar je toe).
- De ren naar de poort (`seg: 1`) hangt nu aan dit station in plaats van aan de laatste combo, dus het spoor van de gids blijft.

Test: `node tools/blindstrike_test.js --tot 3` (de pop) en `--vanaf 11` (de bandiet, met `--fout` te vroeg steken en met `--over` overslaan).

## Tutorial 3: The Blind Strike (TUT_4, 14-12-2026)

Op verzoek van Tom (regel 3), de opzet met hem afgestemd: een les tussen The Spear en The Snake Pit, waarin de gids Amir
naar Ishmul brengt en hem onderweg de blind sweep en de rol-worp leert. Op de savanne, met de speer in de hand, en je
kunt niet doodgaan (`onsterfelijk`). Kop in de HTML: `// ---- The Blind Strike (TUT_4): ...`, grep `OEFENPOP`, `popTeken`,
`popTreffer`, `popStofWerp`, `popGebeurt`, `popReflex`, `popCombo`, `POP_OEF`, `PROEF`, `proefWeer`, `proefStap`,
`TOEGANG`, `toegangStap`. Het spoor van de gids: `node tools/mentor_opname.js --level 3` (`SEGS_3`), dan
`python3 tools/gids_bouw.py --spoor 3`. Test: `node tools/blindstrike_test.js` (met `--fout` ook het afketsen).

- **De oefenpop** (`doelen: [{x, pop: true, heen, v}]` op een station): de kleren van een bandiet op een stok, gebakken uit
  het eerste idle-frame van de bandiet met `tools/oefenpop_bak.py` (alleen het blauwe gewaad, de hoofddoek en de sjerp;
  een kop van jute met kruisjes als ogen, een paal met een dwarslat, een lap waar de schede zat). Het hele lijf is het
  raakvlak (`OEFENPOP.box`), en de baan van de speer telt (`popRaakt`), dus een rol-worp van vlakbij raakt ook. Een speer
  geeft een doffe plof (`popPlof`, Web Audio zoals `bavPoot`, Toms wens), hij wiebelt en flitst, en de speer valt voor hem
  neer. Het stof van de blind sweep "verblindt" hem (sterretjes, `popStofWerp`), binnen `STOF.bereik` voor Amir.
- **De eisen** `popStof` en `popRol` (een rol-worp raakt de pop); een gewone worp geeft `worpZeg` van het station.
- **De rol-worp in drie stappen** (Toms wens: de timing goed uitleggen). Eerst alleen rollen (eis `rol`), dan de rol-worp op
  de pop (`popRol`), dan de perfecte worp (`popPerfect`), die mag maar niet hoeft. Het level-veld `rolLes` (`ROL_LES`) zet daarvoor drie hulpjes
  aan, alleen in dit level (de rol-worp overal anders laten voelen is een kitverbetering, regel 13b):
  een **timingbalk** boven Amir tijdens de rol (`rolLesTeken`: donker te vroeg tot `ROL_WORP.van`, geel goed, licht perfect,
  rood te laat vanaf `tak`, met een streep die meeloopt en een pijltje waar je F drukte); een **tikje** als F gaat tellen en
  een **tingel** als het perfecte venster opengaat (`rolLesStap`, `rolLesToon`, Web Audio); en een **grotere ster**
  (`ROL_LES.glans` maal de gewone, in `rolGlansTeken`). Elke druk krijgt antwoord: te vroeg of te laat zegt de gids meteen
  (`rolLesDruk`, `vroegZeg`, `laatZeg`), rolde je voorbij de pop of de proefbandiet dan `langsZeg` of `langsProef` (`rolLesLos`; blind dwaalt de bandiet binnen `STOF.dwaalBreed` heen en weer, dus neem ruim afstand), een treffer die niet perfect was `goedZeg`.
  **De perfecte worp is een optie** (Tom, 26-12-2026): het station-veld `over` (wat hij dan zegt) laat E doorgaan (`popOverE`,
  in `eDruk`), zodra je de speer `POP_OEF.overNa` s vasthebt, zodat een dubbele E bij het oprapen niets overslaat. Een perfecte is genoeg.
  Het perfecte venster zelf is niet ruimer dan elders (3 frames, 90 ms): wie het hier leert, kan het overal. Wel telt in
  dit level het eerste stukje van de rol-worp vanaf Amir (`javVak`, zoals bij de tweede speer), want de speer komt ver voor
  zijn hand los en vloog anders door een bandiet vlak voor hem heen. Overal zo doen is een kitvoorstel (regel 13b).
- **Reageren** (`reflex: {n, venster}`, `popReflex`): de gids telt af (3, 2, 1 in een ring boven de pop) en roept dan Sand!
  of Roll throw!, uit een knikkerzak (`kivZak('popRoep')`, regel 16). Binnen `venster` s (10, was 2,5: Tom wilde veel meer tijd) de goede beweging op de pop;
  `n` (3) keer goed is de eis `reflex`. De ring loopt leeg met de seconden erin, fout of te laat zegt hij (`POP_OEF`). Voor elke roep is de
  blind sweep weer klaar (`stofKoel = 0`), ook na mis zand, anders hing het aan de afkoeling van 8 s. Zand van te ver of de
  verkeerde kant op: hij zegt het (`POP_OEF.ver`, `POP_OEF.omgekeerd`).
- **De combo** (`combo: {n, venster}`, `popCombo`): verblind de pop, dan binnen `venster` s (10, was 3) de rol-worp; de ring
  laat zien hoe lang hij nog blind is. Te laat is opnieuw verblinden. Twee stations: stil, en heen en weer.
  De proefbandiet is hier net zo lang blind (`PROEF.blind`, 10 s); elders in het spel blijft het 4 s (`STOF.duur`).
- **De knoppen boven de pop** (Tom, 26-12-2026): een wolkje in de stijl van "[E] Talk" met de combinatie, zoals
  "Roll throw! [V] then [F]" (`POP_KNOP`, `popKnoppen`, getekend door `knopWolk`, zie `notities/praatteken.md`). Het staat er
  bij elke oefening op de pop zodra de gids uitgepraat is en je de speer hebt, en bij het reageren pas als hij roept.
- **De proefbandiet** (spawn `{k: 'bandiet', proef: true}`, met `tint` of `PROEF.tint`, een filter via de filterbak): hij slaapt
  (idle, naar je toe) tot de gids bij het station met `proef` uitgepraat is (`proefSlaapt`). Alleen een rol-worp terwijl hij
  blind is (`proefMag`: `worpTref`, `jav.rol`, `verblind`) doodt hem, in een keer; al het andere ketst af met een klang
  (`proefWeer`, geen lange dekking: anders werd de goede worp daarna ook afgeweerd), en de gids zegt wat er mis ging
  (`weerZeg.blind` of `weerZeg.rol`). Blind roept hij `nuZeg`, ziet hij weer dan `zietZeg`. Dood: de eis `proef`.
  De eerste poging doe je zonder hulp; ziet hij weer zonder dat je hem raakte, of leeft hij na `PROEF.hulpNa` s (20) nog, dan
  komt het wolkje met de knoppen ook boven zijn hoofd (`proefHulp`, `proefHulpTeken`; Tom, 26-12-2026).
- **De toegangspoort** (level-veld `toegang: {x}`, `TOEGANG`): de linker zijpoort van de arena (`design/arena/poort_l_*5.webp`,
  de maten uit `ARN_META`), los op de savanne, x het midden van de opening. Dicht houdt hij Amir en de bandieten tegen;
  na de proef takelt het hek op (`takelen.mp3`), en onder de boog door is het level uit (`winLevel`, geen fakkels;
  `levelcheck.py` kent het veld). De camera kijkt niet voorbij de toren (`toegangCamKlem`), want het plaatje houdt daar op.
  Sinds 31-12-2026 (Tom) loopt de schaduw onder de boog zacht uit (`arnSchaduwZacht`, ook in de arena), en loopt links van de toren
  de stadsmuur door (`toegangMuur`, een stuk van de gevel in de schaduw), zodat je daar geen savanne meer ziet. De rots in de opening is weg (`tussenWeg`).
- Daarna zegt de gids dat je naar Ishmul gaat, naar Mfalme Mchanga, de arenameester, voor de volgende stap in je training,
  en het winscherm geeft "Next: The Snake Pit".
- Nog niet: ingesproken regels (de tekst staat alleen in de wolk).
