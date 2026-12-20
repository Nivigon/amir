# De werkplek van Bibi Shani (spullen klaar, nog niet gebouwd)

Status (20-12-2026): de spullen staan klaar als losse PNG's, er is nog niets ingebouwd. Opdracht voor de volgende
sessie: **maak een paar voorstellen voor haar werkplek** (Tom kiest).

## Wat Tom wil

- In haar kamer (`SHANI.huis.kamer`, zie `notities/shani.md`, "Haar huis") staan nu alleen de gewone winkelplanken.
  Rechts, tussen de houten paal en de deur, is een lege plek. Daar komt een eenvoudige werkplek, zodat de kamer van
  haar wordt.
- **Niet overdreven:** rustig, een paar dingen, geen rommel.
- Er komt een animatie waarin ze dingen pakt en wegzet: de spullen moeten los blijven, niet in een plaat gebakken.
- Vlammen, rook en stoom bij het kookpotje doet de engine, niet het plaatje (er zit alleen een kleine gloed in).

## De spullen

Alle bestanden in `design/shani/werkplek/`, de Grok-originelen in `bron/` met de Grok-ID voluit in de naam.
Van elk item drie varianten; **Tom heeft nog niet gekozen**, dus laat in de voorstellen verschillende combinaties zien.

| item | varianten (PNG) | maat in het spel (Amir 222 px, Shani 265 px op 1920x1080) |
| --- | --- | --- |
| werktafel | `werktafel_a` (laag, eerder een bank), `werktafel_b` (hoog), `werktafel_c` (touwbinding, ruwer) | breedte ongeveer 1,2 Amir (~266 px), blad op Shanis heup; het blad is een smal bovenvlak om spullen op te zetten |
| vijzel | `vijzel_a` (hout), `vijzel_b` (steen), `vijzel_c` (hout met kerfband) | handformaat, ~35 tot 45 px hoog, op de tafel |
| kookpotje | `kookpot_a`, `kookpot_b`, `kookpot_c` (op drie stenen, gloeiende kooltjes) | tot ongeveer Amirs knie, ~65 px hoog, op de grond |
| potjes | `potje_kurk`, `potje_doek`, `potje_plat` | handformaat, ~30 tot 50 px; Tom wil er twee |
| kruidenbosjes | `kruidenbos_groen`, `kruidenbos_oker`, `kruidenbos_bessen` | ~70 tot 80 px lang, aan de balk van de paal; er zit **geen ophanglusje** aan, de stelen steken boven het touw uit: teken een kort touwtje naar de balk in code |
| mand | `mand_laag`, `mand_wortels`, `mand_plat` | ~90 px breed, op de grond of onder de tafel; `mand_plat` is te veel van bovenaf gezien |

## Let op bij het bouwen

- **Stijl:** de spullen zijn wat fotoachtiger dan Ishmul (fijne houtnerf, fijn vlechtwerk). Overweeg het stijlfilter van
  de kar (`tools/kar_stijlfilter.py`, Kuwahara) en de nabewerking van Shani zelf (dof maken: verzadiging iets omlaag,
  hoge lichten dempen, zie `notities/shani.md`) zodat ze bij haar en de planken passen. Beoordeel in een echte
  schermafdruk van de kamer, niet los.
- **Uitknippen:** `tools/shani_werkplek_knip.py` (wit weg, ook de gaten tussen de tafelpoten). Bekende resten: bij
  `werktafel_b` een klein schaduwrestje bij de linkervoet; bij `potje_kurk` is het kleine lusje van het kralenkoord van
  binnen nog wit.
- Na inbouwen: `python3 tools/gen-klein.py` en `python3 tools/gen-offline-manifest.py`.
- Proefbeeld van een mogelijke opstelling (nagetekende kamer, geen echte): in het claude.ai-project
  `claude/shani_werkplek_items.md`.

## Grok

Gemaakt door Claude in Toms Grok (20-12-2026), skill grok-environment-asset. Referenties: de houten meubels uit de
winkelkamer (`design/stad/binnen/toonbank.png`, `spul_kist.png`, `plank.png`), `items/shani/kalebas_beter.png`,
`items/potions/hppotion.png`, voor de kijkhoek van het tafelblad `design/stad/galerij.png`, voor het blad
`design/stad/waterhof/bron/ref/ref_acacia.png`. Alle ID's: `notities/licentielog.md`.
