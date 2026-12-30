# Het draagscherm (`EQ`)

Naast de tas (I) een tweede leren tas met alles wat Amir draagt. Ontwerp in acht rondes met Tom, goedgekeurd op 30-12-2026. **Stand:** in het hele spel (Tom, 30-12-2026: "in het hele
spel mag het zo"): Survival, Co-op, Duel, alle levels en de sandbox (`eqAan`). **Test 121: What you wear** blijft het testlevel waar je alles al hebt (het levelveld `equip`, `eqLevel`).
Het oude houten paneel staat nog in de code (`#invuitrust`, `#invsperen`), maar is overal verborgen; de tests lezen het nog.

## Wat je ziet

- Boven: het clanschild, de naam van de clan en de **Blessing**. Die heet voorlopig naar de outfit die je draagt (`eqOutfit`: Homefinder, Plainswalker, Baobab Smoke; Tom, 30-12-2026)
  en staat voor je basiskit. Echte blessings om te vinden komen later op die plek.
- Midden: Amir op een doek met het teken van zijn clan, zoals hij er nu bij loopt: outfit, wapen, amulet en Rosa op zijn schouder. Zijn idle loopt door (`eqAmir`, `eqStap`).
  Kovu heeft alleen een staand beeld, dus daar gaat zijn bovenlijf in code zacht op en neer (`EQ.adem`).
- Links Necklace (het amulet) en een ring, rechts twee trinkets boven de tweede ring. Een vak draagt de kleur van de zeldzaamheid met een, twee of drie kralen, en het amulet zijn stand (4 / 7, Awake).
- Onder: het wapen groot en liggend. Bhubesi heeft een breed rek (Kovu met de andere stok), Mkuki een vak voor de speer op zijn rug, Mwenge een vak voor de kalebas. De tas zelf heeft ook een vak.
- Linksboven in het paneel staat het clanteken in het leer gebrand. Daar komt de headpiece, zodra er een eerste is (Tom: het vak pas laten zien als je er een hebt).

**De maat** (Tom, 30-12-2026): het hele scherm 16% kleiner dan wat past (`EQ.maat`), Amir 15% kleiner op zijn doek (`EQ.hoog`), en het paneel met Amir daarna nog 28% kleiner terwijl de tas en zijn
vakjes gelijk bleven (`EQ.paneel`, `--ez`; keuze B uit drie). De reden: Amir is niet fijn genoeg getekend om hem groot te laten zien. Bij 1080 hoog staat hij nu op 242 px, kleiner dan zijn frames.
Op een klein beeld krimpt het paneel minder, zodat de namen bij de vakken leesbaar blijven.

**Scherp.** Op het doek stond hij eerst groter dan zijn frames. Met de kleine spriteset (`KLEIN`: Chromebook-profiel, weinig geheugen of zo gekozen) was dat eerst ruim drie keer, en
dus wazig naast de scherpe raaf (Tom, 30-12-2026). Daarom krijgt hij hier altijd de grote frames: `eqGroot` haalt ze al tijdens het spelen op en kleurt ze in zijn outfit, en `vaDoek` maakt de
vuurspuwer op maat 1. Alleen de frames van zijn idle, opgehaald als het spel daar rustig voor is en pas ingekleurd als de tas opengaat; in het spel zelf blijft alles klein. Offline zijn ze er niet altijd, dan zie je de kleine.

## Buiten Test 121

- **De Gris-gris** uit de winkel zit meteen in een trinketvak en werkt, zonder dat je iets doet (`trkStand` leidt hem af van `K.amulet`). Een hogere trap werkt meteen mee, Undo haalt hem weg.
  Doe je hem af, dan ligt hij in de tas, neemt hij een plek in en werkt hij niet (`grisGrisKans`).
- **The First Knot** (The Back Streets) deelt het vak Necklace met de wards; de les met de tas is dezelfde. Is de tas nog op slot, dan is dit scherm dat ook.
- **De raaf** van Joyembe: doe je de ring om terwijl ze nog bij hem zit, dan vliegt ze van daar naar je schouder; anders zit ze er meteen.
- In Co-op toont hij de outfit die je in de lobby koos.

## Omdoen, ruilen, afdoen

- Kies iets in de tas: de vakken waar het past lichten op, en het bord zegt wat het vervangt (Swap). Klik op een vak dat oplicht en het zit daar. Zijn twee ringvakken vol, dan kies je er zelf een.
- Kies een vak: wat er in de tas bij past licht op, de rest dooft. Take off legt het terug in de tas en houdt het gekozen, dus nog een klik doet het weer om; is de tas vol, dan zegt het bord dat.
- Een wapenrek met meer erin (Kovu en de stok, twee speren op de rug): nog een klik toont de volgende.
- Omdoen voelt: het vak veert op, er loopt goud licht over Amir, en Rosa vliegt aan en landt, of vliegt weg (`eqVlucht`). Het geluid is gemaakt in code (`eqKlank`: kralen, metaal, leer) en nog niet door een mens beoordeeld.

## De code

| wat | waar |
|---|---|
| maten, clans, houdingen, vlucht | `EQ` |
| de vakken (de tas, het amulet en de ringen zijn die van `INV_UITRUST`) | `EQ_VAK`, wat waar past: `eqSoort`, `eqVakken` |
| het paneel, een keer per clan, getekend op 960 x 1020 en verkleind met `--ez` (`EQ.paneel`) | `eqBouw`, `eqToon`, CSS vanaf `#inveq` |
| trinkets: `buit_trinkets` `{ tas, aan }`, nu alleen de Gris-gris, die werkt zolang je hem draagt | `TRINKET`, `trkOmdoen`, `trkAf`, `grisGrisKans` |
| wat het level je geeft: `{ tas, wards, trinkets, spul, kalebas }` | `level.equip`, `eqStart` |
| beelden | `design/worn_ui/` (leer, doeken, schilden en tekens, gemaakt uit bestaande beelden van het spel) |
| test in Survival en gewone levels (The Back Streets: `tools/invles_test.js`) | `node tools/equip_overal_test.js [speer, stok, vuur of levels] [uitmap] [breed hoog] [klein]` |
| test in Test 121, met beelden van elke stand | `node tools/equip_test.js [speer, stok of vuur] [uitmap] [breed hoog] [klein]` |

De drie clans: kies aan het begin Spear, Sticks of Torch. In dit level telt een Nightfang voor de Serpent Ward en doet een schorpioen je niets met de Scorpion Ward om.

## Later

Rosa die af en toe beweegt in dit scherm (Tom vindt dat super cool), gevonden blessings en de headpiece.
