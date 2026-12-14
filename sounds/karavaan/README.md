# Geluid van de kar (karavaan)

Nieuw wielgeluid voor de kar van de karavaan (`KV`, zie `notities/karavaan.md`), en bruikbaar voor andere karren.
Uit ElevenLabs Sound Effects (v3, prompt influence 60%), 14-12-2026, door Tom gekozen. **Gekoppeld** (14-12-2026):
`KV.wiel` en `kvWielStap` in het spel, zie `notities/karavaan.md`. `sounds/takelen.mp3` is niet meer het geluid van de kar.

Het idee is lagen in plaats van een enkel geluid: een rollende loop eronder, met losse korte geluiden erbovenop.

| bestand | wat | prompt (ElevenLabs) |
| --- | --- | --- |
| `rol_zand.wav` | loop, 8,0 s: rollen over zand en steentjes | Heavy wooden cart with wooden wheels rolling slowly over dry sandy dirt road with small pebbles, crunching gravel, soft grinding, gentle rhythmic wheel rumble, no voices, no music, no animals |
| `rol_brug.wav` | loop, 8,0 s: rollen over de stenen brug van Ishmul | Wooden cart wheels rolling over old stone cobblestones, hollow rhythmic clatter, wheels bumping over stone joints, slow pace, no voices, no music |
| `kraak1.mp3`, `kraak2.mp3`, `kraak3.mp3` | hout dat kraakt onder de lading, 0,9 tot 1,1 s | Old wooden cart creaking under heavy load, single wood creak and rope strain, dry wood, close-up, no voices, no music |
| `hobbel.mp3` | wiel over een steen, 0,8 s | Wooden cart wheel hitting a rock and dropping back down, heavy thud with loose wooden crates and cargo rattling, no voices, no music |
| `start.mp3` | de kar zet zich in beweging, 2,6 s | Heavy wooden cart starting to move from standstill, wheels creaking into motion on sandy gravel, slow build up, no voices, no music, no animals |
| `stop.mp3` | de kar remt en staat stil, 2,8 s | Heavy wooden cart slowing down and stopping on sandy gravel, wheels grinding to a halt, cargo shifting and settling, no voices, no music, no animals |

De ongemixte downloads staan in `bron/` (`*_bron.wav`, `*_bron.mp3`).

## Bewerking (ffmpeg)

- **De loops** zijn met de loop-optie van ElevenLabs gemaakt en daarom **niet getrimd**: alleen mono en een vaste
  versterking (zand +14,2 dB, brug +9,3 dB, ongeveer -25 LUFS, piek -1 dB). Lengte precies 8,000 s, 48 kHz, 16 bit.
  De naad (laatste naar eerste sample) is even klein als een gewone stap in het signaal, dus geen tik.
  Ze zijn **WAV** en geen MP3, omdat een MP3 aan het begin en eind een stukje stilte van de encoder heeft: dat geeft bij
  herhalen een gaatje.
- **De korte geluiden**: stilte voor en achter eraf (bij `start` alleen achter, bij `stop` alleen voor, zodat de zachte
  opbouw en uitrol blijven), mono, 44,1 kHz, 96 kbps, en een vaste versterking naar ongeveer -16 LUFS, begrensd op een
  piek van -1 dB (loudnorm gaf bij zulke korte clips pieken boven 0 dB). Ze klinken daardoor niet allemaal even hard:
  regel het volume in de code.

## Hoe het gekoppeld is

- De zandloop zolang de kar rijdt, met volume en een klein beetje toonhoogte (`KV.wiel.toon`, 0,94 tot 1,03) mee met `kv.v`;
  zachter op afstand (`KV.hoor`).
- Op de brug van Ishmul (waar hij stopt, een rivier met `brug: true`) en op de stenen boogbrug vloeit hij in 0,6 s over naar de brugloop en eraf weer terug (`kvOpBrug`).
- Om de 1,6 tot 4,2 s een geluid uit een knikkerzak (regel 16): de drie kraken elk twee keer, de hobbel een keer.
- `start` bij vertrek, `stop` bij het begin van het remmen, ook bij het snelle remmen van het alarm. Staat hij stil, dan
  is er geen rolgeluid meer.
- Alles via de AudioContext (`geluidAc`): de loops als `AudioBufferSourceNode` met `loop = true`, dus naadloos, en via de
  schuif Sounds. Volume per bestand in `KV.wiel.vol`, het geheel in `KV.wiel.vlak`.
- `.wav` staat in `KEEP_EXT` van `tools/gen-offline-manifest.py`, dus de loops zitten in de offline-download.
- Proef: `node tools/karavaan_geluid_test.js`.
