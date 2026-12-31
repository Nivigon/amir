# De werkplek van Bibi Shani

Status (20-12-2026): ingebouwd, opstelling 1 ("werken in het licht"). Tom koos uit drie mockups in haar echte kamer
(Co-op Ishmul): 1 werken in het licht, 2 het vuur als hart (kookpot in het midden, een lage bank onder haar planken),
3 bijna niets (geen tafel). De andere varianten van elk spul blijven in `design/shani/werkplek/` voor later.

**Sinds 31-12-2026** staat deze werkplek niet meer in haar kamers: de winkels met diepte (notities/kamers.md) hebben hun eigen inrichting. De code
(`SHANI_WERK`) werkt nog in de sandbox en in The Clay City.

## Wat Tom wil

- In haar kamer (de oude kamer, zie `notities/shani.md`, "Haar huis") stonden alleen de gewone winkelplanken; rechts,
  tussen de plek waar zij staat en de deur, was een lege helft. De werkplek geeft die helft een doel.
- **Niet overdreven:** rustig, een paar dingen, geen rommel.
- Er komt een animatie waarin ze dingen pakt en wegzet: de spullen zijn losse plaatjes, niet in een plaat gebakken.
- Vlammen, rook en stoom doet de engine, niet het plaatje (er zit alleen een kleine gloed in het kookpotje).

## Het verhaal van opstelling 1

Ze werkt waar het licht valt. Links de voorraad (haar planken, ook de plank waar ze in de plankvariatie een potje van
pakt), rechts het werk: de tafel onder de raamplank met de vijzel in de lichtbaan en twee potjes, de mand met wortels
eronder (ze is vanochtend gaan plukken), aan de onderkant van de raamplank drogen drie bosjes kruiden, en bij de deur
pruttelt een kookpotje: de eerste geur als je binnenkomt.

## Zo is het ingebouwd

Code: het blok `// ---- de werkplek van Bibi Shani` na `shaniDeurTeken`.

- `SHANI_WERK`: de opstelling. `anker` is het midden van de tafel vanaf de linkerkant van haar kamer (wereld, 880); elk
  spul heeft `dx` vanaf het anker (wereld) en `B`, zijn breedte in Amir. `op` staat op het tafelblad (`blad`: zo ver
  onder de bovenkant van de tafelplaat ligt het blad), `hang` hangt aan een touwtje onder de raamplank (de plank met
  `plank.seed` 1933, `plank.onder` de dikte van de plank), `pot` is het kookpotje met gloed en damp, `schaduw` een
  slagschaduw (`zonEllips`).
- `shaniWerkTeken` tekent op de laag van `winkelVoor` (na de vloerstrook, voor Bibi Shani, de teamgenoten en Amir).
  Verzet je de raamplank in `MP_ISHMUL_LEVEL` (haar kamer, `planken`, seed 1933), dan gaan de bosjes mee; zonder die plank hangen ze er niet.
- **Op een eigen klok** (`performance.now`, ook als het spel even hapert): de bosjes wiegen om hun haak (`wieg`,
  1,4 graden, elk bosje een eigen periode en fase), de gloed onder het potje flakkert (`gloed`, twee sinussen), en de damp
  is een rij pufjes met elk een eigen fase die opstijgen, uitdijen en in- en uitfaden (`stoom`). Geen `ctx.filter`: de
  doffere kleur zit in de plaatjes.
- Laden: `shaniWerkLaad` bij het laden van een level met haar kamer (`shaniLaadLevel`), dus de laadpoort wacht erop.
- **Sandbox:** de knop **Shani: workbench** in de rij Bibi Shani zet de werkplek rechts naast haar (`shani.sbWerk`,
  `SHANI_WERK.sb.dx`) met een eigen raamplank erboven (dezelfde seed); nog een klik, Weg of een ander level: weg.
- **Testen:** `node tools/shani_werkplek_test.js [map]` (de sandboxknop, en in Co-op Ishmul de kamer: geladen met het
  level, de tafel tussen haar en de paal, het kookpotje voor de deur, en hij wordt echt getekend; met een map twee schermafdrukken).

## De spullen

Alle bestanden in `design/shani/werkplek/`, de Grok-originelen in `bron/` met de Grok-ID voluit in de naam (de ID's ook in
`notities/licentielog.md`). Van elk item drie varianten; in het spel:

| spul | plaatje (spel/) | in het spel |
| --- | --- | --- |
| werktafel | `werktafel_c` (touwbinding) | 1,15 Amir breed, onder de raamplank |
| vijzel | `vijzel_c` (hout met kerfband) | 0,21 Amir, op de tafel in de lichtbaan |
| potjes | `potje_kurk`, `potje_doek` | 0,16 en 0,11 Amir, op de tafel |
| mand | `mand_wortels` | 0,40 Amir, onder de tafel |
| kruidenbosjes | `kruidenbos_groen`, `kruidenbos_bessen` (gespiegeld), `kruidenbos_oker` | 0,19 Amir, aan een touwtje onder de raamplank |
| kookpotje | `kookpot_a` | 0,27 Amir, bij de deur in het licht van het raam |

Niet gebruikt (voor later of een andere plek): `werktafel_a` (laag, een bank), `werktafel_b` (hoog), `vijzel_a`,
`vijzel_b` (steen), `kookpot_b`, `kookpot_c`, `potje_plat`, `mand_laag`, `mand_plat` (te veel van bovenaf gezien).

- **Uitknippen:** `tools/shani_werkplek_knip.py` (wit weg, ook de gaten tussen de tafelpoten). Bekende resten: bij
  `werktafel_b` een klein schaduwrestje bij de linkervoet; bij `potje_kurk` is het kleine lusje van het kralenkoord van
  binnen nog wit (op speelmaat niet te zien).
- **Speelversies:** `python3 tools/shani_werkplek_spel.py` maakt `design/shani/werkplek/spel/` uit de uitgeknipte
  spullen: het stijlfilter van de kar (Kuwahara, straal 4) tegen de fijne nerf en het fijne vlechtwerk, iets doffer zoals
  Shani zelf (verzadiging 0,85, contrast 0,92, helderheid 0,92) en verkleind tot ongeveer twee keer de maat op 1920
  breed. Een ander spul in de opstelling: zet het in `BREED` in dat script en in `SHANI_WERK.spul`. De map staat niet in
  de lijst van `gen-klein.py` (de plaatjes zijn al klein); na een wijziging `python3 tools/gen-offline-manifest.py`.

## Grok

Gemaakt door Claude in Toms Grok (20-12-2026), skill grok-environment-asset. Referenties: de houten meubels uit de
winkelkamer (`design/stad/binnen/toonbank.png`, `spul_kist.png`, `plank.png`), `items/shani/kalebas_beter.png`,
`items/potions/hppotion.png`, voor de kijkhoek van het tafelblad `design/stad/galerij.png`, voor het blad
`design/stad/waterhof/bron/ref/ref_acacia.png`. Alle ID's: `notities/licentielog.md`.
