# Kamers met diepte

`KAMER`, `KAMER_SPUL`, `kamerAchter`, `kamerVoor`, `kamerStap`, `kamerEBij`, `kamerMaten`, `kmDak`, `kmLicht`, `kmSpul`; testlevel `STAD_23`

Een binnenruimte met lagen op verschillende diepte, zoals de straat van Ishmul en de savanne, alleen minder ver. Tom miste binnen het
gevoel van diepte (22-12-2026). Sinds 31-12-2026 zijn de winkels van Duka en Bibi Shani overal zulke kamers ("De standaard per gebouw"). De kelders,
de kamer boven Duka in Ishmul, The Clay City en de oudere testlevels (Stad 15, 17, 18, 20 en 22) tekenen nog als vanouds.

## In een level

Een strook van `level.binnen` met `kamer` erbij:

```
binnen: [{ gevel: null, r: -20000, l: -24500, kamer: {
  id: 'huis', soort: 'stad' | 'koepel' | 'rond' | 'hoog_onder' | 'hoog_boven', avond: true | 'schemer', muur: 0,
  links: { naar: 'winkel', bij: 'rechts' }, rechts: ..., deur: { naar: 'buiten', gevel: 0 },
  spul: [{ k: 'tafel', X: -400, s: 2.13, id: 7 }, { k: 'kan', X: 22, op: 7 }, { k: 'rooster', X: -255, h: 0.98 }] } }]
```

- **breed** (alleen stad): hoe breed de kamer is, in X. Zonder `breed` 1120; ongeveer 760 past precies in een scherm op view 0,8, en 2400 is
  ruim drie schermen. Achterwand, balk en dak herhalen zich vanzelf. Hou breder dan 3000 ook de stroken verder uit elkaar dan 10000.
- **X** is de plek in de kamer, 0 het midden (een gewone stadskamer: -560 tot 560, anders de helft van `breed`; een hut: -320 tot 320). **s** is de diepte van iets op de vloer: 2,107
  is de achterwand, 2,615 de looplijn van Amir. **h** is hoe hoog iets aan de wand hangt, in Amir. **op** zet iets op het ding met die `id`.
- **links** en **rechts**: aan het eind loop je zo de volgende kamer in (`kamerStap`). **deur**: E bij de houten deur in het voorste stuk
  muur, dat op `muur` staat; de deur draait open terwijl het beeld donker wordt. Een kant zonder uitgang krijgt een dichte muur.
- `naar` is de id van een kamer of `'buiten'`, dan met `gevel` (het deurgat van een huis) of `hut` (de deur van een hut uit `props`).
- `l` doet er niet toe: `kamerMaten` rekent hem uit, want een wereld-eenheid is per schermhoogte anders. Houd wel ruimte tussen de stroken.
- **avond**: nachtblauw glas, geen zon, alleen licht rond lampen en vuur. `'schemer'` is een hut zonder ramen: warm en donkerder.

## Hoe het tekent

De platen zijn 1792x1008 met de horizon op y 515. `s` is hoe groot iets oogt; de voet staat op y = 515 + 122 s en zijwaarts schuift alles
met de camera mee. **Hoe hard, zegt `kmGa(s)`:** op de looplijn net als Amir, en ervoor en erachter maar `KAMER.schuif` (0,4) van het echte
verschil, want in een kleine kamer voelde het volle verschil raar (Tom, 22-12-2026). Zet meubels langs de wand tussen s 2,12 en 2,22, dan
bewegen ze bijna als een geheel met de muur. Een hanglamp schuift als `KAMER.lampGa`; alleen wat voor de camera hangt (`_v`) schuift
voluit. Schaduwen liggen vast. Het voorste stuk muur heeft een smalle zijkant (`kmZijkant`). **De zoom is binnen gelijk aan buiten** (`level.view`, Tom 22-12-2026: dichterbij vond hij een nadeel), behalve in een winkel (`zoom`, zie "Hoe dichtbij"). Op view 0,8
kijk je daardoor hoger dan de Grok-plaat (tot y -85): `boven()` in `kamer_bak.py` vult de platen van de hutten met 200 rijen aan
(`KAMER.boven`), en een stadskamer krijgt een doorgesneden dak (`kmDak`, `dak_snede`) met donker erboven, net als de rand van de hutten.

1. `kamerAchter` (in `binnenNa`, voor de personages): achterwand, vloer (in stroken van 3 rijen, elk met zijn eigen s), eindmuren, en wat
   achter Amir staat. De ramen zijn los en hebben elk hun eigen zonnevlek (`kmZon`).
2. `kamerVoor` (na de personages, voor `maskerTeken`): in de stad de balk met balkkoppen en het doorgesneden dak, in een hut de doorgesneden voorrand (`kmSnede`),
   dan wat voor de camera hangt (donker en wazig), stof en het licht (`kmLicht`). De gewone lichtlaag staat hier uit (`kamerNu`).

**De hoge koepelhut** (`hoog_onder`, `hoog_boven`) is twee losse kamers met `ladder: { X, naar, af }`: E bij de ladder of het luik, een korte fade, en
je staat op de andere verdieping (`af` is hoe ver naast het luik). Het luik is altijd donker: van de ene verdieping zie je de andere niet (Tom,
22-12-2026). De ladder zit in de plaat, dus `X` hoort bij de tekening. Boven gebruikt de voorrand van de gewone koepel, iets kleiner (`KAMER.snede`),
en onder de vloer zie je de stamkoppen van de verdieping; het licht uit de raampjes is `kmDakraampjes`.

**De vorm van de savannehutten.** De koepel zie je aan de lemen ringen rond het rookgat, de lichtbundel daaruit en de ronde rand van de
doorgesneden muur vlak voor de camera. De ronde hut heeft een lage ronde muur met een rieten kegeldak op gebogen daksparren.

## De standaard per gebouw

`WINKEL_KAMERS`, `winkelKamers`, `MPC_KAMERS`, `MPC_WINKEL_KAMER`, `MPC_ACHTERKAMER`, `kwDeurMag`, `kwAnderBijDeur`, `kwNetStand`, `kwAnderIn`, `kwDonkerNa`, `kwDonkerVoor`

Tom, 31-12-2026: "deze winkels mogen live in de desbetreffende levels en worden de standaard voor dit soort gebouwen als ik in het vervolg ze erin
zet. Bij nieuwe type gebouwen eerst overleg over hoe de winkel word." (regel 24)

| gebouw | `soort` | waar het nu staat |
| --- | --- | --- |
| een huis van Ishmul (twee huizen) | `ishmul` | Ishmul, en dus ook The Caravan, The Heist, de karavaanrondes en The Arena |
| een huis van Kofara (Duka beneden, trap, Bibi Shani boven) | `kofara` | Kofara, The Broken Tower, The Dye Market (The Ember Road), Stad 24 en 26 |
| een koepelhut van The Raid (twee hutten) | `hut` | The Raid |

Een winkel in een level zetten:

```
const W = winkelKamers('ishmul', { deur: { duka: { gevel: 5 }, shani: { gevel: 3 } }, plek: MPC_KAMERS });
lv.binnen = W.binnen; lv.kisten = [ W.kist ];
```

- De kamers komen als kopie uit `STAD_23`: verander je er daar een, dan verandert hij in elk level mee.
- **deur**: `{ gevel }`, `{ hut }` (een prop, `rmHutDeur`) of `{ hof }` (een deur van de Verfhof, `vhDeur`); `kamerBuiten` zoekt de plek. **plek**: het
  rechtereind van elke kamer, minstens 2200 uit elkaar (5000 in een level zonder vaste maat). **goud**: in de kist. **dicht**: Duka verkoopt niets en je
  kunt er een praatje maken (Stad 24 en 26).
- In Co-op liggen ze op `MPC_KAMERS`. Bibi Shani niet voorbij -31000: daar begint de strook van de arena. Bij de kamers hoort geen `zwever` als plafond.
- `MPC_WINKEL_KAMER` en `MPC_ACHTERKAMER` rekenen de toonbank, de deur, de plekken en de kist uit de kamer van het level uit.
- In Co-op gaat haar deur alleen open als ze thuis is, en een hut zolang de markt open is (`kwDeurMag`). De deur gaat ook open voor een teamgenoot en Kivuli.
- **Teamgenoten** op de trap of in de boog van een hut: hun diepte en hoogte gaan mee in hun stand (`kd`), en `kwAnderIn` tekent ze daar.
- **Kivuli** heeft er zijn eigen plekken (`KIV.plekDiep`). Het donker van zijn lantaarn, van Duka en Kovu en van het ritueel van Bibi Shani ligt over de
  achterkant van de kamer (`kwDonkerNa`); wat voor de personages hangt krijgt dezelfde kleur (`kwDonkerVoor`).

## Winkels met diepte

`KW`, `kwNu`, `kwOpbouw`, `kwLinks`, `kwStap`, `kwTrapStap`, `kmDeur`, `kmBuiten`, `kwShani`, `kwEBij`, `kwAmirIn`, `kwAmirUit`, `kmDuka`, `kmMat`, `kmRook`

In Stad 23 staan voorbij de drie hutten twee huizen (Ishmul), twee koepelhutten (The Raid) en een okerkleurig huis (Kofara), met de winkels
van Duka en Bibi Shani. Het is dezelfde winkel als de gewone (`winkelMan`, `winkelGeheim`, `dukaBetrap`, het scherm `WKK`), alleen getekend als
kamer. In het level, alles in X:

- **winkel** `{ l, r, deur, duka, rug, naar, grijp }`: de toonbank loopt van `l` tot `r`, het doek naar de achterkamer `naar` hangt op `deur`. Het
  sluipen is gelijk aan de gewone winkel: van `r` tot `deur` is 2,78 Amir (238), en `rug`, waar Duka met zijn rug naar je toe staat, ligt net
  voorbij het doek. E werkt zolang Amir in beeld voor het doek staat (`kwDoekRand`: het doek hangt dieper en staat dus verschoven), ook terwijl Duka zich omdraait, tot hij
  je betrapt. Het doek hangt aan het eind van de toonbank en Duka staat er net voorbij, zoals in zijn oude winkel (Tom, 1-1-2027): meet dat in beeld,
  want de achterwand schuift naar het midden (`kmX`), dus `deur` ligt verder naar links dan je hem ziet. `grijp`: de plekken waar zijn handen bij iets op het schap komen; daar loopt hij heen voor `schap` (`dukaSchap`). Verschuif je
  het schap (`op: 2`), reken `grijp` dan opnieuw uit; de proefrit (`--deel ritme`) kijkt het na.
- **De deuropening met het doek** (`deur_adire`, `deur_olijf`, `boog_rood`, `boog_olijf` in `deuren.webp`, `tools/kamer_deur_bak.py`) is een gat in een dikke muur: je ziet
  de dag, de latei is in het leem gemetseld en om de rand is het leem afgebrokkeld tot op de baksteen. Alles komt uit de gevel van Ishmul en de oude winkel. Nooit een
  lijst van planken op de muur en geen slagschaduw erachter (`kmSpul` slaat `deur_` en `boog_` over): dan lijkt hij erop geplakt (Tom, 1-1-2027). Kofara heeft een eigen kleur
  (`_o`), de hut dezelfde gladde boogrand als zijn houten deur.
- **winkel.vrij**: de toonbank staat achter de looplijn (`bank_l` op s 2,5), Amir loopt er voorlangs en er is geen geheime achterkamer. Alleen in De kloof (`kloof_winkel`, `notities/kloof.md`). E werkt over de hele toonbank.
- **ladder.wandX**: een ladder in een deur in de achterwand; de E staat dan boven die deur. **rechts.kloof**: de deur buiten is die van De kloof.
- Dingen van een enkele winkel staan op een eigen plaat in `KAMER.eigenPlaten`, die alleen laadt als een kamer van het level zo'n ding heeft (`kamerEigen`).
- **shani** `{ X, flip }`: de plek van Bibi Shani. Elk bezoek heeft ze een nieuwe voorraad.
- **terug** `{ X, naar, in }`: het doek in de achterkamer. **vol**: in een hut loop je tot in beide bogen. **dichtLinks**: de linkerboog van een
  ronde hut is dicht; de achterkamer van Duka heeft zo maar een deur (Tom, 30-12-2026).
- **hutNr** bij `hut`: de hoeveelste hut van die soort in `props` (vanaf 0), als er meer staan.
- **stijl** `'kofara'`: oker leem, eigen platen (`kofara_*.webp`) en de `_o`-versie van een ding als die er is (`kmKof`, `kmPlaat`, `kmSoort`).
- **plat** (0,34): hoe plat de zijmuur ligt (`kmXvol`, `kmZij`), zodat je naast het kozijn alleen een randje deur ziet. **vloer**: er hoort een onderkant bij (zie "De grond onder de vloer"). **lift**: zoveel hoger dan de gewone stadskamer, in kamerpixels (zie "Hoe hoog").
  **verdieping**: er is geen grond onder deze kamer.
- **licht** `'straat'` of `'hof'`: het licht van buiten (`KM_BUITEN`). Sinds 2-1-2027 is dat altijd dat van overdag (`KM_ALTIJD_DAG`, Tom, voorlopig);
  alleen wat je door de open deur ziet (`kmBuiten(true)`) volgt `SCENES[level.lagen].nacht` nog. Op `false` volgt de hele kamer de tijd weer.
- **rechts.deur** `'hout'` of `'doek'`: dezelfde deur als buiten. Hij is dicht, gaat vanzelf open als Amir er vlak bij is (`KW.deurBij`) en valt
  achter hem dicht (`kwNu.deur`). Je loopt er vanzelf doorheen, en E werkt ook (`kamerEBij`). In de opening een onscherpe gevel en licht (`kmDoorkijk`), geen herkenbaar plaatje. **rechts.v**: de verdieping buiten.
- **rechts.zij** (de koepelhutten): de deur zit in een recht stuk leem aan de zijkant, zoals bij Duka in Ishmul (Tom, 2-1-2027), niet meer in de boog van de
  achterwand; die gaat dicht met leem. `KAMER.hutZij` zegt waar hij staat (X 334) en hoe plat de zijmuur ligt, `kamerDeurX` geeft voor elke kamer de X van de
  deur rechts, en `kamerG.plat` zet de platte zijmuur alleen tijdens `kmHutDeur` aan. Amir loopt er rechtdoor doorheen, hij stapt niet de diepte in. De plaat
  `hut_zijdeur.webp` komt uit `tools/kamer_hutdeur_bak.py`. Hang links van X 345 niets dat in het leem valt (de schedel van Duka hangt op 340).
- **trap** `{ X0, X1, d, naar }` omhoog, `{ neer: true, X0, X1, uit, d, naar }` omlaag, met een ding `trap: true` als wang ervoor. Zie hieronder.
- `kisten: [{ kamer, X, goud }]` zet een kist in een kamer; `kamerKisten` rekent de plek uit.
- Bij een ding: `toon` verdwijnt als de winkel opengaat (niet meer gebruikt: laat de plek van het uitstalrek leeg, met de mat eronder, Tom 30-12-2026), `balie` hoort bij de toonbank, `vlak` heeft geen schaduw, `kort` geen lange schaduw,
  `hh` is een eigen hoogte, `hoog` een raam zonder eigen zonnebundel (`kmZon` is achttien lagen per raam, dus duur).
- Op het level: `lichtKnop: true` toont de knop dag, avond en nacht. Een gevel met `oker: true` is een huis van Kofara (`stadGevelOker`).

**Alle winkels op een rij** staan in `STAD_28`: dezelfde kamers uit `STAD_23`, alleen met andere deuren buiten (`plek`). Pas een kamer aan in `STAD_23`.

In Stad 28 staat `dukaOefen`: een knikkerzak met `'achter'`, `'schap'` (de schijnbeweging) of iets anders (zijn gewone keuze). Zo kun je het sluipen
steeds weer oefenen; de tijden zelf zijn gelijk aan elke andere winkel.

**De geheime kamer.** De toonbank staat vlak voor de looplaag en houdt Amir tegen (`kwLinks`). Springt hij er vlak naast omhoog terwijl Duka met
zijn rug naar hem toe staat, dan komt hij erachter neer en wordt de toonbank doorzichtig. Bij het doek brengt E hem naar de achterkamer met de
kist. Ziet Duka hem, dan gooit hij hem eruit.

**Kopen.** De uitstalplek, de bordjes en de prijzen zijn even groot als in de oude winkel (`kamerAchter` geeft `wkkTeken` de gewone maat van Amir); alleen de voet
staat op de diepte van de wand (`KW.stand`). Verklein ze niet met de diepte: dat scheelde 17% en Tom zag het meteen (2-1-2027). Nakijken: `tools/winkel_koop_test.js`.

**Een winkel los van de map** (Five Lives: geen Water Court, Dye Court of markt). De deur gaat daar nergens heen en vraagt of je Ready bent (`kwKlaarDeur`, `KW.deurKlaar`,
`wkDeurIn`): loop je de opening in, dan blijft Amir staan en staat "Ready to leave? E" er vanzelf.

**Het opstapje** onderaan (Tom, 1-1-2027; eerst twee platte treden): `trap.stap` `{ l, h }` is waar het begint en hoe hoog hij erop staat (Amir). Je springt erop
(`kwTrapIn`) en loopt dan door. De voorkant van het opstapje en de zijkant van de trap zijn een stuk leem dat vloeiend omhoog loopt (`trap_hoog`, `trap: true`, gaat voor hem langs);
`opstapje` is alleen het blad erachter, zonder `trap`, zodat je zijn voeten ziet. De trap loopt 33 graden (Tom vond 45 te steil), daarvoor is deze kamer 1120 breed. Verander je `trap` van
`duka_kofara`, zet dan dezelfde maten in `TRAP` van `tools/kamer_grond_bak.py` en bak opnieuw: het script drukt de rijen en de X voor de kamer af.

**De trap in Kofara** (`kwTrapStap`, `kwTrapZet`, `kwNu.trap`, `kwNu.rise`). Lopen gaat er voorlangs. Een sprong bij de onderste tree (boven: bij
het muurtje) zet Amir erop, daarna loopt hij gewoon door naar de andere kamer; een E is niet nodig. Hij komt daar in beeld aan
(`KW.trapAan`) en blijft op zijn tree staan zolang de pijl nog ingedrukt is (`kwNu.vers`), anders ging hij meteen weer terug.
Sta je dichtbij, dan wijst een klein pijltje de toets aan: beneden recht omhoog, boven recht omlaag (`kwTrapWijsTeken`, `KW.trapWijs`; zo groot als in The Raid).
Boven werkt pijl omlaag overal waar je de pijl ziet: Amir loopt zelf om het muurtje de trap af (`kwTrapNeerToets`, `kwTrapAfKant`, `kwNu.af`); lopen of springen breekt het af.
De pijl heeft de kleur die hij 's avonds in Ndarakwe op het scherm heeft en komt na het licht (`PIJL_NA`, `pijlNaLicht`, `pijlNaTeken`), anders maakt de winkel hem dof.

**Een wereld met Ishmul** (Tom, 30-12-2026). De muren krijgen de warme leemkleur van de stad (`KW.muur`) en plekken blote baksteen uit
`gevel.png` (`steen1` tot `steen5`). Een nieuw stuk kies je uit wat er al is, en je legt de kamer naast Ishmul voor hij af is.

De spullen staan in een eigen atlas (`v: 'winkel'` in `KAMER_SPUL`), die alleen laadt in een level met een winkelkamer (`kamerHeeftWinkel`).
`python3 tools/kamer_winkel_bak.py` bakt hem uit bestaande plaatjes en drukt de rijen af; daarna `gen-offline-manifest.py`. De deur, het
speerrek, de luifel en alles van Kofara zitten in `winkel2.webp` en `kofara_*.webp`, met `tools/kamer_winkel2_bak.py`.

**Nakijken:** `node tools/kamerwinkel_test.js --deel deuren` (of `uit`, `ritme`, `sluip`, `betrapt`, `trap`, `licht`), met `--shots map` voor beelden `--mwenge` met de fakkel en `--rij` in Stad 28. De delen
kunnen naast elkaar en duren elk ongeveer een minuut; `node tools/test.js kamers` doet dat.

**Hoe hoog** (`lift`, `kmLift`). Tom (1-1-2027): op gewone hoogte (2,35 Amir) kwamen de winkels bekrompen over. Met `lift: 200` zijn de stadswinkels en hun achterkamers
3,26 Amir hoog, zo hoog als een huis met twee verdiepingen buiten; de breedte blijft gelijk, behalve in `duka_kofara`. Achterwand, zijmuur, palen, balk en dak rekken mee, een hanglamp
krijgt een langere ketting (`kmZak`). Wat aan de balk hangt (`touw_v`) gaat niet mee: daarom is dat uit deze kamers. De hutten waren al 4 Amir.

**Hoe dichtbij** (`zoom`, `binnenZoom`). Tom (1-1-2027) vond de zoom van de oude platte winkel veel beter: Amir en Duka groter, het beeld vol en geen zwart boven het
dak. De winkels en hun achterkamers hebben daarom `zoom: 1.19`, zoveel dichterbij dan buiten. De zoom wisselt met de kamer, dus midden in de fade, als het beeld zwart is.
Een kamer zonder `zoom` blijft gelijk aan buiten.

**De grond onder de vloer** (`kmGrond`, `kmGrondNaam`, `kmVloerRand`, `KMG`). Tom vond balken als onderkant "echt heel lelijk" en koos de grond van buiten: de lagen van de
straat in Ishmul (`grond_stad`) en Kofara (`grond_kofara`), de klei met botten in een hut (`grond_savanne`). Hij houdt op bij de muren en brokkelt af in het zwart. Een
verdieping (Bibi Shani in Kofara) heeft een lemen vloer met baksteen in de doorsnede. Een level laadt alleen de grond die het nodig heeft (`kamerGronden`); `kmGrond` bakt
hem een keer per soort en breedte. De platen, de trap en het opstapje: `python3 tools/kamer_grond_bak.py`, uit bestaande beelden.

## De kamers vooraf klaar

`KMV`, `kmvStap`, `kmvStuk`, `kmvPlaat`, `kmvLijst`, `kmvUit`

Tekende een winkel rechtstreeks uit de grote atlassen (`winkel.webp`, `winkel2.webp`, `spul.webp`), dan maakte de browser die bij bijna elk bezoek opnieuw
klaar: in de testlog van 1-1-2027 stond het spel bij elke winkel van Duka een keer 0,6 tot 1,3 s stil. Nu krijgt elk spul dat in een kamer staat een eigen
doekje (`kmvStuk`, ook de donkere en de lichte kant) en elke plaat een doek (`kmvPlaat`).

- `kmvStap` loopt elk beeld in `loop`: hij bakt een paar doeken per beeld (`KMV.bak`) zodra het plaatje is uitgepakt, en houdt ze daarna warm door er elk
  beeld een paar (`KMV.warm`) in een hoekje van een pixel te tekenen, voor de rest van het beeld. Alleen buiten een gevecht (naar de winkel, winkel,
  wachten) en niet als je al binnen bent.
- **Een nieuw stuk of een nieuwe plaat hoeft niets extra's**: `kmvLijst` leest de kamers van het level zelf. Teken je iets in een kamer buiten `kmSpul` om,
  haal het dan met `kmvStuk(plaatje, stuk, kleur)` op en niet met een losse `drawImage` uit de atlas, en zet het zo nodig in `kmvLijst`.
- `kamerZet` zet `imageSmoothingQuality` op `medium`: een verkleind doekje oogt anders korreliger dan een verkleind plaatje.

Gemeten zonder videokaart, eerste beeld bij Duka na ronde 3 en 6: Kofara 583 en 376 ms naar 118 en 89, Ishmul 729 en 378 naar 188 en 51, The Raid 616 en
410 naar 127 en 57. Hoogstens 0,7% van de pixels verschilt meetbaar (meer dan 8 van de 255).

**Nakijken:** `node tools/kamer_klaar_test.js` (Kofara), of met `--kaart ishmul` of `--kaart raid`.

## Een gesloten ruimte houdt alles binnen

`RUIMTE`, `ruimteDicht`, `ruimteOpen`, `ruimteDeur`, `ruimteMuren`

Tom (30-12-2026): een vlam, speer, grondklap of voet mag nooit door de muur van een gesloten kamer te zien zijn. In de hoofdlus staan Amir, zijn wapen, de
vijanden en alle effecten daarom tussen `ruimteDicht` en `ruimteOpen`: alles daartussen wordt afgeknipt op de muur ter hoogte van de looplijn. Een nieuw
effect hoeft dus niets te weten van kamers, zolang het daartussen getekend wordt. Alleen de balkjes en teksten boven zijn hoofd komen erna.

- **Stadskamer**: de eindmuren. Door een doorgang, of een deur die open staat (`kwNu.deur`), gaat het verder tot aan de latei; valt de deur dicht, dan stopt het bij de deur.
- **Hut**: niets nodig, de doorgesneden voorrand (`kmSnede`) staat voor alles.
- **Kelder van de Verfhof** (`VKELDER.l`, `r`) en **geheime ruimte van de haven** (`HAVEN.geheim.kamer`). Daar begint het knippen pas na de mensen buiten, en een
  teamgenoot valt erbuiten, want die zie je vanuit die ruimte nog. Een nieuwe gesloten ruimte komt als extra tak in `ruimteDicht`.
  De schuilplaats in de haven volgt de grillige geschilderde rand (`hvBak.rand`, gezet in `hvGBak`). Hij ligt echt achter de muur, onder de steiger, dus
  daar werkt het ook andersom: wie buiten staat, ziet niets van wat er op zijn vloer nog brandt of ligt (`langs` in `ruimteDicht`, `RUIMTE.diep`). In Co-op
  geldt dat ook voor de straal en de klappen van een teamgenoot die erin zit (`hvGAnderWeg`), en voor alles wat hem verder kan verraden: `haven.md`, "Het geheim". Test met twee spelers: `node tools/mptest.js --schuil --spelers 2`.
- **Een geworpen speer** (`ruimteMuren`, in `javUpdate`) stopt bij dezelfde muur. Bij een doorgang of tegen de toonbank van Duka valt hij ervoor op de vloer. Eerst vloog hij achter
  de toonbank, waar je niet bij kunt.

**Nakijken:** `node tools/ruimte_test.js` (delen `kamers`, `speer`, `geheim`, `kelder`; `--shots map`). Hij vult de effectenlaag met magenta: wat er dan voorbij de muur nog
magenta is, kan een effect daar laten zien.

## De platen

`python3 tools/kamer_bak.py <map met bronnen>` bakt `design/kamer/*.webp` en drukt `KAMER_SPUL` af. De bronnen zijn nu schermopnames van
Grok. **Bij een definitieve versie eerst de originelen in volle kwaliteit downloaden** naar `design/kamer/bron/` (Tom, 22-12-2026), dan opnieuw bakken:

| bron | Grok-ID |
| --- | --- |
| wand | 5ddfa900-4012-494c-be92-660a59cc235f |
| balk | 14418cec-d5f0-40ce-866e-640cdf6b6802 |
| raam (vier losse stukken) | b8d4c191-26d9-476f-b973-2cb6e4ab192f |
| deur (open) | f44254d4-b784-492a-863b-c36280b9a6a6 |
| muur (voorste stuk, deur dicht) | 0d4999c4-8e48-4e80-8a66-fd4d87f9872c |
| hang (lamp, lap, kruiden) | 3c3663fa-0dbb-46a8-b774-d722b0bfbb1b |
| kleurref (de vorige achterwand) | 27aa3335-f12b-4aa0-8f04-4ccb519e540c |
| koepel | a6049196-037a-4677-b0d8-b798c5d936c8 |
| rond | 2230a4c8-eecc-4a8c-9962-6f033b316519 |
| snede_koepel | b5f06daa-c785-4e32-949c-b9dabdf94c00 |
| snede_rond | 39b10ef4-461a-463a-bbc1-7ba1fe05641e |
| hoog_onder | 5ad41a40-c66c-4dde-92bd-2b4fd9d9f11b |
| hoog_boven | 20006332-332b-49d5-8a84-13bef7114c27 |
| snede_hoog_onder | 12f50e07-730f-4de5-9749-c0bab5b2f550 |

De meubels en spullen komen uit `design/stad/binnen/`, `design/stad/gordijn/` en `design/shani/werkplek/`.

## Nog niet

- De winkels met diepte in Co-op, op Ishmul, Kofara en The Raid; ze staan alleen in Stad 23.
- De trap in Ishmul en The Raid: die winkels hebben een verdieping. Alleen Kofara heeft er twee.
- De hoge koepelhut in de Maker.
- De sandbox kent `kamer` niet. De Maker wel: zie "Kamers met diepte" in `notities/maker.md`.
