# De karavaan (KV)

Op verzoek van de opdrachtgever (13-12-2026): een kar met hyena's en een escort die Ishmul in rijdt en op de brug stopt,
stap 1 van de overval op het konvooi. Het hele plan (de cutscene in de savanne, de opstapjes naar de daken, laag liggen,
de camera die naar beneden kijkt) staat in het project in `claude/kar_overval.md`; hier staat wat er gebouwd is.

## Wat er is

- **De kar**: twee karren in `KV.karren` (zie "De grote en de kleine kar" hieronder). De grote is `design/karavaan/kar.png`
  uit Grok (`be79e5a0`, verkleind tot 1600 breed, de dissel 120 px korter dan de bron `bron/kar_lange_dissel.png`),
  1,3 Amir hoog (`KV.hoog`). Getekend in `kvTeken` op de plek van de wapenrekken (achter de vijanden), met een schaduw,
  een klein hobbeltje en twee wielen die meedraaien (de plaat zelf, geklipt op een cirkel en gedraaid om het wielmidden).
- **Het rijden**: `level.karavaan: {stop, rit}`. `KV.wacht` (2 s) na de start vertrekt hij `rit` wereld-px links van
  `stop` en rijdt met `KV.v` (170, het loopje van de hyena) naar rechts; hij remt eenparig af (`KV.rem`) tot zijn midden op
  `stop` staat. `kvReset` in de herstart, `kvUpdate` per beeld, `kvGeluid` het wielgeluid.
- **De leden**: gewone spawns in het level met `kv` (hun plek in Amir voor (+) of achter (-) het midden van de kar). De
  spawnlus slaat ze over, de laders zien ze wel (hun frames komen achter de laadpoort binnen). `kvStart` zet ze neer
  (hyena, bandiet, kruisboogbandiet, schildman) met `kvPlek`. In de rust van het zicht roept hun eigen update `kvLid`:
  meelopen in hun loopset (het tempo van de benen geschaald op `KV.natuur`), of stilstaan bij de stop (bandiet idle,
  schutter in de mikhouding, schildman in zijn wacht, hyena in een trage dreig-idle). Elke hyena begint op een eigen frame.
  `scheidMobs` en het opruimen van een verre hyena slaan een lid over.
- **Verre kant**: `kvAchter: true` in de spawn. Hij staat iets hoger (`KV.diep`) en wordt in de verre laag getekend; daarna
  tekent `kvTussenTeken` de kar nog eens in een strook om hem heen (`KV.achterHalf`), zodat hij achter de bak loopt.
- **De lagen** (`kvLagen`, 13-12-2026): de vijandblokken in de tekenlus (hyena's tot en met zweepmannen) lopen met een
  karavaan twee keer, met `kvLaagLijst`: eerst wie aan de verre kant loopt (`kvVerLid`: `kvAchter` in formatie, of een
  hyena met `kvDiep` boven 0,5), dan `kvTussenTeken` (de dissel over de verre trekkers, de bak over de `kvAchter`-leden),
  dan de rest. Elke vijand komt per beeld een keer aan de beurt; de bouten van de kruisboog alleen in de laatste laag.
  Daarvoor lag de strook van de bak ook over een nabije hyena naast een verre schutter, en stond een verre mens voor een
  nabije hyena omdat de mensen na de hyena's getekend worden.
- **Alarm**: ziet een lid Amir (het zicht maakt hem wakker), of wordt er een geraakt of gedood, dan `kvAlarm`: de kar remt
  twee keer zo snel, alle leden zijn wakker en gewone vijanden, "The caravan guards spotted you!".
  Na het alarm blijven ze op jacht (`kvJacht`, op verzoek 13-12-2026): ze gaan niet terug in rust als ze je even niet
  zien (`zichtWaakMet`), dus een schutter die je kwijt is loopt je in zijn gewone tempo achterna in plaats van stil te
  blijven staan. Proef: `node tools/karavaan_schutter_test.js`.
- **Paren hyena's**: de verre hyena van een paar (`kvVer: true`, in de verre laag getekend) loopt schuin
  achter zijn maat, iets hoger en donkerder (`KV.ver`, `kvDiepZet`); bij alarm schuift hij in een halve seconde naar voren.
- **Sack o' Fangs** (op verzoek, 13-12-2026): twee zakken achterop de kar achter de kist (`KV.zak`). Bij alarm vallen ze
  eraf, naar achteren tollend, en uit elke zak kruipt een slang die de spelers aanvalt; de soort komt uit een knikkerzak
  van groen, zwart en knock (regel 16, `kvSlangTrek`), dus nooit twee dezelfde. De lege zak ligt nog even op zijn kant.
- **Geluid** (14-12-2026, `KV.wiel`, `kvWielStap`): de bestanden in `sounds/karavaan/` (zie de README daar). De loop
  `rol_zand.wav` zolang de kar rijdt, naadloos via de AudioContext (`geluidAc`, een `AudioBufferSourceNode` met `loop`,
  `kvLoopAan`), dus via `volMaster` en de schuif Sounds. Volume en een klein beetje toonhoogte (`KV.wiel.toon`) gaan mee met
  `kv.v`, zachter op afstand (`KV.hoor`, `kvWielVer`), en bij vertrek komt hij in `KV.wiel.inloop` s op. Op de brug van
  Ishmul waar hij stopt (`kvOpBrug`: een rivier met `brug: true` plus de oever, of de stenen boogbrug `BOOG`) vloeit hij in `KV.wiel.xf` s over naar `rol_brug.wav` (gelijke kracht) en
  eraf weer terug; beide loops lopen naast elkaar, de mix kiest. Om de 1,6 tot 4,2 s (`KV.wiel.tussen`, een wisselende
  tussentijd) een geluid uit een knikkerzak (`kivZak('kv_wiel')`, regel 16): `kraak1` tot `kraak3` elk twee keer, `hobbel`
  een keer. `start.mp3` bij het vertrek (wacht naar rij), `stop.mp3` bij het begin van het remmen, ook bij het snelle remmen
  van het alarm; staat hij stil, dan is de loop uit. Per bestand een eigen volume (`KV.wiel.vol`), want ze zijn niet even
  hard gemixt. Een gast in Co-op doet hetzelfde met de stand van de host (`kvGastStap`, `kvVan`): de overgangen komen uit
  wat er verandert (`kvW`). Proef: `node tools/karavaan_geluid_test.js` (een gewone rit en een met alarm in Stad 20).
- **Infaden voorbij de rotswand** (`KV.infade`, `kvAlfa`, `kvKarAlfa`, 14-12-2026): de rit (`rit` links van `stop`) begint
  in The Caravan en The Heist achter de rotswand van Ishmul. Wat links van de wand plus `van` (0,6 Amir) rijdt is
  onzichtbaar, daarna fadet het in over `lang` (2,5 Amir). Per vijand op zijn eigen x (dus ook bij een gast, en ook een lid
  dat na het alarm nog uit de rots komt), de kar op zijn achterkant, met de zakken, kooitjes, dissel, schaduw en het
  wielstof; de balken boven het hoofd (`vijandHpBalk`, `schildHpBalk`) pas als hij helemaal te zien is. Alleen in een level
  met `karavaan` en een rotswand, en alleen als er een kar is (`kv`): anders waren op Ishmul met karavaanrondes de dieren
  en kruisbogen van een gewone ronde links onzichtbaar (fix 14-12-2026). En alleen voor een lid van de karavaan
  (`kvLid`, blijft na het alarm) dat nog nooit helemaal te zien was (`kvZien`): een bandiet die Amir naar de savanne
  achterna loopt verdween anders achter de rots (fix 14-12-2026). Beide velden gaan met de stand mee naar de gasten. De
  timing van de rit blijft zoals hij was.
- **Stof rond de wielen** (`kvWielStof`, `KV.wiel.stof`): kleine wolkjes (`puffWorld`) bij elk wiel, meer naarmate hij
  harder rijdt, naar achteren geschopt; bij het remmen meer en naar voren (de wielen slepen), op de brug weinig (steen),
  niets als hij stilstaat. Ook bij een gast.

## De kar breekt de grondklap (14-12-2026)

Op verzoek: de grondklap was in The Heist veel sterker dan de speer (de escort loopt in een rij, de golf rolt over de
rij). Nu houdt de kar de golf tegen (`KV.klap`):

- **De blokkade** (`kvKarSpan`, `kvKarGolf`): de bak van de kar, van de achterkant tot het eind van het platform (de
  dissel niet), op de vloer van de kar. Een golf die er van buitenaf in rolt, houdt op aan de rand (`gkUpdate`, de golf
  krijgt `kar`); wie naast de bak staat of aan de andere kant raakt hij niet (`gkRaak.ver`). Komen de stokken al voorbij
  de rand neer, dan houdt hij meteen op (`gkInslag`, `tegenKar`, in het bericht `gk` als `kk`). Begint de golf naast de
  kar (Amir staat er zelf naast), dan rolt hij gewoon langs. Een klap van een dak telt niet.
- **Wat je ziet en hoort** (`kvKarKlap`, bij iedereen die de golf ziet): het stof spuit omhoog langs de kar en een beetje
  terug naar de klap, niet naar voren (`kvKarPluim`; de gewone pluim van de kam blijft weg), de kar wipt en trilt even (`kv.wip`,
  `kvHobbel`, `kvSchud`; geen extra schermschok, die geeft de grondklap zelf al), stof bij de wielen, en de geluiden van de kar: `hobbel.mp3` en een van de drie kraken (een
  knikkerzak, `kivZak('kv_klap')`) via `kvWielSpeel`.
- **De kar schuift** een klein stukje van de klap weg en rolt uit (`kv.duw`, ongeveer `v / rem` = 0,15 Amir); de wielen
  draaien mee. Alleen bij de host, de plek gaat met `kvs` mee naar de gasten. De gevallen dissel, de zakken en de kooitjes
  schuiven vanzelf mee (ze worden op de kar getekend).
- **Wiebelende items** (`level.karavaan.wankel`, `KV.wankel`): een zak met een slang voor op het platform en een kooitje
  met schorpioenen op de bok (de kleine kar: voor op het deksel). Ze wiebelen, vallen niet bij het alarm, alleen als een
  grondklap de kar raakt, en dan naar de klap toe (`z.valDir`). In The Heist telt een wiebelende zak die nooit viel niet
  mee voor het einde van de ronde. Nog in geen enkele puzzel van The Heist: eerst voelen in Test 110.
- **De uitleg** bij The Heist (lobby en laadscherm, `RAIDKAART.teksten.heist`): "A sturdy cart blocks shockwaves like
  Ground Slam."
- **Test 110** (`TEST_110`, gebouwd op Stad 20): de kar staat al op de brug (`karavaan.staat`), Amir begint links ervan
  achter de rug van de escort, met de wiebelende zak en kooi. `readLevel` laat `kar`, `staat`, `zakken` en `wankel`
  van `karavaan` (en `gkCoop`) door; eerst viel alles behalve `stop`, `rit` en `dak` weg. Proef: `node tools/karslag_test.js`.
- De puzzels van The Heist zijn nog met de oude grondklap gemeten (`tools/karavaan_puzzel_sim.py` kent de kar niet).

## Stap 2: naar de daken

`KV.melding.na` na de start: "Quick, a caravan is coming. Hide on the roofs!" (`flashHint`), en de tijdelijke opstapjes
verschijnen: gewone `opblokken` met `kv: true` (`kvTrapAlfa`, inaden en uitfaden). Een opstapje kan nu ook op een galerij of
dak staan (`op`: de hoogte van die vloer). Per huis aan de brug (gevel 0 rechts, gevel 1 links) een trap van vier: op straat
laag (151) en midden (301) tot onder de galerij (401), op de galerij laag (552) en midden (702) tot onder het dak (771); een
sprong is 208 (0,83 Amir) en de galerij en het dak zijn dun, je springt er van onderaf doorheen (getest: van elk midden kom
je op de galerij en op het dak). Zodra de kar vertrekt (en bij alarm) faden ze weg: wie er nog op staat kan eraf, niet meer
op (`kvBlokDraagt`).

## De wijzer: de pijl en het spook (Tom, 28-12-2026)

Bij elke karavaan met een dak (`kv.opDak`: Stad 20, The Caravan, The Heist, de karavaanrondes op Ishmul), zolang de kar wacht en
je zelf nog niet op een dak staat (`KV.wijs`, `kvWijsStap` vanuit `kvDakStap`, `kvWijsTeken` na de personages; ieder ziet zijn eigen):

- **De pijl**: de crème pijl van de poort van Ndarakwe (`raidPijlVorm`) staat op je volgende opstapje van de dichtstbijzijnde trap.
  `kvWijsTrappen` leest de trappen uit `level.opblokken` met `kv` (opstapjes, de galerij, het dak). Moet je recht omhoog door de
  galerij of het dak, dan wijst hij boven je hoofd omhoog; is het opstapje buiten beeld, dan wijst hij aan de rand opzij. In een
  sprong blijft hij staan (`P.h` volgt alleen als je ergens op staat), en hij wisselt pas van trap als de andere `houd` dichterbij is.
- **Het spook**: midden op het dak staat Amir zelf, half doorzichtig met een warme gloed, in je eigen outfit (`kvSpookBeeld`, een keer
  gebakken per karavaan). Ook een vuurspuwer ziet Amir met de speer. Sta je op het dak, dan faden de pijl en het spook weg.

## Stap 3: verstopt op het dak

Op verzoek (13-12-2026) hoeft Amir niet te bukken: op een dak (`kvOpDak`, de daken van `stadPlats`) is hij verstopt, en dat
staat in de witte tekst: "When you leave the roof they will attack you. Wait for all team mates to have their spots" (van het dak af is pas als je
er horizontaal af gaat: springen op het dak mag)
(`KV.dak`). Die tekst blijft in beeld tot de kar vertrekt (`kvDakStap` zet hem steeds terug). De kar vertrekt pas als
iedereen `KV.dak.klaar` s op een dak staat, zonder tijdslimiet; nu telt alleen Amir, in Co-op tellen straks de
teamgenoten mee. Op een dak ziet de karavaan je niet (`kv.verstopt` in `vijandZiet`); spring je eraf, dan wel.
Met `dak: false` in `level.karavaan` vertrekt de kar gewoon na `KV.wacht`.

## Stap 4: de camera kijkt omlaag

Zolang Amir verstopt op een dak staat en de kar onderweg is of stilstaat, kijkt de camera omlaag naar de straat (Amirs
hoofd blijft bovenin beeld, `KV.cam.kop`) en schuift hij naar de kar toe (`KV.cam.naar`, begrensd door `KV.cam.rand` zodat
Amir in beeld blijft): `kvCamAan`, `kvCamY` in `updateCamera`, `kvCamX` bij de horizontale camera. Gaat hij van het dak, dan glijdt de camera terug naar gewoon (`KV.cam.v`). Na het alarm blijft het beeld zolang hij op
het dak blijft (op verzoek, 20-12-2026: sprong een teamgenoot eraf, dan schoot de camera van wie nog op het dak stond midden
in het gevecht terug naar zijn poppetje); is hij er na het alarm eenmaal af, dan blijft het uit, ook terug op een dak (`kv.camLos`).

## Co-op: The Caravan (een keer uitspelen)

Op verzoek (13-12-2026) een Co-op map: `MP_KARAVAAN_LEVEL` (Ishmul uit `MP_ISHMUL_LEVEL`, zonder burgers op de straat van Ishmul; sinds 14-12-2026 staat het volk van Ishmul wel in de Water Court, een veilige plek waar de karavaan nooit komt;
de leden en opstapjes van Stad 20). Links is de map sinds 14-12-2026 precies Ishmul (de rotswand op -4590, dezelfde grond en
planten); daarvoor liep de savanne zoals in Stad 20 door tot de wand op -9300, en zag je aan de rand de witte stadsvloer
onder de rots (de savannegrond hield op bij -9800). The Heist neemt het over, in de lobby `karavaan` ("The Caravan (one run)", niet in Random map),
`MPC_KAARTEN.karavaan` (de instellingen van Ishmul, alleen overdag, `karavaan: true`). Geen rondes: `mpcHostStap` geeft het
door aan `kvCoopHostStap`. Daar laat de host na een korte adem de karavaan los (`kv.pauze`). Tot 14-12-2026 ging eerst de Water Court open
om te winkelen, maar dan kon je ver voorbij de wacht doorlopen; op verzoek houdt de map nu op bij de wacht, zoals Ishmul. Iedereen die leeft op een dak
(`kvAllenOpDak`, de plekken van `mpcPlek`) laat de kar vertrekken; gaat er daarna een horizontaal van het dak af, dan is
het alarm voor iedereen. Het konvooi dood na het alarm is gewonnen (`mpcEinde` met `kar: 1`, "The caravan is yours!"),
iedereen dood is verloren. De host stuurt de stand van de kar tien keer per seconde (`kvZend`, bericht `kvs`); een gast
neemt hem over (`kvVan`) en doet zelf de tekst, de camera en het geluid (`kvGastStap`). De leden gaan met de gewone stand
van Co-op mee. Op het dak ziet een lid je niet, per doel (`vijandZiet`, bij de host staat world dan op dat doel).
Testen: `node tools/mptest.js --karavaan --cb --spelers 2 --breed 960 --hoog 540` (`--cb` de kleine spriteset, anders past
het geheugen voor twee vensters niet).

## Testlevel

Stad 20: The Caravan (`STAD_20`, City tests). Ishmul zoals Stad 18, zonder burgers (geen volk, lopers of dadelverkoper), maar de savanne loopt verder naar links (de rotswand op
-9300), zodat de karavaan van buiten beeld komt. Je begint rechts van de brug: blijf je op straat staan, dan zien de
schildmannen je vlak voor de brug en is het alarm. Proef met Playwright: `world` ver naar rechts en de camera op de brug
(`stadTrapCamX`), dan rijdt hij door tot de stop.

## Puzzels (plan)

De lijst met 30 konvooien en een cijfer per wapencombinatie staat in `notities/karavaan-puzzels.md`, gemeten met
`tools/karavaan_puzzel_sim.py`. Ze spelen in **The Heist** (`HEIST`, gebouwd 13-12-2026), zie hieronder.

## The Heist (gebouwd, 13-12-2026)

Een Co-op Survival map (ook Co-op solo): Ishmul met rondes, en elke ronde een karavaan in plaats van vijanden uit de deuren.
In de lobby `heist` in `MP_KAARTEN.coop`, niet in Random; de blokken Scaling, Enemies en Time of day van Survival staan er
niet (`niet: ['heist']` in `MP_BLOKKEN`), Shop wel. Op verzoek (13-12-2026) heeft The Heist eigen instellingen:

- **Rounds** (`kaartRijen.heist` in het blok): de pauze tussen de rondes (vanaf 1 s in plaats van 5; `heistHostStap` gaat
  via `mpcVolgendeRonde`, dus `R.pauze`), het beginniveau (`heistBegin`, 1 tot 10) en hoeveel leden er na niveau 10 per
  ronde bij komen (`heistErbij`, 1 tot 3). `heistNiveau(r, R)` geeft het niveau `d` (ronde plus beginniveau min 1), de
  puzzel `n = min(d, 10)` en de extra leden.
- **Enemies** (blok `heistvij`, `HEIST_VIJ`, `heistUit`): elke soort uit de konvooien aan of uit. Een uitgezette soort wordt
  op dezelfde plek een bandiet of een chaser (`heistVervang`, `heistSoortNu` in `heistSpawns`), ook bij de extra leden.
  De hyena's trekken de kar en staan vast aan. Van bandiet en chaser blijft er een aan, en de vervanger staat altijd aan
  (`heistVijKlopt`). Snakes uit: geen zakken op de kar.
- **De kist op de kar** (`heistKist`, `HEIST.kist`): is het hele konvooi dood, dan gaat de kist open (het praatteken, `PRAAT`, boven
  de kar, een wolkje als je ernaast staat). E bij de kar (`heistKistE`) geeft ieder `4 + 2 x d` goud (niveau 1: 6, niveau
  10: 24, daarna blijft het 24, Tom 22-12-2026); een ronde overleven is 5, een kill 1 tot 3. De host beslist (`{t:'hk'}`, een gast vraagt
  met `{t:'hkE'}`). Is alles dood en de kist nog dicht, dan wacht de ronde er `HEIST.kist.wacht` (15 s) op; daarna blijft
  hij open tot de volgende kar. Alleen overdag (`versies: ['dag']`), geen arena.

- **De puzzels** (een tot drie spelers; met vier `HEIST.vier`, zie onder): `HEIST.puzzels`, de dertig uit de simulatie plus per niveau vier extra (`d` tot `g`, 13-12-2026, ook uit de pool van de simulatie, opnieuw gemeten met 300 potjes en binnen de cijferband van hun niveau; het cijfer staat erachter), zeventig samen, zodat elke ronde vaak anders is. Op 13-12-2026 kwamen er 33 bij (`h` en verder) met de kooiman, Reinier (vanaf niveau 6) en kooitjes met schorpioenen, gemaakt en gemeten met `tools/heist_nieuw.py` (600 potjes, elk binnen de band van zijn niveau): 103 samen, tien of elf per niveau. De kooiman is gemeten zoals Tom hem nerft (een treffer, alleen na zijn slag, niet door hem heen). Reinier zit er twee keer in op niveau 6 tot 8 en een keer op 9 en 10: de generator vond daar geen tweede binnen de band. Elk konvooi heeft een mens en minstens twee hyena's: die trekken de kar (op verzoek, 13-12-2026). Wie er minder had kreeg hyena's bij de dissel (plek 1,0 en 1,6); dat maakte hem zwaarder, dus alles is opnieuw gemeten (300 potjes) en per cijfer opnieuw over de niveaus verdeeld. Niveau 1 en 3 zijn aangevuld met nieuw samengestelde konvooien en de andere tekorten uit de pool; waar een niveau te vol werd vielen de konvooien die het verst van het midden van de band lagen af. Op 13-12-2026 (na de trekkers naast de kar) zijn alle zeventig opnieuw gemeten op de plekken waar het spel ze echt neerzet (`karavaan_puzzel_sim.py --heist`, 600 potjes) en op hun cijfer opnieuw verdeeld, zeven per niveau; de ids volgen het nieuwe niveau. De eerdere metingen gingen uit van de plekken in de lijst, zonder de korte kar en de dissel. Op 17-12-2026 bleek dat die controle de hyena's telde en niet hun plek: acht konvooien hadden minder dan twee hyena's in `KV.trekZone` (een hyena achter de kar trekt niet), en Sand Hounds (7b) reed met nul. De hyena's achter de kar staan nu aan de dissel (3g, 4c, 5e, 7b, 8g, 9f, 10f); Elite Scout (4e) hield zijn hyena achter de kar en kreeg er een trekker bij, en Night Shift (9f) verloor een kruisboog, zodat beide binnen de band van hun niveau bleven. Alle acht opnieuw gemeten (`--heist --n 600`). `tools/levelcheck.py` geeft nu een FOUT voor elk konvooi met minder dan twee trekkers (`heist_trekkers`). Het cijfer staat in elk konvooi als `c` (sinds 14-12-2026; daarvoor als commentaar), naast `id`, niveau `n`, `naam`, `stop`, `leden` als
  `[soort, plek in Amir]`, `zakken` als lijst slangsoorten). `HEIST.soort` zet een soort uit de simulatie om in een spawn
  met `kv` (elite: `elite: true`, vijf levens zoals `MPC.elite`; chaser: `chaser: true`; schb_m/schb_g: `niveau`
  moeilijk/makkelijk, de makkelijke in het bruine kleed via `schildKleur`) en geeft `mpSoort` mee, zodat een kill punten en
  goud geeft (`mpcKillKijk`). Staat een lid dichter dan `HEIST.samen` bij een lid ervoor, dan loopt hij aan de verre kant
  (`kvAchter`, een hyena `kvVer`).
- **De rondes** (`heistHostStap`, vanuit `mpcHostStap`): ronde n trekt een puzzel van niveau min(n, 10) uit een
  knikkerzak per niveau (`heistTrek`, regel 16); na niveau 10 komen er per ronde leden achteraan bij (`HEIST.extra`,
  `heistErbij`); het beginniveau schuift alles op (`heistNiveau`).
  `heistStart` zet `level.karavaan` (stop, zakken, `heist: true`) en `level.spawns` en roept `kvReset`; de host zet hem
  meteen los, de gast krijgt `{t:'kvn', id, x}` en wacht op de stand (`kvVan`). De ronde is om als er alarm was, alle
  leden dood zijn, de zakken leeg zijn en `mpcLevend().n` nul is (de slangen uit de zakken krijgen `mpSoort: 'slang'`),
  en de kist op de kar geplunderd is of zijn wachttijd voorbij is.
  Dan rondegoud, en na `winkelNa` rondes de Water Court met Duka (de gewone `naarWinkel`), anders de pauze.
- **De zweepman** loopt nu ook mee in formatie (`kvLid` met `'zwm'`, `KV.natuur.zwm`), alleen in The Heist.
- **De kooiman en Reinier** (13-12-2026, op verzoek): `HEIST.soort` kent `kooi`, `kooi_d` (de duel, `duel: true`, zonder
  de vogel-intro: `vogelGedaan`) en `reinier`. Ze lopen mee in formatie (`kvLid` met `'kooi'`: de sleep-set `drag`, stil
  beeld 0; met `'rei'`: `st` loop of rust, `KV.natuur.rei`). Bij alarm gaat Reinier op je af (`nader`, zoals in
  Co-op). Reinier zit alleen in vooraf gemeten konvooien vanaf niveau 6; met de chip uit trekt `heistTrek` die niet.
  Zijn baaskist valt zoals in Survival (`buitNaDood`), met het vinkje Veteran's Axe (`bijlZeker`, alleen voor de designer) ook in The Heist.
- **De gang van de kooiman in de stoet** (`kvKooiGang`, `KV.kooi`, 2-1-2027): `drag` loopt met rukken, de kar niet, dus hij gleed ruim de helft
  van de rit met stilstaande voeten mee. Nu hangt de lus aan de afgelegde weg: in de stap schuift hij precies zo ver als zijn staande voet
  aangeeft (`stap`, canvas-px per beeld, gemeten in `drag`), daartussen staat hij en rolt de kar door (`rust` maakt dat staan korter). Hij loopt zo
  tot 0,36 Amir achter en 0,22 voor zijn plek. Geteld vanaf de stop, dus daar staat hij vanzelf op beeld 0, met zijn stap af. Nieuwe frames voor
  `drag`: meet `van` en `stap` opnieuw.
- **Zijn kooi vrij van de hyena's** (`kvKooiSchuif`, `KV.kooi.vrij`, 1,15 Amir): loopt hij vlak voor de trekkers, dan schuift hij bij het neerzetten
  naar voren en wie voor hem loopt evenveel mee. De puzzels zelf blijven zoals ze zijn; hun cijfers zijn nog met de oude afstand gemeten.
- **Kooitjes met schorpioenen** (`kooitjes` in een puzzel: per kooitje het aantal; `KV.kooitje`, `kv.kooitjes`): de kooi
  laag van de stad (`design/stad/kooi/voor_laag.png`) heel klein op het deksel van de kist. Bij alarm rammelt hij, dan
  valt er een schorpioen na de ander uit, een beetje uit elkaar, recht naar de grond (`kvKooiStap`), groeit in de val
  naar zijn echte maat (`kvKooiTeken`) en is bij de landing een gewone schorpioen met `mpSoort: 'scorp'`. De stand gaat
  met `kvs` mee naar de gasten (`k`). De chip Scorpions uit: geen kooitjes. De slangenzakken blijven zoals ze waren.
- **De moeilijkheid** van de nieuwe soorten komt uit `tools/karavaan_puzzel_sim.py` (`kooi`, `kooi_d`, `reinier`,
  `scorp` in `VIJ`, `kooitjes` in een puzzel); de nieuwe konvooien maakt en meet `tools/heist_nieuw.py`.
- **De kaart** in de lobby, op het laadscherm en op het eindscherm is die van The Raid (`RAIDKAART.teksten.heist`), en de
  highscores tellen op ronde (`HS_MAPS`, `raidBeter`).
- **Testen**: `node tools/mptest.js --heist --cb --spelers 2` (de instellingen, ronde 1 met een proefpuzzel, alarm, zakken, de kist met E van de gast, de ronde voorbij, ronde 2 met twee kooimannen, Reinier en twee kooitjes (formatie, alarm, drie schorpioenen, ook bij de gast),
  ronde 3 met de winkel erna, terug, ronde 4).

Open: een gast die na een refresh terugkomt (Rejoin) midden in een ronde heeft nog geen karavaan tot de volgende ronde;
`HEIST.puzzels` is gemeten voor twee spelers, solo en met drie zijn ze zwaarder of lichter dan hun cijfer. Vier spelers
hebben sinds 27-12-2026 hun eigen set, zie hieronder.

## Vier spelers en twee karren (27-12-2026)

Op verzoek van Tom: met vier man zijn de oude konvooien te licht. Gemeten met vier spelers in de simulatie is een konvooi
van niveau 10 voor twee nog maar een 3 tot 7 (Long Escort 3,0, Full Escort 7,1), en Hammer and Anvil (niveau 5) een 1,2.

- **De set**: `HEIST.vier`, 62 konvooien met ids `v1a` tot `v10h`. `heistSet()` kiest: `pvp.spelers.length >= 4` en niet solo
  geeft de set voor vier, anders `HEIST.puzzels` precies zoals het was. Dat geldt voor The Heist (`heistTrek`, een eigen
  knikkerzak per set) en voor de karavaanrondes op Ishmul (`kvRondeKies`). Het wordt per ronde bekeken: gaat er iemand weg,
  dan komt de volgende ronde uit de oude set en rijdt het lopende konvooi gewoon door. Host en gast zoeken een id in beide
  sets op (`heistPuzzel`), dus een gast hoeft het aantal spelers niet te kennen.
- **Op Ishmul** is het doelcijfer (`kvRondeCijfer`) nog dat van een deurronde voor twee; met vier komt er een konvooi met dat
  cijfer uit de set voor vier. De karavaan is dan voor vier zo zwaar als hij voor twee was. De deurrondes zelf zijn niet veranderd.
- **Per niveau** een kern van drie (`a`, `b`, `c`: samen de dertig) en drie variaties (vijf op niveau 10, want daar blijf je
  het langst), elk met een thema: schilden, bogen, zwepen, jagers, een bende, dieren met kooitjes, een kooiman, en vanaf
  niveau 6 een met Reinier (nooit in de kern, dus met Reinier uit blijven er minstens vijf per niveau over).

| niveau | konvooien | met twee karren (kleine voor / achter) | tegelijk | cijfer met vier (gemiddeld) | cijfer met twee, oude set | winst met vier: speer+stok, 2x stok, 2x speer |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 6 | 0 (0 / 0) | 5 tot 6 | 1.0 tot 1.0 (1.0) | 1.0 tot 1.1 (1.0) | 100%, 100%, 100% |
| 2 | 6 | 0 (0 / 0) | 6 tot 9 | 1.5 tot 1.8 (1.7) | 1.2 tot 2.0 (1.7) | 99%, 100%, 93% |
| 3 | 6 | 1 (1 / 0) | 9 tot 11 | 2.3 tot 2.8 (2.5) | 2.1 tot 2.7 (2.4) | 97%, 100%, 75% |
| 4 | 6 | 2 (1 / 1) | 11 tot 16 | 3.2 tot 4.0 (3.7) | 3.0 tot 4.1 (3.7) | 86%, 98%, 45% |
| 5 | 6 | 2 (1 / 1) | 10 tot 16 | 4.3 tot 4.7 (4.5) | 4.2 tot 4.9 (4.5) | 78%, 92%, 48% |
| 6 | 6 | 3 (1 / 2) | 11 tot 17 | 5.0 tot 5.6 (5.4) | 4.9 tot 5.7 (5.3) | 60%, 87%, 29% |
| 7 | 6 | 3 (2 / 1) | 14 tot 18 | 6.1 tot 6.8 (6.4) | 5.9 tot 6.8 (6.4) | 44%, 72%, 10% |
| 8 | 6 | 3 (1 / 2) | 15 tot 22 | 7.3 tot 8.0 (7.8) | 7.3 tot 8.1 (7.7) | 14%, 42%, 3% |
| 9 | 6 | 3 (1 / 2) | 17 tot 21 | 8.4 tot 9.1 (8.8) | 8.3 tot 9.1 (8.7) | 4%, 22%, 0% |
| 10 | 8 | 5 (2 / 3) | 17 tot 22 | 9.2 tot 9.8 (9.5) | 9.2 tot 10.0 (9.6) | 0%, 8%, 0% |

De winst is het gemiddelde percentage per niveau; per konvooi geeft de simulatie het zelf. Net als bij twee spelers doen
vier speren het veel slechter dan vier stokken: dat zit in het model (het stokblok, zie `notities/karavaan-puzzels.md`).

- **Het cijfer** (`c`) komt uit `PYTHONHASHSEED=0 pypy3 tools/karavaan_puzzel_sim.py --vier --n 2000`, in dezelfde banden als voor twee
  (`BAND` in `tools/heist_nieuw.py`). Het model van een speler is dat van twee. Nieuw: de drie wapencombinaties dubbel
  (`GELADEN4`), vijf openingen op de twee daken (`OPENINGEN4`), op een dak uit elkaar, ze verdelen de vijanden een beetje
  (`VERDEEL`, een schatting) en elke maat zonder aanvallers kan iemand terughalen. De simulatie kent de kar zelf niet, alleen
  de plekken. Niet met vier echte spelers nagespeeld. `python3` kan ook, maar is trager en trekt andere potjes.
- **Maken**: `tools/heist_vier.py` (het plan per niveau staat in `PLAN`) bouwt, plaatst en meet; `--zet` schrijft de regels in
  index.html, `--kijk` kijkt de set na. Dawn Riders (`v2b`), Sting and Whip (`v3e`) en Long Tail
  (`v6b`) lagen bij de laatste meting net buiten hun band en zijn met de hand een lid lichter gemaakt: opnieuw maken geeft die drie anders. `tools/levelcheck.py heist` doet dat laatste ook: trekkers, karren die overlappen,
  iemand op een trekker, een kar op de treden, buiten de straat, te veel tegelijk, een cijfer buiten de band.
- **Hoeveel tegelijk**: hooguit 22 met de slangen en schorpioenen mee. Het plafond is 30 (`MPC_SCHAAL.plafondMax`).
- **Na niveau 10** (`heistExtraVier`, `HEIST.vierExtra`): de extra leden komen om en om met drie achter en drie voor de stoet,
  in een nabije en een verre rij, tot het plafond van 30 tegelijk en hooguit twaalf. Daarna groeit het niet meer. Met minder
  dan vier spelers staan ze zoals altijd achteraan.
- **Uitgezette soorten** worden vervangen zoals altijd, ook op de tweede kar; Snakes en Scorpions uit legen beide karren.
- **Schrijfwijze**: een derde getal 1 bij een lid zegt dat hij aan de verre kant loopt (de afstandsregel `HEIST.samen` geldt hier
  niet). `kar2: { plek, leden, zakken, kooitjes }`: `plek` is het midden van de kleine kar ten opzichte van dat van de grote
  (Amir, + is ervoor), en de plekken van zijn leden zijn ten opzichte van de kleine kar, zonder de verschuiving van `KV.oud`.

**Twee karren** (`level.karavaan.kar2`, `kv.twee`). De eerste is dan altijd de grote, met drie of vier hyena's; de tweede is
de bestaande kleine (`KV.karren.klein`) met zijn eigen twee trekkers en escorte. Er is geen nieuw beeld.

- `kv.twee` erft van `kv` (fase, snelheid, richting, alarm) en heeft zelf zijn plek, wielstand, dissel, zakken, kooitjes en
  de klap van een grondklap. `kvPer(f)` voert iets uit voor elke kar, met `kv` zolang op die kar gezet. Nieuwe code die per
  kar gaat hoort dus in een `kvPer`; wat over de stoet gaat (alarm, leden, dak) blijft op `kv`.
- De leden van beide karren zitten in `kv.leden`, met `kvPlek` ten opzichte van de grote. Een alarm is een alarm voor allebei.
- Bij het alarm vallen beide dissels en de zakken en kooitjes van beide karren. De ronde wacht op alle slangen.
- De camera op het dak kijkt naar het midden van de stoet (`kvMiddenX`); het geluid is dat van de dichtste kar (`kvDichtX`,
  een loop, geen twee); stof komt bij alle vier de wielen.
- Een grondklap stopt bij elke kar aan zijn eigen rand en alleen de geraakte schuift (`kvKarGolf`, `kvKarKlap`, `los`).
- **Een kist**: het goud zit op de grote kar, het bedrag is niet veranderd. Een tweede kist zou het goud per ronde verdubbelen.
- De gasten krijgen de tweede kar in `kvs` mee (`t2`: plek, wielstand, zakken, kooitjes).
- De voorste kar en zijn trekkers blijven voor de treden naar het plein (`KV.trede`): op een heel hoog scherm, waar Amir
  groter is, schuift de stop daarvoor een stukje op (`kvReset`).
- Hersteld: bij een gast viel de dissel nooit na het alarm (`kvDisselLos` liep alleen bij de host). Geldt voor elke karavaan.
- **Testen**: `node tools/mptest.js --heist --tweekar --cb --spelers 2` (welke set bij hoeveel spelers, dan een konvooi met de
  kleine voor en een met hem achter, host en gast) en `node tools/karavaan_twee_test.js map v4a,v4b` (schermafdrukken).

## Hoe zwaar is een Survival-ronde naast een Heist-puzzel (14-12-2026, meetlat)

Gevraagd: een karavaan ook in de gewone Co-op Survival op Ishmul (aan of uit in de lobby), en een manier om te bepalen
welke puzzel past bij de instellingen en de fase van het potje. De berekening moet voor elke unit gelden (Tom). Daarvoor
een meetlat: `tools/ronde_moeilijkheid.py`.

- **Hetzelfde model**: het script gebruikt de gevechtslus van `tools/karavaan_puzzel_sim.py` (nu een losse functie,
  `gevecht`, met een rij die binnendruppelt; de Heist-cijfers zijn daardoor niet veranderd). Een ronde begint op straat
  op de startplekken van Ishmul, zonder dak en zonder kar; de vijanden komen zoals `mpcSpawn` ze stuurt (om de 1,5 s,
  hooguit 10 tegelijk, dieren van links, mensen uit een huis of 35% van rechts). Nieuw in `VIJ`: `fosfor`.
- **Het cijfer** is dat van de puzzels (1 tot 10, gemiddeld over speer+stok, 2x stok en 2x speer, twee spelers).
- **De punten**: elke unit van de simulatie (elke eenheid in `VIJ`, dus elke versie apart) heeft een vast getal
  (`PUNTEN`); een punt is een tiende cijfer. Afgeleid met `--punten`: hoeveel stijgt het cijfer als er vier van die unit
  bij een middelzware ronde komen (`BASIS`: 3 bandieten, 3 hyena's, een makkelijke schildman, cijfer 4,87), gedeeld door
  vier; komt het cijfer dan boven 8, dan met twee of een erbij, want tegen de 10 telt het niet meer op. Het cijfer is
  lineair in de log-odds van de winst, dus de punten tellen goed op: over 40 willekeurige rondes (`--toets`) zit
  `schat(punten)` gemiddeld 0,6 van het gemeten cijfer af (te hoog bij rondes van een of twee vijanden, waar het cijfer
  al 1 is). Een nieuwe of gewijzigde unit in `VIJ`: `--punten` opnieuw en de regel `PUNTEN` vervangen.

| unit | punten | | unit | punten |
| --- | --- | --- | --- | --- |
| knockslang | 0,2 | | kooiman (duel) | 4,7 |
| zandslang | 0,3 | | kruisboog | 4,7 |
| fosforslang | 0,5 | | zweepman | 4,7 |
| schorpioen | 1,6 | | schildman (makkelijk) | 5,8 |
| hyena | 1,8 | | bandiet | 6,7 |
| zwarte slang | 3,1 | | chaser | 7,1 |
| kooiman | 3,4 | | schildman (moeilijk) | 9,0 |
| | | | elite-bandiet | 10,7 |
| | | | Reinier | 15,2 |

Voorbeelden (`--ronde`, Survival-soorten met `hard`, of de units zelf): "4 bandiet hard" is 42,8 punten, geschat 6,0,
gemeten 6,9; "3 hyena, 2 schildman, 1 kruisboog hard" is 27,3, geschat 4,5, gemeten 4,7; "1 reinier, 4 hyena" is 22,4,
geschat 4,0, gemeten 5,1.

**Naast The Heist** (`--heist`, het cijfer `c` van elke puzzel):

| niveau | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| punten (gemiddeld) | 9 | 14 | 17 | 22 | 24 | 28 | 33 | 37 | 49 | 54 |
| cijfer | 1,0 | 1,7 | 2,5 | 3,7 | 4,5 | 5,3 | 6,3 | 7,8 | 8,7 | 9,6 |

Een konvooi is per punt zwaarder dan een deurronde: alles staat er tegelijk, niets druppelt binnen. Vergelijk dus op het
**cijfer**, niet op de punten. De gewone rondes (`--rondes`, alles aan, Reinier uit, zes trekkingen per ronde):

| ronde | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 15 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Easy | 1,0 | 1,1 | 1,4 | 2,6 | 3,4 | 4,5 | 4,9 | 6,1 | 7,6 |
| Normal | 1,0 | 1,6 | 2,3 | 2,8 | 4,2 | 4,7 | 5,4 | 6,8 | 8,4 |
| Hard | 1,9 | 4,1 | 5,1 | 6,0 | 8,1 | 8,6 | 9,1 | 9,7 | 10 |

De spreiding binnen een ronde is groot (Normal ronde 10: 4,6 tot 8,0), omdat `mpcRonde` de soorten los trekt.

Niet gemeten: Scaling (het script rekent met 10 tegelijk en 1,5 s), een team van een of drie, en levens die van de
vorige ronde doorlopen.

## Karavaanrondes op Ishmul (gebouwd, 14-12-2026)

In Co-op Survival op Ishmul kan een ronde een karavaan van The Heist zijn. Lobby: het blok **Caravans** (alleen op
Ishmul), de rij `kvRonde`: 0 Off (standaard), 1 Sometimes, 2 Before every shop.

- **Het level**: staat het aan, dan is het level `MP_ISHMUL_KV_LEVEL` (`MPC_KAARTEN.ishmul.level`, `kvRondeAan`): Ishmul
  met wat `MP_HEIST_LEVEL` meer heeft (`karavaan`, de spawns om de frames te laden, de opstapjes `opblokken` met `kv` en
  `schildKleur`), met de naam van Ishmul, zodat de Water Court en de rest gewoon werken. De opstapjes staan er alleen
  tijdens een karavaan (`kvTrapAlfa`); de kar wacht achter de rots (`kv.pauze`). Links is The Heist sinds 14-12-2026
  even groot als Ishmul, dus verder wordt de map niet groter.
- **Welke ronde** (`kvRondeKomt`, bij de host aan het begin van de ronde in `mpcHostStap`): Before every shop is de ronde
  met `ronde % winkelNa === 0`; Sometimes een knikkerzak per potje (`KV_RONDE.soms`: 1 op 4, regel 16), nooit ronde 1.
- **Welke puzzel** (`kvRondeKies`): het cijfer dat de gewone ronde zou hebben (`kvRondeCijfer`: het aantal uit start en
  erbij maal het gemiddelde van `KV_RONDE.punten` over de soorten en versies die in de lobby aan staan, omgezet zoals
  `schat` in het script; Reinier telt niet mee). Uit de puzzels (`c` in `HEIST.puzzels`, sinds 14-12-2026 een veld in
  plaats van commentaar) kiest de host er een van de vier die het dichtst bij dat cijfer liggen; een puzzel komt maar een
  keer per potje (`C.kvGehad`). De vijanden van de lobby gelden alleen voor de gewone rondes (Tom, 14-12-2026): een
  karavaan komt zoals de puzzel is, ook met een soort die uit staat of in een andere versie (`heistStart` krijgt op
  Ishmul geen regels).
- **De ronde**: `heistStart` en `{t:'kvn'}` naar de gasten, de banner "Round N: a
  caravan! naam". Daarna loopt het als in The Heist (`heistHostStap` vanuit `mpcHostStap` zolang `C.kvRonde`): dak,
  alarm, de kist op de kar (goud naar het niveau van de puzzel, `C.heist.d`), en de ronde is om als alles dood is; dan
  de Water Court of de pauze zoals altijd. De volgende ronde komt weer uit de deuren, en dan is de kar weg
  (`kvRondeWeg`, bij de gasten `{t:'kvw'}`). Buiten een karavaanronde is er geen kar: `kvReset` maakt er op Ishmul met
  karavaanrondes alleen een vanuit `heistStart` (`kvReset(true)`).
- **Testen**: `node tools/mptest.js --kvronde --cb --spelers 2` (de rekensom, ronde 1 uit de deuren, ronde 2 een
  karavaan met dak, alarm en kist, de Water Court, ronde 3 weer uit de deuren, zonder kar en zonder infade links).

De tijd van de dag doet niet mee: ook 's nachts komt er een karavaan (mag, Tom 14-12-2026). Open: Rejoin midden in een
karavaanronde (zoals in The Heist).

## Het trektuig van de hyena's (13-12-2026)

De hyena's van de karavaan dragen een trektuig: halsband met ijzeren ring op de schouder, buikband achter de voorpoten
en een schuine verbindende band. Ze houden het om, ook na het alarm (het touw naar de kar schiet los, dat zie je niet).
Het is een skin van de gewone hyena (`hyBank`, `HY_SKIN_DIRS.tuig`, net als `hyena_wit`): `kvStart` zet `m.skin = 'tuig'`
en `kvLaad` laadt de set (`hyLoadSkin('tuig')`). In Co-op gaat het veld `skin` vanzelf mee naar de gasten. Geen rekenwerk
in het spel: alles is vooraf in de frames gezet.

- `enemies/hyena_tuig/loop/`, `dreigen/`: alle originele frames (20 en 22) met het tuig erop.
- `ren_lijf/` met het tuig niet erop, `ren_kop/` gelijk aan de gewone, en `ren_tuig/` (12): het tuig als eigen laag,
  getekend na de kop, zodat de halsband over de nek ligt (de stormtak in de hyena-tekening).
- De kale plek op de flank is in deze set vastgezet (een vaste plek uit loop_00 die met de vacht meebeweegt), omdat Grok
  hem per frame anders tekende; anders lag de verbindende band steeds op een andere plek van de plek.
- Gemaakt met `tools/hyena_tuig/`: `stroming.py` (de vacht onder elke band volgen, optische stroming), `vlekfix.py`
  (de kale plek), `tuig2.py` (de banden per frame: as volgen, glad over de cyclus, afknippen op rug en buik, manen
  erover, ring op de rug), `laagpoot.py` (de nabije poten voor het tuig, alleen waar een echte omtrek de snede maakt).
  Het tuig zelf is een keer door Grok getekend (post a941aecb, op loop_00) en uitgeknipt: `enemies/hyena_tuig/bron/`.
  De verbindende band is een recht stuk uit de buikband (`strip.npy`), schuin gelegd tussen vaste punten op de banden.
- Vergelijken: de Animeer tool Hyena tuig (artifact), origineel en met tuig naast elkaar of wisselen.
- `dood/` (17): de dood van de hyena (smak uit de ren, `HY.dood`) met het tuig om, gemaakt met
  `tools/hyena_tuig/dood_tuig.py`. Geen stroming zoals bij de lussen (de dood is geen lus en de houding verschilt te veel),
  maar zoals een tekenaar: waar elke band de rug kruist per sleutelbeeld met de hand (`BAND_X`: de halsband vlak voor de
  wond, de buikband vlak achter de nabije voorpoot); de hoek draait mee met de rug van de borst (een rechte lijn door de
  bovenrand van de romp tussen de banden), vanaf een vaste hoek op het liggende lijf (`LIG`). Van de top van de manen
  (de ring) loopt hij door tot hij achter de poot verdwijnt (`VOORPOOT`, de bovenrand van de poot per sleutelbeeld; de
  manen en de poot liggen voor het tuig), nooit los erboven. `--blad bestand --lijnen` tekent de hulplijnen.

## Open (later)

- De kar als iets om op te staan of achter te schuilen, en wat er in de kist zit.
- De cutscene in de savanne; wat er in de kist zit (nu: gewonnen is het eindscherm).

## De map houdt op bij de wacht (13-12-2026)

The Caravan en The Heist houden op waar de Water Court begint (de grens van Ishmul, 200, vlak voor de wacht). The Caravan
opende eerst de Water Court bij de start en dan kon je ver doorlopen; nu gaat de karavaan na een korte adem los
(`kvCoopHostStap`). In The Heist gaat de Water Court alleen open bij de winkel, zoals op Ishmul.

De laadpoort gaf het wachten op plaatjes op na `LAAD.max` (40 s), en op een trage verbinding startte The Heist dan met een
half geladen stad. Nu wacht hij voorbij die 40 s zolang er nog plaatjes binnenkomen (de laatste binnen `LAAD.stil`, 10 s),
tot `LAAD.hard` (240 s).

## De grote en de kleine kar (13-12-2026)

Op verzoek: de karavaan was te breed (0,37 Amir lege dissel tussen het platform en het eerste paar hyena's, 0,28 tussen de
paren, en een lange stok voorbij het voorste paar). Nu:

- **Twee karren** (`KV.karren`): `groot` (`kar.png`) en `klein` (`kar_klein.png`, 986 breed: dezelfde kar en kist, het
  onderstel in code ingekort met `tools/kar_kort_knip.py`, een strook uit het platform en een uit de dissel; zie de
  varianten in `design/karavaan/bron/varianten/`, met hun README). `kvKarKies`: `level.karavaan.kar` zegt welke, anders telt het aantal
  hyena's dat trekt (een plek tussen `KV.trekZone`, 0,45 en 3,3): twee of minder is de kleine.
- **De trekkers** krijgen een vaste plek aan de dissel (`kar.trek`, nabij en ver om en om, gesorteerd op hun plek in de
  spawn): de kont tegen het platform, het tweede paar tegen de koppen van het eerste. De rest van de escort schuift mee met
  de voor- of achterkant van de kar (`kvPlekVan`, `kar.voor`/`kar.achter` tegen `KV.oud`): voor de hyena's 0,53 Amir naar
  achteren bij de grote, 1,83 bij de kleine; achter de kar 1,0 Amir naar voren bij de kleine.
- **Elke hyena naast de kar trekt** (13-12-2026): `KV.trekZone` begint op -0,5 in plaats van 0,45. Veel puzzels van The
  Heist zetten een hyena tussen -0,5 en 0,45; die viel buiten de trekkers en buiten het meeschuiven en liep onder de kar
  door, op de wielen. Zijn er meer trekkers dan plekken aan de dissel, dan komt er een paar bij, een paarlengte (`kvPaar`)
  verder naar voren, en schuift wie voor de hyena's loopt evenveel mee (`kvExtraParen`). Zo hoeven de levels en de
  puzzels van The Heist niet aangepast; de puzzels zijn met de oude plekken gemeten, de verschillen zijn klein.
- **De verre trekker** (`kvDiep`, `kvTrek`) loopt aan de andere kant van de dissel: hij zit in de verre laag (`kvLagen`), en
  `kvTussenTeken` tekent daarna met `kvDisselTeken` de dissel nog eens, voor de nabije laag. Bij
  alarm komen ze per paar naar voren (`m.kvLaag`, `KV.laag` s na elkaar) en lopen ze voor de dissel zodra `kvDiep` onder 0,5 is.
- **De dissel** is het stuk van de plaat voorbij het platform (`kar.dissel.x`), getekend door `kvDisselLeg` en gedraaid om
  het eind van het platform. Bij alarm (`kvDisselLos`, ook bij een gast, `kvDisselStap` voor de gastcheck in `kvUpdate`)
  valt de punt in `KV.val.duur` op de grond (`kar.dissel.hoek`, gemeten met `tools/kar_dissel_meet.py` op de balk, de
  hangende riemen niet), met `sounds/houtraak.mp3` zachter op afstand en een stofwolkje (`puffWorld`) bij de punt, en
  stuit een keer terug. Wat onder de grond zou komen wordt afgeknipt.
- **Testen**: `node tools/karavaan_kar_test.js [map]` (beide karren in rust en na het alarm, met screenshots), en de
  Co-op tests `--karavaan` en `--heist` van `tools/mptest.js`.

## De Grok-bronnen voluit (13-12-2026)

| wat | Grok-post |
| --- | --- |
| schatkar, keuze C (de kist) | 0b15d167-88ba-49ca-8048-3f7afaa727af |
| de kar met de lange dissel, de bron van `kar.png` | be79e5a0-4d81-4ddc-aacf-fee22078caa2 |
| de lege kar, de bron van het onderstel van `kar_klein.png` | 0e5a5fda-8c5c-456a-8a64-c8cecba8302e |

`kar_klein.png` is het onderstel van 0e5a5fda (ingekort) met de kist uit `kar.png` (be79e5a0) erop. De originelen komen
als `plaat_grok_<id>.jpg` in `design/karavaan/bron/` (regel 18).
