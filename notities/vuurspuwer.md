# De vuurspuwer

Een derde manier om Amir te spelen: een fakkel en een mond vol drank. **Een ruwe proef** (22-12-2026), om te
voelen of hij lekker speelt voordat er echte frames komen. Nog geen naam, geen tribe, geen talents en niet in Multiplayer.

**Spelen: Test Lab, Fire Breather** (`VUUR_LEVELS`, `menuVuur`): vier keer precies dezelfde baan met dezelfde vijanden, zodat alleen
de versie verschilt. Het levelveld `vuur: { spoor, rol }` kiest de versie (`vsSoort`, `vsRolMag`); wat verschilt staat op de kaart
en in de tips. De fakkelslag, de Blast, de backjump en het drinken zitten in alle vier. Verander je de baan, doe het dan in alle vier.

| level | `vuur` | wat verschilt |
| --- | --- | --- |
| Fire 1: Popping embers | `embers`, geen rol | sprint en F legt vlammetjes die vanzelf ploffen |
| Fire 2: Spill and light | `drank`, geen rol | drank die vertraagt, en die je zelf aansteekt |
| Fire 3: Contact trail | `contact`, geen rol | drank die vlam vat als een vijand erin stapt |
| Fire 4: Roll through fire | `contact`, rol | als 3, en door je eigen vuur rollen zet jezelf in vlam |

De proef voor de levels: `node tools/vuurlevels_test.js [map]`. Los aanzetten kan ook: Sandbox, tabblad Speer en spullen, de knop **Vuurspuwer** naast die van de stokken (`sbVuur`). De stokken gaan vanzelf mee aan
en uit, want de fakkel is de voorste stok met een getekende vlam op de punt. Code: de kop "de vuurspuwer", alles onder `VS`
en `vs...`. Proefrit: `node tools/vuurspuwer_test.js [map]`.

## Het idee
- De speer is afstand en precisie, de stokken zijn blijven staan en blokken, de vuurspuwer is **bewegen terwijl het vuur het
  werk doet**. Middenafstand is van hem; ver weg heeft hij niets.
- Alles met vuur zit op een knop (F of spatie): wat eruit komt hangt af van wat je doet.

## Besturing

| toets | actie | kost |
| --- | --- | --- |
| F tikken | de fakkelslag: de slag van de stokken (een halve), zonder slag 2 omdat die met de andere hand slaat | niets |
| F vasthouden en loslaten | de Blast: een stap erin, een kegel vuur, en een stukje terug | 1 slok, vol geladen (0,8 s) 2 |
| Shift rennen en F (vasthouden mag) | een spoor, drie versies om te vergelijken (knop **Spoor**, `sbVuurSpoor`): **contact** (standaard), plassen die vertragen en vlam vatten als een vijand erin stapt, **drank**, die je zelf aansteekt, of **embers**, die na 0,8 s vanzelf ploffen | 1 slok per 3 |
| in de lucht F | de backjump: het vuur blaast hem naar achteren, en laat een vuurmuur achter | 2 slokken |
| V door vuur | zelf in vlam: 2 s sneller, vlammen achter hem, en F is meteen een volle Blast (knop **Rol door vuur**) | niets |
| bukken en F | de lage slag van de stokken | niets |
| C vasthouden | drinken, kan lopend; een treffer onderbreekt het | vult 3 slokken in 0,8 s |

Laden kan alleen langzaam lopend (`laadLoop`). Rollen breekt het terugschuiven van de Blast af, niet het spuwen zelf.
Met te weinig drank komt er een rookpluimpje. Na 3 s zonder vuur en zonder vijand binnen 5 Amir drinkt hij vanzelf bij.

## Hoe het werkt
- **De maten** staan bovenin `VS`, in Amir en seconden. De Blast haalt 2,5 Amir en vol geladen 3,5: altijd korter dan de worp
  van de speer. Binnen 0,8 Amir doet hij de helft, voorbij 60% van het bereik een kwart meer.
- **Raken**: `vsKegel` kijkt welke vijanden het front van het vuur bereikt, `vsRaak` roept de gewone hit-functie van de soort
  aan (`islotRaak`) met `vsSchade` als schade (gelezen in `fcHalf`). Vuur gaat door de dekking van een bandiet en langs kooi
  en zweep. Alleen het schild van de schildbandiet houdt het tegen (als een pijl, zodat er geen executie start).
- **Branden** (`vsBrandt`): 3 tikken van een kwart, stapelt niet, en springt een keer over op wie de brandende vijand raakt.
  Een tik gaat rechtstreeks van zijn levens af, anders zette de hit-functie hem elke tik stil.
- **De vuurmuur** gebruikt het tegenhouden van de mierenmuur (`islotMuurWeer`, gedeeld met Jar o' Fire Ants): vijanden komen er
  niet over, wie erin staat brandt. Projectielen vliegen eroverheen.
- **Het spoor van drank** (`VS.plas`, `vsPlas...`): wie in een plas staat krijgt 45% van zijn tempo (via `mobTraagK`, dus lopen en
  slaan). Een plas ligt 9 s en brandt pas als iets hem aansteekt: de fakkelslag (gratis), een Blast of backjump, een
  brandende vijand of de vuurmuur. Het vuur loopt dan als een lont van plas naar plas; een spoor geeft een vijand een keer
  de klap en zet hem in brand. Wie later in het vuur stapt brandt ook. Amir zelf brandt er niet aan.
- **De contactdrank** is dezelfde plas met `contact`: 0,35 s na het gieten staat hij op scherp (rood, met vonkjes), en 0,28 s nadat
  een vijand erin stapt vat hij vlam, zodat hij er al in vastzit. Weglopen voor een achtervolger is dus de aanval. Zelf aansteken
  mag ook nog.
- **Zelf in vlam** (`VS.gloed`, `vsGloed...`): raakt hij in de rol een brandende plas, de vuurmuur of een brandende vijand, dan staat
  hij na de rol nog 2 s in vlam. F in die tijd is de volle Blast zonder laden en zonder drank, ook uit de sprint; F tijdens de rol
  breekt het laatste stuk van de rol af. Raakt die Blast iemand, dan is de rol meteen weer klaar, zodat hij door de brandende
  vijand kan rollen en opnieuw vlam vat. Over onaangestoken drank lopen steekt die aan. Het kost hem geen leven.
- **Embers** die door een Blast of backjump geraakt worden ploffen meteen en groter (`ember.groot`).
- **Het beeld**: deeltjes in vier lagen (donkere rand, rood, oranje, kern), zodat ze samen een cartoonvorm worden. `VS.punt` is
  de punt van de voorste stok per frame, uit `karakters/amir/stokken/bron/stokhoeken.json`. Stil staat hij in een blokframe
  (`vsPose`); `vsPoseSchuif` houdt zijn voeten onder zijn lijf.
- **Het geluid** is ruis door een filter (`vsKlank`), nog geen opname.

## Nog niet
- Bazen branden niet; Reinier krijgt van elke spuw een gewone treffer, de andere bazen alleen de fakkelslag.
- Een muur of huis tussen jou en de vijand houdt de spuw nog niet tegen.
- Eigen frames (een fakkel in plaats van twee stokken, bolle wangen, het drinken) en geluiden: pas als de kit goed voelt.
- Ideeën voor later: **Douse** (gebukt F vasthouden: nat spugen zonder vuur, daarna met de fakkel aansteken), **Fire Eater**
  (vuur ophappen, dan een Dragon Breath), upgrades op de kalebas (olie, peper, een vierde slok) en op de fakkel.
