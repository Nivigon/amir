# De amuletquest van Bibi Shani (Serpent Ward, Scorpion Ward)

Status (20-12-2026): ingebouwd. Kop in de HTML: `// ---- de Serpent Ward en de Scorpion Ward` (na de drop van het Hunter's
Pack, `WARD`). Sinds 21-12-2026 kun je er meer hebben,
rolt het team erom (`notities/rollen.md`) en kun je ze verkopen. De keuzes van Tom staan in `notities/besluiten.md` (20-12-2026, "Een zeldzaam amulet", en 21-12-2026); de reeks bij Shani
zelf (clips, stem, ritueel) in `notities/shani.md`, kop "Het amulet". Proeven: `node tools/amulet_test.js [map]` (sandbox)
en `node tools/mptest.js --tassen --spelers 2` en `--shani --spelers 2` (Co-op).

## De stand per speler

`K.wards` in koop, een lijst (`mpKoop()`, ieder het zijne, net als `K.tas`): gaat vanzelf mee in de episode (`C.ep.tas0`) en de
rejoin (`mpTerugNaLos`; een oude `K.ward` wordt omgezet). Buiten Co-op alleen in de sandbox `wardLos`. `wardAlle()` geeft ze
allemaal, `wardNu()` het amulet dat je **draagt** (of `null`), `wardTas()` die in je tas, `wardMet(id)` een. `wardZet(st)` werkt een
stand bij of voegt hem toe (`null`: alles weg), `wardWeg(st)` haalt hem weg.

| veld | wat |
| --- | --- |
| `id` | een naam per amulet; het vak in de tas heet `ward_<id>` (`wardDing`) |
| `s` | `'slang'` of `'schorpioen'`: welk amulet (het plaatje `SHANI_AM.item[s].img`) |
| `b` | waaraan het gebonden is: `zwart` (Nightfang), `knock` (Moonwind Viper), `fosfor` (Stoneglow) of `schorpioen`; `null`: nog niet bij Shani geweest |
| `n` | de teller (eigen kills), tot `WARD.doel` (7 slangen, 7 schorpioenen; Tom 21-12-2026, was 12 en 15) |
| `f` | alleen bij de Stoneglow: de losse kills; elke `WARD.fosforPer` (3, een groep) is een op de teller |
| `w` | wakker (na het ritueel) |
| `aan` | in het amuletvak (`INV_UITRUST`), anders in de tas |

Een speler heeft er zoveel als er in zijn tas passen, ook twee van dezelfde soort (Tom, 21-12-2026, was hooguit een); hij draagt
er een en **hooguit een is wakker** (`wardAnderWakker`). Namen: "Dormant Serpent Ward" en
"Dormant Scorpion Ward", wakker "Serpent Ward" en "Scorpion Ward" (`wardNaam`).

## De drop

Alleen waar je goud en een winkel hebt (`tasDropAan`: Co-op Survival, ook Survival solo, The Raid, The Heist en de episodes
met winkels). Elke kans uit een knikkerzak (`buitKans`, regel 16), en per ronde hooguit een amulet voor het hele team
(`wardRondeVrij`, `pvp.coop.wardRonde`, dezelfde sleutel als het pack maar een eigen limiet). De host beslist.

| bron | kans | hoe |
| --- | --- | --- |
| de baaskist van een elite (Reinier) | 1 op 53 (`WARD.baas`, zak `wardBaas`) | `buitRol` → `ward: 'slang'/'schorpioen'`; `buitInhoud` zet het vak in plaats van het ding van Kivuli |
| Kivuli, elke keer dat hij er is | 1 op 20 (`WARD.kiv`, `kivZak('ward')`), te koop voor 120 goud (`WARD.prijs`) | `kivBesluit` → `wardKivTrek`: `ward_slang` of `ward_schorpioen` (`MPC_WINKEL`, `q.ward`) in plaats van een van zijn gewone spullen |
| de Mystery Bag van Jeradi (Survival en Co-op) | 1 op 50 (`MIS.zak.ward`, zak `misWard`), los van de limiet van een per ronde | `misZakOpen` → `wardKrijg`, in plaats van het grote ding van Kivuli |
| elke menselijke vijand | 1 op 1333 voor het team (`WARD.mens`, zak `wardMens`) | `mpcKill` → `wardMensTrek`, op de grond (`losTasLeg` met `{ ward }`) |

Sinds 31-12-2026 geven de kist en de mensen er een kwart minder vaak een (waren 1 op 40 en 1 op 1000); Kivuli en de Mystery Bag bleven gelijk.
In The Ember Road zijn deze kansen ruimer (`MPC_EPS.e.drops`, via `wardKans`), zie `notities/episodes.md`.

**Bij Kivuli** (Tom, 22-12-2026): niet bedoeld om het amulet vaker te geven maar als een andere weg ernaartoe. Daarom ging
de kans bij de mensen van 1 op 500 naar 1 op 1000. Geschat over 12 rondes op The Dye Yard zonder Reinier (zo'n 47 mensen,
4 winkels): 9 tot 10% voor en na; op The Raid en in korte potjes iets meer, in lange iets minder. Een voor het hele team,
het telt als het ene ding dat je per bezoek bij hem koopt, het team rolt er niet om (je koopt het voor jezelf), en het kan
niet met een volle tas. Een tweede mag ook, en terugverkopen levert 1 goud op (sinds het samenvoegen met meer amuletten per
speler, 22-12-2026). Zijn zinnetje is `KIV_ZEG.ward` (alleen tekst). In zijn mantel heeft het amulet een kleine blauwe gloed en een blauwe naam, want het is rare (Tom, 25-12-2026; klasse `zeld-rare` op `.km-haak`, `#kmgroot` en `#kmnaam`, `kivMantelToon`). Test: `tools/kivuli_ward_test.js`.

**Het vinkje van de designer** (Tom, 20-12-2026): in de lobby van Co-op (ook solo), blok **Shop**, staat voor een host die
designer is (`tlogRol()`) "Amulet drops for sure in round 1 (designer)" (`pvp.inst.coop.amuletZeker`). Anderen zien het
niet; `mpStart` zet het uit als de host geen designer is. Aan: de eerste mens die sterft laat zeker een amulet vallen, een
keer per potje (`wardZeker`, `pvp.coop.wardGegeven`), dus in ronde 1 zodra daar een mens sterft. Daarna weer de zak.

Slang of schorpioen uit een eigen zak (`wardSoortTrek`, `wardSoort`, `WARD.soort`): 6 op 9 slang, 3 op 9 schorpioen (de slang dekt drie soorten).
De zak is per run vers. In Co-op rolt het team om een gevonden amulet (`d.rol`,
`notities/rollen.md`); solo pak je het gewoon. Het blijft liggen met een volle tas, of als het wakker is en jij al een wakker
amulet hebt (`losTasNiet`). Het ligt in `losTassen` naast het pack: een ding op de grond heeft `d` (leeg: het pack, `{ ward }`: een amulet
met zijn stand); `ltas` en `ltasJij` dragen `d` mee, `losTasKan`, `losTasKrijg`, `drawLosTassen` (het zweeft, met een
gloed en lichtstraal in de kleur van het amulet, `DROPLICHT`, zie `notities/tassen.md`).

## In de tas en het vak

- In de tas kost elk amulet een plek (`invGebruikt`), dat je draagt niet. `buitLijst` geeft per amulet `ward_<id>`, met een
  eigen `INV_DING` (`wardDing`):
  **Equip** (`wardEquip`) zet het in het amuletvak, **Drop** (`wardNeer`) legt het met zijn stand op de grond: een
  teamgenoot die het pakt heeft dezelfde binding, teller en wakkerheid.
- Het amuletvak (`INV_UITRUST`, regel `amulet`): plaatje, label (Dormant, 7 / 12, Awake), uitleg (`wardUitleg`) en de knop
  **Take off** (`wardAf`, terug in de tas; niet met een volle tas, een ander amulet omdoen kan dan wel: ze wisselen). Een vak van de uitrusting kan nu een knop hebben (`knop` in de regel).
- De buffrij (`wardHud`, `buffZet('ward')`): met het amulet in het vak een vakje in de kleur van de soort; gebonden en nog
  niet wakker met de teller (`7/12`, kleiner lettertje `b.lang`).

## Bij Shani

E bij haar met het amulet in het vak (`shaniE`, haar wolkje zegt "[E] Talk") opent altijd eerst het praatkeuzemenu
(`praatKeusOpen`, `#praatkeus`, Tom 21-12-2026), ook de eerste keer: **Ask about the amulet** (`wardShaniE`, de reeks
`shaniAmulet(soort, modus, { mijn, kies })`) of **Trade** (`shaniGewoonE`, het gewone aanbod; verkoopt ze niets: **Talk**). Het menu: zie notities/praatteken.md, "Het praatkeuzemenu".

- **eerst** (`b` leeg): de uitleg. Bij de slang daarna het keuzemenu `#wardkeus` (`wardKeusOpen`: Nightfang, Moonwind
  Viper, Stoneglow; klik of 1, 2, 3). De keuze (`wardKies`) bindt (`wardBind`) en dan "Then it is bound to the ...".
  Kan een slang in dit potje niet komen (`wardKanLaden`: Snakes op Off of Easy), dan staat er "Not in this game" onder en is zijn
  plaatje grijs; kiezen mag nog wel (Tom, 31-12-2026).
  Escape of weglopen (`wardKeusNiet`): niet gebonden, het amulet vliegt terug. De schorpioen heeft geen menu en is na
  haar uitleg gebonden.
- **slaapt** (gebonden, nog niet vol): een keer per bezoek (`shani.wardGezien`, `wardBezoek`); daarna doet E dit bezoek
  het gewone (praten, Trade).
- **vol**: het ritueel; als het amulet bij Amir landt is het wakker (`wardWakker`). Heb je al een ander wakker, dan vraagt een
  menu het eerst (`wardShaniE`, **Wake this one** of **Not now**): het vorige slaapt in, blijft gebonden en gaat naar 0. In Co-op kost het ritueel
  `WARD.wek` (25) goud (`wardWekKost`, Tom 22-12-2026; binden blijft gratis, de sandbox ook): hetzelfde menu noemt de prijs,
  ook zonder een ander wakker amulet (**Wake it (25 gold)**). Te weinig goud: een melding, geen ritueel, het amulet blijft
  vol. Betaald wordt pas in `wardWakker`, dus een ritueel dat afbreekt kost niets. Ieder betaalt zijn eigen amulet; een dat
  weer insliep opnieuw wakker maken kost opnieuw. In de tester-log als aankoop `wardWek`.

**Het donker** (`SHANI_AM.licht`, `shaniLicht`, `shaniLichtStap`, `shaniDonkerNa`, `shaniLichtOp`, Tom 26-12 en 28-12-2026): binnen wordt haar
kamer donker zoals wanneer Kivuli komt, met zijn kleur en zijn tijden (`KIV.sfeer`: 1,7 s aan, 1,9 s uit). Het begint als ze zegt dat het genoeg
gedronken heeft (`praat2`) en gaat weer weg terwijl het amulet bij Amir uitdooft. Het donker wordt in `binnenNa` getekend, dus onder Shani,
Amir, de naam en het wolkje; haar werkplek dimt per ding mee (`shaniWerkDonker`). Alleen het amulet geeft licht: een zachte poel zonder kleur in
de kamer (`poel`, `sterk`) en zijn eigen kleur alleen op Shani en Amir zelf (`lijf`, `lijfR`), nooit op de muur. Bij Amir een zachte gloed die
in `vlucht.vang` s wegsterft, geen ring en geen flits over de kamer. Niets knippert: tot 28-12 lichtte de kamer op in de kleur van het amulet,
met draaiende vonkjes, en dat vond Tom net discolicht. Buiten gebeurt er niets, want overdag is dat raar. Daarom is ze in de Water Court en op de markt van
The Raid thuis zolang iemand in het team een vol, slapend amulet heeft, gedragen of in de tas (`mpcWardVolTeam`; een gast meldt het als `v` in
`wardL`). Hoort de host het pas later, dan gaat ze alsnog naar huis. In de winkel van The Dye Yard is ze al binnen; daar bepaalt nog
steeds de knikker of ze er is. In The Dye Court is ze altijd thuis. Teamgenoten in dezelfde kamer zien het licht ook.

De reeks onthoudt welk amulet zij kreeg (`wardReeks`), ook als je intussen een ander omdoet.

**Stilstaan en overslaan** (Tom, 21-12-2026; `shaniAmVast`, `shaniAmToets`, `shaniAmSkipMag`, `shaniAmSkip`,
`shaniAmSpring`): wie het amulet geeft staat stil (`amirVast`, en geen enkele toets behalve Enter en Escape voor de pauze) tot
het terug is; vangnet `SHANI_AM.vastMax` (60 s, het keuzemenu telt niet mee). Na `SHANI_AM.skipNa` (0,5 s) slaat Enter de reeks
over: bij de slang die nog niet gebonden is naar het keuzemenu (en daarna met nog een Enter de rest), anders meteen gebonden of
wakker. De hint (`skipHintTeken`, ook voor Kovu) staat midden boven de personages; `body.skiphint` verbergt zolang `#wcbord`.
Teamgenoten die meekijken staan niet vast en kunnen niet overslaan; hun reeks stopt mee met `shamSkip`.

**De muziek** (`sceneMuz`): voor en na zoals bij Kovu, zie "De muziek van een scène" in `notities/audio.md`.

**Co-op** (`sham`, `shamKeus`, `shamStop`, `shamSkip`, in `MP_DOOR`): wie E drukt stuurt de reeks; iedereen die Shani in beeld heeft en
bij wie ze niets anders doet speelt hem mee (`wardShaniNet`), met het amulet van en naar de Amir van die speler
(`shani.am.van`, `shaniAmHand`). De keuze van de slang gaat met `shamKeus`; wie kijkt wacht daarop (hooguit 40 s), Escape
stuurt `shamStop`. Alleen de eigenaar (`shani.am.mijn`) verandert een stand. De sandboxknoppen Amulet: ... onder Bibi Shani
spelen de reeks zonder quest (geen stand, geen bericht).

## De teller

`vijandDood` → `wardKill(wie)` (voor `tlogKill`, die de stempels van een gast wist): telt alleen met het amulet in het vak,
gebonden, nog niet vol of wakker, als `wardSoortVan(wie)` de gebonden soort is (`snakes` met `kind`, `fosforSlangen`,
`scorps`) en het een eigen kill is zoals de tester-logging dat beslist (een aanval van mij of mijn stempel van de laatste
3 s, geen treffer van een gast). Een gast hoort zijn kill van de host: `tk` krijgt `ws` (de soort), `x` en `h`
(`wardTel`). Per kill die telt een kleine sapdruppel (`wardDrupen`): het effect van Ardhi (`ardhiHeelTeken` met `p.k` =
`WARD.drup.maat` en `p.kl` = `SHANI_AM.soort[b].kleur`, `ardhiDrupNu(kl)` kleurt de druppel), zonder leven, zachter
(`WARD.drup.vol`). De Stoneglow komt in groepen van drie: pas elke derde kill telt (`st.f`, `WARD.fosforPer`), de
druppel komt bij elke kill, en de uitleg zegt "7 packs of Stoneglows (three to a pack)". Vol: "The Serpent Ward has drunk
enough. Bring it to Bibi Shani."

In Survival komt de soort van een amulet dat laadt elke ronde minstens twee keer, in de plek van andere dieren (de amuletknikker, `wardLaadt`, `wardL`,
`mpcWardLaden`), en kan hij in dit potje niet komen, dan zegt de uitleg dat (`wardKanLaden`): zie
`notities/survival-trekking.md`.

## Wakker

Wakker en in het vak: `wardImmuun(soort)`, via `shaniImmuun` dus overal waar het tegengif werkt (het spuug van de Nightfang
en de Moonwind Viper, de beet van de Stoneglow, de charge van de schorpioen): de aanval ketst af. Zonder rondes. Take off:
niet meer immuun.

## Verkopen (Tom, 21-12-2026)

Een amulet in je tas verkoop je bij elke verkoper (Sell, dan het amulet in je tas) voor `WARD.verkoop` (1) goud, slapend of wakker: om ervan af te
komen, niet om te verdienen. De winkel ziet het als een nagemaakt artikel (`INV_DING['ward_' + id].verkoop`, `q.ward`, `q.stand`),
in `mpcVerkoopLijst`; Buy back geeft het terug met zijn stand. Zie `notities/multiplayer.md`, "Verkopen in de winkel van Co-op".

## Sandbox

Rij **Tas**: Serpent Ward, Scorpion Ward (elke klik een slapend amulet erbij in je tas), Ward op de grond (om en om), Ward: kill (een kill erbij met de
druppel), Ward vol (gebonden en vol: E bij Shani is het ritueel), Geen ward. Shani zelf: de knop Shani onder Bibi Shani.

## De gloed die meegroeit (Tom, 21-12-2026)

Kop in de HTML: `// ---- de gloed van het amulet` (na `wardImmuun`). Het amulet tekent zich overal met de gloed van zijn
stand (`wardTeken`): ongebonden dof; gebonden brandt het oog van de slang of de staart van de schorpioen (segment voor
segment naar de angel, met een puls erdoorheen) feller naarmate de teller vult, in de kleur van `SHANI_AM.soort`; vol een
snelle puls, een zwakke aura en bij de schorpioen de angel en de oogjes; wakker een aura om het silhouet, een glans die
eroverheen trekt, opstijgende vonkjes en een wit-hete pupilspleet. De proef staat in `notities/proeven/amulet-gloed/`.

- **Waar**: in elk doekje met de klasse `wardc` (`wardDoekStap`, elk beeld vanuit `loop`: de buffrij via `buffZet` met
  `doek`, het tasscherm via `INV_DING['ward_' + id].img`, met `data-ward` voor welk amulet, het amuletvak via `doek` in `INV_UITRUST`, het venster) en op de grond
  (`drawLosTassen`). Een doekje met `wardSt` toont die stand, anders `wardNu()`; `data-h` is de hoogte van het amulet.
- **Oog en staart** staan in `WARD_VORM` in beeldpunten van de grote PNG (`H` is zijn hoogte, zodat `klein/` ook klopt).
  Een nieuw plaatje vraagt nieuwe punten.
- **Zonder filter per beeld**: de aura is een gebakken doek per plaatje, kleur en maat (`wardAuraBak`); het licht binnen het
  silhouet komt op een eigen doekje (`wardLichtDoeken`, per plek) dat met destination-in op het plaatje wordt geknipt; de
  gloed over de rand zijn verlopen. `slow` bij filters (F9) blijft nul.
- **De kleuren** (Tom, 28-12-2026) zijn die van het dier zelf, in `SHANI_AM.soort`: `kleur` is het licht, `diep` dezelfde kleur
  dieper. Stoneglow het felle groen van zijn ogen, Moonwind Viper lichtblauw, de schorpioen het diepere groen van zijn staart, de
  Nightfang zwart met een paarse rand (`donker`). Licht optellen (`lighter`) wordt op oranje savanne geel en klein wit, daarom komt
  eerst `diep` (`wardDiep`) gewoon gemengd en dan minder licht: op de grond (`dropLicht`, `DROPLICHT.meng` en `.licht`; een tas of
  speer op de grond heeft geen `diep` en is zoals hij was), om de hals (`amuletGloed`). De straal van de Moonwind heeft een eigen, lichter blauw (`straal`, `wardStraal`).
  In het keuzevak hebben de Nightfang en de Moonwind een kalebas in de kleur van hun licht (`WARD.keusImg`, `items/shani/ward_*.png`); het tegengif in de winkel bleef gedempt.
- **Zwart** kan ook niet door op te tellen: `wardDonker` geeft de kleur die er los onder komt (`wardTeken`, `wardRook` bij de grond
  en het ritueel). De paarse rand is een scherpe die de vorm volgt (`wardAuraBak` met `rand`) en ook als licht telt, zodat hij op
  donker opvalt. In het venster staat de Nightfang iets kleiner, anders valt zijn rand buiten het doekje.
- **Kleine iconen**: onder 70 px hoog is de gloed bewust groter dan het plaatje zegt (`klein`), anders zie je hem niet.

## Het venster als het wakker wordt

Als het amulet na het ritueel bij Amir landt (`wardWakker`), opent 1,1 s later een venster zoals dat van Kovu
(`wardOntwaakt`, `wardOntwaaktOpen`, `#wardui`): het wakkere amulet groot met zijn gloed, de naam, "Woken by Bibi Shani,
bound to the ...", What it does (welke aanval afketst, `WARD_IMMUUN`) en How it works. Rand en koppen in de kleur van de
soort. Alleen wacht het spel; in Co-op loopt het door. Enter, spatie, E of Escape sluit (`wardOntwaaktDicht`).

Sandbox, rij Tas: **Ward: soort** (aan de volgende soort gebonden, teller half), **Ward wakker** (wakker met het venster).
Proef: `node tools/amulet_gloed_test.js [map]`. Om Amirs hals gloeit hij met dezelfde stand maar zachter: `notities/amulet-dragen.md`.

## De krachten van het wakkere amulet (WARDK)

Iets van het beest neem je over (Tom, 21-12-2026): klein, af en toe, geinig en niet sterk. Kop in de HTML: `// ---- de krachten
van het wakkere amulet`. Werkt alleen wakker en in het amuletvak (`wardkSoort`). De getallen in `WARDK` zijn beginwaarden.

| gebonden aan | wat | wanneer | elite of baas |
| --- | --- | --- | --- |
| `knock` (Moonwind Viper) | wie je raakt vliegt 1,8 Amir weg; de klap krijg je wel | 1 op 5 treffers | 1 op 10, 0,35 Amir |
| `zwart` (Nightfang) | een zwart wolkje vergiftigt de dichtste vijand: een tik (`s.gif.eens`) | elke 20 tot 30 s gevecht | een half leven |
| `fosfor` (Stoneglow) | wie je raakt versteent 1,5 s en de klap gaat niet door; een treffer breekt het steen | 1 op 8 treffers | 1 op 20, 0,7 s |
| `schorpioen` | het staartje als groene geest schiet recht vooruit en steekt de dichtste vijand een keer | elke 20 tot 30 s gevecht | een half leven |

- De laatste klap op een elite of baas komt nooit van het amulet (`wardkHalf`). De kansen komen uit knikkerzakken (`buitKans`,
  zakken `wardk_*`). De klok loopt alleen met een vijand binnen `WARDK.zoek` op jouw hoogte.
- Een projectiel of speerval heeft geen aanvaller vlakbij en doet niets (`tlog.hint`, en `wardkVer` rond gif en vogels).
- Alles behalve het steen schiet uit de borst van de drager: `karakters/amir/borst.json` heeft per frame de plek (deel van breedte en hoogte),
  gemeten door `tools/gen-borst.py`; `wardkBorst` rekent hem om. Zonder meting (de mik-rig, de val): 0,66 Amir boven zijn voeten.
- Co-op: de drager trekt de kans en stuurt `{ t: 'wk', s, a, id, b, x, h }` (via de host, `MP_DOOR`); iedereen tekent het bij zijn
  Amir. Alleen de host voert `wardkGevolg` uit. `wkSteen` gaat met de vijand mee naar de gasten.
- Steen en wegblazen lopen via `mobTraagK(s)`, de factor op `dt` in elke vijand-update (Kovu's `kovuTraagK` zit erin). Wegblazen
  stopt bij een kei, trede, rand of ravijn (`knockBlocked`, regel 7).
- De staart is het staartje uit de charge-frames van de gewone schorpioen, met dezelfde snelheid (`SCP_CHARGE_SPD`): uit de
  borst en dan recht vooruit (Tom, 22-12-2026: "die rechte steek", geen boog). De geestkleur, het oplossen en de rook zijn
  van Martine (`mtGeestBak`, `mtOplos`, `mtRook`), het scharrelen is `scatter.mp3`. De inslag volgt uit de afstand (`wardkRaakT`).
- **Beter te zien en te voelen, niet sterker** (Tom, 22-12-2026; alle getallen in `WARDK.staart`, tekenen in `wardkStaart`): 1,5
  keer zo groot en op borsthoogte (slang en schorpioen laag, hyena ertussen), met een echo van zijn reis (2 tot 5 afdrukken naar de
  afstand, uit in 0,35 s, de oudste eerst); hij blijft 0,15 s steken en lost dan op. Bij de inslag (`wardkSteek`) bij iedereen een
  groene flits in plaats van de witte (`_wkGroen`, `whiteCopy`), een spatje en de steek (`brutus_speerraak.mp3`, 1,35 keer zo
  snel); alleen de drager voelt de hapering en het schokje. Geen eigen pijnkreet: een vijand roept alleen wat hij bij een klap van
  Amir ook roept. Hoe vaak, het bereik en de schade bleven gelijk.
- Verstenen heeft geen eigen effect uit de borst (Tom, 22-12-2026): het werkt als bij de fosforslang, met `playRaak`, hetzelfde
  steen (`fosforKopie(.., 'steen')`), en aan het eind trilt hij en kleurt hij terug (`FOSFOR.waarschuw`).
- Teksten: het venster als hij wakker wordt ("And something of the beast is yours now.") en per soort een hint in de tas
  (`WARDK.hint`). Het vakje in de buffrij licht op. Sandbox, blok Ward: vier knoppen "Kracht: ..." maken het amulet wakker en vuren
  hem meteen af op de dichtste vijand.
- Proeven: `node tools/amulet_kracht_test.js [map]` en `node tools/mptest.js --wardzien --soorten bandiet`.
