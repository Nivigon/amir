# De speer: werpen, draaien, renstoot

## renstoot: sprinten en dan stoten

`RENSTOOT`, `glijStart`, `glijUpdate`, `glijWolk`: vanuit een sprint neemt hij zijn vaart mee in de stoot en glijdt hij remmend door, met het stof van de lage zwaai bij zijn voeten; stopt voor een ravijn. In de sandbox onder Renstoot

## de draaiende speer: rollen om de lengteas in de vlucht

`DRAAI`, `draaiImgs`, `draaiBeeld(soort, t)`, `draaiTeken(img, soort, k)`: 36 frames per omwenteling in `design/speer/draai/`, `gewoon` (Amirs speer, even lang als `javImg`) en `val` (de speerval), op dezelfde schaal `k` als `javImg`, punt rechts op `tipY`. Amirs geworpen speer rolt alleen in de vlucht (`javSchacht`, op `jav.t`; met `vaanBlauw` ook blauw, en in `vaanVoorwerk`), de speerval alleen in de vlucht (op `sp.t`). Stilliggen, in een wand of in de grond is weer `javImg`. De frames komen uit `tools/draaispeer.py`, uit de video van Grok in `design/speer/bron/`: alleen frame 0 tot 17 daarvan was bruikbaar, de rest van de rol is dat stuk gespiegeld

## schorpioen, het projectiel, spannen en werpen, de geworpen speer

de speerworp; een geworpen speer raakt maar een vijand, ook als er twee op dezelfde plek staan (`javRaakt` met `javOp` en `jav.hit`), net als de steek (`swingUsed`), alleen de lage zwaai raakt er meer tegelijk; onder de grond houdt het dak van een gang de speer tegen (`javTegenDak`, hij valt terug) en een speer boven het dak heeft de savanne als vloer (`javFloor` met de hoogte van de speer, via `vloerBij`); de rode flits als Amir geraakt wordt gaat over een eigen doekje (`amirRood`), anders kleurt de hele rechthoek van zijn plaatje mee; wachten met een gespannen speer (ademen, trillen, glimmen) en afbreken met springen, bukken of de andere kant op staan in `WORP_WACHT`, `thrAfbreken`, `thrWachtBij`, `thrWachtZet`, en er wordt nooit vanzelf gegooid; `speerNaastAmir` zet een speer waar Amir niet meer bij komt (achter of in een doornbos, boven op een terras dat hij van deze kant niet meer op komt) naast hem, nooit over een ravijn; `speerBereikbaar` rekent dat uit over de vloeren om hem heen

## de speer in de rug: 1,5 keer (`RUGW`, `rugWorp`, `schadeGetal`)

Raakt een geworpen speer een vijand in zijn rug (de speer vliegt de kant op waar hij naar kijkt), dan telt de treffer 1,5 keer, met een gouden
×1.5 boven zijn hoofd. `javHitEnemy` zet `rugTref` (de vliegrichting), de hitX van de vijand haalt hem een keer op met `rugWorp`.

- Doen mee: bandiet, kruisboogbandiet, kooiman, hyena, zweepman, caracal, de vechtende stadswacht, N'dondo, Reina, Brinta en Reinier v2. Een schildbandiet
  verliest een stand extra van zijn schild, zoals bij Kovu.
- De extra helft komt er een keer bij en vermenigvuldigt niet met een open moment: N'dondo open en in zijn rug is 2,5, en dat staat er dan ook.
- Reinier 1 houdt zijn eigen regel (`REI.rug`: 2 keer, ook de steek), en eruit trekken doet 2,5. Beide tonen het getal.
- Doen niet mee: bazen (net als bij True Flight), en slangen, schorpioenen en Jasusi (een leven). Een steek in de rug blijft gewoon, behalve bij Reinier 1.
- Waarom 1,5 en niet 1,25: een gewone bandiet heeft 3 levens. Met 1,5 is hij na twee worpen in de rug dood, met 1,25 nog steeds pas na drie.
- Co-op: de gooier kijkt zelf of het de rug was (`rw` in `mh`), de host rekent en stuurt het getal naar iedereen (`sg`).
- Het getal wordt na de lichtlaag getekend (`schadeGetalPlek`), anders is het 's nachts slecht te lezen.
- Tests: `node tools/rugworp_test.js [map]`, `node tools/mptest.js --rugworp --spelers 2`, `node tools/rei_speer_test.js`.

## de steek: Amir stapt naar voren (`STEEK_STAP`, `steekStap`)

In de tien frames (`aanval/speerstrike`) blijft de voorste voet staan en zakt het lijf erachter weg: het hoofd gaat ruim 50
sprite-eenheden naar achteren (Amir is 251 hoog), en in frame 9 staan ook de voeten 40 te ver terug. Dat zag eruit alsof hij
bij elke steek werd teruggezet. `STEEK_STAP` schuift het beeld per frame naar voren, zodat zijn hoofd op zijn plek blijft en
zijn voorste voet uitstapt en terugkomt. Alleen het getekende beeld schuift (en wat eraan vastzit, en het beeld voor de
teamgenoot): `world`, `TIP_DX` en dus het bereik zijn gelijk. De schuif blijft binnen `steekR` (40), zodat de getekende punt
nooit verder komt dan hij raakt. In de speerbeet van de baviaan (`beetVast`) is er geen schuif. Nameten, en een filmpje van
oud en nieuw maken: `node tools/steek_plek_test.js` (`--map <map>`).

## steken of gooien: hoe lang F ingedrukt is (`THR_TAP`, `THR_CHARGE`)

Korter dan `THR_TAP` (0,25 s) is een steek, die begint bij het loslaten; langer is de vlakke worp; na `THR_CHARGE` (0,60 s) trekt hij verder uit
en vanaf ongeveer 0,77 s is het de hoge worp. `THR_TAP` was tot 29-12-2026 0,16 s; spelers gooiden toen soms per ongeluk. Tot 0,33 s kost een
hogere grens de worp geen tijd, want zo lang duurt het uittrekken tot `THR_DRAW1` toch al. Een korte tik gooit nog wel: in de tweede helft van
een rol (de rol-worp) en vlak na een worp (`DUBBEL`).

## de vallende speer

`JAV.valHoek`, `javValDraai`, `javDirHoek`, `jav.kantel`: een speer in de toestand `val` (een vijand geraakt, uit een wand geschoten, tegen een gangdak) draait in de val met de punt voorover, in zijn eigen richting, tot `valHoek` graden. Op de grond raakt de punt eerst, en dan valt de schacht in `JAV.kantelT` seconden om de punt heen plat (`jav.kantel` in `javSchacht`), met een kleine natril. Vroeger bleef hij in de hoek van het moment hangen en sprong hij bij de landing in een beeld plat.

## omlaag mikken: van een hogere laag naar beneden (`worpOmlaag`, `THR_OMLAAG`, `thrOmlaag`)

Met `worpOmlaag: true` in een level (alleen Test 71) of de sandboxknop **Aim down** (`sbWorpOmlaag`, onder Speerworp)
breekt pijl omlaag tijdens het spannen de worp niet af (`thrAfbreken` in de lus slaat het dan over), maar laat hij de
punt zakken: zodra de eerste trap uitgetrokken is (`THR_DRAW1`) loopt `thr.om` zolang de pijl ingedrukt is van 0 tot
`THR_OMLAAG.max` (60 graden) in `t` (0,9 s), en losgelaten blijft de hoek staan. Hij houdt de pose van frame
`THR_WIND`, maar met de speer schuin omlaag: vier houdposes (`THR_OMLAAG_FR`, `speerworp_omlaag_08`, `_18`, `_30` en
`_45` in de map van de speerworp, lui geladen met `thrOmLaad`), en `thrOmBeeld` kiest de dichtstbijzijnde (onder de 4
graden het gewone frame, boven de 45 blijft de laatste staan). De 18 is een Grok-beeld (image-to-image vanaf
`speerworp_06`), de 8, 30 en 45 zijn die pose met de speer om zijn hoofd gedraaid; elk heeft zijn eigen speerpunt, waar
het richtstreepje en het glimmen beginnen. Laat hij los vanaf 4 graden omlaag, dan speelt hij niet de gewone frames 7 tot 19 maar
de worp omlaag (`THR_OMW`, `speerworp_omlaag_worp_00` tot `_06` en `speerworp_omlaag_op_00` tot `_12`): uit een
Grok-clip (test3, vanaf de 18-graden pose) zakt hij in een diepe uitval en gaat de speer op worp 4 weg (`thrOmWLos`),
daarna komt hij omhoog uit een tweede clip (restand, met begin- en eindbeeld: het eind is `speerworp_19`, 96% overlap).
`thr.frame` telt gewoon door tot `thrOmWEind`. De speer vertrekt van zijn punt op het losframe (`THR_OMW.punt`, laag
voor hem, zo'n 0,7 Amir vooruit) in plaats van `THR_TIP` op hoofdhoogte: hij komt dus lager uit zijn hand en raakt van
boven dichterbij dan de metingen hieronder (die zijn van voor deze worp). Na de worp omlaag is er geen tweede speer
(DUBBEL). Zonder de plaatjes binnen (`thrOmWKlaar`) gooit hij met de gewone frames.

Hoe het mikken omlaag werkt is een keuze (`MIK`, `mikModus`): in Test 71 (`mikKeuze: true`) aan het begin en na R op
het scherm van `duoKeuze` (rij Aiming down, `duoKeuze.mik`, onthouden in localStorage), in de sandbox met de knop
**Aim** naast Aim down (`sbMikModus`). Vijf versies, om te vergelijken of het streepje het niet te makkelijk maakt:
`streep` (zoals het was), `zonder` (geen streepje, de houdpose zegt de hoek), `kort` (het streepje alleen de eerste
`kortZie` s na het eerste omlaag, dan vervaagt het in `kortWeg` s; `thr.omStart`), `wiebel` (een keer omlaag en de punt
gaat vanzelf heen en weer tussen 0 en `wiebelMax` graden, `wiebelT` s per kant, geen streepje: loslaten op het goede
moment) en `tril` (het streepje blijft, maar wie langer dan `trilNa` s gespannen staat wijkt af, tot `trilMax` graden
na `trilVol` s, willekeurig; `thr.losWacht`, want `thr.wacht` begint opnieuw bij frame 7). Nagemeten in Chromium: de
wiebel loopt 0 tot 45 en terug, en tril geeft na 3,5 s gespannen 3 tot 6 graden afwijking, na 0,7 s geen. Het richtstreepje van de schaalworp (`drawThrowRicht`) wijst de hoek, en `looseSpear`
gooit onder vlak met de volle snelheid van de vlakke worp (geen boog, `thr.lob` blijft uit). Bukken kan tijdens het
spannen toch niet (`canDuck` vraagt `!throwing`).

Waarom: vlak vliegt de speer van boven ver over iedereen heen. Nagemeten op 1280x720 vanaf een laag van 300 hoog, Amir
op de rand: lijfhoogte (100 tot 250) op 1500 tot 1800 px vlak, 700 tot 930 op 18 graden, 525 tot 680 op 30, 350 tot 490
op 50. Dichter dan zo'n 250 px is niet te raken, want de speer komt pas zo'n 185 px voor Amir uit zijn hand: een vijand
die vlak onder de rand staat raak je van boven niet. Vanaf 450 hoog raakt rond 11 graden op zo'n 700 px.

In Test 71 (Playwright, 1280x720): gebukt aan de rand blijft de bandiet op 700 px in rust; opstaan, 17 graden omlaag,
treffer (3 naar 2 levens), hij wordt wakker en rent naar de wand; terug van de rand en bukken, na zo'n 3 s is hij weer in
rust. Hij blijft dan op zo'n 140 px van de wand staan, en daar is hij van boven niet te raken; terugkruipen naar de rand
wekt hem op zo'n 375 px weer, want hij kijkt omhoog naar de rand. De speelrobot loopt het level zonder vijanden uit en komt
met vijanden vechtend tot de schildbandiet (zoals in Test 61). Op 852x393 raakt dezelfde worp ook.


## de mik-rig: vrij mikken met losse delen (`RIG`, `rigMik`, Test 72)

Een proef voor de jacht, waar mikken de kern wordt. In plaats van een plaatje per hoek tekent het spel Amir tijdens het
spannen uit losse delen (`karakters/amir/mikrig/`, geknipt uit de Grok-pose van 18 graden omlaag): het lijf
(`rig_lijf`), de werparm (`rig_arm`, draait om de schouder `RIG.sch` met `RIG.elleboog` keer de hoek, zodat de elleboog
omhoog gaat als hij omlaag mikt), het hoofd (`rig_hoofd`, knikt `RIG.kop` keer mee, hooguit `RIG.maxKop`) en de speer: het
projectiel-plaatje (`javImg`) op 0,867, dat achter zijn hoofd om `RIG.piv` draait en dus op elke hoek heel is. Pijl op en
neer tijdens het spannen kiest de hoek (`thr.rigH`, plus is omlaag) van `RIG.min` (-30) tot `RIG.max` (45) met `RIG.snel`
graden per seconde (`rigMikStap`); pijl omhoog springt dan niet en pijl omlaag breekt niet af.

Loslaten speelt de worp (`thr.rigW`): vanaf `RIG.omlaagVanaf` (28) graden de worp omlaag (de Grok-clip test3: twee frames
met de speer in de hand, dan worp 5 en 6 en het opstaan uit `THR_OMW`), daaronder de gewone worp (frame 7 tot 19, met frame
10 zonder de veeg van de speer). In de frames met de speer in de hand (`gewoon_*`, `omlaag_*`, met `_lijf`, `_speer` en bij
de gewone ook `_voor`: hoofd en vuist erover) draait de speer om de vuist naar de mikhoek, en de vliegende speer vertrekt
waar die punt staat (`thr.rigTip`). Het beeld wordt elk frame in een eigen canvas samengesteld (`rigCv`, `rigBeeld`) en als
worpframe getekend; schaduw en licht worden daarom elk beeld opnieuw gebakken.

Test 72 (Aim rig) is een proefveld: een trap van 150 tot 600 hoog en weer terug, geen vijanden (`vredig`), geen einde
(`geenEinde`, eruit via het menu) en na elke worp meteen een nieuwe speer (`speerOneindig`). In de sandbox de knop
**Aim rig** onder Speerworp. Om de rig los van het spel te bekijken is er ook een artifact (Amir mik-rig proef).
Nagekeken in Chromium: de hoeken -20, 0, 16, 37 en 45 gooien op die hoek, het pad wisselt op 28 graden, geen fouten.

**Met een outfit van Mkuki** (`RIG.mk`, `rigMkBeeld`): de losse delen hierboven zijn de oude Amir, een smallere tekening
zonder zijn outfit, dus met Mkuki (de standaard) kromp hij zodra hij ging mikken. Nu tekent `mkLosBeeld` het Mkuki-frame
zelf (lijf, boven, outfitkleuren, de speersoort), met een eigen stand van de speer (`dEigen`): in de mikpose (frame 6)
draait de speer om het punt op de schacht bij de vuist (`RIG.mk.pose.om`), in de worp (frame 7 tot 9) om de vuist
(`RIG.mk.gewoon`), vanaf frame 10 het gewone frame. Lijf en hoofd draaien dan niet mee. De worp omlaag heeft geen
Mkuki-frames, dus met Mkuki is het altijd de gewone worp. Het doek is `rigMkCv`; in Multiplayer gaat de stand mee als
`rig|fase|i|hoek` (`rigMkStand`, `pvpVang`) en tekent de ander hem zelf (`pvpRigBeeld`). Zonder Mkuki de oude rig.

## de maat van de worp (`THR_BODY`)

`THR_S = CHAR_H / THR_BODY` zet het worpcanvas om naar sprite-eenheden. Dat was 620, en dan was Amir in elke worp (ook
zonder rig, in elk level en in Co-op) zo'n 11% kleiner dan als hij stond. Nu 553: worpframe 0 (rechtop, 608 px van kruin
tot voet) is even groot als de idle (276 sprite-pixels), in de oude set en in die van Mkuki. De speer vertrekt daardoor iets
hoger en verder voor hem; `runecheck.js` gaf geen nieuwe FOUT, wel een LET OP bij de lage schijven (hoogte 190) in
Test 6, 9 en 17: nog te raken, maar alleen de laatste 38 px liggen in beeld.

## De sprintgreep (kit-lijst W1, in de maak)

In volle sprint (495 px/s) was het raam om E te drukken bij je speer maar ongeveer een tiende seconde. Met de
sprintgreep (`SPRINTGREEP`, `sgDruk`, `sgStap`, `sgDuikZet`) mag E eerder: ligt je eigen speer of een losse speer
tot `vooruit` (170 px) plus de reik voor je, dan onthoudt het spel de druk `buffer` (0,3 s) en pakt Amir hem zodra
hij binnen bereik is, met `extra` (45 px) meer reik en zonder af te remmen. Hij leunt even voorover (`duik`, `hoek`,
`zak`; alleen in beeld, met de frames die er zijn). Het pakken loopt door `losTrek` en `eigenSpeerPak`, dus een
skelet, een speer in een runeschijf en een volle hand en rug gaan zoals altijd.

Nu alleen in de sandbox, knop **Sprint grab** onder Speerworp (`sbSprintGreep`), of een level met `sprintGreep: true`
(geen level heeft het). Gemeten in Chromium: zonder greep mist E op 211 px, met greep pakt E op 121 tot 211 px.

## de Pathfinder Spear: het rode vaantje, doorboren en twee upgrades (`PATHFINDER`, `pfDoorRaak`, `PROOI`, `WOND`, `javTeken`, `pfStap`)

Gevraagd (22-11-2026): een lichte upgrade van de speer voor de winkel van Co-op, naar een groep binnen de speerstam
(Mkuki) die meerdere krijgers dragen. Het werd de vleugelspeer met een houten schacht, een rood-witte kralengrip, een
rood bandje om de binding en een rood vaantje dat meewaait. De art komt uit Grok (`design/speer/pathfinder/bron/`), door
`tools/pathfinder_speer.py` op de lengte en dikte van `speer_projectiel.png` gezet (624 px lang, schacht 17 px tegen 15):
de dop, de greep en de kop houden hun vorm en het hout ertussen rekt mee, want de bron op een schaal geschaald gaf
een schacht twee keer zo dik en dan leek hij korter dan de gewone; het vaantje is los,
in vier standen (stil, licht wiegen, wind, harde wind).

De rand (22-11-2026): verkleind in het spel viel de schacht weg tegen het zand, want de Grok-plaat had een dunne,
half doorzichtige bovenlijn en geen glimlijn of schaduw. `pathfinder_speer.py` (`rand`) legt er nu de rand van de gewone
speer op: een dekkende donkere lijn om het hele silhouet (`RAND_LIJN`), boven een lichte glimlijn (`RAND_GLIM`) en onder een
zachte schaduw (`RAND_SCHADUW`), dezelfde waarden als in `speer_projectiel.png`. De punt wordt gemeten zonder die schaduw,
dus `PATHFINDER` bleef gelijk.

De kleuren (22-11-2026, op verzoek): ook met de rand bleef hij in de vlucht op een gewone speer lijken (bruine schacht,
rood vlekje bij de kop). `pathfinder_speer.py` (`kleur`) kleurt de bron nu per stuk om met zijn eigen licht en schaduw: de
schacht licht essenhout (`IVOOR`, variant A1: eerst was hij ivoor, maar dat oogde als bot, als iets kostbaars), het blad creme (`CREME`, vanaf `BLAD`) en de greep effen rood (`ROOD`, een gladde ronding in plaats
van de rood-witte kralen). Dop, dwarsstuk, bandje en vaantje blijven zoals ze waren. Hij wordt ook een fractie groter getekend dan de gewone
speer (`PATHFINDER.groot`, 1,06, in `javTeken`, vanaf de punt, met het vaantje mee): je ziet het nauwelijks, maar het helpt.

**In de hand**: de Mkuki-skin tekent de speer los in zijn handen (`MK_LOS`, `mkLosBeeld`, zie de outfits in
`notities/multiplayer.md`), per soort; de Pathfinder komt daar uit `karakters/amir/mkuki_spel/bron/pf_<hoek>.png`, die
`pathfinder()` in `tools/mkuki_spel_los.py` uit `jav.png` maakt. Na een nieuwe `jav.png` dus ook die opnieuw (de maten in
`los.json` blijven gelijk zolang de vorm van `jav.png` niet verandert, alleen de kleur). De grotere maat (`groot`) geldt
alleen buiten de hand: in de hand volgt hij de plaatsing uit de animeer tool.

- **De soort.** `SPEER_SOORTEN.pathfinder`, in het veld van het vaantje (`speerBlauw`, `rugSperen[].blauw`, `jav.blauw`,
  `losseSperen[].blauw`). Je koopt er een per speerplek (`koop.pathfinder` telt, `pfAantal`; in de sandbox de knop: een).
  `pfStap` maakt elk beeld zoveel gewone speren die je draagt Pathfinder-speren als je er bezit min wat er al is (`pfTel`:
  hand, rug, in de lucht, los op de grond), de rug eerst; een rekspeer blijft gewoon zolang je ze allemaal hebt. Welke in je
  hand zit kiest de speervolgorde (zie `notities/speer-inventory.md`).
- **Het beeld.** `javTeken(soort, k, wind, windX)` vervangt overal het tekenen van `javImg`: op de rug, in de worp (zonder
  de draai-frames), liggend, in een wand, in een oefendoel, het baken en de losse speren van een teamgenoot. In Amirs handen
  zat eerst de gewone speer; nu tekent de Mkuki-skin hem los, zie "In de hand" hieronder.
- **Het vaantje.** `pfVaanTeken` hangt het aan het knoopje (`PATHFINDER.knoop`) en draait het altijd naar beneden in de
  wereld (de inverse van de transformatie), en spiegelt het als het de andere kant op moet waaien. De sterkte: in de vlucht
  1, vallend 0,6, vast 0,15, op de rug de vaart van Amir (`pfV`, `PATHFINDER.wind`), liggend plat langs de schacht.
- **Doorboren** (14-12-2026, op verzoek: de oude Pathfinder was te ingewikkeld en de naam paste niet bij wat hij deed).
  Een geworpen Pathfinder die echt raakt, vliegt door: altijd door de eerste vijand heen, en uit een knikkerzak
  (`SPEER_KANS.pathfinder.derde`, 1 op 3) ook door de tweede. Een worp raakt er dus twee of drie. Niet door een schild (de
  schildbandiet met `s.schild > 0`), een kooi of een baas of aanvoerder (`pfDoorMag`, `gifBaas`). Hoe: `javRaakt` onthoudt
  welke vijand hij raakte (`jav.pfLaatste`) en slaat wie al doorboord is over (`jav.pfDoor.geraakt`); `javHitEnemy` bewaart
  de vaart (`jav.pfV`); in de hit-functie beslist `pfDoorRaak` (vanuit `gifRaak`, dus alleen bij soorten die `gifRaak`
  hebben: bandiet, schildbandiet, kooiman, kruisboog, zweepman, hyena, Brutus; fosforslangen, panter, Jasusi en
  Reinier houden hem gewoon op), met een straal bloed en een korte hapering (`pfDoorFx`). Een gewone slang of
  schorpioen houdt hem niet op en telt niet mee (`jav.pfDoor.n` telt alleen de rest; het tekenblok roept `pfDoorRaak` daar zelf
  aan; sinds 22-12-2026), en krijgt geen Marked Prey of Open Wound. Het beeld erna laat
  `pfDoorHervat` (bovenaan `javUpdate`) hem verder vliegen, een fractie trager. De lage zwaai doet wat een
  gewone speer doet. Co-op: een gast beslist zelf in `mpcHitDoor` (zijn speer vliegt bij hem verder) en meldt de host met
  `pf` (Marked Prey) en `wd` (Open Wound) wat er moet gebeuren; `wp` zegt dat het een worp was (`worpGast`).
  Tester-logging: `effect.pfDoor1`, `effect.pfDoor2` en `effect.pfDoorKlein` (slang, schorpioen).
- **De steek gaat door** (22-12-2026, `pfSteek`): een gewone steek raakt na de eerste vijand ook een tweede, tot
  `PATHFINDER.steekVer` (1) Amir verder dan de punt normaal komt (`pfSteekVak`; twee bandieten staan zo'n Amir uit elkaar).
  Altijd, zonder knikker, elk een gewone treffer. Niet als de eerste een schild, een kooi, een zweepman in zijn pantser of
  een baas is (`pfSteekMag`); staat er een schild achter, dan krijgt dat gewoon de steek. `swingUsed` blijft waar na de eerste:
  alleen de vijanden kijken met `steekVrij`, dus tonnen, touwen en de parade van een bandiet merken niets. Niet bij Full
  Circle. De steek geeft geen Marked Prey of Open Wound (die horen bij de worp), maar scheurt wel bij allebei een wond open
  en int prooi. Een gast raakt ze zelf en meldt twee gewone treffers (`mh`). Tester-logging: `effect.pfSteek`.
- **Weg** (14-12-2026, met het doorboren): het markeren door elke worp, de steek (1 op 5) en de lage zwaai (1 op 4), 20%
  trager, het verlengen tot 6 s, het overspringende vaantje (`prooiOver`), Bounty met de munt, de jackpot en de assist
  (`pfBounty`, het bericht `pfb`, `#invpfb`), de pijl aan de rand (`pfHudTeken`) en hun proefritten. Waarom: Tom vond hem
  te complex; een worp door drie man voel je meteen, en de keuze zit nu in de upgrades.
- **Marked Prey** (`pfmerk`, Spears, 45, na de Pathfinder, naast Open Wound; `pfMerk`): wie de worp doorboort, is
  `PROOI.duur` (4) s prooi (`prooiRaak`, `prooiZet`): het vaantje op een stokje boven zijn hoofd (`prooiTeken`, vanuit
  `vijandHpBalk`, knipperend in de laatste seconde) en de rode rand om zijn silhouet (`prooiGloed`: zolang de lus van zijn
  soort hem tekent, krijgt elk plaatje een rode rand eronder, per plaatje, uitsnede en maat een keer gebakken met
  `prooiRandBak`, `PROOI_RAND`; een live filter maakte City Survival traag). De laatste die hij raakt (waar hij in blijft
  steken) niet. De volgende treffer op een prooi, ook van een teamgenoot, kost `PROOI.extra` (een heel) leven meer
  (`prooiExtra`, in `fcHalf`, dus bij elke soort die `fcHalf` aanroept; de schildbandiet niet) en dan is het merkteken op.
  De treffer die hem markeerde telt niet (`prooi.leeft` is dan nog 0). In Co-op markeert de host (ook voor een gast:
  `prooiGast`) en stuurt `prooi` naar de anderen (`rest` als het merkteken op is). Tester-logging: `effect.prooi` en
  `effect.prooiDubbel`.
- **Open Wound** (`pfwond`, Spears, 50, na de Pathfinder, naast Marked Prey; `pfWond`): wie de worp doorboort, bloedt
  (`wondRaak`, `s.bloedt`, `wondLijst`; niet `s.wond`, dat is het eigen bloed van de zweepman, Brutus en de kruisboogbandiet): `WOND.tikken` (2) keer om de `WOND.tussen` (1,5) s een tik (`wondStap` vanuit
  `pfStap`, `wondTik`), net als een tik van het gif: de hit-functie van zijn soort met `gifTikNu` aan (`GIF_SOORTEN`, dus
  geen sluipaanval, geen crit, niet afketsen; een tik is geen treffer van Amir). Zolang hij bloedt druppelt hij (`wondDrup`,
  rode druppels in `gifFx`). Een melee-treffer (geen worp, geen tik) op een bloedende vijand scheurt de wond open
  (`wondOpen`, in `fcHalf`): alle tikken die over waren in een keer, met een grote bloedspat, hitstop en een schok.
  Waarom zo en niet gewoon bloeden: het gif tikt al; dit beloont dat je achter je speer aan rent en afmaakt. Alleen bij de
  host en solo; een gast meldt het met `wd`, de spat gaat als `wondDrup` naar de anderen. Tester-logging: `effect.wond` en
  `effect.wondOpen`.
- **Lashproof** (`pfzweep`, Spears, 45, na de Pathfinder, naast de andere twee; `pfZweep`, 14-12-2026, op verzoek): een
  zweep kan de geworpen Pathfinder niet meer uit de lucht slaan (`pfZweepVrij`: in `zwmMepSpeerKan` begint hij de mep niet,
  bij de knal in `updateZweepman` en bij zijn lijf in de tekenlus gaat de speer gewoon door en raakt hem). Verder verandert
  er niets. Waarom: vind je de zweepman lastig, dan geef je er geld aan uit; alleen voor de Pathfinder, niet voor andere
  speren. Alleen bij mijn eigen worp (de zweepman slaat alleen `jav` van de host of solo weg).
- **Beide**: Marked Prey en Open Wound werken samen. Een doorboorde vijand is prooi en bloedt; de steek erna kost hem de treffer, het leven
  extra en de rest van de wond.
- **De winkel**: drie kaarten in het doek van de Pathfinder (`eis: 'pathfinder'`, zoals Roots en Bloom bij Ardhi's Reach),
  niet te verkopen (`MPC_VERKOOP_NOOIT`); Undo van de Pathfinder kan niet als dat je laatste is en je een upgrade hebt. De
  iconen (`items/winkel/pfmerk.png`, het vaantje aan een stokje, `pfwond.png`, een bloeddruppel, en `pfzweep.png`, een zweep met een rode streep) zijn tijdelijk, uit
  `tools/pf_upgrade_iconen.py`. De uitleg in de inventory noemt de upgrades die je hebt (`speerKrachtTekst`).
- **Sandbox:** Speer en spullen, Gif, **Pathfinder Spear** (`sbPathfinder`), **Marked Prey** (`sbPfMerk`) en **Open
  Wound** (`sbPfWond`) en **Lashproof** (`sbPfZweep`); een upgrade aan zet de Pathfinder mee aan. Proefrit:
  `node tools/pathfinder_door_test.js [map]` (een echte worp door drie bandieten, met en zonder rake knikker, Marked Prey,
  Open Wound, een schildbandiet, een zweepman met en zonder Lashproof en met Open Wound, de steek door twee, en een worp door slang en
  schorpioen).


## De Ardhi-wapens: Ardhi's Grip, Ardhi's Reach en Ardhi's Roots (`ARDHI`, `ardhiStap`, `ardhiTreffer`, `ardhiWortelRaak`)

Hout met levende ranken en een botklauw, uit de winkel van Co-op (ardhi is Swahili voor aarde). Op verzoek van de
opdrachtgever (23-11-2026): de stok en de speer kozen hij uit Grok-platen, de namen, de kansen en de wortels ook.

- **Ardhi's Grip** (`ardhi`, Sticks, 80, na Hardwood): de derde keuze naast Lion Claw en Gold King (`sluit` is nu ook een
  lijst). Slaat als Hardwood (`stokHoutNu` geeft 4), de skin is `STOK.skins.ardhi` (`karakters/amir/stokken_ardhi/`).
- **De kont van Ardhi's Reach is kaal** (Tom, 28-12-2026): `kont_kaal` in `tools/ardhi_bak.py` haalt daar de groene ranken weg (`KONT`).
- **Ardhi's Reach** (`ardhireach`, Spears, 40, een per speerplek): net als de Pathfinder wordt een gewone speer die je
  draagt de soort `ardhi` (`ardhiStap`). Liggend, op de rug en in de worp `javTeken` met `design/speer/ardhi/jav.png`, in
  Amirs handen `mkSpeerTeken` met `bron/ar_<hoek>.png` en `ar` in `los.json`. In de speervolgorde na de Pathfinder.
- **Leven terug**: een treffer met een Ardhi-wapen trekt een knikker (`ardhiKnikker`, zie "kansen" in CLAUDE.md):
  stok 1 op 22, steek 1 op 25 (de draaislag van Full Circle telt als steek), geworpen speer 1 op 10 (`ARDHI.kans`). Raak: een gloed trekt in slierten uit het lijf
  van de vijand en vormt boven zijn borst een kleine sapdruppel, die even trilt, een laatste glim krijgt (`ARDHI.heel.glim`) en poef doet in een bolletje licht dat
  even zweeft (de geluiden uit ElevenLabs: `sounds/ardhi_glim.mp3` (glazen tik, bij de glim), `ardhi_plop.mp3` (zachte plop, bij de poef) en
  `ardhi_heel.mp3` (warme ontvangst, net voor de aankomst), zacht, met moment, verschuiving en volume in
  `ARDHI.heel.geluiden`; af te stellen in de tool Ardhi heal-effect, https://claude.ai/artifact/SGGfTKAAj2yMN9mCQzJNDc); dan
  komt het bolletje in een heel lichte boog op Amir af met mini-bolletjes die eromheen zweven (`ARDHI.heel.stijl`, gekozen: `komeet`, met een staartje;
  of `bol` met een staartje, of `wervel` waarin de bolletjes intrekken en vonkjes achterblijven; een eerdere
  lichtstroom in een grote boog vond de opdrachtgever te veel boog) en vloeit zijn borst in, en pas dan het leven
  (`sounds/ardhi_heel.mp3`). Ruim twee seconden in totaal, bewust: je ziet het leven aankomen (de opdrachtgever wilde die
  vertraging). `ardhiHeelTeken`, alles uit `p.t`, de maten in `ARDHI.heel`, `design/ardhi/druppel_los.png`. Een eerdere versie (een druppel die boven je hoofd
  oplicht, of in je hoofd valt) vond de opdrachtgever niets. Met
  volle levens trekt hij geen knikker. Een gast krijgt het leven bij zichzelf (`mpcHitDoor`), de host en solo in `gifRaak`.
  In Co-op zien je teamgenoten het ook: bij de start van de druppel gaat bericht `ah` (met de plek in de vijand, `MP_DOOR`)
  naar iedereen, en zij spelen dezelfde animatie af, met het bolletje naar jouw Amir (`ardhiHeelAnder`, per slot, getekend
  met `ardhiHeelTeken` met zijn plek; de geluiden op half volume, `ardhiHeelKlank`). Alleen beeld en geluid: het leven komt
  alleen bij jou. Proef: `node tools/mptest.js --ardhizien`. Hetzelfde effect, kleiner en in een andere kleur (`p.k`, `p.kl`,
  `ardhiDrupNu(kl)`), is de druppel van een kill voor het amulet van Shani (`wardDrupen`, `notities/amulet.md`).
- **Ardhi's Bloom** (`ardhibloom`, Spears, 45, na Ardhi's Reach, naast Roots): de kans van de speer verdubbeld, steek 2 op 25
  en worp 2 op 10 (`ARDHI.bloom`), uit eigen zakken (`worp_bloom`, `steek_bloom`), zodat aan- of uitzetten midden in een
  level de gewone zak niet raakt. De stokken (Ardhi's Grip) blijven 1 op 22. Het uiterlijk: de aderen (`ardhiAderTeken`,
  `ARDHI.bloom.aderen`), twee lichtgolven die over de schacht naar de punt lopen en in de worp een dun golvend spoor;
  liggend, op de rug, in de worp (`javTeken`) en in Amirs hand (`mkSpeerTeken` met `bloom`; dat frame wordt dan niet
  onthouden, `BB_MEMO`, net als bij de Pathfinder). Ook de anderen zien het: Bloom gaat mee als `ab` in `pvpSperenZend`
  en `mkSpeerNu`, en bij het tekenen van de speren van een teamgenoot (hand, rug, worp, liggend) zet `ardhiBloomVan` zijn
  Bloom in plaats van de mijne (`ardhiBloomTeken`). Afgesteld in de tool Ardhi Speergloed
  (https://claude.ai/artifact/QBUSAumGJinm2vEuo3UZ4D, ook met sporen, puls, gloed en nevel om mee te spelen); de
  opdrachtgever koos alleen de aderen, voorlopig. Het winkelplaatje `items/winkel/ardhibloom.png`. Sandboxknop
  **Ardhi's Bloom** (zet Ardhi mee aan). Undo van Reach kan niet als dat je laatste Ardhi-speer is en je Roots of Bloom hebt.
- **Ardhi's Roots** (`ardhiroots`, Spears, 50, na Ardhi's Reach): raakt een geworpen Ardhi-speer een vijand met
  anderen bij zich (binnen `ARDHI.wortel.bereik` Amir, op dezelfde hoogte), dan staan de twee dichtstbijzijnde
  (de geraakte telt mee) `ARDHI.wortel.duur` seconden vast. De vine-ring (`design/ardhi/ring.png`) schiet van onder
  omhoog om hun voeten en zakt weer weg (`ardhiWortelTeken`, `sounds/ardhi_wortel.mp3`). Vast is: zijn x terug na alle
  vijand-updates (`ardhiVast`). Alleen op aarde (`ardhiAarde`): niet op een dak, galerij, houten vloer, brug, kooi of
  takeldek, en niet op `rots` of `plein`. Geen bazen. De host beslist; een gast meldt het met `ar` en krijgt `wortel`.
- **Sandbox**: de knop **Ardhi** (Gif-rij): de speer wordt Ardhi's Reach met Roots, de stokken Ardhi's Grip.
- **Proefrit**: `node tools/ardhi_test.js [map]` (knikkerzak, druppel en leven, wortels en vast, stokken).
- **Art**: `python3 tools/ardhi_bak.py` uit `design/ardhi/bron/` (screenshots 1:1 van de Grok-originelen; de druppel
  en de ring kwamen van zwart: de druppel met alfa uit de helderheid, de ring met zwart van buitenaf weggevuld), en de
  stokframes met `tools/stok_variant.py --plaat design/ardhi/bron/stok_schoon.png --uit stokken_ardhi --rij 0`.

**De kleuren van Ardhi's Reach** (23-11-2026, op verzoek): in de hand viel hij weg tegen het zand (een dunne bruine schacht,
fijne ranken). `tools/ardhi_bak.py` bouwt hem nu vanuit de Grok-plaat in zones (`zones`: hout, rank, greep, bot), met per zone
een kleur in `KLEUR` bovenin het script (None houdt de kleur van de bron): de ranken feller met een donkergroene contour
(`RANK_CONTOUR`, `RANK_DIK`), de greep halverwege bot-wit, de schacht 1,3 keer dikker (`DIKKER`) en de rand van de gewone speer
erom (`RAND_DIK`, zoals bij de Pathfinder). Een andere kleur is een regel in `KLEUR` en dan `python3 tools/ardhi_bak.py --speer`:
dat maakt `jav.png` (worp, rug, liggend), de speer in de hand (`ar_<hoek>.png`, `los.json`) en het winkelplaatje opnieuw, en
print de regel voor `ARDHI.speer` (de hoogte verandert met `DIKKER`).

## de elite speer: Golden Opportunity (`GS`, `gsStap`, `gsWerp`, `gsTref`, `gsTreffer`)

Duka maakt hem van Brother's Blade, de drop van de elite N'dondo (`DZWAARD`, `notities/nando.md`; Co-op en Survival), voor Mkuki, zoals Kovu dat is
voor de stokken. Het idee is van Tom (27-12-2026). Hij zit in Co-op (Survival, The Raid, The Heist en de Episode, zie "In Co-op"
hieronder), in Test 114 (`geestspeer: true`) en in de sandbox (de knop Golden Opportunity). `gsAan` zegt of je hem hebt.

- **De klok.** De groef in het blad loopt in `GS.zet.koel` (30) seconden vol goud, ook als de speer niet in je hand zit. Een treffer
  van dichtbij met deze speer (steek, lage zwaai, draaislag; `gsTreffer`, uit `gifRaak`) haalt er `GS.zet.eraf` (2) seconden af,
  een keer per zwaai (`GS.slag`). De shove telt niet. In een level begint hij op `GS.eerst` (5) seconden.
- **Vol.** Hij blijft vol tot je gooit. Terwijl je spant staat er een gouden speerpunt boven wie hij gaat raken (`gsDoelen`).
- **De worp.** `looseSpear` (en `rolWorpLos`) roept `gsWerp` aan in plaats van de speer los te laten: `gsGeesten` krijgt er een, `thr`
  gaat op null en Mkuki staat even uitgestrekt in het steekbeeld met zijn eigen speer. De geest vliegt recht, zonder zwaartekracht,
  door `GS.zet.max` (3) vijanden, `GS.zet.schade` (2) keer een gewone treffer per vijand (via `vsSchade` en `vsHit`, zoals het vuur:
  langs kooi en zweep). Slangen en schorpioenen gaan gratis mee (`GS.klein`). Hij stopt op een schild (daar is de Shield Piercer
  voor), op een muur, of na `GS.ver` Amirs, en lost dan op van de staart naar de punt. De geest zelf laadt de klok niet op.
- **Hoe hij eruitziet.** `SPEER_SOORTEN.gouden`. `tools/gouden_speer.py` bouwt `jav.png` en de hoeken in de hand (`gs_<hoek>.png`) op het
  doek van de Pathfinder, uit de plaat van Tom, met een koperen knop en ringen en een gebonden blauwe sjerp, en zet in `los.json`
  (`gs`) waar de groef zit. Het spel tekent de rest: `gsSpeerLicht` (altijd een gloeiende koperen groef met een lichtje dat erdoor
  loopt; vol het hele blad in goud licht), `gsSjerp` (de waaiende einden) en `gsVoorTeken` (vonken, ringen, licht op de grond en de
  geest). Alles is een keer gebakken (`gsBak`), dus geen `ctx.filter` per beeld. Omdat de speer beweegt slaat `mkLosBeeld` het
  onthouden van het beeld over, net als bij de Pathfinder.
- **Vol worden** geeft een flits, een ring, een barst vonken en een klank, en in de actiebalk springt het vak op in goud.
- **In Co-op** (Tom, 27-12-2026).
  - **Niet te koop** (Tom, 27-12-2026): hij komt alleen van Duka, die hem maakt van het zwaard uit de kist van N'dondo (`dukaKovuKrijg`, `buitSpeerGeef`), dus alleen op de maps waar N'dondo komt.
    Een per speler (`mpKoop().gouden`), hij neemt een speerplek in (`mpcSpeciaalTel`).
  - **Niemand staat stil.** Tom wil in Co-op geen stilstaand beeld: `gsStop` doet daar niets, en lopen breekt de uitgestrekte houding
    na de worp meteen af (`gs.pose` in `gsStap`). In Test 114 blijft de korte stop op een treffer.
  - Altijd de vaste getallen (`gsZ`), dus niet wat iemand in zijn browser met Spear: tune instelde.
  - De werper bepaalt wie zijn geest raakt. Een gast meldt het via `vsMeld` (`q.gs`), de host rekent met `gsKlap`. De klok is van
    jezelf: een gast telt zijn treffers in `mpcHitDoor`, en de host telt die niet voor zijn eigen speer (`mpcWissel` in `gifRaak`).
  - De anderen zien je klok in de speer (`gd` in de stand, `gsVan` tijdens het tekenen; ook op je rug en op de grond), een gouden
    gloed met een ring en een klank als hij vol is (`gsAnderTeken`), en je geest met zijn treffers (bericht `gs`: w, r en o, `gsVanNet`).
  - Proef: `node tools/mptest.js --geestzien --spelers 2 --soorten bandiet`.
- **Afstellen.** Spear: tune (rechtsonder in Test 114): cooldown, wat een treffer eraf haalt, schade en aantal vijanden. Het paneel
  is gedeeld met de stadswacht (`tunePaneel`). Bewaard in de browser (`amir_gs_zet`).
- **Nakijken.** `node tools/gouden_test.js [map]`, met een map ook afdrukken.

## Dagger Breaker: de worp breekt wat er vliegt (`DOLKB`, `dolkbAan`, `dolkbVlucht`, `dolkbTref`)

Van Tom (30-12-2026), voor iedereen **in Survival, alleen en samen** (`dolkbMag`: modus `coop`, dus niet in een episode of het Duel). Te koop
bij Duka met de speer (`dolkbreker`, Supplies naast Extra spear slot, 25 goud, het veld `mag` op het artikel), niet in de kit van het
keuzescherm en niet te verkopen.

- **Breken.** Een dolk (`banDolken`), een bout (`krbPijlen`), gif (`venom`) en de kleine dolk van N'dondo (`nanVlieg`, `klein`) binnen
  `DOLKB.marge` (een halve Amir) van de schacht of het stuk dat de speer dit beeld aflegt. De speer vliegt gewoon door. De zwaarden van
  N'dondo breken niet: die moeten gevaarlijk blijven.
- **De elite-garde.** Raakt een speer die iets brak daarna een elite-garde, dan 2 schade in plaats van 1 (`extra`) en `DOLKB.open` s open
  voor Full Circle. Een blinde krijgt zijn dubbele al van het stof, dat stapelt niet. Niet voor N'dondo, Reinier en Reina.
- **Niet de geest van Golden Opportunity**: die is geen speer in de lucht (`jav`) en breekt dus niets.
- **Het beeld** (`dolkbTeken`): een flits met een ster en een ring, de twee helften die witheet wegtollen, vonken, en een koel lichtspoor
  achter de speer die doorvliegt. Klank: de houten tik en `ardhi_glim`, allebei hoger afgespeeld.
- **Samen.** Een gast meldt het gebroken projectiel aan de host (`vbw`, net als het vuur), het beeld gaat naar iedereen (bericht `db`,
  `dolkbVanNet`), en zijn treffer op een elite-garde draagt `db` mee in `mh` (`dolkbGast`): de host rekent de 2 schade.
- **Tester-logging**: zie "Dagger Breaker" in `notities/testerlog.md`. Uitlezen: `python3 tools/logkijk.py log.csv --dolkbreker`.
- **Nakijken.** `node tools/dolkbreker_test.js [map]`, met een map ook afdrukken, beeld voor beeld. Samen:
  `node tools/mptest.js --dolkbreker --tlog --spelers 2`.

## de Shield Piercer: door het schild heen (`SPEER_KANS`, `spStap`, `piercerDoor`, `piercerFx`, `sbPiercer`)

Gevraagd (23-11-2026): nog een speer voor de winkel van Co-op, die door een schild gaat, en er uniek uitziet. Uit een Grok-plaat
met vier ontwerpen koos de opdrachtgever de "rammer": een dunne ijzeren naald met een dikke ijzeren knol erachter, als een
kleine stormram. De kleuren op verzoek: zwart staal met een blauwe glans voor naald en knol (eerst grijs staal, "niet donker
genoeg", het werd zwart met een accentje), een donkerbruine schacht (het warme middenbruin van de andere speren valt weg tegen
het zand en de warme lichtlaag), en zwart-witte banden (de oker-gele vond hij "te lief"). Bron: `design/speer/piercer/bron/speer.png`
(de Grok-speer in zijn oorspronkelijke kleuren, punt links). `tools/piercer_speer.py` vindt de vlakken op kleur (ijzer,
schacht, oker banden en ringen, witte banden, de donkere omlijning apart), kleurt ze om, en bouwt `jav.png` en de speer in
Amirs hand (`karakters/amir/mkuki_spel/bron/sp_<hoek>.png`), op hetzelfde doek als de Pathfinder (624 bij 69, punt op y 34,5),
zodat `javTeken` de maten van `PATHFINDER` en `mkSpeerTeken` die van `D.pf` (in `los.json`) gebruikt. Andere kleuren: de
waarden bovenin het script (`STAAL`, `KLEUR`) en opnieuw draaien.

- **De soort.** `SPEER_SOORTEN.piercer`, net als de Pathfinder in het veld van het vaantje. `koop.piercer` telt (`spAantal`,
  sandbox: de knop), `spStap` maakt gewone speren die je draagt Shield Piercers. Pathfinder en Shield Piercer samen hooguit een
  per speerplek (`mpcWinkelHeb`). In de speervolgorde na de Pathfinder; met **Z** wissel je hem in je hand tegen een schildman.
- **De kracht.** In `hitSchildman`, voor het afketsen en het schild: gaat de treffer door het schild (`piercerDoor`), dan
  springt het schild in een keer (`piercerFx`: breukklap, splinters, het lichtje van de crit, hitstop) en volgt meteen de dood,
  met de gewone kans op een executie. Mislukt de kans, dan gaat het zoals altijd (een hap uit het schild). Een bout van de
  kruisboog en een tik van het gif doen niet mee.
- **De kansen** (`SPEER_KANS`, knikkerzakken, op verzoek altijd een knikkerzak voor een kans): de Shield Piercer een verre worp
  2 op 3, een korte worp 1 op 3, een steek 1 op 8, de lage zwaai 1 op 8 per geraakte vijand; de Pathfinder door de tweede
  vijand 1 op 3 (`derde`). Ver is: vol aangespannen
  (`jav.vol`), een perfecte rol-worp, of verder gevlogen dan `verAmir` (3) keer de lengte van Amir (`jav.x0`). Waarom zo:
  zonder schild is de schildbandiet in een klap dood, dus door het schild is een kill; met steken scheelt het af en toe wat
  slagen, gooien beloont het risico dat je speer daarna op de grond ligt. `speerKansTrek(soort, aanval)` houdt per soort en
  aanval een zak bij (`speerZakken`), vers per level (`speerKansReset`, naast de zak van True Flight). `speerAanvalNu` zegt
  welke speer en welke aanval het nu is: de worp uit `worpTref` en `jav`, anders de hand, en de lage zwaai aan `swFrame`.
  Nagemeten in de sandbox: 80 steken gaven precies 10 keer door, 30 verre worpen 20 keer, en een gewone speer nooit.
- **Co-op.** Een gast trekt zelf uit zijn zak en meldt het in zijn treffer (`dp`, `doorGast`); de host rekent ermee.
- **De winkel.** 40 goud, tab Spears, met de sfeertekst "A shield is a promise. The Piercer breaks promises." (Elder Mwangi of
  the Mkuki). Het zijpaneel en de inventory (I) tonen de kansen uit `SPEER_KANS` (`speerKrachtTekst`) en hoe Z werkt.
- **Sandbox:** Speer en spullen, **Shield Piercer** (`sbPiercer`), en een schildbandiet onder Vijanden.

## De shove (SHOVE)

Aanvallen met de speer terwijl een mens-vijand te dichtbij staat en de steek niemand zou raken: Amir duwt hem terug tot op
steekafstand (`shoveDoel`, `shoveStart`, `shoveStap`, `shoveRaak`). Op verzoek van de opdrachtgever (27-11-2026).

- **De keuze** valt in `startAttack`, na Full Circle en voor de reeks: `shoveDoel` loopt alle vijanden op Amirs hoogte
  langs (`shoveVijanden`). Zit iemand in de strook waar de punt van de gewone steek raakt (`raakVan` tot `raakTot`,
  sprite-eenheden: `TIP_DX` van `ATK_ACTIVE` plus `steekR`), dan is het een gewone steek. Anders de dichtstbijzijnde vijand
  die met zijn lijf voor die strook staat; is dat een mens (bandiet, schildbandiet, kruisboogbandiet, zweepman, kooiman),
  dan de shove, een hyena en een slang krijgen de korte duw (de slang sinds 31-12-2026, `shoveGlij` in `updateSnake`; `zhVuurstoot` schuift haar daardoor ook), en bij een ander dier of een baas steekt hij gewoon. Niet bij een razende bandiet, een springende schildbandiet,
  of met de stokken. In Co-op kiest en speelt een gast de shove zelf, op zijn kopie van de vijanden.
- **Alleen wie je ziet** (`shoveZichtbaar`): een vijand achter Amir (ook half over hem heen) telt niet, en ook niet wie
  `sbLeeft` wel doorlaat maar die je niet ziet of al dood is: achter een masker, vallend in een ravijn (`ravijnVal`,
  of `hp` 0), opdoemend uit een deur (`vFade` onder 0,5), vervaagd na de schaduwslag (`schA` onder 0,3), aan de speer
  van de sluipaanval of in de val van Full Circle. Anders kreeg je soms de duw (die eruitziet als een stap achteruit)
  zonder dat er iemand stond (04-12-2026).
- **Co-op**: op `raakStap` stuurt een gast `shvR` (`a`, `id`, `kant`) naar de host, zoals `mh` bij een treffer
  (`mpcHitDoor`); de host duwt met de stand van die gast (`mpcShoveVanGast`, `mpcWisselIn`, met wat speling voor de
  vertraging) via `shoveDuw`, en houdt zijn eigen schok en hitstop. De gast tekent alleen stof en schok. De frames gaan
  als elk beeld van Amir mee met `pvpVang` (het pad, `im`), en de ontvanger kleedt ze in de Mkuki-skin met de losse
  speer uit `los.json` (`broekBeeld`, `mkSkinVan`). Proef: `node tools/mptest.js --shove --spelers 2 --soorten bandiet`
  (de gast duwt, de host schuift de bandiet terug en de gast ziet het, en andersom).
- **Het duwen** op stap `raakStap` van de reeks (frame 8, 0,29 s na de druk): `ver` = tot zijn midden op `doel` (270) staat,
  minstens `minDuw`, als knock (snelheid = afstand maal ln 50). Bandiet: `s.knock` (maal 1,2, zijn knock remt harder),
  `rust` en `traag` op `wankel` (0,7 s); schildbandiet: `flinch` met `knockV`, het schild blijft heel; kooiman: half zo ver
  (`zwaar`), geen wankel; kruisboogbandiet en zweepman hebben geen knock: `shoveGlij` in hun update schuift ze met hun
  eigen move (regel 7) en houdt ze `wankel` stil. Geen schade, wel `lawaaiPuls`, stof, een kleine schok en hitstop.
- **De aanvalsklok** (`shoveKlok`): de rest van de shove na het duwmoment (0,79 s) plus `na` (0,45 s). Zolang slaat de
  bandiet niet (`slagKlok`, binnen bereik staat hij stil), springt de schildbandiet niet en slaat de zweepman niet (hun
  `cool`). Een lopende zweepslag breekt af, en de schildbandiet krijgt na een shove geen gepantserd antwoord (`geenWraak`,
  geen `wraak`), en staat na zijn flinch niet nog eens stil (`naTerugRust`). Gemeten met `tools/shove_test.js` (de meting
  onderaan): de uithaal begint bij alle drie 0,43 s na het einde van de shove; de bandiet raakt na 1,07 s (eerst 0,41 s,
  met een wankel van 0,4 s die al om was voor de shove klaar was), de zweepman na 1,45 s (eerst 0,26 s: zijn slag liep
  door), de schildbandiet na 1,67 s (eerst 2,05 s, met een gepantserde sprong). Een steek die Amir meteen zet raakt na
  zo'n 0,3 s.
- **Geluid en stof** (`shoveKlap`): op het duwmoment `sounds/shove_duw.mp3` (ElevenLabs, de schacht tegen een borst; de
  klap zit 0,18 s in het bestand, `geluid.start` 0,15) en mini-stofwolkjes en korrels bij de voeten van de vijand die met
  de duw meedrijven, plus een wolkje bij de voorste voet van Amir. In Co-op stuurt wie duwt `shvK` (in `MP_DOOR`), zodat
  een teamgenoot het ook hoort (zachter op afstand, stil vanaf `geluid.ver`) en ziet.
- **De terugweg** (`SHOVE.terugStap`, `shoveTerugStap`): na de duw schuift alleen het beeld nog even naar voren, zodat Amir in drie
  beelden terugloopt. Eerst sprong zijn voorste voet in een beeld 71 sprite-eenheden terug en leek hij teruggezet.
- **Afkoeling** `koel` (2 s): zolang is het de korte duw. Geraakt tijdens de shove breekt hem af.
- **De korte duw** (`SHOVE.kort`, `shoveA.kort`, `shoveDuwKort`, 26-12-2026): te dichtbij terwijl de volle duw afkoelt. Eerst
  ging de steek dan door de vijand heen, en testers vroegen waarom ze hem niet raakten. Vlug (0,42 s, raakt na 0,13 s), met
  frame 6 en 7 (gebogen armen), 55 sprite-eenheden terug, zachter en met minder stof. Geen schade, geen wankel, geen
  aanvalsklok, en een lopende uithaal gaat door: alleen de volle duw geeft een vrije steek. Hij zet de afkoeling niet
  opnieuw. Schildbandiet en hyena glijden met `shoveGlij`. In Co-op gaat `z: 1` mee in `shvR` en `shvK`. De duwbeelden van een teamgenoot
  komen uit de eigen `shoveBank` (`pvpBeeld`). Gemeten: F
  blijven rammen met een bandiet tegen je aan kost in 14 s nog 6 treffers (9 als je niets doet).
- **Laden**: `shoveLaad` hoort in de reset bij het begin van een level. Die regel stond een tijd achter een commentaar, en dan
  laadde de duw pas bij de eerste druk en was die altijd een misser. `shove_test.js` laadt hem daarom niet zelf.
- **De oefenpop** met `duw: true` (The Spear) is ook te duwen en te steken: `popDuw`, `popSteekStap`, zie `notities/tutorial.md`.
- **De frames**: `karakters/amir/aanval/shove/shove_00..12.png` (594x301, het canvas van de steek, grondlijn 297), gebakken
  met de gewone speer; de Mkuki-skin heeft ze in `mkuki_spel/aanval/shove/` met `_lijf`, `_zones`, `_lijf_zones` en de
  speer los in `los.json` (`proj`, achter het lijf, `b: 1`). Uit een Grok-clip van Mkuki met een groene speer: de
  groene pixels gemeten (punt en voet, voor `los.json`) en weggehaald. De zonekaarten zijn op kleur geraden (een
  histogram van de bestaande Mkuki-kaarten): broek, schort, kralen en armbanden. Riem (zone 3) en schuine band (zone 4)
  zet `tools/shove_zones.py` erbij: de riem uit het donkere leer boven op de schort (ook de wikkel in de duwframes), de
  band langs een middellijn per frame waar de borst vrij is (0 tot 2, `BAND`). `tools/mkuki_spel_zones.py` kan het niet:
  dat bakt de kaarten van de frames uit de animeer tool, en de shove komt uit Grok. Nakijken:
  `node tools/outfittest.js map --frames aanval/shove/shove_00.png,aanval/shove/shove_09.png`.
- **Sandbox**: de knop **Shove** naast Combo. Proefrit: `node tools/shove_test.js [map]` (bandiet, twee bandieten, vrij,
  schildbandiet, kruisboogbandiet, zweepman, kooiman, hyena, en allemaal ook met de korte duw).
