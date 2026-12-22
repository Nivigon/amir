# Het amulet om Amirs hals

Status (22-12-2026): **klaargezet, nog niet in het spel**. Alle plaatjes, plekken en maskers staan er; de tekencode moet nog
in de HTML. Het amulet zelf (quest, teller, gloed, krachten): `notities/amulet.md`. Kijken: `python3 -m http.server` en dan
`notities/proeven/amulet-dragen/index.html` (kies een set; tekent met `teken.js`, de voorbeeldcode voor het spel).

## Wat Tom koos (22-12-2026)
- Op zijn borst. Mkuki: onder de rode kralen, een tikje links van het laagste punt; de gesp van de schuine band is weg
  zolang hij het amulet draagt. De stokken-Amir: op de vacht vlak onder de hals, met een zwart koordje dat achter de vacht verdwijnt.
- Zo'n 30 frame-px breed (een kleine hanger), en het slingert licht mee met zijn beweging. De slinger zit al in de hoeken.
- De plaatsing van Mkuki en van staan (stokken) heeft hij goedgekeurd of zelf gezet. De ren met stokken (12 frames), de flex, de duw
  en beide vallen (neer) zijn van Claude en heeft hij nog niet gezien.

## Bestanden
| wat | waar |
| --- | --- |
| de plek per frame (665) | `karakters/amir/amulet/amulet.json` |
| de hanger zonder lus, 200 x 296, zonder gloed | `karakters/amir/amulet/slang.png`, `schorpioen.png` |
| waar een arm, vuist of stok ervoor langs gaat (alleen alfa: weghalen) | `karakters/amir/amulet/masker/<sleutel>.png` |
| alleen de armen en vuisten, bron voor `tools/amulet_masker.py` | `karakters/amir/amulet/bron/arm/` |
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
Hersteld in de Animeer tool Amir stokken (https://claude.ai/artifact/W4e5eqpQ5PEfBRKZPzpWog) en als **bron** in de repo gezet, de speelframes zijn nog de oude:
- `stokken/plaatsing.json` en `stokken/bron/lijf/`: slag, stapslag, slag2, grondklap, draaislag, draaiterug, blok, en de hand voor de stok bij
  staan, springen en bukken.
- `tools/stok_bak.py` tekent dunne penseelstreken nu goed (vier keer zo groot en dan verkleind); eerst liep de grip in strepen door de vuist.
- De maskers van het amulet voor die slagen horen bij de **nieuwe** bak. Eerst opnieuw bakken dus. Proef gedraaid, zag er goed uit:

```
python3 tools/stok_bak.py --alleen staan,springen,bukken,slag,stapslag,slag2,grondklap,draaislag,draaiterug,blok
```
  Het zegt "er valt iets buiten": in stapslag en grondklap steekt een stokpunt een paar px boven het canvas uit, net als eerst.
  Daarna `STOK.slip.punt` van die sets uit de uitvoer in de HTML, `stokhoeken.json` opnieuw zoeken (`stok_variant.py --zoek`) en de
  winkelstokken en Kovu opnieuw, `stok_rand.py` een keer op de verse frames (`--sets stapslag,slag2,grondklap`), `vacht_bak.js`, `gen-klein.py`, `gen-offline-manifest.py`.
- De idles op de schouders (`idle`, `idle_in`, `idle_draai`) zijn in de tool ook aangepast maar bewust niet overgenomen: de lijven daar zijn
  minder gaaf dan de speelframes. Hun maskers horen bij de huidige speelframes.
