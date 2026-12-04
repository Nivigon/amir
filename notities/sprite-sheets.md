# Sprite sheets (proef)

Op verzoek (4-12-2026): een animatie op een vel in plaats van een PNG per frame. Eerst alleen de gewone bandiet.

## Hoe het werkt

- `tools/sheet_bak.py` zet per set (run, slag, look, ...) de losse frames uit `enemies/bandiet/<set>/` op een vel
  in `enemies/bandiet/sheet/<set>.png`, groot en klein. Elk frame wordt bijgesneden tot wat erop staat;
  `sheet.json` onthoudt per frame `[vel, x, y, w, h, dx, dy]`: waar het op het vel staat en waar het in het
  oude canvas hoort. Een vel blijft hooguit 4096 px; past een set niet, dan komt er een tweede vel bij.
- In het spel (`BAN_SHEET`, `banSheetSet`, `banSheetJson`): staat de proef aan, dan geeft `banVar(false)` de
  bank `banBankSheet`. `banLaadSet` laadt dan het vel en knipt elk frame terug op een eigen doek op de maat van
  het oude frame, met `complete` en `naturalWidth` erop. De tekencode merkt er niets van.
- De laadpoort wacht op de json (`laadJsonOpen`) en op de vellen (gewone plaatjes).
- Linksonder staat hoeveel vellen en frames er binnen zijn en hoe lang het duurde (`banSheetToon`).

## Aanzetten

- In een level: `banSheet: true` (Test 107: Sprite Sheets, vier gewone bandieten).
- In de sandbox: onder Vijanden, Bandiet, de knop **Sheet**. Zo vergelijk je met de losse frames.

## Wat het scheelt

500 losse bestanden worden 14 vellen en een json (groot 43,7 MB naar 38,9 MB, klein 13,6 naar 12,7 MB).
Het geheugen is nog hetzelfde: de frames worden weer losse doeken. Dat scheelt pas als we direct van het
vel tekenen (`drawImage` met een bronvak), een volgende stap als de proef bevalt.

## Na nieuwe bandietframes

`python3 tools/sheet_bak.py`, daarna `tools/gen-offline-manifest.py`.
