# Grondsoort per plek: stroken straat of rots in de bodem

`GRONDSOORT`, `grondSoort`, `grondStroken`, `grondTegelVan`, `grondTegelRij`, `grondStrokenTeken`, `leesGrondSoort`

Stap 2 van `notities/plan-stad-maker.md`. Een level kan de bodem per strook een andere
soort geven dan de rest:

```
grondSoort: [{van, tot, soort}]      soort 'savanne', 'rots', 'straat', 'plein' of 'regenwoud'
```

`van` is de startkant (minst negatief), `tot` verderop, zoals bij `sneeuw`; de code
normaliseert zelf, dus omgekeerd mag ook. Geen bestaand level heeft het veld; de Maker
nieuwstijl schrijft het uit de terreincellen op de grondlijn, en in de sandbox staan de
knoppen onder Terrein, **Grondsoort** (Strook straat, Strook rots, Weg, `sbGrondSoort`).

## Hoe het tekent

De basis blijft `bodemPic` (de bodem van het level zelf: savanne, de rotsbodem van het
veld `sneeuw`, de wintergrond of de straat van een level met `stad`). Elke strook wordt
daar met zijn eigen tegel overheen getekend; alle grondtegels hebben de maten en rijen
van `EDGE` (savanne `grondrand.png`, rots `grondrand_rots.png` via `loadSneeuw`, straat
`design/stad/straat.png` en plein `design/stad/plein.png` via `stadLaad`), dus het anker en de schaal zijn gelijk.

De grens loopt grillig (`sneeuwJag`, dezelfde jag als de sneeuwgrens) en de tegel loopt
over ongeveer een halve Maker-cel (`GRONDSOORT.rand`, 88 wereld-px) zacht uit in de grond
ernaast: `grondStrokenTeken` tekent per strook twee lagen, eerst een halfdoorzichtige
(`GRONDSOORT.uitAlpha`) tot de buitenrand (strook plus een halve `rand`), daarbinnen de
volle tegel tot de binnenrand (strook min een halve `rand`). Zo mengt de tegel over een
halve cel met de grond eronder, de keuze "zacht: de tegel loopt uit in zand" uit het plan.

De aanroepen:

- **de basisgrond**: in `sceneGrond`, direct na de tegelrij, binnen dezelfde clip die de
  ravijnen eruit knipt (dus een strook stopt netjes bij een gat).
- **een hogere of zwevende savannelaag**: in `savanneLaag`, na de tegelrij en voor het
  sneeuwdek, binnen het laag-silhouet (`terClipPath`); niet op een zwarte laag.
- **de gangvloer**: in `drawHolte` (de vloer-stap), met de tegel in hetzelfde donker als
  de vloer zelf (`holteVloerTegel`, dezelfde verdonkering als `holteSet.vloer`, die nu in
  `holteVloerLaag` staat), binnen de put-clip, zodat een put er ook uit geknipt blijft.

De sneeuwlaag (het veld `sneeuw`) ligt er gewoon overheen, zoals op de gewone bodem.

## Het regenwoud

Soort `regenwoud`: de mosgrond uit `design/regenwoud/grondrand_regenwoud.png` (`rwBodem`, lui geladen). Een biome
naast de savanne mag niet in 88 px omslaan, dus een soort in `GRONDSOORT.breed` loopt veel langer in (regenwoud 520
wereld-px aan elke kant) in `GRONDSOORT.stappen` lagen die elk een eigen, grovere jag hebben en samen gelijk in dekking
oplopen: het mos kruipt in vlekken over het zand. In het uitzicht `regenwoud` (`biome` in SCENES) is de mosgrond de
basis zelf (`bodemPic`), dus daar is een strook `savanne` de weg terug naar het zand. Sandbox: **Strook regenwoud**.

### De onderlaag van het regenwoud

`RW_ONDER`, `rwOnder`, `rwOnderStukken`, `rwOnderTeken`; `design/regenwoud/regenwoud_onder.png` (uit de Grok-plaat
`bron/onder_grok.jpg` met `tools/regenwoud_onder.py`, een edit van `design/stad/straat_onder.png`).

Onder de mosgrond geen egale bruine vlakte maar een tegel humus met een rij mosbrokken, wortels en botjes, getekend met
`straatOnderVul`, net als de onderlaag van de straat: vast aan de wereld, naar onder donkerder. De gekartelde onderrand
van de wand loopt er zacht in over: van bronrij `van` (225) tot `tot` (300) ligt de tegel in `n` stroken met oplopende
dekking over de wand, zoals de uitloop van de straattegel. Alleen waar de mosgrond de basis is (het uitzicht `regenwoud`);
een strook van een andere soort houdt zijn eigen wand. Onder een terras van regenwoudgrond (`savanneLaag`) ligt hij ook,
zonder het bijna-zwart van `SAV_LAAG` en vast aan de gewone grondlijn. Het terras en de grond zijn dan een wand: onder de
wand van het terras loopt de wandband (bronrij `voet` tot `wand`, in de hoogte uitgerekt, zacht over de eigen wand heen) door tot de wand van de grond
(`rwWandTeken`), en die begint onder het terras pas onder de blokjesrand van het loopvlak (`rwVoetTeken`, vanaf `voet`,
zacht tot `voetTot`), met dezelfde overloop in de onderlaag. Een zwever en een strook `regenwoud` in een
savanne-uitzicht hebben hem nog niet.

## De kleigrond van de savanne (savGrond)

Een level met `savGrond: true` (of de sandboxknop **Clay ground**, `sbSavGrond`) krijgt in plaats van `grondrand.png` de
kleigrond: de straattegel van Ishmul omgekleurd naar het gemiddelde van de savannegrond, met bovenin een ronde, brokkelige
kleirand uit Grok (`design/savanne/grond/grond.png`, zelfde maten en looplijn als `EDGE`, onderaan van bronrij 300 tot 335
zacht weg). Daaronder de ondervloer (`onder.png`, 1572x488, naadloos in beide richtingen): `straat_onder.png` in dezelfde
kleur, met zachte lagen (detail en laagcontrast x0,45, de keuze "1" van Tom). Alles in `bodemPic` (na de stad en het
regenwoud, niet in de winter), dus ook een terras met `grond: true`, een zwever en een savanne-opstapje; `grondTegelVan('savanne')`
geeft in zo'n level ook de klei.

Waar: elk echt savannelevel, en King's Arena en The Gates (`startSandbox` zet `sbSavGrond` aan zodra `sbArena` aan is). De
oudere testlevels en de kale sandbox houden de oude grond (besluit van 26-12-2026). In een stad met `stad.onder` (Ishmul, The
Caravan, The Heist) tekent `sceneGrond` een savannestrook met `savGrond` nog een keer over de rand en de onderlaag van de straat
heen (`grondStrokenTeken` met `alleen`), zodat de klei ook haar eigen rand en ondervloer heeft.

Getekend met de functies van de regenwoud-onderlaag: `ondVan(eimg)` geeft `OND_RW` of `OND_SG`, en `rwOnderStukken`,
`rwOnderTeken` en `straatOnderVul` krijgen die mee. Verschillen met het regenwoud (`SG`):

- het donker naar onder is zachter (`SG.donker`: 22% van bronrij 167 tot 1072 onder de looplijn, in plaats van 42% over 250);
- onder een terras of zwever loopt de ondervloer van die laag zelf door (de tegel vast aan zijn eigen looplijn), maar het
  donker begint op dezelfde hoogte als bij de grond ernaast (`sgVer`), zodat de wand even donker is als de grond ervoor;
  geen `rwWandTeken` en `rwVoetTeken`, geen zwart verloop van `SAV_LAAG` en bij een zwever geen doorgetegelde aardrand;
- in de ondervloer liggen losse dingetjes (`sgStrooiTeken`, de haak `na` van `straatOnderVul`): per cel van 150 bronpixels,
  vast aan de wereld en aan de diepte, kiest een hash (`sgHash`) of er iets ligt, wat (`SG.strooi.soorten`: steentje 42%,
  kei 6%, takje 5%, botje 3%), waar, hoe groot en hoe gedraaid; per cel van 1400 een kans van 35% op de grote vondst
  (buffelschedel of ribben). Alleen in het zichtbare stuk, en niet in de bovenste 40 bronrijen van de ondervloer.

De kleur is keuze F van Tom (29-11), stoffig roodbruin: de omgekleurde straat was te fel oranje en de hutten vielen erin
weg. `kleur_f` in het script (licht 0,66, verzadiging 0,55, een vleugje rood) en het loopvlak 14% minder licht. Zo is de grond
donkerder en aardser dan de leem van de hutten, die er nu licht op staan. Vergeleken: A oranje, B gedempt, C roodbruin, D oker,
E donker rood, F stoffig roodbruin, G omber (modderig), H khaki (dood).

De plaatjes bouwt `tools/savanne_grond.py` uit `straat.png`, `straat_onder.png`, `grondrand.png` (de kleur), de Grok-rand in
`design/savanne/grond/bron/rand.png` en de puin-, kei- en botplaatjes (de dingetjes zijn al verzonken en naar de aarde
gekleurd: `strooi_<soort>_<n>.png`). Daarna `gen-offline-manifest.py`. Proefstuk: Test 100: Clay Ground.

### De eindstukken van een terras (SG_KOP)

Een terras van kleigrond eindigt niet in een rechte snede met een golflijntje, maar in een geschilderd eindstuk uit Grok
(29-11, op aanwijzen van Tom: "precies de Grok-kant"). Twee looks, per kant gekozen met een hash op de wereld-x (geen kans in
het spel): **B** gewone klei met worteltjes onder de ronde lip (ongeveer 6 van de 10) en **C** met zandsteenplaten. Allebei de
bovenlaag, de hele zijkant en de voet met puin zoals Grok ze maakte; geen gras, dat zet de maker er los bij (`SG_RAND.gras`
staat op 0). Een eerdere A (een uitgesleten kale wand) is afgekeurd.

- De bron: `design/savanne/grond/kop/bron/grok_B.png` en `grok_C.png`, Grok-edits van een schermafdruk van Test 100 (de
  rechterkant van een terras van 330 hoog), zonder Amir. `tools/savanne_kopkant.py` knipt ze uit tot `kop_B.png` en
  `kop_C.png` in bronpixels van `grond.png`, met de voet als een zachte ellips puin op de lage grond (`VOET`).
- Tekenen (`sgKopKies`, `sgKopTeken` in `savanneLaag`): het eindstuk staat met kolom `kant` op de rand van het terras,
  rij `kruin` op de bovenkant van de tegel en rij `grond` op de kruin van de lage grond. Ongeveer op de hoogte van de
  schildering (`rek`, 0,8 tot 1,25) rekt het mee; hoger of lager blijven de bovenrand (`kop`) en de voet (`voet`) vast en
  herhaalt het middenstuk. Het puin onder de kruin van de grond staat altijd op ware grootte. Links gespiegeld.
- De tegel loopt door tot het eindstuk dekkend is (`dicht`); onder de rand van de grond is de wand de onderlaag van de grond
  zelf (doorlopend, zoals de trede in de stad), en de rand van de lage grond loopt zacht een stukje onder het terras door
  (`sgKopNaad`), zodat er geen haakse hoek is.
- Een zwever en een terras lager dan `min` (een opstapje) houden de getekende rand van `SG_RAND`.

Open: de wand van een ravijn is nog de oude bruine rots; de botten hebben nog de inktrand van de personagestijl (een
eigen set uit Grok zonder lijnen); een grondsoort-strook naar het regenwoud is nog niet bekeken.

### Wat onder de strook ligt (`SG_DEK`, 26-12-2026)

De kleigrond ligt over de straat heen, die er eerst helemaal onder getekend werd: straat, ondervloer, randen, en dan de klei in
een paar lagen. De laatste laag (tegelrij 44 tot 299 en de ondervloer vanaf 337) is dekkend, dus alleen twee smalle banden laten
iets van eronder zien. `sgDekVakken` geeft die banden plus alles buiten de strook, en `sgInVakken` tekent de lagen eronder alleen
daar. Zo tekent hij 0,5 tot 0,8 scherm klei per beeld in plaats van 1,0 tot 1,7 (binnen het knipvak gemeten), en kost de grond
een derde minder tijd, met hetzelfde beeld. Het aantal keer tekenen daalt niet (140 tot 250), de stukken zijn alleen kleiner.

Nakijken: `node tools/kleigrond_gelijk.js` tekent dezelfde plek op de oude en de nieuwe manier en vergelijkt de pixels. Een paar
losse pixelkolommen op de rand van een vak mogen hooguit 8 op 255 schelen (afronding van de browser); meer is FOUT. De lagen in
de middenband helemaal weglaten gaf een echt verschil en zit er daarom niet in.

## Wat de basis houdt

Een zuil, een rijzer (zijn `look`), het overloopje, de schachtkap en het nep-terrein van
een masker tekenen nog met `bodemPic` alleen: daar doet het veld niets. Met `golf`
(golvende rand) doet het veld op de basisgrond ook niets (de golfrand tekent zijn eigen
kruin); geen level combineert ze. Overlappende stroken zijn niet de bedoeling: ze tekenen
over elkaar heen en de halfdoorzichtige randen stapelen; de Maker schrijft ze nooit
overlappend. De donkere massa onder de tegel blijft overal `bodemDonker` (de kleur van de
basis); je ziet daar alleen iets van wie heel diep in een ravijn kijkt.

## De Maker

De terreincel **Grond: straat** (`straat`, letter `A`, groep `terrein/stad`, stand Stad,
naast de leemmuur). Op de grondlijn wordt hij een strook `soort: 'straat'`; rots- en
sneeuwrots-cellen op de grondlijn worden nu stroken `soort: 'rots'` (per plek, zoals je
het schildert) in plaats van de oude `afwerking` die de hele bodem omzette. Een
sneeuwcel (sneeuw of sneeuw op rots) geeft nog steeds een dichte sneeuwlaag over de hele
bodem, nu altijd als `sneeuw: {soort: 'savanne', dek: 1, vol: true}`: de grijze bodem
komt uit de strook, niet meer uit `sneeuw.soort`. Boven de grondlijn telt een straatcel
als savanne (een terras van grond, een zwever); welke tegel zijn bovenkant krijgt bepaalt
de strook op de grondlijn op die x, dus een straatterras hoort op een straatstrook te
staan; `mkControle` meldt een straatcel of leemmuur boven de grondlijn zonder straat op de
grondlijn eronder (LET OP). Een straatcel zet via `mkHeeftStad` (thema stad) ook vanzelf het uitzicht op de
stad. Staat er een stadsstuk in het grid (stap 3), dan schrijft de Maker het veld `stad`, en daarmee is de basis
de straat (`bodemPic`): dan krijgen savanne- en sneeuwcellen op de grondlijn een strook `soort: 'savanne'`, zodat
de bodem blijft zoals je hem schildert. `tools/makertest.js` kijkt het na (het proefgrid heeft een strook straat, en de
controle `stad` een strook rots en straat); `tools/levelcheck.py` keurt een onbekende
soort af (regel `velden`).

## Meetgeschiedenis

- 2026-10: gebouwd (stap 2 van het plan). Nagekeken met schermafdrukken uit de sandbox:
  de strook straat op de vlakke grond met de zachte rand aan beide kanten, de strook rots
  op de bovenkant van een savannelaag, en de strook straat op een gangvloer (donker, met
  de lichtschacht van de ingang ernaast). De gang-overgang (aarde naar steen,
  `holteOvergang`) valt over de onderkant van de straattegel heen, zodat die in het steen
  van de gang uitloopt.

## de grasvloer

`design/savanne/grond/grond_gras.png` (zelfde maat, voorkant en ondervloer als `grond.png`, alleen het loopvlak met kort strogras)
ligt op de kleigrond af en toe tussen de gewone tegel: per blok van drie tegels precies een, welke kiest een hash op de naam van het
level, dus een vast patroon per level dat niet verspringt (`SG_GRAS`, `sgTegel`). Op de grond, op een terras en een zwever van
kleigrond en op een zuil. `sgGras: false` in een level zet het uit. Proefstuk: Test 102.
