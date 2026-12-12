# De arenameester (AM), Stad 19

Zijn naam is **Mfalme Mchanga** (Swahili: koning van het zand), met eronder klein "Arena Master" (`AM.naam`).

Een oude kampioen (Grok 4cd421f8: witte baard, kaal, litteken, rood mouwloos gewaad over een crème hemd, gouden
kampioensband met bronzen gesp, luipaardvel over de schouder). Ontworpen en geanimeerd in Grok Imagine op 12-12-2026,
zijn stem is "Amir - Arena Master" in ElevenLabs (Swahili-accent).

## Bestanden

- `karakters/arenameester/<set>/<set>_NN.png`, 12 fps, uit `tools/arenameester_knip.py` (met `--blad bestand` een
  contactblad; `AM_CACHE=map` bewaart de gekeyde beelden voor een tweede run). De maten per set staan in `am.json` en
  in `AM.sets` (overnemen als je opnieuw knipt).
- De bronnen in `karakters/arenameester/bron/`: `clip_grok_b6658c9e.mp4` (omdraaien, met de rug als beginframe
  `plaat_grok_80b57c7d.jpg`), `69ec5b36` (praten), `adcf7717` (toespraak), `d4941513` (weglopen, op de plek),
  `2873a657` (lachen), en het ontwerp `plaat_grok_4cd421f8.png`.
- Zijn stem in `sounds/arenameester/`: groet1, groet2, kort1, kort2, aankondiging, lach_lang (bij het aannemen; lach_kort
  staat erbij), succes, win, verlies. Het publiek (ElevenLabs Sound Effects, 12-12-2026): `publiek_loop.mp3` (geroezemoes,
  10 s, als naadloze lus via de AudioContext onder het hele level, `amPub`) en `publiek_juich.mp3` (na de aankondiging en
  bij een gewonnen ronde, `amJuich`). Getrimd en genormaliseerd zoals in de skill elevenlabs-stemmen.

Het hoofd is in het knipscript 12% vergroot (`KOP`, `kop_groter`: de kruin boven het midden van de romp, het hoofd met
baard vergroot om de hals), net als bij de stadswacht: anders was het naar verhouding kleiner dan bij Amir en de cast.
Onder zijn voeten een zachte contactschaduw (`AM.schaduw`) plus de ellips die van de zon af schuift (`zonEllips`).

## Sets

`rug` (lus), `draai`, `idle` (lus), `praatIn`, `praat` (lus), `lach`, `spreekIn`, `spreek` (lus), `loopIn` (de draai naar
rechts op dubbel tempo, op de plek), `loop` (lus, op de plek: de code schuift hem).

Overgangen (12-12-2026, Tom: "hij verplaatst te veel"): de omdraai-clip stond na het schalen 14 doekpixels naast de andere
clips; `AX_EXTRA` in het knipscript zet hem op hetzelfde anker (gemeten met de beste schuif van het silhouet op elke naad,
nu overal 0). De weg terug uit praten en spreken wacht tot de lus rond is (`amNaLus`), want de lus begint in de pose waar
de inzet eindigt. Elke wissel heeft daarnaast een crossfade van `AM.xf`. De lange lach speelt de lachbeelden heen en weer
(`AM.lachPing`) tot zijn stem klaar is. `praatUit` en `spreekUit` zijn de inzet achterstevoren (`AM.uit`). De frames kijken naar
links; `flip` spiegelt hem naar rechts. De lengte telt van zool tot kruin (`AM.fig` 420), `AM.tall` 1,16 Amir.

## Het verloop (`am.fase`)

`wacht` (rug) -> `draai` zodra hij in beeld is en het level 1 s speelt, met een korte groet -> `idle` met een gouden !
-> E: `groet` (groet1 de eerste keer, daarna groet2) -> `vraag` (de uitdaging in zijn wolk) -> E: `lach` -> `spreek`
(de aankondiging, armen wijd) -> `weg`: hij loopt naar de linker zijpoort (`AM.zij`, het hek gaat open en achter hem
dicht, via `arnLift('l')`) en wenst succes; de beestenpoorten takelen op (`AM.poortNa`, de linker pas als hij erlangs
is) en uit elke poort komt een hyena die uit het donker vervaagt (`amIn`) -> `vecht` -> alle drie dood: `gewonnen`
(de win-regel als ondertitel, "Round won!", de poorten zakken dicht) -> na `AM.terugNa` s `terug` door de zijpoort ->
`idle`. Sterft Amir in het gevecht, dan de verlies-regel. `arnReset` (R, opnieuw) zet alles terug.

De beestenpoorten zitten in de plaat zelf; `amPoortTeken` (in `arnTeken`) knipt de boog uit (een halve ellips op een
rechthoek, `AM.poort`), vult hem met het donker van de gang en tekent het hek uit de plaat erover, omhoog geschoven.
Hyena's kunnen in de arena niet voorbij de zijpoorten (`hyMove`).

Testen: `node tools/arenameester_test.js [uitmap]` speelt het hele verloop en maakt schermafdrukken.

## Open

- Hij spreekt het publiek toe naar de kant van Amir; een tweede ronde is dezelfde uitdaging (nog geen oplopende rondes).
