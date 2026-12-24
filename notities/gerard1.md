# Gerard 1, de discipel van de slangengod: overdracht

Status (24-12-2026): **alles staat klaar, er is nog niets in het spel gebouwd.** Beelden, winkelpaneel en ontwerp zijn
goedgekeurd door Tom. De teksten staan vast en de stem is opgenomen; de geluidsbestanden komen nog. Codenaam: Gerard 1. **In het spel heet hij Jeradi** (keuze van Tom, 24-12-2026).

## Wie hij is

Een magere oude man met grijze vlechten, een zwart gewaad, een saffraangele sjerp en een houten kistje met een slang erop.
Hij is een volgeling van Martine en de slangengod. Hij loopt door het dorp, fluistert tegen mensen en ronselt ze: "zij"
(Martine) heeft ze uitgekozen. De slangengod is onzijdig: "Them". Subtiel, een opletter kan het later samenvoegen. Hij is
meer een discipel dan een marktman. Later komen er misschien andere discipelen (zelfde zwart, geel en kistje, ander gezicht).

## Wat er klaarstaat

| wat | waar |
| --- | --- |
| frames, 9 sets | `karakters/gerard1/<set>/<set>_00.png` en verder, met `karakters/gerard1/gerard1.json` (duur per beeld, lus, pas) |
| winkelpaneel | `design/gerard1/paneel.png` (770x770, doorzichtig) |
| bronnen (Grok, ID voluit in de naam) | `karakters/gerard1/bron/`, `design/gerard1/bron/` |
| scripts | `tools/gerard1_knip.py` (frames), `tools/gerard1_paneel.py` (paneel) |
| zo moet het eruitzien | `karakters/gerard1/voorbeelden/`: `scene_voorkant.mp4`, `scene_rug.mp4`, `betrapt.mp4`, `winkelpaneel.png` |

De voorbeeldfilmpjes komen van een eerdere, minder scherpe knipronde: gebruik ze voor het gedrag en het tempo, niet als beeld.

Doek 300x440 voor elke set, grond op rij 428, voetmidden x 150, figuur 418 hoog, `tall` 1,3 (zo lang als de stadswacht en
Bibi Shani). Hij kijkt naar links; naar rechts is spiegelen. De slang op het kistje zit in de frames.

| set | beelden | gebruik |
| --- | --- | --- |
| `idle` | 20, lus | ademen. Beeld 0 mag iets langer staan (400 ms) |
| `loop` | 12, lus | lopen, 110 ms per beeld, 14,2 doekpixels vooruit per beeld (0,43 Amir per s; de dorpeling loopt 0,40) |
| `start` | 12 | van idle naar loop beeld 0; vooruitgang per beeld in `pas` |
| `stop` | 25 | van de loop naar idle; alleen instappen na loop beeld 7 (beeld 0 is loop beeld 8, `stopVanaf`); `pas` per beeld |
| `in` | 25 | van idle naar de fluisterhouding, sluit aan op `fluister` 36; achterstevoren is terug naar idle |
| `fluister` | 43, lus | fluisteren met de hand voor de mond |
| `blik` | 12 | vanuit `fluister` 35 of 36: hij stopt en kijkt de speler aan; houd beeld 11 vast; achterstevoren is terug |
| `draai` | 43 | begint in de **gespiegelde** idle (kijkt naar rechts) en eindigt met zijn rug naar ons; sluit aan op `rug` 5 of 6; achterstevoren is terug |
| `rug` | 11, lus | fluisteren met zijn rug naar ons; ongelijke duur per beeld, zie de json |

De sets `draai` en `rug` nooit spiegelen: dan zit het kistje onder de verkeerde arm.

## Gedrag (wens van Tom)

- Hij wandelt rustig, houdt stil bij iemand en fluistert een tijdje, dan loopt hij door.
- **Het fluisteren mag geen korte lus lijken.** Speel stukken in wisselende volgorde uit een knikkerzak (regel 16): klein
  knikken (beelden 3 tot 29), dichtbij blijven (24 tot 29 heen en terug), overeind en weer naar voren (29 tot 42, dan 0 tot 3).
  Voorstel: 10 tot 20 s per gesprek. Zie `scene_voorkant.mp4`.
- **Komt een speler dichtbij, dan stopt hij, kijkt hem aan (`blik`) en wacht tot hij weg is.** Dan fluistert hij verder. Zie `betrapt.mp4`.
- **De rug-variant** kan alleen als hij naar rechts iemand voorbij is gelopen en zich naar hem omdraait. Zie `scene_rug.mp4`.
- E bij hem opent zijn winkel. Van fluisteren of lopen altijd eerst netjes terug naar rust, nooit een sprong (zoals Bibi Shani).

## Zijn winkel

- **Hij verkoopt in het begin alleen het gif voor de speer: `gif` ("Poison").** Dat verkoopt Duka nu nog.
- Zijn scherm werkt zoals de mantel van Kivuli en de riem van Shani (`kivMantel`, `kivMantelToon`, `mantelVan`): hij houdt
  zijn kistje voor je open, met zes leren lapjes. Haken in % van de plaat:
  `[33.5, 47.0], [49.0, 47.0], [64.7, 47.0], [33.5, 66.0], [49.0, 66.0], [64.7, 66.0]`, haakmaat in de mockup 15,5% x 17%, prijsje `bottom: -5%`.
- De code kent nu twee eigenaren (Kivuli, of anders Shani: `M === kiv`, `M === shaniWaar`). Een derde erbij vraagt om al die plekken.
- `gif` heeft in de winkellijst nu geen eigenaar (Kivuli's spullen hebben `kivuli: true`, die van Shani `shani: true`). Waar `gif` nog zit: `MPC_WINKEL` (Co-op, 25 goud, na ronde 12
  duurder), `WK_SOLO_WAAR` en `GOUD.gif` (buiten Co-op, 40), verkopen en undo (`mpcVerkoop`, `mpcAfgeef`), de drops en `notities/gif.md`.
- De mockup toont drie flesjes: dat zijn voorbeelden. Eigen flesjes (vorm) en meer soorten gif komen op een ander moment.

## Nog niet klaar, komt later

- **De stem is opgenomen (24-12-2026), de bestanden komen nog.** Stem "Jeradi" in ElevenLabs, Eleven v4, stability 40, similarity 75,
  van elke regel twee versies; Tom kiest en downloadt ze. Bouw de haken voor geluid alvast in en laat ze stil zolang er geen
  bestand is, zonder 404. Geen lach: die is van Kivuli.
- **De teksten staan vast** (akkoord van Tom, 24-12-2026):

| moment | tekst |
| --- | --- |
| fluisteren, een opname van 29 s, in zeven stukken te knippen | "She has seen you. Out of all dis people... you." / "She does not choose often." / "You will follow Dem. Dey do not ask twice." / "You tink you can say no. Everybody tinks so." / "Walk away, if you like. Dey are already behind you." / "Listen, at night. In de dry grass. Dat is not wind." / "And when de mist comes... do not hold your breath." |
| betrapt | "...Yes?" (ook een kortere "Yes?" opgenomen) |
| groet | "Peace. You look tired." / "Ah. You came closer." |
| uitstalling | "Look. Do not touch." / "Small bottles. Long sleep." |
| koop | "Good. Dey like dat." / "Now you carry a little of Dem." |
| te weinig goud | "Not enough. I can wait." |
| al gekocht | "Enough for one day." |
| afscheid | "Go. We will see you." |
| losse geluidjes | een droog kuchje, en "Mm-hm." |

- **Zijn naam is Jeradi.** "Gerard" is alleen de codenaam en komt nergens in beeld.

## Vragen aan Tom, voor er gebouwd wordt

Stel ze in kleine groepjes, met een voorstel erbij. Kijk eerst in de code hoe Kivuli en Shani het doen, vraag niet wat daar al staat.

1. **Plek per map** (map voor map: The Dye Yard, Ishmul met de Water Court, The Raid on Ndarakwe, The Heist en The Caravan): komt
   hij er, en waar precies? Loopt hij een pad of staat hij stil, en bij wie fluistert hij?
2. **Wanneer**: alleen tussen de rondes, of ook tijdens een ronde? En wat doen vijanden en klappen van spelers met hem?
3. **Hoe vaak**: elk bezoek, of een deel ervan (knikkerzak, welke verhouding)? Vanaf welke ronde?
4. **Samen met anderen**: mag hij er zijn als Duka, Kivuli of Shani er ook is?
5. **Wat hij heeft**: alleen het gif. Hoeveel per bezoek, een per speler of een voorraad voor het team? Zelfde prijs?
6. **Duka**: stopt die helemaal met gif? Wat dan als Gerard er niet is, en in de winkels buiten Co-op Survival (levels, Co-op
   episodes, solo Survival) waar hij niet komt?
7. **Stokspelers** kunnen niets met speergif: wat zien zij als ze hem aanspreken?
8. **Verkopen** aan hem (40%, zoals bij de anderen)?
9. **Naambordje**: staat er "Jeradi" boven hem, of blijft hij naamloos tot je hem aanspreekt?
