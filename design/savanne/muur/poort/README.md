# De poort in de leemmuur (The Raid)

Een eenvoudige dorpspoort van oude verweerde planken, met twee dwarsbalken die met touw zijn gesjord. Zelfde hout als
de deur van `hut_rond.png` (en de luiken en deuren van de stad), geen ijzer: een arm savannedorp, geen burcht. De poort
heeft vijf standen, van heel tot kapot, voor een poort met levens. Nagekeken in Test 97 tussen de poortpijlers van de
muur (`bron/proef_test97.png`, `bron/proef_heel.jpg`).

## De standen

Alle vijf op **hetzelfde kader, 252 x 445**: over elkaar leggen en wisselen, niets verschuiven.

| bestand | wat |
| --- | --- |
| `poort_heel.png` | dicht en heel |
| `poort_schade1.png` | eerste klap: een plank gespleten van boven, een kop afgebroken, splinters, nog geen gat |
| `poort_schade2.png` | een plank halverwege doorgeslagen: een gat met rafelige randen, een touw los |
| `poort_schade3.png` | groot gat door de twee middelste planken, bovenste balk gebarsten en doorgezakt |
| `poort_kapot.png` | kapot: alleen de onderste balk met stompen, links een afgebroken plank die nog aan zijn touw hangt |

De gaten zijn echt doorzichtig, je ziet erdoor wat achter de muur ligt. De kieren tussen de planken zijn donkere
schaduwlijnen (geen doorkijk).

## Maten (259 px per Amir, net als de muur)

- **Grondlijn**: y = 444, de onderste rij.
- Bovenkant van de hele poort: y = 2, dus **1,71 Amir** hoog, net onder de weergang van de muur (1,8 Amir).
- De planken lopen van x = 35 tot 217 (182 px); de dwarsbalken steken uit tot x 17 en 235.

## Plaatsen tussen de pijlers

Met de poortstukken van de muur (`../muur_poort_l.png` en `../muur_poort_r.png`, zie `../README.md`), `muur_poort_r` op
352 px rechts van `muur_poort_l`:

- linkerkant van de poort op **169 px rechts van de linkerkant van `muur_poort_l`**, onderkant op de grond;
- teken de poort **voor** de pijlers: de dwarsbalken vallen dan over de pijlerranden, zoals een poort tegen de
  buitenkant hangt, en de hangende plank van de kapotte stand blijft zichtbaar.

## Grok

Alle in Toms Grok, witte achtergrond. Elke schadestand is een bewerking van het ongeschonden origineel (geen edit op
edit), zodat kader en hout gelijk blijven.

- a76fe7d5-3ed1-42d9-9155-342bf59e13f6: eerste ontwerp in de opening tussen de pijlers (Grok maakte de opening te breed).
- **e2f0c6c1-4a96-4868-9e95-bffdcf689699**: de poort los, smal en hoog (heel).
- **d652d54f-9f3a-48a0-9b94-141613012af8**: schade 1.
- **1bd7c94b-9d4c-4b99-8b66-4b618e78009a**: schade 2.
- **64957804-0d57-40dc-b971-04085dea28a7**: schade 3.
- **bc2dc0b5-d756-41e2-b117-45efdb82f373**: kapot.

Bronnen in `bron/` (uitsnede van het origineel van 880 x 2240 op halve grootte). Grok tekende de standen 3 en kapot iets
breder en de standen 1 en 2 iets langer; `bron/poort_knip.py` trekt ze gelijk op de breedte van de planken en de
grondlijn, vult de kieren en schaalt naar het spel.

## Nog te doen (Claude Code)

- Inbouwen in de muur: levens per stand, wissel naar de volgende stand bij een klap, bij kapot een doorgang.
  Losse splinters en planken die wegvliegen zijn er nog niet (eventueel apart in Grok). `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
