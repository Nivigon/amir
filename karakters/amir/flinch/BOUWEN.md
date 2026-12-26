# Flinch van Amir: bouwopdracht (26-12-2026)

Status: beelden en plaatsing klaar, **nog niets in de code**. Tom wil hem voor Mkuki (speer) en Bhubesi (stokken) live.
Weg met dit bestand als het gebouwd is; de uitleg hoort dan in `notities/` met een rij in `notities/index.md`.

## Wat het moet worden

Amir krimpt ineen als hij op de grond geraakt wordt: hand op zijn buik, rug bol, hoofd omlaag, en weer overeind.
Nu blijft hij bij een klap in zijn houding staan en kleurt hij rood (`amirRood`, `hurt`). Mkuki en Bhubesi maken precies
dezelfde beweging, want ze zijn frame voor frame overgetekend van de flinch van de vuurspuwer.

## Wat er ligt (`bron/`)

| wat | waar |
| --- | --- |
| originelen uit Grok, 1520 x 1312, volledige Grok-ID in de naam | `mkuki/`, `bhubesi/` |
| **uitgeknipt en op elkaar gelegd, 1480 x 1280, doorzichtig: begin hiermee** | `uitgeknipt/mkuki/mkuki_00..11.png`, `uitgeknipt/bhubesi/bhubesi_00..11.png` |
| speer en stokken per frame, tempo en vuistmasker | `plaatsing.json` |
| zo hoort het eruit te zien, met de wapens erin | `voorbeeld_mkuki.png`, `voorbeeld_bhubesi.png` (leesrichting, 4 per rij) |

- Hij kijkt naar links, de handen zijn lege vuisten. Frame 00 is hetzelfde beeld als 11 (in de originelen is frame 20
  een ander beeld; dat gebruiken we niet).
- **Schaal:** op 740 x 640 is zijn hoofd ongeveer 98 px breed, in de staande frames van de stokken (canvas 594 x 301,
  grond 297) 49 px. Dus ongeveer 0,49 keer vanaf 740 x 640, of 0,245 keer vanaf de uitgeknipte beelden. Meet het na aan
  het hoofd en vergelijk naast de idle: hij mag niet groeien of krimpen als hij geraakt wordt. Grond: y 582 op 740 x 640.
- **`plaatsing.json`** heeft dezelfde vorm als `karakters/amir/stokken/plaatsing.json`: `cx`, `cy` en `w` zijn delen van het
  canvas (740 x 640, dus ook van 1480 x 1280), `rot` in graden, `behind` is achter het lijf. `ms` is het tempo, `bron` het
  framenummer in de clip. De streek in `body` (soort `voor`) is de nabije vuist van Bhubesi, die over de stok heen komt.
- De speer in `plaatsing.json` is de gewone van opzij (`proj`, 570 px op 740 breed). De speer zit in de verre vuist, achter
  het lijf: de greep blijft op dezelfde plek op de schacht en de kont blijft op de grond, dus de speer kantelt mee.
- Tom kan de wapens nog verschuiven in de Animeer tool: https://claude.ai/artifact/A6qi6kNkSafiUxWGQHwZSL. Op 26-12 om
  17:40 had hij niets veranderd. Heeft hij dat daarna wel gedaan, dan geldt de tool (collectie `frames`).

## Bouwen

1. **Beelden bakken** met een script in `tools/`: naar de spelmaat, en Mkuki en Bhubesi elk in hun eigen set, zoals de
   bestaande sets (`karakters/amir/mkuki_spel/`, `karakters/amir/stokken/`). Wapens blijven los, zodat elke speer en elke
   stok uit de winkel klopt (Mkuki: `mkLosBeeld`; stokken: zoals de andere stoksets, ook goud, klauw, Ardhi en Kovu).
2. **Zonekaarten** voor de outfits en de huid (`tools/mkuki_spel_zones.py`, `tools/mkuki_huid_zone.py` en wat de stokken
   gebruiken). Let op: het paars van Bhubesi's broek verschilt per frame en is te fel. Trek dat gelijk per frame, anders
   flikkert de broek. Richtkleur (mediaan in het spel): 91, 72, 114. Bij Mkuki: 66, 66, 70.
3. **Afspelen** als hij geraakt wordt op de grond. In de lucht, dood, neer of versteend blijft het zoals het is.
4. **De besturing blijft precies zo snel als nu.** `hurt` is 0,38 s en dat blijft zo; het ineenkrimpen (frame 00 tot en met
   04, 335 ms) past daar net in. Het overeind komen (05 tot en met 10, 400 ms) is alleen beeld: elke toets (lopen, slaan,
   rollen, springen, blokken) breekt het meteen af. Dit is een keuze van Claude, omdat de flinch het gevecht anders trager maakt.
   Bij een tweede klap begint hij opnieuw.
5. De rode gloed en `knock` blijven. Kijk of de rode gloed over de nieuwe beelden nog mooi is.
6. **Teamgenoten** in Co-op en het Duel zien hem ook (`pvpBron`), en tas, amulet en vacht mogen niet wegvallen of los zweven.
7. Daarna `gen-klein.py` en `gen-offline-manifest.py`. `gen-klein.py` herschrijft soms losse beelden die niets met je werk te maken
   hebben: zet die terug.

## Nakijken

- Frame voor frame naast `voorbeeld_*.png`, en in het spel naast de idle: maat, voeten op de grond, geen sprong bij het begin en eind.
- Mkuki frame 04: op de verre bovenarm is een extra armband weggehaald, de rand daar is een beetje bobbelig. Op spelmaat hoor
  je dat niet te zien; zie je het wel, strijk de rand dan glad.
- Alle speren, alle stokken, een paar outfits, naar links en naar rechts, en geraakt worden tijdens een worp, een rol en een slag.
- `rooktest.js` met `--wapen speer` en `--wapen stok`, `docscheck.py`, en geen 404 in de console.

## Niet in deze opdracht

De flinch van de vuurspuwer zelf (clip 87688901-209f-4722-bbe4-45209674b48e) en die van de bandiet: die clips zitten nog niet
in de repo. Bouw het afspelen wel zo dat de vuurspuwer er later bij kan.
