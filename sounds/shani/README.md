# Stem van Bibi Shani

ElevenLabs, stem "Bibi Shani" (Voice Design v4, variant 1.3; Swahili-kustaccent van Mombasa of Zanzibar, warm, middelhoog
tot laag, een tikje rokerig, vriendelijk met iets sluws eronder), Text to Speech met Eleven v4. Gemaakt op 19-12-2026,
van elke regel de eerste versie (Tom). De originele downloads staan in `bron/` (bewijs voor `notities/licentielog.md`).
Getrimd en genormaliseerd (loudnorm I=-16, mono, 96 kbps). Nog niet ingebouwd: zie `notities/shani.md`.

| bestand | tekst (met de toon-tag) | moment |
| --- | --- | --- |
| groet_snakefood.mp3 | [warm, playful] Mm? You look like snake food. | begroeting (aanspreken met E) |
| groet_altijd.mp3 | [warm, welcoming] Shani is here. Always, somewhere. | begroeting |
| aanbod_dawa.mp3 | [inviting, warm] Dawa for every bite. Choose. | winkel open, bij `aanbieden` |
| aanbod_nietdokter.mp3 | [knowing, with a wink] Not doctor. But I have my ways. | winkel open |
| koop_later.mp3 | [chuckles] Hehe. You will tank me later. | na een aankoop |
| koop_sawa.mp3 | [cheerful, brisk] Sawa sawa. Go, go. | na een aankoop |
| geengoud.mp3 | [teasing, amused] Come back wit heavier pockets. | te weinig goud |
| afscheid.mp3 | [warm, a little knowing] Go well. Watch de grass. | afscheid, winkel dicht |
| neurie.mp3 | [hums a slow, contented melody, mouth closed] | sfeer: tevreden neuriën (lopen, bij de fontein) |
| lach.mp3 | [chuckles softly, amused] Hehe. | sfeer: zacht lachje |
| zucht.mp3 | [sighs contentedly] Ahhh. | sfeer: tevreden zucht (bijvoorbeeld na het vullen van de kalebas) |

Origineel van `koop_sawa.mp3`: `bron/sawasaw.mp3` (door Tom hernoemd bij het uploaden).

## Amuletreeks (quest met de Dormant Serpent/Scorpion Ward, 20-12-2026)

| bestand | tekst (met de toon-tag) | moment |
| --- | --- | --- |
| amulet_bekijk.mp3 | [curious, softly] Ah... let me see dat. | ze neemt het amulet aan (praten) |
| amulet_hmm.mp3 | [thoughtful, long, low] Hmmmm... | piekbeeld van bestuderen (beeld 35), amulet omhoog in een hand |
| amulet_eerst_slang.mp3 | [warm, storytelling, unhurried] Ah... let me see dat. A serpent ward, and it sleeps. Old hands carved dis, child, older dan mine. I can wake it, but not wit herbs. It wants de essence of de snake it will guard you from. [curious] Tell me which one. De black Nightfang, de Moonwind Viper... or de Stoneglow dat shines in de dark? | eerste keer met een slangenward; daarna de keuze (ongeveer 21 s; te gejaagd, dan opknippen bij de vraag) |
| amulet_eerst_schorpioen.mp3 | [warm, storytelling, unhurried] Hm. A scorpion ward, cold as a stone at night. It sleeps, but it is not dead. Bring it what it hungers for: de essence of de scorpion. Hunt dem, and every one you strike down will feed it. [knowing] When it is full, come back to me. | eerste keer met een schorpioenward (ongeveer 18 s; zo nodig opknippen bij "When it is full") |
| amulet_gebonden_zwart.mp3 | [solemn, quiet] Den it is bound to de Nightfang. Hunt dem. De ward will drink what dey leave behind. | na de keuze: Nightfang (zwarte slang) |
| amulet_gebonden_knock.mp3 | [solemn, quiet] Den it is bound to de Moonwind Viper. Hunt dem. De ward will drink what dey leave behind. | na de keuze: Moonwind Viper (knock) |
| amulet_gebonden_fosfor.mp3 | [solemn, quiet] Den it is bound to de Stoneglow. Hunt dem. De ward will drink what dey leave behind. | na de keuze: Stoneglow (fosfor) |
| amulet_nietvol.mp3 | [gentle, encouraging] Not yet. I can feel it, still hungry. Go on, it is close. | terugkomen, nog niet vol |
| amulet_slaapt.mp3 | [knowing, quiet] It sleeps. Bring it what it hungers for. | nog niet vol: ze geeft hem terug (origineel: `bron/amulet_slaapt_origineel.mp3`, door Tom hernoemd) |
| amulet_vol.mp3 | [satisfied, then hushed] Yes. It has drunk enough. Now hush, child. | vol, vlak voor het ritueel |
| amulet_spreuk_slang.mp3 | [whispered chant, slow, reverent] Roho ya nyoka... amka. Damu yako... ngao yake. | ritueel, slang (ogen dicht, amulet aan de lippen) |
| amulet_spreuk_schorpioen.mp3 | [whispered chant, slow, reverent] Roho ya nge... amka. Sumu yako... ngao yake. | ritueel, schorpioen |
| amulet_wakker.mp3 | [warm, proud, a little mysterious] Dere. It is awake now. Wear it, and deir poison will find no way into you. | het amulet landt bij Amir |

Swahili in de spreuk: roho = geest, nyoka = slang, nge = schorpioen, amka = word wakker, damu = bloed, sumu = gif,
ngao = schild ("Geest van de slang, word wakker. Jouw bloed, zijn schild."). Een lichte galm eronder mag, subtieler dan
het god-moment van Martine. Originelen in `bron/ElevenLabs_2026-12-20T13_*` en (de zes van 20-12 avond, Stability 0,40) `bron/ElevenLabs_2026-12-20T21_*`.

Swahili (rest): dawa = medicijn, sawa = oke. Per moment een knikkerzak als er meer dan een regel is (regel 16).
Na het inbouwen: `python3 tools/gen-offline-manifest.py` draaien (nu nog niet, de frames van Shani staan er ook nog niet in).
