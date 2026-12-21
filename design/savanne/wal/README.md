# De dorpsmuur van The Raid (Co-op Survival, savanne)

Een dikke wal van leem in vol zijaanzicht, met een poort waar de bandieten (van rechts) op stuiten en een doorgang
naar het dorp (links). Hij staat dwars over de vloer tot aan de voorrand, zodat je er niet voorlangs kunt. Bovenop
loop je en vecht je; aan de dorpskant gaat er een trap van leem de diepte in naar boven, aan de buitenkant staat een
oude kar met kisten waar je in drie sprongen op klimt. Achter de wal loopt de dorpsmuur verder.

Vastgelegd met Tom (2-12-2026):
- **Heel en rond, niet vervallen.** Het leem van de koepelhut, afgeronde vormen, een kap van donkere aangestampte
  aarde. Geen afgebrokkelde hoeken, geen puin, geen pijlen of schroeiplekken.
- **Trap, wal en achtermuur zijn hetzelfde leem**, zodat het een bouwwerk is.
- **Het loopvlak ligt 1,9 Amir boven de looplijn**, zodat de kar ervoor in drie sprongen werkt.
- **Kar en achtermuur zijn losse voorwerpen**: elk een eigen plaatje, in het spel te verplaatsen.
- **Alleen de poort raakt beschadigd**; de muur is in alle standen dezelfde.
- Geen balk boven de poort, geen stelling, geen doorntakken.

Nagekeken: `bron/proef_in_spel.jpg` (alles samen met Amir op elk loopvlak) en `bron/proef_standen.jpg` (de vijf
standen van de poort).

Alles op 259 px per Amir.

## De wal: vijf standen en twee schaduwlagen op een kader

Alle **1053 x 745**, zodat je ze zonder verschuiven wisselt en de schaduw op zijn plek blijft.

| bestand | wat |
| --- | --- |
| `wal_heel.png` | poort dicht en heel |
| `wal_schade1.png` | een gat midden in de planken, je ziet de gang erachter |
| `wal_schade2.png` | twee planken weg, de dwarslatten hangen er nog |
| `wal_schade3.png` | alleen de onderste lat, een plank en twee stompen |
| `wal_kapot.png` | lage stompen, de doorgang open |
| `wal_schaduw.png` | de slagschaduw die de wal naar rechtsachter werpt (zon linksboven) |
| `wal_grondschaduw.png` | de schaduw op de vloer langs de voet |
| `wal_gang.png` | de tunnelgang: wat je ziet als de voorkant vervaagt |
| `wal_gang_venster.png` | het venster in de voorkant dat vervaagt (alleen alfa) |

### Lijnen (in het kader)

- **Looplijn: y = 669.** Zet het kader met deze rij op de looplijn van het level, niet met zijn onderkant.
- **Voorrand: y = 719.** De voet loopt 50 px onder de looplijn door, tot waar de vloer ophoudt.
- **Loopvlak bovenop: y = 177**, in de bovenrand van de donkere kap: 1,9 Amir boven de looplijn. Het loopt van de
  bovenkant van de trap (x 255) tot de borstwering.
- **Borstwering:** x 662 tot 863, bovenkant y 169 (een fractie hoger dan het loopvlak, je stapt er gewoon op). De drie
  staken erin komen tot y 63; ze zijn decor en staan voor de personages (in het spel tekent `raidStaken` dat stuk, x 662 tot 863 en y 40 tot 170, na de personages, op verzoek 2-12-2026).
- **Verhoging:** het hogere stuk muur met de balkkoppen achter het loopvlak, bovenkant y 19. Decor, geen botsing.
- **Trap:** x 44 tot 255, aan de dorpskant. Je kijkt tegen de treden aan, hij klimt van je af. De bovenste trede ligt
  zo'n 0,2 Amir onder het loopvlak. In het spel alleen decor (2-12-2026): als botsing hield hij de vijanden in de gang
  tegen. Aan de dorpskant staan de put (de loopput van de savanne iets bruiner, `put_bruin.png` uit `tools/raid_doek.py`, 14 px boven de looplijn zodat de voet achter de voeten staat, deksel op y 540; anders dan de
  echte loopput houdt hij hier geen vijanden tegen: je loopt erdoor en springt erop) en een korte springdoek tegen
  de achtermuur: de strakke luifel van Ishmul zelf (`RAID.stuk.wal.luifel`, op verzoek 3-12-2026), los aan de muur
  (`wandX` in plaats van een gevel, `level.luifelsLos`, `stadLuifelLijst`), maat 0,44 (2/3 van de oude plaat), in linnen
  (kleur `linnen` in `luifelStrak.kleuren`, dezelfde omkleuring als vroeger `tools/raid_doek.py`), en hij werkt net zo:
  de kuil, de trampoline (`ritme`), omlaag erdoorheen. Van de put op de doek, van de doek op de kap van de achtermuur, dan op de
  bovenste trede (y 232) en de wal. Zolang de poort staat en je aan de dorpskant bij de muur staat, wijst een crème pijl omlaag aan waar je landt, en schuift
  mee (`RAID_PIJL`, op verzoek 21-12-2026): op de grond of de put boven de doek, op de doek boven de kap (de plaat met
  `kap: true`, `raidPijlKap`). Hij ademt: zacht feller en een paar pixels op, geen harde knipper, in de kleuren van het
  praatteken. Twee keer via de doek op de kap (een stuit op de doek en binnen 3 s op de kap staan) en hij blijft weg, per
  potje (`raidPijlReset` in `raidReset`); elke speler telt voor zichzelf. Op die achtermuur ligt een kap van dezelfde donkere aarde als op
  de wal (`achtermuur_kap.png`, uit `wal_heel.png` met `tools/raid_kap.py`), met een vlakke bovenkant op y 245: daar loop je. De rechter achtermuur (aan de kant van het kamp) heeft dezelfde kap, maar
  daar loop je niet: muur en kap staan samen in de nevel van de avond, alsof ze verder weg staan, met een lichte gradient
  naar het verre eind (`achtermuur_ver.png`, ook uit `tools/raid_kap.py`).
- **Doorgang links:** x 250 tot 323, boog tot y 370 (1,15 Amir hoog).
- **Poort rechts:** planken van x 761 tot 874, boog tot y 394 (1,06 Amir hoog). De botsing van de poort hoort op de
  rechterrand van de wal (x 881).
- **De gang** loopt binnendoor van x 323 tot 761 (1,7 Amir), op de looplijn.
- **De wal zelf:** x 44 tot 881 (3,2 Amir met de trap).

## De tunnelgang: `wal_gang.png` en `wal_gang_venster.png`

Staat er iemand in de gang, dan vervaagt een venster in de voorkant van de wal en kijk je de gang in, zoals bij de
holle stam. Ook met de poort dicht is de gang begaanbaar, tot de binnenkant van de planken (x 761, `gang.binnen`): alleen
de poort zelf is dan een blok, en niemand slaat erdoorheen (`raidDoorPoort`, in `steekOver` en `hitBy`). Heeft een spion
de poort van binnenuit gesaboteerd, dan blijft de gang zichtbaar (`gangGezien`, op verzoek 4-12-2026). De rest van de wal (trap, kap, verhoging, staken) blijft gewoon staan.

- **De gang:** x 262 tot 872, **vloer y = 717** (de looplijn in het spel, `grond: 719`; de plint en vloerstrook zijn op verzoek 48 px omlaag geschoven, 2-12-2026, anders zweefden ze op kniehoogte), **plafond y = 327** (1,32 Amir), ronde hoeken bovenin.
  Binnen de achterwand van leem, daglicht dat door de doorgang van links naar binnen valt, een vloer van
  aangestampte aarde en vijf balken in het plafond. Om de gang heen de doorsnede van de muur, donkerder.
- **Het venster:** `wal_gang_venster.png` zegt per pixel hoeveel van de voorkant weg mag (de gang plus de dikte van de
  muur eromheen, met een zachte rand). Teken de wal met zijn alfa maal `1 - f * venster`, met `f` van 0 naar zo'n 0,7
  als er iemand in de gang staat: een vleugje voorkant blijft, zodat je de poort nog ziet.
- Nagekeken: `bron/proef_gang.jpg`.

## De kar: `kar.png` en `kar_schaduw.png`

Een losse oude handkar met twee kisten, zakken en een mand. Zet hem waar je wilt; in de proef staat hij met zijn
linkerkant op x 780 van het walkader, zodat de kisten half achter de poort staan.

- Maat **521 x 355**. **Grondlijn: y = 354** (de onderste rij), zet die 4 px onder de looplijn.
- **Bovenop de kisten: y = 1**, x 24 tot 216 (1,36 Amir boven de grond).
- **Karbodem: y = 170**, x 2 tot 398 (0,71 Amir). Rechts van de kisten (x 216 tot 398) is hij vrij om op te staan.
- `kar_schaduw.png` (581 x 385) is zijn schaduw op de vloer: teken hem eerst, 40 px links van de kar en met dezelfde
  bovenkant.

De sprongen naar boven: vloer, karbodem (0,71), kisten (+0,65), borstwering en loopvlak (+0,57). Amir haalt 0,8.

## De achtermuur: `achtermuur.png`

Een los stuk dorpsmuur in hetzelfde leem als de wal, iets rustiger omdat hij verder weg staat.

- Maat **521 x 445**, **voet: y = 444** op de looplijn, bovenkant rond y 10 (1,68 Amir hoog), golvend.
- Links een rond eind, rechts recht: die kant verdwijnt achter de wal. Gespiegeld is het het stuk voor de andere kant.
- In de proef staat het linkerstuk met zijn rechterkant 70 px in de wal (x 114 van het walkader) en het rechterstuk
  gespiegeld vanaf x 811.

## Volgorde van tekenen (voorstel)

1. `achtermuur.png` (links, en gespiegeld rechts)
2. `kar_schaduw.png`, dan `kar.png`
3. `wal_schaduw.png`, **alleen op wat er al staat**: laat hem in het spel vallen op de achtermuur en de kar (met
   `source-atop` op een laag met die twee), niet op de lucht. Zo klopt de schaduw waar je de kar ook neerzet.
4. `wal_grondschaduw.png` op de vloer
5. `wal_gang.png`
6. de personages
7. `wal_<stand>.png`, met het venster vervaagd als er iemand in de gang staat (zie de tunnelgang).

`amir-king-of-africa.html` is niet aangeraakt. Daarna `python3 tools/gen-offline-manifest.py`.

## Grok en het script

Alles in Toms Grok, witte achtergrond. Draai het script vanuit deze map: `python3 bron/wal_knip.py .`

De weg ernaartoe: de ronde wal 5fc97d6b, de trap ernaast 6b9ad64d, de verhoging erachter 4f2406a7, trap en
verhoging in hetzelfde leem ebe6e91d, de kar ervoor f562cd32, en het geheel lager, met de doorlopende muur
**d5fcb4e0**. Dat laatste beeld is de bron van de wal.

- `bron/wal_grok_d5fcb4e0.jpg`: het hele beeld op volle grootte (1936 x 1024).
- `bron/kar_grok_f562cd32.jpg`: de kar op volle grootte.
- `bron/wal_knip.py` doet, in volgorde: de pijlen en de schroeiplek weg (leem van ernaast eroverheen), de wal los van
  het wit, de bleke muur en de kar, het licht (warm linksboven, donkerder naar de voet en de bandietenkant), de
  schadestanden van de poort, de schaduwlagen, schalen naar 259 px per Amir, de achtermuur uit het leem van de wal,
  de kar (de kisten 65 px lager, zodat de sprongen kloppen) en de tunnelgang met zijn venster.
- **Gerekend, geen Grok:** de schadestanden (maskers met een gezaagde rand, de gang erachter), de schaduwen, het
  licht, de achtermuur, de tunnelgang en de verlaging van de kisten.
- Wat niet werkte bij Grok: de poort in de zijkant (kwam op de voorkant), een halve poort, en een edit op een edit
  bleef soms hangen (de wal werd maar een klein stukje lager, en Grok schilderde de hele wal elke keer opnieuw).
