# The Back Streets (WIJK): de ruige wijken van Ishmul

`WIJK`, `WIJK_1` tot en met `WIJK_7`, `WIJK_DEAL`, `WIJK_LEVELS`, `wijkVerhuis`, `wijkSpeel`, `wijkZwaar`, `wijkToon`, `wijkBegin`, `wijkStap`, `wijkKill`, `wijkGehaald`,
`wijkKado`, `wijkTas`, `wijkTeKoop`, `wijkJeradi`, `wijkTitels`, `wijkLaadKaart`, `menuWijk`, `#wijkui`

De reeks na The Snake Pit (Tom, 26-12-2026). Acht straten (straat 7 kwam er op 29-12-2026 bij), elke straat leert een nieuwe bandiet, geen elites. Je komt er via Mfalme
Mchanga ("Into the Back Streets", zie `notities/arenameester.md`) of via Single Player, Tutorial, The Back Streets
(sinds 29-12-2026, op slot tot The Snake Pit gehaald is, `wijkOpen`, zie `notities/tutorial.md`).

**Het verborgen doel**: wie de reeks uit heeft, kan meekomen in Co-op Survival. Dat zeggen we de speler niet vooraf (Tom); voor hem zijn
het gewoon levels. Pas na straat 8 staat het op het paneel, met de knop To Survival en de uitleg over het vat met REVIVE en de winkel.

## Hoe een straat leert

Elke straat heeft dezelfde vier stappen: de nieuwe bandiet **alleen**, dan nog eens met iets **bekends** erbij, dan een **groepje**,
en dan het **slot** in de stijl van Survival (een of twee golven van voren en van achteren, `hinderlagen`). Nooit twee nieuwe dingen tegelijk.

| straat | nieuwe bandiet | dier | wat je nog meer leert | trucje (derde speerpunt) | Amir houdt | bonus op Nightmare |
| --- | --- | --- | --- | --- | --- | --- |
| 1 Behind the Arena | bandiet | schorpioen | kraam, galerij, veerluifel, zand | een verblinde bandiet verslaan | Full Circle: all around | een vierde leven |
| 2 The Caravan Road | zweepman | hyena's | van boven beginnen, de karavaan (de zakken met slangen) | hem verslaan terwijl zijn zweep op de grond ligt | een extra speerplek | Full Circle: more damage |
| 3 The Roof Walk | chaser | alles bekend | hoogte, het wapenrek, de eerste winkel (kalebas en speer) | een vijand onder je verslaan | Pathfinder Spear | Marked Prey |
| 4 The Shield Gate | schildbandiet | alles bekend | rollen onder een sprong, schild breken | hem verslaan na zijn sprong of verblind | Shield Piercer | Full Circle: opportunist |
| 5 The Poison Seller | kruisboogbandiet | alles bekend | gif, van Jeradi (het eerste flesje is een cadeau) | een vergiftigde bandiet verslaan | Gris-gris | Open Wound |
| 6 The Cage Yard | kooiman | Stoneglow | wie eerst in een groep | twee binnen twee seconden | Ardhi's Reach | Ardhi's Bloom |
| 7 Sinister Dealings | Jasusi | geen | burgers die de spion blijken te zijn, tonnen redden | hem betrappen bij een ton voor die stukgaat | Ardhi's Roots | een sterkere Gris-gris (20%) |
| 8 The Night Market | niemand | alles | drie rondes met een winkel ertussen | vijf verslaan zonder een leven te verliezen | titel Street Hunter | Lashproof |

**Straat 7** (`WIJK_DEAL`) wijkt af van de vier stappen: eerst drie keer Jasusi alleen, dan de les-ton en de kaart die het spel stilzet, dan de markt (`DEAL`,
zie `notities/spion.md`). Easy: twee spionnen minder en meer tijd bij de tonnen. Nightmare: vijf spionnen meer, minder tijd en geen kaart. Na een val voorbij
de kaart begin je op de markt (`deal.markt`). De plaatsen van de tonnen schuiven dan mee in `wijkZwaar`.

**Straat 8**: Jasusi komt een keer langs tussen ronde 1 en 2, per modus anders (zie `notities/spion.md`).

**Oude voortgang**: The Night Market was straat 7 (index 6) en is nu straat 8 (`WIJK_7`, index 7). `wijkLees` zet oude voortgang om (`v: 2`, `wijkVerhuis`): de speerpunten
verhuizen mee, en `oud` onthoudt wie de zeven straten al uit had. Die houdt zijn titels en de guide van Jasusi, en krijgt niet nog eens Play Points voor die modus.

De cadeaus en de bonussen gelden in de straten daarna (`wijkKado(K, i)` zet ze in de kit), niet buiten de reeks. Speel je een straat opnieuw, dan
heb je alleen wat je in de straten daarvoor verdiende (Tom, 31-12-2026). Uitzondering: na de laatste straat komt er geen meer, dus de Nightmare-bonus
van straat 8 geldt in straat 8 zelf.

## De drie modi

Easy, Normal en Nightmare, te kiezen in elk paneel: bij het begin, na een val, na een gehaalde straat en bij Restart level (Shift+O).
Een spawn, kalebas, ton of tip met `van` komt vanaf die modus, met `tot` hooguit tot die modus (`wijkZwaar`). De nieuwe bandiet en de
les zijn overal gelijk. Easy: minder vijanden, meer kalebassen, extra tips. Nightmare: meer tegelijk, weinig kalebassen, geen tips.

**Op slot voor nieuwe spelers** (`WIJK.slot`, `wijkModusOpen`, Tom, 31-12-2026): je begint op Easy. Normal gaat open na straat 3 op Easy, Nightmare na straat 3
op Normal; een zwaardere modus telt ook. Het paneel na de straat toont dan een kaart "Normal unlocked!". Uit de lobby en voor de designer is alles open; wie
ooit een straat op een modus haalde houdt die. `wijkToon` zet de modus terug als hij op slot zit.

**Vallen**: op Easy en Normal verder bij het laatste stuk (`stukken`), met volle levens, je goud en wat je kocht (`wijkS.tas`). Op Nightmare de
hele straat opnieuw. Het paneel herhaalt dan de tip van de nieuwe bandiet.

## Beloningen

- Drie speerpunten per straat: uitgespeeld, zonder vallen, en het trucje (`truc`, `wijkKill`; de banner komt meteen).
- Een cadeau per straat (`kado`) en een op Nightmare (`bonus`), met een kaart op het paneel.
- Titels (`WIJK.titels`, `PP.verdiend`): Street Hunter als alles uit is, Nightmare of Ishmul als alles op Nightmare uit is. Niet te koop.
- Play Points: de hele reeks voor het eerst uit op een modus geeft de 5 punten van een campaign (`epAlles` in de log), dus hooguit drie keer.
  Losse straten geven niets, anders was het te farmen. Punten per speerpunt kan alleen met een uitbreiding van het Apps Script.
- Alles staat op dit apparaat (`amir.wijk`), ook de titels: het Apps Script kent ze nog niet.

## Drinken leren in straat 1 (DRANK, 31-12-2026)

`DRANK`, `drankS`, `drankStap`, `drankTeken`, `drankNodig`, `drankDicht`. Een keer per apparaat (`amir.drankles`), alleen solo in straat 1, niet voor wie de
straat al uit heeft, het amulet al vond of designer is. De stappen (`drankS.fase`): bij `van` schiet een slang van links aan (`aan`), vlak voor de beet
staat alles 0,9 s stil (`stil`, `drankStil` zet ook Amir vast), hij bijt precies een leven af en vlucht (`beet`), op `kalebas` ligt een kalebas (`pak`,
keuzevak "Get the gourd"), daarmee gaat de tas open ("[I] Open your bag", `tas`), en als die weer dicht is komt de kaart "Drink potion" (`kaart`,
`leerKaartToon`) en staat Q op de balk (`drink`). Gedronken: klaar, en de tas blijft open (`invSlotKijk`). Loop je zo ver door als `uit`, dan is de les ook
klaar, zodat niemand zonder Q zit. De eerste gewone slang van de straat vervalt die keer, en de tip met `naDrank` wacht. De slang is niet te raken en
telt niet als kill. Nakijken: `?invles` achter het adres. Proef: `node tools/drank_test.js [uitmap] [--film] [--nl] [--laag]`.

## The First Knot: het amulet en de les met de tas (KNOOP)

`KNOOP`, `WIJK_1.knoop`, `knoopStap`, `knoopVang`, `knoopKans`, `knoopBegin`, `knoopOm`, `knoopTeken`, `invSlotKijk`, `invOpSlot`, `invSlotMeld`, `INV_DING.knoop`

Tom, 28-12-2026: de tas (I) blijft dicht tot er een les is waarin je er echt iets mee doet. Sinds 31-12-2026 gaat hij al open bij de kalebas (DRANK, hierboven); het
amulet leert je dan alleen nog iets omdoen.

- **Op slot** (`invSlotKijk`, uitgerekend bij het begin van een level): in de vier tutorials (`TUT_LEVELS`, tot en met The Snake Pit) en alleen in
  straat 1. De tasknop is dan weg en I geeft een korte melding (`invSlotMeld`, buiten `flashHint` om, want die zwijgt bij een gids). Altijd open:
  Co-op, Survival, The Raid, samen in de straten, winkels, testlevels, de Maker, de sandbox, wie straat 1 al uit heeft en een tester met de rol designer.
- **Op slot** staat alleen de tasknop niet in de menubalk (`zien` in `MENUBALK`); het Kill Book (K) en het questlog (L) werken gewoon.
- **De les**: het amulet ligt op x -2200, na de eerste bandiet en voor de schorpioen. Je loopt eroverheen (geen E); erover springen telt ook. De
  tas gaat meteen open, voorgoed op dit apparaat (`amir.invles`: 1 gevonden, 2 een keer omgedaan). Tot je hem een keer omdoet gloeit in de tas alleen
  het amulet, en daarna de knop Equip; iets anders nieuws gloeit pas weer als de tas dicht is geweest. De melding komt als er binnen 700 px niemand leeft, hooguit drie keer.
- **Wat hij doet**: hij houdt soms een klap tegen, 3% op Easy, 2% op Normal, 1% op Nightmare (`KNOOP.kans`, de enige plek; bewust klein naast de Gris-gris), uit een knikkerzak: 20
  knikkers bij hele twintigsten, anders 100. Alleen in The Back Streets. Je ziet een gouden ring, het amulet boven zijn hoofd en "Blocked by your amulet!".
  Hij werkt op alles wat door `hurtPlayer` gaat; een diepe val en de beet van de Stoneglow (straat 6) gaan daarbuiten om, net als bij de Gris-gris.
- **De Gris-gris** (straat 5) telt erbij op in dezelfde zak: 13%, 12% en 11%, met een trekking en een melding. Ook de Beginner mode uit de lobby telt zo mee
  (20% erbij). Draag je The First Knot niet, dan werkt de Gris-gris zoals altijd. Straat 5 geeft de Gris-gris op zijn laagste trap (10%).
- **Bewaren**: `buit_knoop` in koop ('tas' of 'aan'), dus hij blijft na een val en een rejoin. Vanaf straat 2 heb je hem meteen om, of in de tas als je
  hem nog nooit omdeed. In straat 1 ligt hij er elke keer weer. Hij kost geen plek in de tas en kan niet gedropt worden. Hij deelt het vak met de amuletten van Shani.
- **Samen** vindt ieder zijn eigen amulet: het gaat niet over de lijn.
- **Nakijken**: `?invles` achter het adres laat dit apparaat de les nog eens doen, met de tas op slot, ook als designer. Proef: `node tools/invles_test.js [uitmap]`.
- Het plaatje is voorlopig dat van de Gris-gris (`items/winkel/amulet.png`).

## Winkels

Kopen is ook een les (Tom), dus de lijst groeit: `voorraad` per level, `beurs` is het goud waarmee je begint. Goud per kill vanaf straat 3
(`WIJK.winkelVan`). Straat 3: kalebas en speer. Straat 5: Jeradi met gif, los op straat (`jeradi: {l, r}`, plek `'wijk'` in `jerKaart`). Straat 7:
kalebas, speer, gif, tas en een leven.

## Hoe het werkt

- Een solo Co-op episode, reeks `w` van `MPC_EPS`, gestart met `kleiCoopStart(i, 'w')`; `pvp.wijk` staat aan. Altijd met de speer.
- Samen kan ook, uit de lobby: `notities/multiplayer.md`, "The Back Streets samen". Hang een voorwaarde dus aan `wijkAan()`, niet aan `pvp.wijk`, en lees de modus met `wijkModus()`.
- `nieuw`, `truc`, `kado`, `bonus`, `stukken`, `beurs`, `voorraad`, `jeradi` en `knoop` leest de code uit het level zelf, buiten `readLevel` om. `levelcheck.py` weet dat.
- **Het laadscherm** (`wijkLaadKaart`, `#laad.straat`): links staat de bandiet op de brug van het schilderij, rechts wie hij is (`regels`) en hoe je
  hem verslaat (`tips`, hooguit drie, anders `tip`; `tip` is altijd nodig, want die staat ook op het paneel na een val). `[V]` wordt een toetsje. Bij een nieuwe straat begint het level pas na **Start** (klik of
  Enter): de laadbalk is zelf de knop (`#laadstart`) en wordt goud als alles geladen is (`wijkPoortVast`, `wijkStartKlik`). Na een val in dezelfde straat is er geen Start.
  - Samen drukt de host, en pas als iedereen geladen is; een gast ziet "Waiting for the host...". Een nieuwe of gewijzigde tekst krijgt ook een Nederlandse regel in `TAAL_NL` (`notities/taal.md`). Op Nightmare zie je alleen de bandiet en zijn naam, geen tips.
  - Het plaatje van straat 8 (`kaart_7.webp`, uit `tools/wijk_kaarten.py`) is de hele rij vijanden, met Jalusi achteraan. Het is ook het beeld bij de titel Street Hunter.
  - In straat 1 staat rennen voor rollen (Tom): rennen kost niets, na een rol moet je `ROL.koel` (0,5 s) wachten. De tip in het level zegt hetzelfde.
  - Straat 1 en 3 bewegen (`strook`: de rusthouding, `python3 tools/wijk_laad.py`, op het tempo van `BAN_IDLE_TICKS.idle`), de andere staan stil (`beeld`,
    `python3 tools/wijk_kaarten.py`). `hoog` is de hoogte in procenten van het schilderij: zo dat hij links past en de held vrij blijft. Daarna `gen-offline-manifest.py`.
  - **Voorbeelden bij de tips** (`nieuw.slagen`, `wijkSlagen`; nu The Whip Man): per slag een vak met een strook uit het spel, een kop met de toets
    (`'Low whip: jump [UP]'`) en waaraan je hem herkent. Ze bewegen om de beurt, de ander staat zolang stil in zijn tell. `node tools/wijk_slagen.js` speelt
    zijn slagen af met de code van het spel, schrijft `design/wijk/slag_2_*.webp` en meldt `ms` (de duur per beeld). Een andere straat: eigen stroken van
    440 x 363 px per beeld, de tell als eerste beeld, en `slagen` in `nieuw`. Wat erboven staat (`regels`) herhaalt de slagen dan niet.
  - Een test die een straat start moet zelf op Start drukken: `window.__auto` in `wijk_test.js`, `invles_test.js` en `mptest.js --wijk`.
- De karavaan van straat 2 staat stil met zijn rug naar je toe (`rit` negatief, `staat`), zie `notities/karavaan.md`.
- Hinderlagen: de lijn van de tweede ligt op of links van de grens van de eerste (de verste spawn min `MPC_HL.ruimte`), anders schuift Amir terug.

Test: `node tools/wijk_test.js [uitmap]` (menu, paneel, modi, val, beloning, Mchanga, de shop in het hoofdmenu), `--straat=3` speelt die straat
van begin tot eind (de vijanden vallen vanzelf), `--straten` Jeradi, de winkel en de titels. Naast elkaar te draaien, hooguit vier.
Samen: `node tools/mptest.js --wijk --spelers 2`. Alles: `node tools/test.js wijk`.
