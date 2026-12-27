# N'ondo (codenaam Nando), elite van de bandieten

De man met de rode jas die messen uit zijn jas trekt. Een elite, ongeveer zo zwaar als Reinier, geen baas (regel 12). Als vijand zit hij
nog niet in het spel. Je kunt hem wel zelf besturen, zonder tegenstander: Test Lab, Elite tests, N'ondo, **N'ondo: Test 1** (`NANDO_1`).

## Hem zelf besturen (NAN, N'ondo: Test 1)

Op verzoek van Tom (27-12-2026), om de animaties te voelen. Zelfde opzet als Andre in Test 112: Amir staat onzichtbaar op zijn plek, de
camera volgt, en `nanToets` vangt alle toetsen af. `level.nando: true` zet het aan. Test: `node tools/nando_test.js [map]`.

| toets | wat |
| --- | --- |
| A, D (Shift erbij) | lopen (rennen) |
| W | springen, sturen met A en D |
| S | salto achteruit, met "Too slow." |
| spatie | de reeks: kruishaal, steek en door, wervel |
| 1, 2, 3, 4 | kruishaal, wervel (nog een keer 2 tijdens het draaien: dubbel), lage steek en door, sprong in de wervel |
| 5, 6 | klein mes gooien ("Catch."), het grote zwaard gooien en een nieuw trekken |
| 7 | geraakt |
| 8, 9 | dood op zijn knieen, dood leunend op zijn zwaard: hij wacht in de praatlus, nog een keer en hij valt, nog een keer en hij staat op |
| P, punt, [ en ], H | pauze, een beeld verder, langzamer en sneller, label |

Een toets tijdens een slag wordt onthouden en volgt erop. "Bleed quiet." klinkt na 1 op 4 slagen (knikkerzak), de aankondiging aan het begin.

**De bestanden.** `enemies/nando/beeld/<beeld>.webp`: 446 beelden, lijf en zwaard samen, strak bijgesneden, uit de originele Grok-clips
(`bron/grok/`, hele ID in de naam). De letter is de clip, het getal het clipbeeld. `nando.json`: per beeld de plek, per animatie
`[beeld, ms, dx, dy, reis]`; `reis` is hoe ver de slag hem vooruit brengt (min is naar voren). Schaal 1,44 px per eenheid, 280 eenheden is
zijn lengte (1,3 Amir). Wat er op welk beeld klinkt staat in `NAN.tik`. Slag, stap en worp zijn bestaande geluiden; zijn stem is van hem.

**De stem** (ElevenLabs, "N'ondo", Congolees accent, `sounds/nando/`): Two blades. One grave. / Catch. / Too slow. / Bleed quiet., een
pijnkreun en een laatste adem. Van elk de eerste versie, van de laatste adem de tweede.

**Het gevecht** (N'ondo: Test 2, nog te bouwen): `notities/nando-gevecht.md`. `nando.json` heeft daarvoor `blad`: per beeld waar het zwaard zit.

## Zijn zwaard, en de speer die ervan komt

Tom, 27-12-2026: een elite vecht met een specialer blad, en van dat blad wordt een speerpunt gemaakt voor een nieuwe speer van Mkuki.
Alle drie de ontwerpen blijven bewaard; **we beginnen met A**.

| ontwerp | wat | Grok |
| --- | --- | --- |
| **A, blad met koper (nu)** | breed blad, koperen groef, twee haken aan de voet | 9ddfc822-cf2e-466f-aec0-b558e1c34610 |
| B, kromme kling | zwart staal, rode driehoekjes, twee happen eruit | 16766469-5ea8-4f10-937b-811b40fd46e1 |
| C, vlamzwaard | golvend blad met een open gleuf | 1752af96-451a-4a11-98d0-442a8ff4c3e7 |

- `enemies/nando/bron/blad/proef_<ontwerp>_zwaard.png` en `_speer.png`: los en doorzichtig, punt naar rechts bij het zwaard.
  **Proef**, geknipt uit schermbeelden. Voor het spel opnieuw knippen uit de originele Grok-bestanden (`nando_grok_origineel.zip`).
- De schacht van de speer is in code opgerekt (kaal stuk hout); Grok tekent hem te kort. Bij B is het speerblad korter dan het zwaard.
- Maat in de tool: het zwaard is 148 px lang op een N'ondo in een beeld van 640 breed (zijn oude mes was 90). De greep ligt in zijn vuist op
  0,80 (A), 0,835 (B) en 0,825 (C) van de lengte, gemeten vanaf de punt.
- De speer is er al: **Golden Opportunity** (`GS`, Test 114, `notities/speer.md`). Later hoort N'ondo hem te laten vallen.
