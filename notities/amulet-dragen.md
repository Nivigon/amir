# Het amulet om Amirs hals

Status (25-12-2026): **in het spel**, bij Mkuki, de stokken en Torch (kop "het amulet om Amirs hals (AMU)" in de HTML). Het amulet zelf (quest, teller, gloed
in de tas, krachten): `notities/amulet.md`. Elk frame los bekijken: `python3 -m http.server` en dan
`notities/proeven/amulet-dragen/index.html` (kies een set). De proef vergelijkt het spel daar pixel voor pixel mee.

## Hoe het spel hem tekent (AMU)
- Hij zit **in het beeld van Amir zelf**: `broekBeeld(basis, img, kl, cv, speer, am)` met `am` = `{ st, wie }` gaat naar
  `amuletBeeld`, zonder `am` (mentor, lobby, kaartjes, executie) naar `broekKaal`, het oude `broekBeeld`. Spiegelen, squash, schaduw en
  onzichtbaar gaan zo vanzelf mee. `amuletMijn()` is jouw amulet (`wardNu()`; niet terwijl Bibi Shani het in handen heeft),
  `amuletVan(p, g)` dat van een teamgenoot.
- Mkuki: `mkLosBeeld` krijgt het mee (`A`): lijf, pleister voor de gesp (`amuletGesp`, op kleur met `_gesp_zones.png`), laag `o`,
  speer, `_boven.png`. `v` en `a` gaan erna over of achter het hele beeld. Een frame zonder lapje en de val (`neer`) krijgen in
  `amuletBeeld` hun eigen doek.
- `amuletSleutel(img)` maakt de sleutel in `amulet.json`; elke `stokken_*` leest de regel van `stokken`. Staat hij er niet in: niets.
- **Laden**: pas als iemand een amulet draagt, `amuletKlaar('mk' of 'stok', outfit)`, en dan alle maskers en pleisters van die Amir
  tegelijk. Tot alles binnen is teken je niets, dus hij knippert niet.
- **Onthouden**: elke drager heeft zijn eigen doeken (`AMU.doeken[wie]`). Het stilstaande deel wordt per frame een keer gebouwd
  (`o.stand`, met het amulet in de sleutel); elk beeld gaat alleen het vakje rond het amulet terug (`o.vast`) en komt de gloed erop.
- **De gloed** (`amuletGloed`) volgt `wardTeken`: slapend niets, gebonden brandt het oog of de staart mee met de teller, vol een pulsje,
  wakker een rustige gloed in de kleur van de soort. Geen vonkjes, geen filter. `amuletZicht` haalt het masker, de speer en
  `_boven.png` uit de gloed, zodat hij nooit over een arm of stok schijnt. Hoe fel: `uitstraal` en de kleurlaag erboven.
  Sinds 28-12-2026 een klein wit hart met de diepe kleur eromheen (`wardDiep`) en een dun donker randje (`o.rand`), anders leest hij klein als wit.
- **Versteend** (`amirSteenBeeld`): het hele getoonde beeld wordt steen, met amulet. Mkuki blijft daarbij nu ook Mkuki.
- **Co-op**: `amuletZend()` zet `wa: [soort, binding, teller, wakker]` in de stand `s`, alleen als je er een draagt.
- Proef: `node tools/amulet_dragen_test.js [map] [frames,mkuki,stokken]`, en samen `node tools/mptest.js --amuletdragen --stokken gast --spelers 2`.

Nog niet mooi: in het spel is hij op 1920 x 1080 zo'n 14 px breed, dus slapend valt hij op Mkuki's donkere huid nauwelijks op.
In de uithaal van de speersteek en het midden van een stokslag staat hij met zijn borst weg en is hij er even niet; in de mik-rig ook
niet, en daar is de gesp dan terug.

## Torch, de vuurspuwer (25-12-2026)
Zijn beelden zijn losse lagen (`vaDoek`), dus zijn plekken staan apart: `vuur` in `amulet.json`, sleutel `<set>_<nr>` uit `vuur.json`.
`amuletVuurFrame` haalt ze op; koord, masker, gloed, steen en onthouden zijn dezelfde code als bij de stokken.

**Bijstellen** gaat in de HTML, zonder script:
```
const AMU_VUUR = { x: 0, y: 0, maat: 1, set: { ren: [0, 0] } };
```
In pixels van zijn doek (440 x 360, zijn hoofd is 50 breed). `x`: meer is naar zijn rug, `y`: meer is omlaag, `maat`: 1 is even groot als bij
de stokken, `set`: een verschuiving erbij voor een set (`rust`, `vecht`, `ren`, `sprong`, `laag`, `slag1` ...; de lijst: `vuurspuwer.md`).
De maskers liggen op hun plek en zijn ruim genoeg voor zo'n 15 px.

- **Een enkel beeld**: `PLEK` in `tools/vuuramir/amulet.py`, een plek per beeld gerekend vanaf zijn mond (`m` in vuur.json). Een lus heeft een
  plek voor alle beelden en beweegt dus precies met zijn hoofd mee. `NEK`: waar het koordje eindigt, `ARM`: de arm die ervoor langs gaat.
  De fakkel, de kalebas en de vingers haalt het script zelf uit de lagen. `--check` kijkt of alles nog klopt.
- **Na `bak.py`** opnieuw draaien; klopt het aantal beelden van een set niet, dan zegt het script dat.
- **Niet te zien** (`None`): zijn rug of arm zit ervoor in de uithaal van de tik (`slag1` 1 tot 9), de draai van de klap (`slag2` 0 en 4 tot 13),
  het midden van de rol (1 tot 22), het midden van de schouderstoot (8 tot 16) en een beeld van `renslag` (niet in gebruik).
- In het drinken gaat zijn arm voor zijn borst langs: je ziet dan alleen de onderkant eronderuit, en heel even bijna niets.
- Nog ruw: in de laagste houding van de tik (`slag1` 18 tot 20) ligt hij deels over zijn arm. Hij slingert niet, alleen zijn lijf beweegt.
- De proefpagina laat Torch niet zien; de proef wel: `node tools/amulet_dragen_test.js [map] vuur`.

## Wat Tom koos (22-12-2026)
- Op zijn borst. Mkuki: onder de rode kralen, een tikje links van het laagste punt; de gesp van de schuine band is weg
  zolang hij het amulet draagt. De stokken-Amir: op de vacht vlak onder de hals, met een zwart koordje dat achter de vacht verdwijnt.
- Zo'n 30 frame-px breed (een kleine hanger), en het slingert licht mee met zijn beweging. De slinger zit al in de hoeken.
- Alle plekken zijn goedgekeurd: Mkuki en staan (stokken) eerst, daarna ook de ren met stokken, de flex, de duw en beide vallen (neer).

## Bestanden
| wat | waar |
| --- | --- |
| de plek per frame (665, en 267 van Torch onder `vuur`) | `karakters/amir/amulet/amulet.json` |
| de hanger zonder lus, 200 x 296, zonder gloed | `karakters/amir/amulet/slang.png`, `schorpioen.png` |
| waar een arm, vuist of stok ervoor langs gaat (alleen alfa: weghalen) | `karakters/amir/amulet/masker/<sleutel>.png` |
| alleen de armen en vuisten, bron voor `tools/amulet_masker.py` | `karakters/amir/amulet/bron/arm/` |
| de maskers van Torch, uit `tools/vuuramir/amulet.py` | `karakters/amir/amulet/masker/vuur/<set>_<nr>.png` |
| Mkuki zonder gesp: een pleister op het lijf, met zijn zonekaart | `karakters/amir/mkuki_spel/<sleutel>_gesp.png`, `_gesp_zones.png` |

`amulet.json`: `frames[sleutel]`, de sleutel is het pad vanaf `karakters/amir/` zonder `.png`, met de naam van de gewone set
(`img._skinRel`): `idle/idle_sp/idle_sp_00`, ook als Mkuki getekend wordt. De val van Mkuki staat onder zijn echte pad
(`mkuki_spel/beweging/neer/...`), die van de stokken onder `beweging/neer/...`. De andere stokken (`stokken_klauw/` enzovoort)
gebruiken de regel van `stokken/`, zoals `wardkBorstUV` al doet.

| veld | wat |
| --- | --- |
| `x`, `y`, `w` | het midden en de breedte, als deel van de breedte, hoogte en breedte van het frame (klopt dus ook voor `klein/`) |
| `r`, `f` | de hoek in graden (met de klok mee), 1 = gespiegeld |
| `l` | de laag: `o` = na het lijf en voor de speer en `_boven.png` (alleen Mkuki, in `mkLosBeeld`), `v` = over het hele frame, `a` = achter het hele frame (`destination-over`) |
| `m` | 1: er is een masker |
| `z` | 1: er is een pleister voor de gesp (alleen Mkuki) |
| `k` | waar het koordje achter de vacht verdwijnt (alleen de stokken) |

Staat een frame er niet in, dan is het amulet daar echt niet te zien (rug naar de camera, opgerold, armen ervoor): niets
tekenen, dat is geen fout. `verhouding` is hoogte door breedte, `knoop` de hoogte van de knoop, en `uitsnede` zegt per hanger waar het grote
plaatje (`items/shani/amulet_*.png`) in de hanger ligt: links, boven, breed, hoog, als deel. Zo reken je de ogen en de staart uit
`WARD_VORM` om: `x = links + ex / plaatbreedte * breed`, `y = boven + ey / H * hoog`.

Geen plek (dan tekent het spel hem niet): de mik-rig en de worp omlaag, de sluipaanval, de executie, het ritueel van de
Bennu, de monnik-rol, de oude ren en alles wat in het oude tenue met de speer getekend wordt.

## De herstelde slagen met de stokken
Bij het plaatsen bleken in de slagen stokken los van de hand te zweven, dwars door het lijf te lopen of verwisseld te zijn.
Hersteld in de Animeer tool Amir stokken (https://claude.ai/artifact/W4e5eqpQ5PEfBRKZPzpWog) en op 22-12-2026 **gebakken**, met de
winkelstokken en alle Kovu-paren: slag, stapslag, slag2, grondklap, draaislag, draaiterug, blok, en de hand voor de stok bij staan, springen
en bukken. De bron is `stokken/plaatsing.json` met `stokken/bron/lijf/`. Treffers, bereik en tempo zijn niet veranderd. Opnieuw bakken:

```
python3 tools/stok_bak.py --alleen staan,springen,bukken,slag,stapslag,slag2,grondklap,draaislag,draaiterug,blok
```
  "Er valt iets buiten" hoort erbij: in stapslag en grondklap steekt een stokpunt een paar px boven het canvas uit. Daarna
  `STOK.slip.punt` van die sets in de HTML, de winkelstokken en Kovu (`stok_variant.py`, `stok_kovu_mix.py`; `stokhoeken.json` schrijft
  `stok_bak.py` zelf), `stok_rand.py` **een keer** op de verse frames, `vacht_bak.js`, `amulet_masker.py`, `gen-klein.py`, `gen-offline-manifest.py`.
- Met Kovu is hij in slag2 nu kleiner gebakken (0,795, was 0,99): de herstelde stok steekt daar 27 tot 32 px buiten het canvas.
- De idles op de schouders (`idle`, `idle_in`, `idle_draai`) zijn in de tool ook aangepast maar bewust niet overgenomen: de lijven daar zijn
  minder gaaf dan de speelframes. Hun maskers horen bij de huidige speelframes.
