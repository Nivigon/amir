# Geluid van de vuurspuwer

Zes geluiden voor vuur-Amir (Mwenge), door Tom gekozen en sinds 23-12-2026 gekoppeld (`VG`, `vgSpeel` in de HTML). Ze vervangen de
ruis van `vsKlank` bij de vier hoofdaanvallen en bij het drinken.

| bestand | lengte | luidst op | speelt bij | code | volume, toon |
| --- | --- | --- | --- | --- | --- |
| `spuw_kort.mp3` | 0,90 s | 0,07 s | de gewone Blast, als het vuur uit zijn mond komt | `vsBlastStap`, bij `b.klank` | 0,65, 1 |
| `spuw_lang.mp3` | 0,83 s | 0,08 s | de volle Blast (ook de gratis Blast in vlam) | dezelfde plek, als `vol` waar is | 0,85, 0,9 |
| `terugsprong.mp3` | 1,15 s | vol van 0,10 tot 0,80 s | de backjump, bij de afzet | `vsBackjump` | 0,6, 1 |
| `fakkel_zwaai.mp3` | 0,61 s | 0,14 s | slag 1 en slag 2, raak of mis | `vsKlapStap` (zware fakkel), `vgSlagStap` (snelle fakkel) | 0,55, 1 |
| `flex.mp3` | 3,6 s | de klap op 2,03 s | de flex (Y): optillen, de zwaai en de ontsteking in een opname | `vaFlexStap`; altijd dezelfde toon (`vast`), anders loopt hij uit de pas | 0,8, 1 |
| `slok.mp3` | 0,22 s | meteen | drinken met C: de eerste na 0,2 s (de kalebas is dan aan zijn mond), daarna gelijk verdeeld over de 2 s dat hij drinkt, vijf in totaal, hoeveel er ook bij komt. Niet bij vanzelf bijvullen en niet bij het HP-drankje | `vsDrinkStap` (`vsSlokN`) | 0,6, 1 |

`brandbandiet_proef.mp3` (versies en volumes door Tom gekozen, 30-12-2026) hoort bij de finisher in Mwenge 16 (`BRB.geluid`, volume 0,55): bestaande spelgeluiden, Amirs eigen kreten op zijn eigen toonhoogte, en schroeiend en brandend vlees het losscheuren van de fakkel, de uitademing door zijn neus en de whoosh uit ElevenLabs, gemengd op de maat van de film (`tools/brandbandiet/film/geluid15.py`, dan `geluid.py`).

## Hoe het werkt

- **De zwaai begint voor de treffer.** `vgZwaai` krijgt de speltijd tot het raakmoment en plant het begin zo dat de piek
  (`VG.piek`) op de treffer valt, ook als de toon iets afwijkt. Er is nog geen eigen raakgeluid.
- **Geen oude zwiep**: `stokBegin` speelt `#thrust` niet voor de vuurspuwer. De counter en de lage slag van de stokken wel.
- **De volle Blast** klinkt zwaarder: 2,7 dB harder en een toon van 0,9. Het vuur duurt bij beide 0,24 s (`VS.blast.spuwT`).
- **Afbreken**: geraakt of dood, dan is het in 0,08 s stil (`VG.demp`, `vgStap`).
- **Afwisseling**: de toon wijkt elke keer tot 4% af (`VG.wissel`).
- **Pas geladen** bij een level met `vuur` of de sandboxknop (`vgLaad`, vanuit `vaLaad`). Zolang een opname nog niet binnen is, speelt de ruis.
- **De schuif Sounds** werkt vanzelf: alles loopt door `volMaster`.
- `vsKlank` blijft voor de rest: lege mond, laden, plassen, embers, de versterkte klap en de fontein.
- Nakijken: `node tools/vuurgeluid_test.js [1 tot 6, of sandbox]`.

## Het volume naast de rest

Het luidste stuk van 100 ms, op het volume van het spel (berekend uit de bestanden, nog niet op gehoor bijgesteld):

| geluid | dB |
| --- | --- |
| voetstappen van Amir (`amirren.mp3`, 0,55) | -19,4 |
| fakkelzwaai | -17,6 |
| terugsprong | -16,9 |
| gewone Blast | -16,6 |
| houten klap (`houtraak.mp3`, 1) | -15,8 |
| volle Blast | -13,9 |
| zwiep van de stokken (`#thrust`, 0,75) | -11,9 |

De voorstellen uit de overdracht (0,5 en 0,4) lagen gelijk met of onder de voetstappen; daarom iets hoger.

## Herkomst

`flex.mp3` (26-12-2026) is gemengd uit `fakkel_zwaai` en de lange en langere vuuropname hieronder; geen nieuwe opname.

De slok is van 23-12-2026 rond 04:42 (zelfde account en instellingen), bron `bron/A_man_drinking_from__1-1797997330521.mp3`, prompt "A man
drinking from a bottle, two quick big gulps, clear throat swallowing sound, close up, dry, no voice, no music". Een slok eruit geknipt
(0,285 tot 0,505 s), 21 dB versterkt en begrensd, want de opname was heel zacht. De rest:

ElevenLabs Sound Effects (v3, prompt influence 60%), 23-12-2026 tussen 02:55 en 03:10, betaald account van Tom. De downloads van
Tom staan onder zijn eigen namen in `bron/`. Bij welke ronde een bestand hoort is afgeleid uit lengte en golfvorm; het
variantnummer is niet vastgelegd.

| bron | speelbestand | prompt |
| --- | --- | --- |
| `kort_vuur.mp3`, `langer_vuur.mp3` | `spuw_kort`, `spuw_lang` | (waarschijnlijk) Stylized video game fire attack sound effect, fantasy fireball cast: a tight punchy low thump, then a fast sweeping magical fire whoosh with a clear rising and falling pitch, ending in a few bright crackling sparks and quick silence. Exaggerated, clean, polished, arcade action game sound design. Not realistic, no wind noise, no breath, no voice, no music |
| `backjumpvuur.mp3` | `terugsprong` | Short violent flamethrower burst fired at the ground: burning fuel ignites with a deep, heavy, bassy boom of fire, a thick roaring torrent of flames, fierce and crackling, blasting against dry earth, then loud sizzling and popping embers on the scorched ground. Intense, powerful, full-bodied real fire, starts at full force. No wind noise, no blowing, no breath, no voice, no music |
| `swigntorch.mp3` | `fakkel_zwaai` | One single fast swing of a heavy burning wooden torch, close up: a deep weighty whoosh with the flame roaring and fluttering in the wind as it sweeps past, then a tiny crackle of embers. Starts immediately, short and punchy. No impact, no explosion, no reverb, no voices, no music |

Bewerking: `python3 tools/vuuramir/geluid_bak.py` (stilte eraf, mono, 44,1 kHz, 96 kbps, even hard).
