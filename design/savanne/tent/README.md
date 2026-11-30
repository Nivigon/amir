# De bandietentent (The Raid, Co-op Survival)

De tent van het bandietenkamp. Het ontwerp bestond al: de tent uit The Waterhole (Grok e989e8f6, in de repo als
`design/savanne/takel/bron/tent.png`). Die kwam niet door de stijlcheck van de stijlsheet (donkere inktlijnen, veel
fijn detail in banen en touwen, eigen grond met gras eraan) en had geen dichte versie. Daarom opnieuw geschilderd:
zelfde vorm (punt met middenpaal, zijpalen, scheerlijnen, gescheurd rood vaantje), rustiger, in de kleuren van de
bandiet (indigo met wat rood), zonder grond.

## Schaal en lijnen

- **259 px per Amir**, dezelfde schaal als de hutten en de leemmuur.
- Beide standen staan op **hetzelfde kader** (1217 x 722): over elkaar leggen en wisselen, niets verschuiven.
- **Grondlijn**: y = 721, de onderste rij (onderkant doek en de voet van de scheerlijnen).
- **Middenpaal** (en het midden van de ingang): x = 597.
- De ingang loopt van de grond tot net onder de rode band (y ongeveer 397): **1,25 Amir** hoog, zodat een bandiet
  eruit kan stappen. In `tent_open.png` is hij donker en zo'n 0,9 Amir breed onderaan.
- De tent is 4,7 Amir breed en 2,8 Amir hoog (tot de top van het vaantje).

| bestand | maat (b x h) | wat |
| --- | --- | --- |
| `tent_dicht.png` | 1217 x 722 | flappen dicht, met een houten knevel in het midden |
| `tent_open.png` | 1217 x 722 | flappen opzij gebonden aan de palen, donkere ingang |

## Grok

- **243c8b2a-0de0-46ae-9702-55642d86fd1f**: tent dicht. Bewerking van `tent_bron.jpg` (e989e8f6) met `hut_rond.png`
  als stijlreferentie en het idle-frame van de bandiet voor de kleuren. Bron: `bron/tent_dicht_grok_243c8b2a.jpg`.
- **56e9b2c7-5896-4190-ab4c-ab6e85bdfd1e**: tent open, bewerking van 243c8b2a (alleen de flappen). Bron:
  `bron/tent_open_grok_56e9b2c7.jpg`.

Uitgeknipt met `bron/tent_knip.py <bron> <uit> <bovenkant ingang> <grondlijn>`; daarna losse spikkels weg en beide op
de middenpaal en de grondlijn uitgelijnd.

## Nog te doen (Claude Code)

- Als prop inbouwen, de open stand als wissel zodra een bandiet eruit komt. `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
