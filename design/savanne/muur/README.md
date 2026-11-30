# De leemmuur van het savannedorp (The Raid, Co-op Survival)

Een hoge, verweerde leemmuur om te verdedigen: het team vecht op de weergang. In de stijl van de savannehutten
(`design/savanne/hutten/`), niet van de witte stad: het leem is gemaakt met `hut_rond.png` als startbeeld in Grok,
dus dezelfde oker en roodbruine strepen, dezelfde scheurtjes, met hier en daar leemsteen. Nagekeken in Test 97
(`bron/proef_test97.png`, met de poort) en naast hut_rond en Amir (`bron/proef_naast_hut.jpg`, nog de oude, ondiepe weergang).

**Hoogte: de loopvlakte ligt op 1,91 Amir** (op verzoek van Tom ongeveer twee keer zo hoog als de eerste versie van 0,9).
Let op: Amir springt zo'n 0,83 Amir hoog, dus hier springt niemand meer in een keer op. Er is een weg omhoog
nodig (trap, ladder, opstapjes, een kist of hut ernaast); dat is aan het inbouwen.

## Schaal en lijnen (voor elk plaatje gelijk)

- **259 px per Amir**, dezelfde schaal als de hutten (hut_rond: 673 px = 2,6 Amir).
- **Loopvlakte** (waar je voeten staan, het midden van het bovenvlak van de weergang): **y = 106**.
- **Grondlijn** (onderkant): **y = 601**, de onderste rij van het plaatje. Hoogte 602 px.
- Loopvlakte boven de grond: 495 px = **1,91 Amir**.
- **Diepte van de vloer: 0,25 Amir.** Het platte bovenvlak van de weergang loopt van y 74 (achterrand, voet van het
  bultje) tot y 139, daaronder de ronde voorrand: **65 px = 0,25 Amir diep**. Dat is de keuze van Tom, precies tussen
  het dek van de galerij (`STAD.galerij`, 0,12 tot 0,14 Amir) en de straat- en savannevloer (het bovenvlak van de
  grondtegel, 0,36 Amir) in. De voeten staan erin, met ruimte ervoor en erachter. Vergelijking van de drie diepten:
  `bron/proef_diepte.jpg` (boven galerij, midden deze, onder savannevloer).
  In de Grok-plaat was het platte deel maar 20 px: `bron/weergang_dieper.py` rekt die rijen op tot 65 en schuift alles
  eronder 45 px omlaag; `bron/weergang_korrel.py` haalt daarna de verticale vegen van het oprekken weg (zacht
  gemaakt en de fijne korrel van het leemvlak eroverheen, zonder leemsteen), zodat het een aangestampt vlak blijft.
- Erboven alleen een laag, rond, afgesleten leembultje op de achterrand (vanaf y ongeveer 39) en een paar
  balkkoppen net onder de voorrand.

## De stukken

| bestand | maat (b x h) | wat |
| --- | --- | --- |
| `muur_midden.png` | 585 x 602 | middenstuk: bultje, balkkop, twee plekken leemsteen |
| `muur_midden_b.png` | 236 x 602 | tweede middenstuk, kaal leem met een balkkop (tegen herhaling) |
| `muur_eind_l.png` | 401 x 602 | linkereind: schuin afgebrokkeld over de hele hoogte, leemsteen in de breuk, puin aan de voet |
| `muur_eind_r.png` | 367 x 602 | rechtereind, idem |
| `muur_eind_rond_l.png` | 208 x 602 | linkereind rond: de muur buigt als een halve cilinder naar achteren weg, het bovenvlak loopt mee rond |
| `muur_eind_rond_r.png` | 208 x 602 | rechtereind rond, idem |
| `muur_poort_l.png` | 239 x 602 | stuk links van de poort: een smal stuk muur plus een ronde poortpijler met kap |
| `muur_poort_r.png` | 241 x 602 | stuk rechts van de poort, gespiegeld ontwerp |

**Naden.** Elke zijkant die aan een middenstuk raakt vloeit over in hetzelfde leem, dus alles past zonder naad:
`muur_eind_l` | `muur_midden` en `muur_midden_b` in elke volgorde en elk aantal | `muur_poort_l` | (opening) |
`muur_poort_r` | middenstukken | `muur_eind_r`. Een eindstuk mag ook direct naast een poortstuk.

**Rond of afgebrokkeld.** Er zijn twee soorten eind: afgebrokkeld (`muur_eind_l/r`, een kapotte muur) en rond
(`muur_eind_rond_l/r`, een heel, afgewerkt einde dat naar achteren wegdraait; de keuze van Tom voor een gewoon einde).
Het ronde eind is gemaakt uit `muur_midden_b` (het rechte deel is precies dat stuk, de ronding is de rest van die
textuur over een halve cilinder van 58 px, met licht van voren en donker naar de zijkant) met `bron/eind_rond.py`;
geen Grok. Nagekeken in `bron/proef_rond_test97.png` en `bron/proef_rond_zoom.png`. Lijnen gelijk aan de rest
(loopvlakte y 106, grond y 601), maar geen banden: voor een andere hoogte als geheel schalen, net als de afgebrokkelde
eindstukken, of het script opnieuw draaien op de banden van `muur_midden_b`.

**De poortopening.** De pijlerkant van `muur_poort_l` ligt op x = 212, die van `muur_poort_r` op x = 26. Een
opening van 1,3 keer de breedte van Amir (166 px, 0,64 Amir) krijg je door de linkerkant van `muur_poort_r` op
**352 px rechts van de linkerkant van `muur_poort_l`** te zetten (113 px na zijn rechterrand). Een korte balk steekt
aan elke pijler een eindje de opening in (tot x 238 en vanaf x 0). De poortkap komt tot y 19 (0,34 Amir boven de
loopvlakte). Tussen de pijlers boven de poort is niets: over de poort spring je van muur naar muur. De poort
zelf staat in `poort/`.

## Andere hoogtes

Het midden en de poortstukken zijn ook in drie banden geknipt, zodat de muur lager of hoger kan:

| band | rijen in het hele plaatje | hoogte |
| --- | --- | --- |
| `*_boven.png` | 0 tot 195 | 195 px: bultje, weergang, voorrand, balkkoppen, bovenste leem |
| `*_vlak.png` | 195 tot 508 | 313 px: leem met een leemsteenplek, herhaalt **naadloos onder zichzelf** |
| `*_voet.png` | 508 tot 602 | 94 px: onderkant, eindigt op de grond |

Voor een muur met de loopvlakte op **H Amir**: voet onderaan op de grond, daarboven het vlak over
**313 + (H - 1,91) x 259 px** (afgeknipt, of herhaald als het hoger moet), dan boven. De loopvlakte ligt 106 px onder
de bovenkant van `*_boven`. Bij H = 1,91 is dat precies het hele plaatje. Lager dan 0,70 Amir kan niet. Boven 1,91
komt de leemsteenplek in het vlak terug; tot zo'n 2,5 Amir valt dat niet op. De banden horen per stuk bij elkaar
(`muur_poort_l_vlak` onder `muur_poort_l_boven`).

De eindstukken hebben een schuine breuk en dus geen banden: schaal ze voor een andere hoogte als geheel mee
(factor H / 1,91, loopvlakte en grondlijn schuiven mee).

## Grok

In Toms Grok (Imagine), witte achtergrond, uitgeknipt met `bron/muur_knip.py` (de bronnen staan daar als
`bron_<id>.png`; zet ze ernaast om opnieuw te knippen).

- **6827c999-e1cc-49a8-812a-9b6e2cc76136**: het middenstuk op 1,8 Amir (daarna de weergang dieper gemaakt, zie boven). Bewerking van de muur van 0,9 Amir
  (d11c84dc, zie hieronder) die in banden hoog gestapeld was, met `hut_rond.png` als tweede beeld: "repaint the
  front face as ONE continuous natural plaster surface". Bron: `bron/muur_grok_6827c999.jpg`.
- **06f695e9-1e5d-4765-a1aa-ee6c6e080fa8**: de eindstukken, bewerking van 6827c999 (alleen de uiteinden afgebrokkeld).
  Bron: `bron/muur_eind_grok_06f695e9.jpg`.
- **ac84ed79-e68a-452f-a3b5-2446757faae4**: de poortstukken, bewerking van 6827c999 (opening en twee pijlers). Het
  leem op de muurdelen werd daar wat nerfachtig, daarom zijn de poortstukken kort gesneden (pijler plus een smal
  stuk muur) en vloeien ze over in het middenstuk. Bron: `bron/muur_poort_grok_ac84ed79.jpg`.

De bronnen zijn reconstructies op schaal 1 (canvas-tegels uit de browser, zie de projectnotitie
grok_ophalen_via_browser.md), jpeg. Kleur van de eind- en poortplaat is in het script gelijkgetrokken met 6827c999.

Eerdere versie (0,9 Amir, vervangen): d11c84dc (hut_rond als startbeeld, `design/stad/galerij.png` voor de
kijkhoek van de weergang), 5681285c (eindstukken), b7cc1492 (poort). Afgekeurd onderweg: een nieuwe generatie met de
hut alleen als stijlreferentie (57902383, d3d87363, 8d04a24a, 13f28eb8: bleker, korrelig, kantelen als tanden) en een
bewerking van een bewerking (0fe21922: dreef af). De lage muur in banden hoog stapelen gaf zichtbare herhaling en
spookbultjes van de balkkoppen, vandaar de nieuwe hoge plaat.

## Nog te doen (Claude Code)

- Inbouwen als muur met een weergang (botsing zoals een terras, een savanne-look), met een weg omhoog. Over de poort
  springen van muur naar muur is genoeg (Tom); boven de poort komt geen latei of balk.
  `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
