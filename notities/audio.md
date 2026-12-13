# Audio (overzicht)

## Waar het staat

- `music/`: achtergrondnummers, aangemeld in `MUZIEK`. Welk nummer een level krijgt: het veld `muziek` in `notities/levels.md`.
- `sounds/`: korte geluiden en stemmen, per personage soms een eigen map (bijvoorbeeld `sounds/stadswacht/`, `sounds/kovu/`).
- Beide zitten in de offline-download: na een nieuw bestand `python3 tools/gen-offline-manifest.py` draaien.
- Volume onder Settings (Volume, Music, Sounds): `VOLUME`, `volToepas`.
- De kreten van Amir en wanneer hij zwijgt: `notities/geluid.md`.
- De muziek van de Water Court: `WC_MUZ` in `notities/multiplayer.md`.

## Hoe geluid gemaakt wordt

- Stemmen en geluidseffecten komen uit ElevenLabs (Voice Design, Text to Speech, Sound Effects).
  In het claude.ai-project is daar een skill voor: `elevenlabs-stemmen`.
- Stemmen worden liever in Voice Design ontworpen dan uit de Voice Library gekozen (die vindt Tom vaak te formeel).
- Accent: tot nu toe vooral Afrikaans (Nigeriaans, Hausa, Bambara, Berber/Tuareg); accentspelling in het script mag.
- **De definitieve teksten stem je altijd eerst af met Tom**, voor elke productieronde: hij wil er soms lore in.
- Een nieuwe gesproken zin van een vijand of baas meld je aan in `praatStem(...)`, zodat Amir dan zwijgt (notities/geluid.md).

## Opgeslagen stemmen in ElevenLabs

| personage | naam in ElevenLabs |
| --- | --- |
| de gids van The First Hunt | Guide |
| Duka | Duka |
| Jasusi, de spion | SPY DATES |
| Reina | Reina v2 (de oude "Reina/Rubywarden" bestaat nog) |
| de stadswacht | Stadswacht Ishmul |

Vraag aan Tom: onder welke naam staat de stem van Reinier in ElevenLabs?
