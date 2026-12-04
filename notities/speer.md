# De speer: werpen, draaien, renstoot

## renstoot: sprinten en dan stoten

`RENSTOOT`, `glijStart`, `glijUpdate`, `glijWolk`: vanuit een sprint neemt hij zijn vaart mee in de stoot en glijdt hij remmend door, met het stof van de lage zwaai bij zijn voeten; stopt voor een ravijn. In de sandbox onder Renstoot

## de draaiende speer: rollen om de lengteas in de vlucht

`DRAAI`, `draaiImgs`, `draaiBeeld(soort, t)`, `draaiTeken(img, soort, k)`: 36 frames per omwenteling in `design/speer/draai/`, `gewoon` (Amirs speer, even lang als `javImg`) en `val` (de speerval), op dezelfde schaal `k` als `javImg`, punt rechts op `tipY`. Amirs geworpen speer rolt alleen in de vlucht (`javSchacht`, op `jav.t`; met `vaanBlauw` ook blauw, en in `vaanVoorwerk`), de speerval alleen in de vlucht (op `sp.t`). Stilliggen, in een wand of in de grond is weer `javImg`. De frames komen uit `tools/draaispeer.py`, uit de video van Grok in `design/speer/bron/`: alleen frame 0 tot 17 daarvan was bruikbaar, de rest van de rol is dat stuk gespiegeld

## schorpioen, het projectiel, spannen en werpen, de geworpen speer

de speerworp; een geworpen speer raakt maar een vijand, ook als er twee op dezelfde plek staan (`javRaakt` met `javOp` en `jav.hit`), net als de steek (`swingUsed`), alleen de lage zwaai raakt er meer tegelijk; onder de grond houdt het dak van een gang de speer tegen (`javTegenDak`, hij valt terug) en een speer boven het dak heeft de savanne als vloer (`javFloor` met de hoogte van de speer, via `vloerBij`); de rode flits als Amir geraakt wordt gaat over een eigen doekje (`amirRood`), anders kleurt de hele rechthoek van zijn plaatje mee; wachten met een gespannen speer (ademen, trillen, glimmen) en afbreken met springen, bukken of de andere kant op staan in `WORP_WACHT`, `thrAfbreken`, `thrWachtBij`, `thrWachtZet`, en er wordt nooit vanzelf gegooid; `speerNaastAmir` zet een speer waar Amir niet meer bij komt (achter of in een doornbos, boven op een terras dat hij van deze kant niet meer op komt) naast hem, nooit over een ravijn; `speerBereikbaar` rekent dat uit over de vloeren om hem heen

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

## de Pathfinder Spear: het rode vaantje en de prooi (`PATHFINDER`, `PROOI`, `javTeken`, `pfStap`, `prooiRaak`)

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
- **De prooi.** Een geworpen Pathfinder-speer die raakt (`worpTref` en `jav.blauw`, in `gifRaak`) markeert de vijand
  `PROOI.duur` (3) s. Hij loopt `PROOI.traag` (20%) trager (`prooiTraag`: van wat hij dit beeld opschoof gaat dat deel er
  weer af; gemeten: een rennende bandiet 8,0 px per beeld, gemarkeerd met 0,1 was het 7,2), en elke treffer op hem kost
  `PROOI.extra` (een heel) leven meer (was een half, 29-11) (`prooiExtra`, in `fcHalf`, dus bij elke soort die `fcHalf` aanroept; de schildbandiet
  niet, die telt in schildstanden). Te zien: een rode rand om zijn silhouet (`prooiGloed`: zolang de lus van zijn soort hem
  tekent, krijgt elk plaatje een rode rand eronder; niet als het doorzichtig is, zoals zijn schaduw. De rand wordt per
  plaatje, uitsnede en maat een keer gebakken met de drop-shadow (`prooiRandBak`, `PROOI_RAND`) en daarna gewoon
  getekend: een live filter op elk plaatje maakte City Survival traag) en het vaantje op een stokje
  boven zijn hoofd (`prooiTeken`, vanuit `vijandHpBalk`), knipperend in de laatste seconde, feller op een extra treffer.
- **De jacht gaat door** (29-11-2026, op verzoek): sterft een prooi (`vijandDood` roept `prooiOver`), dan vliegt het vaantje
  in een boog (`prooiVluchten`, `prooiVluchtTeken`, `PROOI.over.vlucht` 0,32 s, `boog` 0,6 Amir) naar de dichtstbijzijnde
  levende vijand binnen `PROOI.over.bereik` (2,2 Amir) op zijn niveau (`hoog` 0,5 Amir verschil); geen baas, geen schildman en
  geen goudaapje, want daar doet de extra schade niets. Die is prooi voor de tijd die nog over was, minstens `PROOI.over.min`
  (1 s); was hij al prooi, dan houdt hij de langste van de twee. Een vijand waar al een vaantje heen vliegt, telt niet mee.
  Solo en bij de host; de host stuurt `prooi` met `rest` naar de gasten (die zien het vaantje opploppen, niet de vlucht).
  Tester-logging: `effect.prooiOver`. Waarom: solo markeerde een steek maar 1 op 5 keer, vaak pas als de vijand al bijna dood
  was; doorgerekend over de vijandmix van Ishmul scheelt het overspringen voor wie vooral steekt 4,9% naar zo'n 18% minder
  treffers (een bovengrens: in het model staat de volgende vijand altijd dichtbij), en met een openingsworp blijft het 20,6%.
  Proefrit: `tools/pathfinder_jacht_test.js`.
- **De steek en de lage zwaai** (23-11-2026, op verzoek): met de Pathfinder in je hand markeert een steek 1 op 5 en de lage
  zwaai 1 op 4 per geraakte vijand, uit een knikkerzak (`SPEER_KANS.pathfinder`, `pfMarkeert`, zie "de kansen" hieronder).
  De worp markeert altijd. Een gast trekt zelf en meldt het met `pf` (`prooiGast`).
- **De jacht houdt aan** (04-12-2026, op verzoek): elke treffer op een prooi (`prooiExtra`) geeft het merkteken
  `PROOI.verleng` (1) s erbij, tot hooguit `PROOI.max` (6) s. Opnieuw markeren (`prooiZet`) zet hem nooit lager dan hij al
  stond. De stand neemt `prooi` mee naar de gasten.
- **Bounty** (04-12-2026, op verzoek, omdat niemand de Pathfinder kocht: de extra schade voelde je niet): wie een prooi
  doodt (`vijandDood` roept `pfBounty`, zolang het merkteken loopt) krijgt `PROOI.bounty.goud` (1) goud extra, en uit een
  knikkerzak (`SPEER_KANS.pathfinder.jackpot`, 1 op 6, de zak blijft over de run) de jackpot van `PROOI.bounty.jackpot` (5).
  Was een ander de jager (`prooi.van`, gezet in `prooiRaak`, gaat mee met het vliegende vaantje), dan krijgt die
  `PROOI.bounty.merker` (1) goud als assist. De host beslist (`pfDoder` zoekt de doder zoals `tlogKill`) en stuurt een gast
  zijn deel met `pfb` (`pfBountyKrijg`). In Co-op gaat het in de eigen beurs (`mpcGoudErbij`, zonder melding), in een
  level met goud bij `goud`, in de sandbox alleen de munt; in een level zonder goud niets.
  Te zien en te horen: een gouden munt met +1 (+5 Jackpot! met draaiende stralen, +1 Assist) stijgt op uit het lijk
  (`pfMunten`, `pfHudTeken`, in de HUD na de lichtlaag zodat de nacht hem niet dooft), met een cha-ching in WebAudio en bij
  de jackpot een loopje munten met glans (`pfBountyGeluid`). Het vaantje boven een prooi krijgt een gouden gloed en een
  gouden stokje als nog een treffer genoeg is (`hp <= 1 + PROOI.extra`, in `prooiTeken`): er zit een bounty op.
  Bijgehouden per potje (`pfBonusStand`: in Co-op `pvp.coop.pfb`, anders `pfBonusLos`, terug op 0 in `goudBegin`):
  in de inventory staat bij de Pathfinder "Bounty this game: N gold from K kills, J jackpots" (`#invpfb`).
  Tester-logging: `effect.bounty` en `effect.bountyJackpot`.
- **De pijl aan de rand** (04-12-2026): staat een prooi buiten beeld, dan wijst een rood vaantje met een punt aan de rand
  van het scherm waar hij is (`pfHudTeken`, `PROOI.bounty.pijl`), voor iedereen, zodat het team de prooi vindt.
- **Sandbox:** Speer en spullen, Gif, **Pathfinder Spear** (`sbPathfinder`) en **Bounty jackpot** (`sbPfJackpot`: elke
  prooikill de jackpot, of uit de zak). Proefrit: `tools/pathfinder_bounty_test.js` (de munt, de jackpot, de verlenging,
  de pijl, het gouden vaantje en de inventory, met afdrukken als je een map meegeeft).


## De Ardhi-wapens: Ardhi's Grip, Ardhi's Reach en Ardhi's Roots (`ARDHI`, `ardhiStap`, `ardhiTreffer`, `ardhiWortelRaak`)

Hout met levende ranken en een botklauw, uit de winkel van Co-op (ardhi is Swahili voor aarde). Op verzoek van de
opdrachtgever (23-11-2026): de stok en de speer kozen hij uit Grok-platen, de namen, de kansen en de wortels ook.

- **Ardhi's Grip** (`ardhi`, Sticks, 80, na Hardwood): de derde keuze naast Lion Claw en Gold King (`sluit` is nu ook een
  lijst). Slaat als Hardwood (`stokHoutNu` geeft 4), de skin is `STOK.skins.ardhi` (`karakters/amir/stokken_ardhi/`).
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
  alleen bij jou. Proef: `node tools/mptest.js --ardhizien`.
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
  2 op 3, een korte worp 1 op 3, een steek 1 op 8, de lage zwaai 1 op 8 per geraakte vijand. Ver is: vol aangespannen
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
  dan de shove, is het een dier of baas, dan gewoon steken. Niet bij een razende bandiet, een springende schildbandiet,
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
- **Afkoeling** `koel` (2 s): zolang is een aanval een gewone steek. Geraakt tijdens de shove breekt hem af.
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
  schildbandiet, kruisboogbandiet, zweepman, kooiman, hyena).
