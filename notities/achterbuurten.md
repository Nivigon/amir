# The Back Streets (WIJK): de ruige wijken van Ishmul

`WIJK`, `WIJK_1` tot en met `WIJK_7`, `WIJK_LEVELS`, `wijkSpeel`, `wijkZwaar`, `wijkToon`, `wijkBegin`, `wijkStap`, `wijkKill`, `wijkGehaald`,
`wijkKado`, `wijkTas`, `wijkTeKoop`, `wijkJeradi`, `wijkTitels`, `wijkLaadKaart`, `menuWijk`, `#wijkui`

De reeks na The Snake Pit (Tom, 26-12-2026). Zeven straten, elke straat leert een nieuwe bandiet, geen elites. Je komt er via Mfalme
Mchanga ("Into the Back Streets", zie `notities/arenameester.md`) of via Single Player, The Back Streets.

**Het verborgen doel**: wie de reeks uit heeft, kan meekomen in Co-op Survival. Dat zeggen we de speler niet vooraf (Tom); voor hem zijn
het gewoon levels. Pas na straat 7 staat het op het paneel, met de knop To Survival en de uitleg over het vat met REVIVE en de winkel.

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
| 7 The Night Market | niemand | alles | drie rondes met een winkel ertussen | vijf verslaan zonder een leven te verliezen | titel Street Hunter | Lashproof |

De cadeaus en de bonussen gelden daarna in elke straat (`wijkKado` zet ze in de kit), niet buiten de reeks.

## De drie modi

Easy, Normal en Nightmare, te kiezen in elk paneel: bij het begin, na een val, na een gehaalde straat en bij Restart level (Shift+O).
Een spawn, kalebas, ton of tip met `van` komt vanaf die modus, met `tot` hooguit tot die modus (`wijkZwaar`). De nieuwe bandiet en de
les zijn overal gelijk. Easy: minder vijanden, meer kalebassen, extra tips. Nightmare: meer tegelijk, weinig kalebassen, geen tips.

**Vallen**: op Easy en Normal verder bij het laatste stuk (`stukken`), met volle levens, je goud en wat je kocht (`wijkS.tas`). Op Nightmare de
hele straat opnieuw. Het paneel herhaalt dan de tip van de nieuwe bandiet.

## Beloningen

- Drie speerpunten per straat: uitgespeeld, zonder vallen, en het trucje (`truc`, `wijkKill`; de banner komt meteen).
- Een cadeau per straat (`kado`) en een op Nightmare (`bonus`), met een kaart op het paneel.
- Titels (`WIJK.titels`, `PP.verdiend`): Street Hunter als alles uit is, Nightmare of Ishmul als alles op Nightmare uit is. Niet te koop.
- Play Points: de hele reeks voor het eerst uit op een modus geeft de 5 punten van een campaign (`epAlles` in de log), dus hooguit drie keer.
  Losse straten geven niets, anders was het te farmen. Punten per speerpunt kan alleen met een uitbreiding van het Apps Script.
- Alles staat op dit apparaat (`amir.wijk`), ook de titels: het Apps Script kent ze nog niet.

## Winkels

Kopen is ook een les (Tom), dus de lijst groeit: `voorraad` per level, `beurs` is het goud waarmee je begint. Goud per kill vanaf straat 3
(`WIJK.winkelVan`). Straat 3: kalebas en speer. Straat 5: Jeradi met gif, los op straat (`jeradi: {l, r}`, plek `'wijk'` in `jerKaart`). Straat 7:
kalebas, speer, gif, tas en een leven.

## Hoe het werkt

- Een solo Co-op episode, reeks `w` van `MPC_EPS`, gestart met `kleiCoopStart(i, 'w')`; `pvp.wijk` staat aan. Altijd met de speer.
- Samen kan ook, uit de lobby: `notities/multiplayer.md`, "The Back Streets samen". Hang een voorwaarde dus aan `wijkAan()`, niet aan `pvp.wijk`, en lees de modus met `wijkModus()`.
- `nieuw`, `truc`, `kado`, `bonus`, `stukken`, `beurs`, `voorraad` en `jeradi` leest de code uit het level zelf, buiten `readLevel` om. `levelcheck.py` weet dat.
- De kaart op het laadscherm (`wijkLaadKaart`): 8 s bij een nieuwe straat (`WIJK.laad`), geen wachttijd na een val. De plaatjes maakt
  `python3 tools/wijk_kaarten.py` uit de sprites (`design/wijk/`), daarna `gen-offline-manifest.py`.
- De karavaan van straat 2 staat stil met zijn rug naar je toe (`rit` negatief, `staat`), zie `notities/karavaan.md`.
- Hinderlagen: de lijn van de tweede ligt op of links van de grens van de eerste (de verste spawn min `MPC_HL.ruimte`), anders schuift Amir terug.

Test: `node tools/wijk_test.js [uitmap]` (menu, paneel, modi, val, beloning, Mchanga, de shop in het hoofdmenu), `--straat=3` speelt die straat
van begin tot eind (de vijanden vallen vanzelf), `--straten` Jeradi, de winkel en de titels. Naast elkaar te draaien, hooguit vier.
Samen: `node tools/mptest.js --wijk --spelers 2`. Alles: `node tools/test.js wijk`.
