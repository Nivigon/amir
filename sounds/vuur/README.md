# Geluid van de vuurspuwer: overdracht (23-12-2026)

Vier geluiden voor vuur-Amir (Mwenge), door Tom gekozen. **Nog niet gekoppeld.** Ze vervangen de ruis van `vsKlank` bij de
vier hoofdaanvallen (zie `notities/vuurspuwer.md`).

| bestand | lengte | luidst op | hoort bij | waar in de code |
| --- | --- | --- | --- | --- |
| `spuw_kort.mp3` | 0,90 s | 0,07 s | F kort vasthouden, de gewone Blast (`VS.blast.kort`) | `vsBlastStap`, bij `b.klank`, als `vol` onwaar is |
| `spuw_lang.mp3` | 0,83 s | 0,08 s | F lang vasthouden, de volle Blast (`VS.blast.vol`) | dezelfde plek, als `vol` waar is |
| `terugsprong.mp3` | 1,15 s | vol van 0,10 tot 0,80 s | in de lucht F, de backjump | `vsBackjump`, de `vsKlank` onderaan |
| `fakkel_zwaai.mp3` | 0,61 s | 0,14 s | de fakkelslag: slag 1 en slag 2 (de doordraai) | `vsKlapStap` (zware fakkel) en de snelle fakkel via de slag van de stokken |

## Waar op te letten

- **De zwaai hoort voor de treffer.** De zware klap speelt zijn `vsKlank` nu pas op `K.raak` (0,34 s). Start de zwaai rond 0,20 s,
  dan valt de piek op de treffer. Ook bij een misser hoor je hem. Een los raakgeluid is er nog niet.
- **De snelle fakkel** loopt via `stokBegin` (`atkStok === 'slag'`): kijk welk geluid daar nu speelt, zodat er geen twee zwaaien
  over elkaar klinken. De aanloop van slag 2 is langer (`VA.voor`), dus reken vanaf het raakmoment terug.
- **`spuw_lang` is niet langer dan `spuw_kort`.** Dat past bij het spel, waar het vuur bij beide 0,24 s duurt (`VS.blast.spuwT`).
  Laat de volle Blast zwaarder klinken met volume en iets lagere toonhoogte (voorstel: 0,9), niet door het bestand te herhalen.
  Wordt de volle Blast ooit langer, dan is een langer geluid nodig.
- **Afbreken**: wordt hij geraakt of gaat hij dood tijdens de spuw, demp het geluid dan in ongeveer 0,08 s.
- **Afwisseling**: varieer de toonhoogte per keer een klein beetje (0,96 tot 1,04), want je hoort dit vaak.
- **Volume**: het luidste stuk van 100 ms staat bij alle vier op ongeveer -12,5 dB. Begin in de code rond 0,5 (zwaai 0,4) en
  leg het naast `sounds/amirren.mp3` en de klappen van de stokken. Alles via de schuif Sounds.
- **Pas laden** bij een level met `vuur` of de sandboxknop, net als de beelden (`vaLaad`).
- `vsKlank` blijft voor de rest: lege mond, laden, plassen, embers, de versterkte klap en de fontein.

## Herkomst

ElevenLabs Sound Effects (v3, prompt influence 60%), 23-12-2026 tussen 02:55 en 03:10, betaald account van Tom. De downloads van
Tom staan onder zijn eigen namen in `bron/`. Bij welke ronde een bestand hoort is afgeleid uit lengte en golfvorm; het
variantnummer is niet vastgelegd.

| bron | speelbestand | prompt |
| --- | --- | --- |
| `kort_vuur.mp3`, `langer_vuur.mp3` | `spuw_kort`, `spuw_lang` | (waarschijnlijk) Stylized video game fire attack sound effect, fantasy fireball cast: a tight punchy low thump, then a fast sweeping magical fire whoosh with a clear rising and falling pitch, ending in a few bright crackling sparks and quick silence. Exaggerated, clean, polished, arcade action game sound design. Not realistic, no wind noise, no breath, no voice, no music |
| `backjumpvuur.mp3` | `terugsprong` | Short violent flamethrower burst fired at the ground: burning fuel ignites with a deep, heavy, bassy boom of fire, a thick roaring torrent of flames, fierce and crackling, blasting against dry earth, then loud sizzling and popping embers on the scorched ground. Intense, powerful, full-bodied real fire, starts at full force. No wind noise, no blowing, no breath, no voice, no music |
| `swigntorch.mp3` | `fakkel_zwaai` | One single fast swing of a heavy burning wooden torch, close up: a deep weighty whoosh with the flame roaring and fluttering in the wind as it sweeps past, then a tiny crackle of embers. Starts immediately, short and punchy. No impact, no explosion, no reverb, no voices, no music |

Bewerking: `python3 tools/vuuramir/geluid_bak.py` (stilte eraf, mono, 44,1 kHz, 96 kbps, even hard).
