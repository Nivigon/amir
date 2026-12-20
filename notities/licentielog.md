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
| 20-12-2026 | Grok Imagine | Bibi Shani, drie variaties: piekbeelden (image-to-image vanaf de basis 2f8591b7-e6b8-493b-91f9-a5b5b9b9e9fb) en clips heen en terug | `karakters/shani/{schenk,boos,schap}/`, clips in `karakters/shani/bron/` | piekbeelden 4eea42ea-0953-4a9d-9f16-f416889fc7b3 (schenken), e570a8b4-99b7-451c-b621-fd5dc0db9afa (boos), 8850e7b6-5ae4-4369-ae77-9c8b586195ce (plank); clips 944041c2-0381-4df0-be63-8b7cae5fce68, 58bf3d45-4ce1-4a96-b5da-3a07fe228b6e, 5327d11c-171c-4cc9-9441-00dc97459d38, 068de921-1fd8-45e7-a6b1-d89d87e4118d, 8635ecca-bbfc-48c1-b3bc-9620195ecd5c, 08e60da4-ce19-4307-840f-98b3f2897d6f | Claude in Toms Grok |
| 20-12-2026 | (van Tom, waarschijnlijk ElevenLabs) | "Watch out!" van Bibi Shani naar het kind | `sounds/shani/boos_watchout.mp3`, origineel `sounds/shani/bron/watchout.mp3` | nog aan te vullen door Tom (stem, dienst) | Tom |
| 20-12-2026 | Grok Imagine (beeld en video) | alle Grok-bronnen van Andre, de huurling (13 t/m 20-12-2026): ontwerpen, startbeelden, clips, ook afgekeurde pogingen | `karakters/andre/bron/grok/` (92 bestanden); de animaties die eruit komen in `karakters/andre/` | volledige Grok-links per bestand in `karakters/andre/bron/grok/LEESMIJ.md` | Claude en Tom, betaald account van Tom |
| 20-12-2026 | Grok Imagine | Bibi Shani met amulet: piekbeelden (houding amulet, bestuderen) en vier clips | `karakters/shani/amulet_*/`, clips in `karakters/shani/bron/amulet*.mp4` | piekbeelden c9b70fdd-1b1c-4c55-b4ad-6dff233c2996, ceb8307b-3958-45ef-ab8c-a7fcddd1fdf2; clips 88d7ba6c-ae87-442b-99cd-1dbbe66a9e96, 944e56ef-7b31-48c8-b6e8-7fea6cc6a02f, 58639905-c97d-4d20-bb94-dfab2aec9cc8, fa2e06f6-691c-4421-8b46-894858483f3e | Claude in Toms Grok |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4) | zeven stemregels van Bibi Shani voor het amulet (Tom) | `sounds/shani/amulet_*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T13_00_09` tot `T13_02_15_Bibi_Shani_s0_sim75_v4.mp3` en `bron/amulet_slaapt_origineel.mp3` | stem "Bibi Shani", teksten en toon-tags in `sounds/shani/README.md` | Tom |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4, Stability 0,40) | zes stemregels van Bibi Shani voor de amuletquest (eerste keer, gebonden, niet vol) (Tom) | `sounds/shani/amulet_{eerst,gebonden,nietvol}*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T21_21_24` tot `T21_23_20_Bibi_Shani_s40_sim75_v4.mp3` | stem "Bibi Shani", teksten in `sounds/shani/README.md` | Tom |

## Van voor 19-12-2026 (na te lopen)

Zodra de startdatum van de abonnementen bekend is, loopt Claude de bestaande stemmen, geluiden en Grok-bronnen na
(eerste commit per bestand) en zet ze hierboven of hier, met "betaald" of "nog niet betaald".

- Stemmen en geluiden: `sounds/` en de submappen, `design/tutorial/stem/`, `enemies/*/bron/`; de opgeslagen stemmen
  in ElevenLabs staan in `notities/audio.md`.
- Grok-beelden: de `bron/`-mappen naast de assets.
