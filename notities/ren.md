# De ren van Amir

## De klem-ren van Mkuki (standaard sinds 27-12-2026)

`REN_KLEM`, `renKlemMag`, `renKlemAan`, `REN_KLEM_OUD`. Mkuki rent met de speer in zijn vuist, onder zijn arm geklemd, de punt laag
voor hem; de punt wijst een beetje van ons af en het stokeinde komt naar ons toe. Zestien frames (twee passen),
`beweging/run/klem/klem_01..16.png`, uit Grok (beeld `b8e16b36-9b11-4004-986c-c4fc99329c37`, clip
`1de2bc19-d0e6-43d0-a9f6-3e57c51bb2ae`, beelden 39 tot en met 54 op 24 per seconde).

- **Waar**: overal met de speer (Campaign, Co-op, Survival, The Back Streets, de tutorials, The Dye Market), behalve in de sandbox, in een level met
  een eigen `skin` en in de testlevels van voor 27-12-2026 (`REN_KLEM_OUD`, op naam). **Een nieuw testlevel krijgt hem vanzelf:
  zet het niet in die lijst.**
- **Zonder speer** (`REN_KLEM.ns`, `renKlemNs`): dezelfde houding en blik, met armen die om en om meepompen. Twaalf frames,
  `beweging/run/klem/leeg_01..12.png`, uit Grok (beeld `bf260037-3f45-4baa-85e0-1144ff5d1453`, clip
  `575690ed-4efc-4fd2-ac83-d699192ed627`, beelden 72 tot en met 83 op 24 per seconde; voor 81 staat 57 erin, dezelfde houding maar
  schoner). Op dezelfde plekken als met speer. Met de stokken en de fakkel blijft de looplus die van `REN_NIEUW.ns`, want hun ren
  loopt op dat ritme. Bakken: `tools/mkuki_ns_bak.py`. In frame 4 tot en met 9 zie je zijn rug: het amulet hangt dan achter het lijf.
- **Tempo**: de lus duurt even lang als die van 12 frames (`REN_KLEM.duur.sp` = 12/16). Raakt hij zijn speer kwijt onder het
  rennen, dan loopt de pas door op hetzelfde punt (`renLusLen`). Een voet komt neer op frame 1 en 9 (vanaf 0).
- **De speer** is los (`MK_LOS`): elke soort heeft een eigen ren-stand, `bron/<amirspeer|pf|sp|ar>_ren.png`, berekend uit de rechte
  tekening. Een nieuwe speersoort: voeg hem toe onderaan `SP` in `tools/mkuki_klem_bak.py`. Het stuk achter het lijf zit in `_sm.png`.
- **Bakken**: `tools/mkuki_klem_bak.py`, uit de schone lijven in `mkuki_spel/bron/ren_klem/lijf/` (de getekende speer is eruit, de
  verre vuist in frame 3, 11 en 12 komt van een buurframe). De kleuren zijn per kledingstuk gelijkgezet met de idle.
- **Nakijken**: `node tools/klemren_test.js` (waar hij aan is, elke speer en outfit, de lus in een level).
- **Geen overgang** van stilstaan naar rennen: Tom zag hem als GIF en vond het verschil te klein (27-12-2026). Hij rent iets lager dan de oude ren (ongeveer 20 px op 270), dat hoort bij de houding.

## Stand

Dit gaat over de ren in de sandbox en de oude testlevels, en over de looplus onder de stokken en de fakkel.

De nieuwe ren is de standaard in elk level en in de sandbox (`REN_NIEUW`, `renNieuwZet`, `renSprintZet`).
De oude ren zit er nog in: een level met `nieuweRen: false` rent de oude, en in de sandbox zet de knop
**Nieuwe ren** hem uit. Test 75 (New run) is het proefveld.

- **Zonder speer** (`karakters/amir/beweging/run/nieuw/ren_ns_1..12.png`): de Grok-ren "test4", gemaakt vanaf het
  basismodel (amir.png, image-to-image en daarna image-to-video "running in place, like on a treadmill"), met het
  gewone gezicht en minder voorover. Contour 0,6 eromheen zodat de rand bij de rest past.
- **Met speer** (`ren_sp_1..12.png`): een composiet. Lijf en benen van de nieuwe ren, de speerarm en de rechtopstaande
  speer uit de oude speer-ren (`run_sp`), geplakt op de tailleband, het doek achter het hoofd en de schacht onder de
  hand achter de benen (hij houdt hem rechts vast).
- **Tempo**: de lus volgt de snelheid (`tempo * fpsEl/12 * v/(pas*nowScale())`, `tempo` 1,5, `pas` 50), en elk frame
  heeft een eigen duur (`REN_NIEUW.duur`) omdat de pas van Grok ongelijk was (dat gaf een hapering in de benen).
- **Stokken** (Test 74): de guard-ren is een eigen set (`karakters/amir/stokken/rennen/`), zie `notities/stokken.md`.
  `stokBeeld` legt de 12 frames op de looplus; met de oude ren (8 frames) wordt hij uitgesmeerd.

## Om op terug te komen

- **De oude ren opruimen.** Is de nieuwe ren een tijd goed bevallen, haal dan de oude weg: `REN_NIEUW.oud`, de
  sandboxknop `sbrennieuw`, het veld `nieuweRen` en de oude frames in `beweging/run/` (en `klein/`, en het manifest).
  Kijk eerst of iets anders de oude frames nog gebruikt (multiplayer tekent de andere Amir met dezelfde sets).
- **De lijnen.** De Grok-frames zijn iets zachter dan het basismodel, ook met de contour. Valt het spelers op,
  dan kan een scherper startbeeld of een sterkere contour.
- **De speerarm is geplakt.** Bij een nieuwe ren met speer (of een andere wapenset) liever een echte pose dan weer een
  composiet; Grok houdt geen voorwerp vast in een rennende hand, dus dat blijft knip- en plakwerk.
- **Tempo en duur** zijn op het oog afgesteld (`tempo`, `pas`, `duur`); bij een andere loopsnelheid opnieuw kijken.

## Scripts (buiten de repo, in de sessie)

`bouw2.py` en `speer2.py` (de test4-ren), `arm2.py` (de speerarm-composiet: SH 2, dx -12, dy +5). De Animeer tool
"Amir ren speer" staat in het project (`claude/animeer_tool_amir_ren.md`).
