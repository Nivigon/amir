# Hijgen na de draaizwaai (03-12-2026)

Bronmateriaal voor het uitrustmoment (strafvenster) van Reinier 1, zie "Plan: hijgen na de draaizwaai" in
`notities/reinier.md` en regel 18 van `CLAUDE.md`. Nog niet ingebouwd in de HTML.

## Wat Tom koos
In plaats van voorover leunen op de bijl (die pose vond Tom een slechte rustpositie) blijft hij in zijn
vechtstand staan en hijgt zwaar uit: 3/4 aanzicht naar links, brede stand, bovenlijf voorover, voorste hand als
vuist naast zijn dij, de bijl in zijn achterste hand horizontaal op heuphoogte. Hij kijkt naar links (naar Amir),
niet naar de camera. Het gezicht is dat van het origineel (Toms battle stance).

## Bestanden
- `begin_d24.png`, `eind_u30.png`: de oorspronkelijke begin- en eindbeelden (1400x1000 magenta).
- `stap1_groen.png`: d24 met de bijl fel groen (Grok-post 592d6d96).
- `hijgpose_fff83ee1_preview.png`: de goedgekeurde hijgpose (Grok-post fff83ee1-59ba-4f25-a35a-ab5608250b10,
  image-to-image vanaf Toms battle stance, in een keer).
- `clip_hijg.mp4`: de Grok-video vanaf die pose (post d4ece369-9c93-408e-b442-599563045a06, 6 s, 1184x768, 24 fps;
  Grok tekent maar 8 echte beelden per seconde, elk 3x).
- `hijg_lus/h00.webp` tot `h35.webp`: de lus, 36 beelden op 24 fps (1,5 s per ademhaling), magenta weggekeyd,
  638x637, met `lus.json` (bron, crop in de clip). Uit de unieke beelden 33 tot 66 van de clip (de naad valt op
  beeld 69 = 33), 3x geinterpoleerd met `ffmpeg minterpolate` (mci) zodat hij vloeiend loopt.
  De bijl is nog fel groen #00FF00: die wordt los vervangen.
- `uithijgen_bron.mp3`: het hijgen met de Reinier-stem uit ElevenLabs (text to speech, 14,3 s, een ademhaling per
  1,13 s).

Geluid in `sounds/`:
- `rei_hijg.mp3`: vier ademhalingen op eigen tempo (4,46 s), geknipt in de stiltes (2,25 tot 6,71 s), loopt naadloos.
- `rei_hijg_sync.mp3`: drie ademhalingen opgerekt naar 1,5 s elk (4,5 s, `atempo=0.7467`), precies in de maat
  van de beeldlus (drie lussen).

## Nog te doen
- De groene bijl vervangen door de echte bijl van Reinier 1.
- Uitlijnen op de maat en het anker van Reinier 1 (de pose staat in 3/4, de oude sets in profiel).
- De overgangen: van het einde van de draai (d24) naar de hijgpose, en van de hijgpose naar de klaarstand (u30).
- Inbouwen in het strafvenster, met `rei_hijg` of `rei_hijg_sync` eronder.
