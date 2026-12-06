# Reina (Rubywarden)

Elite-vijand (geen baas, regel 12): een oude vrouw uit de bandietenclan met een glazen oog en twee houten
schilden met een robijn, een op elke onderarm. Codenaam Reina. Ontwerp, kleuren en Grok-ID's staan in het
project (claude/rubywarden_overdracht.md, claude/rubywarden_nachtrun.md, claude/rubywarden_dunk.md,
claude/rubywarden_naar_repo.md).

## Stand (06-12-2026)

Alleen de frames staan in de repo; er is nog geen code. Wat nog moet: Reina als elite-vijand (zoals Reinier),
lui laden, knoppen in de sandbox (regel 2), en pas met toestemming een testlevel (regel 3).

## Bestanden

- `enemies/reina/<anim>/<anim>_NNN.png`: de speelframes, schilden ingebakken, 24 fps, RGBA.
- `enemies/reina/reina.json`: `fps` en per animatie `n` (aantal beelden), `w` en `h` (canvas, 497 x 368,
  de dunk 497 x 478), `voet` (de voetlijn in het canvas, mediaan) en `voetx` (per beeld het midden van de voeten).
- `enemies/reina/bron/`: alles om opnieuw te bakken (zie hieronder). Het spel laadt hier niets uit.

## Animaties

| sleutel | wat | beelden |
| --- | --- | --- |
| idle | tijger-idle, lus (in het spel op 1,5x) | 32 |
| loer | af en toe (eens per 6 tot 10 s) in plaats van idle | 73 |
| start | idle naar rennen | 48 |
| run | ren-lus (in het spel 1,3 tot 1,4x) | 24 |
| stop | rennen naar idle, remmen | 49 |
| jab | aanval 1, met een pas naar voren | 58 |
| dunk | aanval 2, hop naar voren, beide schilden omlaag op hoofdhoogte | 108 |
| brul | Screech deel 1: schrap zetten, adem, brul (de robijnflits komt in code) | 85 |
| dash | Screech deel 2: dash, rugslag, herstel | 70 |
| licht | licht geraakt | 24 |
| zwaar | zwaar geraakt, wankelt, klauwt terug | 51 |
| dood | dood (koppig, laatste stoot, voorover) | 162 |
| hoek | oude aanval 2, vervangen door dunk: na het testen weghalen (ook uit de offline-download) | 47 |

Niet in de frames, dus in code: de robijnflits, stof en geluid.

## Root motion

De aanvallen verplaatsen haar binnen het beeld (de jab zo'n 100 px). `voetx` is ruw: in de lucht (dunk, dash)
springt hij, want hij meet het midden van de onderste rijen. Gebruik hem gladgestreken of neem per animatie een
vaste verplaatsing in de wereld, en zet de sprite terug zodat ze aan het eind niet terugspringt. Bij de dunk eindigt
`voetx` weer waar hij begon, terwijl ze in de clip vooruit hopt: daar is de verplaatsing in de wereld een keuze.

## Opnieuw bakken

Na een nieuwe plaatsing in de schildentool (artifact 49e08cd2, knop Kopieer JSON):

```
cd enemies/reina/bron
python3 bak.py schilden.json /tmp/reina_uit          # alle animaties, of: ... /tmp/reina_uit jab dunk
python3 ontgroen.py /tmp/reina_uit                   # groene restjes van het placeholderschild weg
python3 ontoker.py /tmp/reina_uit dunk               # de fel oker onderarmen onder de schilden naar huid
```

Kopieer daarna `/tmp/reina_uit/<anim>/` en `reina.json` naar `enemies/reina/` en draai
`python3 tools/gen-offline-manifest.py`. `ontgroen.py` laat de olijfgroene lapjes op de jurk heel (compact,
grijzig groen, minstens 60 pixels) en kleurt de rest donkerbruin. Er is geen kleine set: de telefoon ligt stil
(regel 17), dus `gen-klein.py` doet niets met Reina.

## Bekende punten in de frames

- Dunk: op beeld 61 komen de schilden met de voorkant neer, vanaf 62 liggen ze plat op hoofdhoogte (van opzij
  een dunne plank). Dat is de bedoeling. De fel oker onderarmen eronder zijn met `ontoker.py` naar huid gekleurd.
- Dunk, rond beeld 20: een paar paarsige plekjes aan vuist en voet (restjes van het magenta).
- Start (rond beeld 30): de onderbenen zijn half doorzichtig (van het wegkleuren van het groen).
- Kleuren: nog de Grok-kleuren; omkleuren naar de Reinier-kant komt later.
