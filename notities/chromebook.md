# Het Chromebook-profiel (`CB`)

Op verzoek van de opdrachtgever (12-12-2026). Aanleiding: een HP Chromebook x360 14b-cb0960nd (Intel Pentium Silver,
4 GB werkgeheugen dat hij deelt met de Intel UHD, 64 GB eMMC) speelt het spel niet lekker. ChromeOS, Chrome en de
videochip delen die 4 GB, en voor het spel blijft ruim 1 GB over.

## Wat de speler ziet

- Op het welkomstscherm (`menuRol`), onder Tester, het vinkje **I'm playing on a Chromebook** (`rolcbvink`). Het staat
  er zoals het nu geladen is (`CB_AAN`). De keuze telt bij Start of Enter (tester of designer): is hij anders dan wat
  geladen is, dan herlaadt de pagina een keer, met de rol al bewaard, zodat hij meteen in het hoofdmenu uitkomt.
- Onder Settings de rij **Chromebook** (`cbmode`), On en Off; een andere keuze herlaadt meteen.

## Wanneer het aan staat

`CB_AAN = cbKeuze() ?? cbCros()`: de eigen keuze (`localStorage` `amir.chromebook`, `'1'` of `'0'`), en zonder keuze aan
als de user agent `CrOS` zegt. De spriteset wordt bij het openen gekozen (`BEELD`), daarom herlaadt een andere keuze.

## Wat het doet

| wat | waar |
| --- | --- |
| de kleine spriteset, ook als Beeld op Scherp staat | `BEELD` |
| altijd Soepel: 1x, het goedkope schaalfilter, minder weerdeeltjes | `dprCap`, `beeldSoepel` |
| planten stil, zonder windsheets (die houden 25 tot 75 MB per sheet vast); niet laden, niet warm bakken | `vegwTeken`, `vegwLaadLevel`, `voetDecorLaadLevel`, het warmbakken bij de laadpoort |
| eerder druk: vanaf 7 vijanden in beeld in plaats van 12 | `CB.drukVanaf`, `drukteStap` |
| hooguit 5 lijken in beeld in plaats van 8 | `CB.lijkMax`, `lijkPlafondStap` |

In Test 102 laadt het spel met het profiel aan alleen de stille plaatjes (6), zonder profiel 14 windsheets.

## Meten

Elke regel van de tester-log krijgt `chromebook` (stond het profiel aan), `geheugen` (`navigator.deviceMemory`, door Chrome
afgerond, hooguit 8) en `kernen` (`navigator.hardwareConcurrency`). De aanmelding krijgt de keuze van dat moment, ook als
hij nog moet herladen. Of de Sheet nieuwe velden als kolom opneemt, hangt af van het Apps Script.

Sinds 13-12-2026 krijgt elke poging ook (in de kolom extra, alleen als er iets te melden is):

- `stil`: vastlopers, een gat van een halve seconde of meer tussen twee beelden terwijl het tabblad in beeld bleef
  (`n` hoe vaak, `max` de langste in ms). De fps telt zulke gaten niet mee, dus een tab die seconden hing zag je daar niet.
- `ping`: in Multiplayer de ping van deze poging in ms (`gem`, `max`), ruw per meting (`pvpPingIn`).
- `route`: de weg naar elke andere speler (`lan`, `net`, `turn` of `relay`, met `-traag` als het snelle kanaal dicht is).

Aanleiding: Rosa speelde op 13-12 als gast op haar Chromebook (profiel aan) Co-op op Ishmul met een ping van 6000 tot
10.000 ms. De log gaf fps 31 gemiddeld en 8 op zijn slechtst, maar niet of de ping van een hangende tab kwam of van het
netwerk. Met deze drie velden is dat de volgende keer te zien: een hoge `ping` met een lange `stil` is het apparaat, een
hoge `ping` met `turn`, `relay` of `-traag` en zonder `stil` is de lijn.

## Open

- Num Lock bestaat niet op een Chromebook, maar auto-run zit ook op N (Shift+N sprintend), dus dat werkt.
- In tabletstand meldt de x360 een grove aanwijzer en krijgt hij de aanraakindeling.
- Of dit genoeg is, zien we pas aan de fps en het geheugen in de Sheet.
