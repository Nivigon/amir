# Bibi Shani, de kruidenvrouw

Status (19-12-2026): de animaties (idle, praat, aanbieden, loop) staan klaar in `karakters/shani/`, haar stem in `sounds/shani/`; ingebouwd is nog niets. Dit is de opdracht voor
het inbouwen (MVP) plus wat er over de frames vaststaat. Ontwerp, quest en verkoop: de overdrachten in het
claude.ai-project (`claude/kruidenvrouw_ontwerp.md`, `claude/shani_overdracht.md`).

Wie ze is: een reizende kruidenvrouw en kalebasverkoopster, warm en een tikje ondoorgrondelijk ("geen dokter, ze heeft
haar middeltjes"). Bruine jurk, saffraangele tulband, kralen, schouderband met zakjes en een mandje, een flessenkalebas
in de hand. Contrast: Martine is het gevaarlijke gif, Kivuli is schimmig, Shani is warm.

## De frames

Alles gemaakt met `tools/shani_knip.py` uit Toms mp4's in `karakters/shani/bron/` (de Grok-ID voluit in de naam).
Basis (rusthouding, driekwart naar links): Grok `2f8591b7-e6b8-493b-91f9-a5b5b9b9e9fb`; elke clip begint daar.

| map | Grok | frames (12 fps) | gebruik |
| --- | --- | --- | --- |
| `idle` | `f1763208-516a-44e2-abec-fb201e963be4` | 47, lus | de rustige basis-idle: ademen, licht wiegen, even opzij kijken |
| `praat` | `9d8cb96c-b12c-4308-9d4a-99595299ec58` | 42 | gewoon praten (hand in de zij, knikken); heen en terug afspelen, dan is er geen naad |
| `aanbieden` | `6ecbe578-c0d3-4963-9b35-2055af1d4aa7` | 112, lus | praten en de kalebas op heuphoogte naar links aanbieden (twee keer per lus); kalebas in de nabewerking op rustmaat gehouden |
| `loop` | `5a89475f-940b-41cc-a325-99abbe014c04` | 16, lus | lopen naar links (op de plek): rustige, trotse pas |

- Doek 299x420 voor alle clips, grondlijn op rij 401, kruin rond rij 2 tot 17, voeten tussen x 89 en 248 (midden ~168).
  In de originele kleuren uit Grok (zoals Duka), 256 kleuren.
- Maat: van tulband tot voet even lang als de stadswacht, 1,3 x `CHAR_H` (`WACHT.tall`). Proef in Co-op Ishmul bij de
  castellum-fontein: past naast de wachten en de dadelverkoper.
- Ze kijkt naar links. Naar rechts (bijvoorbeeld tegen de poortwacht praten): spiegelen.
- Laag en licht: zoals de stadswacht (`wachtTeken`: schaduwellips `zonEllips`, randlicht `persLicht`).
- Loop: lus van 16 beelden (1,33 s per twee passen, 1,5 pas per seconde). Tom vond die net te vlot: afspelen op 0,8x
  (104 ms per beeld); trager gaat zichtbaar haperen (Grok heeft 12 echte beelden per seconde). Vooruitgang gemeten aan
  de voet die op de grond staat: 14,9 doekpixels per beeld, dus 238 per lus van 16 (op spelmaat omrekenen met de schaal
  van het doek). Stoppen op een beeld met de voeten bij elkaar, dan de idle. Grondlijn van de loop: rij 394 tot 402
  (de voeten komen los), gebruik 401 zoals de andere clips.
- Drukkere idle-varianten voor later (nog niet gedownload): `a73379b8-cec8-471e-868d-caa635641e84` (wiegend, wachtend
  op klanten) en `341fb754-7b40-4e52-9367-dd2e19a28478` (klopt tevreden op haar zakjes).

## Waar ze staat (wens van Tom, 19-12-2026)

Altijd via een knikkerzak (regel 16), per ronde of bezoek een plek:

- **Ishmul** (Co-op Ishmul en de Ishmul-varianten in Survival):
  - soms zit ze in het eerste gebouw; met E kun je naar binnen (een simpele binnenkant, nieuw te maken);
  - soms loopt ze door het dorp (de straat van Ishmul), met de loop, en staat af en toe stil in de idle;
  - soms staat ze te praten met de meest rechtse wachter (de poortwacht van de Water Court), gespiegeld naar hem toe,
    met de praatclip;
  - is Kivuli er niet, dan kan ze ook bij Duka in de winkel staan.
- **The Raid**: soms in de winkel bij Duka.
- **The Dye Yard**: soms in de winkel bij Duka.

Gedrag: als je haar aanspreekt (E) gaat ze van wat ze doet terug naar de rusthouding (nooit een sprong; lopen stopt
eerst op een beeld met de voeten bij elkaar), draait zich naar de speler (spiegelen) en praat (`praat`); bij een
aanbod `aanbieden`. Wat ze verkoopt en de quest: zie de overdrachten in het project (nog niet in de MVP, tenzij Tom
het zegt).

## Haar stem

ElevenLabs-stem "Bibi Shani" (Swahili-kustaccent, warm met iets sluws). Tien regels en geluidjes staan in
`sounds/shani/` met tekst en moment in `sounds/shani/README.md`: twee begroetingen, twee bij het aanbieden, een na een
aankoop, een bij te weinig goud, een afscheid, en neuriën, een lachje en een zucht voor de sfeer. Per moment met meer
regels een knikkerzak. "Sawa sawa. Go, go." ontbreekt nog (niet binnengekomen bij het downloaden).
