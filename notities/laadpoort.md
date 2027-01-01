# Laadpoort

## laadpoort: een level loopt pas als alles binnen is

`LAAD`, `laadOpen`, `laadPoort`, `laadStap`, `#laad`: het zetten van `src` op elk plaatje zet het vanzelf in `laadOpen` tot het binnen is of ontbreekt (een haakje op `HTMLImageElement.prototype`), dus een nieuwe lader hoeft niets aan te melden. Een plaatje dat niet laadt krijgt eerst herkansingen (`LAAD_OPNIEUW`, na 1,5, 4 en 10 s) en staat zolang weer in `laadOpen`; pas daarna is het opgegeven (`laadMist`, een keer gemeld) en komt het in `laadKapot`, dat de volgende `laadPoort` nog eens vraagt. Dat kwam uit co-op: bij de gast viel na een hapering in de verbinding een sprite weg die pas na een paginaherlaad terugkwam. `restart` zet de poort dicht; de lus staat stil (`dt` 0, geen toetsen) tot `laadOpen` twee beelden achter elkaar leeg is, met na `LAAD.toon` het scherm Laden en na `LAAD.max` gaat hij toch door, maar alleen als er al `LAAD.stil` (10) seconden geen plaatje meer binnenkwam (`laadVoortT`, `laadOp`), en uiterlijk na `LAAD.hard` (240 s): op een trage verbinding startte The Heist anders met een half geladen stad (13-12-2026). Bij een nieuw level (een andere naam dan `laadVorig`, `laadMin`) staat het scherm er meteen en minstens `LAAD.min` (5) seconden, met de naam van het level (`#laadnaam`); de balk (`laadToon`) loopt dan nooit sneller dan de tijd, dus kunstmatig door als alles al binnen is. Opnieuw in hetzelfde level wacht niet. In het menu wacht hij niet. Geluid telt niet mee. Daarna bakt `warmBouw` in stukjes van `WARM_BUDGET` ms per beeld vooraf wat anders een schok geeft; een taak die `false` teruggeeft is nog niet klaar, gaat achteraan en houdt het laadscherm dicht. Voorbij `LAAD.max` (40 s) geeft de poort het wachten op plaatjes op, maar zo'n taak blijft wachten zolang er nog plaatjes binnenkomen (`laadOpen` niet leeg), tot `LAAD.bak` (80 s); daarna valt hij af. Eerst viel hij meteen op `LAAD.max` (toen 25 s) af, en dan werd alles wat net te laat binnenkwam pas midden in het spel gebakken. Zo meet de baviaan zijn kaders per frame (`bavKaderVooraf`: uitpakken buiten de hoofddraad via `fetch` en `createImageBitmap`) in plaats van alle 200 in een ronde. Ook wat anders pas gemaakt werd als het in beeld kwam, zit erin: de lichtkaart onder de grond (`lkKaart`, dan de kolommen in stukjes van zes vanaf de startplek, `lkKolom`), het licht op elke runerots (`runeLichtMaak`), het effect van elk ravijn (`ravijnVastVoor`, met een keer `drawGap` zodat de wand naar de kaart gaat) en de canvassen van de rotswand (`muurSet`). In een stadslevel ook de kramen (`stadKraamBak`), het voetdecor (`stadVoetBak`), de huizen in de achterrijen (`stadRijHuis`) en de stukken in de verte (`stadVerteStuk`): die gingen pas door `stadBak` als ze in beeld kwamen, een hapering van 10 tot 50 ms midden in het spel

## de oude poort is weg

Naast `laadPoort` stond lang de poort uit het begin van het spel: een teller `loaded` in `load` en `loadAny`, een
handmatige som `total` van het aantal bestanden (`+ 48 + 36 + 12 + 88`) en in de tekenlus `if (loaded >= total)`,
met alleen de lichtlaag zolang hij niet vol was. Die som dwong de schorpioen en de dorpelingen af om altijd mee te
laden, want zonder hun telling kwam `total` nooit vol. Hij is eruit: `laadPoort` is het enige dat bepaalt of een
level mag beginnen, en `load`, `loadAny` en `loadQuiet` doen alleen nog de terugvalpaden en de melding `ontbreekt:`.
De drie verschillen nu nauwelijks: `load(x)` is `loadAny([x])` met de melding op `src` in plaats van op het eerste
pad, en `loadQuiet` is hetzelfde zonder de oude teller (die het nooit had). `loadAny` en `loadQuiet` lopen sinds
20-12-2026 allebei via `ketenLaad`: mislukt ook het laatste pad, dan na 2, 6 en 15 s de lijst nog eens van voren (een
haperende lijn liet een frame van Amir anders in de bijna lege oude map `amir runc/...` eindigen, kapot tot herladen). Ook de sprongframes (`jumpImg`,
`jumpSpearImg`) en de speer op de grond (`spearImg`) laden zo.

## lui laden per level

Wat niet elk level gebruikt, komt pas binnen als een level het gebruikt: `laadLevel(lv)` loopt alle
`xxxLaadLevel`-functies langs, vanuit `setLevel` (het menu: al terwijl de speler het kaartje bekijkt) en vanuit
`mkTest` (de Test van de Maker nieuwstijl), zodat een getest level dezelfde weg volgt als een gewoon level.

| soort | kijkt naar | lader | lui sinds |
| --- | --- | --- | --- |
| winterplaatjes | `winter` | `loadWinter` | eerder |
| slangen, per kleur (`snk[k]`) | spawns `groen`/`zwart`/`knock`, `fosfor` (de groene); zonder spawns-lijst en zonder `bandietGolf` groen en zwart voor de vrije spawner (`nextKind`) | `slangLaad(k)`, `slangLaadLevel` | nu |
| schorpioen (`scp`) | spawns `scorp` | `scpLaad`, `scpLaadLevel` | nu |
| hyena (`hyImg`, in de winter ook `hySkins.wit`) | spawns `hyenas`, plus `winter` | `hyLoad`, `hyLoadSkin('wit')`, `hyLaadLevel` | nu |
| panter (`panImg`, in de winter ook `panSkins.wit`) | spawns `panter`, plus `winter` | `panLoad`, `panLoadSkin('wit')`, `panLaadLevel` | nu |
| dorpelingen (`NPCS[k].frames`, de cycli van de dorpelinge) | `npcs` | `npcLaad(kind)`, `npcLaadLevel` | nu |
| dorp (`villageImg[id]`) | `village`, per id (de winterplaten hebben hun eigen id) | `loadVillage(id)`, `dorpLaadLevel`; `villageList` laadt een id dat pas in het spel opduikt alsnog | nu |
| bandiet, kooiman, schildbandiet, vogel | spawns en vlaggen | `banLaadLevel`, `kooiLaadLevel`, `meelLaadLevel`, `schbLaadLevel`, `vogelLaadLevel` | eerder |
| windsheets van de planten (`vegwImgs`), beide kalme richtingen; warmBouw pakt ze uit, `laadVrij` laat ze los (`vegw:` + pad) en de opruim na 20 s slaat ze over zolang het level loopt | `props` met een `wind`-soort (niet `v`) | `vegwLaadLevel`, `vegwLevelPaden` | nu |
| baviaan, skelet, speerteken, fakkel, deur, takel, grot, mes, bloed | wat het level heeft | eigen `xxxLaad`, vanuit `warmBouw` of bij het eerste gebruik | eerder |

De sandbox kan elke soort spawnen en roept daarom bij het openen (`startSandbox`) alle laders aan die lui zijn
geworden: de drie slangen, de schorpioen, de hyena en de panter. De arena-modus van de sandbox niet: die laadt
een soort pas bij Start (voor elke soort die aan staat) en bij elke spawn (`sbArenaLaad`, `SB_ARENA_LAAD`), zodat
de offline-download van de arena (de knop Alleen de Arena modus) bij de aangezette soorten kan blijven (zie
`notities/assets.md`, "De arena-set van de offline-download"). Het opstarten kiest de nieuwste test
(`setLevel(TEST_LEVELS.length - 1)`), niet meer de eerste van het blad (dat was Test 42, met de meelman), zodat het
menu geen vijand laadt die de speler misschien nooit ziet; de nieuwste test hoort licht te zijn.

Elke lader onthoudt of hij al gelopen heeft (`scpGeladen`, `hyGeladen`, `panGeladen`, `snk[k]`, `d.geladen`,
`villageImg[id]`), dus vaker aanroepen laadt niets dubbel. De laadpoort wacht vanzelf op wat de lader zet (het
haakje op `src`), en `warmBouw` bakt alleen de banken die er zijn. Een vijand die ontbreekt geeft nog steeds
`ontbreekt:` in de console (dat zit in `load`, `loadAny` en `loadQuiet`), en zonder frames tekent de lus niets:
`snakeImg`, `scpImg`, `hyFrameImg` en de dorpelingen geven dan `undefined` terug en de tekenlus slaat ze over.

Nameten (Chromium op 1280x720, een Playwright-script dat de verzoeken en bytes telt tot het menu staat en daarna tot een level loopt): het menu zakte van 996 verzoeken
en 153 MB naar 475 verzoeken en 90 MB; een level haalt zijn eigen soorten alsnog (Valse Koning 2 met hyena's,
slangen en schorpioenen: 70 MB erbij, Valse Koning 4 in de winter: 97 MB erbij).

**Een nieuwe soort lui laden:** een lader met een vlag (`xxxLaad`, idempotent, de frames met `loadQuiet` of
`loadAny` zodat `ontbreekt:` blijft werken), een `xxxLaadLevel(lv)` die in `spawns`, `npcs`, `village` of een
eigen veld kijkt (let op `s.kind || s.k`: na `readLevel` heet het veld `kind`), een regel in `laadLevel`, een
aanroep in `startSandbox` als de soort daar een knop krijgt, en in `warmBouw` de bank warmen als het level de
soort heeft. Zet de lader nergens anders neer: `laadLevel` is de ene plek. Laat hem zich ook melden met `laadNodig(soort)` (bovenaan, voor de vlag) en zet hem terug in `laadVrij`, anders
blijft hij na zijn level in het geheugen staan.

## geheugen vrijgeven bij een levelwissel

`laadNodig`, `laadNieuw`, `laadVrij`, `laadGebruik`. Lui laden haalde alleen binnen; wat een level eenmaal geladen
had bleef staan tot de pagina dicht ging, dus na de baviaan en een bandiet zaten al die reeksen
tegelijk in het geheugen. Nu meldt elke grote vijandlader zich met `laadNodig(soort)`, ook als hij al geladen was
(de slangen per kleur, de schorpioen, de hyena en de panter met hun witte vacht, de bandiet per set en per variant,
de kooiman, de vogel, de schildbandiet en zijn executie, de baviaan). `setLevel` en
`mkTest` beginnen een nieuwe lijst (`laadNieuw`); daarna vragen `laadLevel`, `restart` (de baviaan, de arena, het
takelwiel, de bandiet-arena) en de spawns aan wat het level gebruikt. Aan het eind van `restart` is de wereld leeg,
en dan laat `laadVrij` los wat niet op de lijst staat: de Image-objecten gaan uit de banken (`delete`, of de `let`
op `null`) en de vlag van de lader gaat terug. Komt de soort in een later level terug, dan laadt de lader hem
gewoon opnieuw, achter de laadpoort zoals de eerste keer. De vooraf gemeten kaders van de baviaan komen dan ook
terug: `bavKaders` is een WeakMap op het plaatje en `warmBouw` meet de nieuwe plaatjes opnieuw (nagemeten: 160
kaders voor en na een omweg via Valse Koning 1).

Wat blijft: Amir, het decor, de dorpelingen, het dorp en wat elk level gebruikt. De sandbox laat niets los
(`laadVrij` kijkt naar `sandbox`), hij laadt zijn eigen soorten in `startSandbox` en met de knoppen; pas het
volgende level ruimt ze op. Hetzelfde level opnieuw (R) laat ook niets los, want de lijst loopt door tot het
volgende `setLevel`. De baviaan gaat altijd helemaal tegelijk weg, want de tekencode gaat ervan uit dat al zijn
reeksen er samen zijn; een level met `baviaan` houdt hem. De schildbandiet alleen als
zijn JSON binnen is (een lopende fetch maakt zijn werk af), en dan gaan ook `schbLagen`, `exeData` en hun
`Bezig`-vlaggen terug, anders laadt hij niet opnieuw.

Nameten: Chromium op 1440x900, Baboon 1, Valse Koning 1, Baboon 4 (de arena van gouden aapjes, inmiddels weg) en weer Baboon 1, na elke wissel een
GC en een gesimuleerde geheugendruk (`Memory.simulatePressureNotification`). De cijfers staan in de pull request
(geheugen vrijgeven bij een levelwissel). Let op bij zelf meten: `Runtime.queryObjects` houdt zijn lijst vast tot
je `Runtime.releaseObjectGroup` doet, en dan lijkt het alsof niets vrijkomt.




## Co-op: altijd minstens 10 s (03-12-2026)

Op verzoek staat het laadscherm in Co-op (Survival en de episode, solo ook) altijd minstens `LAAD.coopMin` (10) s in beeld,
ook bij opnieuw spelen in dezelfde map of terugkomen na een refresh (`coopLaad` in `laadPoort`, `laadMinT`). Zo is er tijd
voor de uitleg en de top 3 van The Raid (`raidLaadToon`). Buiten Co-op blijft het `LAAD.min` voor een nieuw level.

## de outfits op kleur voor het level begint (03-12-2026)

Op verzoek: een animatie mag niet pas bij de eerste keer afspelen op kleur komen. `warmBouw` kleurt daarom achter het
laadscherm de outfits die in dit potje meespelen (`outfitsNu`): in Multiplayer die van iedereen (`pvp.broek`), anders wat
`broekNu` geeft. Eerst gold het alleen in Multiplayer.

- `mkWarmTaken(rij)`: Mkuki. Het laadscherm blijft dicht tot elk frame van de skin met zijn losse delen (`_lijf`, `_boven`,
  `_sm`) binnen is, ook voor Outfit 1 in Single Player: eerst begon dat laden pas bij het eerste beeld, en kwam `lijst.json`
  te laat, dan stond Amir even in het oude tenue (nagemeten met een `lijst.json` die 9 s onderweg is: eerst 0 van 302
  frames klaar bij de start, nu 302 van 302). Is de lijst er nog niet, dan wacht een taak en zet daarna de rest achteraan.
  Met een outfit met kleur ook de val (`neerBank.mk`, `mkNeerTaak`): die kleurt zijn eigen frames om en zat nergens in.
- `vachtWarmTaken(rij)`: de stoktribe, nu ook in Test 92, en de stokken in `stokSkinBank` (gekocht, Kovu, Ardhi), met
  `stokSkinNu` vooraf geladen. Een broek uit `BROEK.kleuren` (Test 73) kleurt elk plaatje van Amir per plaatje
  (geen gebakken masker): dat maakt het laadscherm van Test 73 en 92 zo'n 10 s langer, de prijs van geen kleur achteraf.

**De poort geeft op de outfits niet meer op (`KLEURMOET`, 25-12-2026).** Tom zag in City Survival nog steeds elke animatie de eerste
keer in een andere kleur. Er waren vier gaten, allemaal nagemeten met `tools/kleur_test.js`:

| gat | nu |
| --- | --- |
| voorbij `LAAD.max` begon het spel ook zonder kleuren (stokken met trage kaarten: elk frame fout) | een taak met `moet` (`kleurMoet`) valt nooit af; `max`, `bak` en `hard` gelden alleen nog voor de rest |
| de Pathfinder, Shield Piercer en Ardhi's Reach in zijn hand laadden pas na de koop, dus elke houding toonde een keer het ongekleurde gebakken frame | `mkSpeerPaden`: alle vier de soorten vooraf |
| ontwapend (`ONTW`) gebruikt een stokspeler het speerloze bukken en sluipen, en die stonden in `VACHT_WARM_NIET` | eruit gehaald |
| de sandbox, Arena en Arena gates kleurden niets vooraf (`outfitsNu`) | daar de speer en de stokken allebei |

- `beeldStand(im)`: 1 binnen, 0 onderweg (ook tussen twee herkansingen), -1 opgegeven. Een taak geeft `false` voor wachten en `'mis'`
  voor opgegeven. Schrijf je een nieuwe outfittaak, zet er dan `kleurMoet(...)` omheen, en laat hem alleen `'mis'` geven op een bestand dat er
  hoort te zijn: anders staat het laadscherm voor iedereen vast.
- Gaat er `KLEURMOET.vast` (20) s niets vooruit, dan vraagt hij alles wat ontbreekt opnieuw en komt `#laadvast` met **Try again**; na
  `KLEURMOET.toch` (2) keer ook **Play anyway**. Dan kleurt `NA_WARM` in het spel door, voor de outfits zonder tijdslimiet.
- **De val houdt de poort niet dicht (`kleurLater`, 1-1-2027).** Tom stond in Kofara met een gekleurde speer-outfit vast op "2578 of 2624".
  Nagebouwd: dat zijn precies de 46 kleurkaarten van de val (`NEER`, `neer_XX_zones.png`). `mkNeerTaak` vroeg ze pas als allerlaatste, en ze waren
  verplicht. Nu laadt `mkSkinVoorladen` ze mee met de andere kaarten, en is de taak `later`: wachten op wat onderweg is, maar na de
  herkansingen begint het spel en kleurt `NA_WARM` de val af, zonder tijdslimiet. Waarom ze bij Tom niet binnenkwamen is niet bewezen
  (zijn verbinding, of GitHub Pages die bij veel bestanden snel achter elkaar een 429 geeft). Test: `tools/kleur_test.js --deel val`.
- Torch: waren zijn vellen er niet op tijd, dan speelde hij met stokken. Nu wacht de poort daar ook op.
- `kleurBij`: komt er tijdens het laden of spelen een outfit bij (iemand die terugkomt), dan gaan zijn frames alsnog in de rij.
- **`KLEURMIS`** telt elk frame dat toch zonder outfit in beeld komt, met de naam in de console en als `kleurmis` in de regel van de tester-log.
- Gekochte stokken, Kovu en de fakkels van Torch laden pas na de koop, voor het hele team tegelijk, en Amir wisselt pas als alles klaarstaat:
  Preparing weapons (`WAPK`, notities/wapens.md).
- **Een tweede potje na een koop (25-12-2026).** `vachtWarmTaken` liep vast op `slip` in `stokSkinBank` (een plaatje, geen lijst). Bestond er
  een bank (Lion Claw, Gold King, Ardhi's Grip of Kovu uit een vorig potje), dan viel heel `warmBouw` weg en stond er niets klaar: 805 frames zonder
  kleur in een korte proef. Waarschijnlijk was dit wat Tom zag. De fout werd stil opgevangen; nu staat "liep vast" in de console, en
  `tools/kleur_test.js --deel tweede` speelt het na.
- Laadtijd op de testmachine: City Survival met stokken 25,5 s en nu 25,6 s, met de speer 17,5 en 17,0 s. De sandbox met een huidtint gaat van 6 tot 10 s naar ruim 14 s.
- Wat het laden vraagt moet ook in de offline-download zitten: daarom staat `karakters/amir_vacht/` nu in `ARENA_MAPPEN`.

Niet vooraf, want het geeft geen verkeerde kleur maar hooguit een haper: het vaantje per speersoort op de Mkuki-speer
(`speerKleur`), het gif (`mkGifBeeld`), de stad-tint (`tintStap`) en de platen van The Raid (`raidKleur`).

## plaatjes die blijven hangen (12-12-2026)

Testers zagen soms in Ishmul losse stukken gevel in de lucht en een zwevende deur, en een andere speler kreeg de oude
winkel (tabs en kaarten) in plaats van de winkelkamer, ook op de laatste versie. De console gaf "laadpoort: verder
zonder 10 plaatjes" voor bestanden die gewoon op de site staan. Oorzaak: een verzoek dat nooit antwoordt (een
haperende verbinding, een drukke service worker) geeft geen fout, dus ook geen herkansing (`LAAD_OPNIEUW` ging alleen
af op onerror). Het plaatje bleef het hele potje weg; de winkel kiest de kamer alleen als alles van `winkelKlaar` er is.

Nu:
- **De waakhond** (`laadWaak`, elke 2 s): een plaatje dat na `LAAD_OPNIEUW.hang` (12 s) nog open staat, vraagt hij
  opnieuw, hooguit `hangMax` keer. Met hetzelfde adres hangt de browser het aan het oude verzoek, daarom met
  `?herh=n` erachter (`laadHerhaalSrc`); wat op een plaatjesadres let, vergelijkt zonder `?`.
  Let op: een herhaald plaatje heeft daarna het volledige adres (`img.src` geeft dat terug), vaak met `?herh=n`. Wie
  een pad uit `img.src` leest, haalt eerst het adres van het spel en het achtervoegsel eraf (`skinKort`), en wat een pad
  afleidt (`_zones.png`, `_lijf.png`) knipt eerst `?` eraf. Fout gegaan op 19-12-2026: een frame van Amir was na de
  herkansing geen frame van Amir meer (`skinRel` gaf null), en een outfit tekende het het hele potje in het oude tenue
  (zie "De outfits van Mkuki" in `notities/multiplayer.md`).
  Wat na alle herkansingen kapot bleef (`laadKapot`), vraagt hij in het spel ook nog, elke `kapotElke` s, hooguit
  `kapotMax` keer, in plaats van pas bij het volgende level.
- **De service worker** breekt een verzoek na `NET_GEDULD` (15 s zonder antwoord) af en probeert het nog een keer
  (`metGeduld` in `haalMetHerkansing`), en haalt `herh` van het adres voor de cache en het net (`zonderHerh`).
- **De winkel**: ging hij open als het oude scherm omdat de plaatjes nog niet binnen waren, dan gaat hij over op de
  winkelkamer zodra dat kan (`wkkLaatStap`, elk beeld).
- **De winkelkamer zelf** (de bordjes, labels, knoppen, het wapenrek, het plaatje van elk artikel uit `MPC_WINKEL` en de
  CSS-achtergronden van `design/winkel_ui/`) laadt mee met het level (`wkkVoorLaad` in `winkelLaad`), zodat de poort erop
  wacht. Eerst kwamen ze pas bij het openen van de winkel (`wkkImg` bij het tekenen): op trage wifi een winkel vol lege
  plekken en "Er ontbreekt een plaatje" (de Chromebook in Co-op, 13-12-2026).
- Een getinte stad (Ishmul) bakt vanzelf opnieuw als een plaatje laat binnenkomt (`tintStap`), dus de huizen komen
  terug zodra het plaatje er is.
- De dorpeling van The Raid heeft geen kleine versie: `KLEIN_ZONDER` laat het spel daar niet eerst in `klein/`
  zoeken (een rij 404's in de console).
