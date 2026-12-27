# Geen talents en geen tribekeuze meer

Sinds 26-12-2026 (besluit van Tom) heeft het spel geen talents, geen talent tree, geen Perks, geen talentpunten en geen
keuze van een tribe. Overal geldt wat in Survival en Co-op Survival al gold: je begint met de gewone kit en wat je erbij
krijgt koop je in de winkel. Mkuki (de speer), Bhubesi (de stokken) en Mwenge (de fakkel) zijn nu gewoon de drie manieren
van spelen. Voor een testlevel kies je er een in het keuzescherm: zie "Het keuzescherm" in `notities/levels.md`.

## Wat er weg is

- `TRIBE_CONFIG`, de schermen `#tribekies` en `#trunlock`, `talentKeuze`, de pauzeknoppen Talents en Choose talents, de
  rijen Tribe en Algemeen in de sandbox, `RUN.tribeId` en alle punten. `RUN` houdt alleen `woede` en `munt` over.
- De stoktribe (`tribeStok`): vier seconden rust na een blok en mediteren zonder zonnestraal. In een zonnestraal mediteer
  je nog gewoon (STRAAL in `notities/stokken.md`), en het blok rust overal `STOK.blokKoel`.
- Test 14 (De drie stammen) en Test 64 (De tweede speer): die lieten alleen talents zien.
- De munt van de koning gaf een talentpunt en geeft nu `GOUD.munt.waarde` (25) goud bij het uitspelen (`muntWin`).

## De art is bewaard

De houten plaatjes en logo's staan nog in `design/tribes/<tribe>/`; de lage zwaai in de actiebalk gebruikt er een. De
tekens die alleen in de code stonden (ook die van de talents zonder plaatje), de drie ringen en het Perks-logo staan als
svg in `design/tribes/tekens/`.

Mwenge kreeg op 27-12-2026 een logo in dezelfde stijl (`design/tribes/mwenge/logo.png`, een kalebas met een brandend hart en twee fakkels), aangeleverd door
Tom. Het is voor de nieuwe gids How to fight en zit nog niet in het spel. Opnieuw uitknippen: `python3 tools/tribe_logos.py design/tribes/mwenge/bron`. Waar
het beeld gemaakt is (en de Grok-ID) moet Tom nog zeggen; dan komt het ook in `notities/licentielog.md`.

## De slapende kunstjes

Een paar talents waren meer dan een getal: het mes en de dreighouding (`notities/mes.md`), schijndood, de woedemeter, de
crit van de rol-worp en de tweede speer. Die code staat er nog, maar niemand heeft ze: `tribeHeeft` zegt altijd nee, ook in
de sandbox. Hun getallen staan in `KIT_SLAAPT` en `WOEDE`. Wil Tom er een terug, dan als iets uit de winkel: laat
`tribeHeeft(id)` dan kijken naar wat je kocht. Impungushe zelf ligt stil (regel 14).

## De rol-worp: True Flight en The Pounce (slapen)

Het houten plaatje is `4_true_flight.png` en `4_the_pounce.png` in `design/tribes/<tribe>/abilities/` (Grok, image-to-image op Thorn Breaker en Fourth Life, uitgeknipt op 400 bij 400 met de donkere rand doorzichtig).

- **True Flight** (`true_flight`, `critKans`, `zak`): een rol-worp met `jav.crit` (gezet in `rolWorpLos` door
  `rolWorpCrit`). Perfect is altijd een crit; een gewone trekt een knikker uit `critZak` (de marble bag: `zak` knikkers,
  `critKans` deel crit, geschud, zonder terugleggen, `critZakVul`/`critZakTrek`), de zak loopt door over de levels van een run (`zakkenRunReset`).
  Raakt de speer, dan zet `javHitEnemy` `critNu`, en de `hitX` van de vijand haalt met `critPak()` een treffer extra af
  in dezelfde aanroep (een tweede aanroep stuit op zijn `inv`): `enemyTakeHit` (slangen, schorpioen), `hitHyena`,
  `hitBandiet`, `hitKruisboog`, `hitKooiman`, `hitZweepman` (die slaat de arm eraf niet over) en
  `hitSchildman` (het schild een stand extra, nooit door het schild heen in een klap). Bazen roepen `critPak` niet aan;
  elk beeld zet `critNu` uit bij `javBox`. Het effect: `critFx` (hitstop, schok) en `critFxTeken` (een witgouden ster),
  ook op het oefendoel van Test 60. Een fosforslang of een kooiman die de speer afslaat krijgt geen schade, dus ook geen crit.
- **The Pounce** (`the_pounce`, `vul`, `vulPerfect`): `javHitEnemy` vult met een rol-worp (`jav.rol`) de woede, 0,05 en
  perfect 0,10, door `woedeVul` (dus maal Blood Rush, en niet terwijl de woede loopt). Geeft zelf de meter (`heeftWoede`).
  Een oefendoel telt niet: dat loopt niet via `javHitEnemy`.

## De tweede speer: Second Spear en Tumbling Spear (slapen)

`DUBBEL` (venster 0,4 s, `vanFrame` 5, `ritme`), `dubbelKan`, `dubbelStart`:
F binnen het venster na het loslaten (`thr.losT`, of `rolW.losT` na de rol-worp) grijpt zonder de beat van `RUG.trek` een
speer van de rug en speelt de worp vanaf frame 5, altijd vlak. `ritme` zegt per frame hoe lang het staat (0,10, 0,08, 0,08,
0,07, 0,05: 0,38 s tot het loslaten): eerst overeind met de speer op de schouder (de greep), dan de uitval in en steeds
sneller, een zweep. Eerst was het frame 7 op dubbel tempo, 0,125 s: dat las als een worp in plaats van twee, en omdat hij
alleen de lage uitval liet zien leek Amir kleiner dan bij de eerste worp (de frames zelf zijn even groot). Een tik op F breekt de tweede
niet af (`thrRelease`). Een druk tijdens de eerste worp, voor het loslaten of vlak erna, wordt onthouden (`dubbelVraag`,
`thr.wil`) en de tweede begint pas op `DUBBEL.naFrame` (12) van de eerste, zodat je de eerste speer los ziet gaan en de
arm ziet doorzwaaien. Eerst begon een druk net voor het loslaten de eerste worp opnieuw bij frame 0 (en ging de eerste
speer er nooit uit), en knipte een druk op het loslaten de nazwaai weg.

De perfecte tweede: druk F tussen `DUBBEL.perfVan` en `perfTot` (0,06 tot 0,24 s) na het loslaten van de eerste (of van
de rol-worp), dan licht Amir op met de ster van de rol-worp (`dubbelGlansTeken`, `glansSter`). Een druk tijdens de eerste
worp telt niet als perfect (anders was rammen genoeg). De perfecte (`thr.perfect`, `jav.perfect`) krijgt het gouden spoor,
een stop van 0,05 s, een camerastoot (`rolStoot`) en even vertraagd beeld: de wereld begint op `traag` (0,22) en is in
`traagDuur` (0,55 echte seconden) weer op gang (`dubbelTraagT`, `dubbelTraagNu`, in de lus naast `zwmTraagNu`). Het
vertraagde beeld zit bewust alleen op de perfecte: elke keer zou snel gaan vervelen.

De tweede speer raakt door de onkwetsbaarheid heen. Een vijand is na een treffer even onkwetsbaar (`s.inv`, bij de bandiet
1,15 s), en de tweede komt zo'n 0,55 s na de eerste aan: hij viel dan zonder schade op de grond, of werd niet eens getest.
Een speer met `jav.dubbel` zet bij een gewone vijand `s.inv` op 0 (`dubbelDoor`, via `javRaakt(box, s)`), en waar een
vijand tijdens zijn onkwetsbaarheid de speertest oversloeg (bandiet, kruisboogbandiet, schildbandiet, zweepman,
en bij de hyena de test vooraf) test hij nu toch de tweede (`dubbelVliegt`). De bandiet pareert hem niet. Uitgezonderd: de
bazen (panter, baviaan, Nyundo) en de kooiman (alleen te raken als zijn kooi open is). En de eerste `DUBBEL.dichtT`
(0,08 s) raakt de tweede ook wat tussen Amir en de punt staat (`javVak`): een bandiet stormt na de eerste treffer meteen
terug en stond dan al voor de punt. Second Spear geeft het
na een gewone worp, Tumbling Spear na de rol-worp (een verbetering: in de rij komt hij na Second Spear). Een per worp; de
tweede heeft geen derde.

Het spel kende een geworpen speer (`jav`). De tweede staat in `jav2`: `jav2Update` zet hem even op de plek van `jav`, laat
`javUpdate` lopen en zet alle speer-globals terug; komt hij tot stilstand of is hij kwijt, dan wordt hij een losse speer
(`eigenSpeerLos`). Een rune houdt hem vast, zoals elke speer (regel 9). `javRaakt` test ook `jav2`; raakt die, dan ruilt
`javWissel` hem naar `jav`, zodat `javHitEnemy` en de vijand met de goede speer rekenen (ligt de eerste al ergens, dan wordt
die een losse speer). Is `jav` leeg, dan schuift `jav2` door. Getekend met `jav2Draw`.
