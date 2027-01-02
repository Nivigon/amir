# De haven van Ishmul (Stad 27)

**Status (31-12-2026): testlevel, wacht op Toms oordeel.** `STAD_27`, "Stad 27: Ishmul, The Harbour": de haven rechts van de Water Court, om vrij in rond te lopen. Tot
31-12-2026 stond hij in Kofara, als verlengde van The Dye Yard. Hij deelt nog de code en veel platen van die hof. Vijanden alleen met de knop `Fight`, geen einde, nog niet aan een map vast.

## De kleur van Ishmul

- **De platen.** `tools/haven_ishmul_bak.py` bakt `design/stad/haven/ishmul/` uit de okeren platen. Zolang `hvWit` aan staat (elk level met `verfhof.haven`) pakt `vhIm` de witte plaat uit `HV_ISHMUL`; de straat komt
  uit `tint_wit/`. Een ander level krijgt gewoon zijn oker terug (`vhLaadLevel`). Een nieuwe okeren plaat in de haven: zet hem in het script en in `HV_ISHMUL`.
- **Het paleis** staat in de verte (`HAVEN.verte.paleis`), dekkend gebakken met de kleur van de lucht: door een doorzichtig paleis scheen de zon heen. De bomen op de overkant zitten in `oever.webp`.
- **De vaarweg** (Tom, 31-12-2026: "het water moet in design wel een weg hebben om op het kanaal te komen"): links van de boot gaat de overkant open en loopt het water onder een brug door het kanaal op. Ook gebakken in `oever.webp` (`vaarweg`, `VAARWEG`). De brug heeft aan beide kanten een oprit die tot op het zand doorloopt (`opritten`); eerst was hij recht afgesneden en leek hij te zweven (Tom, 1-1-2027). Geldt voor Stad 27, 32 en 36.
- **De waterrand** (Tom, 1-1-2027: "bij rennen vind ik de water rand er raar uit zien boven"): de overkant schuift trager mee dan het water, dus die twee gleden langs een rechte snede. `hvRand` legt er `oever_water.webp` overheen (`waterrand` in de baktool): natte oever, een gebroken schuimrand en de spiegeling van de huizen en de brug, die uitdooft en zacht wiegt. Die strook schuift met de oever mee. Verandert `oever`, bak dan `oever_water` opnieuw.
- **Eigen platen voor de haven.** `galerij.webp` is de gewone galerij zonder hekje voor het open hijsluik. `poort_voor.webp` is de voorkant van de diepe stadspoort, lichter en warmer, zodat hij bij het pakhuis past (`poortDiepVoor`); de Water Court houdt zijn eigen kleur.
- **Het hout** (Tom, 1-1-2027: "trek de stijl recht met de galerijen en de deuren", "denk ook aan het andere hout"): twee soorten, zoals in de Water Court. Verweerd grijs voor wat buiten hangt en waar je op loopt (galerij, kraan, laadplatform, steiger, meerpaal), roodbruin voor deuren, luiken, rad, bakken, kisten, rekken en boot. `HOUT` en `DEUREN` in de baktool; verf, ijzer en mos houden hun kleur. Een nieuw houten voorwerp voor de haven komt ook in die lijst en in `HV_ISHMUL`.
- **Het groen** (`HV_GROEN`, `hvGroen`) is soberder dan in de Water Court: twee bomen, een paar potten, bougainville. De boom op de hoek staat voor de balen, alleen zijn donkere aarde ligt erachter (Tom, 31-12-2026): `HV_STAM` is de omtrek van de stam in de aarde, vast aan de boom.
- **De pijler** (`hvPijler`) staat op de naad tussen de muur en de aarde, links en rechts. De zwarte voorlaag alleen onderin: die schuift met de camera mee en dekt een naad maar op een plek af.
- **De witte vogels** (`KOE.plek.haven`, `KOE_HAVEN`): vijf van de zes plekken bezet, dus hier wel een paar tegelijk in beeld (notities/koereiger.md). Twee vliegen af en toe laag over het water (`hvVogels`). Niet 's nachts.
- De waslijn van The Dye Yard is weg: verf hoort bij Kofara.

## Wat er staat, van links naar rechts

De stadspoort (die met diepte, `POORT_DIEP` in notities/stad.md) met een wacht, een kraam, het pakhuis met een galerij, een rechte muur met een luifel en een opstapje omlaag, de lage steiger met de vrachtboot erachter, de kade met de
watermolen (het rad draait door een gleuf in de kade), en rechts weer een rechte muur met een luifel, met een watergleuf in de kade.

- **Hoogtes.** Drie loopvlakken: de galerij, de straat en de kade, en de steiger (net zo laag als de hofvloer van The Dye Yard). De steiger is
  net zo diep als de gewone vloer, en Amirs voeten staan er even ver van de rand als op straat (`HAVEN.dek`). Twee varianten, met de knop `Jetty` linksboven (`hvGrond`), tot Tom kiest: `Wood` (standaard,
  `steiger.webp`: planken in de lengte, en `steiger_onder.webp`: de balk, schoren en palen van de eerste steiger) en `Ground` (`straat.webp`, en eronder loopt de aarde door tot onderin beeld, zonder water). Onder de kade loop je door.
- **Links van de boot** staat alles `HAVEN.links` (2 Amir) verder naar links dan in de tekening: `hvLinks(m)` geeft daar de maat voor en `hvWalU(a)` rekent een plek om naar de maten van de muur (`HAVEN.wal`). De vloeren en deuren in `HAVEN` staan al op hun echte plek.
- **De muur links** (`hvWal`, plaat `wal.webp`, `HAVEN.wal`; in plaats van de linker trap): de straat houdt recht op (`rand`), met in de zijkant een deur onder een luifel.
  Omhoog: de rode kist (`kist_rood.webp`), luifel, straat; omlaag: van de rand lopen, of twee keer omlaag. `vhGrond` maakt er links een sprong van, en `hvStap` houdt hem voor de muur (`voet`).
  De drempel ligt op de looplijn (voeten 2,148) en de kist staat achteraan: je loopt er voorlangs. Een ding op de steiger hoort nooit op de looplijn zelf.
  De straat loopt door tot 11,35, zodat het gebouw aan de overkant (`huizen_l`) erop staat. De platen komen uit `tools/haven_wal_bak.py`.
- **De deur in de muur** staat dicht; met E gaat hij open en weer dicht (`hvDeurBij`, die eerst kijkt of het level een haven heeft, want hij wordt in elke stad gevraagd; `hvDeurE`, `hvDeurStap`). In `wal.webp` zit de open stand, het blad is `deur.webp` en draait om zijn scharnier links.
  Je kunt er nog niet in: Tom houdt open wat erachter komt. De deur hoort bij het pakhuis erboven: de waterdraagster gaat er beneden in en komt boven door de pakhuisdeur uit, en andersom
  (`stadLopers.wd.gang`, `wdGang`, acts `zijin` en `zijuit`). Zij doet hem zelf open en achter zich weer dicht.
- **De muur rechts** (`hvWalRechts`) is dezelfde muur, gespiegeld om `HAVEN.wal.spiegel`, met zijn eigen rode kist, luifel en deur (`hvDeur[1]`). De kade loopt er tot de hoek overheen, en je springt er van de luifel doorheen omhoog.
  De geheime ruimte ligt achter de muur van de kade en is gelijk gebleven.
- **De watergleuf** (`HAVEN.goot`, `hvGoot`) is de goot van The Dye Yard op x 28,62. Alleen daar ga je met twee keer omlaag door de kade.
- **Het eind van de kade** (`HAVEN.rand`, Tom, 31-12-2026): links buigt de kade 0,14 Amir af, en de vloer buigt mee. `hvKadeZak(a)` is de enige bron: de tekening (`hvKadeRand`), de vloer van de vijanden
  (`vloerBij`) en die van Amir (`hvPlats`, smalle opstapjes) lezen hem alle drie. Bij de rand houdt de kade op. Een onzichtbare helling door de steven heeft een avond live gestaan: iedereen liep dan door het hout heen, en Tom keurde dat af.
  Amir volgt de lijn precies (`hvOpKade` in `vhVolg`); de treden alleen gaven stapjes van een paar punten en dat liep niet lekker (Tom, 31-12-2026).
  `hvOpHelling` en `hvOpMax` zeggen de gewone looptests dat dit geen rand en geen wand is. Een stenen randje (`hvRandSteen`, in `hvVoor`) loopt voor de voetzolen langs: `steen` hoger dan 0,12 verbergt de hele voet.
  Wie aan dek vlak voor de kade staat zet zijn voorste voet achter de kade: `hvEindVang` bewaart dat stukje kade voor de personages, `hvEindTerug` zet het terug.
  De balen naast de deur (x 24,8) zijn een vloer: je kunt erop staan, maar de kade haal je er niet vanaf (Tom, 31-12-2026).
- **Zwarte voorlaag** (`HAVEN.voor`, aan het eind van `hvVoor`): silhouetten van de spullen van de haven, met de schuif van `VHV.par`. Alleen bij de twee muren: losse palen midden voor de steiger lazen als zwarte stompen.
- **De rand van het level** (`rand`) telt in pixels, de haven in Amir: op een groot scherm hield `rand: 2000` hem rechts tegen. Nu 6000; `loop` is de echte grens.
- **De boot.** Aan dek (`hvAanDek`) komt de zijkant van de boot voor zijn voeten langs (`boot_voor`, in `hvVoor`), het meest bij de boeg en de steven.
  De boot is de gewone boot, met een hoge boeg en steven. Lopend houden die Amir tegen (`HAVEN.dicht`), springend kom je er links en rechts overheen als je voeten boven de punt uit zijn (`punt`). Van de kade loop je er zo in: je valt achter de steven aan dek.
  Een creme pijltje (`HV_PIJL`, `hvPijlTeken`, dezelfde als bij de luifel van The Raid: `raidPijlVorm`) wijst waar je landt: links bij de boeg, rechts op de kade. Het komt op als Amir aan dek binnen 3,4 Amir van die kant is.
  De blauwe kist onder de boeg is de opstap terug aan boord. De voorkant is dicht: twee keer omlaag doet op het dek niets, Tom wil dat niet in een gevecht.
  Van de boeg op de luifel springen kan niet, ook niet met een sprint. Vanaf de kade kom je niet op het kajuitdak, wel via de balen aan dek.
  Vuur van de fakkel (`vsKool`, `vsPlassen`, `vsMuren`) dat op dekhoogte ligt, houdt een gat open in de voorlaag (`dek` in `hvVoor`), net als wie er staat.
- **Vijanden.** Knoppen links in beeld (`HV_SOORT`, `hvVijand`) zetten er tijdens het spelen een bij, rechts op de kade: `+ Bandit`, `+ Chaser`, `+ Shield`, `+ Crossbow`, `+ Hyena`; `Clear` haalt ze weg. `hvVechtZet` is de vaste opstelling van de test.
  Elke soort springt met een boog over de steven de boot in en uit, en over de boeg op de steiger (`hvSprong`, `HV_SPRONG`), bovenaan zijn eigen update. In de lucht staat zijn loopbeeld stil en heeft hij geen schaduw (`hvZweeft`).
  De bandiet en de chaser zakken na elke val 0,2 s door de knieen (`HV_ZAK`): dan kun jij slaan. Een nieuwe soort vijand in de haven heeft ook die ene regel nodig.
  Andere bewegingen, zoals de uitval van de schildman, houdt `hvKlem` na alle vijandstappen aan zijn kant van de rand.
  `hvVloerBij` geeft ze het dek en de kajuit als vloer, en de chaser ook de kisten, balen en luifels. Een gewone bandiet loopt naar beneden achter Amir aan (`hvAfKant`: van de kade de boot in, en over de boeg op de steiger), maar klimt niet:
  staat Amir recht boven hem, dan wacht hij daar (`hvWachtOnder`). De chaser klimt wel (`BAN_OP`), behalve als hij gewoon kan lopen (`hvZelfdePad`): hij kiest de dichtstbijzijnde trede die bij Amir uitkomt
  (`hvTrede`) en blijft bij die kant (`opKant`). De kruisboogschutter raakt je aan boord. Recht onder de boot kan een schutter aan dek je niet raken.
- **Balen en kisten** (`balen.webp`, `kist.webp`, bron `balenkist`) hebben een zichtbaar bovenvlak, zoals het rieten dak van een kraam. Zijn voeten staan ongeveer 0,11 Amir onder de achterrand; verander je de hoogte bij `hvProp`, pas dan de vloer in `HAVEN.vloeren` mee aan.
- **Routes.** De luifels links en rechts; blauwe kist, dek, kade; aan dek de balen en het kajuitdak; de tafel van de kraam, het dak van de kraam, de galerij. Twee keer omlaag zakt erdoor, behalve op het dek van de boot en naast de watergleuf.
- **Deuren.** Binnen is het net als buiten: twee vloeren met een ladder, en de twee deuren recht boven elkaar. Het pakhuis: de straatdeur onder, het laadluik boven.
  De molen: de deur aan de steiger onder, die op de kade boven.
- **Het rad** (`rad.webp`) is een open rad met tien losse, dichte bakken (`waterbak.webp`). Elke bak hangt met zijn ring aan een pen en is een slinger (`hvBakkenStap`): hij zwaait, loopt vol onder de straal
  en kantelt bij `HAVEN.rad.kantel` om leeg te gieten. Hij giet naar rechts, van het rad af; daarom staat de rechter pijler op 28,02 en loopt de gleuf tot 28,4, anders zit het gieten erachter.
- **De straal** (`hvVal`) valt vóór het rad langs, in het vlak van de bakken, en gaat in zijn geheel in een bak of er in zijn geheel langs. Hangt een bak onder meer dan de
  helft van de straal, dan vangt hij alles (`vast`); de onderkant buigt in ongeveer 0,2 s naar de bak toe of ervan weg (`mx`, `mb`, `HAVEN.straal.om`) en het spat van de rand. Wat er al onder
  viel gaat als los stuk verder (`los`). Kop en staart vallen met de zwaartekracht (`HAVEN.straal.val`), dus steeds sneller; de plons komt pas als de kop het water raakt.
- Het begin en het einde zijn eigen platen uit een tweede clip (kraan dicht, kraan open): `val_kop.webp` en `val_staart.webp`, acht beelden elk (`valeind` in `tools/haven_bak.py`).
- `hvKroon` is de plons zonder het stukje straal uit de clip. In een bak dekt de rand van de bak hem af (`hvSpatTeken`).
- **Leeggieten** (`hvGietTeken`): een lint (`hvLint`) om de lip heen en in een boog omlaag; de plons komt pas als de voorkant het water raakt. Druppels: `hvDrup`, met een kringetje (`hvKring`) waar ze het water raken.
- Het eerste rad draait alleen nog binnen, op de as (`tandrad.webp`).
- **Het vallende water** komt uit een Grok-clip op zwart: `val_straal.webp` en `val_plons.webp`, elk 24 beelden in een lus, op halve snelheid (`valwater` in `tools/haven_bak.py`). `hvVel` tekent een beeld, `hvStraal` een straal van elke
  lengte, `hvValTeken` de straal uit de goot (plakje voor plakje, eerst op een eigen doek, anders zie je ribbels; het lijf loopt onder de kop smal uit), `hvDun` water dat naar onderen dun wordt (overlopen en druipen). Onder de kade tekent `hvRadPlons` de plons en de nevel.
- **Het water.** In de molen zet E bij het tandrad de sluis dicht of open: het water uit de goot stopt van boven af, het rad loopt langzaam uit en komt weer op gang.

## Hoe de code werkt

- De haven gebruikt de code van de hof. `VERFHOF` is een `let`: `vhMaten(lv)` zet er de maten van de hof (`VERFHOF_HOF`) of van de haven (`HAVEN`) in,
  naar `verfhof.haven: true` in het level. `HAVEN` is `VERFHOF_HOF` met andere getallen erover.
- `HAVEN` rekent in Amir vanaf de linkerrand van het ontwerp (0 tot 33). Een level rekent in Amir van de hof: ontwerp min `HAVEN.nul` (9,574).
  y is 0 aan de achterkant van de straat en telt omlaag.
- Functies: `hvStap` (rad, sluis), `hvPlats` (dunne vloeren), `hvAchter` (de overkant), `hvTeken`, `hvVoor`, `hvRadTeken`, `hvKamer`, `hvWater`.
- **Het water** tekent het spel twee keer: in de verte, en over de grond van het spel heen (`hvTeken`). Vergeet je de tweede, dan zie je aarde tussen boot en steiger.
  De golven zijn 24 beelden die rond lopen (`golf_1` tot `golf_4`, zes per vel, `HAVEN.golf`) en in elkaar overvloeien; `haven_bak.py golven` rekent ze uit.
- **De plons** (`hvPlonsStap`, `hvPlonsBeeld`): 36 beelden van een hele golf uit de Grok-clip (`val_plons`, in slow motion opgenomen, in `HV_GOLF` s afgespeeld).
  De hoogte `h` veert op zolang er water valt en zakt met de zwaartekracht in als het ophoudt. `hvOpspat` gooit er losse druppels uit.
- `hvVerf` kleurt een plaat een keer om per stand van het licht en bewaart hem; geen filters per beeld.
- Een kamer met twee deuren: `hof2` en `hofDeur2` in het `binnen`-item (`vhKamerDeuren`), met `hofDeurH` en `hofDeur2H` voor de vloer waar de deur staat.
- Bomen en struiken vanzelf (`drawProps`) staan uit als `hvAan()`.

## Het geheim

`HAVEN.geheim`, `hvG` (de stand: `null`, `'bak'`, `'val'` of `'kamer'`), `hvGZ` (hoe doorzichtig alles ervoor is, 0 tot 1) en de functies `hvG...`.

- Bak 3 heeft een gouden spijker in de band (in `hvBakTeken`). Alleen in die bak kun je springen (`hvGOpen`; in Stad 27 in alle tien, zodat Tom niet hoeft te wachten; `hvGB` is de bak waar hij in zit), met een plons (`plons.mp3`, druppels en een kroon). Je zit er dan
  gehurkt in en steekt er met je hoofd bovenuit; springen haalt je er weer uit zolang de bak boven de kade is (`hvGSprong`).
- In `'bak'` en `'val'` tekent de haven Amir zelf (`hvGAmir`, met het beeld uit `hvGBeeld`): achter de bak, de kade en de pilaar. De gewone Amir is dan weg (`exeAmirWeg`).
- In de ruimte loopt en springt hij gewoon; `kop` houdt zijn hoofd onder het plafond. `muur` houdt hem een halve lijfbreedte voor de rechter muur. De lage vloer geldt alleen binnen de ruimte (`hvGBinnen` in `vhGrond`), anders zakken de mensen op de steiger mee.
- Met Amir erin kantelt de bak onderin niet vanzelf. Tussen de hoeken van `raam` (ongeveer 1 s, Tom 30-12-2026) kan hij eruit: naar rechts en springen tegelijk (`hvGSprong`, `hvGRechts`).
  Mwenge rolt in zijn eigen koprol: `HV_VUUR` zegt bij elk beeld van Amirs rol welk beeld van hem dezelfde houding heeft, en hoe ver hij daarin voorover hangt.
  Test iets nieuws hier altijd met allebei. Zijn vlam is uit zodra hij onder water is geweest.
  Het enige teken is een rimpel in het water vlak voor de muur (`rimpel`, in `hvKring`). Dan pas slaat de bak om (`hvGKiep`, maten in `HV_KIEP`), gaat er een plens water mee (`hvGGolf`) en verschijnt de opening.
- Springt hij niet, dan draait hij onder water door, met de muur gewoon dicht, en vanaf de hoek `uitstap` kiept de bak hem links boven de kade weer op straat (`hvG.kant` -1). Daar rolt hij verder met de gewone rol.
- Kopje onder (`hvGLucht`, maten in `lucht`): boven het water knappen vier luchtbellen een voor een, dan staat er "No air!" en kost het hem een half leven. Een keer per rit, en nooit zijn laatste.
- `hvGVal`: door het gat naar de balen (`balen`), met de beelden van zijn gewone koprol (`hvG.rf`, `ROL`) eroverheen tot op de vloer, en het water van zich af schudden.
  De druppels en het stof in de ruimte zelf zijn `hvGD`. De camera (`updateCamera`) is er iets eerder dan hij.
- Het spijkertje is er maar een op de `ronde` (7) rondes, in Stad 27 een op de `rondeTest` (2): `hvGNagel` wisselt het onder water. Zonder spijkertje kun je er niet in, behalve in Stad 27.
- De ruimte (`kamer`, `vloer`, `top`) ligt rechts van het water, achter de pilaar en de muur van de kade. `hvGBak` bakt hem een keer uit een geschilderde plaat met diepte
  (`schuilplek.webp`, Grok; een smokkelaarsplek met balen, een deur en een olielampje). `hvGLicht` laat het lampje flakkeren en het water over het plafond spelen.
  `hvGZ` laat hem pas opkomen als hij springt; de pilaar wordt dan doorzichtig en de ruimte komt over de muur heen.
- Buiten valt weg als hij binnen is (`hvGDk`, maten in `donker`; Tom koos dit op 30-12-2026): `stil` (2) seconden is alles buiten de ruimte zwart, dan komt het in `op` (1,6) seconden
  terug als donkere schaduw. De mensen en teamgenoten blijven licht: wie ze tekent geeft beeld en plek door aan `hvGLijf`, en `hvGDonkerTeken` knipt ze uit het donker.
  Vijanden gaan vanzelf mee: `hvGLijfVang` vangt alles wat er in hun stuk van de tekenlus getekend wordt, en ze vallen daar buiten de knip van `ruimteDicht`. Wie op de steiger voor de ruimte langs staat is een schim.
  Alleen spelend zijn vijanden hem kwijt zolang hij erin zit (`hvStil`, in `zichtVoor` en `vijandZiet`); komt hij eruit, dan zien ze hem weer (Tom, 31-12-2026).
  Zet je hier nieuwe mensen neer die een eigen tekenfunctie hebben, roep dan ook daar `hvGLijf` aan. Geen `ctx.filter` gebruiken, dat was veel te traag.
  Het geluid van het rad is er gedempt, net als in de molen (`hvKlVer`, `binnen: 3`).
- Op de balen kun je staan (`berg`: van, tot en de linker grens): een vloer in `hvPlats` die er alleen is voor wie in de ruimte zit. Op de vloer houden ze hem tegen.
- De kist staat in het level als `kisten: [{x: 0, geheim: true}]`. `hvGStap` zet hem op zijn plek, omdat die van de schaal van het scherm afhangt.
  Alleen wie in de ruimte is kan hem openen; je ziet hem samen met de ruimte opkomen.
- De deur (`hvGLuik`, E) komt uit in de molen, beneden (`uit`).
- Samen: het veld `vb` in de spelerstand (1 in de bak en tijdens het vallen, 2 in de ruimte). `hvGAnderWeg` laat hem en zijn schaduw weg, behalve als je er zelf ook zit.
  Stad 27 hangt nog niet aan een Co-op map; `node tools/mptest.js --schuil --spelers 2` zet er twee spelers in. De hoek van het rad loopt nog niet gelijk
  tussen spelers.
- **Niets verraadt wie erin zit** (Tom, 31-12-2026). Alles wat een teamgenoot laat zien of horen vraagt eerst `hvGAnderWeg(g)` of `hvGStil(p)`; de berichten die
  alleen beeld of klank zijn staan in `HV_STIL` (`hvGBericht`). Wat op de balen of de vloer blijft liggen valt weg met `hvGDiep(x, h)`: de balen liggen maar een paar punten
  lager dan de steiger. Vijanden kiezen hem pas als er niemand anders is (`hvGVerstopt` in `mpcDoel`), en de camera van wie dood is en meekijkt blijft staan waar hij het
  laatst te zien was (`hvGKijk`). Sterft hij binnen, dan blijft zijn lijf achter de muur. Maak je een nieuw effect of bericht voor teamgenoten, zet het hier dan bij en in de test.
- **Doffe klanken door de muur** (Tom, 31-12-2026, `HV_DOF`): wie bij het rad staat hoort heel zacht zijn slagen, vuur en grondklap, en een plof als hij na een sprong landt,
  zodat hij je kan lokken. Ook het aansteken van de fakkel bij de flex klinkt dof. Geen voetstappen. De emotes (flex, Rosa Jihad Bomber) zijn buiten niet te zien. Wie erin zit meldt het (`hvDofStap`, bericht `hvd`), wie buiten staat speelt het door een laagdoorlaatfilter (`hvDof`).

## De haven met de kraan (Stad 32)

**Status (01-01-2027): testlevel, wacht op Toms oordeel.** `STAD_32` is een kopie van `STAD_27` met `verfhof.kraan: true` (`hvKr()`), zodat Stad 27 blijft zoals hij is (Tom: "ik wil ze even separaat hebben").

- **De boot is geen vloer meer.** Vloeren met `'boot'` achteraan in `HAVEN.vloeren` vallen weg (`hvVloeren`), net als de afgebogen kaderand, de pijltjes en de blauwe kist. Van de kade val je op de steiger; een vijand springt (`HV_SPRONG.af`).
- **De knop `Boat`** (`hkRoep`) laat de boot komen met twee ladingen van drie (`HV_KRAAN.lading`). `HK.boot` is waar de boot is (weg, komt, er, gaat), `HK.fase` wat de kraan doet (`hkStap`: naarboot, zak, op, hijs, draai, los, af, terug).
  Varend wordt de boot eerder getekend, zodat hij achter het pakhuis vandaan komt (`hkBoot`). `Clear` haalt iedereen weg en stuurt de boot weg.
- **Het platform legt aan tegen de rand**, met de vloeren gelijk: achter de steiger of links tegen de kade. De eerste lading gaat naar de laag waar Amir staat, de tweede naar de andere.
- **Wie meelift** is een gewone vijand met `s.hvR`: `hvSprong` geeft hem aan `hkRijdt` (geen gedrag, niet te raken, geen balkje, niet in gevechtshouding) en `hkZet` zet hem na alle andere stappen op zijn plek. Eraf gelopen (`hkLoopAf`) is hij een gewone vijand.
- **De kraan** (`HV_KRAAN`, `hkKraan`, `hkPlatform`) staat op de lijn van de molenmuur, je loopt ervoor langs. Draaien is platdrukken: `HK.c` is hoe ver de arm naar links staat. Port Sikitu (Stad 34) gebruikt dezelfde functies met eigen maten (`SPOST.kraan`).
- **De bakken van het rad** zijn hier dicht zolang er een vijand leeft of de boot met vijanden onderweg is (`hkDicht`).
- Het geluid is dat van de lift (`takelen.mp3`), harder naarmate je dichterbij bent.

## De kraan bij de molen en de zoomknoppen (Stad 36)

**Status (01-01-2027): testlevel, wacht op Toms oordeel.** `STAD_36` is een kopie van Stad 32 met `verfhof.kraan: 2` (`hkTwee()`); boot, ladingen en vijanden zijn gelijk, alleen de kraan is anders. Stad 32 en Port Sikitu houden de oude.

- **Het waterrad is de blikvanger, de kraan niet.** Een dikke paal met een tweede rad op de molenmuur vond Tom te veel aandacht trekken. Nu staat de slanke mast op de kade, net achter de linkerhoek van de toren (Tom: "half erachter, precies op de rand van dit gebouw", daarna "nog een tikje naar links"). `hkKraan2` tekent hem voor de molen getekend wordt, dus de toren dekt zijn rechterrand en het eind van de balk af. Verder naar links dan `mast.x` 23,26 zie je een kier lucht ertussen. Op zijn plek staat hier geen vuurmand.
- **Niets wordt platgedrukt**: een kat (`hkKat2`, `hk2Kat`) rijdt over een vaste balk, zijn wielen en katrollen draaien mee met de weg die ze afleggen, en de touwen lopen naar de toren, waar het rad ze trekt. Het platform slingert na (`hkSlinger`).
- De kat kan niet tot de punt: `hkNieuw` zet daarom `HV_KRAAN.hang.y` en `HV_KRAAN.boot.c` per level.
- **De knoppen `Zoom out` en `Zoom in`** (`hvZoom`, `hvZoomStap`) gaan in vijf standen tot 0,36 van de gewone zoom; `hvZoomMaat` zit in `viewZoom`, en `hvZoomKijk` schuift de kade omhoog in beeld. Alleen in dit testlevel, om te kijken: in een gewoon level mag niemand meer of minder van de map zien.

## Het schema van de boot en de kraan (Stad 40)

**Status (02-01-2027): testlevel, wacht op Toms oordeel.** `STAD_40` is een kopie van Stad 39 met `verfhof.schema: true` (`hkPlan()`, maten in `HK_PLAN`). Tom: "de kraan is niet zichtbaar en spawned alleen wanneer nodig voor een fight of survival. Boot komt en gaat en vertrekt rustig en is ook delen niet aanwezig".

- **Rustig** (`HK.rustig`) komt en gaat de boot vanzelf, zonder vijanden: 1 tot 2 minuten weg, 45 tot 90 s aan de kade (`HK.wacht`). De bakken van het rad blijven dan open. Tijdens een gevecht komt hij niet uit zichzelf.
- **Gevecht** (knop `Boat`): ligt er een rustige boot, dan vaart die eerst weg (`HK.roep`). De kraan draait uit zodra de boot met vijanden onderweg is en is klaar voor hij aanlegt; na de laatste lading draait hij weer weg (`HK.uit`, `hkDraai`).
- **Geen paal.** De balk zit achter de molentoren vast (Tom vroeg of de paal dan ook weg is). Het draaien is platdrukken in de code; het met Grok animeren staat op de ideeënlijst.
- **Knop `Waves`** (`hkGolven`, `HK_RONDE`): tien rondes, vijf met de boot, de eerste nooit, nooit drie keer hetzelfde achter elkaar. De anderen komen uit de twee deuren in de muren bij de steiger (`hvR.fase` 'deur') en van de zijkanten, net buiten beeld.
  `hkKies` geeft elke vijand een ingang vanwaar hij bij Amir kan komen: alleen de chaser klimt, en van de straat links gaan de schildman en de schutter niet naar beneden.
- **Het strookje water** tussen de kade en de molen in Stad 39 kwam door `een/brug_straat.webp`, die bovenaan deels leeg was. Een plaat uit `plein.webp` begint pas op rij 47.

## De Water Court en de haven als een geheel (Stad 39)

**Status (01-01-2027): testlevel, wacht op Toms oordeel.** Tom: "het moet 1 geheel worden", "de poorten is maar 1 poort he dat is namelijk dezelfde poort". De gewone Water Court, Stad 27, 32 en 36 blijven zoals ze zijn.

- **Indeling.** Links staat de Water Court van `MP_ISHMUL_LEVEL` op zijn eigen x, maar op straathoogte (in Ishmul ligt hij 140 hoger, op treden). `verfhof.een: { poort, links, zicht, start }` zet die aan: `vhZet` hangt de haven aan de poort op x 6940, op elk scherm opnieuw, want een Amir groeit mee en een wereld-x niet. Wie links van de poort staat houdt daarom bij een ander venster zijn x (`vhStap`), rechts ervan zijn plek in Amir.
- **De verte** (`stadAchter`) tekent links van het midden van de poort de huizen van de stad en rechts die van de haven; de naad valt achter de poort. Er is maar een paleis (`hvEenPaleis`): bij de poort gaat hij over van wit en dichtbij naar blauw en ver weg. Met twee losse paleizen zag je er bij de poort twee.
- **De straat** is overal die van de Water Court, ook onder de grond (`stad.onder`), tot de muur van de kade; `HAVEN_EEN.grens` laat de stoep doorlopen tot voorbij de poort.
- **De platen** in `ishmul/een/` (`HV_EEN`, `tools/haven_een_bak.py`, na `haven_ishmul_bak.py` draaien): leem en bakstenen van de Water Court op pakhuis, molen en aanbouw, grijzere huizen erachter, en een palm achter de kraam.
- **De rand van de kade** loopt als vierkante stenen door tot de hoekpijler (keuze van Claude uit de drie voorstellen, Tom heeft nog niet gekozen).
- In de Water Court zijn de winkels en de deuren hier dicht; het gaat om het beeld en het lopen.

## Assets

`python3 tools/haven_bak.py` maakt alles in `design/stad/haven/` uit de zes Grok-platen in `bron/` en stukken van The Dye Yard (of een deel: `gebouwen`, `boot`,
`steiger`, `grond`, `spullen`, `valwater`, `valeind`, `voorlaag`, `verte`, `water`, `golven`). Daarna `tools/gen-offline-manifest.py`.

Een spelbeeld van Kofara als enige referentie gaf Grok meteen de goede stijl. Voor losse spullen werkte "flat orthographic front elevation like a stage prop cut out of board".

## Nakijken

`node tools/haven_test.js` (of een deel: `lopen`, `springen`, `boot`, `geluid`, `deuren`, `geheim`, `mwenge`, `kraan` voor Stad 32 `kraan2` voor Stad 36, `kraan3` en `geheel` voor Stad 39, `schema` en `golven` voor Stad 40), en `node tools/haven_test.js foto <map>` voor schermbeelden bij dag, avond en nacht.
De maten van de hof zijn gedeeld: draai na een wijziging aan `vh`-functies ook `tools/verfhof_test.js`.

## Het geluid van het rad

`HAVEN.geluid`, `hvGeluid` (elk beeld), `hvKlSpeel` (losse geluiden), in `sounds/haven/`. Tom koos ze uit vier versies per geluid (29-12-2026).

| bestand | wanneer |
| --- | --- |
| `bak` (lus) | zolang een bak de straal opvangt; de toon loopt op met hoe vol hij is |
| `val` (lus) | als de straal onder de kade in het water valt; zacht zolang hij nog onderweg is |
| `rad` (lus) | zolang het rad draait; trager en zachter als het uitloopt (sluis dicht) |
| `leeg` | een keer per bak die begint te gieten |
| `piep` | op het keerpunt van een flinke zwaai, hooguit eens per 2,6 s |
| `plons` | als je in de bak met het spijkertje springt (versie 4 van vier, gekozen door Claude) |

- Bij het rad (tot 2 Amir) op volle sterkte, daarna zachter. Binnen in de molen gedempt, met vooral het hout; in het pakhuis bijna niets.
- De knop `Wheel sound` linksboven opent de schuiven (`hvMixZet`): een per geluid en `Total`. De standen blijven bewaard in de browser
  (`amir_haven_geluid`); `Copy` zet ze op het klembord, `Reset` zet ze terug op `HAVEN.geluid.vol`. Heeft Tom de standen vast, zet ze dan daar neer en haal de knop weg.
- De lussen hebben 0,3 s van zichzelf voor en achter, zodat je de stilte van een mp3 niet hoort: `tools/haven_geluid.py` maakt ze uit `sounds/haven/bron/`.
- Test: `node tools/haven_test.js geluid`.
