# Jasusi, de spion

Gebouwd. De animaties en de lach komen van de opdrachtgever (`enemies/jasusi/`, zie `LEESMIJ.md` daar); de code staat
onder de kop `// ---- Jasusi, de spion` in de HTML (`JAS`, `RAID_JAS`, `makeJasusi`, `updateJasusi`, `hitJasusi`,
`jasTeken`, `jasRaidStap`, `jasRaidRonde`, `jasToeslaan`). Test: `node tools/jasusi_test.js`.

## Wat hij is

Een saboteur, geen vechter: een leven (een klap dood, ook met de stokken, de worp, de lage zwaai en de grondklap; het mes
van Jackal Fang doodt niets), een dolk, hij springt niet. Hij is een gewone vijand (geen baas, regel 12) en staat dus vrij
in de sandbox en in een testlevel.

In een level met `hpBalk` (The Raid, de sandboxknop) heeft hij de health-balk zodra hij niet meer vermomd is, ook al is
hij in een klap dood: zo zie je dat hij een vijand is. Vermomd geen balk (`jasHpZie`); de gele balk Sabotaging schuift
dan erboven.

## Hoe zwaar hij laadt (26-12-2026)

Hij was 73 MB en 80 KB per beeld, om drie redenen:

- **Volle kleur.** Zijn frames stonden op 32 bits, met de ruis van de clip erin (rond 12.000 kleuren per frame), op een
  figuur van 350 px hoog. Nu staat hij op 256 kleuren, zoals Duka, Kivuli en de stadswachten (`tools/figuur_palet.py`, een eigen palet per frame): 30 KB per beeld in
  plaats van 80, met een afwijking van gemiddeld 0,9 op 255. Na nieuwe frames dat script opnieuw draaien.
- **Alles laden voor een dadelverkoper.** In Ishmul, The Heist en Kofara is hij `vrede`: hij onthult en vecht nooit. Dan laadt
  `jasLaad('vrede')` alleen `JAS.vredeSets` (groet, aanbied, loop, kijk: 259 van de 878 frames). Geef `makeJasusi` dan ook
  `'vrede'` mee.
- **Frames die nooit spelen.** Wat `sprong` en `reeks` overslaan (de meeste beelden van de aanval, 40 van de 68 sluipframes) laadt niet
  meer (`jasSpeelt`); in `jasBank` staat daar `null`.

In Ishmul en The Heist staat hij in de Water Court, waar je pas na een ronde komt. Zijn frames laden daarom pas als het spel
loopt (de tekenlus, dus ook bij een gast), en het laadscherm wacht niet op hem.

## De standen

- **Vermomd** (`state: 'goed'`, `jasGoedStap`): de dadelverkoper. Hij wandelt met de mand (`loop`, een lus op zijn plek,
  in code verplaatst met `JAS.goed.loopPx`, 220 px/s: zijn voet zet zo'n 9 px per beeld, dus hij glijdt niet) en staat
  afwisselend stil (frame 0 van `groet`, ademend): 3 tot 7 s lopen, 1,5 tot 4 s stil, soms eerst een groet. Om de 8 tot
  15 s wandelen kijkt hij schichtig om (`kijk`). Hij blijft in zijn gebied (`s.gebied`): in The Raid een eigen stuk dorp
  per spion, elders 2,5 Amir om zijn plek; tegen iets aan draait hij om. Komt een speler binnen 2,4 Amir, dan blijft hij
  staan, kijkt hem aan en biedt dadels aan (`aanbied`, hooguit om de 9 s). Je speer gaat door hem heen. E binnen 1,7
  Amir laat hem iets zeggen in een tekstwolk (`JAS.zeg`, Engels, uit een knikkerzak), en hij groet of biedt dadels aan.
  In `eDruk` komt hij als laatste: een wacht, verkoper, deur of speer binnen bereik gaat voor (notities/praatteken.md).
  De wolk staat alleen bij wie E drukte (`jasZegMap`). In een gewoon level (spawn `goed: true`) laat hij zijn masker
  vallen als je binnen 1,3 Amir komt.
- **De onthulling** (`onthul`, 70 frames op 24 fps): de lach (`sounds/jasusi_lach.mp3`) begint op frame 13, voor iedereen
  die hem ziet, een keer per spion (`jasLachKijk`, `jasLachGehad`); vanaf frame 40 heeft hij zijn dolk en is hij te raken.
  Daarna meteen idle, sluipen of rennen (de hurk sluit niet aan op de idle, zie de LEESMIJ).
- **Actief**: in een gewoon level ziet hij je met het zicht (`zichtWaak`, 1100) en rent hij op je af (`ren`). Binnen
  `JAS.aanvalAfst` (175 px voor zijn voetpunt) begint de aanval.
- **De aanval** (214 frames, waarvan `JAS_STEEK` er 19 kiest, zie "De steek in vijf stukken" hieronder). Het blok van de stokken kaatst hem terug.
  De arm terug en het overeind komen zijn zijn open moment, en dat beweegt (regel 19). Bij het saboteren steekt hij niet meer maar
  friemelt hij, zie "Friemelen en jatten".
- **De inzet en het herstel** (07-12-2026, twee Grok-clips, opdracht en beelden in `enemies/jasusi/bron/grok_nieuw/`). Was:
  de terugweg (aanval 125 tot 213) was de steek en de tell achterstevoren, en uit de ren sprong hij rechtop in aanval 0 voor
  hij doorzakte. Nu:
  - **inzet** (`sets.inzet`, 22 frames, canvas 640): uit de ren een renpas, planten en doorzakken in de hurk, 0,44 s, en dan
    de aanval in op frame 12 (`naar`; daar is de tell even diep, daarna zakt hij verder door). Hij reist 64 canvas-px naar
    voren (`reis`, `reisF` per frame, gemeten aan zijn romp): `jasAx` houdt het beeld op zijn plek terwijl s.x meeschuift. Hij
    begint als hij binnen `aanvalAfst + reis` is, tot `renMarge` (30) eerder als het renframe de dolk in de achterste hand heeft
    (`renOk`, 20 tot 5), zodat de dolk niet van hand wisselt; anders vangt de overvloeier (0,1 s) het op. Uit de idle (na de
    afkoeling) begint de aanval gewoon op frame 0.
  - **herstel** (`sets.herstel`, 74 frames): na de steek (aanval 124, `sprong: {125: 214}`) valt zijn arm door, gaat de dolk voor
    zijn borst over naar de andere hand (in de aanval zit hij in de verre hand, in de idle in de nabije) en naar zijn heup, 1 s.
    Dat is zijn open moment, en het beweegt (regel 19). Het gefriemel met beide handen bij de buik (clipframe 47 tot 67) is
    eruit. Hij eindigt iets lager dan idle 0: een overvloeier van 0,16 s (`vloei`, `jasSet(s, set, vloei)`). `JAS.cool` is nu
    0,25 (was 0,8), want hij staat na de steek al in zijn herstel.
  - Knippen met `tools/jasusi_herstel_inzet.py`: keyen op de gemeten achtergrond (de herstelclip is #D407C2, niet #FF00FF),
    de maat en plek van het herstel op aanval 124 (IoU 0,93), van de inzet op ren 22 (de breedte van zijn kapje is in de hele
    clip gelijk, dus Grok zoomt niet). Grok liet de geplante voet van de inzet tussen frame 7 en 13 ruim 60 px terugglijden:
    die staat vast, en waar de voeten in 14 en 15 kruisen loopt de correctie gelijkmatig uit, zodat de romp niet springt. De
    inzet was donkerder en had een groene zweem op handen en sloffen (in de clip zelf): een vaste versterking en groen naar
    bruin; de blauwe zweem in de omlijning (van de key) neutraal. Daarna dolk, kaftan en rand met `--sets herstel,inzet`.
  - Nakijken: `node tools/jasusi_naad_test.js` (in het spel: uit de ren de inzet, aanval vanaf 12, de reis, het herstel tot
    het eind, geen achterstevoren terugweg meer), en Test 108 (Spy strike): drie spionnen na elkaar.
  - Nog te zien: in inzet 6 en 18 lopen huid en sloffen even in elkaar over (Grok), elk een dertigste seconde in beeld.
- **De steek in vijf stukken** (29-12-2026, `JAS_STEEK`, regel 23; eerst in Test 108, na Toms akkoord overal):
  Tom vond de vorige steek "nog steeds meh". Gemeten: hij wachtte niet in de hurk, wisselde zichtbaar van hand (beeld 47 tot 95), stootte met 29
  beelden die allemaal even lang duurden en hield zijn voeten op de plek; uit de ren schoot hij bovendien tot in Amir door. Nu, met dezelfde Grok-beelden:
  1. aanloop: vlot zakken (20 ms per beeld) en laag hangen op beeld 27, 0,32, 0,4 of 0,5 s uit een knikkerzak (`houd`); hij zakt daarbij nog iets
     dieper en leunt achterover (`jasHang`, `jasHangVorm`), dus hij staat nooit stil;
  2. versnelling: beeld 42 en 45, 24 ms; hier klinkt de zwiep;
  3. haal: 75, 91, 101, 105, 109, 114 op 18 ms (de wissel van hand valt weg), en hij schiet zelf 0,55 Amir naar voren (`uitval`, `jasUitval`). Hij begint
     daarom 115 canvas-px eerder (`verder`) en stopt op 0,45 Amir (`vol`);
  4. klap: de gestrekte arm (122) staat 0,13 s stil; raak vanaf beeld 109, met een hapering van 0,07 s (`stop`, niet in Co-op) en stof bij zijn voet;
  5. herstel: ongewijzigd, 1 s open.

  Bij een gast in Co-op komt de stand 20 keer per seconde binnen, te weinig voor een stoot van 0,15 s. Hij speelt de beelden daarom zelf af vanaf
  het bericht waarin `steekN` verspringt (`jasGastStap`). Het saboteren is ongewijzigd. Test: `node tools/jasusi_steek_test.js [uitmap]`.
- **De ren** (`JAS.renPx`, 640 canvas-px/s maal `jasScale()`, dus even snel op elk scherm): rond 400 wereld-px/s op een laptop, onder de
  bandiet en je sprint. Was 440; na de proef in Test 108 en 117 overal (Tom, 29-12-2026). De zweefframes die bijna gelijk zijn (1, 2 en 13 tot 15) slaat hij over (`sets.ren.sprong`), anders bleef hij
  in de lucht hangen. Het ankerpunt `ax` staat op het midden van zijn lijf (219, was 153: hij sprong 46 px bij elke wissel
  met de idle en ruim 90 px als hij omdraaide) en `voet` op zijn zolen in de contactframes (421, was 389: hij zakte 30 px
  in de grond).
  `tools/jasusi_steek_test.js` meet zijn vaart.
- **Dood** (`dood`, 100 frames op 30 fps): het lijk ligt 6 s en vervaagt in 1 s. Er is geen geraakt-animatie.
- **Het sluipen** (`JAS.sluipPx`, 148 canvas-px/s maal `jasScale()`, rond 100 wereld-px/s op een laptop; was vast 130,
  zo'n 30 procent te snel voor zijn voeten): de clip zette elke houding 1 tot 4 keer neer, onregelmatig, zodat zijn
  steunvoet met horten over de grond ging. Nu speelt hij de 28 unieke houdingen (`sets.sluip.reeks`) elk zo lang als zijn
  steunvoet nodig heeft tot de volgende (gemeten), waar hij van voet wisselt zo lang als in de clip; 2,4 s per lus. Een set
  met `reeks` krijgt vanzelf zijn `sprong` en `duur` per frame (in `jasFps`).
- **Vermomd** (06-12-2026): hij slentert op 16 fps met `JAS.goed.loopPx` 147 (was 24 fps en 220: hij slenterde sneller dan
  hij sluipt). Het omkijken staat op hetzelfde ankerpunt als de groet (`kijk.ax` 238, was 261: 23 px sprong aan het eind).
  Het aanbieden begint op zijn rustplek (`ax` 235), schuift na afloop `naStap` (19 px) mee naar waar hij in de clip
  naartoe stapte, en krimpt mee met zijn stapje naar de camera (`krimp`, 7 procent van frame 31 tot 44, `jasMaat`), zodat
  hij niet in een keer kleiner wordt als hij terug in de rust staat. De stilstaande stukken (de mand vooruit, onderin de
  buiging, over zijn schouder) gaan sneller voorbij (`tempo` per set) en ademen (`adem`, `jasAdemt`).
- **Geluid en bloed** (`JAS_FX`, 06-12-2026): als hij opveert voor de steek (`JAS_STEEK.zwiep`) een korte zwiep (`bijl_zwaai.mp3`,
  op 1,3 keer de snelheid, zodat het licht klinkt), en bij de treffer een vlezige klap (`brutus_speerraak.mp3`) en een klein
  spatje bloed uit zijn borst, vooral bij de treffer vandaan, dat op de grond valt en vervaagt (`jasSpatStart`,
  `jasSpatTeken`; uitgerekend op de klok, zonder stap). Allebei via het tekenblok (`jasLachKijk`), dus bij iedereen in
  Co-op, en zo hard als `jasHoor` zegt. Tegelijk met de zwiep een geperst ademstootje (`JAS_FX.adem`, `jasusi_adem.mp3`, 29-12-2026), in drie
  toonhoogtes uit een zak; niet bij een aanval waarin hij vloekt.

De stem (SPY DATES, ElevenLabs, de bestanden en teksten in `enemies/jasusi/LEESMIJ.md`) speelt het tekenblok
(`jasLachKijk`), bij iedereen die hem in beeld heeft, op een wissel van zijn stand of set: een groet (ahlan, salaam of
effendi, een dubbele knikkerzak) als een groet begint, "Dates! Sweet dates!" bij het aanbieden, de lange of korte lach
bij de onthulling (dubbele zak), "Ya homar!" bij 2 op 6 aanvallen, "Ze gate opens from inside!" als hij aan de poort
begint, en "Aagh... my dates..." als hij sterft. Vermomd praten (de groet en de dadels) hoort een speler hooguit een keer per 45 s, van alle spionnen samen
(`JAS_STEM.goedRust`; elke client houdt zijn eigen klok, dus het is per speler); na een andere regel is het nog 4 s stil
(`JAS_STEM.rust`). De onthulling, de vloek, het verraad en de sterfregel gaan voor. Elke regel die je hoort staat ook in een
tekstwolk boven zijn hoofd, zo lang als de regel duurt (`JAS_STEM.tekst`, in `jasZegMap`; de sterfregel volgt zijn hoofd terwijl hij valt: `jasDoodHoofd`, `JAS_HOOFD`). Een
vermomde wolk verdwijnt bij de onthulling, de andere blijven tot hun tijd om is.
Je hoort en leest hem alleen in de buurt van je eigen Amir (`jasHoor`, `JAS_STEM.hoor`): vermomd binnen 4 Amir, de rest
(lach, vloek, verraad, sterfregel) binnen 8 Amir, vol tot 2,5 en daarna zachter. Staat de dichte poort van The Raid
ertussen, dan niets (`jasPoortTussen`). Vroeger speelde hij bij iedereen die hem binnen een scherm extra aan elke kant had,
zodat je ze buiten de poort hoorde kletsen.

Maten: de staande figuur is 352 px (`JAS.fig`) en wordt 1,22 Amir hoog getekend, zo groot als de bandiet (was 1,12: in
zijn vechtsets staat hij diep gebukt en oogde hij kleiner dan Amir), per set met het gemeten voetpunt (`ax`) en de
grondlijn (`voet`) uit `jasusi.json`. In `aanbied` doet hij een stapje naar de camera (zijn voeten zakken van 413 naar
426): die set heeft een voetlijn per beeld (`voetF`), anders zweefde hij eerst boven zijn schaduw.

De kaftan: in de Grok-frames fel mosterdgeel, het lichtste en felste vlak in beeld. De opdrachtgever koos uit vier
proeven (nu, gedempt oker, ongebleekt katoen, dof olijf) het ongebleekte katoen: `tools/jasusi_kaftan.py` kleurt het
geel om naar creme op zijn helderheid (de plooien blijven), met een eigen drempel voor de vechtsets (oranjer geel) en de
vermomde sets (de mand en de sloffen blijven). Een keer draaien, na `jasusi_dolk.py`.

De dolk: in de Grok-frames was de hele dolk een vlak felgroen (een hulpkleur). `tools/jasusi_dolk.py` maakt er een
stalen lemmet met een donkerleren greep van; in de vermomde sets (en de onthulling tot frame 40) is de dolk weggehaald
en is groen een restje in zijn hand, dat wordt huid.

Lijnen en licht: een script legde er eerst een zachte donkere rand onder (die van `tools/stok_rand.py`), maar
daarmee oogde hij hard en uitgeknipt naast de bandiet, die bijna geen omlijning heeft. Op verzoek van de opdrachtgever
(07-12-2026) is die rand eraf: de frames zijn opnieuw gemaakt uit de Grok-originelen (de gele versie in de geschiedenis)
met `jasusi_dolk.py` en `jasusi_kaftan.py`, zonder rand. Het randscript (`jasusi_rand.py`) is op 07-12-2026 weggehaald. De herstel- en inzetclip
hadden van Grok zelf een dikkere lijn: `dunner` in `tools/jasusi_herstel_inzet.py` maakt die 1,6 px dunner, zo dun als in
de oude aanval. En hij krijgt het licht op personages (`persLicht`, zoals de bandiet), behalve als lijk of in de drukte.

Tempo (07-12-2026, de aanval voelde te traag): van de ren tot de treffer 0,9 s (was 1,5), uit stilstand 0,6 s
(`JAS.aanvalFps`, `sets.inzet.tempo`), en het herstel 1 s (was 1,2).

## The Raid (`RAID_JAS`, alleen bij de host; Co-op solo ook)

- Er lopen zoveel dadelverkopers tegelijk rond als de lobbyregel **Spies per strike** zegt (`spionAantal`, 1 tot 3,
  `jasRaidAantal`; standaard 1, `RAID_JAS.goed`: eerder liepen er meer en dat werkte niet goed, dus meer is een keuze in
  de lobby), elk in een eigen stuk dorp tussen de poort en het huis van het dorpshoofd. Is er een onthuld of dood, dan
  vult `jasVul` aan het begin van de volgende ronde aan (`jasRaidRonde`).
- Vanaf ronde 2 trekt de host per ronde uit een dubbele zak (regel 16) of ze toeslaan: Sometimes 2 op 6, Often 4 op 6,
  Every round 6 op 6 (de lobbyregel **Spies (The Raid)** onder Rounds, `spionnen`: 1, 2, 3 of 0 voor Off). Dan 6 tot 16 s
  in de ronde de melding **Spies have been spotted in the village!** (3,5 s, pas dan: bij de start meldt het spel niets)
  en de onthulling, van zoveel spionnen als Spies per strike zegt.
- **Met vier spelers** (27-12-2026, op verzoek van Tom, `RAID_JAS.vier`, `jasVier`): een spion meer dan Spies per strike zegt
  (hooguit 3 tegelijk) en een stand vaker (Sometimes wordt Often, Often wordt Every round). Off blijft Off. `jasRaidStand` en
  `jasRaidAantal` geven dit al terug, dus de patrouilles worden vanzelf duurder. Het telt het team van dat moment: gaat er
  een weg, dan gelden meteen weer de gewone getallen. De lobby (blok Rounds) toont wat het met dit team wordt.
- De kooi van het dorpshoofd (06-12-2026): een kleine kooi met een hyena bij de baobab (`dierkooien` met `open: 'spion'`,
  x -11560, deurtje naar het dorp). Hij blijft dicht; een spion die toeslaat kiest hem uit een dubbele zak (2 op 6,
  `RAID_JAS.kooi.zak`, een spion per keer, niet als de poort al kapot is of hij de kalebas steelt) in plaats van de poort.
  Hij hakt dan 5 s aan de grendel (**Unlocking**, melding *A spy is opening the chief's cage!*), het deurtje zwaait open,
  het beest stapt eruit en richt zich op tot zijn volle maat (*The spy set the beast loose!*), en de spion gaat door naar de
  poort. Het beest is een vijand van Co-op (`raidKooiLos`, telt mee voor de ronde) met `terrein` (`raidTerrein`,
  `raidTerreinStap` in `updateHyena`): staat zijn doelspeler verder dan 12 Amir (`RAID_JAS.kooi.bereik`) of achter de dichte
  poort, dan wandelt hij binnen 3 Amir rond de kooi (op verzoek: simpel rondlopen, anders stond hij binnen tegen de poort te
  wachten). Aan het begin van een ronde zit er weer een hyena in (`raidKooienVol`). De kleine kooi op verzoek: het beest groeit
  bij het uitstappen vanzelf (`DKOOI.open.groei`). De dorpeling wacht vlakbij (`DRP.veilig`, -11700).
- Zijn doel (`jasRaidDoel`): de binnenkant van de poort, in de gang tegen de planken (het dorpseind van het blok van de poort, `jasPoortBinnen`;
  vanaf dan is de gang voor iedereen zichtbaar, `gangGezien`), en als de poort
  kapot is de deur van het huis. Voor het huis nemen we de spionnen die het verst van het huis staan, en de balk loopt
  daar trager (12 s in plaats van 8): het is een flinke loop voor het team. Ligt er een kalebas op het altaar, dan gaat een
  op de drie (knikkerzak) die stelen (4 s, **Stealing**); daarna lacht hij een keer met de kalebas in zijn handen en
  verdwijnt hij ter plekke (**The spies escaped with your valuables!**). Raak je hem in die 2 s, dan valt de kalebas als losse kalebas (`LOS_KAL`).
- Bij zijn doel saboteert hij: hij friemelt (set `friemel`) en de gele balk **Sabotaging** boven zijn hoofd (`jasBalkTeken`). Vol is een
  leven van de poort of de deur (`raidPoortRaak`), en hij begint opnieuw. In de winkel staat alles stil.
- Eerlijker in Co-op (07-12-2026, op verzoek; wie buiten de muur vecht werd dubbel gestraft: terug naar binnen laat de
  poort buiten open voor de rovers). Twee dingen, zodat het een keuze is met een prijs en geen verloren potje:
  - **De eerste balk duurt langer** (`RAID_JAS.eerst`: poort 15 s, deur 18 s, daarna weer `sabo`, 8 en 12 s), per spion
    en per doel (`s.saboTel`). Geschat, niet met de robot gemeten: een sprint is 495 px/s, van het midden van het veld naar
    de gang zo'n 5 s, met de kar, de wal, de val en het losmaken uit een gevecht rond 9 s, van de verste tent rond 13 s.
    Wie meteen gaat haalt het; wie twijfelt is een leven kwijt.
  - **Een plafond per aanslag** (`RAID_JAS.max`: poort 2, deur 1). Heeft een spion zoveel levens van een doel gepakt, dan
    zet hij `s.klaar` en rent hij het dorp uit (`jasRaidDoel` geeft `vlucht`); een speler
    dichtbij valt hij nog wel aan. Ontsnapt hij, dan meldt het spel **The spy slipped away.** (`jasOntsnapt`, zonder buit), en
    telt hij niet meer mee voor de ronde. Raak je hem onderweg, dan is hij gewoon dood.
  - `tools/jasusi_test.js` kijkt beide na (met korte tijden).
- Zodat je het merkt als je buiten de muur vecht (op verzoek: de opdrachtgever zag pas aan de poort dat er een leven af
  was), voor iedereen: de melding **A spy is sabotaging the gate from inside!** (of *the chief's house*) zodra hij begint,
  een keer per doel (`s.saboMeld`), en **The spy damaged the gate!** bij elk leven, allebei met de trom van het alarm
  (`JAS_MELD`, `jasSaboMeld`, de gast via `cb` en `jasMeldIs`). Is hij buiten beeld, dan wijst een gele pijl met SPY en
  de voortgang als ring vanaf de schermrand naar hem (`JAS_WIJS`, `jasWijsOnthoud`, `jasWijsTeken`). Het bord van dat doel
  midden bovenaan krijgt dan een geel vaantje **SPY AT THE GATE** (of *SPY AT THE DOOR*) en een gele streep onder de balk die
  vol loopt met zijn voortgang (`.rdb.sabo`, in `rdoelStap`).
- Staat een speler binnen 2,4 Amir en is hij bereikbaar (zelfde hoogte, `BAN_HOOGTE`, en niet aan de andere kant van de
  dichte poort, `jasPoortTussen`), dan laat hij zijn doel los en valt hij die aan.
- Is de poort kapot en staat er een rover in het dorp, dan gooien alle vermomde spionnen hun vermomming af
  (**The spies reveal themselves!**) en doen ze mee.
- **Ingehuurde patrouilles** (21-12-2026, `PATROUILLE`, `patBeschermt`; zie "Meer patrouilles bij de wacht van The Raid" in
  `notities/multiplayer.md`): in een bewaakte ronde kiest een spion die toeslaat de kooi (zolang de poort staat) of de
  kalebas, en anders slaat hij niet toe en blijft hij vermomd (`jasToeslaan`, melding **The patrols kept the spies away** als
  niemand toeslaat). De poort en de deur zijn dan geen doel: `jasRaidDoel` geeft de vlucht (na de kooi, als de kalebas weg is,
  en voor wie zich laat zien als de poort kapot is). Sandbox: de knop **Patrols** onder Jasusi (spy).
- Een vermomde spion telt niet mee voor het einde van een ronde (geen `mpSoort`). Een onthulde spion wel: zolang hij leeft
  (saboteren, vechten, stelen) of deze ronde nog toeslaat (`jasKlok`), is de ronde niet om en gaat niemand naar de winkel
  (`jasHoudtRonde`, op verzoek 04-12-2026: hij viel nog aan terwijl het team in de winkel stond). Hij moet dood, of ontsnapt zijn.

## Afzet, herstel en wankelen (29-12-2026, `JAS_FEL`)

Tom vond in Test 117 sommige dingen raar voelen, en koos deze verbeteringen eerst voor dat level. Sinds 29-12-2026 gelden ze in alle levels
("ok zet die ook maar live"); de velden `jasFel` en `jasRen` van een level bestaan niet meer. Het oude `herstel` (74 beelden) laadt niet meer,
maar staat nog op schijf als bron van `herstel2`.

- **Afzet** (state `afzet`): na de onthulling sprong hij van de hurk rechtop (idle) en meteen op volle vaart in de ren, met de dolk ineens in
  zijn andere hand. Nu zakt hij 0,16 s diep in (`jasHangVorm`), en begint de ren op beeld 9: zijn achterste been zet af en de dolk is net als in
  de hurk voor hem. In 0,4 s komt hij op vaart (`jasGang`: benen en plek samen). Staat Amir al binnen bereik, dan steekt hij vanuit de hurk.
  Heeft hij eerst iets te saboteren (The Raid), dan geen afzet: dan sluipt hij gewoon weg.
- **Herstel** (set `herstel2`, 24 beelden uit `herstel`): zwaar in de gestrekte arm, een vlotte val, rustig landen; samen 1 s. Zijn muts
  verspringt niet meer van kleur. Hij stapt op beeld 22 in de
  idle in (`rust`: even laag als het eind van `herstel2`) en leunt er in 0,3 s vanaf zijn voeten naartoe (`leun`), anders staat zijn hoofd
  kort dubbel. Daarna 0,7 s rust (was 0,25), en in zijn uitval blijft hij 0,68 Amir van je af (was 0,45).
- **Aansluiten** (Tom, 29-12-2026: "ik heb het idee dat ik hem ergens tussendoor nog zie verspringen"; `JAS_FEL.naad`, `jasNaad`): van idle naar steek
  stond heel zijn lijf in een beeld 20 canvas-px verder, bij ren naar inzet zijn hoofd 30. Hij begint nu op zijn oude plek en schuift erheen. Uit de
  hurk komt hij in 0,1 s omhoog (`los`), en ook uit stilstand zet hij af. Het licht op hem (`persLicht`) krijgt dezelfde vorm (`jasVormAan`).
- **Naeffect op de steek** (Tom: subtiel, zoals bij N'dondo; `jasVeegTeken`, `JAS_FEL.dolk`, `veegT`, `veegA`): een vlakke boog tussen waar het
  lemmet per beeld was, weg in 0,11 s. De plek van de dolk is per beeld opgemeten; verandert de reeks van de steek, dan die tabel ook.
- **Kleurflitsen** (in alle levels): `tools/jasusi_kaftan.py` had muts, handen en sloffen in de inzet en de steek per beeld grijs gemaakt.
  De inzet komt nu zonder dat script uit de clip (`eenkleur` in `tools/jasusi_herstel_inzet.py`), de rest is hersteld met `tools/jasusi_huid.py`.
- **Overal even groot** (Tom: "de laatste frame van zijn steek voelt hij heel klein"; `JAS_FEL.maat`, `jasMaat`): Grok liet hem in de steek krimpen
  (hoofd tot 0,87) en tekende hem in de inzet 9% te groot. Meten: `tools/jasusi_maat.py` (in de steek onderschat die het, vergelijk daar per
  opeenvolgend beeld). Zijn basismaat klopt: lijf bijna 5 hoofden, net als Amir.
- **Afremmen in de pas** (`JAS_FEL.pas`, `tussen`, `over`): de inzet begint in het beeld met dezelfde pas als de ren, dus zonder overvloeier; de ren
  loopt daar iets sneller of trager naartoe (`s.pasMaat`). Komt het niet uit, dan vloeit hij nog kort over. Uit de hurk ook geen overvloeier meer.
- **Ren**: beeld 8 en 18 staan langer (`renDuur`), want het standbeen slaat daarna in de clip een stap over; de grijze hand in beeld 9 is ingekleurd.
- **Wankelen op je blok** (Tom: "wankelen mag erin"; set `wankel`, 24 beelden, 1,2 s, `jasWankel`): vang je zijn steek op met het blok van de
  stokken, dan klapt hij achterover, vliegt de dolk uit zijn hand, vangt hij hem met de andere en stapt hij terug. Het komt in de plaats van
  `herstel2` (state blijft `herstel`), dus hij is al die tijd te raken. De duw is de helft (`blokTerug`), anders rende hij daarna een halve pas
  terug. Wankelen bij iets anders dan het blok: roep `jasWankel(s)` aan. In Co-op meldt een gast zijn
  blok (`blokG`) en laat de host hem wankelen; de gast ziet het in het volgende bericht.
- Nakijken: `node tools/jasusi_fel_test.js` en `node tools/jasusi_wankel_test.js` (met een map erbij neemt die het op, `--oud` zonder het wankelen).

## Voetstappen en schaduw (29-12-2026)

- **Voetstappen** (`JAS_STAP`, `jasStapKijk`, in alle levels): hij liep geruisloos. Nu losse stappen uit de renlus van Amir (`amirren.mp3`,
  `ANDRE.stappen`, zoals bij Andre), 10% hoger. `op` zegt per set in welk beeld zijn voet neerkomt; verandert een set, dan die lijst ook. Rennend
  met stof (`banLoopStof`), sluipend zacht en alleen dichtbij (`ver`). Via `jasLachKijk`, dus ook bij een gast; als burger vermomd niet.
- **Schaduw** (`jasSchaduw`): zijn eigen silhouet van de zon of de fakkel af, zoals bij Amir en de bandiet. Het platte ovaal (`drukEllips`)
  blijft als het druk is, als hij nog een burger is en als hij dood ligt.
- In ren 8 tot 10 zaten oranje vlekjes op zijn kaftan en een groene zool; met de hand per vlak ingekleurd.

## Friemelen en jatten (29-12-2026)

Tom: saboteren is "veel meer een beetje friemelen", met zijn schouder naar de camera, en wegrennen met een grote kalebas hoeft niet: hij heeft
zijn buit in zijn handen, lacht een keer en verdwijnt. Twee Grok-clips in `enemies/jasusi/bron/` (`friemel_clip_*`, `buit_clip_*`).

- **friemel** (51 beelden, lus van 3,3 s, `sets.friemel.ms`: elk beeld een eigen duur): bij de poort, de deur, de kooi en het altaar, state
  `sabo`. Bij de poort staat hij dichter op de planken (`RAID_JAS.bijPoort`), anders friemelt hij in de lucht.
- **buit** (32 beelden, 2 s, state `buit`, `jasBuitBegin`): laten zien, lachen (`lachKort`, een keer), tegen zich aan trekken, en dan in
  `JAS.buitWeg` s vervagen met wat stof van het spel zelf (`puffWorld`, in `jasLachKijk`, dus ook bij een gast). Een getekende stofwolk hoort
  er niet: Tom vond die niet bij de stijl passen. Tot hij weg is kun je hem raken.
- **Wat hij jat is los**: `JAS_BUIT` (nu alleen de kalebas) met een plaatje, hoogte, het punt in zijn hand en de hoek. `jasBuitTeken` tekent
  het op `sets.buit.plek[beeld]` en daaroverheen zijn vingers (`buithand/`, dezelfde nummers). Een ander voorwerp is een regel in `JAS_BUIT` en
  `jasBuitBegin(s, 'naam')`; wat er valt als je hem raakt staat in `jasBuitVal` (nu altijd de kalebas).
- Beide sets laden alleen in The Raid (`JAS.raidSets`); elders haalt `jasFrameImg` ze pas als ze nodig zijn. Sandbox: de knop **Loot**.
- De ren en dood 70 tot 87 zijn opnieuw schoongemaakt uit hun eigen clip (grijze vegen op de kaftan, van `tools/jasusi_kaftan.py`), en in
  sluip 20 een rode enkel. De beweging is dezelfde.
- Voorwerp en maat uitproberen: het artefact "Animeer tool Jalusi". Nakijken: `node tools/jasusi_buit_test.js`.

## Tonnen slopen (29-12-2026, `JAS_TON`, Test 117)

- Een spawn met `sloopt: true` duikt op zijn plek op (een wolkje stof, in `op` s zichtbaar) zodra die in beeld is. Bedoeld voor gewone Co-op,
  waar hij overal kan opduiken; daar zonder burger, want een burger midden in een gevecht is verdacht.
- Hij sluipt in zijn sluiptempo naar de dichtste ton op zijn hoogte (`jasTonDoel`, een ton per spion, hij blijft bij zijn keuze), friemelt er
  `duur` s aan (de gele balk **Sabotaging**, alleen boven zijn hoofd) en dan valt de ton uit elkaar. Een kalebas erin is weg. Dan de volgende.
- Geen melding, geen trom en geen pijl aan de rand van het scherm (`jasWijsOnthoud`).
- Komt Amir binnen `aggro` (1,4 Amir), of zijn er geen tonnen (meer), dan valt hij gewoon aan. Een ton op een ton slaat hij over.
- Nakijken: `node tools/jasusi_ton_test.js [uitmap]`, met een uitmap ook beelden voor een filmpje.

## Co-op Survival (29-12-2026, `JAS_COOP`)

- Hij staat in `MP_SOORTEN` (`jasusi`, standaard aan) en trekt mee in de rondes (`notities/survival-trekking.md`). Niet op The Raid (`niet`): daar
  regelt `RAID_JAS` de spionnen, en staat hij ook niet in de lobby.
- **Overal opduiken** (`jasCoopPlek`): bij een ton, op de vloer van die ton (straat, galerij of dak); zonder ton op de vloer van een speler. Nooit
  binnen `vrij` (1,8 Amir) van een speler op dezelfde vloer, en altijd met een vrije weg naar de ton. Een ton op een kraam slaat hij over (te smal), en wie op een kraam staat bereikt hij niet.
- Dan sloopt hij de ton (zie "Tonnen slopen"). De buit is voor niemand. De host stuurt `tonS`, zodat hij bij iedereen breekt; de gast laat hem ook
  wiebelen en ziet het stof (`jasGastStap`). Een ton met REVIVE laat hij staan: anders kon je teamgenoot niet terugkomen.
- **Onder zijn doek** (`jasCoopOp`, Tom, 2-1-2027: "alsof hij zich verdekt had ergens"): ziet een speler de plek waar hij opduikt (`jasCoopZicht`), dan staat daar
  0,45 s lang alleen zijn blauwe doek en gooit hij die af (set `doek` vanaf beeld 10, dan `onthul` vanaf 42, samen 2,2 s). Na 1,2 s is hij te raken. Buiten beeld verschijnt
  hij gewoon. Alleen die beelden laden (`jasLaad('doek')`).
- Is er geen ton, dan valt hij aan. Kan hij `wacht` (2,5 s) niemand op zijn niveau vinden, of zit hij `vast`, dan verdwijnt hij in het stof
  (state `duik`, dan niet te raken) en duikt hij bij een speler op (`jasCoopStap`).
- 10 punten, 2 goud. Hij telt niet mee in de naam van een high score, dus de oude scores blijven staan.
- Nakijken: `node tools/jasusi_coop_test.js [dye, ishmul of toren]` (solo, elke tonplek, met een vaste tijdstap) en `node tools/mptest.js --jasusi --spelers 2 --soorten jasusi --kaart dye` (met een gast).

## Uit een burger (29-12-2026, `JAS_BURGER`, Test 117)

- Een spawn met `vermom: 'man'` of `'vrouw'` loopt rond als gewone burger (de beelden van `ARN_VOLK.soort`, met een paar kleuren kleding).
  `spion: true` is altijd een spion, `false` nooit; zonder dat veld kiest de knikkerzak (`zak`, 3 van de 5).
- Spion en onschuldige doen precies hetzelfde: wandelen, stilstaan, en je aankijken binnen `bij` (3,4 Amir). E doet niets, er is geen
  balk en je speer gaat erdoorheen. Binnen `onthul` (2,4 Amir) gooit een spion zijn doek af.
- **De schuifrand** (set `doek`, 32 beelden op 30 per s): in 12 beelden loopt een rand van achter hem naar voren (kijkt hij naar links, dan
  van rechts naar links). Voor de rand staat de burger nog (`jasRandPad`), erachter gooit Jasusi zijn doek al af. Tom koos dit na een
  mock-up: het afgooien begint 0,13 s na de rand. De rand zit aan zijn kant in de beelden, met dezelfde formule als in de code.
- Dan gaat hij door in `onthul` op beeld 42, en waait de doek los weg (`doekweg`, `jasDoekTeken`). Vanaf daar is hij te raken en zie je
  zijn balk. De korte lach begint op beeld 22 van `doek`; de doek ruist twee keer (`bijl_zwaai.mp3`, lager en zachter).
- Bakken: `python3 tools/jasusi_doek.py`, uit de Grok-clip in `enemies/jasusi/bron/`. Nakijken: `node tools/jasusi_vermom_test.js [uitmap]`,
  met `man 1` of `vrouw -1` erachter alleen de onthulling, beeld voor beeld.
- De tekstwolk van een spion staat boven zijn health-balk (`jasZegTeken`); eerst dekte de lach de balk af, juist in de seconden na de onthulling.
- Samen werkt het ook: `vermom`, `kl`, `gaat` en `doekT` gaan mee in de stand van Co-op (`mpcVelden`).

## Sinister Dealings (29-12-2026, `DEAL`, veld `deal`, Test 118 en straat 7 van The Back Streets)

Tom keurde Test 118 goed ("goed level werkt"), en sindsdien is het straat 7 (`WIJK_DEAL`, `notities/achterbuurten.md`). Onder de twee punten van de kaart staat nu ook dat hij in
andere levels saboteert (`DEAL.kaart.ook`). Test 118 blijft om nieuwe soorten spionnen in te proberen.

Tom: een extra straat in The Back Streets die om hem draait. Eerst als testlevel; zegt Tom ja, dan wordt het een straat (`WIJK_LEVELS`).

- `dealStap` loopt de fases af: **vecht** (drie gewone spionnen), **ton** (sla de ton stuk), **drank** (pak de kalebas), **kaart** en **markt**.
  Tot de kaart kom je niet voorbij `deal.stop`. Na een herstart begint het weer vooraan (`dealReset`).
- **De kaart** (`#jaskaart`, `dealKaartToon`) zet het spel stil (`paused`), met twee bewegende plaatjes uit de beelden van het spel: een burger die
  zijn doek afgooit (`dealBurger`) en Jasusi bij een ton (`dealTon`). Enter, spatie, Esc of de knop sluit hem. De tekst staat in `DEAL.kaart`, het Nederlands in `TAAL_NL`.
- **De markt**: burgers (`vermom`) met `spion: true` of `false`. Anders dan in Test 117 blijft niemand staan om je aan te kijken, dus niets verraadt
  hem. Een spion gooit zijn doek af 0 tot 1,5 s nadat je dichtbij komt (`DEAL.wacht`, knikkerzak), dus soms pas als je hem voorbij bent.
- Bij twee tonnen staat hij al te friemelen (`bezig`: zoveel seconden, `ton`: welke). De tijd loopt pas als hij in beeld is. Te laat: ton en kalebas weg.
- Samen rekent de host de fase uit (bericht `deal`, `notities/multiplayer.md`) en krijgt ieder zijn eigen kaart, zonder pauze. Nakijken: `node tools/mptest.js --wijk --spelers 2 --levels 7-7 --deel markt`.
- Een burger in een andere kleur is een canvas, geen plaatje: `imgReady` is daar altijd onwaar. Daardoor waren ze tot 29-12-2026 onzichtbaar (alleen de schaduw). `dealBak` kleurt ze
  tijdens deel 1, een beeld per keer, zodat de markt niet hapert.
- Nakijken: `node tools/jasusi_deal_test.js [uitmap] [film]`.

## Straat 8 (The Night Market)

Tussen ronde 1 en 2 (`naHl: 0`: een spawn die pas komt als die hinderlaag vrij is). **Easy**: hij staat bij de ton (9 s). **Normal**: dezelfde ton (8 s), plus drie
burgers van wie er een de spion is. **Nightmare**: geen ton en geen burgers, hij duikt twee keer op in een wolkje stof en valt aan, nooit binnen 2,2 Amir van je.

- Een burger, of een spion bij een ton, houdt een hinderlaag niet tegen (`hinderVechtKlaar`), en midden in een ronde onthult een burger zich niet.
- Een spawn met `sloopt` wordt niet afgestreept als een speler er ver vandaan is: samen deed een maat die achterbleef dat, en dan kwam hij nooit.
- `ton` in een spawn wijst naar de plek in `tonnen`; `wijkZwaar` schuift dat mee als een modus tonnen weglaat.
- Nakijken: `node tools/jasusi_straat8_test.js [uitmap] [modi]`, samen `node tools/mptest.js --wijk --spelers 2 --levels 8-8 --deel markt --zwaar normal`.

## Co-op

`jasusis` staat in `MPC_LIJSTEN` (de stand gaat naar de gasten), de update is gewikkeld met `mpcUpdate` (de host denkt per
doelspeler) en `hitJasusi` met `mpcHitDoor`. De dolk raakt in het tekenblok, dus bij iedereen zijn eigen Amir.

## Sandbox

Onder Vijanden, de rij **Jasusi (spy)**: **Spy** (meteen actief), **Disguised** (vermomd; E laat hem praten), **Reveal**
(alle vermomde onthullen), **Saboteur** (een spion met een doel in The Raid: zet eerst Raid wall neer onder Savannedorp) **Spy cage** (een kleine kooi
voor je uit en een spion die hem openmaakt) en **Loot** (een spion die net iets jatte).

## Nog open

- In The Raid komt hij nog niet als gewone burger; dan moeten `vermom` en `doekT` mee naar de gasten. Tom: half dadelverkoper, half burger, en
  onthullen door vijanden pas als ze binnen zijn.

## Later

Wat hij nog meer kan: een fakkel uitblazen (een stuk dorp donker), de poort van binnen openzetten (een golf extra van
buiten), een hoorn blazen als je hem mist.
