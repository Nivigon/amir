# Levelvelden met uitleg

De korte velden staan in `CLAUDE.md`; hier de velden met een langere uitleg.

## veld `grondSoort`

stroken grondsoort in de bodem: `[{van, tot, soort}]`, `soort` `'savanne'`, `'rots'` of `'straat'`. De basis blijft `bodemPic`; elke strook tekent zijn eigen grondtegel eroverheen, met een grillige rand (`sneeuwJag`) die over een halve Maker-cel zacht uitloopt in de grond ernaast, ook op de bovenkant van een hogere of zwevende savannelaag en op de vloer van een gang (daar in het donker van de vloer). De sneeuwlaag (`sneeuw`) ligt er gewoon overheen. De Maker nieuwstijl schrijft dit veld uit de terreincellen op de grondlijn (rots, sneeuw op rots en straat worden stroken); geen bestaand level heeft het. In de sandbox onder Terrein, Grondsoort. Zie `notities/grondsoort.md`

## veld `rugMax`

reserve-speren op de rug: 1 in de hand plus zoveel op de rug, dus `rugMax + 1` worpen voor je melee-loos bent (0 tot 5). Zie "reserve-speren op de rug"; Test 39 is het proefstuk. **De standaard is 1, overal** (`RUG_STANDAARD`): elk level zonder het veld krijgt 1 reserve-speer, tenzij het geen speer heeft (`geenSpeer`); De Valse Koning zet `rugMax: 1` al zelf op elk level. Een level dat zelf `rugMax` zet houdt die, ook 0 (dan staat hij uit; readLevel laat het veld leeg als het er niet is). Ook de sandbox en de arena-modus beginnen met 1 op de rug. Dat zit in `restart`, niet in de leveldefinities

## veld `hpBalk`

`true`: de bandiet, de kooiman, de slangen, de schorpioen, de fosforslang en de hyena (niet de panter en de baviaan) krijgen 3 levens met een health-balkje boven hun hoofd (groen, oranje, rood). Een lijst soorten (`['bandiet','kooiman']`) geeft alleen die soorten de balk en laat de rest in een klap dood gaan. Ook Amir krijgt dan een balkje boven zijn hoofd, en de schildbandiet een volle balk met een houten schildbalk erboven. Zonder veld uit, dus een episode zonder het veld houdt de eigen HP (rule 1); **een nieuw level krijgt `hpBalk: true`** (de Maker zet het zelf, net als `view: 0.8`). Zie "health-balk"; De Valse Koning gebruikt de lijst, Test 39, 45 en 46 `true`

Met `slangEenKlap: true` erbij blijven de slangen (zand, zwart, knock en fosfor) in een klap dood, ook als `hpBalk` `true` is (`SLANG_EEN_KLAP`, in `hpBalkAan`). **Een nieuw level krijgt `slangEenKlap: true`**; Oaktown (makkelijk) heeft het. De Maker laat de slangen al buiten zijn lijst (`MK_HP_SOORTEN`).

## veld `hoogUitzicht`

`true`: gestapelde dikke grondlagen zien er op hoogte hetzelfde uit als de basis. De camera klemt tegen de laag waar je op staat (geen zwarte diepte eronder in beeld, `klimLift` 0 in `updateCamera`), de achtergrond blijft staan (`verPar` in `scene()`, bergen en heuvels zakken niet weg) en een massieve grondlaag krijgt geen donkere onderkant (`SAV_LAAG.hoog`). Per level, dus de bestaande levels veranderen niet

## veld `view`

een getal van 0,5 tot 1: uitgezoomd spelen. Kleiner tekent de hele wereldlaag (en Amir en de vijanden, die zitten in dezelfde zoom-transform) kleiner, zodat je meer wereld vooruit ziet. `viewZoom()` geeft dit terug tijdens het spelen; het loopt door alle tekenlagen en de afsnijdcode (`W / viewZoom()`). De voorgrond staat in schermruimte (buiten de zoom), dus een uitgezoomd level zet die beter uit (`voorgrond: false`). Per level; zonder dit veld zoom 1. **Een nieuw level krijgt standaard `view: 0.8` (laptop): de Maker zet het op elk level, en een met de hand geschreven leveldefinitie hoort het ook te krijgen. Dat is bewust vast en niet adaptief, zodat de uitzoom nooit terugspringt naar 1. De bestaande episodes blijven staan zoals ze zijn (rule 1): verander hun view niet mee.** In de sandbox onder Beeld en geluid, Uitzoomen (`sbView`). Test 25 (0,8) en Test 26 (0,6) zijn de proefstukken

## veld `spawns`

vijanden: `{x, k}` met `k` = `groen`, `zwart`, `knock` (de knockslang: spuwt jade/violet gif dat geen schade doet maar je terugduwt, zie "slangen"), `scorp`, `hyenas`, `panter`, `fosfor`, `bandiet` (met `dolk: true` gooit hij eerst zijn dolk; hij vault standaard over keien, uit met `vault: false`; `vanAchter: true` zet hem even ver aan de andere kant van Amir neer, als daar grond is (de tang van Mwenge 11); `elite: true` is de zwarte garde met het goud accent, uit de elite-set; `neer: true` laat hem van boven de arena in vallen, zie "de bandiet-arena"); `schildman` (de schildbandiet, met `niveau: 'makkelijk'` en `achter`, zie "de schildbandiet"; hij wordt altijd uit lagen getekend, het schild als los plaatje op het lijf, zie "de lagen" in die notitie); `kruisboogbandiet` (met `wijk: false` loopt hij niet achteruit als Amir dichtbij komt, en met `rand: true` loopt hij eerst door tot hij niet verder kan, de rand van zijn blok of terras, een kei of ravijn, en mikt hij pas daar, ook als hij Amir al ziet; zo stapt een schutter uit een poort niet meteen stil voor de opening, Test 53; met `hoorn: true` ontwijkt hij een keer je worp met een rol en blaast hij op zijn schedelhoorn, waarop twee hyena's komen (zie `KRB_HOORN`, Test 57), en met `rap: true` komt hij in looppas het beeld in tot hij Amir ziet; met `inBeeld: true` ziet en beschiet hij Amir pas als hij zelf helemaal in beeld staat (`krbInBeeld`, dezelfde regel als de duo-arena en de hoorn): voor een schutter die zo hoog op een dak staat dat je hem vanaf de straat nooit in beeld krijgt, anders schiet hij vanuit het onzichtbare (Stad 4; `levelcheck.py` meldt zo'n schutter zonder de vlag onder `schutter buiten beeld`); in de sandbox de knop **Schiet in beeld**); een panter met `over: true` mag over keien en ravijnen (zie regel 7); `klim: true` (slang of fosforslang treden op en af) staat in geen level meer aan, alleen nog in de sandbox (zie "vijanden gaan niet over treden"). Met `boven: true` zet hij op een zwevende savannelaag of een verhoogd terras in plaats van op de grond eronder (`bovenVloer`, Honingjacht 3); de Maker zet dat zelf op een vijand die je boven de grondlijn op een laag tekent. In een stadlevel zet `dak` een bandiet of schildbandiet op een galerij of dak (`stadDakPlek`): een getal is de hoogte (`dak: 401`, de galerij van de eerste verdieping), `true` het hoogste; zijn x schuift binnen de rand van het dichtstbijzijnde, want de galerijen en daken schalen mee met het scherm (Stad 1, zie `notities/stad.md`)


Met de sluipaanval (`sneak: true`, zie `notities/sneak.md`) heeft elke mens-vijand (bandiet, schildbandiet, kooiman, kruisboogbandiet, zweepman) drie vlaggen voor zijn rust: `rug: true` (hij staat met zijn rug naar de kant waar Amir vandaan komt), `draai: n` (in rust draait hij zich om de `n` seconden om, met wat speling) en `pat: true` (alleen de bandiet: hij loopt in rust heen en weer om zijn plek). Zonder vlag staat hij met zijn gezicht naar Amir, zoals altijd.
## veld `bandietGolf`

een oplopende golf bandieten: `{van, tot, ramp, max, dolk}` (zie "de bandiet"). Telkens komt er een bandiet bij, net buiten beeld, om en om links en rechts, met een interval dat van `van` naar `tot` seconden krimpt over `ramp` seconden, en hoogstens `max` tegelijk in leven; met `dolk: true` gooien ze allemaal eerst hun dolk. Een level met dit veld stuurt geen vrije slangen, ook met lege `spawns`. Test 29 is het proefstuk, Test 30 dat met de dolk

## veld `duel`

per kooiman-spawn: `{x, k: 'kooiman', duel}`. Telt sinds 20-12-2026 alleen nog met `kapot: false` (de oude kooiman, zie hieronder). Standaard aan (`s.duel !== false` in `readLevel`): de kooiman is het geënsceneerde 1-op-1 duel op open vlakte (zie de kop "de duel-variant" in de code, `KOOI_DUEL`). Met `duel: false` is het de gewone kooiman (de smash en het herstel); `syncLevel` bewaart alleen dat bewust uitzetten. Test 37 zet het overal uit en is de niet-duel referentie, Test 38 en 39 hebben `duel: true` (mag blijven staan, is nu de standaard). De sandbox-knop **Duel aan/uit** (`sbKooiDuel`) kiest los daarvan wat een neergezette kooiman wordt en begint op uit. **De entree en het gevecht**: hij komt op met de dichte kooi áchter zich (`drag`, slepen). Zodra hij **half** in beeld is bevriest alles (`kooiVries`, `kooiHalfInBeeld`) en sleept hij tijdens die freeze nog door tot hij **volledig** in beeld staat (`kooiVriesStap`, de `drag`-tak), waarna hij stampt en de kooi opengaat (`stomp` → `hatch` met de vogel → `stomp_out`). Vanaf dan is zijn loop en nadering **`duw`**: hij duwt de nu lege kooi voor zich uit als schild (28 frames, `enemies/kooiman/duw/`, alleen de man; de kooi is een losse laag `enemies/kooiman/kooi/kooi.png` die in de tekenlus over de man komt, uitgelijnd met `KOOI_DUW_KOOI`). Hij is **alleen in zijn herstel raakbaar** (`kooiRaakbaar` = `kooiOpen`, het herstel na de smash; de oude `struggle`-worstel is er niet meer tussengeschoven). Daarbuiten dekt de kooi hem: een stoot of lage zwaai klinkt af (`kooiAfweerTik`, een clang), en een worp slaat hij neer (zit hij midden in de smash, dan versnelt die; de speer stuitert een klein stukje vóór hem neer, `kooiKaatsSpeer`). De **parry-animatie** (`parry`-set) blijft als asset en in de sandbox, maar is niet meer zijn gevechtsverdediging. Het raam maak je door een slag uit te lokken en in zijn herstel te raken. In de sandbox staat de duw-lus onder Zijn animaties, **Duwen** (`data-kooianim="duw"`). Dit alles geldt alleen voor de duel-kooiman; de gewone kooiman (`duel: false`) houdt `drag` en zijn eigen herstelvenster

## veld `kapot`

per kooiman-spawn. **Sinds 20-12-2026 de standaard** (Tom: de kooiman van Test 109 is de kooiman, ook in The Clay City en Co-op): zonder veld is elke kooiman het duel zonder de stamp en de vogel, en zijn kooi kan breken: de eerste treffer kost hem zijn kooi, daarna loopt hij weg, staat paraat en fluit bandieten erbij. `kooiKapotSp(sp)` beslist; `readLevel` bewaart alleen `kapot: false`. Met `kapot: false` is hij de oude kooiman, en dan tellen `duel` en `vogel` weer (Test 37, de Maker-varianten Smash en Vogel). `kapot: true` mag blijven staan (Test 109). Zie notities/kooiman-bang.md. Samen met het levelveld `brekerKeuze` (op het keuzescherm met of zonder schildbreker).

## veld `terraces`

terrassen om op te klimmen: `{r, l, h}` (rechterrand, linkerrand, hoogte); met een negatieve `h` een trede in een gang, en met `grond: true` geen rots maar een hogere savannelaag (zie hieronder). Met `af: true` stopt de steen van een rots-mesa op de grondlijn in plaats van door de savanne heen het donker in te lopen (de Maker zet dat op zijn muur/rots-mesa's; bestaande levels hebben het niet en veranderen niet)

## veld `zegels`

zegels plat in de grond: `{x, ravijn, sluit, breed, muur, speerval, teken, vijand, plafond, rijs, speer}`; `teken` is een sleutel uit `ZEGEL_TEKENS` (standaard `rune`, met `vijand` `teken2`; zie `notities/zegeltekens.md`), en met `vijand: true` zet ook een vijand hem aan: een `ravijn` op de x van het zegel zelf is dan een val (en geen FOUT in `levelcheck.py`); erop stappen zet hem aan of uit, en met `ravijn` scheurt de grond daar open als hij aangaat, `breed` breed (standaard 277). Met `sluit` gaat het open ravijn op die x juist weer dicht (staat er niets open, dan blijft hij donker). Met `muur: true` opent hij de rotswand van het level (`zegelMuur`); de rune op de wand werkt daarnaast gewoon. Met `speerval` (een x) schiet hij de speer in die rotswand los; zit die niet in de wand, dan blijft hij donker. Met `naTakelVal: true` is hij verborgen tot een takel-brug met snijdbare touwen het ravijn in valt (zie "takelwiel met plateau"); dan verschijnt hij en dicht hij met `rijs` het te brede gat

Met `onzichtbaar: true` is er niets van het zegel te zien tot iemand erop stapt; dan gaat hij meteen aan en verschijnt hij (zie "onzichtbaar zegel" in `notities/zegel.md`). Met `verstop` ligt het zegel onder het zand, heel licht zichtbaar, en werkt het pas als de lage zwaai het blootveegt; de keuze is `gleuf` (`kuil`, `stenen`, `hout`, `kiezels` en `ribbels` zijn proeven). `veeg` zegt hoe het zand eraf gaat: `zweep`, `stof`, `waaier`, `golf`, `wolk`, `zucht`, `omhoog`, `wervel`, `barst` of `licht` (zonder `veeg` de standaard: `wolk`, traag en middel, `veegDuur` 1,8 en `veegMaat` 1,6; `verstop: true` is de gleuf). `veegDuur` (seconden) maakt het wegslaan trager of sneller, `veegMaat` het stof groter. `vloer` (`savanne`, `gang`, `zwart`, `sneeuw` of `rots`) kiest de kleur van het zand zelf; zonder dat veld volgt hij de vloer (zie "verstopt zegel" en "de standaard, de Maker en de vloer" in `notities/zegel.md`). Met `dak: true` ligt een zegel boven een gang op de savanne erboven in plaats van op de gang-bodem (de Level Maker zet dat zelf bij een zegel op de grondlijn).

## veld `pijlen`

Rode pijlen in de lucht die iets aanwijzen: `[{x, t}]`, `x` waar hij naar wijst, `t` (mag weg) een naam erboven. Alleen voor testlevels, om iets te vinden dat juist moeilijk te zien is (Test 47).

## veld `takel`

een takelwiel met een hangend plateau: `{x, px, breed, laag, hoog, stappen, beginLaag, lift, takelaar, passagiers, takelaarZij, touwSnijbaar, stam, stamZij, stamH, stamBot}`, `x` het wiel op de grond, `px` het midden van het plateau (standaard `x - 520`), `laag` en `hoog` de twee hoogtes in sprite-eenheden boven de grondlijn (mogen negatief zijn, dan hangt het dek in een ravijn), `stappen` het aantal slagen ertussen (standaard 6), `beginLaag: true` begint laag (anders hoog). Met `stam: true` krijgt het de draagpaal met het mini-tandwiel in plaats van de twee plateau-touwen (de Maker zet dit standaard), `stamZij` (1 rechts, -1 links) is de kant van de paal los van het wiel, `stamH` is de paalhoogte in sprite-eenheden boven de grond (zonder dit veld net boven de hoogste plateaustand), en `stamBot` de voet van de paal (zonder dit veld rust hij op de vloer eronder); zie "takelwiel met plateau". Met `takelaar: true` zet een bandiet bij het wiel die het rad slaat (en boven zelf oversteekt), en `passagiers: n` zet n bandieten op het dek die meerijden en er boven afstormen; `passagierRollen` is een lijst per passagier (`'hurk'` gehurkt en springt op bij de brug, `'dolk'` gooit direct, `'ren'` rent in), `takelaarZij` verschuift de takelaar t.o.v. het wiel (standaard -170), en `elite: true` zet de takelaar en de passagiers in de elite-set (de garde). Met `touwSnijbaar: true` zijn de twee brugtouwen met een geworpen speer door te snijden: de brug kantelt en stort met de passagiers het ravijn in (zie "takelwiel met plateau"). Sla het rad met je speer: elke slag draait een kwartslag en zet het plateau een stap; aan de uiteindes draait de richting om. Het plateau draagt en veert (zie "takelwiel met plateau"). Met `lift: true` is het een lift: twee wielen (een naast het plateau onder, een naast het plateau boven) en een keer raken takelt het plateau in een keer helemaal omhoog (onderste wiel) of omlaag (bovenste wiel), in plaats van stap voor stap; opt-in, dus Test 32 tot 34 blijven het stap-rad. Met `galerij` (een index in `stad.galerijen`) voegt het plateau zich in de stad naar het eind van die galerij, op elk scherm; `hoog` en `stamZij` komen dan uit de galerij (zie "Lift bij een galerij" in `notities/stad.md`)

Met `touwBalk: true` (naast `stam`) lopen de drijftouwen van de wielen niet naar boven uit beeld maar kort en recht naar
een scharniertje op de paal (Test 101).

Een wiel in `wielen` kan `s` hebben (de grootte, 1 is `TAKEL.wielH`; de raakschijf groeit mee) en `grot: true`: dan staat
het in de inham (`inham`) en loopt zijn drijftouw recht omhoog het kleiplafond in, met een ijzeren oog, en komt het bij de
paal weer uit de wand, `TAKEL.grotUit` boven de onderkant van de overkapping. Een `absH` onder de grondlijn laat het wiel
zakken: wat onder de grond zit tekent niet, behalve in de put. Met `bak` (naast `grot`) ligt er een diepe put met water
in de vloer, van het diepe eind van de inham tot `bak` rechts van het wiel: het water staat `TAKEL.putWater` onder de vloer
en de put loopt `TAKEL.putDiep` diep door; het wiel staat er half in (`takelPut`, `takelPutAchter`, `takelPutVoor`, alleen
beeld). Zet er een onzichtbare zwever (`look: 'geen'`, `onder: 0`) op de rand van de put, dan loop je het water niet in en raak
je het alleen (Test 101).
Het water van een put kan per wiel (`water`, Amir onder de vloer, zonder dit veld `TAKEL.putWater`); het water is donker,
je ziet het rad er niet doorheen. Het grotwiel tekent met `TAKEL.grotLicht` (donkerder, buiten het fakkellicht). Een inham met
`open: true` buigt aan het diepe eind niet rond naar de vloer: het licht zakt over de laatste `INHAM.donkerOpen` weg in het
zwart, zodat de grot verder lijkt te gaan (Test 101, het grote rad in de put aan het eind van de grot).
Het grotwiel tekent niet de takelframes maar het massieve waterrad uit Grok (`design/savanne/takel/waterrad.png`, bron
`bron/waterrad_bron.jpg`, Grok 036fba5b: ijzeren banden, schoepen, een kettingtrommel), een plaat die om zijn as draait
(`TAKEL.grotSrc`, doorsnede `TAKEL.grotRad` van `wielH * s`, trager dan het takelwiel met `TAKEL.grotDraai`), lui geladen in
`takelGrotRad`. Het rad is de vrachtlift van de smokkelaars: zijn touw loopt van de bovenkant van de trommel schuin naar
een oog in het plafond (`TAKEL.grotTrommel`, `TAKEL.grotOog`), zodat je ziet dat het opwindt. Met `hendel` (een x op de vloer)
raak je niet het rad maar een hendel die de rem lost of zet (`takelHendelTeken`, `TAKEL.hendel`, nog in code getekend), met
een rembalk naar het rad; met `eiland: {r, l}` staat die hendel op een eilandje van klei in de put, met een houten bruggetje
vanaf de rand (`takelEilandTeken`): het eiland is de gewone vloer (de put laat dat stuk open), het bruggetje is een plaat uit Grok
(`design/savanne/takel/brug.png`, Grok 059a7a5d), gemaakt als edit van een ingame schermafdruk van het gat, zodat hij precies
tussen de randen past; `TAKEL.brug` zegt hoe breed het gat in de plaat is, zodat hij meeschaalt. Hij tekent voor het water, dus de
palen staan erin. Zet de onzichtbare muur dan aan de linkerkant van het eiland (Test 101).

## veld `inham`

een uitgeholde gang onder een zwever, in zijaanzicht zonder perspectief: `{r, l, hR, hL, onder, gat, seed}`. `r` is de
open kant (meestal de rechterkant van de zwever, waar de takel staat), `l` het diepe eind (tegen het plateau). Achter de
gang de vlakke grotachterwand van De Holle Berg (`design/savanne/grot/achterwand.jpg`, Grok 208cbbc4), naar het diepe
eind bijna zwart, met daar een klein donker gat (`gat` vanaf `l`). Onder de zwever hangt een grillig plafond van klei
(de ondervloer van de kleigrond, donker) dat van `hR` naar `hL` zakt, met bulten en hangende brokken uit `seed`, een
donkere naad naar de rots, schaduw op de wand en worteltjes. Het is decor: de botsing is de zwever, dus zet daar dezelfde
`onder` en houd `hL` boven een Amir. `inhamAchter` tekent voor de terrassen, `inhamNa` erna. Vroeger stond de gang onder water: op de wand een lichte
waterlijn (`INHAM.waterlijn`, deel van `hL`) met daaronder wat donkerder, natte strepen van het plafond (`INHAM.strepen`) en
druppels die uit het plafond vallen met een kringetje op de vloer (`INHAM.druppels`, `INHAM.druppelT`). Proefstuk Test 101.

## veld `maskers`

geverfde stukken die een deel van het level verbergen: `{id, look, vakken: [{l, r, onder, boven}]}` (of ouder: één rechthoek `{id, l, r, boven, onder, look}`), `l`/`r` in wereld-x, `onder`/`boven` in sprite-eenheden, `look` de textuur (`'grot'` de ondergrondse rotswand, `'rots'`, `'savanne'`, `'zwart'`, of `'onzichtbaar'`: dan tekent het masker niets en zie je gewoon wat erachter ligt, alleen de inhoud is weg tot het onthuld is), `id` de naam (bv. `Verborgen1`) waar een actie (`{soort: 'masker', masker: id}`, zoals het tandwiel) naar wijst. Het houdt niemand tegen: je loopt erin en het valt stil weg (eenmaal gezien voorgoed weg). Een zegel of rune onthult het via het koppelsysteem, met beven en het ravijn-geluid. De vijanden binnen de geverfde cellen zijn bevroren tot het weg is, en een zegel of rune die erbinnen ligt is onzichtbaar en niet te activeren tot het weg is. Je verft het in de nieuwe Maker (categorie Verbergen); zie "masker"

## veld `zakplafond`

stukken rots die zakken: `{r, l, rust, dicht, v, schok, duw}`, `rust` en `dicht` de ruimte eronder in sprite-eenheden boven de vloer, `v` eenheden per seconde, `schok` de klap waarmee hij begint, `duw` -1 of 1 voor een poort die opzij duwt in plaats van te pletten. Een zegel met `plafond: 'zak'` laat ze zakken, een met `plafond: 'op'` haalt ze op, ook als er een geworpen speer op neerkomt (zie "zakplafond")

## veld `runes`

ravijnen met een rune op een rots ervoor: `{x, breed, rots, groot, hoog, doel}`, `x` het midden van het ravijn; de rots komt vanzelf aan de kant waar Amir aankomt. `rots` is de plaat uit `RUNE_ROTSEN` (standaard de spits), `groot` de hoogte van de rots en `hoog` die van de schijf, allebei in Amir (standaard 3,5 en 0,76). Met `doel: true` opent hij zijn eigen plek niet maar gloeit hij op en blijft hij aan, en is `x` de linkervoet van de rots; een doel kan dan net als een zegel `ravijn` (een x), `breed`, `sluit`, `muur` of `speerval` hebben, en met `kei` (in Amir) legt het spel een kei om op te springen zoveel voor de schijf (zie "runes op elke rots"). De rots staat op de vloer onder zijn midden: de savanne, een terras of in een gang de bodem. Oudere levels hebben ze nog op naam in `RAVIJN_PROEF` (Test 6 en Test 9); staat het veld er, dan telt het veld

## veld `golf`

`true` of `{ruw}`: de golvende rand (zie `notities/golf.md`). Een terreinmassa krijgt geen rechte rand maar een omtrek die golft, gevuld met een textuur uit `design/golf/`, met een dunne laag van een ander materiaal langs de rand, een contour, schaduw binnen en buiten, druipstenen die uit de lijn groeien en keien en hangblokken uit de grotset die de lijn kruisen. Het geldt voor de kruin van de savanne, een rotsterras (mesa of trede), het dak, de vloer en de wand van een gang en het zwarte terrein; de savannelagen, grotten, plafondlijn, rijzers en het zakplafond tekenen nog zoals altijd. De botsing verandert niet. `ruw` schaalt alle amplitudes (1 is de maat uit `GOLF`). Zonder veld uit; Test 49 is het proefstuk, zonder vijanden.

**Aanloop van een takel** (`aanloop`, `uitloop`, in seconden; Test 101: `angV: 1.1, aanloop: 10, uitloop: 2.5`). Een zwaar rad
komt langzaam op gang: de snelheid loopt in `aanloop` seconden op van stil naar `angV`, en remt in `uitloop` uit voor hij
aankomt. In Test 101 haalt Amir na de hendel de lift nog met een sprint en een sprong (na zo'n 6 s ligt het dek op
springhoogte), de hele rit duurt zo'n 15 s. Zonder deze velden draait een takel zoals altijd meteen op volle snelheid.

**Een lift neemt van beneden geen vijand mee** (`takelGeenOpstap`): op de onderste helft van zijn rit stapt een vijand niet
op een lift (`lift: true`) en is het dek niet zijn vloer, dus hij gaat nooit mee omhoog. Van boven stapt hij er wel op en
rijdt hij mee naar beneden, en wie er al op staat blijft staan tot hij eraf loopt.

