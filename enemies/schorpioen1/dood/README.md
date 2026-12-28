# Schorpioen: doodanimatie (neerploffen)

Gekozen door Tom op 28-12-2026 (voorstel 2 van 3). Ingebouwd als `SCP_DOOD` in `index.html`; de uitleg staat in `notities/vijanden.md`.

- 12 beelden, 780 x 460, kijkt naar rechts, zelfde schaal als `SCP_WALK`, grondlijn 433. Duur per beeld in `dood.json` (samen 0,64 s); het laatste beeld blijft liggen.
- Teken hem 193 beeldpixels verder naar links dan een loopbeeld, dan blijft zijn kop op dezelfde plek.
- 1 tot 6: hij ploft neer met zijn scharen. 7 tot 12: zijn staart valt achterover. Stof op beeld 5, een tweede kleiner wolkje op beeld 9.
- Stof en bloed komen uit de engine (`scpDoodFx`).
- Origineel: `../bron/`. Opnieuw knippen: `python3 tools/schorpioen_dood_knip.py`.
- Na opnieuw knippen: de kleine versie en het manifest, zie `notities/assets.md`.
