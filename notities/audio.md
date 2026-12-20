# Audio (overzicht)

## Waar het staat

- `music/`: achtergrondnummers, aangemeld in `MUZIEK`. Welk nummer een level krijgt: het veld `muziek` in `notities/levels.md`.
- `sounds/`: korte geluiden en stemmen, per personage soms een eigen map (bijvoorbeeld `sounds/stadswacht/`, `sounds/kovu/`).
- Beide zitten in de offline-download: na een nieuw bestand `python3 tools/gen-offline-manifest.py` draaien.
- Volume onder Settings (Volume, Music, Sounds): `VOLUME`, `volToepas`.
- De kreten van Amir en wanneer hij zwijgt: `notities/geluid.md`.
- De muziek van de Water Court: `WC_MUZ` in `notities/multiplayer.md`.

## Geluid en de service worker (Tom, 14-12-2026)

Neemt de service worker de pagina halverwege over (het eerste bezoek, of een nieuwe `sw.js` na een update: `skipWaiting` en
`clients.claim`), dan liep in Chrome elk geluid dat zijn bestand nog van het net had op een netwerkfout (`error.code` 2) zodra
het opnieuw iets moest laden, en bleef de rest van het potje stil: geen sis, geen treffer, geen Amir. Opnieuw laden met
`load()` hielp niet (Chrome houdt de geladen data per adres vast), een ander adres wel. Daarom:

- `swOvername` (op `controllerchange`): elk geluid dat stilstaat krijgt `?herh=sw` achter zijn adres en laadt zo vers via de
  worker. Wat speelt (de muziek) blijft lopen.
- `geluidHerstel` (in de `play`-wrapper bij `VOLUME`): staat een element toch op fout 2, dan een nieuw `?herh=n` en dan pas
  spelen; snelheid en plek gaan mee.
- `sw.js` haalt `herh` er in `rangeBuffer` af (`zonderHerh`), zodat het hetzelfde bestand uit de cache blijft, ook offline.

Na een tweede bezoek (de worker vanaf het begin aan) gebeurt dit niet. Testen kan met Playwright: een eerste bezoek met de
worker aan, en per `play()` kijken of `error` leeg blijft.

## Hoe geluid gemaakt wordt

- Stemmen en geluidseffecten komen uit ElevenLabs (Voice Design, Text to Speech, Sound Effects).
  In het claude.ai-project is daar een skill voor: `elevenlabs-stemmen`.
- **Alles wat je in ElevenLabs maakt, zet je meteen in `notities/licentielog.md`** (bewijs van het betaalde account, regel 21).
- Stemmen worden liever in Voice Design ontworpen dan uit de Voice Library gekozen (die vindt Tom vaak te formeel).
- Accent: tot nu toe vooral Afrikaans (Nigeriaans, Hausa, Bambara, Berber/Tuareg); accentspelling in het script mag.
- **De definitieve teksten stem je altijd eerst af met Tom**, voor elke productieronde: hij wil er soms lore in.
- Een nieuwe gesproken zin van een vijand of baas meld je aan in `praatStem(...)`, zodat Amir dan zwijgt (notities/geluid.md).

## Losse geluidseffecten uit Sound Effects

| bestand | wat | gemaakt |
| --- | --- | --- |
| `sounds/kelder_rammel1.mp3`, `sounds/kelder_rammel2.mp3` | het luik van de kelder van voren rammelt op slot (`KVOOR.rammel`, notities/kelder-voor.md): twee rammels, een knikkerzak | 17-12-2026, prompt "A quiet, short rattle of a locked wooden cellar hatch: a small iron bolt jiggles twice against its bracket, a faint wooden creak, it does not open. Subtle, dry, close, outdoors, no echo, no music, no voice.", 1,0 s, variant 1 en 2 van 4 (3 en 4 klonken als een klop); stilte eraf, loudnorm, rammel2 +4 dB zodat ze even hard zijn |

## Opgeslagen stemmen in ElevenLabs

| personage | naam in ElevenLabs |
| --- | --- |
| de gids van The First Hunt | Guide |
| Duka | Duka |
| Bibi Shani | Bibi Shani (Voice Design v4, variant 1.3; de elf regels in `sounds/shani/README.md`, ingebouwd met `SHANI_STEM`, notities/shani-items.md) |
| Jasusi, de spion | SPY DATES |
| Reina | Reina v2 (de oude "Reina/Rubywarden" bestaat nog) |
| de stadswacht | Stadswacht Ishmul |
| Martine | Martine (Voice Design v4; de regels en de effecten: notities/martine.md) |
| Reinier | onbekend (Tom weet het niet meer) |
