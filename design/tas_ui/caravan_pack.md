# Het Caravan Pack: de vijfde tas (12 plekken), het ontwerp

Status (22-12-2026): **ingebouwd.** Hoe het werkt (zeldzaamheid, drop rate, regels) staat in `notities/tassen.md`, "Het Caravan
Pack"; de besluiten in `notities/besluiten.md`. Hier staan het ontwerp en de bronnen.

## Het ontwerp (Tom, 22-12-2026)

- 12 plekken (2 meer dan het Hunter's Pack), in **3 rijen van 4**.
- De blauwe tas met bruine flap en benen knevel. De hyenatas en de groene van hetzelfde vel niet.
- Een plat blauw doek achter de tas viel af: de inventory van het Hunter's Pack was mooier, en de bruine flap moest terugkomen.
- Gekozen: een blauwe rol met de bruine flap eroverheen **en** een eigen blauwe open tas, in de gedempte kleur.
  Dit wijkt af van "een bruine basistas voor alle tassen"; voor de andere vier blijft dat zo.

## De plaatjes

| bestand | wat | Grok |
| --- | --- | --- |
| `items/tassen/caravan_pack.png` | het plaatje (hoogte 256) | https://grok.com/imagine/post/49772fee-9a59-4b4a-94b4-fc6c79769f7a (de linker tas) |
| `design/tas_ui/laag_caravan_pack.png` | de rol met de flap | https://grok.com/imagine/post/d2cd5e61-17a8-4ca0-8af4-7ef8432b145c |
| `design/tas_ui/basis_caravan_pack.png` | de blauwe open tas | https://grok.com/imagine/post/591834a8-8afa-4fb2-a779-6a1ffab67729 (edit van `tas_basis`) |

De bronnen staan in de `bron/`-mappen. Opnieuw uitknippen: `python3 tools/tassen_bak.py` en `python3 tools/tas_ui_bak.py`;
de rustige kleur zit in `demp()` van dat laatste script. Zo moet het eruitzien: `voorbeelden/5_caravan_pack.jpg` (1920 x
1080, in het echte tasscherm gemaakt met de waarden in `TASSEN`).

## Al nagemeten

Met tijdelijke waarden in het echte spel, op 1024x768, 1280x720, 1366x768, 1536x702, 1920x1080 en 2560x1080, met 12 en met 15
vakjes (4 rijen, als de bijl of een briefje erbij komt): niets overlapt en alles blijft in beeld. Na de bouw ook op 1280x720: het
zwevende kaartje bij de onderste rij en het scherm in de auto-run blijven in beeld.
