# Savanne vegetatie (goedgekeurd door Tom, 29-11-2026)

In het spel sinds 29-11-2026: `VEGW` en de PROPS met `veg` (zie notities/wegwijzers.md), proefstuk Test 102.

Alle platen zijn gemaakt met Grok Imagine in de stijl van de stijlsheet (Ishmul als maatstaf), wit gekeyd en zonder witte randjes.
Ze vervangen de oude savanneplanten. Hoogtes staan in Amir-hoogtes (`h` in PROPS), `sink` is hoeveel de voet in de grond zakt.

## Bewegende planten (wind, door Grok geanimeerd, niet door de engine gebogen)

Sinds 14-12-2026 staan ze in het spel stil: PROPS zonder `wind`, alleen het stille plaatje (geheugen en lag in The Raid,
zie `notities/besluiten.md`). De sheets blijven hier voor later.

Per plant vier sheets plus een stilstaand plaatje. Sheets: 8 kolommen, 12 fps, ping-pong lus.

| Soort | Bestanden | Frame (px) | h | sink | Frames kalm_r / kalm_l / sterk_r / sterk_l |
|---|---|---|---|---|---|
| Parasol-acacia | `acacia12_{kalm_r,kalm_l,sterk_r,sterk_l}.png`, still `acacia_still.png` | 1000x390 | 3.0 | 0.01 | 46 / 35 / 60 / 55 |
| Struik A | `struik12_A_*.png`, `struik12_A_still.png` | 480x298 | 1.711 | 0.03 | 48 / 34 / 39 / 48 |
| Struik B | `struik12_B_*` | 480x298 | 1.779 | 0.03 | 48 / 38 / 39 / 43 |
| Struik C | `struik12_C_*` | 480x298 | 1.71 | 0.03 | 39 / 45 / 39 / 46 |
| Gras A (warm) | `gras12w_A_*` | 480x298 | 1.07 | 0.02 | 94 / 58 / 54 / 38 |
| Gras B (warm) | `gras12w_B_*` | 480x298 | 1.059 | 0.033 | 86 / 58 / 46 / 50 |
| Gras C (warm) | `gras12w_C_*` | 480x298 | 1.22 | 0.008 | 86 / 58 / 58 / 42 |

Keuze van de sheet (zo getest in de proefscripts):
- `kalm_` bij gewoon weer, `sterk_` bij storm (`gust.weer`). Storm waait altijd naar links.
- `_r` of `_l` volgt de windrichting (`gust.dir`), omgedraaid als de plant gespiegeld (`flip`) staat.
- Wissel alleen van sheet als de lus rond is (frame 0), anders springt de plant.
- Rustframe van alle sheets is gelijk (geregistreerd op `kalm_r`), dus wisselen sluit naadloos aan.

## Stilstaande bomen (nog zonder wind)

| Boom | Bestand | h |
|---|---|---|
| Hoge acacia | `acacia_hoog.png` (scherpe versie, 03-12-2026, bron in `bron/plaat_grok_613d3d39-a8a6-4fb1-af9a-bdafdf719ddb.webp`, https://grok.com/imagine/post/613d3d39-a8a6-4fb1-af9a-bdafdf719ddb) | 3.4 |
| Scheve acacia | `acacia_scheef.png` (scherpe versie, 03-12-2026, bron in `bron/plaat_grok_8d83fc6c-61fc-4350-b8cb-4520ef1fc089.webp`, https://grok.com/imagine/post/8d83fc6c-61fc-4350-b8cb-4520ef1fc089) | 2.8 |
| Jonge acacia | `acacia_jong.png` (scherpe versie, 03-12-2026, bron in `bron/plaat_grok_98704235-195f-409e-b3f9-58a746d93648.webp`, https://grok.com/imagine/post/98704235-195f-409e-b3f9-58a746d93648) | 2.0 |
| Grote baobab | `baobab_groot.png` | 2.6 |
| Kale baobab | `baobab_kaal.png` | 2.3 |
| Hoge dode boom | `dood_hoog.png` | 3.0 |
| Dode stomp | `dood_stomp.png` | 1.8 |
| Brede dode boom (veel takken, als in de Waterhole) | `dood_breed.png` | 3.3 |

Allemaal `sink: 0.01`. Wind voor deze bomen kan later met Grok, net als bij de parasol-acacia.

## Grasvloer (variatie op de kleigrond)

`design/savanne/grond/grond_gras.png` is een variatietegel op `grond.png` (zelfde maat 1572x335, zelfde voorkant en ondervloer).
Alleen het loopvlak heeft kort licht strogras met hier en daar groen, en het loopt aan beide kanten rafelig uit in kale klei,
dus hij sluit naadloos aan op de gewone tegel. Gebruik: de gewone kleigrond blijft de basis, de grastegel ligt er af en toe tussen
(een per drie tegels, vast patroon per level zodat het niet verspringt: `SG_GRAS`, `sgTegel`).

## Wat niet meer gebruikt wordt

- De oude savanneplanten die niet in deze stijl passen gaan weg (Tom, 29-11).
- Niet gekozen en dus niet in deze map: de koele grasversie `gras12_*`, losse plukjes, de eerste brede dode boom, de eerste baobabs.
- Losse graspolletjes rond boomvoeten voelden erop geplakt; als er gras rond een voet moet, laat Grok het in de boom zelf schilderen.
