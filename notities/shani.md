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

ElevenLabs-stem "Bibi Shani" (Swahili-kustaccent, warm met iets sluws). Elf regels en geluidjes staan in
`sounds/shani/` met tekst en moment in `sounds/shani/README.md`: twee begroetingen, twee bij het aanbieden, twee na een
aankoop, een bij te weinig goud, een afscheid, en neuriën, een lachje en een zucht voor de sfeer. Per moment met meer
regels een knikkerzak.

## Haar winkelscherm: de riem (Tom, 20-12-2026)

Zoals Kivuli zijn mantel heeft, verkoopt Shani van haar eigen lijf: de UI is een uitsnede van haar jurk met de leren
riem, de schouderband, het mandje op de heup en zes leren labeltjes aan kralenkoordjes (twee rijen van drie) waar de
spullen aan hangen. Ze heeft geen doek op de grond. Tom: "voorlopig top" (mockup 8). Nog niet ingebouwd.

- Plaat: `design/shani/riem.png` (607 x 607, transparant), gemaakt met `python3 tools/shani_riem.py` uit
  `design/shani/bron/` (Grok `89eaf704-6147-459c-93fb-9eca6d5723a7`; nu een schermafdruk van de Grok-pagina, het
  origineel downloadt Tom zelf naar `bron/`, geef het dan mee aan het script).
- Weg ernaartoe: eerst platte cartoonplaten met dikke lijnen (te licht en vrolijk, geen vaste vakken, geen zigzag: paste
  niet bij Kivuli en Duka), daarna met de mantel van Kivuli als stijlvoorbeeld (`efec7e79-555b-4520-a317-c7eef8da1820`,
  leek te veel op Kivuli: zwart met zijn biezen), dan bruin met kralen (`57a52246-d8b3-491b-b410-f73f28f914c5`, maar
  met een witte waas als rand die na het uitknippen een vale lichtbruine ring gaf), en tot slot dezelfde plaat met een
  scherpe jurkomtrek op magenta (`89eaf704-...`). Les: een plaat voor een UI altijd met een scherpe omtrek op magenta
  laten maken en zelf vervagen waar nodig; een door Grok getekende witte waas is er niet schoon uit te halen.
- Kleur: het bruin is per kanaal met een gamma naar haar jurk in het spel gebracht (rok ~102,60,33), net iets
  donkerder dan haar jurk zodat de spullen opvallen. Saffraangeel alleen als klein accent (kralen, rand van het mandje).
- Opbouw als de mantel van Kivuli (dezelfde `km-`klassen): plaat, labeltjes op 38,7 / 49,1 / 59,6 % breed en 50,5 /
  73,5 % hoog, prijs als pil eronder, uitlegplaquette met het grote plaatje, knoppen Buy, Close, Done. De plaat staat
  aan de kant tegenover Shani. Niet alle haakjes zijn gevuld; de items uit `items/shani/` (branch `claude/shani-items`).
- Het mandje is de questplek: een uitroepteken als je de zeldzame vondst bij je hebt (zie de quest in de overdracht).
- Mockup in het spel: `node tools/shani_riem_mockup.js uit.png` (zet eerst `items/shani/` van `claude/shani-items`
  neer). Naam "Red Gourd", de uitleg en de prijzen in de mockup zijn voorbeelden, nog niet besloten.
- Bekend: Grok tekende de jurk mouwloos (haar jurk heeft mouwen); door de vervaging bovenin valt dat weinig op.

## Stem voor de amuletquest

Voor de amuletquest (Dormant Serpent/Scorpion Ward) staan er dertien regels klaar in `sounds/shani/amulet_*.mp3`
(eerste keer slang en schorpioen, gebonden aan Nightfang, Moonwind Viper of Stoneglow, niet vol, bekijken, hmm, slaapt, vol, spreuk slang, spreuk schorpioen, wakker), met moment per regel in de README.
