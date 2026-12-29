# De draaislag (COMBO) en Full Circle

De draaislag: Amir draait op de plek (even met zijn rug naar de camera), de speer gaat in een cirkel over zijn hoofd en
slaat voor hem neer tot op de grond, en hij eindigt laag met de speer in een hand achter zich en de vrije hand naar voren.
Het is een finisher, en daarom hoort hij bij een opening, niet bij een telling.

## Full Circle: de draaislag op een open vijand (9 november 2026)

Gekozen na een gesprek met de opdrachtgever: als derde slag kwam hij bijna nooit (de bandiet pareert, de schildbandiet
blokt, en met de doorbraak werd het "drie keer slaan en klaar"), en als duw op X was de grote animatie te zwaar voor een
duw zonder schade. Nu verdien je hem door een opening te maken of te lezen. Hij was een talent van Mkuki; sinds
26-12-2026 komt hij alleen nog uit de winkel van Co-op (`mpcFcModus`).

- **Full Circle** (`full_circle`, links in rij V onder True Flight): steek je met de speer naar een **open** vijand voor
  je, dan wordt die steek de draaislag (`startAttack`: `fcModus`, `fcOpenDoel`, `comboStart`, `fcSoort`). 1 schade en
  de kleine terugslag `FC.terug` (bandiet 750 px/s, 0,6 s rust en 0,6 s traag; schildbandiet 1,6 keer zijn flinch-duw).
- **Open** is een vijand uit `STOF_SOORTEN` (bandiet, schildbandiet, kruisboogbandiet, zweepman, kooiman, slang) die
  binnen `FC.bereik` (300 sprite-eenheden) voor Amir op zijn hoogte staat en verblind is (`s.verblind`, het stof) of net
  mis sloeg: `fcOpenZet` zet `s.fcOpenTot` op `FC.openT` (0,9 s) als de slag van de bandiet afloopt zonder `hitUsed`, of
  de strike van de schildbandiet zonder `geraaktAmir`. Een verblinde vijand krijgt er de dubbele treffer van het stof bij.
- **De nieuwe momenten** (29-12-2026, alleen waar `fcNieuw()` waar is: Test 115 en 116, tot Tom ze goedkeurt; laat die functie dan
  altijd waar zijn en haal de oude weg op). Tot die tijd geldt elders: de bandiet open aan het eind van zijn slag, de schildbandiet
  na zijn hele strike, de zweepman alleen blind.
  - **Bandiet**: open zodra hij in zijn haal langs Amir is (`langs`), of na zijn laatste raakframe als hij voor Amir blijft, tot
    `FC.openT` na het eind van zijn slag (`banSlagRest`), en zolang blijft hij met zijn rug naar Amir uithijgen (`s.rugT`). Laat het
    niet eerder sluiten: een rol duurt langer dan 0,9 s vanaf het passeren, dan haal je hem nooit (gemeten).
    Hij stond eerst in de ren op zijn plek, en dat leek alsof hij de verkeerde kant op rende. Nu vier variaties (`BAN_NA`, `banRugStap`,
    `banNaTempo`), alle even lang: A traag uitglijden, B langer in de eindpose, C half om half, D overeind en over zijn schouder kijken.
    In Test 116 wisselt Y ze; Tom kiest nog. De oefenbandiet met het houten zwaard doet altijd D.
  - **Schildbandiet**: open zodra zijn speer mis in de grond zit (na `SCHB.hitTot`), `FC.openT` lang.
  - **Zweepman**: open zodra zijn zweep mis sloeg en niet meer raakt (`zwmMis`, `fcZweepOpen`), `FC.openT` lang. Sta je net op uit het
    bukken, dan wordt de steek toch de draai in plaats van een lage zwaai (`startAttack`).
    Nog niet beslist of hij dit in Co-op krijgt. Gemeten met een speelrobot (29-12-2026, 4 keer 24 s per kant): zonder 9 kills, gemiddeld
    5,3 s (mediaan 3,9), met 12 kills, gemiddeld 3,9 s (mediaan 3,75), en beide 6 keer geraakt. De draai doet net als een steek 1 schade en
    hij is buiten zijn slag toch al te raken (`zwmF1Kwetsbaar`); de winst is de onkwetsbaarheid (0,75 s, met all around 0,4 s erbij).
  - **Bereik** `FC.bereikNieuw` (330 in plaats van 300: na een rol sta je net buiten 300), en verder weg dan `FC.raakTot` stapt Amir in
    de draai verder door (`fcStapVoor`), anders begint hij wel maar raakt hij niets.
- **Test 116** (`fcProef`, `FC_PROEF`, `fcProefStap`): de bandiet, de schildbandiet en de zweepman om de beurt, met de gouden ring zolang ze
  open zijn (ook blind). Na drie keer Full Circle, of met T, komt de volgende. Je kunt niet dood. Test: `node tools/fcproef_test.js 0` (tot en met 2).
- **In de les** (Test 115, 29-12-2026): het level-veld `fcLes` zet hem aan zonder Co-op; ook een blinde oefenpop is dan open. Zie `notities/tutorial.md`.
- **Onkwetsbaar in de draai** (op verzoek van de opdrachtgever, 4 december 2026): zolang de draaislag van Full Circle loopt
  is Amir onkwetsbaar, en nog `FC.naOnkw` (0,4 s) erna om los te komen, zonder knipperen (`invuln` en `invulnStil` in
  `comboStap`, zoals de rol). Waarom: de draai duurt 0,75 s en midden in een groep werd je erin geraakt, terwijl je juist
  koos voor de opening. In Co-op gaat het bij een gast vanzelf mee (zijn `iv` en `au2`). Ook in het Duel: daar raakt de
  ander je dan ook niet.
- **De duw op wie niet te raken is** (zelfde verzoek): raakt de draai een vijand die nu niet te raken is, de zweepman buiten
  zijn herstel (waar je speer anders afketst) of de schildbandiet in zijn korte onkwetsbaarheid (`s.inv`), dan is het geen
  treffer maar de duw van de shove (`fcDuwKan`, `fcDuw`, `shoveDuw`): terug, `SHOVE.wankel` stil en een aanvalsklok, en een
  lopende zweepslag breekt af. Geen schade, dus hun venster blijft het venster (regel 19). Hooguit eens per `FC.duwT`
  (0,7 s) per vijand, op de klok `bavKlok`, zodat het bij de host ook voor de draai van een gast klopt. Niet voor de
  schildbandiet in zijn sprong of val, de razende aanvoerder en de zweepman in fase 2.
- Daaronder de keuze (bij de talents van toen; in de winkel mogen ze samen):
  - **Crushing Circle** (`fc_kracht`): een halve treffer erbij (`fcHalf` naast `critPak` in de hit-functies; de levens
    mogen een half zijn, de balk tekent dat) en de grote terugslag `COMBO.terug`. Op de schildbandiet (standen in plaats
    van levens) alleen de grote terugslag.
  - **Wide Circle** (`fc_breed`): de raakzone wordt een cirkel voor Amir (`FC.breed`, in `steekDX`/`steekY`/`steekR`) en
    `slagEen` laat `swingUsed` uit, zodat hij elke vijand daarin een keer raakt (`s.fcSlag`, zoals `duwId` bij de duw).
    Alleen naar voren: de animatie slaat voor hem neer. Kleine terugslag.
    In de hoogte is de zone plat (`FC.breed.ry`, in `steekOverY`): breed voor Amir, maar alleen op zijn eigen niveau, van
    zijn voeten tot iets boven zijn hoofd. Als cirkel raakte hij een vijand op een galerij of dak ver boven hem. Rondom
    uit de winkel van Co-op (`MPC.rond.ry`) net zo.
- **Van de galerij geslagen** (23 november 2026, sinds 25 december 2026 niet meer door de draaislag): staat een bandiet of schildbandiet op
  een galerij of dak in de stad en brengt de schouderstoot of de stunslag van de stokken hem tot aan de rand, dan slaat hij eraf en valt
  naar de straat (`FC_VAL`, `fcValLanding`, `fcValStart`, `fcValStap`; de vlag `s.fcVal` zet de treffer). Een klein wipje, een val met `FC_VAL.g`, landen met stof, en dan `FC_VAL.rust` stil. In de val is hij niet
  te raken. Alleen als de plek beneden veilig is, anders blijft hij aan de rand staan zoals eerst: gewone grond (geen
  lagere galerij, kooi, zwever of gang eronder), geen ravijn of put, geen kraam onderweg, niet in een huis, niet voorbij
  een wand, trede of de levelgrens (`hardBlocked`), en niet voorbij de lijn van een hinderlaag in Co-op (`hinderGrens`).
  Een terras, zwever of de houten vloer van een huis telt niet als galerij. De landing wordt vanaf de rand van de galerij
  gerekend (`stadVloeren`), niet vanaf zijn voeten: `dropAhead` houdt hem al een stuk voor de rand tegen.
  **De val doet pijn** (25-12-2026, wens van Tom): bij het neerkomen `FC_VAL.schade` (0,5) en de kreet `banditpijn.mp3` (`kooiPijn`, de bandiet op toon 1, de
  schildbandiet op 0,93). Een schildbandiet met schild verliest een stand van zijn schild (`fcValSchild`). `fcValStap` onthoudt wie neerkwam en `fcValKlapStap`
  rekent na de updates van de vijanden, zodat een kill in Co-op op naam staat van wie hem eraf sloeg (`mpValVan`, bron `stoot.val`). Een gast hoort de kreet als
  `valX1` in de stand leeg wordt. **Wie slaat eraf** (Tom, 25-12-2026): alleen de schouderstoot en de stunslag van de stokken (de counter na een blok).
  De draaislag deed het van 23 november tot 25 december 2026 en doet het niet meer. De fakkel (tik en zware klap) en de Ground slam bewust niet. Van zijn lijf tot de rand halen ze het van 130 en niet van 220 (gemeten; een schildbandiet met de stoot ook van 220).
  Een kruisboogschutter, zweepman en kooiman kunnen niet vallen, en op The Raid (geen `stad`) valt niemand. Test: `tools/randval_test.js`.
- Buiten Co-op is er geen draaislag meer, behalve in Test 68 en de sandbox. De oude reeks van drie steken is overal uit
  (`comboKetenKan` alleen in de sandbox en Test 68).
- **Uitproberen:** Test 68 kiest aan het begin en na R (Full Circle, Crushing Circle, Wide Circle, Drie steken, Duw op X;
  `dkcombo`), de sandboxknop Combo wisselt rond (Full Circle, Crushing, Wide, terugslag, schade, beide, doorbraak, knop).
  Gemeten met een script in Chromium op Test 68: een gewone steek 1 treffer; verblind 2 en een stukje terug; mis
  geslagen 1 en een stukje terug; Crushing 1,5 en ver terug; Wide raakt meerdere bandieten in een rij.

## De kit: Full Circle als basis van de speer (4 december 2026)

Op verzoek van de opdrachtgever, na een gesprek: Full Circle hoort bij de basiskit van de speer, zoals de grondklap bij de
stokken. Blind sweep is de opener en Full Circle de afmaker, en die afmaker moest je eerst kopen. Dit geldt voor de kit van
Co-op (Survival, de Co-op episodes, The Clay City, solo). In het Duel is
er geen Full Circle (hij zoekt een open vijand, geen speler).

- **De basis (gratis):** de draaislag op een open vijand, 1 schade, de kleine terugslag. Onkwetsbaar alleen tijdens de draai
  zelf (`fcNaOnkw` geeft `FC.naKit`, alleen de naad tussen twee beelden); de 0,4 s erna (`FC.naOnkw`) hoort bij all around.
  In de winkel een kaart met `basis: true` die altijd Owned staat (`mpcWinkelHeb`, `mpcHeeft`), met de upgrades in zijn doek.
- **Drie upgrades** (reeks `fc`), samen te nemen, in elke volgorde voor 40, 50 en 60 (`MPC_KIT_PRIJS`, `mpcKitPrijs`):
  - **more damage** (`kracht`): 1,5 schade en de grote terugslag, zoals Crushing Circle.
  - **all around** (`rond`): raakt iedereen rondom (`MPC.rond`), en de 0,4 s onkwetsbaar na de draai.
  - **opportunist** (`opp`): een wankelende vijand telt ook als open (`fcWankelt`: de stun van de stokken `stokStun`, de
    shove `shoveRust`, of de wankel na de golf van de grondklap `rust` zonder `rustEigen`), maar alleen als er geen echte
    opening is. Zo'n draai is altijd `basis` (alleen hij, 1 schade, de kleine terugslag, ook met de andere upgrades) en mag
    hooguit eens per `FC.opp` (3) s (`fcOppKlok`, `fcOppNu`). Waarom zo streng: een stokspeler zet met elke klap een groep
    aan het wankelen, en zonder rem kon de speerspeler bijna onafgebroken onkwetsbaar draaien.
- Sandbox: **Opportunist** naast Combo (`sbKitFc`). Gemeten: wankel zonder opportunist geen draai; met opportunist de draai
  als `basis`; binnen 3 s niet nog eens; een verblinde vijand blijft gewoon open (de gekozen soort); onkwetsbaar 0,05 in de
  draai en 0 erna.

De rest van deze notitie is de oude derde slag, die nu alleen in Test 68 en de sandbox bestaat.

## De oude derde slag (alleen Test 68 en de sandbox)

Drie steken kort na elkaar: de derde is geen steek maar de draaislag. Een beloning voor ritme: hij telt dubbel en geeft
een flits op de treffer. Alleen nog met de knop Combo in de sandbox en de keuze Drie steken in Test 68.

## Drie soorten: terugslag, schade of beide

`comboSoort()` geeft er een; `comboTerug()` (terugslag of beide) en `comboDubbel()` (schade of beide) zeggen wat hij doet:

- **Terugslag**: de slag telt enkel, maar zet de vijand ver terug. Een bandiet krijgt `COMBO.terug.v` (1500 px/s, dooft uit
  tot zo'n 380 px) in plaats van `BAN_KNOCK`, staat `COMBO.terug.rust` (1,2 s) stil en komt dan in `COMBO.terug.traag`
  (1,2 s) op gang, van `traagV` (0,4) van zijn tempo terug naar vol (`s.traag`, in de run van `updateBandiet`); een
  schildbandiet krijgt `COMBO.terug.schb` (3) keer zijn flinch-duw en staat na de flinch `schbRust` (1 s) in zijn wacht
  (`s.naTerug`, `s.stil`). Kei en ravijn houden hem tegen (regel 7, via `banMove` en `schbMove`). Op de treffer een
  stofwolk in plaats van de ster van de crit, en een doffe houtklap (`houtRaak` op `COMBO.terug.toon`, 0,75): de schacht
  op zijn lijf. Later misschien met de speer omgedraaid (zie de bijlage in `notities/kit-verbeteren.md`).
- **Schade**: de slag telt dubbel (`critNu`), met de ster, zoals hij eerst was. Alleen in Test 68 en de sandbox.
- **Beide**: wat het talent Full Circle geeft. De terugslag en dubbel, met de stofwolk, de houtklap en de ster.
- **Doorbraak**: telt dubbel zoals Schade, en lost de parade van de bandiet op (optie A). Pareert hij de tweede steek
  van een reeks, dan volgt de derde slag zonder afkoeling: al gedrukt (`comboBuf`) en hij start meteen, anders is de
  afkoeling weg en start de volgende druk hem (in de pareer-tak, `comboDoor`). Tot en met frame `COMBO.pantserTot` (9, de
  draai en de slag) raakt geen klap Amir (`comboPantser` in `hurtPlayer`), zodat zijn tegenklap (die na zo'n 0,07 s landt,
  tegen 0,43 s voor de slag met afkoeling) de reeks niet meer breekt. Alleen in Test 68 en de sandbox.
- **Knop** (de duw, `DUW`): om uit te proberen, alleen in de sandbox en Test 68. De terugslag als ability: drie steken takken
  niet meer af naar de draaislag (`comboKetenKan`), en X speelt hem los af (`duwStart`, `comboX`), met `DUW.koel` (8 s)
  afkoeling, `duwKoel`, en een vak X in de actiebalk. Hij doet geen schade: een bandiet krijgt de terugslag van hierboven
  zonder treffer (ook uit zijn slag en door zijn dekking), een schildbandiet wankelt `COMBO.terug.schb` keer zijn flinch-duw
  terug zonder schild te verliezen (ook door zijn dekking en zijn korte onkwetsbaarheid). Hij raakt ze allemaal, een keer per
  duw (`duwId`, `swingUsed` blijft uit), en laat al het andere met rust (`duwRaakt` in `steekRaakt`; tonnen en het takelrad
  ook niet). Waarom: met de doorbraak werd de bandiet te makkelijk (drie keer slaan en klaar), terwijl het wegslaan zelf de
  interessante kant was. Nog geen telefoonknop.

Test 68 heeft `comboKeuze: true`: aan het begin en na elke R (`opnieuw`) staat het scherm van `duoKeuze` open met alleen
de rij Derde slag (`dkcombo`, bewaard in `amir.duoKeuze`); daar telt Full Circle niet mee, zodat je de twee kunt vergelijken.
Elk ander level krijgt de terugslag, of beide met Full Circle. In de sandbox wisselt de knop Combo rond: uit, terugslag,
schade, beide, doorbraak, knop (`sbComboSoort`); Test 68 heeft de rij Terugslag, Schade, Doorbraak, Duw op X. De terugslag werkt nu op de bandiet en de
schildbandiet (de vijanden van Test 68); bij andere vijanden telt hij gewoon als een treffer.

## Zo telt hij

- Elke steek met de speer telt mee (`comboTel` in `startAttack`). Begint een steek binnen `COMBO.keten` (0,45 s) na
  het eind van de vorige, dan hoort hij bij dezelfde reeks; anders begint de reeks opnieuw.
- Een druk tijdens een steek (vanaf `COMBO.buf`, frame 3) of in de afkoeling wordt onthouden (`comboBuf`): na de
  eerste steek komt de tweede dan meteen, zonder afkoeling.
- Is er tijdens de tweede steek al gedrukt, dan takt die op `COMBO.aftak` (frame 8, de uitgestoken speer) af naar de
  derde slag. De clip begint precies in die pose. Komt de derde druk pas na de tweede steek, dan start de slag vanaf
  frame 0.
- Alleen contact telt: een steek die niets raakt (`swingUsed` blijft uit) zet `comboTel` op nul aan het eind van de
  steek, en de tweede steek takt pas af naar de derde slag als hij al raak was. Een gepareerde steek telt wel
  (`comboSinds = 0` in de pareer-tak). Zo kun je niet eerst een keer in de lucht prikken om de derde slag klaar te
  zetten: tegen de bandiet is het raak, parade, en dan breekt de derde slag door zijn dekking.
- Een treffer op Amir breekt de reeks af (net als de steek zelf). Het mes doet niet mee.

## De slag

- 15 frames op eigen ticks (1/24 s): draai 0,25 s, slag, doorhalen, eindpose; in totaal 0,75 s.
- Raak op frame 6 tot 9 (`COMBO.actief`): de punt komt van borsthoogte voor hem naar de grond (`COMBO.punt`, canvas-px).
  De straal om de punt is `COMBO.reik` (60, de steek 40).
- Onder het draaien schuift hij `COMBO.stap` (110 sprite-eenheden) naar voren, verdeeld over frame 0 tot 5
  (`comboSchuif`, niet over een ravijn), zodat hij een vijand haalt die na twee steken iets is teruggestuiterd.
- Bij schade telt de treffer dubbel via `critNu` (dezelfde weg als True Flight: elke `hitX` met `critPak` haalt er een treffer
  extra uit). De eerste treffer geeft de witgouden ster van de crit op de speerpunt (`comboTreffer`), een hitstop
  (`COMBO.stop`) en een schok.
- De bandiet: de slag gaat door zijn dekking heen (`s.inv`), hij pareert hem niet (`hitBandiet`, en de pareer-tak).

## Frames

`karakters/amir/aanval/combo/combo_00..14.png`, canvas 534 x 440, grondlijn 420, anker (lijfmidden) 174, kijkt naar
links. Uit een Grok-clip (try2a) met als begin steekframe 8 (3x opgeschaald, de speer korter gemaakt) en als eind een
eigen pose; de clip staat op de schaal van de steek (`COMBO.schaal` 1,0025). Gekozen clipframes: 25, 31, 37, 43, 49,
55, 59, 61, 63, 81, 85, 87, 99, 103, 105. Gekeyd met de smalle ramp (0,92 / 0,62), spikkels onder 150 px weg; magenta
in de bewogen schacht terug naar bruin, in de punt naar grijs. Op frame 6 en 8 is de speerpunt nog wat paars.

## Open

- Tegen de bandiet: de tweede steek valt in zijn dekking en wordt gepareerd; dat telt als contact, maar met terugslag en
  schade breekt zijn counter de reeks bijna altijd af. Doorbraak is het antwoord daarop; uitproberen welke blijft.
- Het naar voren schuiven gebeurt terwijl de voeten in de frames staan: een beetje glijden.

## Niet van de rand slaan

`randOp(stap)`: een slag die Amir naar voren schuift (de draaislag en de combo met `comboSchuif`, de stokken met
`stokSchuif`, `stokAnker` en `stokRoot`, de stofveeg met `stofEind`, de renstoot met `glijUpdate`) schuift niet als hij
daarmee van zijn verhoging af zou gaan: een rieten dak, een luifel, de doek van een kraam, een galerij, een terras of een
opstapje. Je slaat wel, maar je blijft op de rand staan. Zoals in de meeste actie-platformers: zelf eraf lopen, rollen of
springen kan gewoon, alleen de slag duwt je er niet af. Een helling af (de strakke luifel) telt niet, pas een daling van
meer dan 0,1 Amir. Gevraagd door de opdrachtgever: op de rand slaan om iets erboven te raken liet je eraf vallen.
