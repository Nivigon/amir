# De kreten van Amir

## De stem en de strijdkreten

Amirs stem is **Albert** uit de Voice Library van ElevenLabs (Nigeriaans, jonge man). Tom: hij klinkt als een jongen van een
jaar of 16, niet als een volwassen man. Nieuwe regels maak je met Eleven Multilingual v2 (niet v4, dat klinkt net anders):
speed 1.07, stability 90, similarity 86, speaker boost aan, style 52, zonder beschrijving of tags in de tekst. De leestekens sturen de emotie.

`voices`, `playKing`, `KING`: om de 19 s, zodra er niemand anders praat (zie onderaan), een willekeurige van zeven (nooit een van de laatste twee), in `music/`:

| bestand | tekst zoals ingesproken |
| --- | --- |
| `iamtheking` | I am, the king!!!!! (style 85) |
| `iamamir` | I am Amir A'kundafanduku |
| `iamamirfatherson` | I am Amir A'kundafanduku and my fathers first born son |
| `hellomyfriend` | Hello, my friend! |
| `ikill` | I kill, all of the monsters |
| `protectinnocent` | We have to protect the innocent |
| `godsforsaken` | The gods have not forsaken us... , this, I KNOW!!!! (style 74) |

Opnieuw ingesproken op 23-12-2026 en even hard gemaakt als de oude (originelen in `music/bron/amir_stem/`).

De korte regels stonden losser ingesteld (zelfde model): `stopit` "STOP IT!!!!" (speed 1.07, stability 14, style 96),
`dontneedthis` "This, I do not need" (1.19, 14, 98), `tausouldrest` "May TAU   GIVE your soulrest" (1.19, 24, 98; de extra
spaties geven een pauze). Kreten zonder woorden kan dat model niet spelen: die maak je met Eleven v4 (stability 40) en een korte
beschrijving ervoor. Alles is van na de betaling; de originelen staan in `sounds/bron/amir_stem/`.

## Amir zegt er iets van als hij geraakt wordt

`SFX_RAAK`, `playRaak()`: zes pijnscheuten (`ahhit`, `amirpijn1..5`) en `stopit`, uit een knikkerzak (`raakZak`). De zes zijn losgeknipt uit
twee opnames: "[sharp cry of pain, sudden stab] Aagh!" (`ahhit`, `amirpijn1`) en "[grunts in pain, punched hard in the ribs] Hngh!"
(`amirpijn2..5`). `ahhit` klinkt ook bij de kopstoot en de worp van Reinier.

## Amir zegt iets als een vijand sterft

`SFX_RUST`, `vijandDood(baas)` (het bestand is 9 dB harder gemaakt, met een limiter): "ta soul, rest" na elke verslagen eindbaas en na een op de `DOOD_KANS` (7) andere vijanden; elke plek waar een vijand sterft roept `vijandDood` aan

## Amir zegt iets op een moment: Multi Kill en revive

`AMIR_ZEG`, `amirZegSnd`, `amirZeg(k)`: twee zinnen (stem Albert, Eleven v4, 23-12-2026; originelen in `sounds/bron/amir_stem/`).

- `komop`, `sounds/comeonthen.mp3`, "Come on, then!": bij de vierde kill van je eigen reeks (Multi Kill), een keer per reeks. Vanuit
  `mkillKill` (solo) en `mpcReeksToon` (Co-op). Niet tijdens een baas of rond de zin van een ander (`amirMagZeggen`).
- `rafiki`, `sounds/igotyourafiki.mp3`, "I got you, rafiki!": als een teamgenoot je terughaalt, bij het symbool (`mpcSymboolOp`), Silver
  Pride (`zhStart`) en de Bennu-veren (`bnGebruik`, `bnVan`). Iedereen hoort hem, ook de dode. Niet bij een zelf-revive.
- Ze zijn aangemeld met `praatStem`: de pijnscheuten, "ta soul, rest" en de strijdkreten (`playKing`) zwijgen zolang.

## De rol

`ROL.geluid`, `sounds/amirrol.mp3`: zwiep en plof van de gevechtsrol, gaat af bij `rolStart` (zie `notities/rol.md`)

## Amir laat de gids en NPC's uitpraten, met rust ervoor en erna

`SPRAAK`, `anderPraat`, `anderStil`, `spraakKomt`, `amirRuim`, `amirMagZeggen` (Tom, 2-1-2027). Amir praat niet door de gids of een NPC heen, en zit er
ook niet vlak tegenaan. Vijanden tellen hier niet (Tom, 2-1-2027, 21:00).

- **Wie er praat** zien we aan de naam van het bestand: elk geluid meldt zich bij `geluidAan`, en `SPRAAK.ander` en `SPRAAK.amir` herkennen de
  stemmen. Een nieuwe stem in een bestaande map doet vanzelf mee; ligt hij ergens anders, zet hem dan in `SPRAAK.ander`. Martine praat via de
  AudioContext en telt mee met `mtPraatNu`. Jalusi telt mee in de kelder en met zijn groet als burger. Wat niet meetelt laat
  `node tools/spraak_test.js bestanden` zien.
- **Erna**: een zin van Amir pas 2,5 s nadat de laatste klaar is (`na`), een kreet van pijn na 1 s (`kreetNa`).
- **Ervoor** (`spraakKomt`): hij begint niet aan een zin in een les met de gids, in een winkel of kelder, bij Shani, Jeradi, Martine, de arenameester
  of een stadswacht, en in een scène. Begint er toch een terwijl Amir praat, dan zakt Amir in 0,18 s weg.
- **De strijdkreten** (`playKing`, `KING`) keken eerst naar niemand en gingen elke 19 s af. Nu schuift zo'n kreet op tot het stil is (`amirRuim`).
- Testen: `node tools/spraak_test.js` (of met een naam: `vijand`, `kelder`, `les`, `stil`, `regels`, `bestanden`).

## Amir zwijgt als een baas of vijand praat

`amirZwijg`, `praatBezig`, `baasBezig`, `praatStem`: in een baasgevecht (Nyundo, de panter met `boss`, de baviaan zodra hij afgezet heeft) en zolang een
vijand of baas een zin zegt, roept Amir niets tussendoor. Dat geldt voor de kreten van `playRaak`, het "ta soul, rest" na een gewone kill en "don't need
this" (`playNee`), niet voor zijn strijdkreten. Het "ta soul, rest" na een verslagen baas wacht tot diens laatste woorden uit zijn (hooguit 8 s). Een
zin van een vijand meld je aan door de pool in `praatStem(...)` te zetten.
