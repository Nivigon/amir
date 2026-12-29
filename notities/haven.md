# De haven van Kofara (Stad 27)

**Status (29-12-2026): testlevel, wacht op Toms oordeel.** `STAD_27`, "Stad 27: Kofara, The Harbour": een klein haventje als verlengde van
The Dye Yard (de hof van Kofara), om vrij in rond te lopen. Geen vijanden, geen einde, nog niet aan een map van Co-op vast.

## Wat er staat, van links naar rechts

De stadspoort met een wacht, een kraam, het pakhuis met een galerij, de trap omlaag, de lage steiger met de vrachtboot erachter, de kade met de
watermolen (het rad draait door een gleuf in de kade), en de trap weer omhoog.

- **Hoogtes.** Drie loopvlakken: de galerij, de straat en de kade, en de steiger (net zo laag als de hofvloer van The Dye Yard). De steiger is
  net zo diep als de gewone vloer. Onder de kade loop je door.
- **Routes.** Beide trappen; kist, dek, balen, kajuit, kade; de tafel van de kraam, het dak van de kraam, de galerij. Twee keer omlaag zakt erdoor.
- **Deuren.** Het pakhuis: beneden en het laadluik op de galerij, dezelfde kamer. De molen: de deur op de kade en de deur aan de steiger, dezelfde kamer.
- **Het water.** In de molen zet E bij het tandrad de sluis dicht of open: het water uit de goot stopt van boven af, het rad loopt langzaam uit en komt weer op gang.

## Hoe de code werkt

- De haven gebruikt de code van de hof. `VERFHOF` is een `let`: `vhMaten(lv)` zet er de maten van de hof (`VERFHOF_HOF`) of van de haven (`HAVEN`) in,
  naar `verfhof.haven: true` in het level. `HAVEN` is `VERFHOF_HOF` met andere getallen erover.
- `HAVEN` rekent in Amir vanaf de linkerrand van het ontwerp (0 tot 33). Een level rekent in Amir van de hof: ontwerp min `HAVEN.nul` (9,574).
  y is 0 aan de achterkant van de straat en telt omlaag.
- Functies: `hvStap` (rad, sluis), `hvPlats` (dunne vloeren), `hvAchter` (de overkant), `hvTeken`, `hvVoor`, `hvRadTeken`, `hvKamer`, `hvWater`.
- **Het water** tekent het spel twee keer: in de verte, en over de grond van het spel heen (`hvTeken`). Vergeet je de tweede, dan zie je aarde tussen boot en steiger.
- `hvVerf` kleurt een plaat een keer om per stand van het licht en bewaart hem; geen filters per beeld.
- Een kamer met twee deuren: `hof2` en `hofDeur2` in het `binnen`-item (`vhKamerDeuren`).
- Bomen en struiken vanzelf (`drawProps`) staan uit als `hvAan()`.

## Assets

`python3 tools/haven_bak.py` maakt alles in `design/stad/haven/` uit de zes Grok-platen in `bron/` en stukken van The Dye Yard (of een deel: `gebouwen`, `boot`,
`steiger`, `spullen`, `verte`, `water`). Daarna `tools/gen-offline-manifest.py`.

Een spelbeeld van Kofara als enige referentie gaf Grok meteen de goede stijl. Voor losse spullen werkte "flat orthographic front elevation like a stage prop cut out of board".

## Nakijken

`node tools/haven_test.js` (of een deel: `lopen`, `springen`, `deuren`), en `node tools/haven_test.js foto <map>` voor schermbeelden bij dag, avond en nacht.
De maten van de hof zijn gedeeld: draai na een wijziging aan `vh`-functies ook `tools/verfhof_test.js`.
