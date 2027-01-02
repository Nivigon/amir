# Audio (overzicht)

## Waar het staat

- `music/`: achtergrondnummers, aangemeld in `MUZIEK`. Welk nummer een level krijgt: het veld `muziek` in `notities/levels.md`.
- `sounds/`: korte geluiden en stemmen, per personage soms een eigen map (bijvoorbeeld `sounds/stadswacht/`, `sounds/kovu/`).
- Beide zitten in de offline-download: na een nieuw bestand `python3 tools/gen-offline-manifest.py` draaien.
- Volume (Volume, Music, Sounds), in Settings, map Sound: `VOLUME`, `volToepas`, zie hieronder.
- De kreten van Amir en wanneer hij zwijgt: `notities/geluid.md`.
- De muziek van de Water Court: `WC_MUZ` in `notities/multiplayer.md`.

## De schuiven Volume, Music en Sounds (Tom, 25-12-2026)

Drie schuiven (`vtot`, `vmuz`, `vgel`) in Settings, map Sound: een venster voor het hoofdmenu en de pauze (`notities/instellingen.md`),
met de knop om al het geluid uit te zetten eronder. Ze gelden meteen, staan in `amir.volume` op het apparaat en gaan niet over de lijn.
Back to default zet ze op 100. Laat je Sounds los, dan klinkt een speerstoot op de nieuwe sterkte (`volProef`), want in de pauze is het
verder stil. `instelDicht` haalt de focus van een schuif, zodat de pijltjes weer van Amir zijn.

- Een audio-element: de setter van `volume` en `play()` rekenen Volume maal Music of Sounds erbij (`VOLUME.muziekRe` zegt wat muziek is).
- De AudioContext: `ac.destination` is overschreven met `volMaster` (Volume maal Sounds), dus wie daar gewoon op aansluit
  (de fakkel, de regen, de wielen, elk synthgeluid) doet vanzelf mee. Alleen muziek gaat naar `acEcht` en moet zelf
  `VOLUME.totaal * VOLUME.muziek` rekenen (`wcMuz`, `sceneMuz`). Nagelopen op 25-12-2026: er is geen bron die de schuiven mist.
- Een tweede `AudioContext` maken of een muzieknummer buiten `muziekRe` zetten breekt dit.
- Testen: `node tools/volume_test.js [map]`, of `node tools/test.js geluid --snel`.

## De muziek van een scène (Tom, 22-12-2026)

`SCENE_MUZ`, `sceneMuz`, `sceneMuzWil`, `sceneMuzStap`, `sceneMuzNaar`, `sceneMuzDemp`: Duka en Kovu, en het amulet van Bibi
Shani, met hetzelfde voor en na. Ervoor zakt de andere muziek in 1 s naar 10% (`bg` via `muzDoelVol`, de Water Court via
`wcMuzStap`) en komt `music/kovu.mp3` op; erna, of bij overslaan, zakt het in 2,4 s weg en komt de gewone terug.

- Het nummer duurt 32 s, de scènes langer (Kovu ongeveer 68 s): het rustige stuk (`lus`, 4 tot 18 s) loopt rond met een
  overvloei. Komt het hoogtepunt eraan, dan vloeit het over naar de plek vanwaar de opbloei goed valt: 22 s als Duka Kovu
  omhoog houdt (`kovu`), 24,5 s als Shani het wakkere amulet loslaat (`amulet`; een vol amulet begint daarom op `vol0`, 6 s).
- Bij Shani: de eerste keer en het ritueel met het nummer, tot het amulet geland is; "het slaapt nog" zakt alleen, zonder nummer
  (dat kan elk bezoek terugkomen). Een teamgenoot hoort het als hij bij haar in de buurt is.
- Leest Jeradi de envelop van de Mystery Mission voor (`misVoorlezen`), dan zakt de muziek ook alleen, van het opengaan van het
  venster tot het eind van zijn stem (Tom, 29-12-2026).
- Het gaat via de AudioContext, net als `wcMuz`. Een nieuwe scène erbij: een tak in `sceneMuzWil`.
- Testen: `node tools/scenemuz_test.js`.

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
| `sounds/kelder_rammel1.mp3`, `sounds/kelder_rammel2.mp3` | het luik van de kelder van voren rammelt op slot (`KVOOR.rammel`, notities/kelder-voor.md): twee rammels, een knikkerzak; ook het hek achter in beide kelders (`KHEK`), met zacht `kooiklap` erbij | 17-12-2026, prompt "A quiet, short rattle of a locked wooden cellar hatch: a small iron bolt jiggles twice against its bracket, a faint wooden creak, it does not open. Subtle, dry, close, outdoors, no echo, no music, no voice.", 1,0 s, variant 1 en 2 van 4 (3 en 4 klonken als een klop); stilte eraf, loudnorm, rammel2 +4 dB zodat ze even hard zijn |

## Opgeslagen stemmen in ElevenLabs

| personage | naam in ElevenLabs |
| --- | --- |
| de gids van de lessen | Guide No-Spear (`oYx08OKGFmDR6XitJeJ6`), eerst Guide |
| Duka | Duka |
| Bibi Shani | Bibi Shani (Voice Design v4, variant 1.3; de elf regels in `sounds/shani/README.md`, ingebouwd met `SHANI_STEM`, notities/shani-items.md) |
| Jasusi, de spion | SPY DATES |
| Reina | Reina v2 (de oude "Reina/Rubywarden" bestaat nog) |
| de stadswacht | Stadswacht Ishmul |
| Martine | Martine (Voice Design v4; de regels en de effecten: notities/martine.md) |
| Reinier | onbekend (Tom weet het niet meer) |

## De stem van de kooiman, en Miss als invuller (Tom, 31-12-2026)

- Zijn regels zijn ingesproken met de stem "birdman2" (Text to Speech, Multilingual v2). `kooidownyougo`, `kooidinnertime`,
  `kooiweakboy` ("You, weak boy!"), `kooislepen`, `kooidood`, `kooigrr`, `kooigeraakt` en `kooiklap` komen uit het betaalde account. De originelen staan in
  `sounds/bron/kooiman_stem/`.
- Dood heeft een eigen geluid (`kooiDoodSnd`, los van de bandiet). Geraakt ook: een boze grunt met zijn eigen stem (`kooiGeraakt`, 1-1-2027), ook bij
  stof in zijn ogen. `banditpijn` (`kooiPijn`, `stofKreet`) is nu alleen nog van de bandiet, de schildbandiet en de schutter.
- De klap van zijn kooi (`kooiklap`, ook het hek van Kivuli) en de zware plof van andere dingen (`zwareplof`: holle stam, grondklap van de stokken,
  Reinier, Reina, het doffe geluid in de haven) zijn sinds 1-1-2027 twee geluiden; samen vervangen ze `kooihitground`. Beide beginnen meteen: het
  oude had 0,6 s stilte vooraf. In `brutus_raak.mp3` zit het oude geluid nog gemengd.
- "Miss!" (`sounds/zegelontdek.mp3`) is alleen nog een invuller voor een plek die een geluid hoort te hebben maar het nog niet heeft.
  Nu: het verstopte zegel (`zegelOntdekSnd`), de holle stam (`holstamSnd`), de ontketende stokken (`straalGeluid`) en de gouden
  speer (`gsSnd`), en het luikje van de oude kooiman (`kooiLuikGeluid`, alleen Test 37). De dierenkooien houden `kooideur.mp3`,
  want die staan ook in Co-op. Krijgt zo'n plek een eigen geluid, dan gaat Miss daar weg.
