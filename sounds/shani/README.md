# Stem van Bibi Shani

ElevenLabs, stem "Bibi Shani" (Voice Design v4, variant 1.3; Swahili-kustaccent van Mombasa of Zanzibar, warm, middelhoog
tot laag, een tikje rokerig, vriendelijk met iets sluws eronder), Text to Speech met Eleven v4. Gemaakt op 19-12-2026,
van elke regel de eerste versie (Tom). De originele downloads staan in `bron/` (bewijs voor `notities/licentielog.md`).
Getrimd en genormaliseerd (loudnorm I=-16, mono, 96 kbps). Ingebouwd met `SHANI_STEM` (zie `notities/shani-items.md`, "Haar winkelscherm en het koppelen").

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

Swahili: dawa = medicijn, sawa = oke. Per moment een knikkerzak als er meer dan een regel is (regel 16).
Staan in `offline-assets.json` (gen-offline-manifest.py gedraaid bij het inbouwen).

Later toegevoegd:

| bestand | tekst | moment |
| --- | --- | --- |
| boos_watchout.mp3 | (van Tom, 20-12-2026; origineel `bron/watchout.mp3`) "Watch out!" | variatie `boos`: ze roept het naar het rennende kind in de Water Court |

Nog te maken (het amulet, Tom 20-12-2026; ingebouwd met `SHANI_STEM`, staan in `SHANI_STEM.komt` tot het bestand er is):

| bestand | tekst voor ElevenLabs (met de toon-tag) | moment |
| --- | --- | --- |
| amulet_bekijk.mp3 | [curious, softly] Ah... let me see dat. | ze neemt het amulet aan |
| amulet_hmm.mp3 | [thoughtful, long, low] Hmmmm... | bestuderen, het amulet omhoog (1,5 tot 2 s; omhoog en tevreden omlaag) |
| amulet_slaapt.mp3 | [knowing, quiet] It sleeps. Bring it what it hungers for. | nog niet vol, ze geeft het terug |
| amulet_vol.mp3 | [satisfied, then hushed] Yes. It has drunk enough. Now hush, child. | vol, voor het ritueel |
| amulet_spreuk_slang.mp3 | [whispered chant, slow, reverent] Roho ya nyoka... amka. Damu yako... ngao yake. | ritueel, slang |
| amulet_spreuk_schorpioen.mp3 | [whispered chant, slow, reverent] Roho ya nge... amka. Sumu yako... ngao yake. | ritueel, schorpioen |
| amulet_wakker.mp3 | [warm, proud, a little mysterious] Dere. It is awake now. Wear it, and deir poison will find no way into you. | het amulet landt bij Amir |

De spreuk met lage Stability (rond 0.3). Swahili: nyoka = slang, nge = schorpioen, amka = word wakker, damu yako = jouw
bloed, sumu yako = jouw gif, ngao yake = zijn schild.
