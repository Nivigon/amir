# Drukte: veel vijanden tegelijk

Code: `DRUKTE`, `drukteStap`, `drukSober`, `drukEllips`, `LIJK_PLAFOND`, `lijkPlafondStap`, `lijkHeeftFunctie`.
Proeven: `tools/drukte_test.js` (werkt het), `tools/drukte_meet.js` (wat kost het).

## Waarom

Gemeten in headless Chromium zonder grafische kaart (1280x720, Test 104, godMode): de logica van veertig bandieten
kost minder dan een milliseconde, het tekenen niet. Per vijand gaan er tekenstappen naar zijn silhouetschaduw
(`drawAmirSchaduw` en `fakkelSchaduw`: een omgevingsschaduw en een zonneschaduw) en naar het licht op hem (`persLicht`,
per lichtbron een laag met `'lighter'`). De halve sprites schelen bijna niets: het is het aantal stappen, niet de pixels.

## De drukte-modus

`drukteStap` draait elk beeld vlak voor de vijanden getekend worden (bij "the snakes" in de tekenlus) en telt de levende
vijanden in beeld, alle soorten (de lijsten uit `drukLijsten`, plus de baviaan, Brutus en Murghtaan). Vanaf
`DRUKTE.vanaf` (12) is het druk; rustig pas weer onder `vanaf - naloop` en dan nog `naloopT` seconden.

Een vijand wordt sober getekend (`drukSober(wx)`) als het druk is, of als hij verder dan `DRUKTE.ver` (4 Amir-hoogtes) van
de dichtstbijzijnde levende Amir staat (in Co-op ook de andere Amirs, `pvp.anders`). Sober: geen `persLicht`, en in plaats
van het silhouet een platte ellips onder zijn voeten (`drukEllips`, de kleur en sterkte van de lijkschaduw, `#1d140f`
op 0,24). Wie er al alleen een ellips had (schildbandiet, zweepman, de rest) merkt niets behalve het licht.

Waar het geldt: de bandiet (silhouet en licht), en de schildbandiet (licht, laag voor laag).
De eindbazen (de baviaan, Brutus, Reinier, Murghtaan) houden altijd alles; ze tellen wel mee. De andere Amir in Co-op
krijgt geen licht, wel zijn silhouetschaduw, en bij drukte de ellips van mijn Amir (`pvpSchaduwen`, zie `notities/schaduw-amir.md`). Amir zelf wordt op verzoek van de opdrachtgever (02-12-2026) ook sober als
het druk is (of met `'altijd'`), niet op afstand (`drukAmirSober`): geen licht, en een ellips in plaats van zijn
silhouetschaduwen en die van een fakkel, donkerder en breder dan bij een vijand (`DRUKTE.amirHalf`, `amirAlfa`), zodat
hij niet zweeft. Zijn schaduw in de lichtvlek van een raam (`binnenBundelSchaduw`) blijft.
Elke speler beslist zelf op wat hij in beeld heeft, dus host, gast en Duel werken hetzelfde.

Keuze: `drukteModus` `'auto'` (standaard), `'altijd'` of `'uit'` (het oude beeld), in Settings, Designer, Technical
(`#dmode`) en in de sandbox onder Beeld (knoppen met `data-drukte`), bewaard onder `amir.drukte`. Alleen voor de designer: een speler
heeft altijd Auto, ook met een oude bewaarde keuze (`drukteLaad`). De F9-meter heeft een regel `crowd`.

## Lijken

Een lijk krijgt nooit licht of een silhouet: de bandiet die neervalt (nog niet `klaar`) krijgt de staande ellips, het
liggende lijk zijn bestaande ellips over zijn lengte.

Het plafond: hooguit `LIJK_PLAFOND.max` (8) lijken in beeld, alle soorten uit `MPC_LIJSTEN`. Ligt er meer, dan gaat het
oudste weg (`lijkSinds`, het beeld waarin het voor het eerst als lijk gezien is): een bandiet vervaagt zoals na de lage
zwaai (`veeg`, met een wolkje), de rest gaat uit zijn lijst met het wolkje van Co-op (`mpcLijkWolk`). Een schildbandiet
die zo weggaat zet in Test 50 de volgende klaar (`exeHerhaalNodig`).

Een lijk met een functie telt niet mee en gaat nooit vanzelf weg (`lijkHeeftFunctie`): al aan het wegvegen (`veeg`),
stilgezet in de sandbox (`vrij`), in een regie (`exeVries`, `sneakRegie`, `kooiVriesS`), de schildbandiet tot zijn
executie voorbij is en de speer los ligt, de kruisboog met de speer in zijn borst (`speer`), de sluipdood die nog loopt (`snk`), een lijk dat nog valt (`klaar === false`, `gjVal`,
`kooiVal`) en het bloed dat nog spuit. De lage zwaai blijft werken op elk lijk dat er nog ligt. Niets anders hangt aan
een lijk: Pathfinder, kopgeld, multikill en de killdoelen tellen bij het sterven, verstopte zegels hangen aan het zand.

In Co-op beslist de host (`lijkPlafondStap` draait niet bij een gast) en de gast volgt zijn lijst, net als bij
`MPC.lijkWeg`, dat blijft gelden.

## Metingen

`node tools/drukte_meet.js` (gemiddelde tijd in de lus, met een flush van het doek erachter; ruis zo'n 3 tot 5 ms):

| vijanden | uit | auto | altijd |
| --- | --- | --- | --- |
| 0 | 21 ms | 19 ms | 21 ms |
| 10 bandieten | 35 ms | 27 ms | 30 ms |
| 20 bandieten | 40 ms | 33 ms | 32 ms |
| 40 bandieten | 52 ms | 40 ms | 39 ms |
| 40 bandieten + 20 lijken | 60 ms | 45 ms | 36 ms |
| 40 gemengd (bandiet, schildbandiet, goudaapje; gemeten voor het goudaapje weg was, nu meet `--mix` bandiet en schildbandiet) | 58 ms | 47 ms | 43 ms |

Bij 40 bandieten is dat zo'n 12 ms per beeld minder, en met de lijken erbij 15 ms (het plafond haalt er twaalf weg en de
rest krijgt geen licht meer). Wat overblijft is het lijf zelf: zonder de bandiet te tekenen was het 14 ms.
