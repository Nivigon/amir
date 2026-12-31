# Wapens en spullen (overzicht)

Per wapen de codenaam en de notitie. Kansen bij wapens gaan altijd met een knikkerzak (regel 16).

## De speer (Mkuki)

| wat | codenaam | notitie |
| --- | --- | --- |
| steek, lage zwaai, worp, omlaag mikken, de mik-rig | `THR_OMLAAG`, `RIG`, `DRAAI` | notities/speer.md |
| renstoot, de shove | `RENSTOOT`, `SHOVE` | notities/speer.md |
| Full Circle (de draaislag) | `COMBO`, `FC` | notities/combo.md |
| reserve-speren op de rug, de speervolgorde | `RUG`, `speerVolgorde` | notities/rug-speren.md, notities/speer-inventory.md |
| de oude speer (breekt na drie keer) | `OUDE_SPEER` | notities/oude-speer.md |
| Dagger Breaker (alleen Survival) | `DOLKB` | notities/speer.md |
| Pathfinder Spear (vaantje, doorboren, Marked Prey, Open Wound, Lashproof) | `PATHFINDER`, `pfDoorRaak`, `PROOI`, `WOND` | notities/speer.md |
| Golden Opportunity, de elite speer (geestspeer door drie man; Co-op en Test 114) | `GS` | notities/speer.md |
| Shield Piercer (door het schild) | `SPEER_KANS`, `piercerDoor` | notities/speer.md |
| Ardhi's Reach (kans op een leven terug) | `ARDHI` | notities/speer.md |
| gif op de speer | `GIF` | notities/gif.md |
| de speer in een runeschijf blijft vastzitten | regel 9 | notities/regels.md |

## De stokken (Bhubesi)

| wat | codenaam | notitie |
| --- | --- | --- |
| slaan, blok, counter | `STOK` | notities/stokken.md |
| de grondklap | `GK` | notities/stokken.md |
| de zonnestraal en Sun Lion | `STRAAL` | notities/stokken.md |
| Kovu, War Veteran's Scar (drop van Reinier) | `KOVU`, `DKOVU` | notities/stokken.md |
| Ardhi's Grip en Ardhi's Roots | `ARDHI` | notities/speer.md |
| ontwapend worden (draaizwaai van Reinier) | `ONTW` | notities/reinier.md |

## Overig

| wat | codenaam | notitie |
| --- | --- | --- |
| het schild van Amir (alleen Test 56) | `AMIR_SCHILD` | notities/schild.md |
| het mes, Jackal Fang (Impungushe, ligt stil, regel 14) | `MES` | notities/mes.md |
| de drinkkalebas (hppotion) | `hppotions` | notities/levels.md |
| de spullen van Kivuli en de itemslots | `ISLOT` | notities/multiplayer.md |
| Silver Pride en Feathers of the Bennu (revive) | `ZH`, `BN` | notities/multiplayer.md |
| de winkel en verkopen | `MPC_WINKEL`, `WKK`, `MPC_VERKOOP` | notities/multiplayer.md |

Ideeën voor de kit staan in `notities/kit-ideeen.md`; de takenlijst om de kit te verbeteren in `notities/kit-verbeteren.md` (regel 13b).

## Preparing weapons: een nieuw wapen klaarzetten (`WAPK`, 25-12-2026)

Een gekocht wapen laadt en kleurt pas na de koop. Vroeger wisselde Amir beweging voor beweging zodra een frame klaar was. Nu:

1. **Melden.** `wapStap` (elk beeld) ziet een ander wapen (`wapSoort`: `stok:klauw`, `vuur:z2`, `speer:`) en stuurt `wapkit`. Ook opnieuw als
   iemand erbij komt of terugkomt. `mpcKlaarDruk` roept hem eerst aan, zodat de koop altijd voor het Ready bij de host is.
2. **Klaarzetten.** Iedereen zet het klaar in de outfit van de koper (`wapKlaar`): de stokken via `stokSkinLaad` en `NA_WARM`, de fakkel en
   kalebas van Torch via `WAPK.rij`. Wordt er niet gevochten (`wapRustig`), dan met `WAPK.budget` (8) ms per beeld, op een traag toestel meer (`wapBudget`). `vaRuim` laat staan wat iemand krijgt (`wapHoudt`).
   Nagemeten op de testmachine: Lion Claw en de zware fakkel met kalebas allebei 4,8 s.
3. **Terugmelden.** Wie alles van het team klaar heeft stuurt `wapok` met de stand (`wapStand`). De host houdt met `wapHoud` het aftellen van de winkel en
   de volgende ronde tegen ("Preparing weapons... Waiting for" met de naam), hooguit `WAPK.max` (20) s. Daarna gaat het door, met het gewone stokframe als terugval.
   Op wie nog nooit iets meldde (hij laadt nog) wacht hij niet.
4. **Het kaartje** (`#wapkaart`, `wapKaart`): Preparing weapons (minstens `min` 1 s), dan Equipped (`na` 1,5 s). Meteen bij de koop (`wapMoment`, sinds
   27-12-2026; daarvoor pas na Ready), ook met de winkel open en in de winkel van het Duel, die het spel op pauze zet (`wapStil`). In de winkelkamer
   boven Amir (`.kamer`), in de winkel met kaarten links van het paneel (`.kaarten`). Midden in een ronde (Kovu) klein, zonder stilstand.
   Undo of verkopen haalt het kaartje weg, ook als er al Equipped staat.
   Bij Equipped wisselt `WAPK.hand`, en daarmee alles tegelijk (`wapHand` in `stokSkinNu` en `vaSpulNu`). De schade geldt al vanaf de koop.

**De stokken alvast in huis (`WAPV`, 31-12-2026).** Een andere stok is 620 bestanden (18 MB: 310 frames en 310 maskers), en die kwamen pas na de koop binnen. In Co-op en
het Duel gaat dat nu vooruit: (1) vijf seconden na het laden haalt `wapvKies` en `wapvHaal` de stokken die ik of een teamgenoot nog kan kopen stil in de cache van de browser, vier
bestanden tegelijk en zonder plaatjes te maken, dus zonder geheugen. Met Kovu de gemengde paren; heb je al een van de drie, dan niets meer, want ze sluiten elkaar uit. (2) kies je in
de winkel een stok die je kunt betalen, dan laadt en kleurt `wapvKijk` hem al; wat niemand kocht gaat na de winkel weer uit het geheugen (`wapvWeg`).
Gemeten met `node tools/wapklaar_meet.js` op een nagebootste lijn van 20 Mbit/s, van de koop tot Equipped: 13,3 s werd 1,3 s (waarvan 1 s het kaartje zelf, `WAPK.min`), met 4 s kijken voor de koop.
De stille rij had de eerste stok daar na 23 s spelen binnen. Wie zonder kijken koopt wacht nog op het kleuren.

- Welke wapens een kaartje krijgen: `WAPK.lijst`. Een nieuw wapen met eigen beelden: zet het daarin, en in `wapSoort` en `wapKlaar` als het een nieuwe soort is.
- Undo, verkopen en een nieuwe kalebas wisselen zonder kaartje, maar ook pas als de beelden klaarstaan (meestal een paar beelden later). Een test die
  na de verkoop naar zijn wapen kijkt wacht daar dus op (`tools/vuurcity_test.js`, Heavy Iron Torch).
- Sandbox: Lion Claw, Gold King, Ardhi en Kovu bij de speer en spullen, en de zware fakkel en Ilúvatar bij de vuurspuwer.
- De arena van Co-op: elke ronde wacht er ook op (`arnWapWacht`, in `arnHostStap`), na Ready bij Mfalme Mchanga en tussen de rondes.
