# Tribes, talent tree en abilities

## tribes: de keuze per run en de abilities

`TRIBE_CONFIG` (bovenin het script: alle namen, teksten en getallen) en `RUN` (tribeId, verdiende abilities, uitgespeelde levels); onder "tribes: keuzescherm, ability, HUD" `tribeKies`, `tribeNaLevel` (vanuit `winLevel`, geeft een talentpunt in `RUN.punten`), de talent tree onder "talent tree" (zie "Het scherm: twee bomen naast elkaar" hieronder; in `#trunlock`, ook te bekijken via `pztalents` in de pauze; op het keuzescherm opent een kaart de boom zonder te kiezen (`tribeBekijk`, `tbKijk`, `tbRun`), en `tribeVastleggen` legt de tribe pas vast bij het eerste talent of bij Join; een tribe op slot laat `TB_LEEG` lege plekken zien), `opnieuw` (na game over hetzelfde level, abilities blijven), `hudToon`, `tribeHeeft` en `abilityWaarde`. Een ability werkt alleen via die twee: Quick Hand in `updateThrow`, Thorn Breaker in `hitThicket`, Twin Sweep (id `low_sweep`, `ladingen`) in `sweepMax`; de lage zwaai zelf heeft iedereen, met ladingen die in `SWEEP_HERLAAD` seconden terugkomen (`swLading`, `sweepLaden`, `zwaaiHud` rechtsboven), en wat hij raakt staat voor iedereen in `zwaaiVak`, Fourth Life in `levensStart`. Een tribe met `bijStart` krijgt zoveel talentpunten meteen bij het kiezen; nu staat dat bij alle tribes op 1, zodat je keuze vanaf level 1 telt (`tbWanneer` zegt dan `From the start`). De woedemeter van Bhubesi (`woede` in zijn blok, stand in `RUN.woede`) staat onder "woede": `heeftWoede` (Long Breath of Blood Rush), `woedeVul` (vanuit `vijandDood` en `hitPanther`), `woedeStart` (G, de meter, de knop `woede` in `TOUCH_BTNS`), `woedeAan` houdt `hurtPlayer`, `valLand` en `fosforBijt` tegen, `woedeGloed` en `woedeVonken` bij het tekenen van Amir. Elke episode begint met de tribekeuze (`runStart` in zijn speelknoppen, en bij dubbelklikken op een kaartje in `buildCards`), nu De Poorten en Baboon tests; de Test levels niet, tenzij daar expliciet om gevraagd wordt, en daar gelden alle abilities van de tribes die niet op slot staan, net als in de Test van de Maker (Test 14 laat je kiezen, zie `talentKeuze`). Een tribe op slot (nu Impungushe) mag al abilities hebben: die gelden dan alleen in de sandbox en in Test 14; zijn boom laat ze dicht zien en zijn kaart op het keuzescherm blijft leeg. De sandbox heeft `sbAbilities`, de speelrobot speelt zonder tribe en dus zonder abilities. De plaatjes in `design/tribes/` komen uit `tools/tribe_logos.py`; de drie ability-plaatjes van Bhubesi zijn uitgeknipt (tot 400 bij 400, grijs eromheen doorzichtig) uit de JPG's in `notities/` (`notities/fastereimmortal.jpg`, `notities/longerimmortal.jpg`, `notities/extralife.jpg`), waarvan twee namen omgewisseld zijn: `fastereimmortal.jpg` is Long Breath, `longerimmortal.jpg` Blood Rush, `extralife.jpg` Fourth Life

## Het scherm: twee bomen naast elkaar

Zoals in World of Warcraft (gekozen uit drie voorstellen: het venster in het midden). Links de boom van je tribe
(`#tbtribe`, `#tbtak`), in het midden het venster (`#tbinfo`, de tekst, de knop om te leren, zonder en met, Continue),
rechts Perks (`#tbperks`, `#tbptak`). Beide bomen lopen van boven (tier I) naar beneden; `#tbveld` is een grid van
drie kolommen, staand twee met het venster eronder.

- **De vorm van een boom:** elk talent heeft in `TRIBE_CONFIG` een `eis` (de ids die er eerst moeten zijn; zonder `eis`
  het talent ervoor, behalve het eerste) en een `kant` (-1 of 1: een tak links of rechts, zonder in het midden).
  `tbEis`, `tbRij` (een onder het diepste van wat hij eist) en `tbVoor` (alles wat er eerst moet, voor "After level n"
  in `tbWanneer`). Een vrije boom (`vrij`, Perks) staat in een kolom zonder lijnen. `tbStaat` kijkt of alles uit
  `tbEis` geleerd is.
- **Mkuki:** Quick Hand, Twin Sweep, Soft Step onder elkaar; dan de rol (True Flight, links) of de worp (Second Spear,
  rechts); Tumbling Spear eist ze allebei. Full Circle (links, onder True Flight: de draaislag op een open vijand, zie
  `notities/combo.md`) eist alleen True Flight, Third Spear (rechts, onder Second Spear) alleen Second Spear. In rij VI
  de keuze onder Full Circle: Crushing Circle (links) of Wide Circle (midden). Mkuki heeft zo zes rijen.
- **Een keuze tussen twee:** een talent met `sluit` (de ids die het uitsluiten) blijft dicht als een daarvan geleerd is
  (`tbGekozen` in `tbStaat`; onder de naam "Not chosen", in het venster "You chose ... instead"), en `tbMoetIn` telt het
  niet meer mee. Tussen de twee staat "or" (`.tbof`, een eigen grid-item op de grens van de cel rechts: niet in de
  `.tbrij`, want een `position` daarop maakt hem de offsetParent en dan meet `tbLijnen` verkeerd).
- **Geen scrollen:** de boom past op elk scherm, ook staand op een telefoon: daar volgen de ringen de hoogte, valt de stand
  onder de namen weg (die staat in het venster) en staan de knoppen naast elkaar. **Bhubesi:** Long Breath; dan de woede (Blood Rush, The Pounce, links) of
  overleven en sluipen (Fourth Life, Lion's Patience, rechts). Impungushe heeft geen `eis`, dus een rechte kolom.
- **Tekenen:** `tbTakBouw` zet per boom de tiercijfers en de talents in het grid (rij en kolom inline). `tbLijnen` tekent
  daarna een svg (`.tblijnen`) met de lijnen, gemeten met offsetLeft en offsetTop (de openingsanimatie is een schaal,
  die telt zo niet mee): van de rand van het vak van het talent erboven (de ring met zijn naam, zodat de lijn niet door
  de naam loopt) tot de rand van de ring eronder. Een speerschacht (`.tbschacht`, rood omwonden met `.vol`), drie
  klauwhalen of een spoor van pootjes, met `.vol` als het talent erboven geleerd is. `tbBijwerken` tekent ze opnieuw,
  en bij een ander formaat ook.
- **Perks** heeft een eigen ring, `TB_KRAAL` (een krans van zestien kralen, `boom.ring: 'kraal'`), en `TB_PUNT.kraal`.
- **De ringmaat** `--tbr` volgt het aantal rijen van de langste boom, de tribe of Perks (`--tbrijen`, gezet in
  `tribeBoomToon`) en de hoogte; op een scherm lager dan 450 px een eigen rekensom en geen stand onder de namen (die staat in het venster).
- **Welke boom het venster toont:** `tbAlg` (true bij Perks) met `tbSel`; `tbKies(i, alg)`, `tbKlik(i, alg)`. `tbTribe()`
  is de boom van het venster, `tbEigen()` die van je tribe, `tbRun(t)` de stand van boom t (bij `tbKijk` zonder perks).
  `tribeBoomToon` begint bij een open talent, in Perks als de aanroeper `tbAlg` zette (na een level waarin daar het
  punt binnenkwam). Pijltjes: op en neer langs een boom, links naar je tribe, rechts naar Perks.

## De knop All talents

Rechtsboven in de talent tree staat **All talents** (`tbAlles`). Die leert alles in de tribe-boom en in Perks
tegelijk (bij een keuze tussen twee, zoals Crushing en Wide Circle, de eerste), zet de punten op nul en zet
`RUN.alles` aan. Zolang dat aan staat zet een klik op een talent het uit, met alles wat erop bouwt, of weer aan
als wat het eist er is (`tbAllesWissel`), zonder punten; Continue is dan altijd vrij (`tbMoetIn` geeft null).
Bij het kijken naar een tribe legt de knop eerst de keuze vast. Een nieuwe run (`tribeVastleggen`) zet het weer uit.

## T-splitsing in de talent tree

een talent met `varianten` in `TRIBE_CONFIG` krijgt naast zijn naam een gestippelde splitsing met de namen (`tbSplit`, `.tbsplit`) en in het venster de varianten met hun tekst (`.tbivar`). Nog niets te kiezen; nu alleen bij Jackal Fang. Een tribe op slot laat zijn talents dicht zien; `TB_LEEG` alleen als hij er nog geen heeft Tijdelijk getekend: het plaatje komt uit `tools/mes.py` (`design/mes/mes.png`), zijn lijf schiet naar voren omdat er geen frames met een mes zijn. De kalebas is de speertekenvariant `kalebas`

## De talents van de rol-worp: True Flight (Mkuki) en The Pounce (Bhubesi)

Het vierde talent van beide trees. Het houten plaatje is `4_true_flight.png` en `4_the_pounce.png` in `design/tribes/<tribe>/abilities/` (Grok, image-to-image op Thorn Breaker en Fourth Life, uitgeknipt op 400 bij 400 met de donkere rand doorzichtig); het teken in `TB_TEKEN` blijft de reserve als het plaatje niet laadt.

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
- Afstellen in de pauze onder Rol-worp: test, het groepje Talents. Test 60 heeft `talentKeuze`, in de sandbox staan ze
  bij Tribe Mkuki en Tribe Bhubesi.

## De plaatjes van Soft Step (Mkuki) en Lion's Patience (Bhubesi)

Het vijfde talent van beide trees: `5_soft_step.png` en `5_lions_patience.png` in `design/tribes/<tribe>/abilities/`
(Grok, image-to-image op True Flight, op 400 bij 400 met de donkere rand doorzichtig). De voet is naar het midden geschoven
(het oude symbool met hout van links ingevuld; de nerf loopt horizontaal, dus geen naad), en het hout van de leeuw is naar
het roodbruin van Bhubesi gekleurd. De leeuw loert uit het gras: het talent gaat over sluipen en toeslaan, een rustige of
liggende leeuw las te vriendelijk.

## De tweede speer: Second Spear en Tumbling Spear (Mkuki)

Het zesde en zevende talent van Mkuki. `DUBBEL` (venster 0,4 s, `vanFrame` 5, `ritme`), `dubbelKan`, `dubbelStart`:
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
die een losse speer). Is `jav` leeg, dan schuift `jav2` door. Getekend met `jav2Draw`. Nog geen houten plaatjes: het teken
in `TB_TEKEN` (`icoon: null`). In de sandbox onder Speer en spullen, bij Tribe Mkuki, en als level **Test 64: De tweede speer** (`TEST_64`: de
oefendoelen en de volle rug van Test 60 met `rolWorpProef`, `rugMax: 3`, en daarna vijanden die om twee speren vragen).

## De algemene boom: Perks (eerst The Road)

Een tweede boom naast die van je tribe, met talents die bij geen tribe horen. `TRIBE_CONFIG.algemeen` (geen tribe: hij
staat niet in `tribes` en dus niet op het keuzescherm), en `TRIBE_CONFIG.bomen` is de tribes plus deze, voor alles wat
over alle talents loopt (`abilityVan`, `tribeLijst`, `talentKeuzeBouw`, de foutafhandeling van de plaatjes). Hij heette
The Road; nu Perks, met perk points. Hij heeft nog geen logo op schijf: `ALG_LOGO` is een getekende weg met een speer,
`boomLogo(t)` kiest (in de boom zelf staat geen logo boven Perks).

- **Talents:** Thorn Breaker (hoorde bij Mkuki, de rest van Mkuki is een plek opgeschoven), Breaker (`treffers`, in
  `tonRaak` met de derde parameter `amir`: alleen een klap van Amir, een vallende ton in `tonLandt` niet) en Keen Eye
  (`bereik`, `bereikOnzichtbaar`, in Amir; `scherpOogTeken` vanuit `zegelTeken`: een verstopt zegel glinstert, een
  onzichtbaar zwakker en van dichterbij). Breaker en Keen Eye hebben nog geen houten plaatje: het teken in `TB_TEKEN`.
- **Vrij:** `vrij: true`, geen volgorde (`tbEis` geeft niets), in het venster "Perks, any order".
- **Punten:** een eigen soort, `RUN.algPunten`, na het uitspelen van level `algLevels` (1, 3 en 5) van de episode
  (`tribeNaLevel`, met `levelIdx`); `RUN.algGehaald` onthoudt welke levels er al een gaven, zodat opnieuw spelen er geen
  tweede geeft. Geleerd staat in `RUN.alg`; `tribeLijst` geeft `RUN.abilities` plus `RUN.alg`. Alles blijft tot
  `runReset`, net als de tribe-boom. In de Test levels gelden ze allemaal, zoals de tribe-talents.
- **De munt van de koning:** een vrij punt, `RUN.vrij`, uit te geven in de boom die je wilt. `tbRun` telt het bij de
  punten van beide bomen; `tbKlik` gebruikt eerst het eigen punt van de boom, dan het vrije. Er komt er alleen een bij
  als er in de twee bomen samen nog iets te leren valt (`tbRuimte`).
- **Het scherm:** rechts naast de boom van je tribe (zie "Het scherm: twee bomen naast elkaar"); de wisselknop van
  eerst is weg. `tbMoetIn` zegt of er nog ergens een punt uit te geven is; zolang dat zo is blijft Continue dicht
  ("Choose a talent" of "Choose a perk"). Is het punt van de ene boom op en ligt er in de andere nog een, dan springt de
  focus daarheen (`tbKlik`).
- **Sandbox:** onder Speer en spullen, de rij Algemeen.

## Bhubesi met de stokken

Een vierde kaart, `bhubesi_stok` (zelfde logo, `boom.kop` The Sticks): een rechte boom van zeven talents (geen `eis` of
`kant`), een per level. Alles over het spelen staat onder "De stoktribe" in `notities/stokken.md`. Het keuzescherm zet de
plaatjes van de talents nu op twee rijen als ze niet passen (`.trkaart .trabs`, `flex-wrap`), want met vier kaarten liepen
ze over elkaar heen.
