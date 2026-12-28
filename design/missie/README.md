# Mystery Mission: questvenster, zijmelding en voorwerpen

Gekozen door Tom op 28-12-2026. Volledige opdracht en alle besluiten: `notities/mystery-mission/overdracht.md`.
Ingebouwd in Joyembe: Test 1 (`MIS`, `notities/joyembe.md`), nog niet in Survival en Co-op.

| bestand | wat |
| --- | --- |
| `venster.webp` | leeg questvenster, 1152 x 1728, in de proef op 60% |
| `jeradi_rond.webp` | Jeradi voor in de slangenring (ligt OP het venster: het gat in de ring is dicht) |
| `portret_joyembe.webp` | inkttekening op wit, met `mix-blend-mode: multiply` op het perkament |
| `zegel.webp` | zwart zegel met de slang, stempelt na de laatste zin |
| `mystery_bag.webp` | de beloning, valt na het zegel in de bak |
| `melding.webp`, `knop.webp` | de zijmelding en de knop "I understand" (gebouwd uit het questvenster) |
| `envelop.webp` | de envelop die je koopt (de slang komt van de zak: die van Grok las als een letter S) |
| `questlog.webp` | het knopje voor het questlog, toets L |
| `schild_leer.png` | voorkant van het lederen schild van de lijfwachten; per stand vervormen volgens `notities/mystery-mission/schild_vervangen_script.md` |
| `missie_joyembe.json` | de tekst met per stuk de tijd in het geluid |
| `homemade-apple.woff2` | het handschrift van de naam (licentie ernaast); de rest is Bree Serif uit `design/fonts/` |
| `bron/` | de originele Grok-bestanden, met de hele Grok-ID in de naam |
| `proef/` | twee losse pagina's met maten, plekken en beweging. Open via een server, klik om opnieuw te beginnen (met geluid) |

Geluid: `sounds/jeradi/missie_joyembe.mp3` (25,2 s). De tekst in beeld is gewoon Engels, ook waar hij "de" zegt.

## Gedrag
1. Envelop kopen (20 goud), openen is accepteren. Het venster schuift van links in, het spel blijft zichtbaar.
2. Woorden lichten op met de stem, dan zegel, dan zak. Close mag altijd eerder: de stem stopt dan. Het "E Trade"-wolkje is weg zolang het venster open is.
3. Na Close schuift rechts de zijmelding in. Hij blijft tot "I understand" en vliegt dan naar het questlog-knopje, dat oplicht.
4. Na de kill toont het questlog dat je terug moet naar Jeradi voor de zak.

Het spel laadt deze beelden altijd groot (niet in `tools/gen-klein.py`). Na een nieuw beeld: `tools/gen-offline-manifest.py`.
