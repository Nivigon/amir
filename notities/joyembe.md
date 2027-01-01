# Joyembe en de Mystery Mission

Missie 2 van de Mystery Mission, gebouwd op 28-12-2026 in **Joyembe: Test 1** (Test Lab, Elite tests, Joyembe). **Sinds 28-12-2026 ook in
Survival en Co-op**, zie onderaan. De bouwtekst met alle besluiten staat in `notities/mystery-mission/overdracht.md`; hier staat hoe het in het spel zit.

## Het verloop (`MIS`, `misS.fase`)

| fase | wat er gebeurt |
| --- | --- |
| `geen` | E bij Jeradi geeft een keuze: de envelop voor 20 goud, of Not now. Het level begint met 40 goud (`MIS.begin`) |
| `brief` | de envelop zit in de tas (`INV_DING.missie`), met de knop Open. Je kunt hem niet laten vallen (`invVast`) |
| `brief`, `misS.vraag` | Open in de tas geeft eerst de vraag "Break the seal?" (`misVraag`). I accept opent hem; Maybe later of Escape laat hem in de tas. E doet hier niets, zodat je niet per ongeluk aanneemt |
| `lezen` | openen is aannemen: het venster (`misVenster`) met Jeradi's stem. Het spel loopt door |
| `melding` | na Close (ook Enter of Escape; de stem stopt) de zijmelding. Enter of de knop "I understand" laat hem naar het boekje vliegen |
| `actief` | na `MIS.komNa` komt Joyembe (`joyKom`), nooit eerder. Wie de melding laat staan krijgt hem na `MIS.meldMax`; begint het gevecht, dan vliegt de melding vanzelf |
| `hoofd` | Joyembe is dood (`joyDood` vanuit `banDoodTel`): naast zijn lijk staat zijn kistje. Maak het open en neem zijn hoofd mee (zie "Het kistje") |
| `gelukt` | het hoofd zit in je tas. Terug naar Jeradi, zijn wolkje zegt Reward |
| `zak` | de zak zit in de tas (`INV_DING.mzak`) |
| `klaar` | geopend: goud, een groot ding van Kivuli en een extra (`MIS.zak`, zie onderaan). In het testlevel is het level daarna uit |
| `mislukt` | "Mission failed" met eronder waarom (`MIS.waarom`), ook in het questlog: je ging zelf dood, of een ander gaf de laatste klap (dat laatste kan alleen in Co-op; in de sandbox met de knop stolen kill). Het goud is weg |

- Het doek (`#mislaag`, `#misdoek`) is altijd 1080 hoog en schaalt met het venster mee (`misDoekMaat`), met de maten van `design/missie/proef/`.
  Het tekent op zijn eigen klok (`misRaf`), maar staat stil in de pauze.
- **De stem is de klok van de woorden**: loopt het geluid, dan volgt `misS.v.t` de `currentTime`. Staat het geluid uit, dan loopt de tijd gewoon door.
  Zolang hij voorleest (`misVoorlezen`) zakt de muziek naar 10% (`sceneMuzWil`, `notities/audio.md`).
  Zolang het venster open is, staat dezelfde balk in beeld als bij Kovu en het amulet (Enter, Skip: `skipHintTeken`). Dan zegt Jeradi niets anders (`jerSpeel`) en is zijn wolkje weg.
- Sinds 1-1-2027 is het questlog het open boek (`notities/quests.md`); `misQuest` zet de missie daarin. Hieronder het oude venster.
- **Het questlog** is een regel in `MENUBALK`: het boekje staat in elk level, zonder missie met "You have no missions." (`MIS.log.geen`, sinds het Kill Book). Toets **L**; hij sluit de tas en het Kill Book, en andersom. De lichtlaag zit nu op **Shift+L**.
  Het paneel staat op de plek van de zijmelding, zodat het niet over het gevecht ligt.

## Joyembe (`JOY`, `s.joy`)

- Een gewone bandiet uit een eigen map (`enemies/bandiet_joyembe/`, `banVariant` geeft `'joyembe'`), zonder vault en hurkpakket.
- **12% groter** (`s.maat`): `banScale()` rekent met `banMaat`, en die staat alleen op zijn maat terwijl hij aan de beurt is (in `updateBandieten` en in
  de tekenlus). Tekenen, raakvak, kling en dolk gaan dus vanzelf mee. Reken je buiten die twee plekken iets voor hem uit, zet `banMaat` dan zelf.
- **Naam en balk** met een streepje per leven, zonder kroontje (`joyBalkTeken`). Niet `s.aanvoerder`: dat speelt bij zijn dood het level uit.
- **Zijn gevecht** (`joyStap`): eerst komt hij aanlopen (`loop`). Binnen `JOY.wakker` Amir, of als je hem of een wacht raakt, begint het gevecht (`joyWek`).
  Dan trekt hij telkens een knikker: staan en een dolk werpen, of zelf komen slaan. Sta je dichterbij dan `JOY.dichtbij`, dan altijd het zwaard.
- **De sluipaanval werkt niet op hem** (`sluipVrij`): die heeft hij niet in zijn eigen kleuren.
- **Zijn lijk blijft liggen** (`s.blijft`): de lage zwaai veegt hem niet weg en hij telt niet mee voor het lijkenplafond.
- **De ketting van slangentanden zit in zijn beelden gebakken** (`ketting` in `tools/joyembe_maak.py`): onder de rand van de hoofddoek, achter handen en
  klingen langs, en hij veert na op de beweging van zijn hals. In zes beelden (`KET_WEG`) zit zijn arm ervoor en is hij weg. Licht en schaduw doen dus vanzelf mee.
- **De sjaal is stof in code** (`joySjaalStap`, `joySjaalTeken`): twee banen aan de knoop van zijn hoofddoek. Ingebakken zou hij bij elke wissel van animatie
  verspringen. De plek van de knoop per beeld staat in `enemies/bandiet_joyembe/anker.json`, uit hetzelfde script. Gebruik `joyBeeld` voor het beeld dat
  echt getekend wordt: de flinch zit in de staat `run`. Kijkt hij om of valt hij, dan gaat de stof achter zijn lijf langs; ligt hij, dan ligt ze onder hem.

## De raaf: Rosa in de code, Waridi in het spel (`s.rosa`)

De speler kent hem als **Waridi** (Swahili voor roos); Tom, de code en de notities zeggen **Rosa**. Het is dezelfde vogel als die van de Ring of Ravens (`ROSA`).

De beelden, geluiden en het opvliegen komen van de raaf uit `notities/raaf.md`. Zijn standen: `zit` (schouder), `op` (schrik en wegvliegen), `weg`, `land`,
`neer`, `lijk`. De plek op zijn schouder staat per beeld in `JOY.rosa.nek` (alleen walk en idle, verder is hij al weg). Hij landt zodra Joyembe stil ligt.

### Rosa jaagt (`JOY.rosaJaag`, `joyRosaJaagStap`): nu alleen in Joyembe: Test 2 (`s.jaagt`)

- Beelden van de jager van de ring (`raafJaag`, `raafVliegTeken`). `R.fase`: `cirkel` (boven Joyembe), `aanloop` (schuin boven Amir), `hang` (kras, 0,5 s: de waarschuwing), `duik`
  (de plek ligt vast zodra hij duikt), `klap`, `klim`, `weg`. Raak kost een half leven; wegrollen, bukken of weglopen na de kras ontwijkt hem.
- **Om en om**: van aanloop tot klap begint Joyembe geen worp (`joyRosaDuikt`), en Rosa krast pas als niemand slaat of werpt (`joyDruk`). Gemeten ongeveer een duik per 9 s;
  onder de helft van Joyembes levens korter (`boos`).
- **De tell**: tijdens `hang` krast hij en blinkt er een sterretje bij zijn kop, hetzelfde als aan de punt van de kruisboogbandiet (`krbBlink`); bij de duik schreeuwt hij.
- **Raken** (`joyRosaGeraakt`, `JOY.rosaRaak`): alles van Amir raakt hem, behalve de lage zwaai (die gaat over de grond, Tom), vijanden nooit. Steek, slag, duw en schouderstoot: in de tekenlus van de bandieten
  (`joyRosaSteek`: wie voor Amir laag genoeg is, want de speer gaat op borsthoogte onder hem door; gemeten: steken in de eerste 0,2 s van de duik raakt). Een worp raakt hem
  overal. De fakkel en het vuur van Torch: `joyRosaVeeg` in `vsKegel` en de klap. De slangen, mieren en zak van Kivuli liggen op de grond en komen niet bij hem.
- **Drie levens** (`JOY.rosaLeven`, `R.hp`, Tom 30-12-2026), met een klein balkje boven haar (`joyRosaBalk`). Een klap: een korte stop, een witte flits (`raafWitTeken`), een ster (`joyRosaSter`),
  veren en een leven eraf; daarna `inv` s niet nog eens. Heeft ze er dan nog twee, dan vecht ze door (`schok`, `klim`, `cirkel`).
- **Op haar laatste, rode leven is ze veilig**: ze duikt niet meer, is niet meer te raken en gaat hoog in een boom zitten (`vlucht`, `boom`). Vliegt er een speer op haar af (`joyRosaDreigt`),
  dan wipt ze op en landt ze op dezelfde tak (`hop`). Komt Amir binnen `schuw`, dan schiet ze naar een andere tak (`joyRosaSchiet`), of het beeld uit tot er weer een veilige tak in beeld is (`weg`).
- **Joyembe dood**: ze is geen vijand meer. Het balkje is weg en niets raakt haar. `af`, een rondje en ze landt op hem.
- **Een tiende groter in de lucht** (`rosaLeven.groot`) dan op een schouder, ook op zijn lijk en ook als raaf van de ring (`rosaMaat`); ze groeit in `groei` s.
- **De zitplekken** (`JOY.rosaPlek`, `joyRosaBoom`): vaste plekken per prop, [dx, h] in Amir, op 1920 x 1080 vier keer ingezoomd nagekeken. Ze gelden bij `s: 1, f: 0`. De getallen van
  `KOE.plek` kloppen hier niet (andere maat van de boom). Een nieuwe boom of een huis: zet er een plek bij en kijk ingezoomd of zijn poten op de tak staan. Geen plek in beeld: `weg`, het beeld uit.
- Joyembe dood: Rosa maakt nog een rondje en landt op hem. Pas daarna is het level uit (`joyTestStap`).

## De lijfwachten (`s.lw` 1 of 2, `s.heer`)

- Schildbandieten van het niveau `moeilijk` (het hoogste van `SCHB_NIVEAU`; `lwMaak` geeft geen niveau mee) met eigen plaatjes: het lijf uit `wacht1/` en `wacht2/`, het schild uit `leer/`, dezelfde bestandsnamen als de gewone. Wat daar
  niet staat (Amir in de executie, de speer, de wond) komt uit de gewone bank (`schbLaagImg`, `exeLaagImg`). Teken je ergens een laag van een
  schildbandiet, gebruik dan die twee functies.
- **Zes klappen voor drie standen**: `schildAf` haalt bij een wacht een halve stand weg (`s.schildHalf`), bij een gewone een hele. Alles wat dubbel telt
  (True Flight, een slag van de Gold King, Kovu, stof in de ogen) haalt er dus twee helften af. De Shield Piercer, de sluipaanval en de counter van de Gold King
  breken het schild nog steeds in een keer.
- **Namen** (`JOY.namen`, `lwNaamTeken`): `s.lw` 1 is **Mwamba** (rots), 2 is **Mwiba** (doorn). Klein en gedempt boven de balken, ook als het schild stuk is.
- **Uiterlijk**: Mwamba heeft een donkere huid, een witte baard en vlecht en speerscheuren in zijn blauwe mantel. Mwiba is lichter, met een grijze baard en een kortere,
  verbrande wijnrode mantel met een gestikt lapje. Allebei hebben ze een speer met een ravenvleugel, zwart met rode veerpunten. De beelden zijn gedeeld, dus ze zien er overal zo uit waar Joyembe met wachten komt (ook in de Mystery Mission).
- De balk (`lwSchildBalk`): drie balken in #7d1111, elk twee helften.
- Ze lopen aan weerszijden met hem mee en vechten pas als hij wakker is. In het gevecht keren ze terug als ze meer dan `JOY.lijn` Amir van hem weg zijn
  (`lwStap`). Sterft hij eerst, dan vechten ze door.

## Beelden maken

`tools/joyembe_maak.py` (Joyembe), `tools/joyembe_wachten.py` (de lijven, met `tools/joyembe_uiterlijk.py` voor wat van elke wacht alleen is) en
`tools/joyembe_schild.py` (het leren schild). Daarna de kleine set met `verwerk`
uit `tools/gen-klein.py` voor alleen die mappen, en `tools/gen-offline-manifest.py`.

De vlecht, het lapje en de scheuren zijn door Grok op de man zelf getekend en daaruit geknipt (`tools/joyembe_wachten_knip.py`, originelen in
`enemies/schildbandiet/bron/wachten/`). Los getekende of opgeplakte stukken keurde Tom af als nep. De snor en de baardrand langs de wang
zoekt `snor` in `joyembe_wachten.py` apart (eerst bleven die zwart); de wenkbrauwen blijven donker. `joyembe_uiterlijk.py` zoekt per beeld de schedel en een pad over de
mantel van de nek naar de zoom en legt de stukken daarlangs; welke kant een beeld laat zien staat in `stand`. Een paar beelden: `python3 tools/joyembe_wachten.py 0 87 e89`
(e = executie).

**De ravenvleugel** (`tools/joyembe_speer.py`, aangeroepen door `joyembe_wachten.py`): de punt van de speer zit in het lijfbeeld gebakken. Het script haalt hem
weg en zet de kop uit Grok op dezelfde steel. Waar de punt per beeld zit staat in `tools/joyembe_speer.json` (tip en voet); `python3 tools/joyembe_speer.py zoek`
maakt die tabel opnieuw. De veren zijn de snijkant: ze hangen naar onder als hij naar links wijst en draaien stijf mee met de speer. Ligt de speer op de grond, dan
staan ze omhoog. De vleugel steekt vaak buiten het plaatje, dus dat krijgt een rand erbij; die staat in `enemies/schildbandiet/wachten.json` en `lwLaag` telt hem
op bij de maten uit `lagen.json` en `executie.json`. Het bereik van de aanval is niet veranderd (`SCHB`).

## Nakijken

`node tools/joyembe_test.js [map] [--deel missie|gevecht|wacht|mislukt|sjaal|muur|fc|jaag|ring|zit|sandbox|survival|ronde|beloning] [--klein]`. `python3 tools/joyembe_maak.py vel.png` maakt een vel van al zijn beelden. In de sandbox staan de knoppen onder Joyembe (`sbJoyembe`).

Survival en Co-op: `--deel survival`, `ronde` en `beloning` (alleen spelen, elk een eigen potje, ze kunnen naast elkaar; `--klein` is veel sneller), en met zijn
tweeen `node tools/mptest.js --missie --cb --leeg --spelers 2` (met `--weg`: de helper stapt uit).

## De bewaking (`JOY.muur`, `s.muur`): Joyembe: Test 2

Op het keuzescherm kies je hier ook welke spullen van Duka je al hebt (`kitKeuze`, `kitNu`, zie `notities/levels.md`). Test: `node tools/joyembe_test.js --klein --deel keuze` (met `--wapen speer|stok|vuur` een wapen tegelijk).

Alleen het gevecht, zonder envelop of zak (`joyMuur: true` in het level, `joyTestStap`): de groep komt na `MIS.komNa` vanzelf, en als alle drie dood zijn is het level uit.
Nog niet in Survival, Co-op, Test 1 en de sandbox: Tom probeert het eerst. Akkoord, geef dan `muur` mee aan `joyKom` waar de host hem laat komen.

- **De wachten** (`lwMuurStap`): een staat voor Joyembe aan jouw kant, de ander erachter, allebei met het schild naar je toe. Kom je binnen `bij` Amir van Joyembe, dan valt de voorste
  aan; binnen `bijAchter` ook de achterste. Verder dan `grens` van hem gaan ze niet, dan lopen ze (achteruit) terug. Kom je aan de andere kant, dan is de achterste vanzelf de voorste.
- **Klappen opvangen** gaat vanzelf: de voorste staat in de weg, dus een speer van ver komt op zijn schild.
- **Full Circle** werkt hier ook zonder Co-op (`kitKeuzeAan`, `fcModus`; met de upgrades die je koos): slaat een wacht mis, dan is je steek de draai. Op zijn schild telt die als een gewone klap (een halve stand).
- **Joyembe** (`joyMuurStap`): zolang er een wacht leeft loopt hij langzaam op (`opruk`) tot `houd` Amir en werpt hij dolken, gemeten ongeveer een per 3 s. Zijn zwaard alleen als
  je binnen `JOY.dichtbij` staat. Zijn beide wachten dood, dan vecht hij zoals in Test 1. Zeven levens (`JOY.hp` plus `rosaJaag.hp`), en meer rust tussen de dolken (`rosaJaag.worpT`, `muurT`), omdat Rosa nu meevecht.

## Het kistje met zijn hoofd (`KIST.joy`, `misHoofdKrijg`)

Sinds 1-1-2027, overal waar de missie is: Joyembe: Test 1, de sandbox, Survival en Co-op.

- Het kistje (raaf op het slot) is zo groot als de kist van N'dondo (`KIST.joy.breed`) en gaat open met E, met hetzelfde buitvenster als de andere
  kisten. Er zit geen goud in, alleen het hoofd (`buitInhoud`, soort `hoofd`).
- Het hoofd (`INV_DING.hoofd`) kost een plek in de tas: is die vol, dan staat er "Bag full" en blijft het liggen. Je kunt het niet laten vallen
  (`invVast`), het blijft na je dood (`invDoodNiet`) en Jeradi neemt het in bij de beloning (`misZakGeef`).
- Het verhaal (Tom, 1-1-2027): het kistje is van Jeradi. Hij geeft het de koper mee, die er het hoofd in doet. Daarom heeft alleen de koper een hoofd, en komt er geen
  kistje als een ander de laatste klap gaf. Dat staat als P.S. in handschrift onder de beschrijving in het venster (`MIS.ps`, `#misps`), niet in zijn stem. Het heet in het spel "Jeradi's Box".
- De plek (`misKistPlek`): naast zijn lijk naar jou toe, op vaste vloer op dezelfde hoogte; kan dat niet, dan aan de andere kant of een stukje verder. Viel hij in
  een ravijn, dan op de dichtstbijzijnde rand.
- In Co-op zet de host hem bij iedereen neer (`misKistje`, bericht `kistNieuw`, `loot.p` is de koper). Iedereen kan het kistje openen, maar alleen de koper kan het
  hoofd pakken (`buitMag`); een ander leest "Only for" en zijn naam. De 15 goud van de helpers hangt er niet van af.
- Het kistje blijft staan als het team naar de winkel loopt (`buitRestStap` slaat het over). In de arena wacht de winkel erop, net als op een baaskist, maar niet
  als de koper weg is (`buitNogVol`). Wie na een refresh terugkomt ziet het weer (`kistStandIn`). Is het er echt niet meer, dan telt de missie na 3 tellen zonder hoofd (`misStap`).
- Hij staat voor alles behalve Amir: `drawKisten` krijgt een tweede aanroep met `voor = true`, vlak voor `amirTekenNu`. `tools/docscheck.py` kent die.
- Beelden: `design/kist_joyembe/`, uit `bron/` geknipt met `tools/kist_joyembe_knip.py`. Het hoofd is alleen een icoon in
  een itemvak (Tom, 1-1-2027), in de wereld zie je het niet: `tools/joyembe_hoofd.py` maakt het uit `items/missie/bron/`, van opzij met een
  gescheurde, bebloede doek en een stuk ruggengraat (keuze B). Grok weigert een afgehakt hoofd; bloed en bot komen uit het script.

## Nog te doen

- **De Ring of Ravens**: in Test 2 een zeldzame drop van Joyembe (`joyRingStap`, `notities/ring-of-ravens.md`), niet uit de zak. Nog te doen in Survival en Co-op, met de echte kans.
- **De bewaking overal**: na akkoord van Tom op Test 2 ook in Survival en Co-op. Woede als zijn wachten dood zijn hoeft niet (Tom).
- **De jagende Rosa overal**: na akkoord van Tom op Test 2 ook in Survival en Co-op (dan moet `s.jaagt` van de host komen en moet de gast de duik zien).

## Survival en Co-op (`misCoop`, blok "de missie in Survival en Co-op")

Overal waar de spelregels van Survival gelden, ook alleen. Niet in een Co-op Episode en niet in het Duel. `misTest()` is het testlevel en de sandbox, `misCoop()` is
Survival, `misAan()` is een van beide.

- **De envelop** is een artikel in het kistje van Jeradi (`MPC_WINKEL` `missie`, lapje 4, `jeradi: true`), 20 goud. Vanaf de winkel voor ronde 6 (`MIS.coop.vanaf`), per
  speler en per bezoek een knikker (`misTeKoop`, 3 van 6 raak, met de stokken of de fakkel 4; met het vinkje van de designer `missieZeker` altijd, vanaf de eerste winkel, `misZeker`), en maar een missie per potje voor het hele team (Tom, 29-12-2026). Niet te verkopen (`MPC_VERKOOP_NOOIT`), niet te
  laten vallen. Staat Jeradi in de lobby op Off, dan is er geen missie.
- **Een per potje**: wie de envelop koopt meldt dat (`misKoop`), de host beslist (`misClaim`, `C.misVan`) en zegt het iedereen (`misVan`). Daarna ligt hij bij niemand meer
  (`misVrij`). Kopen er twee tegelijk, dan krijgt de tweede zijn 20 goud terug (`misKwijt`). Gaat de koper weg met een dichte envelop, dan is de missie weer vrij; is hij
  geopend (`C.misVast`), dan niet meer. Ook mislukt is op.
- **De ronde**: openen meldt het de host (`misNeem`). Die houdt de lijst `C.mis` bij en trekt een ronde voor de volgende winkel (`misPlan`). Open je hem pas
  in de laatste ronde voor een winkel, dan wordt het een van de rondes na die winkel. Is de koper even weg, dan wacht zijn missie (`misRonde`).
- **In die ronde** (`mpcRonde`): hij telt als 5 gewone spawns (`MPC.joyembe.telt`), met zijn wachten erbij, en er komt geen Reinier of N'dondo. Hun knikkerzak blijft zoals hij was; wie
  die ronde zeker zou komen schuift door via `C.eliteWacht`. Op Ishmul komt er dan ook geen karavaan. Op The Heist komt hij zodra het konvooi alarm slaat.
  Hij komt aanlopen van de rand die het verst van alle spelers ligt. Staat er bij elke rand iemand (binnen `MIS.coop.ver` Amir) of is de map lang (`K.nabij`), dan uit de verste benedendeur. De ronde eindigt pas als hij dood is.
- **Levens** (`misHp`): 6 in ronde 6, een erbij per drie rondes, hooguit 9. In het testlevel en de sandbox 6 (`JOY.hp`).
- **De laatste klap** (`misJoyDood`, host): `mkDoor`, anders wie hem het laatst raakte (`mkP`: gif, of een val na een klap). Was het de koper, dan gelukt: zijn kistje verschijnt, en met het hoofd in de tas kan hij naar Jeradi (fase `hoofd`, dan `gelukt`). Was het een ander, dan
  mislukt met diens naam. Heeft niemand hem geraakt, dan telt het als gelukt. Zelf neergaan is hier geen mislukking: je kunt weer opstaan.
- **Teamgenoten** krijgen de missie als hulp (`misS.hulp`): de zijmelding, een regel in het questlog, en als het lukt 15 goud bij Jeradi (`MIS.coop.hulp`). Ieder haalt zijn eigen deel.
- **Ophalen** (`misHaal`): E bij Jeradi geeft eerst de beloning (wolkje Reward), de volgende E opent zijn kistje. Zolang er voor iemand iets ligt komt hij elk bezoek (`misJerMoet` in
  `jerBesluit`), zonder knikker.
- **De zak** (`MIS.zak`, ook in het testlevel): altijd 60 goud (precies, zonder de 20% van alleen spelen), altijd een groot ding van Kivuli, en een extra uit een zak van zes: 3 Grand Gourd,
  2 een ding van Kivuli erbij, 1 Hunter's Pack (wie die al heeft: 40 goud). In 1 op 50 zakken (`MIS.zak.ward`, alleen in Survival en Co-op) een slapende Serpent of Scorpion Ward in plaats van het grote ding (`wardKrijg`).
  De envelop, de melding en het questlog noemen de Mystery Bag met goud en items. De zak opent in het
  buitvenster van de baaskist (`misZakToon`, `buitUI` met `zak: true`): een vak per ding. Het goud krijg je meteen. Klik of Enter pakt; wat je laat staan krijg je bij het sluiten,
  met een volle tas voor je voeten (`misZakDicht`). Dood of de winkel in sluit hem ook. Bij een refresh gaat de open zak mee (`misBewaar` `z`).
- **Over de lijn**: `s.rosa`, `s.sjaal` en `s.heer` gaan niet mee (`mpcVeld`); een gast rekent de raaf en de sjaal zelf (`joyGastStap`). Berichten: `misKoop`, `misVan`, `misNeem`, `misN`, `misUit`, `misHaal`.
  Zijn lijk blijft `JOY.lijkWeg` s liggen in plaats van `MPC.lijkWeg`, zodat de raaf erop kan landen.
- **Terug na een refresh**: `misBewaar` zit in de stand van `mpTerugBewaar`, en de host stuurt zijn lijst mee in `herin` (`misHerstel`).

Keuzes van Claude, aan Tom gemeld: 3 en 4 van de 6 knikkers, 45 punten in de score voor Joyembe, geen mislukking als je neergaat, en de teksten
bij `MIS.hulp` en `MIS.kort`.
