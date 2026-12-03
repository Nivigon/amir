# De bandietentent (The Raid, Co-op Survival)

De tent van het bandietenkamp. Het ontwerp kwam uit The Waterhole (Grok e989e8f6, in de repo als
`design/savanne/takel/bron/tent.png`) en is twee keer opnieuw geschilderd. De tweede keer (op verzoek van Tom: de
eerste was te nieuw en te strak, een toernooitent met felle banen) met `hut_rond.png` als stijlreferentie: verbleekt,
stoffig indigo doek in ongelijke banen, verstelde lappen in roest en huid, een gerafelde zoom vol rood stof, ruwe
grijze palen en slappe touwen. Een arm bandietenkamp. Zelfde vorm: punt met middenpaal, zijpalen, scheerlijnen,
gescheurd rood vaantje. Vergelijking oud en nieuw: `bron/proef_vergelijk.jpg`.

## Schaal en lijnen

- **259 px per Amir**, dezelfde schaal als de hutten en de leemmuur.
- Beide standen staan op **hetzelfde kader** (1171 x 714): over elkaar leggen en wisselen, niets verschuiven.
- **Grondlijn**: y = 713, de onderste rij (onderkant doek en de voet van de scheerlijnen).
- **Middenpaal** (en het midden van de ingang): x = 576.
- De ingang loopt van de grond tot net onder de rode band (y ongeveer 389): **1,25 Amir** hoog, zodat een bandiet
  eruit kan stappen. In `tent_open.png` is hij donker en zo'n 0,6 Amir breed onderaan.
- De tent is 4,7 Amir breed en 2,8 Amir hoog (tot de top van het vaantje).

| bestand | maat (b x h) | wat |
| --- | --- | --- |
| `tent_dicht.png` | 1171 x 714 | flappen dicht, met een houten knevel in het midden |
| `tent_open.png` | 1171 x 714 | flappen opzij gebonden met een touw, donkere ingang |

## Grok

- **ad737a89-3ba1-43d2-97ac-a226f5e8c6d0**: tent dicht. Bewerking van de vorige tent (243c8b2a) met `hut_rond.png` als
  stijlreferentie. Bron: `bron/tent_dicht_grok_ad737a89.jpg`.
- **42c9059b-6c05-4fcb-9a35-e3ef8f9bd800**: tent open, bewerking van ad737a89 (alleen de flappen). Bron:
  `bron/tent_open_grok_42c9059b.jpg`.
- Vervangen: 243c8b2a (dicht) en 56e9b2c7 (open), te strak en te nieuw.

Uitgeknipt met `bron/tent_knip2.py bron/tent_knip.py` (witte achtergrond weg, beide op dezelfde uitsnede, schaal zo dat
de ingang 1,25 Amir hoog is; de stofrand onder de zoom valt onder de grondlijn weg).

## Twee tenten als decor (3-12-2026)

Op verzoek van Tom twee extra tenten in dezelfde stijl, op dezelfde schaal (bron x 0,7227, zoals de grote tent),
uitgeknipt met `bron/tent_knip.py`. Losse stukken voor `level.raid`, te gebruiken waar nodig (sandbox: Tent B, Small tent).

| bestand | maat (b x h) | grondlijn | stuk | Grok |
| --- | --- | --- | --- | --- |
| `tent_groot.png` | 946 x 704 | y 703 | `tentgroot` | 222860e9-508b-432c-8c86-3579f711fc98: kleinere ronde tent, ingang links van de middenpaal |
| `tent_smal.png` | 905 x 724 | y 723 | `tentsmal` | 32b10968-f9b0-431e-a8d5-498bf10c5439: smalle eenpersoonstent, rond paviljoen met puntrand, kalebas en speer, ingang op de rechterzijkant |

Bronnen (door Tom gedownload): `bron/tent_groot_grok_222860e9.png`, `bron/tent_smal_grok_32b10968.png`.
Uitknippen: `python3 tent_knip.py tent_groot_grok_222860e9.png ../tent_groot.png 583 1031` en
`python3 tent_knip.py tent_smal_grok_32b10968.png ../tent_smal.png 595 1043` (in `bron/`), daarna wit dat nog
ingesloten lag (een spikkel in de vlag) op helderheid weggehaald.

In The Raid (de map van Co-op) is de smalle tent de rechtergrens en een spawnplek: voorgrond (`voor: true`, `zak: 0.3`,
`schaal: 1.15`), gespiegeld met de ingang naar het level, het doek wijnrood; een vijand komt uit de ingang (x 710 op de
plaat, `raidSpawnPlek`, id `ts0`). Links ervan staat de bandietenkooi met het deurtje naar het level, de rechterhelft achter
de tent, met het kistje ervoor als opstap: je kunt erop staan tot de grens. De speler stopt op `rechtsWall: -1060`, de
camera kijkt 710 verder (`randZicht`), zodat de hele tent in beeld is.

## Nog te doen (Claude Code)

- Als prop inbouwen, de open stand als wissel zodra een bandiet eruit komt. `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
