# Het Chromebook-profiel (`CB`)

Op verzoek van de opdrachtgever (12-12-2026). Aanleiding: een HP Chromebook x360 14b-cb0960nd (Intel Pentium Silver,
4 GB werkgeheugen dat hij deelt met de Intel UHD, 64 GB eMMC) speelt het spel niet lekker. ChromeOS, Chrome en de
videochip delen die 4 GB, en voor het spel blijft ruim 1 GB over.

## Wat de speler ziet

- Op het welkomstscherm (`menuRol`), onder Tester, het vinkje **I'm playing on a Chromebook or basic laptop** (`rolcbvink`). Het staat
  er zoals het nu geladen is (`CB_AAN`). De keuze telt bij Start of Enter (tester of designer): is hij anders dan wat
  geladen is, dan herlaadt de pagina een keer, met de rol al bewaard, zodat hij meteen in het hoofdmenu uitkomt.
- Onder Settings, Picture de keuze **Graphics** (`gfxZet`, `gfxNu`): Light zet dit profiel aan, Sharp en Automatic niet. In het menu herlaadt een andere
  keuze meteen, midden in een potje gaat hij in bij de volgende start. De losse rij **Simple graphics** (`cbmode`) staat bij de designer onder Technical.
- Na een traag potje vraagt het hoofdmenu een keer per apparaat: "The game ran slowly. Switch to simpler graphics?" (`TRAAG`, `traagMeet`,
  `traagVraagStap`, `#traagvraag`): minstens een minuut gespeeld en minstens de helft van de tijd onder 38 beelden per seconde. Test: `tools/traag_test.js`.
- De namen (31-12-2026, met Tom): de tekst noemt de computer en wat je inlevert. "Smooth mode" viel af, want soepel wil iedereen.

## Wanneer het aan staat

`CB_AAN = cbKeuze() ?? cbCros()`: de eigen keuze (`localStorage` `amir.chromebook`, `'1'` of `'0'`), en zonder keuze aan
als de user agent `CrOS` zegt. De spriteset wordt bij het openen gekozen (`BEELD`), daarom herlaadt een andere keuze.

## Wat het doet

| wat | waar |
| --- | --- |
| de kleine spriteset, ook als Beeld op Scherp staat | `BEELD` |
| altijd Soepel: 1x, het goedkope schaalfilter, minder weerdeeltjes | `dprCap`, `beeldSoepel` |
| het doek op 75% van de schermmaat, de browser rekt het uit (de HTML erboven, de actiebalk en de levens, blijft scherp); bij de designer onder Technical de rij **Simple graphics resolution** (75% of 100%, meteen, alleen te zien met het profiel aan, `localStorage` `amir.cbSchaal`) | `CB.schaal`, `cbSchaal`, `dprCap`, `cbres` |
| planten stil, zonder windsheets (die houden 25 tot 75 MB per sheet vast); niet laden, niet warm bakken | `vegwTeken`, `vegwLaadLevel`, `voetDecorLaadLevel`, het warmbakken bij de laadpoort |
| de koereiger: de kleine vellen, de tak veert niet en er vallen geen blaadjes | `koeLaad`, `koeStap` |
| eerder druk: vanaf 7 vijanden in beeld in plaats van 12 | `CB.drukVanaf`, `drukteStap` |
| hooguit 5 lijken in beeld in plaats van 8 | `CB.lijkMax`, `lijkPlafondStap` |
| het water lichter: hooguit 12 glinsters per vlak, een natte zoom in plaats van drie, geen golfslag langs de oever (een lijn per stukje oever), geen lichtpuntje op de steentjes, geen derde rimpellaag op een rivier; het stroomt en rimpelt verder net zo (Ishmul: rivier, fontein, Water Court) | `WATER_CB`, `waterVul`, `waterRand`, `waterOeverOnder` |
| de witte stad (Ishmul, The Caravan, The Heist, Stad 17 tot 20) niet meer zelf omkleuren maar van schijf halen; dat geldt voor iedereen, maar was nodig voor de Chromebook (zie "De tint van een level" in `notities/stad.md`) | `tintHaal`, `tools/tint_bak.py` |
| de vuurspuwer (Torch): zijn beelden op 60% van hun maat, de straal op 70% van wat het scherm vraagt; zie "Licht houden" in `notities/vuurspuwer.md` | `VA_K`, `vfCelMaat` |
| de finisher van Mwenge (de brandende bandiet): eigen beelden op 55%, het vuur 20 keer per seconde opgebouwd, minder rook en asvlokken; zie "Vloeiend" in `notities/brandende-bandiet.md` | `BRB_LICHT`, `BRB_VAART`, `finLagen` |
| elk los 2D-doek (wat het spel een keer bakt) in het werkgeheugen in plaats van op de videochip, ook zonder profiel bij 4 GB of minder; zie "Weg na een herstart van de chip" hieronder | `DOEK_CPU`, `tools/gpu_crash_test.js` |

In Test 102 laadt het spel met het profiel aan alleen de stille plaatjes (6), zonder profiel 14 windsheets.

## Meten

Elke regel van de tester-log krijgt `chromebook` (stond het profiel aan), `resolutie` (0,75 of 1, alleen met het profiel aan), `geheugen` (`navigator.deviceMemory`, door Chrome
afgerond, hooguit 8) en `kernen` (`navigator.hardwareConcurrency`). De aanmelding krijgt de keuze van dat moment, ook als
hij nog moet herladen. Of de Sheet nieuwe velden als kolom opneemt, hangt af van het Apps Script.

Sinds 13-12-2026 krijgt elke poging ook (in de kolom extra, alleen als er iets te melden is):

- `stil`: vastlopers, een gat van een halve seconde of meer tussen twee beelden terwijl het tabblad in beeld bleef
  (`n` hoe vaak, `max` de langste in ms). De fps telt zulke gaten niet mee, dus een tab die seconden hing zag je daar niet.
  `l` geeft per vastloper (hooguit 6, de langste) `t` de seconde in de poging, `ms` de duur, `f` de fase (`tlogFase`:
  `wc` in de Water Court, `kv-<fase>` of `alarm` bij de karavaan, `winkel`, `r<ronde>` in Co-op, anders `straat`) en `v`
  het aantal levende vijanden.
- `ping`: in Multiplayer de ping van deze poging in ms (`gem`, `max`), ruw per meting (`pvpPingIn`).
  Sinds de avond van 13-12 ook `l`: de pieken van een seconde of meer (`PVP_PIEK`, hooguit 6, de langste blijven, `pvpPiekNoteer`),
  elk met `t` (de seconde in de poging), `ms`, `f` (de fase, zoals bij `stil`), `k` (het kanaal heen en terug: `s` het
  snelle, `b` het betrouwbare van PeerJS, dus `ss` is allebei snel), `bb` (de kilobytes die op dat moment in het
  betrouwbare datakanaal klaarstonden) en `bq` (de berichten in de wachtrij van PeerJS). Een piek met een volle `bb` of
  `bq` is de verbinding die zich ophoopt (het snelle kanaal deelt hem met het betrouwbare), een piek met lege rijen en
  zonder `stil` is de lijn zelf, bijvoorbeeld de wifi.
- `route`: de weg naar elke andere speler (`lan`, `net`, `turn` of `relay`, met `-traag` als het snelle kanaal dicht is).

Aanleiding: Rosa speelde op 13-12 als gast op haar Chromebook (profiel aan) Co-op op Ishmul met een ping van 6000 tot
10.000 ms. De log gaf fps 31 gemiddeld en 8 op zijn slechtst, maar niet of de ping van een hangende tab kwam of van het
netwerk. Met deze drie velden is dat de volgende keer te zien: een hoge `ping` met een lange `stil` is het apparaat, een
hoge `ping` met `turn`, `relay` of `-traag` en zonder `stil` is de lijn.

**De resolutie op 75% (13-12-2026).** Gemeten met `tools/drukte_meet.js` op 1536x695 en 1152x521 (Chromium zonder grafische
kaart, dus het verschil valt hier groter uit dan op een echte chip), tijd per beeld met de drukte op auto:

| vijanden | 100% | 75% |
| --- | --- | --- |
| 0 | 21 ms | 13 ms |
| 10 | 26 ms | 16 ms |
| 20 | 23 ms | 14 ms |
| 40 | 25 ms | 17 ms |

De schaduwen van de vijanden helemaal uit (Crowd op Always) leverde daarbovenop hooguit 3 ms bij een paar vijanden en bij
geen vijanden niets: het profiel zet ze vanaf 7 vijanden al uit. Daarom niet gedaan; kan alsnog als de log na de 75%
nog vastlopers laat zien.

## Brave en de 4 GB (`BEELD_BRAVE`)

Zonder eigen keuze (Settings, Picture, Graphics op Automatic) kiest `beeldAuto` de kleine set bij 4 GB of minder. Brave meldt met opzet een
willekeurige waarde van 4 tot het echte geheugen en nooit minder dan 4, dus daar zegt een 4 niets. Op een groot scherm rekt de
kleine set zichtbaar op (Tom, 31-12-2026: Amir en de gids korrelig). Daarom krijgt Brave bij een gemelde 4 op een scherm van
minstens `breed` (1600) echte pixels de grote set. Andere browsers en kleinere schermen houden de kleine.

Het vangnet voor een toestel dat echt licht is (`beeldGok`, alleen als er zo gegokt is) zet `amir.beeldterug`, en dan kiest Automatic
`dagen` (30) dagen de kleine set:

- de pagina liep vast: het merkteken `amir.beeldbezig` (sessionStorage) staat er na het herladen nog, want `pagehide` kwam niet;
- Automatisch zakte naar Soepel (`perfTick`, `autoSoepel`): de kleine set geldt vanaf de volgende start;
- een herstart van de videochip telt ook (`chipEerder`).

Een eigen keuze (`amir.beeld`) gaat altijd voor en wordt hier nooit veranderd. Gemeten in The Raid op 1920x1080: de grote set kost
zo'n 0,3 tot 0,4 GB meer dan de kleine; met een grens van 2,6 GB voor de hele browser liep hij door, met 2,0 GB viel de pagina bij
allebei de sets om. De knop `pzbeeld` (`beeldModus`) gaat over de resolutie en staat als Resolution bij de designer onder Technical;
spelers zetten hem met Graphics. Nakijken: `tools/beeldkeuze_test.js`.

## Weg na een herstart van de chip (`DOEK_CPU`)

Aanleiding (13-12-2026): nadat de witte stad van schijf kwam zag de Chromebook-speler de huizen weer, maar de deuren,
Duka, de bar, de slangen en de kar niet. Oorzaak: loopt het geheugen van de videochip vol, dan start Chrome zijn grafische
kant opnieuw. Het speelveld (`#c`) krijgt dan `contextlost` en `contextrestored` en tekent gewoon verder, en een plaatje
van schijf pakt de browser zelf opnieuw uit, maar elk doek dat het spel een keer gebakken heeft (`stadBak`,
`stadDeurWarm`, de silhouetten, de kleuren van de vijanden, de filterkopieen) stond op de chip en komt leeg terug. Het spel
tekent het nooit opnieuw, dus het blijft weg tot de pagina herlaadt. Daarom hielp het vooraf bakken van de witte stad:
die platen zijn sindsdien gewone plaatjes.

Nagebootst met `xvfb-run -a node tools/gpu_crash_test.js` (laat de grafische kant crashen met
`Browser.crashGpuProcess`): zonder de maatregel zijn in Ishmul na de crash de huizen, deuren en mensen weg, alleen de
palmen, de potten en Amir staan er nog. Met de maatregel is het beeld na de crash gelijk aan ervoor.

De maatregel: met het profiel aan, of bij `navigator.deviceMemory` van 4 of minder, krijgt elk 2D-doek dat niet in de
pagina staat `willReadFrequently: true` (een omhulsel om `getContext`, vlak na `CB_AAN`). Chrome houdt zo'n doek in het
werkgeheugen, en dat raakt een herstart van de chip niet. Het spaart bovendien geheugen op de chip, dus de herstart komt
minder vaak. Het speelveld en de doeken in de pagina (knoppen, winkel) blijven op de chip.

**Ook op een sterk toestel (27-12-2026, `CHIP`, `chipWeg`).** Een tester op een MacBook (8 GB of meer, geen profiel) kreeg in The
Raid, ronde 21, hetzelfde beeld: levensbalken, vlammen en losse platen, verder kale lucht. De log had vlak ervoor vijf vastlopers
van 0,5 tot 1 s en een lage fps, na herladen weer 50. `gpu_crash_test.js MP_RAID_LEVEL --uit` geeft hetzelfde beeld. Nu:

- `contextrestored` op het speelveld roept `chipWeg`. Staan de doeken niet in het werkgeheugen, dan komt `#beeldweg`: een rode knop
  om te herladen, met een eigen tekst voor een gast (daarna Rejoin Co-op), de host (het stopt voor iedereen) en alleen.
  Niet vanzelf, want de host kan niet terug in zijn potje.
- Het toestel onthoudt het `CHIP.dagen` (30) dagen in `localStorage` (`amir.chipherstart`) en heeft dan `DOEK_CPU` aan (`chipEerder`):
  een volgende herstart wist niets meer.
- De tester-log krijgt het in `beeld`: `grafische kant herstart`, met `gebakken beeld weg` of `doeken bewaard`.
- De beelden van de vuurspuwer (`va.doek`, en zijn bewaarde vlammen in `va.vlam`) gaan na een herstart altijd weg en komen vanzelf opnieuw uit de vellen (`vaHerbak`), ook met `doeken bewaard`:
  bij een tester was het lijf van zijn teamgenoot weg en de vlam niet (27-12-2026). Waren er echt lege bij, dan meldt de tester-log `Torch N leeg`.
  De oorzaak is niet nagebootst: een herstart in de proef gaf geen lege beelden.
- Niet meteen voor iedereen aan: wat doeken in het werkgeheugen een snelle videochip met een groot scherm kosten is niet gemeten.
- Waarom het geheugen van de chip volliep is niet uitgezocht. De tester speelde al zo'n anderhalf uur, op drie kaarten.

Test: `xvfb-run -a node tools/gpu_crash_test.js MP_RAID_LEVEL --uit --herlaad`.

## Uitgezoomd tot F5 (`BEELDWACHT`)

Aanleiding (20-12-2026): op de Chromebook stond het beeld soms ineens heel ver uitgezoomd, het laatst in Ishmul, en na
een of een paar keer F5 was het weer goed. Browserzoom en het Formaat-schuifje overleven F5, dus die vallen af; het is
een stand die tijdens het spelen scheef komt te staan. Niet nagebootst: Ishmul (Co-op, Stad 18, Stad 20) met het
profiel aan gaf geen tekenlaag die bleef hangen, en de GPU-crash (`tools/gpu_crash_test.js MP_ISHMUL_LEVEL`) herstelt
met het profiel aan en uit op de goede schaal.

Twee kandidaten bewaakt `beeldWacht` (aan het begin van `safeLoop`): een `ctx.save()` zonder restore (dan zet de lus de
basisschaal niet terug, want `if (ctxDiepte === 0)`, en blijft een zoom van dat ene beeld staan), elk beeld; en elke
30 beelden of het doek nog past bij W, H, DPR en `dprCap()` (een gemiste resize, een andere resolutie na een herstart van
de chip of na slaap; terug in beeld meet hij meteen). Hij herstelt het direct (`tekenHerstel`, `resize`) en het eerste
geval per soort gaat met het level mee in de testerlog, in het veld `beeld` (`beeldWachtVast`, via `tlogVast`).
Staat daar iets, dan weten we waar het vandaan komt; staat er niets en blijft het gebeuren, dan is het iets anders.

## Open

- Num Lock bestaat niet op een Chromebook, maar auto-run zit ook op N (Shift+N sprintend), dus dat werkt.
- In tabletstand meldt de x360 een grove aanwijzer en krijgt hij de aanraakindeling.
- Of dit genoeg is, zien we pas aan de fps en het geheugen in de Sheet.

Vervolg (13-12, middag): op The Caravan liep de gast (Rosa, 75%) niet vast, de host (de designer, grote spriteset, 4 GB)
twee keer per potje tot een seconde, en de pingpieken van allebei vielen daarmee samen. Nagespeeld op de server kwam er
geen vastloper boven 0,5 s, wel eenmalige pieken: het eerste beeld van het aquaduct in de verte (drie platen per pixel
omgekleurd, nu vooraf in `warmBouw` via `aquaductVerteBak`), de silhouetschaduwen bij het eerste alarm (`amirSilhouet`,
`PERS_BAK.perBeeld`) en de outfit van een teamgenoot (`mkLap`). Een tweede vermoeden is geheugen: de host gebruikt met
de grote set zo'n 2,9 GB, de Chromebook 1,6 GB. De fase in `stil.l` moet uitwijzen welke het is.

Vervolg (13-12, avond): The Heist, Rosa als gast, route `lan`. De ping was bij allebei gemiddeld zo'n 1200 ms, met pieken
van 15 s (Rosa) en 11 s (host), terwijl geen enkele vastloper langer dan 0,8 s duurde. De pieken komen dus niet van een
hangende tab en ook niet van de route, maar van de lijn als geheel. Vermoeden: het betrouwbare kanaal hoopt zich op en het
snelle kanaal wacht erachter, of de wifi van de Chromebook hapert. Daarom kreeg `ping` de pieken met kanaal en wachtrij
(`ping.l`, zie boven). De vastlopers bij de host vielen in de fase `winkel`: het laden van de winkelkamer, en zolang die
plaatjes niet binnen zijn krijgt de speler het oude winkelscherm (`wkkKan`, `wkkLaatStap`).

Vervolg (13-12, laat): het oude winkelscherm was weg, maar in de winkelkamer ontbraken plaatjes ("Er ontbreekt een
plaatje"). De plaatjes van de kamer zelf (bordjes, labels, knoppen, de artikelen) kwamen pas bij het openen; nu laden ze
mee met het level (`wkkVoorLaad`, zie `notities/laadpoort.md`).

Vervolg (28-12, avond): twee potjes op The Broken Tower, Rosa als gast, route `lan`, elke pingpiek met lege rijen. Haar fps ging van 45
in de eerste rondes naar 19 tot 24 vanaf ronde 14, en haar ping liep mee op (50 naar 166 ms). De lange vastlopers (5,2 s, bijna 7 s en ruim 11 s)
vielen in de winkel, The Dye Court en bij een rondewissel, zonder vijanden; de host hing nooit en zag twee ervan als pingpiek van 5 s. Op Ishmul en The Raid
zakte ze eerder net zo, dus het is niet deze map. Of het geheugen volloopt was niet te zien: daarom de lagmeting (`LAGM`, `notities/testerlog.md`).
