# De caracal (Dakjager) en zijn stadswacht: klaargezet, nog niet gebouwd

Branch: `claude/caracal-klaarzetten`, tot het testlevel gemerged is.

Een dier voor de stadslevels van Ishmul (Tom, 22-12-2026: alleen mensen is saai): een caracal aan een ketting, die een stadswacht
vasthoudt en loslaat, of die aan een paal vastzit. De animaties zijn door Tom goedgekeurd. **Er staat nog geen regel spelcode**: de
beelden, de getallen en deze bouwinstructie staan klaar, het testlevel moet nog gemaakt worden. Tom gaf op 26-12-2026 toestemming voor
een testlevel (regel 3), niet voor een plek in Ishmul zelf of in Co-op.

**Kijk eerst hoe het hoort:** `python3 -m http.server`, dan `/enemies/caracal/docs/bekijker.html`. Die speelt alle animaties en vier
scènes (patrouille, ze zien Amir, aan de paal, loslaten) op precies de bestanden hieronder. De code erin (`wereld`, `sim`, `drawRope`,
`ring`, `rugspeer`) is het voorbeeld voor het spel. Het spel laadt de bekijker niet.

## Wat er klaarstaat

| map | wat |
| --- | --- |
| `enemies/caracal/<set>/<set>_00.webp` ... en `caracal.json` | de kat, 11 sets: `loop` 12, `zie` 24, `dreig` 23, `sluip` 24, `ruk_in` 16, `ruk` 14, `sprong` 24, `val` 20, `raak` 13, `dood` 16, `draai` 63 |
| `karakters/stadswacht/ketting/<set>/` en `ketting.json` | de wacht met zijn dier, 7 sets: `loop` 12, `staan` 16, `draai` 50, `schrap` 18, `houd` 12, `los` 17, `trek` 62 |
| `karakters/stadswacht/ketting/rugspeer.png` | de losse speer op zijn rug, punt naar rechts |
| `design/stad/kettingpaal/paal.png` | de paal met de ring |
| de `bron/`-mappen daarnaast | de originele Grok-video's en basisbeelden, met de hele Grok-ID in de naam |

Elk beeld is strak bijgesneden. De json zegt per beeld `[dx, dy]` (de linkerbovenhoek vanaf de oorsprong), `ms` en de ankers. De
oorsprong is een vaste plek per figuur, y 0 is de grond, en alles kijkt naar links (naar rechts: spiegelen om de oorsprong). Let op: de
figuur staat een paar honderd px rechts van zijn oorsprong. Reken voor afstanden en raakvakken dus met `voet`, niet met de oorsprong.

## Maten

Alles in wacht-px: de wacht is 420 px hoog en 1,3 Amir, dezelfde maat als `WV` (`wvScale`). De kat gaat maal `schaal` (0,9517).

| wat | maat |
| --- | --- |
| rustige loop, kat en wacht | 212 px per seconde (samen 1 tempo) |
| sluipen | 123 px per seconde |
| ketting: aan de lijn, strak vastgehouden, aan de paal, los | 362, 332, 292, 121 px lang |
| de ring in zijn vuist | midden 16,5 px boven `ring`, straal 13,5 px; in `draai` zit hij al in het beeld |
| speer op zijn rug | 570 px lang, ophangpunt op 63% van de lengte en 36% van de hoogte, gedraaid met min `speer[2]`; boven 90 graden verticaal gespiegeld |
| paal | 269 px hoog, de ketting zit 107 px boven de grond vast |
| sprong | de tekening zweeft op de plek; de code verplaatst hem, in de bekijker 219 px, van beeld 5 tot en met 14 |
| ruk aan de ketting | `ruk_in`: van dreigen naar strak hangen schuift hij 124 px naar voren |

- **Draaien:** na `draai` staat de nieuwe oorsprong `draaiReis` verder in de oude kijkrichting gerekend als `x + f * draaiReis` (f 1 is
  links; bij de kat nog maal `schaal`), daarna spiegelen. De kat gaat door op loop-beeld 10, de wacht op loop-beeld 5. In de patrouille
  begint de kat 1250 ms eerder aan zijn draai dan de wacht, en loopt hij voor hem langs.
- **De ketting** is van code: een touwtje van schakels van ruim 11 px, vast op `bol` (de kat) en op `ring` of de paal. Zijn beide
  figuren naar elkaar toe verschoven, dan hangt hij door; bij strak rekent `wereld` de plek van de kat uit de hand, zodat de ketting nooit
  langer wordt. In `los` laat hij vanaf beeld 4 los: de ring valt dan met het losse eind mee.
- **Tekenvolgorde:** schaduw, ring, speer op de rug, wacht, ketting, kat.
- **Van `trek` naar vechten:** het laatste beeld is de houding van `vecht/steek` beeld 0. Zijn midden (`WV.ax`) ligt 433 px (`naarVecht`)
  rechts van de oorsprong. De vechtbeelden zijn 3% kleiner getekend; laat dat in 0,1 s overvloeien.

## Volgorde van de scènes

1. **Patrouille:** wacht `loop`, kat `loop` ervoor, omdraaien met `draai`, zonder te stoppen.
2. **Ze zien Amir:** kat `zie` (0 t/m 10 is rust, heen en terug; 11 t/m 13 kop omhoog, beeld 13 even vasthouden; 14 t/m 23 zakken) en
   dan `dreig`. Wacht `staan`, dan `schrap`.
3. **Vasthouden:** kat `ruk_in` en `ruk` in een lus, wacht `houd` in een lus.
4. **Loslaten:** wacht `los`, kat `ruk_in` achterstevoren en dan `sprong`. De wacht gaat door met `trek` en wordt de vechtende wacht.
5. **Aan de paal:** kat `dreig`, en als Amir te dichtbij komt `ruk_in`, `ruk`. De ketting bepaalt hoe ver hij komt.
6. **Van het dak:** `dreig` op de rand, `sprong` 0 t/m 5, dan `val`. Alleen omlaag.

## Voorstel voor het testlevel

Dit is een voorstel van Claude, geen besluit van Tom. Een vlakke straat van Ishmul (veld `stad` met gevels, zoals de Stad-levels), dag, met
genoeg ruimte tussen de stukken, in deze volgorde vanaf Amir (hij loopt naar links):

1. **Aan de paal:** een caracal die je veilig kunt bekijken. Je leert hoe ver de ketting reikt.
2. **De patrouille:** wacht en kat lopen heen en weer. Zien ze je, dan speelt de scène tot en met loslaten: eerst de kat, een paar
   seconden later de wacht met zijn speer (`wachtv`).
3. **Van een galerij:** een losse caracal die loert, naar beneden springt en vecht.

Het gevecht met de kat, als begin: hij sluipt naar je toe, blijft laag dreigen als waarschuwing, springt dan vlak. Richting en afstand liggen
vast bij de afzet, dus op tijd weg of eronderdoor werkt altijd. Mist hij, dan is hij even open. Zet de waarden (waarschuwing, sprongafstand,
open moment, rust, hoe lang de wacht hem vasthoudt) in een paneel zoals Guard: tune, zodat Tom ze zelf afstelt.

Regel 7 geldt ook voor de kat: niet over keien, ravijnen of treden. Omlaag van een galerij springen is hier deel van het idee; omhoog niet.

## Nog open, vraag het Tom na het spelen

- Hoeveel levens en schade, en of je de kat al aan de ketting kunt raken.
- Wat de kat doet als de wacht eerst doodgaat, en andersom.
- Hoe lang het vasthouden duurt: in de bekijker bijna zes seconden van oren spitsen tot loslaten, voor een gevecht is dat lang.
- Of hij later als sfeerdier in de Water Court loopt, zonder gevecht.

## Bekende gebreken

- **Er is nog geen beweging voor zijn open moment** (regel 19: nooit een stil beeld). Gebruik voor de proef `dreig` op halve snelheid; een
  eigen hijgende of glijdende misser moet nog gemaakt worden.
- Geen geluid: grommen, blazen, de sprong, de ketting en het loslaten moeten nog gemaakt worden.
- De mantel van de vechtende wacht (Test 113) is blauwer dan het ontwerp; bij de overgang van `trek` zie je dat. De ketting-sets kloppen
  met `bron/dorne_basis_3c76f90d_hoofd15.png`.
- In `ruk_in` springt het bolletje in een beeld van zijn keel naar zijn nek. In `los` is de voorste hand op een paar beelden donkerder, in
  `trek` gaat de speer heel even voor zijn gezicht langs. In de bocht van de kat zijn de oorpluimen iets dunner.
- Bloed en wonden zitten niet in de beelden.

## Na het bouwen

- De beelden zitten nog niet in `offline-assets.json`, omdat het spel ze nog niet gebruikt. Laadt het level ze, draai dan
  `python3 tools/gen-offline-manifest.py`. `gen-klein.py` hoeft niet (niet in zijn lijst).
- Laad ze lui, zoals `wvLaadLevel`, zodat andere levels er niet zwaarder van worden.

## Waar elk beeld vandaan komt

Grok Imagine, 22-12-2026, geknipt uit de originele clips (beeldnummers vanaf 0, op 24 per seconde; Grok verdubbelt elk beeld). Omtrek,
kleurherstel en het bolletje (in de clip groen) zijn van de goedgekeurde versie, de fijne tekening komt uit de mp4. Waar twee clips aan
elkaar zitten zijn ze op elkaar geschaald.

| set | beelden | Grok-ID van de clip | clipbeelden |
| --- | --- | --- | --- |
| kat `dreig` | 0 t/m 22 | 54fcf21e-d5a8-43bb-9fee-8bddca57afb5 | 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69 |
| kat `sluip` | 0 t/m 23 | 82402157-316e-4fcd-8b51-09cba85c4f80 | 40 t/m 86 |
| kat `ruk_in` | 0 t/m 15 | 67059a21-08b1-4185-85e1-d0fc50b58dd4 | 18, 20, 24, 28 t/m 52 |
| kat `ruk` | 0 t/m 13 | 67059a21-08b1-4185-85e1-d0fc50b58dd4 | 80 t/m 86, 60 t/m 78 |
| kat `sprong` | 0 t/m 23 | ca9551eb-9033-482d-b093-8cb5a1c32855 | 48 t/m 56, 60, 64 t/m 72, 76, 80 t/m 102 |
| kat `dood` | 0 t/m 15 | e82b59b2-9fc5-4ecf-8c9d-f7b7023af097 | 8, 11 t/m 35, 38, 60 |
| kat `loop` | 0 t/m 11 | c5d91f39-8c77-41b2-9044-e8e229b3b3ba | 22 t/m 44 |
| kat `raak` | 0 t/m 12 | 354a792e-c30f-44e0-ba75-bc2e1279536a | 11, 15, 23, 27, 37, 71 t/m 79, 83, 86, 90 |
| kat `val` | 0 t/m 19 | 5fe3a065-0b4b-4cbe-86cf-15661a096426 | 0 t/m 36, 40 |
| kat `zie` | 0 t/m 23 | 8863e00b-c68f-4ccf-a877-50a4302770f7 | 0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 57, 60, 63, 66, 108 t/m 120, 123, 126, 132 |
| wacht `loop` | 0 t/m 11 | 50cc2584-b3bd-4626-a959-2c3d480069f6 | 62 t/m 84 |
| wacht `staan` | 0 t/m 15 | 1fd572b7-6e53-4bd5-8cf1-94c04054507b | 0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60, 66, 72, 78, 84, 90 |
| kat `draai` | 0 t/m 14 | 0742b84a-f589-4bc7-8ec9-1f53c6bc7c20 | 0 t/m 28 |
| kat `draai` | 15 t/m 38 | 024bc6d1-0345-42b0-9f9e-d86d91845325 | 2 t/m 48 |
| kat `draai` | 39 t/m 53 | edab9d58-135a-4e97-b423-9fa41f6bd7a5 | 80 t/m 108 |
| kat `draai` | 54 t/m 62 | 4dc77c2f-2b51-4163-9b62-d4b8c48a7983 | 76 t/m 92 |
| wacht `draai` | 0 t/m 8 | b0ca79bb-c176-4ad2-b423-9ec58e13e42d | 70 t/m 86 |
| wacht `draai` | 9 t/m 27 | fafd0839-9672-42d6-9f31-c2379bb8bd6f | 18 t/m 54 |
| wacht `draai` | 28 t/m 49 | 5748c7f1-bcf7-420a-a8bb-c144e4f29a1b | 16 t/m 24, 50 t/m 82 |
| wacht `schrap` | 0 t/m 3 | 0c30b2a1-545c-4813-aa99-6fece5e4f9c1 | 18 t/m 24 |
| wacht `schrap` | 4 t/m 17 | aa1bc80b-f94e-4cf2-a766-17cf8df82fe1 | 4 t/m 8, 12, 14, 15, 16 t/m 30 |
| wacht `houd` | 0 t/m 11 | 9a9596e5-8ef6-4678-8e28-e7385b6ef9c7 | 62 t/m 84 |
| wacht `los` | 0 t/m 16 | 9a9596e5-8ef6-4678-8e28-e7385b6ef9c7 | 86, 90, 94 t/m 98, 99, 100, 101, 102, 103, 104 t/m 108, 112, 116, 120, 138 |
| wacht `trek` | 0 t/m 22 | eef91066-9843-481e-8acb-5f5282fa9f3f | 8 t/m 30, 42, 43, 44, 45, 46, 47, 48, 49, 50, 52, 56 |
| wacht `trek` | 23 t/m 60 | 70845f61-a0bd-49aa-a57d-0a0cba64a734 | 10, 12, 13, 15, 16, 18, 34, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46 t/m 52, 56, 62, 70, 78, 82, 84, 85, 86, 87, 88 t/m 100, 104, 108 |
| wacht `trek` | 61 | het eerste beeld van `vecht/steek` | - |

De basisbeelden: caracal 5cc55f3b-906e-49fe-90b1-be3b9251dde4, paal ffffd4e3-4623-49a9-8deb-5eb9981a2804, wacht met ketting
85a27864-3749-4ed1-9f08-ca10f6026c7c, wijzend 1ad1eb18-46c6-4517-9fe5-590300b708b9, grijpend 07911e57-a063-453f-ac32-f26f6bb991c1.
