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
| ElevenLabs | 4-12-2026, 01:52 (Nederlandse tijd) | Creator, per maand | bon 2553-2598-1202 van 4-12-2026 in Toms Gmail (periode 4-12-2026 tot 4-1-2027); de enige bon van ElevenLabs die daar staat |
| Grok | nog op te zoeken (Tom, 19-12-2026) |  |  |

## Log vanaf 19-12-2026

| datum | dienst | wat | bestand(en) in de repo | stem of prompt, Grok-ID | door |
| --- | --- | --- | --- | --- | --- |
| 19-12-2026 | ElevenLabs (Voice Design v4) | stem "Bibi Shani" ontworpen, variant 1.3 van 3 opgeslagen | (geen bestand; stem in het account) | beschrijving: "Middle-aged East African market woman in her late forties, thick Swahili coastal accent from Mombasa or Zanzibar. Warm, rich, medium-low voice with a slight smoky grain. Unhurried, sing-song rhythm, she smiles while she talks. Friendly and motherly on the surface, but a little sly and knowing underneath, like she knows more than she says. Rough, imperfect English. Clean recording."; script: "Karibu, karibu! Mm, you look tirsty, my child. ..." | Claude, betaald account van Tom |
| 19-12-2026 | ElevenLabs (Text to Speech, Eleven v4) | elf stemregels en geluidjes van Bibi Shani, van elk de eerste versie (de tweede versies staan alleen in de History) | `sounds/shani/*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-19T22_35_31` tot `T22_38_57_Bibi_Shani_s0_sim75_v4.mp3` en `sounds/shani/bron/sawasaw.mp3` (branch claude/shani-mvp) | stem Bibi Shani; teksten per bestand in `sounds/shani/README.md` | Claude, betaald account van Tom |
| 20-12-2026 | Grok Imagine | de vier tassen: Ochre Pouch, Trader's Sack, Hunter's Pack (goedgekeurd, Tom downloadde het vel) | `items/tassen/bron/grok-image-448b548a-2b06-4212-a077-c004bb95c4af.jpg`, `items/tassen/ochre_pouch.png`, `traders_sack.png`, `hunters_pack.png` | `448b548a-2b06-4212-a077-c004bb95c4af` | Claude |
| 20-12-2026 | Grok Imagine | de kleinste tas, Cloth Bundle (goedgekeurd, Tom downloadde het vel) | `items/tassen/bron/grok-image-05f26d35-8f6a-480b-acb4-e3d778cd2dfb.jpg`, `items/tassen/cloth_bundle.png` | `05f26d35-8f6a-480b-acb4-e3d778cd2dfb` | Claude |
| 20-12-2026 | Grok Imagine | Bibi Shani, drie variaties: piekbeelden (image-to-image vanaf de basis 2f8591b7-e6b8-493b-91f9-a5b5b9b9e9fb) en clips heen en terug | `karakters/shani/{schenk,boos,schap}/`, clips in `karakters/shani/bron/` | piekbeelden 4eea42ea-0953-4a9d-9f16-f416889fc7b3 (schenken), e570a8b4-99b7-451c-b621-fd5dc0db9afa (boos), 8850e7b6-5ae4-4369-ae77-9c8b586195ce (plank); clips 944041c2-0381-4df0-be63-8b7cae5fce68, 58bf3d45-4ce1-4a96-b5da-3a07fe228b6e, 5327d11c-171c-4cc9-9441-00dc97459d38, 068de921-1fd8-45e7-a6b1-d89d87e4118d, 8635ecca-bbfc-48c1-b3bc-9620195ecd5c, 08e60da4-ce19-4307-840f-98b3f2897d6f | Claude in Toms Grok |
| 20-12-2026 | ElevenLabs (Text to Speech) | "Watch out!" van Bibi Shani naar het kind | `sounds/shani/boos_watchout.mp3`, origineel `sounds/shani/bron/watchout.mp3` | stem "Bibi Shani", 20-12-2026, teruggevonden in de History van ElevenLabs (22-12-2026) | Tom |
| 20-12-2026 | Grok Imagine (beeld en video) | alle Grok-bronnen van Andre, de huurling (13 t/m 20-12-2026): ontwerpen, startbeelden, clips, ook afgekeurde pogingen | `karakters/andre/bron/grok/` (92 bestanden); de animaties die eruit komen in `karakters/andre/` | volledige Grok-links per bestand in `karakters/andre/bron/grok/LEESMIJ.md` | Claude en Tom, betaald account van Tom |
| 20-12-2026 | Grok Imagine | Bibi Shani met amulet: piekbeelden (houding amulet, bestuderen) en vier clips | `karakters/shani/amulet_*/`, clips in `karakters/shani/bron/amulet*.mp4` | piekbeelden c9b70fdd-1b1c-4c55-b4ad-6dff233c2996, ceb8307b-3958-45ef-ab8c-a7fcddd1fdf2; clips 88d7ba6c-ae87-442b-99cd-1dbbe66a9e96, 944e56ef-7b31-48c8-b6e8-7fea6cc6a02f, 58639905-c97d-4d20-bb94-dfab2aec9cc8, fa2e06f6-691c-4421-8b46-894858483f3e | Claude in Toms Grok |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4) | zeven stemregels van Bibi Shani voor het amulet (Tom) | `sounds/shani/amulet_*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T13_00_09` tot `T13_02_15_Bibi_Shani_s0_sim75_v4.mp3` en `bron/amulet_slaapt_origineel.mp3` | stem "Bibi Shani", teksten en toon-tags in `sounds/shani/README.md` | Tom |
| 20-12-2026 | ElevenLabs (Text to Speech, Eleven v4, Stability 0,40) | zes stemregels van Bibi Shani voor de amuletquest (eerste keer, gebonden, niet vol) (Tom) | `sounds/shani/amulet_{eerst,gebonden,nietvol}*.mp3`, originelen `sounds/shani/bron/ElevenLabs_2026-12-20T21_21_24` tot `T21_23_20_Bibi_Shani_s40_sim75_v4.mp3` | stem "Bibi Shani", teksten in `sounds/shani/README.md` | Tom |
| 20-12-2026 | Grok Imagine | werkplek van Bibi Shani: 18 losse spullen, drie varianten per item (werktafel, vijzel, kookpotje, potjes, kruidenbosjes, mand) | `design/shani/werkplek/bron/` (originelen, naam = item + Grok-ID), uitgeknipt in `design/shani/werkplek/` | b5b350c0-f15f-4590-b4c2-aa835a521919, 4549eb56-cacf-4a4e-9c81-26d4bc363225, 0ee59033-e5f8-4364-8e6e-1bb30f1f3063, a0a2fe2f-c5b7-4988-9166-0618731aff6f, cf7f79a0-79d5-468f-8c36-8c6fca4d391a, 2d92a166-9cc4-4cf5-92b4-c6eee5e32973, d48ac43e-7309-4f31-aa4c-c9f4ff9f7e6b, 5137dded-e9aa-4849-8204-e325a3d76e4f, 33cc583b-dc11-48ef-b508-aa0ee77f140a, c7271a4b-c09d-4aca-9ffd-76bfd797a834, 0453267b-2ca7-4d34-af4e-887eb459fcf3, b47c7c83-c73d-4139-a02d-025f215b1668, b36bdfc9-1eee-4637-ba1d-36eeaf2f20f2, f29c6be2-a571-47de-9cb4-df1e05c5cbc9, 290818ca-7412-4847-90cb-886f0a754eb7, e1e675bc-d18d-4126-8975-e867f1ee552c, 7cb62c44-2638-4d1c-97bf-41abb5d4e8e9, 1fd07b6a-4e27-425a-b442-a4e1d638eb05 | Claude in Toms Grok |
| 21-12-2026 | Grok Imagine | het nieuwe tasscherm: bruine basistas, lagen voor de vier tassen, het leren vakje, het houten uitlegbord | `design/tas_ui/bron/` (naam = onderdeel + Grok-ID) | 235d807e-a69f-49f6-832d-2d2b94e1e95e, a3f1c457-d9d9-4935-890f-942d296c5d16, 6aaf2034-d96a-40e7-9d67-5df531d294b2, 5914785b-c17c-41fe-a7f4-ea5e5267f207, 1b68508f-c2a3-4418-aaa8-91368d7e0ac9, f8bb7bdb-af0c-4992-bb3b-1bb4bb40819a, 0203c6fc-6a0b-467f-9a2a-79b5ac45fa39 | Claude in Toms Grok |
| 21-12-2026 | Grok Imagine (beeld en video) | de dorpswachter van Ndarakwe: ontwerpen (ook afgekeurde), het gekozen ontwerp F en vier clips (adem, loop, rondkijken, dood) | `karakters/dorpswachter/bron/` (clips met de Grok-ID in de naam, `startbeeld.png`), de frames in `karakters/dorpswachter/{adem,loop,kijk,dood}/` | ontwerp F db0ffe0c-980a-472e-ac40-3bab93c5fa5b, slank 6447a0a1-6d27-4f19-8b31-0879b58ee826, voorover b62d3029-1e37-4b8b-bfca-df3a479d4749; clips 1ebf264c-3420-437b-b5fb-de6744cd61b6 (adem), 3b8eb11c-6cd7-4722-82d7-fa422767c277 (loop), ad0386cc-fdaf-47ef-a767-55d30533c507 (rondkijken), 29e9a0ef-e218-47be-bb91-d85a070748d6 (dood); niet gebruikt: liggend c54ac1f0-c0bf-4a4b-aa94-b93ea2972f42, geblokt f6cf9760-f827-4427-9fe5-ec2161c8a2c4 en 7511fdb6-f93c-436d-a9fd-dfb6f5ca3c15 | Claude, betaald account van Tom |
| 21-12-2026 | Grok Imagine (edit) | bres in de looprand van de arena, vier voorstellen als edit van een uitsnede van `design/arena/achter4_leeg.webp` (x 1120-1710, y 380-1144): drie met de eerste prompt (V-inkeping, looprand bleef heel), een met de tweede (looprand doorgebroken). Afgekeurd (looprand bleef heel of las niet als val) | geen | beb51dfb-65ec-4c32-b4bd-1180ea0029ed, 44abb15d-bdae-4cb9-8bed-82e423ab1687, 56f30ba2-9a9f-4fc4-aa3f-b66ede3dc565 (prompt 1), f1469034-bb5c-401c-9389-df88371b4f58 (prompt 2) | Claude in Toms Grok |
| 21-12-2026 | Grok Imagine (edit) | bres in de looprand van de arena, ronde 2 (Tom: je moet duidelijk zien dat je valt, een gat om overheen te springen): drie voorstellen met een strengere prompt (geen looprand tussen de breukranden, donkere holte), zelfde uitsnede. Gekozen: 45950034 als `bres1` en 0676acb0 als `bres2` | `design/arena/bres1.webp`, `design/arena/bres2.webp` (bron in `design/arena/bron/`) | 45950034-8d28-4f9c-b5b1-c7531339fac9, 31becb26-6823-4210-a8ea-b94dbcc64e94, 0676acb0-59e8-4a52-a60c-2f3b8af6a184 | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (edit) | bres in de looprand, zonder het puin aan de voet (Tom: puin later los, voor interactie): edit van de gekozen E en G, "remove the heap of fallen rubble". Kader bleef gelijk; bij G vulde Claude een strook straatstenen onderaan op met de muur erboven | `design/arena/bres1_kaal.webp`, `bres2_kaal.webp` (het puin apart: `bres1_puin.webp`, `bres2_puin.webp`) | 265f2310-5d2b-47d6-973a-c5ae7783d980 (van E), 5611a49f-049d-46f6-85a3-ffc24c190a33 (van G) | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (nieuw, stijlref de uitsnede van de arenamuur) | richels om naar de looprand van de arena te klimmen: een zwevende richel die uit de muur steekt, met een zichtbaar loopvlak (Tom: de opstapjes hebben geen diepte). Drie voorstellen: A leemplaat met straatstenen, B straatstenen op drie houten balkkoppen, C zandstenen plaat. B gekozen, in een diepere versie (e4777790) | zie de rij daaronder | e9e0adcf-0bd4-42b5-8023-75ac3a4f48ad (A), 1ab40f02-b924-475d-b4b9-cdf0c8ffeb2e (B), 06d36888-a283-4bd4-8bb5-e9bd955e4f23 (C) | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (edit van richel B) | richel B met een twee keer zo diep loopvlak (Tom: de richels zagen er minder diep uit dan de looprand). Gekozen | `design/opblok/richel.webp` (bron in `design/opblok/bron/`) | e4777790-7466-4e56-95cf-989d4a735930 | Claude in Toms Grok |
| 22-12-2026 | Grok Imagine (beeld en video) | de stadswacht als vijand (proef): gevechtshouding, steek, duw en loop | `karakters/stadswacht/bron/vecht/`, `karakters/stadswacht/vecht/` | beelden 3234cbcd-5ae7-499e-87c9-c63f936b2459, c4f854d0-bdec-4dd5-932e-a4cb580dd7bc, f5160f46-9209-48be-bedd-1c75f36d3053, 3d01d3ec-ab01-4718-8a3b-dad6729dcea0; clips 58b36231-6607-4c38-8049-bb24b28bfbce, 297a84e1-a3ef-400c-9b2a-75865ab622c3, d3c87287-cfb9-48e3-b5c3-045f0e1bab80, cd1c2eb5-00b6-4c2a-a201-5154fce76c86 | Claude |

## Alle geluiden nagelopen (22-12-2026)

Stand van `main` op 22-12-2026: 335 geluidsbestanden. Per bestand gekeken naar de eerste commit, het herkomststempel
(C2PA, met datum) in de originele upload, de commitberichten en notities, en de History van Text to Speech en Sound
Effects in Toms betaalde ElevenLabs-account. Grens: de betaling van **4-12-2026 om 01:52** (Nederlandse tijd).

| groep | aantal | oordeel |
| --- | --- | --- |
| A. ElevenLabs, gemaakt na de betaling | 129 | gedekt door het betaalde plan, hoeft niet opnieuw |
| B. ElevenLabs, van voor de betaling | 130 | gemaakt zonder betaald plan: opnieuw maken voor commercieel gebruik |
| C. Waarschijnlijk ElevenLabs, van voor de betaling | 22 | als B; de maker is afgeleid uit het bestandsformaat, een stempel ontbreekt |
| D. Van buiten (YouTube, geluidensites) | 6 | vervangen, of de licentie van de bron opzoeken |
| E. Suno (muziek) | 4 | hangt af van Toms Suno-plan op de maakdatum, nog op te zoeken |
| F. Uit Grok-video's | 7 | hangt af van de startdatum van Grok, nog op te zoeken |
| G. Herkomst onbekend | 37 | Tom vragen; tot dan niet als veilig rekenen |

**Wat ElevenLabs zelf zegt** (voorwaarden en hulppagina's gelezen op 22-12-2026; geen juridisch advies):

- Gratis is alleen niet-commercieel, betaald mag commercieel (voorwaarden voor de EER, artikel 1c, versie 09-10-2026:
  https://elevenlabs.io/terms-of-use-eu).
- Wat buiten een betaald abonnement gemaakt is, ervoor of erna, mag niet commercieel; later betalen verandert dat niet. Bij
  niet-commercieel delen moet ElevenLabs genoemd worden
  (https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform).
- Wat tijdens het abonnement gemaakt is, blijft bruikbaar, ook na opzeggen
  (https://elevenlabs.io/docs/help-center/account/general/what-happens-to-my-content-after-my-subscription-ends).
- Sound Effects mogen in games, als deel van een groter geheel. Losse effecten verkopen, verspreiden of in een
  geluidsbibliotheek zetten mag niet (bijlage 4, versie 18-12-2026: https://elevenlabs.io/creative-terms). Aandachtspunt:
  deze repo is openbaar en bevat de losse bestanden, ook in de `bron/`-mappen.
- In het betaalde account stond op 22-12-2026 de melding dat gemaakte effecten gedeeld kunnen worden op de Explore-pagina.
  Uitzetten stopt nieuw delen; wat anderen al kregen, houden ze.

**Een keer betaald.** Tom heeft maar een keer voor ElevenLabs betaald (22-12-2026): dat is de bon van 4-12-2026. Er is dus geen
eerder betaald plan, ook niet op het account "Rosa en Tom", en groep B blijft in zijn geheel ongedekt. In het betaalde
account ontbreken de stemmen Guide, Duka en Reinier, en de geluidseffecten van 26-11 tot en met 4-12-2026; op 27-11-2026 is
met "Rosa en Tom" ingelogd bij ElevenLabs, dus vermoedelijk is dat werk daar gemaakt.

### A. ElevenLabs na de betaling (129)

De eerste zijn de regels van Jasusi (in de History op 4-12-2026 vanaf 02:09). `sounds/shani/boos_watchout.mp3` staat er
ook in (stem Bibi Shani, 20-12-2026). Bewerkte versies (echo, god-laag, harder gezet) tellen mee met hun bron.

- `sounds/` (32): `dorpeling_gasp.mp3`, `hyena_dood.mp3`, `jasusi_dadels.mp3`, `jasusi_groet_ahlan.mp3`, `jasusi_groet_effendi.mp3`, `jasusi_groet_salaam.mp3`, `jasusi_lach_kort.mp3`, `jasusi_sterf.mp3`, `jasusi_verraad.mp3`, `jasusi_vloek.mp3`, `kelder_rammel1.mp3`, `kelder_rammel2.mp3`, `kind_lach.mp3`, `kooifluit.mp3`, `kooikraak.mp3`, `reina_aankondig.mp3`, `reina_brul.mp3`, `reina_dood.mp3`, `reina_hit1.mp3`, `reina_hit2.mp3`, `reina_hit3.mp3`, `reina_hit4.mp3`, `reina_jab.mp3`, `reina_karfi1.mp3`, `reina_karfi2.mp3`, `reina_knieen1.mp3`, `reina_knieen2.mp3`, `reina_kracht1.mp3`, `reina_kracht2.mp3`, `reina_pijn.mp3`, `reina_staydown.mp3`, `reina_vloek.mp3`
- `sounds/arenameester/` (12): `aankondiging.mp3`, `groet1.mp3`, `groet2.mp3`, `kort1.mp3`, `kort2.mp3`, `lach_kort.mp3`, `lach_lang.mp3`, `publiek_juich.mp3`, `publiek_loop.mp3`, `succes.mp3`, `verlies.mp3`, `win.mp3`
- `sounds/bron/` (2): `kind_verbazing_en_lach.mp3`, `reina_brul_zacht.mp3`
- `sounds/karavaan/` (8): `hobbel.mp3`, `kraak1.mp3`, `kraak2.mp3`, `kraak3.mp3`, `rol_brug.wav`, `rol_zand.wav`, `start.mp3`, `stop.mp3`
- `sounds/karavaan/bron/` (8): `hobbel_bron.mp3`, `kraak1_bron.mp3`, `kraak2_bron.mp3`, `kraak3_bron.mp3`, `rol_brug_bron.wav`, `rol_zand_bron.wav`, `start_bron.mp3`, `stop_bron.mp3`
- `sounds/martine/` (10): `mt_aanbod.mp3`, `mt_aanbod_god.mp3`, `mt_neurie.mp3`, `mt_neurie_god.mp3`, `mt_opener.mp3`, `mt_opener_god.mp3`, `mt_sis1.mp3`, `mt_sis2.mp3`, `mt_win.mp3`, `mt_win_god.mp3`
- `sounds/shani/` (25): `aanbod_dawa.mp3`, `aanbod_nietdokter.mp3`, `afscheid.mp3`, `amulet_bekijk.mp3`, `amulet_eerst_schorpioen.mp3`, `amulet_eerst_slang.mp3`, `amulet_gebonden_fosfor.mp3`, `amulet_gebonden_knock.mp3`, `amulet_gebonden_zwart.mp3`, `amulet_hmm.mp3`, `amulet_nietvol.mp3`, `amulet_slaapt.mp3`, `amulet_spreuk_schorpioen.mp3`, `amulet_spreuk_slang.mp3`, `amulet_vol.mp3`, `amulet_wakker.mp3`, `boos_watchout.mp3`, `geengoud.mp3`, `groet_altijd.mp3`, `groet_snakefood.mp3`, `koop_later.mp3`, `koop_sawa.mp3`, `lach.mp3`, `neurie.mp3`, `zucht.mp3`
- `sounds/shani/bron/` (25): `ElevenLabs_2026-12-19T22_35_31_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_35_56_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_36_22_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_37_04_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_37_18_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_37_46_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_38_01_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_38_31_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_38_44_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-19T22_38_57_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T13_00_09_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T13_00_36_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T13_01_10_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T13_01_41_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T13_01_58_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T13_02_15_Bibi_Shani_s0_sim75_v4.mp3`, `ElevenLabs_2026-12-20T21_21_24_Bibi_Shani_s40_sim75_v4.mp3`, `ElevenLabs_2026-12-20T21_22_10_Bibi_Shani_s40_sim75_v4.mp3`, `ElevenLabs_2026-12-20T21_22_25_Bibi_Shani_s40_sim75_v4.mp3`, `ElevenLabs_2026-12-20T21_22_44_Bibi_Shani_s40_sim75_v4.mp3`, `ElevenLabs_2026-12-20T21_23_03_Bibi_Shani_s40_sim75_v4.mp3`, `ElevenLabs_2026-12-20T21_23_20_Bibi_Shani_s40_sim75_v4.mp3`, `amulet_slaapt_origineel.mp3`, `sawasaw.mp3`, `watchout.mp3`
- `sounds/stadswacht/` (7): `groet.mp3`, `groet_avond.mp3`, `groet_ochtend.mp3`, `nietklaar.mp3`, `spionnen.mp3`, `watching.mp3`, `welkom.mp3`

### B. ElevenLabs van voor de betaling (130)

`jasusi_lach.mp3` kwam een minuut na de betaling in de repo en staat niet in de History van het betaalde account, dus hij
telt als ervoor. `kovu/raak.mp3` en `kovu/wakker*.mp3` zijn mengsels van geluiden uit deze groep.

- `archief/hoofdmap/` (1): `2 lachen.mp3`
- `design/tutorial/stem/` (28): `guide_aftel.mp3`, `guide_gat.mp3`, `guide_gat_ok.mp3`, `guide_kei.mp3`, `guide_kei_ok.mp3`, `guide_kruip.mp3`, `guide_kruip_ok.mp3`, `guide_race.mp3`, `guide_race_1.mp3`, `guide_race_2.mp3`, `guide_richel.mp3`, `guide_richel_ok.mp3`, `guide_rol.mp3`, `guide_rol_nog.mp3`, `guide_rol_ok.mp3`, `guide_sprint.mp3`, `guide_sprint_nog.mp3`, `guide_sprint_ok.mp3`, `guide_sprong.mp3`, `guide_sprong_ok.mp3`, `guide_start_1.mp3`, `guide_start_2.mp3`, `guide_start_ok.mp3`, `guide_val_1.mp3`, `guide_val_2.mp3`, `guide_val_3.mp3`, `guide_verlies.mp3`, `guide_win.mp3`
- `enemies/reinier/bron/hijg/` (1): `uithijgen_bron.mp3`
- `music/` (7): `godsforsaken.mp3`, `hellomyfriend.mp3`, `iamamir.mp3`, `iamamirfatherson.mp3`, `iamtheking.mp3`, `ikill.mp3`, `protectinnocent.mp3`
- `sounds/` (59): `ahhit.mp3`, `amirren.mp3`, `ardhi_glim.mp3`, `ardhi_heel.mp3`, `ardhi_plop.mp3`, `banditdie.mp3`, `banditdolkworp.mp3`, `banditfalseking.mp3`, `banditslag.mp3`, `bennu_blazen.mp3`, `bennu_vlaag.mp3`, `bijl_grond.mp3`, `bijl_raak.mp3`, `bijl_zwaai.mp3`, `brutus_dood.mp3`, `brutus_fase2.mp3`, `brutus_fase3.mp3`, `dontneedthis.mp3`, `jasusi_lach.mp3`, `kooidinnertime.mp3`, `kooidownyougo.mp3`, `kooislepen.mp3`, `kooiweakboy.mp3`, `kop_zoef.mp3`, `multikill2.mp3`, `multikill3.mp3`, `multikill4.mp3`, `rei_brul.mp3`, `rei_comezen1.mp3`, `rei_comezen2.mp3`, `rei_dood.mp3`, `rei_grom.mp3`, `rei_hijg.mp3`, `rei_hijg_kort.mp3`, `rei_hijg_sync.mp3`, `rei_kelb.mp3`, `rei_kreun.mp3`, `rei_lach.mp3`, `rei_ozzers.mp3`, `rei_pijn.mp3`, `rei_speerhier.mp3`, `rei_ungif.mp3`, `rei_war.mp3`, `shove_duw.mp3`, `stofveeg.mp3`, `stopit.mp3`, `takelen.mp3`, `tau_brul.mp3`, `tausouldrest.mp3`, `vleermuis.mp3`, `zegelontdek.mp3`, `zilverhart_brul.mp3`, `zilverhart_slag.mp3`, `zweeparmeraf.mp3`, `zweepcomehereboy.mp3`, `zweepfeelmyhurt.mp3`, `zweepgeraakt.mp3`, `zweeplach.mp3`, `zweepsterf.mp3`
- `sounds/bron/` (1): `vleermuis_elevenlabs.mp3`
- `sounds/duka/` (19): `dag1.mp3`, `dag2.mp3`, `groet1.mp3`, `groet2.mp3`, `kovu_geduld.mp3`, `kovu_litteken.mp3`, `kovu_oud.mp3`, `kovu_twee.mp3`, `kovu_vertel1.mp3`, `kovu_vertel2.mp3`, `kovu_zwaar.mp3`, `lach1.mp3`, `lach2.mp3`, `neurie1.mp3`, `neurie2.mp3`, `wat1.mp3`, `wat2.mp3`, `wie1.mp3`, `wie2.mp3`
- `sounds/kivuli/` (3): `klei_stap1.mp3`, `klei_stap2.mp3`, `lach.mp3`
- `sounds/kovu/` (11): `bijl_neer.mp3`, `breek.mp3`, `omhoog.mp3`, `raak.mp3`, `stem1.mp3`, `stem2.mp3`, `stem3.mp3`, `wakker1.mp3`, `wakker2.mp3`, `wakker3.mp3`, `werk.mp3`

### C. Waarschijnlijk ElevenLabs, van voor de betaling (22)

- `enemies/blackpanther/` (2): `panter snarl.mp3`, `pantherroar.mp3`
- `sounds/` (20): `amirrol.mp3`, `banditafzet.mp3`, `banditdeath.mp3`, `banditpijn.mp3`, `brutus_adem.mp3`, `brutus_geraakt.mp3`, `brutus_hit1.mp3`, `brutus_hit2.mp3`, `brutus_hit3.mp3`, `brutus_hit4.mp3`, `brutus_hit5.mp3`, `brutus_hit6.mp3`, `brutus_inslag.mp3`, `brutus_stap.mp3`, `brutus_start1.mp3`, `brutus_start2.mp3`, `brutus_zwaai.mp3`, `crossbowfired.mp3`, `kooideur.mp3`, `kooigrr.mp3`

### D. Van buiten (6)

| bestand | wat de originele upload zegt |
| --- | --- |
| `sounds/hyena_bite.mp3` | "The Animal Sounds: Alligator Growl Snap / Sound Effect / Animation", met YouTube-gegevens |
| `sounds/fakkelvuur.mp3` | "Crackling Fireplace Sound Effect, Roaring Fire HD Audio (Royalty-Free)", met YouTube-gegevens; de licentie is niet nagekeken |
| `sounds/bloedspuit.mp3` | bestandsnaam `universfield-blood-splatter-122253.mp3`, lijkt van Pixabay |
| `sounds/brutus_bloed.mp3` | hardere versie van `bloedspuit.mp3` |
| `sounds/bavgrom.mp3` | "Monkey growl" van "GFX Sounds" |
| `sounds/schildgrom.mp3` | bestandsnaam `Grrr Sound Effects.mp3`, bron onbekend |

### E. Suno (4)

- `music/` (4): `kivuli.mp3`, `kovu.mp3`, `marketshadows.mp3`, `tensegrounding.mp3`

### F. Uit Grok-video's (7)

- `sounds/` (7): `murc_aanzet.mp3`, `murc_brul.mp3`, `murc_draai.mp3`, `murc_galop.mp3`, `murc_grom.mp3`, `murc_slip.mp3`, `murc_stap.mp3`

### G. Herkomst onbekend (37)

- `enemies/blackpanther/` (1): `panter_snarl_lang.mp3`
- `music/` (10): `bg.mp3`, `citysounds.mp3`, `darkafrica.mp3`, `scatter.mp3`, `snakehiss.mp3`, `spearthrust.mp3`, `watercourt.mp3`, `watersplash.mp3`, `waterstep.mp3`, `woestijnwind.mp3`
- `sounds/` (23): `ardhi_wortel.mp3`, `babrawr.mp3`, `bavbijt.mp3`, `bavland.mp3`, `beheaded.mp3`, `brutus_raak.mp3`, `brutus_speerraak.mp3`, `deuropen.mp3`, `deurslam.mp3`, `houtraak.mp3`, `hyena_laugh.mp3`, `kooihitground.mp3`, `rei_dreun.mp3`, `rei_echo1.mp3`, `rei_echo2.mp3`, `rei_echo3.mp3`, `rei_kopstoot.mp3`, `skeletvalt.mp3`, `speerval.mp3`, `ton_breek.mp3`, `ton_zwaar.mp3`, `zilverhart_klap.mp3`, `zweepslag.mp3`
- `sounds/bron/rei_echo/` (3): `rei_echo1.mp3`, `rei_echo2.mp3`, `rei_echo3.mp3`

Nog na te lopen: de Grok-beelden van voor 19-12-2026 (de `bron/`-mappen naast de assets), zodra de startdatum van Grok bekend is.
