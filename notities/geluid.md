# De kreten van Amir

## De stem en de strijdkreten

Amirs stem is **Albert** uit de Voice Library van ElevenLabs (Nigeriaans, jonge man). Tom: hij klinkt als een jongen van een
jaar of 16, niet als een volwassen man. Nieuwe regels maak je met Eleven Multilingual v2 (niet v4, dat klinkt net anders):
speed 1.07, stability 90, similarity 86, speaker boost aan, style 52, zonder beschrijving of tags in de tekst. De leestekens sturen de emotie.

`voices`, `playKing`: elke 19 s een willekeurige van zeven (nooit een van de laatste twee), in `music/`:

| bestand | tekst zoals ingesproken |
| --- | --- |
| `iamtheking` | I am, the king!!!!! (style 85) |
| `iamamir` | I am Amir A'kundafanduku |
| `iamamirfatherson` | I am Amir A'kundafanduku and my fathers first born son |
| `hellomyfriend` | Hello, my friend! |
| `ikill` | I kill, all of the monsters |
| `protectinnocent` | We have to protect the innocent |
| `godsforsaken` | The gods have not forsaken us... , this, I KNOW!!!! (style 74) |

Opnieuw ingesproken op 23-12-2026 en even hard gemaakt als de oude (originelen in `music/bron/amir_stem/`). Nog van voor de
betaling: `sounds/ahhit`, `stopit`, `dontneedthis` en `tausouldrest`.

## Amir zegt er iets van als hij geraakt wordt

`SFX_RAAK`, `playRaak()`: de twee kreten

## Amir zegt iets als een vijand sterft

`SFX_RUST`, `vijandDood(baas)` (het bestand is 9 dB harder gemaakt, met een limiter): "ta soul, rest" na elke verslagen eindbaas en na een op de `DOOD_KANS` (7) andere vijanden; elke plek waar een vijand sterft roept `vijandDood` aan

## De rol

`ROL.geluid`, `sounds/amirrol.mp3`: zwiep en plof van de gevechtsrol, gaat af bij `rolStart` (zie `notities/rol.md`)

## Amir zwijgt als een baas of een ander praat

`amirZwijg`, `praatBezig`, `baasBezig`, `praatStem`: in een baasgevecht (Nyundo, de panter met `boss`, de baviaan zodra hij afgezet heeft) en zolang een vijand of baas een zin zegt, roept Amir niets tussendoor. Dat geldt voor de kreten van `playRaak`, het "ta soul, rest" na een gewone kill en "don't need this" (`playNee`). Het "ta soul, rest" na een verslagen baas blijft, maar wacht tot diens laatste woorden uit zijn (hooguit 8 s). Een nieuwe gesproken zin meld je aan door de pool in `praatStem(...)` te zetten; nu zijn dat de strijdkreten van de bandiet, de roep en "dinnertime" van de kooiman, lach, "come here boy" en "feel my hurt" van de zweepman, en de opening, fase 2, fase 3 en laatste woorden van Nyundo.
