# De leemmuur van het savannedorp (The Raid, Co-op Survival)

Een hoge, verweerde leemmuur om te verdedigen: het team vecht op de weergang. In de stijl van de savannehutten
(`design/savanne/hutten/`), niet van de witte stad: het leem is gemaakt met `hut_rond.png` als startbeeld in Grok,
dus dezelfde oker en roodbruine strepen, dezelfde scheurtjes, met hier en daar leemsteen. Nagekeken in Test 97
(`bron/proef_test97.png`) en naast hut_rond en Amir (`bron/proef_naast_hut.jpg`).

**Hoogte: de loopvlakte ligt op 1,85 Amir** (op verzoek van Tom ongeveer twee keer zo hoog als de eerste versie van 0,9).
Let op: Amir springt zo'n 0,83 Amir hoog, dus hier springt niemand meer in een keer op. Er is een weg omhoog
nodig (trap, ladder, opstapjes, een kist of hut ernaast); dat is aan het inbouwen.

## Schaal en lijnen (voor elk plaatje gelijk)

- **259 px per Amir**, dezelfde schaal als de hutten (hut_rond: 673 px = 2,6 Amir).
- **Loopvlakte** (waar je voeten staan, het midden van het bovenvlak van de weergang): **y = 92**.
- **Grondlijn** (onderkant): **y = 572**, de onderste rij van het plaatje. Hoogte 573 px.
- Loopvlakte boven de grond: 480 px = **1,85 Amir**.
- **Diepte van de vloer.** Het platte bovenvlak van de weergang loopt van y 74 (achterrand, voet van het bultje) tot
  y 110, daaronder de ronde voorrand: **36 px = 0,14 Amir diep**, minstens zo diep als het dek van de galerij
  (`STAD.galerij`: dek 104 tot 157 op 450 px per Amir = 0,12 Amir), zodat de voeten erop staan en niet op een
  streep. Vergelijking: `bron/proef_diepte_galerij.jpg`. Eis van Tom: een loopvlak is minstens zo diep als de
  galerij, of de personages staan achter de laag zoals op de daken van Ishmul. (In de Grok-plaat was het platte deel
  maar 20 px; `bron/weergang_dieper.py` rekt die rijen op en schuift alles eronder 16 px omlaag.)
- Erboven alleen een laag, rond, afgesleten leembultje op de achterrand (vanaf y ongeveer 39) en een paar
  balkkoppen net onder de voorrand.

## De stukken

| bestand | maat (b x h) | wat |
| --- | --- | --- |
| `muur_midden.png` | 585 x 573 | middenstuk: bultje, balkkop, twee plekken leemsteen |
| `muur_midden_b.png` | 236 x 573 | tweede middenstuk, kaal leem met een balkkop (tegen herhaling) |
| `muur_eind_l.png` | 401 x 573 | linkereind: schuin afgebrokkeld over de hele hoogte, leemsteen in de breuk, puin aan de voet |
| `muur_eind_r.png` | 367 x 573 | rechtereind, idem |
| `muur_poort_l.png` | 239 x 573 | stuk links van de poort: een smal stuk muur plus een ronde poortpijler met kap |
| `muur_poort_r.png` | 241 x 573 | stuk rechts van de poort, gespiegeld ontwerp |

**Naden.** Elke zijkant die aan een middenstuk raakt vloeit over in hetzelfde leem, dus alles past zonder naad:
`muur_eind_l` | `muur_midden` en `muur_midden_b` in elke volgorde en elk aantal | `muur_poort_l` | (opening) |
`muur_poort_r` | middenstukken | `muur_eind_r`. Een eindstuk mag ook direct naast een poortstuk.

**De poortopening.** De pijlerkant van `muur_poort_l` ligt op x = 212, die van `muur_poort_r` op x = 26. Een
opening van 1,3 keer de breedte van Amir (166 px, 0,64 Amir) krijg je door de linkerkant van `muur_poort_r` op
**352 px rechts van de linkerkant van `muur_poort_l`** te zetten (113 px na zijn rechterrand). Een korte balk steekt
aan elke pijler een eindje de opening in (tot x 238 en vanaf x 0). De poortkap komt tot y 19 (0,28 Amir boven de
loopvlakte). De poort zelf en de latei (de weergang over de poort) staan in `poort/`.

## Andere hoogtes

Het midden en de poortstukken zijn ook in drie banden geknipt, zodat de muur lager of hoger kan:

| band | rijen in het hele plaatje | hoogte |
| --- | --- | --- |
| `*_boven.png` | 0 tot 166 | 166 px: bultje, weergang, voorrand, balkkoppen, bovenste leem |
| `*_vlak.png` | 166 tot 479 | 313 px: leem met een leemsteenplek, herhaalt **naadloos onder zichzelf** |
| `*_voet.png` | 479 tot 573 | 94 px: onderkant, eindigt op de grond |

Voor een muur met de loopvlakte op **H Amir**: voet onderaan op de grond, daarboven het vlak over
**313 + (H - 1,85) x 259 px** (afgeknipt, of herhaald als het hoger moet), dan boven. De loopvlakte ligt 92 px onder
de bovenkant van `*_boven`. Bij H = 1,85 is dat precies het hele plaatje. Lager dan 0,64 Amir kan niet. Boven 1,85
komt de leemsteenplek in het vlak terug; tot zo'n 2,5 Amir valt dat niet op. De banden horen per stuk bij elkaar
(`muur_poort_l_vlak` onder `muur_poort_l_boven`).

De eindstukken hebben een schuine breuk en dus geen banden: schaal ze voor een andere hoogte als geheel mee
(factor H / 1,85, loopvlakte en grondlijn schuiven mee).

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
  springen van muur naar muur is genoeg (Tom); de latei in `poort/` maakt er een doorlopende weergang van.
  `amir-king-of-africa.html` is niet aangeraakt.
- Daarna `python3 tools/gen-offline-manifest.py`.
