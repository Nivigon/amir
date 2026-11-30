# De poort in de leemmuur (The Raid)

Een eenvoudige dorpspoort van oude verweerde planken, met twee dwarsbalken die met touw zijn gesjord. Zelfde hout als
de deur van `hut_rond.png` (en de luiken en deuren van de stad), geen ijzer: een arm savannedorp, geen burcht. Vijf
standen, van heel tot kapot, voor een poort met levens. Daarboven een **latei**: de weergang van de muur loopt over de
poort door, zodat je over de poort loopt. Nagekeken in Test 97 (`bron/proef_test97.png`, `bron/proef_heel.jpg`,
`bron/proef_standen.jpg`).

## De weergang over de poort: `poort_latei.png`

Een dikke houten balk met daarop aangestampte aarde, net als de weergang van de muur: zelfde loopvlakte, zelfde
diepte (plat bovenvlak van y 74 tot 110 in muurcoördinaten, 0,14 Amir, minstens zo diep als de galerij), zelfde
kijkhoek. Je staat er met je voeten in het midden van het bovenvlak, op **y = 92**, net als op de muur. Over de
poort springen is ook genoeg; de latei maakt er een doorlopende weergang van. De latei hoort
bij de muur, niet bij de poort: hij blijft liggen als de poort kapot is.

- Maat 196 x 102.
- Plaats: **x = 197, y = 69** ten opzichte van de linkerbovenhoek van `muur_poort_l.png` (met `muur_poort_r` op 352
  px rechts daarvan). Hij steekt aan elke kant 15 px achter de pijlers.
- Onderkant van de balk: y = 171 in muurcoördinaten (1,55 Amir boven de grond).

## De standen van de poort

Alle vijf op **hetzelfde kader, 231 x 406**: over elkaar leggen en wisselen, niets verschuiven.

| bestand | wat |
| --- | --- |
| `poort_heel.png` | dicht en heel |
| `poort_schade1.png` | eerste klap: een plank gespleten van boven, een kop afgebroken, splinters, nog geen gat |
| `poort_schade2.png` | een plank halverwege doorgeslagen: een gat met rafelige randen, een touw los |
| `poort_schade3.png` | groot gat door de twee middelste planken, bovenste balk gebarsten en doorgezakt |
| `poort_kapot.png` | kapot: alleen de onderste balk met stompen, links een afgebroken plank aan zijn touw onder de latei |

De gaten zijn echt doorzichtig, je ziet erdoor wat achter de muur ligt. De kieren tussen de planken zijn donkere
schaduwlijnen (geen doorkijk).

- **Grondlijn**: y = 405, de onderste rij.
- Bovenkant van de hele poort: y = 2, dus **1,56 Amir** hoog, net onder de balk van de latei.
- De planken lopen van x = 32 tot 198 (166 px = precies de opening); de dwarsbalken steken een eindje uit.

## Plaatsen en tekenvolgorde

Ten opzichte van de linkerbovenhoek van `muur_poort_l.png` (`muur_poort_r` op x = 352):

1. `poort_latei.png` op (197, 69), **achter** de pijlers;
2. `muur_poort_l.png` en `muur_poort_r.png`;
3. de poort op **x = 180**, onderkant op de grond (y 572 van de muur, dus de poort op y = 166), **voor** de pijlers:
   de dwarsbalken vallen over de pijlerranden, zoals een poort tegen de buitenkant hangt.

Personages op de weergang staan op y 92, voor de latei, net als op de muur.

## Grok

Alle in Toms Grok, witte achtergrond. Elke schadestand is een bewerking van het ongeschonden origineel (geen edit op
edit), zodat kader en hout gelijk blijven.

- a76fe7d5-3ed1-42d9-9155-342bf59e13f6: eerste ontwerp in de opening tussen de pijlers (Grok maakte de opening te breed).
- **e2f0c6c1-4a96-4868-9e95-bffdcf689699**: de poort los, smal en hoog (heel).
- **d652d54f-9f3a-48a0-9b94-141613012af8**: schade 1.
- **1bd7c94b-9d4c-4b99-8b66-4b618e78009a**: schade 2.
- **64957804-0d57-40dc-b971-04085dea28a7**: schade 3.
- **bc2dc0b5-d756-41e2-b117-45efdb82f373**: kapot (de hangende plank is daarna omhoog geschoven tot onder de latei).
- **374adeed-b2fc-46aa-b330-8eec551e7fa0**: de latei, als edit van de muur met de poort ("the walking path continues
  straight across the opening"); alleen het middenstuk van de latei is gebruikt, kleur gelijkgetrokken met de weergang.

Bronnen en scripts in `bron/`: `poort_knip.py` (gelijktrekken op plankbreedte en grondlijn, kieren vullen, schalen),
`latei_knip.py`, `defringe.py` (haalt de lichte rand van het uitknippen weg; ook gedraaid op `muur_poort_l/r`).

## Nog te doen (Claude Code)

- Inbouwen: de latei als stuk weergang (zelfde loopvlakte als de muur), de poort met levens, wissel naar de volgende
  stand bij een klap, bij kapot een doorgang. Losse splinters en planken die wegvliegen zijn er nog niet.
  `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
