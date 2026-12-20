# Licentielog: wat er met ElevenLabs en Grok gemaakt is

Wat dit is: het bewijs dat stemmen, geluiden en beelden voor Amir gemaakt zijn terwijl Tom een betaald abonnement had.
Bij ElevenLabs hangt het commerciële gebruiksrecht af van het abonnement op het moment van maken; bij Grok geldt
hetzelfde voor beelden die in het spel komen. Begonnen op 19-12-2026 (besluit van Tom).

## Afspraken

- **Alles wat Claude in ElevenLabs maakt, komt hier meteen in**, in dezelfde taak, ook wat (nog) niet in het spel komt.
  Tom heeft gezegd: wat Claude voor hem in ElevenLabs maakt, komt van zijn betaalde account.
- **Een Grok-beeld komt erin zodra het goedgekeurd is** en in `bron/` belandt, met de Grok-ID voluit (36 tekens, regel 18).
- Wat Tom zelf maakt zonder Claude, zet Claude erbij als Tom het noemt.
- Een regel gaat er nooit meer uit. Wordt een bestand vervangen, dan krijgt het nieuwe een eigen regel.
- Tom bewaart zelf de facturen van ElevenLabs en Grok; die bewijzen het abonnement op die datum.

## Abonnementen

| dienst | betaald sinds | plan | bron |
| --- | --- | --- | --- |
| ElevenLabs | nog op te zoeken (Tom, 19-12-2026) |  |  |
| Grok | nog op te zoeken (Tom, 19-12-2026) |  |  |

## Log vanaf 19-12-2026

| datum | dienst | wat | bestand(en) in de repo | stem of prompt, Grok-ID | door |
| --- | --- | --- | --- | --- | --- |
| 19-12-2026 | ElevenLabs (Voice Design v4) | stem "Bibi Shani" ontworpen, variant 1.3 van 3 opgeslagen | (geen bestand; stem in het account) | beschrijving: "Middle-aged East African market woman in her late forties, thick Swahili coastal accent from Mombasa or Zanzibar. Warm, rich, medium-low voice with a slight smoky grain. Unhurried, sing-song rhythm, she smiles while she talks. Friendly and motherly on the surface, but a little sly and knowing underneath, like she knows more than she says. Rough, imperfect English. Clean recording."; script: "Karibu, karibu! Mm, you look tirsty, my child. ..." | Claude, betaald account van Tom |
| 19-12-2026 | ElevenLabs (Text to Speech, Eleven v4) | elf stemregels en geluidjes van Bibi Shani, van elk de eerste versie (de tweede versies staan alleen in de History) | `sounds/shani/*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-19T22_35_31` tot `T22_38_57_Bibi_Shani_s0_sim75_v4.mp3` en `sounds/shani/bron/sawasaw.mp3` (branch claude/shani-mvp) | stem Bibi Shani; teksten per bestand in `sounds/shani/README.md` | Claude, betaald account van Tom |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4) | zeven regels van Bibi Shani voor de amuletquest (bekijken, hmm, slaapt, vol, spreuk slang, spreuk schorpioen, wakker), van elk de eerste versie; verder gemaakt en niet gebruikt: vier proefregels voor de boze Shani tegen het kind (Walk don't run, Does your mama know, You have eyes use dem, Hey watch out) en "Watch out!" met grunts | `sounds/shani/amulet_*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T13_00_09` tot `T13_02_15_Bibi_Shani_s0_sim75_v4.mp3` en `amulet_slaapt_origineel.mp3` (branch claude/shani-mvp) | stem Bibi Shani; teksten in `sounds/shani/README.md` | Claude, betaald account van Tom |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4, Stability 0,40) | zes regels van Bibi Shani voor de amuletquest (eerste keer slang, eerste keer schorpioen, gebonden aan Nightfang, Moonwind Viper en Stoneglow, nog niet vol), van elk de eerste versie | `sounds/shani/amulet_eerst_*.mp3`, `amulet_gebonden_*.mp3`, `amulet_nietvol.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T21_21_24` tot `T21_23_20_Bibi_Shani_s40_sim75_v4.mp3` (branch claude/shani-mvp) | stem Bibi Shani; teksten in `sounds/shani/README.md` | Claude, betaald account van Tom |

## Van voor 19-12-2026 (na te lopen)

Zodra de startdatum van de abonnementen bekend is, loopt Claude de bestaande stemmen, geluiden en Grok-bronnen na
(eerste commit per bestand) en zet ze hierboven of hier, met "betaald" of "nog niet betaald".

- Stemmen en geluiden: `sounds/` en de submappen, `design/tutorial/stem/`, `enemies/*/bron/`; de opgeslagen stemmen
  in ElevenLabs staan in `notities/audio.md`.
- Grok-beelden: de `bron/`-mappen naast de assets.
