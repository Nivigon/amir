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
| 20-12-2026 | Grok Imagine | de vier tassen: Ochre Pouch, Trader's Sack, Hunter's Pack (goedgekeurd, Tom downloadde het vel) | `items/tassen/bron/grok-image-448b548a-2b06-4212-a077-c004bb95c4af.jpg`, `items/tassen/ochre_pouch.png`, `traders_sack.png`, `hunters_pack.png` | `448b548a-2b06-4212-a077-c004bb95c4af` | Claude |
| 20-12-2026 | Grok Imagine | de kleinste tas, Cloth Bundle (goedgekeurd, Tom downloadde het vel) | `items/tassen/bron/grok-image-05f26d35-8f6a-480b-acb4-e3d778cd2dfb.jpg`, `items/tassen/cloth_bundle.png` | `05f26d35-8f6a-480b-acb4-e3d778cd2dfb` | Claude |
| 20-12-2026 | Grok Imagine | Bibi Shani, drie variaties: piekbeelden (image-to-image vanaf de basis 2f8591b7-e6b8-493b-91f9-a5b5b9b9e9fb) en clips heen en terug | `karakters/shani/{schenk,boos,schap}/`, clips in `karakters/shani/bron/` | piekbeelden 4eea42ea-0953-4a9d-9f16-f416889fc7b3 (schenken), e570a8b4-99b7-451c-b621-fd5dc0db9afa (boos), 8850e7b6-5ae4-4369-ae77-9c8b586195ce (plank); clips 944041c2-0381-4df0-be63-8b7cae5fce68, 58bf3d45-4ce1-4a96-b5da-3a07fe228b6e, 5327d11c-171c-4cc9-9441-00dc97459d38, 068de921-1fd8-45e7-a6b1-d89d87e4118d, 8635ecca-bbfc-48c1-b3bc-9620195ecd5c, 08e60da4-ce19-4307-840f-98b3f2897d6f | Claude in Toms Grok |
| 20-12-2026 | (van Tom, waarschijnlijk ElevenLabs) | "Watch out!" van Bibi Shani naar het kind | `sounds/shani/boos_watchout.mp3`, origineel `sounds/shani/bron/watchout.mp3` | nog aan te vullen door Tom (stem, dienst) | Tom |
| 20-12-2026 | Grok Imagine (beeld en video) | alle Grok-bronnen van Andre, de huurling (13 t/m 20-12-2026): ontwerpen, startbeelden, clips, ook afgekeurde pogingen | `karakters/andre/bron/grok/` (92 bestanden); de animaties die eruit komen in `karakters/andre/` | volledige Grok-links per bestand in `karakters/andre/bron/grok/LEESMIJ.md` | Claude en Tom, betaald account van Tom |
| 20-12-2026 | Grok Imagine | Bibi Shani met amulet: piekbeelden (houding amulet, bestuderen) en vier clips | `karakters/shani/amulet_*/`, clips in `karakters/shani/bron/amulet*.mp4` | piekbeelden c9b70fdd-1b1c-4c55-b4ad-6dff233c2996, ceb8307b-3958-45ef-ab8c-a7fcddd1fdf2; clips 88d7ba6c-ae87-442b-99cd-1dbbe66a9e96, 944e56ef-7b31-48c8-b6e8-7fea6cc6a02f, 58639905-c97d-4d20-bb94-dfab2aec9cc8, fa2e06f6-691c-4421-8b46-894858483f3e | Claude in Toms Grok |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4) | zeven stemregels van Bibi Shani voor het amulet (Tom) | `sounds/shani/amulet_*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T13_00_09` tot `T13_02_15_Bibi_Shani_s0_sim75_v4.mp3` en `bron/amulet_slaapt_origineel.mp3` | stem "Bibi Shani", teksten en toon-tags in `sounds/shani/README.md` | Tom |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4, Stability 0,40) | zes stemregels van Bibi Shani voor de amuletquest (eerste keer, gebonden, niet vol) (Tom) | `sounds/shani/amulet_{eerst,gebonden,nietvol}*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T21_21_24` tot `T21_23_20_Bibi_Shani_s40_sim75_v4.mp3` | stem "Bibi Shani", teksten in `sounds/shani/README.md` | Tom |
| 20-12-2026 | Grok Imagine | werkplek van Bibi Shani: 18 losse spullen, drie varianten per item (werktafel, vijzel, kookpotje, potjes, kruidenbosjes, mand) | `design/shani/werkplek/bron/` (originelen, naam = item + Grok-ID), uitgeknipt in `design/shani/werkplek/` | b5b350c0-f15f-4590-b4c2-aa835a521919, 4549eb56-cacf-4a4e-9c81-26d4bc363225, 0ee59033-e5f8-4364-8e6e-1bb30f1f3063, a0a2fe2f-c5b7-4988-9166-0618731aff6f, cf7f79a0-79d5-468f-8c36-8c6fca4d391a, 2d92a166-9cc4-4cf5-92b4-c6eee5e32973, d48ac43e-7309-4f31-aa4c-c9f4ff9f7e6b, 5137dded-e9aa-4849-8204-e325a3d76e4f, 33cc583b-dc11-48ef-b508-aa0ee77f140a, c7271a4b-c09d-4aca-9ffd-76bfd797a834, 0453267b-2ca7-4d34-af4e-887eb459fcf3, b47c7c83-c73d-4139-a02d-025f215b1668, b36bdfc9-1eee-4637-ba1d-36eeaf2f20f2, f29c6be2-a571-47de-9cb4-df1e05c5cbc9, 290818ca-7412-4847-90cb-886f0a754eb7, e1e675bc-d18d-4126-8975-e867f1ee552c, 7cb62c44-2638-4d1c-97bf-41abb5d4e8e9, 1fd07b6a-4e27-425a-b442-a4e1d638eb05 | Claude in Toms Grok |
| 21-12-2026 | Grok Imagine (edit) | bres in de looprand van de arena, vier voorstellen als edit van een uitsnede van `design/arena/achter4_leeg.webp` (x 1120-1710, y 380-1144): drie met de eerste prompt (V-inkeping, looprand bleef heel), een met de tweede (looprand doorgebroken). Afgekeurd (looprand bleef heel of las niet als val) | geen | beb51dfb-65ec-4c32-b4bd-1180ea0029ed, 44abb15d-bdae-4cb9-8bed-82e423ab1687, 56f30ba2-9a9f-4fc4-aa3f-b66ede3dc565 (prompt 1), f1469034-bb5c-401c-9389-df88371b4f58 (prompt 2) | Claude in Toms Grok |
| 21-12-2026 | Grok Imagine (edit) | bres in de looprand van de arena, ronde 2 (Tom: je moet duidelijk zien dat je valt, een gat om overheen te springen): drie voorstellen met een strengere prompt (geen looprand tussen de breukranden, donkere holte), zelfde uitsnede. Gekozen: 45950034 als `bres1` en 0676acb0 als `bres2` | `design/arena/bres1.webp`, `design/arena/bres2.webp` (bron in `design/arena/bron/`) | 45950034-8d28-4f9c-b5b1-c7531339fac9, 31becb26-6823-4210-a8ea-b94dbcc64e94, 0676acb0-59e8-4a52-a60c-2f3b8af6a184 | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (edit) | bres in de looprand, zonder het puin aan de voet (Tom: puin later los, voor interactie): edit van de gekozen E en G, "remove the heap of fallen rubble". Kader bleef gelijk; bij G vulde Claude een strook straatstenen onderaan op met de muur erboven | `design/arena/bres1_kaal.webp`, `bres2_kaal.webp` (het puin apart: `bres1_puin.webp`, `bres2_puin.webp`) | 265f2310-5d2b-47d6-973a-c5ae7783d980 (van E), 5611a49f-049d-46f6-85a3-ffc24c190a33 (van G) | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (nieuw, stijlref de uitsnede van de arenamuur) | richels om naar de looprand van de arena te klimmen: een zwevende richel die uit de muur steekt, met een zichtbaar loopvlak (Tom: de opstapjes hebben geen diepte). Drie voorstellen: A leemplaat met straatstenen, B straatstenen op drie houten balkkoppen, C zandstenen plaat. Nog niet gekozen | (nog geen) | e9e0adcf-0bd4-42b5-8023-75ac3a4f48ad (A), 1ab40f02-b924-475d-b4b9-cdf0c8ffeb2e (B), 06d36888-a283-4bd4-8bb5-e9bd955e4f23 (C) | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (edit van richel B) | richel B met een twee keer zo diep loopvlak (Tom: de richels zagen er minder diep uit dan de looprand). Nog niet gekozen | (nog geen) | e4777790-7466-4e56-95cf-989d4a735930 | Claude in Toms Grok |

## Van voor 19-12-2026 (na te lopen)

Zodra de startdatum van de abonnementen bekend is, loopt Claude de bestaande stemmen, geluiden en Grok-bronnen na
(eerste commit per bestand) en zet ze hierboven of hier, met "betaald" of "nog niet betaald".

- Stemmen en geluiden: `sounds/` en de submappen, `design/tutorial/stem/`, `enemies/*/bron/`; de opgeslagen stemmen
  in ElevenLabs staan in `notities/audio.md`.
- Grok-beelden: de `bron/`-mappen naast de assets.
