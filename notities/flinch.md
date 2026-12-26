# De flinch van Amir: ineenkrimpen als hij geraakt wordt (`FLINCH`), 26-12-2026

Wordt Amir op de grond geraakt, dan krimpt hij ineen: hand op zijn buik, rug bol, hoofd omlaag, en weer overeind. Eerst bleef
hij in zijn houding staan en kleurde hij alleen rood. Mkuki (de speer) en Bhubesi (de stokken) maken frame voor frame dezelfde
beweging: ze zijn in Grok overgetekend van de flinch van de vuurspuwer (de ID's: `notities/licentielog.md`).

## Afspelen

- **De besturing is even snel als zonder flinch.** Het krimpen (frame 00 tot en met 04, 335 ms) past in `hurt` (0,38 s), dat
  hem toch al vasthield. Het overeind komen (05 tot en met 10, 400 ms) is alleen beeld: lopen, slaan, werpen, rollen, springen
  of blokken breekt het meteen af. Keuze van Claude, omdat het gevecht anders trager wordt.
- `flinchBeeld` in het tekenblok merkt zelf dat `hurt` omhoog ging, dus elke bron van schade telt mee en een tweede klap begint
  opnieuw. Zolang `hurt` loopt blijft hij in het diepste frame (04).
- **Niet** in de lucht, gebukt of kruipend, tijdens een rol, dood, neer (`NEER`), versteend, versuft (`dazed`), in Feign Death of
  in de trance. Ook niet met het schild of het mes in de hand (die hangen op een vaste plek aan zijn lijf en zouden zweven),
  ontwapend, in het monnikstenue of in een oud tenue zonder de skin van Mkuki (`flinchSet`).
- De rode gloed (`amirRood`) en de terugslag (`knock`) zijn zoals ze waren.
- Met een gegooide speer speelt Mkuki de set met lege handen (`flinch_ns_NN`). Elke speersoort past in zijn hand (`mkLosBeeld`),
  en elke stok uit de winkel heeft zijn eigen set. De reservesperen op zijn rug kantelen mee (`FLINCH.leun`, `zak`, `schuif`).
- **Teamgenoten** in Co-op en het Duel zien hem vanzelf: het pad van het frame gaat mee (`pvpVang`). `pvpFlinchWarm` haalt alle
  frames op zodra die speler in beeld komt, anders was hij de eerste keer even onzichtbaar.
- Sandbox: de knop **Flinch** (naast Fall: Mkuki) geeft een klap zonder schade.

## De beelden

Bron: `karakters/amir/flinch/bron/` (Toms originelen, de uitgeknipte beelden en `plaatsing.json` met de plek van de wapens per
frame; `voorbeeld_*.png` laat zien hoe het eruit hoort te zien). `python3 tools/flinch_bak.py` zet ze op spelmaat, trekt de
kleuren per frame gelijk (anders flikkert de broek), en schrijft de zonekaarten, de losse speer, het amulet en ook `klein/`.

| wat | waar |
| --- | --- |
| Mkuki in het spel, met lijf, zones en pleister over de gesp | `karakters/amir/mkuki_spel/flinch/` |
| dezelfde frames onder de gewone naam (daar vraagt het spel om, zie `mkSkinVan`) | `karakters/amir/flinch/` |
| Bhubesi zonder stokken | `karakters/amir/stokken/bron/lijf/flinch_NN.png` |
| Bhubesi met elke stok | `karakters/amir/stokken*/flinch/` |

Opnieuw bakken: na `flinch_bak.py` de stokken (bij `stok_variant.py` hoort daarna `git checkout` van de `slip.png` in die map, die schrijft hij ook):

```
python3 tools/stok_bak.py --alleen flinch                                       de uitvoer is STOK.slip.punt.flinch
python3 tools/stok_variant.py --rij 1 --uit stokken_klauw --grip 125,30,35 --sets flinch
python3 tools/stok_variant.py --rij 3 --uit stokken_goud --slip 24,30,12 --sets flinch
python3 tools/stok_variant.py --plaat design/ardhi/bron/stok_schoon.png --uit stokken_ardhi --rij 0 --sets flinch
python3 tools/kovu_frames.py --alleen kovu1 --sets flinch                       dan klauw, goud en ardhi
cp per stokmap naar klein/ (even groot), dan python3 tools/stok_rand.py --sets flinch       een keer, hij maakt donkerder
python3 tools/amulet_masker.py ; node tools/vacht_bak.js --alleen /flinch/ ; python3 tools/gen-borst.py
python3 tools/gen-offline-manifest.py
```

`gen-klein.py` is voor deze frames niet nodig. `amulet_masker.py` herschrijft ook maskers van andere sets: die terugzetten.

## Testen

- `node tools/flinch_test.js [map]`: begin, afloop, tweede klap, elke toets breekt af, lucht, slag, rennen, lege handen, 404's;
  met een map ook elk frame, elke stok, de outfits met het amulet en de speren op de rug als afdruk.
- `node tools/mptest.js --flinch --stokken host --spelers 2`: de teamgenoot ziet hem, vanaf de eerste klap.

## Nog niet

De flinch van de vuurspuwer (clip 87688901-209f-4722-bbe4-45209674b48e) en die van de bandiet. Voor de vuurspuwer: laat
`flinchSet` `'vuur'` geven en `vaToon` het frame bij `flinchNuF` leveren; het afspelen zelf hoeft niet anders.
