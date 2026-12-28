# De raaf (de zwarte vogel van Kofara)

**Staat klaar, nog niet in het spel.** Niets laadt deze bestanden en geen enkel level noemt de raaf. Pas bouwen als Tom het zegt, en dan
eerst de plekken met hem afspreken (zie "Nog te beslissen").

Een sfeerdier, het zwarte broertje van de koereiger: drie of vier woestijnraven zitten samen in een dode boom en schieten weg als ze
schrikken. Niemand botst ermee, je kunt ze niet raken, ze doen geen schade en in Co-op ziet ieder zijn eigen raven.

Kijk eerst `design/raaf/bron/voorbeeld_goedgekeurd.mp4` (Tom, 27-12-2026: "top"): eerst op echte snelheid, dan het wegvliegen op 30%.

## Bouwen

**Neem de motor van de koereiger, bouw er geen tweede naast** (`KOE`, `koeStap`, `koeTeken`, notities/koereiger.md): het gevaar
(`koeGevaar`), de vrede in een gevecht, niet terugkomen terwijl je kijkt, weg in de nacht, het laden met het level en het vrijgeven, en de
kaart in de sandbox. Wat anders is:

| | koereiger | raaf |
| --- | --- | --- |
| aantal | nooit twee in beeld (`uitElkaar`) | juist drie of vier bij elkaar in een boom: het groepje is een plek |
| schrik | een vogel | schrikt er een, dan gaat de hele groep: 0, 0,10, 0,16 en 0,26 s na elkaar |
| wegvliegen | van het gevaar weg | elk een eigen kant; hooguit een per groep komt naar de camera |
| boom | groen: blaadjes en loof over de tenen | kaal (`kaal: true`): geen blaadjes, geen geritsel, geen loof |
| op de grond | eet en loopt | niet gemaakt |

## Bestanden

`design/raaf/<set>.webp` en `raaf.json`, geknipt met `tools/raaf_knip.py` uit de Grok-clips in `design/raaf/bron/`. Kijkt naar links; naar
rechts is spiegelen. De json heeft de vorm van `koereiger.json`: `w`, `h` het kader, `kol` en `rij`, `n` beelden, `px`, `py` het anker,
`tel` hoeveel tellen elk beeld staat, `fps` tellen per seconde (zonder: 12). `clip` is alleen het beeldnummer in de Grok-clip.

**Maat:** `staand` (96) is kruin tot tenen in het vel; in het spel is dat **0,254 Amir**. Set `camera` is 1,25 keer zo groot geknipt
(`schaal`): deel zijn maat daardoor.

| set | wat | anker |
| --- | --- | --- |
| `idle` | kijkt omlaag, knippert, schikt een vleugel (6 s) | voeten |
| `poetsen` | snavel in de vleugelveren en terug (4,4 s) | voeten |
| `kra` | twee keer kra met opgezette keelveren (1,3 s) | voeten |
| `schrik` | nek omhoog en snavel open, stokstijf, inzakken, afzet (0,39 s, 100 tellen per seconde). `roep`: het beeld waarop de snavel opengaat, `afzet`: het beeld waarop hij inzakt | voeten |
| `opzij` | wegvliegen van opzij (40 per seconde): aanloop, dan herhalen van `lus[0]` tot en met `lus[1]`, vijf slagen per seconde | punt van de snavel; `los` = waar die is ten opzichte van de voeten, bij het loskomen |
| `camera` | draait naar ons toe en vliegt op de camera af (50 per seconde): aanloop, dan `lus` | waar zijn voeten stonden |

`idle`, `poetsen` en `kra` beginnen en eindigen in de rusthouding en passen achter elkaar in elke volgorde. `schrik` loopt over in `opzij` of
in `camera`. Uitgepakt samen 28 MB, waarvan `camera` 15,5: laad ze alleen in een level met raven, en laat `camera` weg op het Chromebook-profiel.

## Beweging (goedgekeurd in het voorbeeld)

In Amir per seconde, t in seconden sinds het loskomen. Elke raaf zijn eigen getallen, zodat ze niet gelijk vliegen.

| raaf | opzij | omhoog | erbij per seconde (opzij, omhoog) |
| --- | --- | --- | --- |
| 1 | 1,57 naar links | 1,82 | 1,61 en 1,91 |
| 2 | 1,40 naar links | 2,37 | 1,40 en 2,37 |
| 4 | 1,65 naar rechts | 1,78 | 1,70 en 1,82 |

Raaf 3 gaat naar de camera: zijn maat is keer `1 + 1,1t + 1,5t²`, hij schuift `0,38t + 0,55t²` Amir opzij en `0,81t + 1,70t²` omhoog, en
gaat over de bovenrand uit beeld. Hij hoort voor de boom getekend, de anderen ook.

In rust kiezen ze uit een knikkerzak (nooit `Math.random`), elk op een ander moment: vooral stilzitten en `idle`, soms `poetsen`, zelden `kra`.

## Nog te beslissen, vraag het Tom

1. **De plek.** Bedoeld is de dode boom met het skelet in groot Kofara (`STAD_26`: `dood_hoog`, s 1,53, gespiegeld). In het voorbeeld zaten
   ze hier, gemeten op die boom; `dx` en `h` in Amir vanaf het midden van de boom en de grond, zoals bij `KOE.plek`:

   | raaf | dx | h | kijkt naar |
   | --- | --- | --- | --- |
   | 1 | -1,00 | 2,33 | links |
   | 2 | -1,17 | 3,22 | links |
   | 3 | 1,04 | 3,21 | rechts |
   | 4 | 1,75 | 3,49 | rechts |

2. **De koereiger zit nu op dezelfde tak** (`KOE.plek.kofara`, `dood_hoog`, dx 1,2 en h 3,25). Een van de twee moet daar weg.

## Geluid

ElevenLabs Sound Effects, door Tom gekozen (28-12-2026), in `sounds/raaf/`, originelen in `sounds/raaf/bron/`. De stilte voorin is eraf en
ze zijn even hard gemaakt. Claude heeft ze alleen gemeten, niet gehoord. Tom koos ze op de pagina "Raaf kijken en luisteren"
(https://claude.ai/artifact/QdKMVdZGrMjFufhGA5vNz1), met de momenten hieronder.

| bestand | wanneer |
| --- | --- |
| `schrikroep.mp3` (0,4 s) | bij de eerste raaf die schrikt, op beeld `roep` van `schrik`; de derde nog eens op 0,45 van het volume en 0,92 van de snelheid. De andere twee zijn stil |
| `opvliegen.mp3` (1,2 s) | een keer voor de hele groep, 0,33 s nadat de eerste schrikt |
| `kra.mp3` (1,5 s) | bij de set `kra`, 0,17 s na het begin (de snavel gaat open) |

Verder zoals de koereiger: zachter naarmate Amir verder weg is, van de kant waar de boom staat. `idle` en `poetsen` zijn stil.

## Als het gebouwd is

`tools/gen-klein.py` (zet de vellen erin zoals die van de koereiger), dan `tools/gen-offline-manifest.py`. Draai die twee niet eerder: dan
downloadt elke speler bestanden die het spel niet gebruikt. Werk daarna deze notitie, `notities/index.md` en `notities/besluiten.md` bij.

## Bronnen

| wat | Grok-ID |
| --- | --- |
| ontwerp | 14e10985-6f96-4081-b2a0-1304ca230160 |
| idle | 9c94701f-68d8-4bda-9e51-664233e02dd8 |
| poetsen en kra | 7ba8fc6d-92b7-45c0-897e-7bdbc1075ad3 |
| schrik en opzij | 2d2b8240-b4f5-4307-87eb-37369fb60a23 |
| camera | c0253f8d-5f37-49d6-b510-a8ccae6eabd4 |
