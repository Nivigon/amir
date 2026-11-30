# De bandietentent (The Raid, Co-op Survival)

De tent van het bandietenkamp. Het ontwerp bestond al: de tent uit The Waterhole (Grok e989e8f6, in de repo als
`design/savanne/takel/bron/tent.png`). Die kwam niet door de stijlcheck van de stijlsheet (donkere inktlijnen, veel
fijn detail in banen en touwen, eigen grond met gras eraan) en had geen dichte versie. Daarom opnieuw geschilderd:
zelfde vorm (punt met middenpaal, zijpalen, scheerlijnen, gescheurd rood vaantje), in de stijl van de savannehutten
en in de kleuren van de bandiet (indigo met wat rood), zonder grond.

## Schaal en lijnen

- **259 px per Amir**, dezelfde schaal als de hutten en de leemmuur.
- **Grondlijn**: de onderste rij van het plaatje (onderkant doek en de voet van de scheerlijnen).
- De ingang loopt van de grond tot net onder de rode band: **1,25 Amir** hoog, zodat een bandiet eruit kan stappen.

| bestand | maat (b x h) | grondlijn y | bovenkant ingang y |
| --- | --- | --- | --- |
| `tent_dicht.png` | 1197 x 722 | 721 | 397 |
| `tent_open.png` | nog niet binnen, zie hieronder | | |

De tent is 4,6 Amir breed en 2,8 Amir hoog (tot de top van het vaantje). Het midden van de ingang ligt op x 590.

## Grok

- **243c8b2a-0de0-46ae-9702-55642d86fd1f**: tent dicht. Bewerking van `tent_bron.jpg` (e989e8f6) met `hut_rond.png`
  als stijlreferentie en het idle-frame van de bandiet voor de kleuren. Bron: `bron/tent_dicht_grok_243c8b2a.jpg`.
- **56e9b2c7-5896-4190-ab4c-ab6e85bdfd1e**: tent open, bewerking van 243c8b2a (alleen de flappen opzij gebonden, een
  donkere ingang). Dezelfde tent op hetzelfde kader. Nog op te halen en uit te knippen met
  `python3 bron/tent_knip.py <bron> tent_open.png <bovenkant ingang> <grondlijn>` (in de bron van 243c8b2a: 488 en 875).
  Let op: de open plaat is 2096 breed, de dichte 2080; lijn ze uit op grondlijn en het midden van de ingang.

## Nog te doen (Claude Code)

- Als prop inbouwen, de open stand als wissel zodra een bandiet eruit komt. `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
