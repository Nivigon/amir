# Martine (codenaam), de gifvrouw

Overdracht van het ontwerpwerk in claude.ai (15 tot 17-12-2026). Hier staat wat er is, wat bruikbaar is en hoe de clips
aan elkaar sluiten. Nog niets is in het spel gebouwd.

## Wie ze is

Een slangenvrouw met een bronzen halfmasker, zwarte kap en mantel, saffraangele sjerp, een leren schoudertas, en de
zwart-gele slang **Nyoka** om haar nek. Ze is geen winkelier: ze is een **zeldzame quest**. Ze is de verleidende slang uit
het paradijs (Adam en Eva, de appel): ze verleidt tot iets, door hoe ze praat en beweegt. Amir is een jonge man; het gaat
niet om Amir verleiden. Haar gezicht zit achter het masker, dus lachen en verleiden zitten in haar stem (ElevenLabs) en in
haar bewegingen.

Quest (besluiten van Tom, nog aan te passen):
- Een zeldzame drop: een gebroken amulet met een cryptische hint. Haar plek ligt per map vast, de hint is per map anders.
  Een teken bij het huis (groene mist onder de deur) mag. Informatie over haar bij de Water Court in Ishmul.
- In Co-op de waarschuwing "Never go alone", solo "Be prepared".
- Ze maakt het amulet heel als je haar groene geesten (spirit warriors, mistversies van bestaande vijanden) verslaat.
  Wie sterft krijgt geen amulet. Je kiest niet voor "je ziel geven": je zoekt haar op of niet.
- De winnaar krijgt het amulet, de party een kleine buff.
- Een gevuld amulet geeft de keuze: Toxin Heart (als je geraakt wordt kan hij afgaan: je verliest een half leven en de
  aanvaller raakt vergiftigd) of een immuniteit (fosfor en schorpioen, of zwarte en blauwe slang).
- Twijfel: het amulet licht op in je inventaris als ze in de buurt is.
- De gewone gifspullen gaan naar een kruidenier die nog gemaakt wordt.

## Bronnen (`bron/`)

Alle clips 24 fps, 6 s (145 frames), behalve de binnenkomst (10 s). Let op: de drie idles en weglopen zijn **928x928**, de
rest is **1168x784** (3:2). Grok kadreert en zoomt per clip anders: schaal elke clip apart op haar lichaamshoogte
(kap tot voetzool in V1) en zet de voeten op een vaste grondlijn. Key op magenta met de verhouding `min(r,b) - g`
(niet alleen afstand), daarna een despill op de rand.

| bestand | wat | bruikbaar |
| --- | --- | --- |
| `basis_v1_96f59fff-…` | V1, de basishouding (idle-pose): driekwart naar links, hand bij haar kin, Nyoka op haar vingers | referentie |
| `rugbeeld_076e40dc-…` | rugaanzicht, begin van de binnenkomst | referentie |
| `binnenkomst_777256ca-…` (10 s) | rug naar je toe, kijkt over haar schouder, draait met echte passen naar voren | 0 tot eind; eindigt in driekwart, hand nog langs haar zij |
| `overgang_idle_eca9fe7d-…` | van het eind van de binnenkomst naar V1: hand naar de kin, slangenkop op haar vingers | 0 tot 2,5 s beweging, daarna V1 |
| `idle_subtiel_ab183def-…` | standaard idle: stil, alleen ademen, tong van Nyoka af en toe | lus nog meten |
| `idle_fluisteren_08a005d8-…` | alternatieve idle: aait Nyoka, hij fluistert in haar oor | knip 3,8 tot 4,6 s weg (kijkt in de camera) |
| `idle_wiegen_f7927798-…` | heupen wiegen, kop komt omhoog | reserve |
| `loop_pose_213ce2fb-…` | loop-pose, bron van de walk | referentie |
| `walk_voor_47b4e75b-…` | walk naar links, voorkant (driekwart) | lus: frames 42 tot 78 (36 frames, 1,5 s, twee passen), naadloos |
| `draai_a_7d869214-…` | draai van walk voor naar rug-walk (echte passen, kijkt Amir aan rond 3,5 s) | 2,9 tot 4,5 s |
| `walk_rug_d0a37437-…` | walk naar rechts, driekwart van achteren, tas links in beeld | lus: frames 50 tot 90 (40 frames, 1,67 s) |
| `draai_b_2844a2fe-…` | draai van rug-walk terug naar walk voor, via rechts | vanaf ~2,4 s (instappen), eindigt exact in walk voor (1,75 s) |
| `weglopen_ff3e4026-…` | wegloop-walk met de rug naar je toe (de kelder in) | tas zit hier aan de andere heup: NIET mengen met de cirkel |
| `leun_pose_452ed241-…` | leunpose: buigt naar links tot ooghoogte, handen op de rug | let op: het Grok-beeld heeft linksonder een hagedisje, wegvegen |
| `leunen_in_9f989628-…` | walk voor naar leunpose | 0 tot 4,5 s (de hold aan het eind is het moment voor haar lach via geluid) |
| `leunen_uit_1f013dcb-…` | leunpose terug naar walk voor | vanaf 1,25 s; Grok zoomt tijdens het lopen uit: per frame schalen |
| `aanbod_pose_b83b2b3f-…` | piek van het aanbod: arm uit, palm open, Nyoka ligt bovenop haar arm met zijn kop in haar hand | referentie |
| `aanbod_in_04722380-…` | V1 naar aanbod: arm gaat uit (vanaf ~1,6 s), Nyoka glijdt bovenop de arm naar haar hand en komt in een S omhoog | heel; de terugweg is deze clip achterstevoren |
| `aanbod_kopje_20d3d1cd-…` | begin en eind = aanbodpose: Nyoka komt omhoog en geeft haar een kopje tegen haar wang (3,0 tot 4,6 s) | heel; eindigt met de kop laag in haar hand |

## Ketens

**Binnenkomst:** rugbeeld-idle, `binnenkomst` (heel), `overgang_idle` (0 tot ~2,5 s), dan `idle_subtiel` in een lus.

**Om Amir heen lopen** (cirkel): `walk_voor` (lus) naar links, `draai_a` 2,9 tot 4,5 s, `walk_rug` (lus) naar rechts,
`draai_b` vanaf ~2,4 s, en terug in `walk_voor`. De draaien zijn de diepte: zet haar in de engine achter Amir tijdens de
rug-walk en ervoor tijdens de walk voor. De naden zijn gemaakt met dezelfde aansluitframes, maar nog niet nagemeten op
scherpe frames: meet ze (afstandsmatrix) en kies per naad het beste frame.

**Leunen** (tijdens de cirkel): `walk_voor`, `leunen_in` 0 tot 4,5 s, hold, `leunen_uit` vanaf 1,25 s, `walk_voor`.

**Aanbod met Nyoka** (vanuit de idle): `aanbod_in` heel, eventueel `aanbod_kopje` heel, dan terug met `aanbod_in`
**achterstevoren**: na het kopje vanaf frame ~91 (op 24 fps; 3,8 s, waar de kop laag in haar hand ligt), zonder kopje
vanaf het eind. Het stuk waarin de arm terugkomt (in de omgekeerde volgorde van ~1,6 s naar 0) op dubbele snelheid, zodat
de arm terugschiet naar V1. Een terugclip uit Grok mislukte twee keer (slang door de arm, of slang valt weg): niet opnieuw
proberen.

Afgekeurd en daarom niet hier: de lachclips (handgebaar dat op zwaaien leek), de eerste aanbodclips (slang ging door haar
arm), de oude omdraai-clips.

## Proeven (`proef/`)

Losse pagina's uit claude.ai, met `python3 -m http.server` te openen:
- `kelder.html`: donkere kelder uit spelassets met dansende groene gifmist om haar heen. Mist is code, niet Grok
  (halfdoorzichtige mist keyt slecht): rookwolkjes met ruis (`kelder/rook.png`, 6 stuks, ~90 wolkjes), drie dansende
  linten, grondmist, stipjes, een lichtkaart (multiply). Achterste laag met haar silhouet eruit geknipt, voorste laag onder
  borsthoogte zodat het masker leesbaar blijft.
- `droom.html`: de droomwereld met een geestbandiet. Mist neemt de kelder over, zwart, lichtgevende vloer met grondmist en
  spiegeling, een gloeiende plek waar de geest uit omhoog kruipt (afgeknipt op de vloerlijn), hij loopt op Amir af, haalt
  uit en lost op in een gifwolk (ruismasker `droom/oplos.png`, 20 stappen met een lichte rand). Geest: bandietframe groen
  getint (alpha 0,5) zodat de lijnen blijven, golvende stroken, gloed. Let op: de bandietsheets hebben zwakke alpha-ruis
  (<16) over de hele cel, die eerst op 0 zetten, anders zie je rechthoeken.

De webp's in `proef/` (idles) zijn screenshotkwaliteit, alleen voor de proef. Voor het spel: frames uit de mp4's in `bron/`.
