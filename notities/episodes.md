# De episodes

## Episode The Clay City

`KLEI`, `KLEI_1` tot en met `KLEI_7`, `KLEI_LEVELS`, `kleiZwaar`, `kleiSpeel`, `kleiCoopStart`, `kleiCoopStop`, `kleiKies`,
`pvp.klei`, `MPC_EPS.c`, `menuKlei`, `cardsKlei`, `btnKlei`, `dkzwaar`

Op verzoek van de opdrachtgever (27-11-2026): de vijf stadsepisodes (Oaktown, De Belegerde Stad, De Gouden Poort, De
Rivierstad en The Roofs of Kumbasa) zijn uit het spel, en Campaign heeft nu een eenvoudige stadsepisode van zeven levels,
met de kit en de winkel van Co-op.

- **Een solo Co-op episode.** The Clay City is reeks `c` van `MPC_EPS` (naast `a`, de Co-op episode, en `b`, The
  Smugglers' Cellar), met `winkel: true` en een eigen high score (`amir.kleiBest.solo`). Samen spelen kan sinds 26-12-2026 wel via de lobby, zie
  "The Clay City samen" in `notities/multiplayer.md`. Alleen gaat zo:
  Play (`kleiSpeel`) opent het keuzescherm, en `kleiCoopStart` bouwt dan een solo `pvp` zoals `mpSoloOpen` (met
  `klei: true`, het wapen in `pvp.wapen[0]`) en start via `mpSpelStart` met kaart `'c' + level`. Daarna loopt alles als
  in de Co-op episode: `mpCoopStart`, `mpEpHostStap` en `mpEpVolgende` naar het volgende level, het eindscherm
  (`mpEpEindToon`) met Shift+O voor opnieuw. Escape (`mpNaarLobby`) en Esc op het eindscherm gaan naar `kleiCoopStop`:
  de verbinding dicht en terug naar de kaartjes, op het level waar je was.
- **De kit van Co-op.** `runReset`, `levelList = PVP_LEVELS`, en `mpCoopStart` zet `stof`,
  `rugMax: 1`; met de stokken zet `mpWapenLevel` de grondklap aan (`GK.koelCoop`). Full Circle en de rest koop je.
- **De winkel.** Goud per kill en `MPC_EP.levelGoud` per gehaald level (solo met `MP_SOLO.goudFactor`). De winkel van
  Co-op staat in een huis in level 2, 4, 6 en 7, als in The Smugglers' Cellar: een `binnen` met `winkel` en de houten
  vloer (`zwevers`) op de strook -20000 tot -22200; E bij de deur, binnen de toonbank met de prijslijst van Co-op.
- **Het keuzescherm.** Twee rijen: Difficulty (`dkzwaar`, `duoKeuze.zwaar`: `easy`, `normal`, `hard`, in beeld Young
  Whelp, Lion, Hunter XL) en Weapon (`dkwapen`; `wapenKeuzeAan` geldt ook voor `KLEI_LEVELS` zolang er geen `pvp` is).
  `duoKeuzeNodig` vraagt het alleen bij Play (`kleiKies`). Geen outfit: `pvp.broek[0]` is de standaard van slot 0
  (`MP_OUTFIT_STANDAARD`, met de stokken `MP_VACHT_STANDAARD`).
- **De moeilijkheid.** `mpCoopStart` haalt het level door `kleiZwaar` als `pvp.klei`: een spawn, kalebas of ton met
  `van: 'normal'`/`'hard'` komt pas vanaf die stand, met `tot` hooguit tot die stand. Op Young Whelp is de schildbandiet
  de makkelijke (`niveau: 'makkelijk'`, met `schildKleur` het bruine kleed). Level 1 heeft zo 3 vijanden op Young Whelp,
  5 op Lion en 7 op Hunter XL. Ook `setLevel` gebruikt `kleiZwaar`, voor de kaartjes.
- **De levels.** Rechte straten met huizen, galerijen, trappen (2), een rivier met een brug (3), leemmuren (6) en
  kramen met tonnen; geen baas, geen verhaal. Ochtend, dag, middag, avond, nacht, avond, nacht.

## Episode The Ember Road

`GLOED`, `GLOED_1` tot en met `GLOED_10`, `GLOED_LEVELS`, `GLOED_MARKT`, `MARKT`, `marktNu`, `gloedSpeel`, `gloedKies`, `pvp.gloed`,
`MPC_EPS.e`, `mpEpMarkt`, `mpEpDrops`, `marktSlangen`, `menuGloed`, `cardsGloed`, `btnGloed`, `dkwapengloed`

Op verzoek van de opdrachtgever (26-12-2026): een tweede episode in Campaign, tien levels, allemaal pittig, met de keuze uit
drie wapens en na elk level een marktplein.

- **Zoals The Clay City**: een solo Co-op episode (reeks `e`, high score `amir.gloedBest.solo`) via `kleiCoopStart(i, 'e')`. Samen kan ook, uit de
  lobby: `notities/multiplayer.md`, "The Ember Road samen". Geen
  moeilijkheid: het keuzescherm heeft alleen het wapen (`duoKeuze.wapenGloed`: `speer`, `stok`, `vuur`). De vuurspuwer is een
  stokvechter met `pvp.vuur`, zoals in de lobby.
- **De levels.** Savanne (1, 2, 5) en stad (de rest), van dag tot diepe nacht. Alle gevechten zijn hinderlagen van twee of drie
  kanten met een lijn (`hinderlagen`), behalve level 7: een volle straat om te sluipen. Geen bazen; wel de elite-garde en, in
  level 5 en 10, Reinier. Een schutter op een galerij is met elk wapen te halen: de doek in de steeg werpt je op het dak.
- **Slangen en schorpioenen** staan er meer dan in The Clay City, zodat een amulet te vullen is. Draag je een gebonden Serpent
  Ward die nog niet vol is, dan zijn alle slangen van het level (behalve de groene) van zijn soort (`marktSlangen`; samen om en om over de Wards van het team).
- **De vondsten.** `MPC_EPS.e.drops` heeft ruimere knikkerzakken dan `TASDROP` en `WARD`, want een episode is veel korter dan
  Survival: een mens 1 op 40 een Hunter's Pack, 1 op 140 een Caravan Pack en 1 op 45 een amulet; een baaskist en Kivuli vaker.
  `mpEpDrops()` geeft ze, en is null in elke andere episode en in Survival. Hooguit een tas en een amulet per level.

### Het marktplein: The Dye Market

Op verzoek (26-12-2026): zoals de Water Court, maar kleiner, in de stijl van The Dye Yard, met hoogte en meer deuren, en met Duka,
Jeradi, Bibi Shani en Kivuli. Het is de hof van Stad 24 (`VERFHOF`, zie `notities/verfhof.md`) met een eigen level: `GLOED_MARKT`
neemt `STAD_24` over zonder de straat links, met `verfhof.markt: true`. Stad 24 zelf is niet veranderd.

- **De loop.** `mpEpVolgende` laadt na level 1 tot en met 9 eerst het plein (`mpCoopStart(i, true)`): `C.ep.markt` is waar, `C.ep.i` blijft
  het level dat je haalde, `C.fase` is `winkel`. E bij de open poort links vraagt het eerst, een tweede E gaat door
  (`marktPoortE`); samen is het Ready en wacht het team op iedereen. Na level 10 is het uit, dus daar is geen plein.
- **Het licht** volgt het level ervoor (`MARKT.licht`, `verfhof.licht`); de knop voor dag en nacht van Stad 24 houdt zijn stand (`vhLichtTerug`).
- **Duka**: de deur beneden in de hof, met de gewone winkel. Een kalebas gaat hier in je tas (`mpcKalebasTas`), want je levens zijn
  vol en elk level begint vol. De losse speer is er niet: elk level begint met een volle hand en rug.
- **Bibi Shani**: in de verftoren op straat (`shaniKaart` geeft `markt`), met haar riem en het ritueel voor de amuletten.
- **Jeradi**: wandelt beneden bij de putten (`jerKaart` geeft `vh`, `JER.vh`). Het gif is alleen voor de speer, dus heeft hij hier voor elk wapen
  ook een Sack o' Fangs en een Larger Sack (`MARKT.jer.waar`), van elk een per bezoek. Dat telt niet als je ene koop bij Kivuli.
- **Kivuli**: in de kelder onder het luik, dat hier open is (`marktBegin`), met zijn mantel, zonder klok (`kivKelderStart`, zoals in The Dye Court van Co-op).
- **Wat meegaat**: goud, upgrades, tassen, amuletten, kalebassen, gif, en ook de spullen van Kivuli, Jeradi en Shani met de vakjes
  en het tegengif (`C.ep.tas0`: `isl`, `slot`, `imm`). Val je, dan begin je het level opnieuw met wat je aan het begin had.

Controleren: `node tools/gloed_test.js` (`menu`, `levels`, `markt`, `mee`).

## Episode Test levels

`TEST_1` tot en met `TEST_36`: korte proefstukken, los van de echte episodes. Het menu toont de laatste zes (`KAART_BLAD`); de rest staat achter de knop **Oude tests** (`btnoudetests`, `testOud`, `testToon`). Dat venster komt uit de volgorde van `TEST_LEVELS`, dus een nieuw testlevel duwt vanzelf het oudste het archief in; `markCards` opent het archief als het gekozen level erin staat. Voor het begin kies je je wapen en je levens (zie "Het keuzescherm" in `notities/levels.md`).

## Episode Test levels stad

**Ingedeeld per locatie** (Tom, 31-12-2026): City tests opent met een knop per plek (`stadKnoppen`: Ishmul, Kofara, Sandville en General); een
druk toont alleen de tests van daar, Back (`btnStadTerug`) gaat terug naar de knoppen, en uit een level kom je terug bij dezelfde plek
(`stadToon`, `stadLocatie`). Een nieuw stadlevel krijgt `locatie: 'Ishmul'` (of een andere naam uit `STAD_LOCATIES`) achter zijn naam; zonder
`locatie` komt het vanzelf onder `STAD_ALGEMEEN`. Een nieuwe plek is een naam erbij in `STAD_LOCATIES` en een regel in `STAD_LOCATIE_SUB`.
**Mapjes binnen een plek** (Tom, 01-01-2027): `STAD_MAPJES`, met per mapje bij welke plek het hoort (`in`) en de regel eronder; de naam is ook een
`locatie`. Ishmul heeft Streets, Harbour, Cellars, Arena, Five Lives tests, Port Sikitu en The Gorge, Kofara heeft Streets, Cellars en Quests, General heeft Old city
streets, Rooftops and awnings en Rooms, cellars and shops. Een mapje zonder levels staat niet in het menu, en een level met alleen de plek als
`locatie` staat als los kaartje onder de mapjes. Back gaat van een mapje naar zijn plek en dan naar de steden. De
volgorde van `STAD_LEVELS` staat hier los van (`buildCards`, `.kaartgroep`), en het rondje op het kaartje toont het nummer uit de naam.

`STAD_1` en `STAD_LEVELS`: proefstukken in de Sahelstad (zie `notities/stad.md`); een knop in het Test Lab (`menuLab`, `btnStad`, City tests), het scherm `menuStad` met `cardsStad`. Stad 1 is de straat
met de lange galerij en het gevecht erop; het stond eerst als Test 59 tussen de Test levels. Eronder loopt de stadmuziek, Market Shadows
(`MUZIEK_STAD`, `music/marketshadows.mp3`, in elk stadlevel), en net als overal heeft Amir 1 reserve-speer op de rug (`RUG_STANDAARD`).

Stad 20: The Caravan (`STAD_20`): de karavaan rijdt Ishmul in en stopt op de brug, stap 1 van de overval (zie `notities/karavaan.md`).

Stad 21: The cellar door (`STAD_21`): de kelder van voren klein en los, om een foute E en het slot te proberen, ook als designer (`kelderVoor.proef`, zie `notities/kelder-voor.md`).

Stad 22: The walled garden (`STAD_22`): het winkelhof van Stad 18 met een 1400 langere Water Court en een ommuurde tuin tussen de castellum en de stadspoort, de proef voor Ishmul (zie "Stad 22: de ommuurde tuin" in `notities/stad.md`).

Stad 23: Rooms with depth (`STAD_23`): een stadshuis met drie kamers, twee savannehutten die binnen aan elkaar zitten en een hoge koepelhut met twee verdiepingen, en daarachter twee huizen, twee koepelhutten en een huis van Kofara met de winkels van Duka en Bibi Shani, om de kamers met diepte te bekijken (zie `notities/kamers.md`).

Stad 24: The Dye Court (`STAD_24`): de Verfhof om vrij in rond te lopen, met de brug, twee trappen en de hof met putten, links de straat van The Dye Yard tot in de savanne, een kelder achter het luik, zonder vijanden en zonder einde; dag, avond en nacht met een knop (zie `notities/verfhof.md`).

Stad 25: The Rooftop Hunter (`STAD_25`): een vlakke straat van Ishmul bij dag met een caracal aan een paal, een stadswacht die zijn caracal loslaat en zelf gaat vechten, en een losse caracal op een galerij (zie `notities/caracal.md`).

Stad 26: Kofara, The Broken Tower (`STAD_26`): groot Kofara om doorheen te lopen, zonder vijanden: Stad 24 met links een rotshol, een ruine met galerij en een rotswand met een grot; de knop Map wisselt groot en klein (zie "Groot Kofara" in `notities/verfhof.md`).

Stad 27: Ishmul, The Harbour (`STAD_27`): de haven rechts van de Water Court, zonder vijanden: een lage steiger met een vrachtboot, een pakhuis met galerij en een watermolen waarvan je het water van binnen afzet (zie `notities/haven.md`).

Stad 32: The Harbour, the crane (`STAD_32`): dezelfde haven met een hijskraan: met de knop Boat komt de boot, en de kraan zet vijanden op een laadplatform tegen de steiger of de kade (zie `notities/haven.md`).

Stad 36: The Harbour, the crane at the mill (`STAD_36`): Stad 32 met een slankere kraan op de hoek van de molentoren, en knoppen om uit en in te zoomen (zie `notities/haven.md`).

Stad 39: The Water Court and the harbour (`STAD_39`): de Water Court en de haven van Stad 36 in een straat, met een poort; je loopt van het losse huis tot voorbij de molen (zie "De Water Court en de haven als een geheel" in `notities/haven.md`).

Stad 40: The harbour, the ship comes and goes (`STAD_40`): Stad 39 met een schema voor de boot en de kraan, en tien rondes met de knop Waves (zie haven.md).

Stad 34: Port Sikitu (`STAD_34`), de smokkelvoorpost: een klein haventje tussen de bergen en de natuur, met een kraan die de steiger tijdelijk afsluit en vijf golven vijanden met de knop Start waves (zie `notities/smokkelpost.md`).

Stad 35: The Gorge (`STAD_35`), De kloof: het natuurgebied tussen Port Sikitu en The Outskirts, met een hangbrug, een torentempel met een poort die dicht kan, een bodem met bron en tempel, en een winkel met een balkon (zie `notities/kloof.md`).

Stad 28: All the shops in a row (`STAD_28`): alle winkels van Duka en Bibi Shani naast elkaar, deur na deur: Ishmul, The Raid en Kofara. De kamers komen uit `STAD_23`, dus een wijziging daar geldt ook hier (zie `notities/kamers.md`).

Stad 29: The cellar of Kofara (`STAD_29`): de hof van Stad 24, maar je begint onder aan de trap van de kelder, en die heeft het nieuwe beeld met de gesprekken en de rat (zie "De nieuwe kelder" in `notities/verfhof.md`). Stad 24 houdt de oude.

Stad 30: Bitter Medicine (`STAD_30`): groot Kofara van Stad 26 met de eerste quest. Bibi Shani staat op straat en vraagt je een slang te zoeken; ook het nieuwe Kill Book en questlog zie je hier (zie `notities/quests.md`).

Stad 31: The cellar of the Water Court (`STAD_31`): de straat van Stad 21, maar je begint onder aan de trap van de waterkelder, met een deur naar Duka, een waterval achter drie bogen en een poort (zie "De waterkelder" in `notities/kelder-voor.md`).

Stad 33: Five Lives (`STAD_33`): de onderwijk van Ishmul. Een takel brengt je van de straat naar een gewelf met drie looplagen, en een kuil; nu alleen om rond te lopen, zonder vijanden (zie `notities/fivelives.md`).

Stad 38: Five Lives, second version (`STAD_38`): dezelfde wijk, verbeterd na Toms eerste rondgang (`FL_2`, zie `notities/fivelives.md`).

## Episode Baboon tests

`BAB_1` tot en met `BAB_3` en `BAB_LEVELS`: proefstukken voor de baviaan; menu `menuBab`, `cardsBab`. Baboon 1 is de wand en de kooi, Baboon 2 dezelfde vlakte met de speerbeet in plaats daarvan, Baboon 3 de speerval. Baboon 4, de arena van gouden aapjes, is op 20-12-2026 met het goudaapje uit het spel gehaald. De eerste en de derde stonden eerst tussen de Test levels

## Episode Murghtaan

`MUR_1` en `MUR_LEVELS`: proefstukken voor Murghtaan, de hyena-baas (regel 12, gevraagd door de opdrachtgever). Net als Baboon
tests een eigen knop onder Levels (`btnMur`), het scherm `menuMur` met `cardsMur`. Geen echte
episode in de zin van regel 1: aanpassen mag.

Murghtaan 1: De roedel. Eerst een losse hyena en dan een paar, dan de arena (`murg: {x, van, tot}`, Amir blijft erin met
`murKlem` zolang hij leeft). De baas zelf staat in de HTML onder `// ---- Murghtaan` (`MUR`, `makeMurg`, `updateMurg`,
`hitMurg`, `murTeken`, `murBalkTeken`). Zijn ronde: `nader` (ren), `grauw` (de tell: de lippen trekken op), `sprong` (een reeks
frames met eigen duur, `MUR.sprong.reeks`: korte afzet, snelle vlucht met de bek open; de engine schuift hem `extra` Amir naar
voren, nooit door Amir heen), `klap` (de bek klapt dicht: het laatste grauwframe, met hitstop, schok en de bijtklap
`SFX_HYENA_BITE`), `herstel` (laag grommend in de grauw-lus, het strafvenster), na `MUR.sprongenPerRonde`
sprongen `weg` en `roep` (brul). In fase 1 haalt de roep een hyena (`MUR.maxHyenas` naast hem); na `MUR.hp1` treffers de
`reveal`: hij zakt in (de set `inzakken`), ligt stil (`MUR.reveal.lig`, de balk is weg), wordt bezeten en komt
verkeerd overeind (`inzakken` achterstevoren); hij wordt bezeten (de set uit `enemies/hyena_baas/bezeten/`, rode gloed op de oogkassen uit `ogen` in de metadata,
zwarte rook in `murRook`). Bezeten spuwt de roep kevers (`murKevers`, `MUR.kever`): ze vallen uit zijn bek, kruipen naar Amir,
maken hem trager (`murKeverTraag`, in de loopformule) en kosten `schade` leven per `tik` seconden zolang hij erin staat. Op een
kei kunnen ze niet: ze krioelen om de voet van de kei waar Amir op staat, en na `duur` seconden gaan ze op in rook. De lage
zwaai veegt ze weg (`murKeverVeeg`). Murghtaan zelf springt over een kei heen en staat er ook op (`murLift`): de uitzondering
van regel 7 voor een eindbaas, anders splitst een kei de arena in tweeen. In de sandbox: Vijanden, **Murghtaan**, **Bezeten**,
**Kevers nu** en **Finale** (bezeten met nog een treffer).

De finale, de echte dood (`murFinaleStart`, `murFinaleStap`, `MUR.finale`, state `finale` met `ffase`): na de laatste treffer
bezeten staat Amir vast (`murFinaleVast` in `amirVast`) en de balk is weg. De oranje poot geeft het op (`poot_op`, staan naar de
driepoot), hij draait weg van Amir en hinkt (`mank`, een manke stap als lus; bij het rondgaan schuift `s.x` een stap op, `reis` in
de metadata, root motion), kijkt over zijn schouder om (`omkijken`), hinkt verder en zakt in (`dood_echt`, met `duur_ms` per frame:
strompelen, neerglijden, omrollen, bek op een kier). Tijdens het vallen dooft de gloed in zijn oogkassen (`s.gloed`), daarna trekt
de rook terug in zijn bek (rook met `naar`) en kruipt er een kevertje uit en weg van Amir (kever met fase `uit`): Ndoki ontsnapt.
Dan is hij `dood` en is de arena open. De hinkende stappen houden zich aan de arena (`murArena`). De sets komen uit
`tools/murg_finale.py` (zelfde canvas als `murg_sets.py`, elke clip met schaal en verschuiving op de vorige gelegd), daarna
`murg_kleur.py`; de oogkassen per frame staan met de hand gekozen en geïnterpoleerd in `ogen` (bij het omkijken draait de kop).

De sets komen uit Grok-clips via `tools/murg_sets.py` (keyen, schalen, een offset per clip, de zoom eruit), `tools/murg_kleur.py`
(fase 1: de oranje zone als kale grauwe huid; bezeten: bijna zwart, verkoolde poot met paarse gloed) en `tools/murg_oog.py`
(de oogkas per frame, template matching vanaf een gekozen punt).

De opdrachtgever noemt Murghtaan ook **de hyenabaas**: met "de hyenabaas" is hij bedoeld, in elk ontwerp (fase 1, bezeten, de charge).

Murghtaan 2: The charge (`MUR_2`, `murg.charge: true`): een proefstuk voor het nieuwe ontwerp van Murghtaan (grotere manen,
melkwitte blinde blik, botkraag met slagtanden), alleen zijn charge-ronde. Eigen sets in `enemies/hyena_baas/charge/` (canvas
800x400, grondlijn 380, anker 400, kijkrichting links): `brul`, `aanzet` (inzakken en uitbreken, met `duur_ms` per frame), `galop`
(lus van 25, `in`/`uit` frame 15 is de pose waar de aanzet in eindigt en de slip mee begint), `slip` en `draai` (via de voorkant om,
eindigt de andere kant op). Elke set heeft `reis`: de root motion in canvas-px, die de engine bij het eind van de set bij `s.x`
optelt (`murcReis`). Het gedrag staat onder `// ---- Murghtaan 2: de charge` (`MURC`, `murcStap`, `murcRaak`, `murcTeken`):
wacht, brul, dan steeds aanzet, galop langs Amir (`MURC.voorbij`, en in het remvenster de slip, of eerder bij de arenarand),
slip met stof, draai, even loeren en weer de aanzet. Hij doet Amir niets; na `MURC.hp` (5) treffers blijft
hij staan en is het level na `MURC.winNa` uit (`winLevel`).
De slip glijdt echt door: de vaart van de galop (`MURC.glijStart` maal `ren`) valt in `MURC.glijDuur` kwadratisch stil
(`murcGlij`, in totaal `murcGlijAfstand`, zo'n 1,6 Amir bovenop de `reis` van de set), en de arenarand houdt daar rekening mee.
Bij het inzetten een klap stof (`MURC.stofBurst`), daarna wolken voor zijn voorpoten uit die meegroeien met de vaart
(`BAV_STOF.slip`, groter en langer dan 'rem'), en bij hoge vaart een spoor achter hem.
Tempo: de brul speelt op 15 fps (4,2 s); de eerste aanzet speelt helemaal (2,5 s), elke volgende `MURC.aanzetTempo` (1,6) keer
zo snel (`s.tempo` in `murcSpeel`, `s.aanzetten`). Pootstappen: op de galopframes in `MURC.poten` (5 en 8 de achterpoten na de
zweeffase, 16 en 21 de voorpoten, uit de alfa op de grondlijn) speelt `murcStap1` `sounds/murc_stap.mp3` (de eerste 0,3 s van
`brutus_stap.mp3`, hoger en lichter gemaakt met ffmpeg), uit een rijtje van vier stemmen met wat variatie; de galoplus staat
daarom zachter (0,4). Nog niet gebouwd, bewust uitgesteld door de opdrachtgever: schade bij contact in de galop, en een
reactie op een treffer (struikelen, kortere slip). Geluid uit de Grok-clips: `sounds/murc_*.mp3` (`murcZeg`, de galop
als lus). In de sandbox: Vijanden, **Murghtaan charge**. De sets komen uit de Grok-clips met een eenmalig script: keyen op de
eigen achtergrondkleur van elke clip, registreren op het startbeeld (schaal en verschuiving op maximale overlap), in de
draai de tweede oranje poot terug naar vacht, daarna `tools/murg_kleur.py` (fase 1: de oranje zone wordt kale grauwe huid).
Let op bij het live zetten: een directe push van Claude op `main` start de Pages-build niet; live gaat via een pull request die wordt samengevoegd.
Proefrit: `node tools/murc_test.js [map]` laadt het level, volgt de toestanden, maakt schermafdrukken en raakt hem vijf keer.

De pin (`MURC.pin`, onder `// ---- Murghtaan 2: de pin`, het ontwerp in het project-document `hyena_pin_aanval.md`): na de
galop kiest hij met kans `kans` (en minstens `afkoel` s na de vorige, nooit twee keer achter elkaar, `murcPinMag`) de pin
in plaats van de draai. Op slipframe `blikFrame` gaat hij over in `pin_blik`: laag, lijf van Amir af, kop over de schouder
naar Amir (de tell, `blikT`). Dan `pin_draai` (via de voorkant om, eindigt de andere kant op), `pin_loer` (plat, `loerT`),
`pin_sprong` en `pin_land`. In de lucht stuurt hij naar Amir (`volg`) en hangt hij in een boog (`boog`, `murcPinBoog` op
`s.lift`). Bij de landing (frame 3 van `pin_land`) ligt Amir eronder als hij niet rolt (`murcAmirOntwijkt`: alleen `rol` en
`rolW`) en binnen `reik` Amir van de bek is (`mondX`, canvas-x 455). Een speerworp (`worpTref`) in de tell breekt hem af
(`pinOnder`, telt als treffer); in de pin, de sprong en de landing is hij niet te raken. Ligt Amir eronder (`murcPinAmir`):
`amirVast` en `exeAmirWeg` houden hem vast en verborgen, en `murcPinAmirTeken` tekent hem tijdelijk plat op zijn rug (het
gewone idlebeeld gedraaid, de speer als lijn bij een steek, een vonk bij een parry), tot er echte animaties van Amir zijn.
Vier happen (`murcPinHap`): `hap_op` (`opT`), `hap_boven` (`hou1` tot `hou4`, de tell van die hap, met een grom), `hap_neer`
(`neerT`, aan het eind valt de hap), `hap_bodem` (`bodemT`) en `hap_terug` (`terugT`); de laatste twee zijn de dubbele hap
(de tweede maar half omhoog, `opHalfT`, zonder terug ertussen). De aanvalstoets (`thrPress` zet `murcPinDruk`) binnen
`voor` s voor tot `na` s na de hap pareert (klink `sounds/brutus_speerraak.mp3`); te vroeg zet steken `straf` s uit. Een
gemiste hap kost `schade` levens via `murcAmirSchade` (hurtPlayer zonder terugslag en zonder de onkwetsbaarheid). Beide
happen van de dubbele gepareerd: `pinTrap` (hij schuift weg) en `pinStraf` (`strafT` s treffers x2); anders `pinEraf` (hij
springt eraf) en een nieuwe aanzet. Bij de start kiest `murcKeuze` (het scherm van `duoKeuze`): levens of onaantastbaar
(`duoKeuze.murcOnst`, in `onsterfelijk`) en 0 tot 2 gewone hyena's (`duoKeuze.murcHy`, `murcRoedelAanvul` vult aan); tijdens
de pin vallen die niet aan en giechelen ze (`murcRoedelStap`). Afstellen: in de pauze onder Settings, Designer, Enemies, **Murghtaan**
 (`MURC_PIN_SCHUIF`, gebouwd door `murcPinPaneelBouw`), bewaard in localStorage (`amir_murc_pin`), Default zet
`MURC_PIN_STANDAARD` terug. De sets (`pin_*`, `hap_*` in `enemies/hyena_baas/charge/`) komen uit vijf Grok-clips met een eenmalig
script: keyen, gruis en gaatjes weg, elke clip op zijn startbeeld geregistreerd en het startbeeld van de tell op slipframe 11
(schaal 0,255), vanaf `pin_loer` gespiegeld naar de kijkrichting van de charge, in de draai de tweede oranje poot terug naar
vacht, daarna `tools/murg_kleur.py`. Proefrit: `node tools/murc_pin_test.js [map]` speelt drie potjes (niets doen, elke hap
pareren, rollen bij de landing).

Murghtaan 3: The feast (`MUR_3`, `murg.intro: true`, onder `// ---- Murghtaan 3: de opening`, `MURC_INTRO`): de opening voor de
charge. Hij staat `MURC_INTRO.rand` Amir binnen `murg.van`, kijkt naar links en vreet aan een dode bandiet (`dood_62` van de bandiet,
gespiegeld, met getekend bloed: tijdelijk). Toestanden `iVreet`, `iRust`, `iBlik` (omkijken), `iKijk`, `iTerug`, `iWhoop`. Binnen
`zie` Amir: omkijken, dan de freeze met balken en naam (`murcVries`, `murcBalk`, `murcIntroTeken`; de wereld staat stil op dt 0),
de whoop, en de roedel van drie (`murcRoedelKomt`, `h.murcRoedel`). De roedel stormt nooit met twee tegelijk (`murcRoedelBezig`),
staat aan een kant in een rij (`murcRoedelRij` in `hyThreatGap`) en draait na een storm om (`omkeer`). Een muur `muur` Amir rechts
van hem (`murg.muurX`, in `murKlem`, getekend als lijn) houdt Amir weg; een speer gaat erover. Een treffer laat hem omkijken. Is de
roedel dood: omkijken, een korte freeze, en dan `murcAanzet` (de draai naar Amir is nog een harde wissel). De camera schuift in de
opening naar hem toe (`murcIntroCam`). De sets `vreet`, `omkijk`, `omkijk_lus` en `whoop` komen uit `tools/murc_intro_sets.py`
(clips in `enemies/hyena_baas/bron/`); proefrit: `node tools/murc_intro_test.js [map]`.

## de schatkist: E en het goud spat eruit

`KIST`, `kisten`, `kistMaak`, `kistReset`, `kistE`, `kistStap`, `drawKisten`, `kistLaadLevel`

`kisten: [{x, y, vast, goud, f}]` in het level, `y` en `vast` zoals bij de munt (een dak of galerij via `stadKalebasPlek`, met `vast`
precies op `y`, binnen op een verdieping). Het plaatje is de kist uit de winkel (`design/stad/binnen/spul_kist.png`), lui geladen.
E erbij (`kistE`, in `eDruk` na `muntE`) tilt het deksel op, `KIST.munten` munten springen eruit, en in een level met goud komt
`goud` (zonder veld `KIST.goud`, 20) bij je goud; het vliegt in een keer uit de kist naar de teller (`goudVlieg`), net als het
kopgeld uit de verslagen aanvoerder of Nyundo. `goudReset` roept `kistReset`: na een dood zijn de kisten weer dicht, net als de
munt, en het goud staat weer op de bank. Een dichte kist fonkelt om de `KIST.fonkel` seconden. In de sandbox onder De stad: de
knop **Schatkist** (een op de straat, een op de galerij als er een stad staat).

De baaskist (01-12-2026): een kist met `baas: true` tekent de nomadenkist van Reinier (`KIST.baas`, `design/kist_reinier/`,
een plaatje dicht en een open, zie "De kist van Reinier" in `notities/reinier.md`) op `KIST.baas.breed` (0,8 Amir) in plaats van
0,55. De kist van N'dondo (`loot.nando`) heeft een eigen beeld en maat, `KIST.nando` (`kistSoort`, zie `notities/nando.md`). Hij is bedoeld als loot na Reinier (en later andere elites of bazen): goud voor het gevecht, altijd een item van Kivuli (de
eerste die het pakt), soms een of twee kalebassen, een kans op Veteran's Axe (alleen voor een stokspeler, ook met een volle tas)
en soms een briefje over de krijgers met magische bijlen. Sandboxknoppen **Boss chest** en **Boss chest: axe** naast Schatkist.

De inhoud (01-12-2026, `BUIT`, sectie "de baaskist: de buit van Reinier"): sterft Reinier (v1 of v2, `buitNaDood` in de drie
doodsregels), dan zet de host (of single player) `buitKistZet` op zijn plek, met de buit uit `buitRol` (knikkerzakken per
run, `zakkenRunReset`, `buitTrek`/`buitKans`: `BUIT.goud` 15 voor ieder, een ding van Kivuli uit `ISLOT.dingen` een op de drie keer (`BUIT.item`, sinds 22-12-2026; eerder altijd), kalebassen uit `BUIT.kalebas` (zonder ding of amulet `BUIT.extra` erbij), de bijl `BUIT.bijl` 3 op 20 (in Co-op en Survival solo met het vinkje "Veteran's Axe drops for sure", dat sinds 29-12-2026 alleen de designer als host ziet (`mpZekerVink`, `mpStart`),
`coop.bijlZeker` in de lobby onder Reinier, zit hij zeker in de eerste kist en daarna in geen enkele meer dat potje:
`buitBijlKans`, `pvp.coop.bijlGegeven`; is er geen stokspeler, dan wacht het op een volgende kist),
het briefje `BUIT.brief` 2 op 4, en welk van de drie `BUIT.brieven` uit nog een zak, `buitBriefTrek`, die ook per run doorloopt: je ziet ze eerst allemaal voor er een terugkomt; een later briefje
vervangt het vorige, `buit_brief` is het nummer). De kist komt na `BUIT.wacht` tevoorschijn (`k.verschijn`, vervagen en een bons). Openen
(`buitGoud`, een keer, `k.gegeven`): het goud voor iedereen in Co-op (elke client in `mpcKistOpen`), anders bij je goud als het
level goud heeft. De rest zie je niet in de kist liggen: wie E drukt krijgt het **buitvenster** (`buitUIOpen`, `#kistui`,
bovenin, het spel loopt door) met een vak per ding (`k.inhoud` uit `buitInhoud`: het ding van Kivuli, de kalebassen, het
briefje, de bijl). Klikken of 1-4 pakt een vak (`buitPak`), Enter of Take all pakt alles wat mag, E, Escape of weglopen sluit
(`buitUIStap`). Wie het eerst pakt krijgt het (`buitGeef`), ook met een volle tas; de bijl alleen met de stokken (`buitMag`; de teksten in zijn vak: `BUIT.bijlTekst`, een sfeerzin, "Not for you." bij een klik
van een speerspeler, "Bring to Duka..." als een stokspeler hem aanwijst;
in Co-op `pvp.wapen[p] === 'stok'`). Leeg (`buitLeeg`) is hij als alle vakken gepakt zijn. Bezit: `buitHeb`/`buitZet`, in
Co-op `mpKoop().buit_bijl` en `buit_brief` (gaat mee met rejoin en episode), anders `buitBezit` (leeg in `islotReset`). In de
inventory `INV_DING.bijl` en `INV_DING.brief` zonder knop; de plaatjes in `items/buit/`. Co-op-berichten: `kistNieuw` (de host
zet een kist neer), `kistOpen` (en het venster voor wie opende), `kistPak` (een gast vraagt een vak), `kistPakt` (de host
geeft het), `kistPakNee`, `kistDicht`, `kistVast`.

Spelregels (01-12-2026, op verzoek): de kist gaat pas open als er geen vijand meer leeft (`buitVijandenLeven`, in Co-op
`mpcLevend`, de host controleert het ook in `mpcKistNeem` en meldt `kistVast`). Open wrikken (04-12-2026, op verzoek: in
Survival moest je anders tot het eind van de ronde wachten): leven er nog vijanden, dan wrikt E vasthouden hem open in
`KIST.baas.wrik` (2) s, zoals de speer uit het skelet (`kistWrik`, `kistWrikStart`, `kistWrikStap`, `kistWrikBalk`): hij schudt,
een balkje loopt vol, het hout tikt. Loslaten (`kistWrikLos` via `skeletTrekLos`), weglopen of een treffer (`hurtPlayer`)
breekt het af. Vol gaat hij open zoals anders, in Co-op met de vlag `f` in `kistVraag`, zodat de host hem ook met vijanden
in leven geeft (`mpcKistNeem(i, p, wrik)`). Een kist die al open was (het venster opnieuw) gaat ook met vijanden met een E.
Proef: `node tools/baaskist_wrik_test.js`. Begint de volgende ronde, dan gaat een open
kist die nog niet leeg is dicht (`buitKistenDicht`, `kistDicht`); de buit is al gegeven (`k.gegeven`), dus een volgende keer
open is alleen nog het venster met wat er over is. Leeg (`buitLeeg`: alle vakken gepakt) blijft hij `BUIT.leegWeg` open staan en vervaagt hij
(`k.weg`). In Co-op (31-12-2026) heeft elke kist een vast nummer (`k.id`: `l` uit het level, `h` uit een holle stam, `b` van een baas; `kistVan`), want de lijst
kan per speler verschillen. De host beslist of een kist leeg is (`buitVakOp`: een tas, zwaard, bijl of bladzijde telt pas als niemand er nog iets aan heeft) en meldt
het met `kistLeeg`. Loopt het team zelf naar het shopgebied (Ishmul, Kofara, The Raid), dan wacht de winkel niet meer op de kist: restjes blijven liggen en gaan weg als
iedereen in het shopgebied is, ook wat van een rol op de grond bleef (`buitRestStap`); een kist die niemand opende blijft staan. Gaat het team er in een keer heen,
zoals vanuit de arena, dan wacht hij nog wel (`buitWacht`, met de banner "Empty the veteran's chest first"). Wie terugkomt (Rejoin) krijgt de stand van alle kisten
(`kistStandUit`, `kistStandIn`). Een bijl komt alleen in de buit als iemand in het team de stokken heeft (`buitStokIemand`). Proef:
`node tools/mptest.js --baaskist --spelers 2 --stokken gast`, ook met `--kaart raid`. Nog niet: het inleveren bij Duka.

## kopgeld en de kleur van de makkelijke schildbandiet

`kopgeld: true` in een level met goud: `goudKopgeld` geeft bij de dood van een aanvoerder (`aanvoerderDood`) `GOUD.kopgeld.aanvoerder`
(10) en bij Nyundo (`hitBrutus`, niet in de sandbox) `GOUD.kopgeld.nyundo` (25), met een melding. `schildKleur: true` geeft elke
schildman met `niveau: 'makkelijk'` de filter `SCHB_TINT.makkelijk` (een bruin kleed in plaats van blauw); een spawn kan ook zelf
`tint` hebben. In de sandbox onder Vijanden, Schildbandiet: **Makkelijk, kleur**. Nyundo neemt `hp` en `tint` uit `level.brutus`
(`makeBrutus`); de woede blijft bij 6 levens over (`BRU.woedeHp`).

## goud: een goudstuk per kill, de winkelprijs en de munt van de koning

`GOUD`, `goudAan`, `goudKill`, `goudReset`, `goudWin`, `goudVerder`, `goudBegin`, `muntE`, `drawMunt`

Alleen in een level met `goud: true`. `vijandDood(baas, wie)` roept `goudKill(wie)`: `GOUD.perKill` goud.

**Goud dat vliegt** (`GOUD_VLIEG`, `goudVlieg`, `goudVliegStap`, `goudTink`, `#goudlaag`): het goudstuk springt draaiend uit de
gevallen vijand (`wie.x`, `wie.base`, op `borst` Amir hoogte), hangt even en vliegt in een boog naar het icoon rechtsboven.
`goud` telt meteen, de teller (`goudHud`) trekt `goudOnderweg` eraf en telt pas bij aankomst, met de pulse en een tink
(WebAudio, geen bestand). De positie op het scherm komt uit de wereldtekening (`goudVliegProj`, naast het stof). Zonder
`wie` springt hij bij Amir op. `goudReset` en `goudBegin` ruimen wat onderweg is op (`goudVliegWeg`). In de sandbox:
Vijanden, **Goud bij een kill** (`sbGoud`, `goudTelt`), zonder winkelprijzen.
 De HUD (`#goud`) staat naast de
kalebassen. In de winkel (`winkelUIToon`, `#wkkalebas`) kost een kalebas `GOUD.kalebas` en draag je er hooguit `HPPOTION_MAX`;
zonder goud blijft de winkel gratis. `winLevel` onthoudt goud en gedragen kalebassen (`goudWin`), pas `wnnext` zet ze op de
bank (`goudVerder`), en `restart` zet alles terug op de bank (`goudReset`, na `resetHppotions`): wie sterft is het goud van dat
level kwijt, en Opnieuw na een gewonnen level geeft geen dubbel goud.

Verkopen gaat in de winkelkamer met Sell naast Buy, sinds 31-12-2026 vanuit je tas (`invVkOpen`, `mpcVerkoop`, 40% van de koopprijs: kalebas 2, speer 6,
gif 16), zodat kopen en terugverkopen nooit winst geeft. Een speer alleen als hij gekocht is (geel vaantje,
`SPEER_SOORTEN.geel`) en op de rug zit; je eigen speren (rood) en de skeletspeer (blauw) zijn nooit te koop, anders was de
reservespeer elk level 6 gratis goud. Spijt: Undo (Buy back) haalt het laatst verkochte terug, zolang de winkel open is. Bij
dood telt het verkopen in dat level niet, want `goudReset` zet goud, kalebassen en gif terug op de bank. Zie "buiten Co-op"
in `notities/stad.md`.
Onderzoek bij het ontwerp: spelers willen terugkopen boven een bevestiging, een andere kleur voor verkopen op een telefoon, en
geen spul dat alleen te verkopen is; 25 tot 50% van de koopprijs is gangbaar.

De munt: `munt: {x, y, vast}` in het level, `y` een hoogte zoals bij een kalebas (een dak of galerij via `stadKalebasPlek`),
met `vast` precies op `y` (binnen op een verdieping). Hij draait, gloeit en fonkelt (`drawMunt`); E erbij (`muntE`, voor alles
in `eDruk`) pakt hem. Speel je het level uit, dan is hij `GOUD.munt.waarde` (25) goud waard (`muntWin`), en `RUN.munt` zorgt dat het een
keer per run is; daarna ligt hij er niet meer.

## de aanvoerder en de eindpoort

`AANV`, `aanvoerderDood`, `aanvStap`, `aanvKlem`, `eindPoorten`

Een bandiet met `aanvoerder: true` in zijn spawn: `hp` levens (de balk krijgt een streepje per leven, een gouden rand, een
kroontje en `naam`), `tint` een canvas-filter over zijn frames, `titel` in de melding bij het verschijnen, `sluip: false` zet de
sluipaanval op hem uit. `hitBandiet` roept bij zijn dood `aanvoerderDood`: zonder eindpoort is het level na `AANV.win` uit, met
een eindpoort (een pleinpoort met `einde: true` in `stad.pleinpoorten`, in een level zonder `brutus`) takelt het hek op en
speel je met E onder de boog uit (`pleinPoortBij`, `pleinUitgang`). Zolang dat hek dicht is, houdt `aanvKlem` Amir ervoor.
`levelcheck.py` (regel `einde`) kent een level met een aanvoerder als uit te spelen.
In de sandbox onder Vijanden, Bandiet: de knop **Aanvoerder** (`bandiet_aanv`, zes levens, goud, een naam); daar speelt zijn dood niets uit.
