# Jasusi, de spion

Een saboteur, geen vechter. Hij vermomt zich als dadelverkoper en heeft een simpele dolk.
Hij heeft maar een leven: een treffer is dood, daarom is er geen "geraakt"-animatie.

## Wat hij doet (wens van de opdrachtgever)

- **The Raid:** spionnen spawnen in het dorp en er komt een melding in het spel:
  "Spies have been spotted in the village". Dat dwingt de spelers soms terug te gaan.
  Ze vallen de poort van binnenuit aan, en als die kapot is het hoofdgebouw.
  Alleen als een speler binnen een bepaalde afstand is en te raken is, stoppen ze en vallen ze die speler aan.
- **Andere levels:** gewoon een simpele vijand.
- **Goedzak-modus:** voor de onthulling loopt hij als vriendelijke dadelverkoper rond. Af en toe
  groet hij of biedt hij dadels aan (een beetje interactie als een speler in de buurt komt). Daarna
  de onthulling met de lach, en vanaf dan is hij vijand.

## Sets

Alle frames op 24 fps, magenta weggekeyd, verkleind naar de helft van de Grok-clip.
Elke set staat op zijn eigen vierkante canvas (`canvas` in `jasusi.json`); `voet_y` is de
mediaan van de onderkant van de figuur in die set (pixels vanaf boven), om hem op de grond te zetten.
Alle sets komen uit hetzelfde personage op ongeveer dezelfde schaal.
De frames staan op 256 kleuren per frame (`tools/figuur_palet.py`, 26-12-2026); de volle kleur staat in de geschiedenis van git.

| set | frames | soort | wat |
|---|---|---|---|
| `idle` | 47 | lus | vechthouding, laag, dolk in de achterste hand |
| `ren` | 24 | lus | renlus (voor een gevecht, op weg naar een speler) |
| `sluip` | 68 | lus | sluiplus (op weg naar de poort of het hoofdgebouw) |
| `herstel2` | 24 | eenmalig | keuze uit `herstel` met een eigen duur per beeld en een rustige muts (`JAS_FEL`, alleen Test 117) |
| `wankel` | 24 | eenmalig | zijn steek ketst af op je blok: achterover, de dolk los en weer gevangen, een stap terug (`jasWankel`, alleen Test 117) |
| `friemel` | 51 | lus | saboteren: stiekem friemelen, schouder naar de camera (duur per beeld in `JAS.sets.friemel.ms`) |
| `buit` | 32 | eenmalig | met zijn buit in zijn handen lachen; het voorwerp zit er niet in (`JAS_BUIT`) |
| `buithand` | 32 | hoort bij `buit` | alleen de vingers die voor het voorwerp zitten, zelfde nummers |
| `aanval` | 214 | eenmalig | zie hieronder |
| `dood` | 100 | eenmalig | komt overeind, hand op de borst in ongeloof, zakt door de knieen en valt opzij; laatste frame blijft liggen |
| `onthul` | 70 | eenmalig | dadelverkoper lacht vriendelijk, lach wordt kil, gooit de mand weg, dolk verschijnt plots in zijn hand, zakt in een hurk |
| `doek` | 32 | eenmalig | vermomd als burger: gooit een oude blauwe doek van zich af; in de eerste 12 beelden zit de schuifrand (`tools/jasusi_doek.py`), daarna `onthul` 42 |
| `doekweg` | 14 | eenmalig | de losse doek die wegwaait, zonder hem |
| `groet` | 76 | eenmalig | goedzak: buigt beleefd zijn hoofd naar iemand en komt weer glimlachend overeind |
| `aanbied` | 90 | eenmalig | goedzak: stapje naar voren, houdt de mand met dadels uit naar links, trekt hem terug |
| `loop` | 24 | lus | goedzak: loopt vriendelijk met de mand op zijn plek (1 s, twee stappen); verplaats hem in code |
| `kijk` | 69 | eenmalig | goedzak: staat stil, ogen schieten opzij, kijkt snel over zijn schouder en daarna weer onschuldig naar voren; af en toe tussen het lopen, bijvoorbeeld eens per 8 tot 15 s |
| `herstel` | 74 | eenmalig | na de steek (aanval 124): de arm valt door, de dolk gaat voor zijn borst over naar de andere hand en naar zijn heup, terug naar de idle (Grok-clip, `tools/jasusi_herstel_inzet.py`) |
| `inzet` | 22 | eenmalig | uit de ren (ren 22) afremmen en doorzakken in de hurk, reist 64 px naar voren; de aanval gaat verder op frame 12 (Grok-clip, canvas 640) |

In de goedzak-sets en in de onthulling tot het moment dat hij de dolk pakt is de dolk achter zijn rug weggehaald.

### Aanval (`aanval`)

Opgebouwd uit drie clips (`bron/aanval_reeks.json`):
- frames 0 tot 27: de tell, hij zakt heel laag weg
- 28 tot 45: korte hold en opveren
- 46 tot 122: de steek van onder schuin naar boven, het hoogste punt rond frame 122 (treffer)
- 123 tot 170: herstel
- 171 tot 213: terug naar de idle (sluit aan op `idle`)
Samen 8,9 s; de opdrachtgever vond de steek eventueel nog wat traag, versnellen mag in code.

### Aansluitingen

- `onthul` eindigt in een hurk met de dolk in de VOORSTE hand; `idle` heeft hem in de achterste hand.
  Die sluiten niet naadloos aan. Laat hem na de onthulling meteen sluipen of rennen, dan valt de sprong weg.
- `aanbied` eindigt een klein stukje links van waar hij begon (het stapje); schuif hem mee of laat het zo.

## Geluid

`sounds/jasusi_lach.mp3` (2,75 s): verraderlijke lach (ElevenLabs). Hoort bij `onthul`, start op
frame 13 (de knip naar de kille grijns, ongeveer 0,5 s in de set).

Stem (ElevenLabs, stem "SPY DATES": Egyptische dadelverkoper, Eleven v4; teksten in `claude/spy_stem.md` in het project),
getrimd en genormaliseerd zoals de stem van de gids:

| bestand | tekst | wanneer |
|---|---|---|
| `jasusi_dadels.mp3` (3,9 s) | "Dates! Sweet dates! Very sheap, my friend!" | goedzak, bij `aanbied` |
| `jasusi_groet_ahlan.mp3` (1,7 s) | "Ahlan, ahlan!" | goedzak, bij `groet` |
| `jasusi_groet_salaam.mp3` (1,5 s) | "Salaam, my friend." | goedzak, bij `groet` |
| `jasusi_groet_effendi.mp3` (3,1 s) | "Ah, effendi! Welcome, welcome." | goedzak, bij `groet` |
| `jasusi_lach_kort.mp3` (2,6 s) | sluwe lach | onthulling, als variant naast `jasusi_lach.mp3` |
| `jasusi_vloek.mp3` (1,1 s) | "Ya homar!" (Egyptisch: jij ezel) | bij een aanval of na de onthulling |
| `jasusi_sterf.mp3` (2,8 s) | "Aagh... my dates..." | bij `dood` |
| `jasusi_adem.mp3` (0,3 s) | geperst ademstootje, uit `bron/adem_spydates_v2.mp3` (2,55 s) | bij de steek, als hij niet vloekt |
| `jasusi_verraad.mp3` (1,6 s) | "Ze gate opens from inside!" (snel) | The Raid, op weg naar of bij de poort |

De drie groeten en de lachen gaan uit een dubbele knikkerzak (regel 16). Gekoppeld in het spel (`jasLachKijk`, `JAS_STEM`, zie `notities/spion.md`) en in het offline-manifest.

## Bron

`bron/` bevat de Grok-clips met de Grok-ID in de naam (regel 18) en de reeksen waaruit de sets zijn geknipt.
Ontwerp: dadelverkoper `ebfbf00d-63e9-4226-80d3-c223a412ce8e`, vechthouding `c824de4f-a8f6-4cef-b224-c330f38adcb9`.
De doek (29-12-2026): clip `6f043293-2f2a-48b4-9ccf-4918158283d9`, beelden `077f033c-adab-4663-a4a4-109c1e4db66f` en `91e9bf35-89ed-4469-ac41-d5f189961c93`.
Startbeelden van 29-12-2026: friemelen `e62c9c9e-4242-4b6f-9518-8e99dd07974f`, buit `27a05299-2e21-49c0-8af6-eafe922a5506`.
