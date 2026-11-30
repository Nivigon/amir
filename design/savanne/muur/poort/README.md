# De poort in de leemmuur (The Raid)

Een eenvoudige dorpspoort van oude verweerde planken, met twee dwarsbalken die met touw zijn gesjord. Zelfde hout als
de deur van `hut_rond.png` (en de luiken en deuren van de stad), geen ijzer: een arm savannedorp, geen burcht. Vijf
standen, van heel tot kapot, voor een poort met levens. Boven de poort, tussen de pijlers, is niets (geen latei, geen
balk, op verzoek van Tom): over de poort spring je van de ene weergang naar de andere. Nagekeken in Test 97
(`../bron/proef_test97.png`) en naast Amir (`bron/proef_heel.jpg` en `bron/proef_kapot.jpg`).

## De standen van de poort

Alle vijf op **hetzelfde kader, 231 x 450**: over elkaar leggen en wisselen, niets verschuiven.

| bestand | wat |
| --- | --- |
| `poort_heel.png` | dicht en heel |
| `poort_schade1.png` | eerste klap: een plank gespleten van boven, een kop afgebroken, splinters, nog geen gat |
| `poort_schade2.png` | een plank halverwege doorgeslagen: een gat met rafelige randen, een touw los |
| `poort_schade3.png` | groot gat door de twee middelste planken, bovenste balk gebarsten en doorgezakt |
| `poort_kapot.png` | kapot: alleen de onderste balk met stompen, links een afgebroken plank die met zijn touw aan de balkkop van de linkerpijler hangt |

De gaten zijn echt doorzichtig, je ziet erdoor wat achter de muur ligt. De kieren tussen de planken zijn donkere
schaduwlijnen (geen doorkijk).

- **Grondlijn**: y = 449, de onderste rij.
- Bovenkant van de hele poort: y = 45, dus **1,56 Amir** hoog. De bovenste 44 rijen zijn leeg, behalve bij
  `poort_kapot.png`: daar hangt de afgebroken plank aan de balkkop van de pijler.
- De planken lopen van x = 32 tot 198 (166 px = precies de opening); de dwarsbalken steken een eindje uit.

## Plaatsen en tekenvolgorde

Ten opzichte van de linkerbovenhoek van `muur_poort_l.png` (`muur_poort_r` op x = 352):

1. `muur_poort_l.png` en `muur_poort_r.png`;
2. de poort op **x = 180**, onderkant op de grond (y 601 van de muur, dus de poort op y = 152), **voor** de pijlers:
   de dwarsbalken vallen over de pijlerranden, zoals een poort tegen de buitenkant hangt.

De loopvlakte van de muur ligt op y 106, 0,35 Amir boven de bovenkant van de poort.

## Grok

Alle in Toms Grok, witte achtergrond. Elke schadestand is een bewerking van het ongeschonden origineel (geen edit op
edit), zodat kader en hout gelijk blijven.

- a76fe7d5-3ed1-42d9-9155-342bf59e13f6: eerste ontwerp in de opening tussen de pijlers (Grok maakte de opening te breed).
- **e2f0c6c1-4a96-4868-9e95-bffdcf689699**: de poort los, smal en hoog (heel).
- **d652d54f-9f3a-48a0-9b94-141613012af8**: schade 1.
- **1bd7c94b-9d4c-4b99-8b66-4b618e78009a**: schade 2.
- **64957804-0d57-40dc-b971-04085dea28a7**: schade 3.
- **bc2dc0b5-d756-41e2-b117-45efdb82f373**: kapot (de hangende plank is daarna 44 px omhoog geschoven, aan de balkkop van de pijler).

Bronnen en scripts in `bron/`: `poort_knip.py` (gelijktrekken op plankbreedte en grondlijn, kieren vullen, schalen; daarna 44 px leeg erboven
gezet voor de hangende plank), `defringe.py` (haalt de lichte rand van het uitknippen weg; ook gedraaid op `muur_poort_l/r`).

## Nog te doen (Claude Code)

- Inbouwen: de poort met levens, wissel naar de volgende
  stand bij een klap, bij kapot een doorgang. Losse splinters en planken die wegvliegen zijn er nog niet.
  `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
