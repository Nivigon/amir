# De leemmuur van het savannedorp (The Raid, Co-op Survival)

Een lage, verweerde leemmuur om te verdedigen: je springt erop en vecht op de weergang. In de stijl van de
savannehutten (`design/savanne/hutten/`), niet van de witte stad: het leem is gemaakt met `hut_rond.png` als
startbeeld in Grok, dus dezelfde oker en roodbruine strepen, dezelfde scheurtjes. Nagekeken in Test 97
(`bron/proef_test97.png`) en naast hut_rond en Amir (`bron/proef_naast_hut.jpg`).

## Schaal en lijnen (voor elk plaatje gelijk)

- **259 px per Amir**, dezelfde schaal als de hutten (hut_rond: 673 px = 2,6 Amir).
- **Loopvlakte** (waar je voeten staan, het midden van de weergang): **y = 90**.
- **Grondlijn** (onderkant): **y = 323**, de onderste rij van het plaatje. Hoogte 324 px.
- Loopvlakte boven de grond: 233 px = **0,9 Amir**.
- De weergang is van boven zichtbaar van y 74 (achterrand, voet van de bultjes) tot y 106 (voorrand):
  **32 px = 0,12 Amir diep**, net als het dek van de galerij (`STAD.galerij`: dek 104 tot 157 op 450 px per Amir).
- Erboven alleen lage, ronde, afgesleten leembultjes op de achterrand (vanaf y ongeveer 40) en een paar
  balkkoppen net onder de voorrand.

## De stukken

| bestand | maat (b x h) | wat |
| --- | --- | --- |
| `muur_midden.png` | 507 x 324 | middenstuk, met een bultje, een balkkop en een plekje leemsteen |
| `muur_midden_b.png` | 307 x 324 | tweede middenstuk, zonder leemsteen en bultje (tegen herhaling) |
| `muur_eind_l.png` | 251 x 324 | linkereind: afgebrokkeld, leemsteen in de breuk, puin aan de voet |
| `muur_eind_r.png` | 227 x 324 | rechtereind, idem |
| `muur_poort_l.png` | 293 x 324 | stuk links van de poort: muur plus een ronde poortpijler met kap |
| `muur_poort_r.png` | 308 x 324 | stuk rechts van de poort, gespiegeld ontwerp |

**Naden.** Elke zijkant die aan een middenstuk raakt vloeit over in hetzelfde leem, dus alles past zonder naad:
`muur_eind_l` | `muur_midden` en `muur_midden_b` in elke volgorde en elk aantal | `muur_poort_l` | (opening) |
`muur_poort_r` | middenstukken | `muur_eind_r`. Een eindstuk mag ook direct naast een poortstuk.

**De poortopening.** De pijlerkant van `muur_poort_l` ligt op x = 268, die van `muur_poort_r` op x = 20. Een
opening van 1,3 keer de breedte van Amir (166 px, 0,64 Amir) krijg je door de linkerkant van `muur_poort_r` op
**414 px rechts van de linkerkant van `muur_poort_l`** te zetten (121 px na zijn rechterrand). Een korte balk steekt
aan elke pijler een eindje de opening in (tot x 292 en x 0): een plek om de poort later aan te hangen. De
poortkap komt tot y 12 (0,30 Amir boven de loopvlakte).

## Elke hoogte

Het midden en de poortstukken zijn ook in drie banden geknipt, zodat de muur zo hoog kan als je wilt:

| band | rijen in het hele plaatje | hoogte |
| --- | --- | --- |
| `*_boven.png` | 0 tot 136 | 136 px: bultjes, weergang, voorrand, balkkoppen, bovenste leem |
| `*_vlak.png` | 136 tot 231 | 95 px: alleen leem, herhaalt **naadloos onder zichzelf** |
| `*_voet.png` | 231 tot 324 | 93 px: onderkant met de leemsteen, eindigt op de grond |

Voor een muur met de loopvlakte op **H Amir** boven de grond: voet onderaan op de grond, daarboven het vlak
herhaald over **95 + (H - 0,9) x 259 px** (de laatste herhaling afgeknipt), dan boven. De loopvlakte ligt dan
90 px onder de bovenkant van `*_boven`. Bij H = 0,9 is dat precies het hele plaatje. Lager dan 0,53 Amir kan niet
(dan is het vlak weg). De banden zijn per stuk gemaakt, dus `muur_poort_l_vlak` hoort onder `muur_poort_l_boven`.

De eindstukken hebben een schuine breuk en dus geen vlak: schaal ze voor een andere hoogte als geheel mee
(factor H / 0,9, loopvlakte en grondlijn schuiven mee).

## Grok

Alle drie in Toms Grok (Imagine), witte achtergrond, uitgeknipt met `bron/muur_knip.py`.

- **d11c84dc-4c71-4e08-8c40-45a526004a99**: het middenstuk. Bewerking van `hut_rond.png` (op een breed wit vlak)
  met `design/stad/galerij.png` als tweede beeld, alleen voor de kijkhoek en diepte van de weergang.
  Bron: `bron/muur_grok_d11c84dc.jpg`.
- **5681285c-6278-4276-b3a1-8a2cded32d3f**: de eindstukken, bewerking van d11c84dc (alleen de uiteinden afgebrokkeld).
  Bron: `bron/muur_eind_grok_5681285c.jpg`.
- **b7cc1492-69af-4c21-979d-7847e6ee405d**: de poortstukken, bewerking van d11c84dc (opening en twee pijlers).
  Bron: `bron/muur_poort_grok_b7cc1492.jpg`.

De bronnen zijn 2448 px brede reconstructies op schaal 1 (canvas-tegels uit de browser, zie de projectnotitie
grok_ophalen_via_browser.md), jpeg. Kleur van de eind- en poortplaat is in het script gelijkgetrokken met d11c84dc.

Afgekeurd onderweg: een nieuwe generatie met de hut alleen als stijlreferentie (57902383, d3d87363 en bewerkingen
8d04a24a, 13f28eb8): bleker, korrelig als schuurpapier, kantelen als tanden. De hut zelf als startbeeld gaf wel
zijn leem. Een bewerking van een bewerking (0fe21922) dreef af (houten balk erbij, scheuren weg).

## Nog te doen (Claude Code)

- Inbouwen als muur om op te springen (botsing zoals een terras, `look` voor de savanne), met de banden voor
  de hoogte. `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
