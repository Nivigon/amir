# Water

Het plan voor water en regen per uitzicht (regenwoud eerst, in stappen) staat in `notities/water-plan.md`.

Een materiaal voor al het water: `WATER` in de kop `// ---- water: één materiaal voor plas, poel, rivier, waterval en bron ----`.
Proefstuk: **Test 67: Water** (geen vijanden, `vredig: true`). De oude poel (`POOL`, het veld `water`, een plaat met het
water erin geschilderd) staat er nog los naast en is nog niet overgezet.

## Het idee

Elke vorm water gebruikt dezelfde lagen, en alleen de vorm en de stroming verschillen. Zo past een nieuwe vorm vanzelf
bij de rest. Er zijn geen plaatjes: alles wordt getekend.

1. **Lijf**: een verloop van de verre kant (de horizonkleur van het uitzicht erin, `WATER.lucht`) naar de diepte vooraan.
2. **Rimpels**: twee naadloze texturen (`waterTextuur`, licht en donker), eenmaal getekend en daarna alleen verschoven, elk
   een andere kant op. Bij stromend water schuiven ze mee met de stroming.
3. **Glinsters**: vaste plekjes die flonkeren (`WATER.glinster`), vooraan iets groter.
4. **Rand**: een natte donkere rand om de oever, een schaduwrand onder de verre oever, en een gebroken schuimlijn.
5. **Regen**: bij `weerNu.regen` komen er ringen op elk water (`waterRingen`).

**Kleur met het weer** (`WATER.weer`, `waterWeerKleur`, `waterWeerAan`): in een uitzicht met biome regenwoud loopt het
palet mee met het weer, van het gewone blauw (droog) naar `WATER.weer.storm`, donker grijsgroen en troebel. Hoe ver:
`weerNu.regen` keer `regen` (0,7) plus `weerNu.onweer` keer `onweer` (0,3), dus zacht mee met het weer zelf. Het
gewone palet staat bewaard in `WATER_BASIS`; de texturen (`waterTextuur`) hebben per stapje van 0,1 een eigen set.
Een level zet het uit met `waterWeer: false`; buiten het regenwoud (Ishmul, de stad, de savanne) blijft alles blauw.
In de sandbox de knop **Waterkleur: weer** onder Water (Tijd van de dag op Regenwoud, het weer op Regen of Onweer).

Het palet komt uit de oude poel (`WATER.palet`): diep, midden, ondiep, glans, schuim en nat zand. 's Nachts en in de
avond kleurt de lichtlaag het water mee, net als de rest van de wereld.

## De vormen (`wateren: [{k, x, w}]`)

| `k` | wat | diepte |
| --- | --- | --- |
| `plas` | een ondiepe platte ovaal | 0,28: je spettert, maar loopt bijna even snel |
| `poel` | een grotere kom | 1: wegzakken, trager, lager springen |
| `rivier` | een band die van achteren naar de camera stroomt en kronkelt (onder een brug recht) en vooraan over de lip van de grond langs de wand naar beneden valt. Standaard rustig: trage rimpels en een trage val (`vRustig`, `valRustig`); met `val: true` stroomt en valt hij snel, zoals in Test 67. Met `voor: true` (proef, nog in geen level) valt hij niet maar loopt hij door naar de camera tot onder uit beeld, zoals het pad van een kruispunt | 0,9 |
| `val` | een waterval van de rechterkant (`r`) van het terras op `x`: een beekje op het bovenvlak (`waterTerrasTeken`), het gordijn voor Amir langs (`waterVoorTeken`) en een kom eronder (`kom` keer `w` breed) met schuim en stuifwater | 0,6 in de kom, ondiep bij de wand zodat je het terras op komt |
| `bron` | een kom met een straal (`hoog` in Amir) en een kroon van druppels | 0,5 |
| `fontein` | decor voor de stad: een geschilderde plaat van leem met het water erin (zie hieronder) | 0 |

## Een stil meertje: `kron`, `valKort`, `stil`, `diep`

Een `rivier` met `kron` (0 tot 1, standaard 1) kronkelt minder: met 0,25 is het een meertje dat naar achteren doorloopt
met maar een beetje vorm. Met `valKort` (in Amir) zakt hij vooraan maar zo ver over de lip en loopt dan weg in het donker,
zodat het lijkt alsof er meer water staat, in plaats van langs de hele wand te vallen. Met `stil` stroomt hij niet en
beweegt ook die val niet. `diep` gaat boven de diepte van de soort (Test 101: 1, zo diep als een poel).

## De rivier die naar je toe stroomt (`stroom: true`)

`RIVIER_STROOM`, `waterStroomPlanten`, in `waterRivierTeken` en `waterVoorTeken`

Een rivier met `stroom: true` valt niet over de lip maar loopt door naar de camera, tot onder uit beeld, zoals `voor`;
alleen blijft hij voorbij de lip zo breed als de lip, recht tussen de wanden van de grond (`voor` wordt naar voren breder,
en dat botst met de rechte wand ernaast). Onder de lip (en de brug) een zachte schaduw, zodat het water eronder vandaan
komt. Op elke naad tussen water en wand staan oeverplanten voor Amir langs: donkere, onscherpe struiken en gras (de plaatjes
van de voorgrond, in het regenwoud in de kleur van de silhouetten), vast aan de rivier, zodat ze de naad afdekken waar de
camera ook staat. Hun hoogte volgt de wand onder de lip die in beeld is, zodat de brug vrij blijft. Zonder `val` heel
traag (`RIVIER_STROOM.rustig`, 6 px per s: de gewone rustige 22 voelde naar voren veel te hard), snel met `val: true`, en
met `stil: true` stroomt hij helemaal niet: een stuk stilstaand water onder de brug.

Het spiegelbeeld van Amir (`WATER_SPIEGEL`, `waterSpiegelAmir`, `amirSpiegel`): in zo'n rivier spiegelt Amir ondersteboven,
in stroken van 2 px die met de rimpels wiegen en naar beneden vervagen, binnen de vorm van het water, zodat de brug en de
oeverplanten eroverheen vallen. De schaduw (`amirSchaduw`) zet zijn frame elk beeld klaar; het water tekent eerder dan
Amir, dus het spiegelbeeld loopt een beeld achter. De waterlijn ligt `as` (0,45) van de lip onder de looplijn: onder de
brug. De speer op zijn rug spiegelt (nog) niet mee. Alleen in een rivier met `stroom` (Test 87). Proefstuk: **Test 87: Rivers** (in de reeks Test levels rainforest), een rustige en een snelle, met
brug, terwijl het weer van droog naar onweer gaat. Op verzoek van de opdrachtgever (22-11-2026), na schetsen van de val, de
ingesneden oever, de rivier van opzij, de grond ervoor en het water als strook onderin.

## De fontein (`k: 'fontein'`)

`WATER.soort.fontein`, `fonteinLaad`, `waterFonteinTeken`, `waterPlats`, `waterFonteinSlag`, `waterFonteinPlons`, `waterStraal`, `sbfontein`

Een fontein van leem voor het plein: een rond bassin, een zuil en een schaal, als plaat (`design/stad/fontein.png`, uit de
Grok-plaat `design/stad/bron/fontein.webp` met `tools/fontein_knip.py`, met de put als stijlreferentie). Het bouwwerk is
geschilderd en het water komt uit dit materiaal: het oppervlak in de opening van het bassin (de zuil wordt er daarna nog eens
overheen getekend), het water in de schaal, twee slierten die over de schaal in het bassin lopen, de straal (`waterStraal`,
gedeeld met de bron), de druppels en het geruis. Alles achter Amir, na `stadVoorTeken`. De maten staan in px van de plaat
(`binnen`, `bassin`, `zuil`, `schaal`, `over`); `amir` maakt de rand even hoog als die van de put.

- **Decor, geen water om in te lopen** (diep 0, `waterenDiep` slaat hem over): je loopt er voorlangs. De rand is een lage
  trede over de hele breedte (`waterPlats`, in `platsNear`), zoals de put, dus je loopt er ook overheen.
- **Slaan in het water**: een steek of de lage zwaai waarvan de punt bij het water komt (het bassin, of vanaf de rand de
  schaal) geeft een plons: een kroon van water die opspringt (`waterPlonzen`), spetters, twee ringen en het plonsgeluid. Het
  water houdt de speer niet tegen, en per vak komt er hooguit elke `plons` (0,3) seconde een.
- Eerst getekend in code (een ring, zuil en schaal van vlakken): dat paste niet bij de geschilderde stad, vandaar de plaat.
- **Sandbox**: onder De stad de knop **Fontein**: het plein met de fontein in het midden. Geen level heeft hem nog.

### De leeuwenfontein (`vorm: 'leeuw'`)

Een fontein met `vorm` krijgt de plaat en de maten uit `WATER.soort.fontein.vormen[vorm]`; wat daar niet staat komt van de
gewone fontein (`fonteinS`, `fonteinBeeld`). De enige vorm is `leeuw`: de muurfontein van de Waterhof (Stad 17), een hoge
leemmuur met kartels, een gekroonde leeuw die in een stenen schaal spuwt en een lange bak met een blauwe tegelrand ervoor.
Plaat: `design/stad/waterhof/leeuwfontein.png`, geknipt met `tools/waterhof_knip.py` uit de Grok-plaat in `bron/`.

- Het water in code (`waterLeeuwTeken`): de bak als vierhoek in perspectief (`bak`, de vier hoeken), de voet van de schaal er
  nog eens over (`zuil`), het water in de schaal (`schaal`, binnen `schaalKlip`), de straal uit de bek (`bek`) en aan twee
  kanten een sliert over de schaal (`over`). Geen straal omhoog (`hoog: 0`).
- Een plons en de rand als trede werken zoals bij de gewone fontein. De plaat staat in `stadImgs` (`fontein_leeuw`), zodat
  de tint van het level (Ishmul: wit) hem ook omkleurt.
- **Sandbox**: onder De stad **Lion fountain** (het plein met de leeuwenfontein) en **Aqueduct** (met het aquaduct erachter).

### De castellum (`vorm: 'castellum'`)

De watertoren van de Waterhof, sinds 06-12-2026 de bron van Stad 17 in plaats van de leeuwenfontein (die blijft als vorm
bestaan, en in de sandbox). De plaat is `design/stad/waterhof/castellum_a.png`, uit Grok (het origineel met de Grok-ID in
`bron/`): een hoge leemtoren met kantelen (3,6 Amir, `amir: 465`), een leeuwenkop bovenin, een open boog (je kijkt erdoor
naar de verte) en drie trapbekkens aan de voet, met het water erin geschilderd. Het spel tekent alleen wat beweegt
(`waterCastelTeken`, gekozen op `castel: true`): de straal uit de bek door de boog naar het bovenste bekken (`schaal`), met
schuim waar hij neerkomt, en over elke zijtrap een halfdoorzichtige sliert (`over`, van de schaal tot `trapOnder`) bovenop
de geschilderde cascade. `schaal` en `bassin` zijn ook de vakken voor een plons en de druppels (`waterFonteinVakken`,
`waterStap`), `rand` (1560) de bovenkant van het onderste bekken: een trede om op te springen. De plaat staat buiten de
tint (`tintNiet`: `fontein_castellum`), zodat de toren zijn oker houdt tegen het witte Ishmul, net als het aquaduct.

### Het groen van de Waterhof (`wh_*` in `PROPS`)

**De bomen op een aardeplek** (`wh_perk_a/b/c`, 07-12-2026): dezelfde schaduwbomen op een kleine platte plek aarde op het
bovenvlak van de straat, helemaal boven de stamvoet (niet over de rand van de grondlaag heen), als een boomspiegel, met
een dun lichtstenen randje en een donker schaduwlijntje aan de binnenkant,
samengesteld uit de segmenten van de opdrachtgever (`bron/boomperk/`: boom en aarde; de opstaande bakrand uit de zip is
geprobeerd en weggehaald, hij las als een kuip waar Amir in stond). De plek ligt achter de voeten: Amir loopt ervoor
langs. Stad 17 gebruikt ze op het middenterras (klein, naast de kraam), op het onderste terras en op het plein.

Uit dezelfde Grok-reeks (design/stad/waterhof/, originelen in `bron/`): drie dadelpalmen (`wh_palm_a` tot `c`, 2,5 tot 3,3
Amir), drie schaduwbomen (`wh_boom_a` tot `c`, 2,7 Amir, de maatstaf-acacia in stadsvorm), vijf plantenpotten (`wh_pot_a`
tot `e`), vier bougainvillea's (`wh_bougain_a` tot `d`, met `hang: true`: `y` in een prop is de bovenkant, zodat hij over een
terrasrand of van een balkon hangt) en vier stenen bekkens (`wh_bekken_a` tot `d`, nog nergens: het water van een poel ligt
op de vloer en komt niet in de opening van het bekken; de binnenkant van `bekken_a` is alvast uitgeknipt). Het wit is
weggeknipt (zacht voor de planten, strikt met een krimp voor het steen) en de franje weggehaald met `veg_ontwit` en
`rand_ontwit`. Gewone props, dus achter Amir en op de terrashoogte van hun midden; ze gaan niet door de tint. In Stad 17:
palmen en potten om de castellum op het hoge plein, een citroenboom in een pot bij Duka, bougainvillea over de twee
terrasranden en onder het balkon, schaduwbomen op de terrassen eronder en op het plein.

### Het aquaduct (`stad.aquaduct`)

Een rij bogen achter de huizen, in de nevel zoals de pleinwand: `{x, n, h, f}`, `x` de bek van de leeuw op de laatste
pijler, `n` het aantal middenstukken, `h` de hoogte van de voet (zonder: het terrein onder de bek), `f` spiegelt (de leeuw
links). Drie platen (`aq_toren`, `aq_midden`, `aq_eind`, uit dezelfde Grok-plaat): het middenstuk
loopt van het midden van de ene boog tot het midden van de volgende en herhaalt dus naadloos; het wordt afgeknipt op het
midden van de pijler van het torentje en van het eind, en die liggen eroverheen (`aquaductTeken`, maten in `AQUADUCT`). Het
water uit de bek valt door tot in de vijver eronder (water op een terras met `op`, `aquaductVijver`), zodat je ziet dat
het aquaduct de vijver voedt: `aquaductVijverTeken` tekent de straal in `waterTerrasTeken`, na het water van de vijver en
voor de brug, zodat de brug met zijn leuning er helemaal voor staat en de straal erachter in het achterste deel van de
vijver valt, met schuim op het water. Omdat de leeuw ver weg staat, loopt het water achter de brug als een kanaal in perspectief de diepte in
(`AQUADUCT.kanaal`): breed in de vijver, smal waar de straal neerkomt, zodat het als een lange aanvoer leest. De vijver zelf
heeft `achter: 14`: hij loopt zoveel (px bij s = 1) verder de diepte in, met de voorrand op dezelfde plek (`waterKomVorm`).
Het bruggetje over de vijver toont de voorkant van het dek en de balk eronder (`BRUG.vijverRij`, rijen van `galerij.png`),
zodat het niet als losse planken op het water ligt. Staat er geen vijver onder de bek, dan valt hij in een kom aan de voet van de pijler
(`AQUADUCT.kom`). De dikte is `AQUADUCT.straal` (in Amir).

Sinds de herinrichting van de Waterhof (04-12-2026) heeft het aquaduct nog een paar velden. In de wereld (de oude
manier, vlak achter de huizen): `s` de grootte, `lift` hoe ver de voet naar achteren staat (in Amir) en `nevel`. Het krijgt
de tint van het level niet (`tintNiet`): het houdt zijn oker. Maar groot leest het als een muur vlak achter de huizen, en
hoog zweeft de voet waar de daken in de verte lager liggen: het schuift met de wereld mee, niet met de verte.

Daarom staat het in Stad 17 met `verte: true` (of `{hoog, par, lift, nevel}`, standaard `AQUADUCT_VERTE`) in de verte zelf:
`aquaductVerteTeken` in `stadAchter`, na de verste rij en voor de andere twee, met een eigen parallax (`par`, tussen die
van de rijen). `hoog` is de hoogte op het scherm (deel van H), `lift` hoeveel H de voet boven de voet van de tweede rij
staat (net onder zijn daklijn, zodat de voeten achter die huizen wegvallen). De pijlers lopen uitgerekt door tot onder in
beeld (`voet`: de onderste rijen van de plaat, tot de grond of de onderkant van het scherm), net als de muren van de huizen in
de verte: zo hangt er nergens een pijler in de lucht, ook niet waar de rijen ervoor een gat hebben. Eerst liepen ze alleen
tot de voet van de tweede rij, en waar de voorste rij een gat had zweefden ze weer: kijk zoiets na met een scan over het
hele level, niet op een paar plekken. Door
de bogen zie je dan de echte lucht en de verste daken. De leeuw spuwt een dunne straal die achter de huizen verdwijnt;
het water in de Waterhof zelf komt bovenaan uit de muur (nu de leeuwenfontein, straks het castellum).

Daar hoort `stad.verteKlim` bij: klimt de camera, dan zakt de stad in de verte zoveel mee met de grond (het getal maal de
`cam` van elke rij; kleiner is meer meezakken). Stad 17 heeft 0,25: bovenop de Waterhof kijk je over de daken in plaats
van tegen een muur van huizen, en het aquaduct staat vrij tegen de lucht.

### De trap: een cascade over een terras (`k: 'trap'`)

`WATER.soort.trap`, `waterTrapTerras`, `waterTrapTeken`. Voor de Waterhof: water dat van een terras naar het terras
eronder valt, achter Amir langs. `{k: 'trap', x, w, lang, achter}`: `x` de linkerrand van het terras waar het vanaf valt
(het hoogste terras met zijn `l` binnen 60 px), `w` de breedte van de val, `lang` hoe ver de goot over het bovenvlak
terugloopt (standaard 3 keer `w`), `achter` waar de goot op het bovenvlak ligt (0 de looplijn, 1 de verre rand). De val is
het gordijn van de waterval, gespiegeld (de oude `val` valt van een rechterrand), en komt neer in water met `op` eronder
(achteraan erin, met schuim) of anders achteraan op het terras eronder. Hij heeft geen kom van zichzelf en is niet om in te
lopen: zet een poel met `op` onder de val en een aan het begin van de goot. Getekend in `waterTerrasTeken`, na de kommen en
voor de brug.

**De hoge val naast de trap** (`naar` en `wanden`, Stad 17, 07-12-2026): een `trap` met `naar` valt niet aan de rand van
het terras maar verderop: de goot loopt bovenop door tot `naar` en daar valt hij als de gewone hoge val (het gordijn
van `waterValGordijn`) recht omlaag in de poel met `op` eronder. Dat kan omdat het level met `wanden: [{r, l, h, vloer}]`
een stuk verhoogde straat als decor achter de trap zet (zonder botsing, `straatTredeTeken` in `drawClimb`, voor de
treden): het terras lijkt achter de trap door te lopen tot `naar`, en het water valt van die wand, naast de trap van
opstapjes. In Stad 17 twee keer: van 2000 naar 1700 en van 1300 naar 1000, met de poelen op 1620 en 900 eronder. Eerder
geprobeerd en weggehaald: een `trap` per trede (losse blauwe rechthoekjes), een rechte schuine lijn over de treden (te
strak) en een kronkelend beekje over de treden (de opdrachtgever wilde de hoge val terug).

De diepte telt mee in `waterDepthAt`, dus de spetters, het watergeluid, het wegzakken en de speer die in het water verloren
gaat werken voor elke vorm zoals bij de oude poel.

## De brug (`brug: true` op een rivier)

`BRUG`, `brugTeken`, `brugIn`. Een rivier met `brug: true` krijgt een houten brug op straathoogte: de galerij van de stad
(`galerij.png` via `stadStrook`, links, het midden zo vaak als nodig, rechts) met het midden van de planken op de looplijn
en zonder palen. De zware onderbalk ligt op het water, de rivier stroomt eronder door en valt ervoor over de rand.
De brug ligt aan elke kant `BRUG.oever` (0,3 Amir) op de oever. Onder een brug kronkelt de rivier niet (de bocht stak
anders als een los blauw stuk achter de leuning uit).

De brug is een gewoon onderdeel: een nieuw level (met toestemming, regel 3) mag hem gebruiken.

- **Droog**: `waterenDiep` slaat een rivier met een brug over, dus op de brug zak je niet weg, de speer gaat niet
  verloren en vijanden lopen er gewoon overheen. Het geruis blijft.
- **De stoep**: `stadStoep` slaat elke rivier over (net als een ravijn). Eerst schilderde hij straat over de achterkant
  van het dek, zodat er een laag zand tussen de leuning en de planken lag.
- **Laden**: het plaatje hoort bij de stad; `stadLaadLevel` laadt de stadsplaatjes ook in een level met een brug (`brugIn`).
- **Getekend** na de stoep (`brugTeken` in de tekenlus, achter Amir), dus de leuning staat achteraan en Amir loopt ervoor.
- **Sandbox**: onder De stad de knoppen **Brug** (een straat met een rivier ertussen en de brug erover) en **Brug met
  bandiet** (dezelfde, met een bandiet aan de overkant die over de brug op je af komt). **Weg** haalt de brug mee weg.

### De brekende plank (`BRUG_PLANK`)

Slaat Reinier (v1 of v2) zijn bijl in een houten brug, dan breken er drie planken in plaats van dat er een hoop aarde ligt:
twee helften schieten omhoog, splinters en druppels vliegen eruit en je ziet het water. Alleen beeld: je valt er niet in, en
het gat blijft even lang als de hoop aarde (`REI.hoop`, 4 s en 1 s vervagen). Het geluid is dat van de gewone klap; een eigen
geluid staat op Toms ideeënlijst.

- **Het vel** (`design/stad/brug_plank.png`, `tools/brug_plank_bak.py`) komt uit de tegel van de brug zelf (`galerij.png`): een
  gat per plank van de tegel (-1, 0, 1), dus het ligt altijd bij het blad (`brugPlankPlek`). De witte versie voor Ishmul bakt
  hetzelfde script (het verse hout blijft daar warmer), niet `tint_bak.py`.
- **Tekenen**: `brugPlankGat` in `brugTeken` (het gat en de helften, achter iedereen), `brugPlankVoor` via `reiHoopTeken` (de
  voorste stompen, de splinters en de druppels, voor Reinier). De groene flits van zijn bijl valt ook op de voorste planken.
- **Co-op**: alles hangt aan `s.hoop` (`pl` plank, `z` zaad, `r` de laatste ruk, `l` het losschieten) en dat gaat mee over de
  lijn. De splinters zijn een formule van de tijd en het zaad, dus iedereen ziet hetzelfde; bij een gast telt `brugPlankT` door
  tussen de berichten.
- **De uiteinden**: verder dan `ver` van een gat dat kan (bij de oever) blijft het de hoop aarde, net als op een galerij.
- Testen: `node tools/brug_plank_test.js` en `node tools/mptest.js --plank --spelers 2 --kaart ishmul --soorten reinier,slang --duur 200`.

In **Test 69: De brug**: een stadsstraat met een rivier met brug (een bandiet erop) en een zonder, om het verschil te voelen. Een rivier op een plek zonder brug blijft gewoon water: de looplijn is een lijn, dus een brug
neemt de plek van het water in en je kunt er niet naast het water in stappen.

## Water op een terras (`op: true`, met `brug`)

Op verzoek (04-12-2026), voor de Waterhof van Stad 17. Een plas, poel of bron met `op: true` ligt niet op de grondlijn maar
op de hoogte van het terras onder zijn midden (`waterOpH`, `terrainH(o.x)`). Hij wordt na de terrassen getekend
(`waterKomTeken` vanuit `waterTerrasTeken`), anders viel hij achter de voorkant van het terras weg. Alleen wie op die hoogte
staat, staat erin (`waterenDiep`, binnen 14): wie er op een bruggetje overheen loopt blijft droog. De druppels van een bron
vallen tot zijn eigen hoogte.

Met `brug: true` ligt er een houten bruggetje over, de planken van de galerij (`stadStrook` met alleen het bovenvlak), op de
hoogte van het terras links van de kom (of `brugH`). Dat is alleen beeld: de botsing is een zwevende laag met `look: 'hout'`
die over de kom loopt. Zo in Stad 17: het terras van 168 met een trede van 140 ertussen, de poel op 140, de zwever op 168.

## Een rivier op een terras en de stenen boogbrug (`op`, `h`, `boog`, Stad 18)

Op verzoek (07-12-2026), voor het winkelhof van Stad 18. Een rivier met `op: true` en `h` ligt op die hoogte: in een geul
tussen twee oevers (de terrassen houden op aan elke kant, de grond in de geul is 0) is `terrainH` onder zijn midden 0, dus
de hoogte staat er zelf bij (`waterOpH` neemt `o.h` voor `terrainH`). Hij tekent na de terrassen (`waterTerrasTeken`), en
vooraan valt hij gewoon over de lip langs de voorkant van het terras naar de straat.

Met `boog: true` krijgt hij een stenen boogbrug in plaats van de houten (`BOOG`, `boogTeken`, `boogPlats`): de Grok-plaat
`design/stad/waterhof/brug_boog.png` (geknipt met `tools/brug_boog_knip.py`), omgekleurd met een eigen matrix (`BOOG.tint`)
naar het wit van Ishmul. De opening onderaan (`gat`, 880 px van de plaat) spant precies over de rivier; `lift` tilt het eind
van de deklijst zoveel boven de oever. Hij tekent na Amir (in `waterVoorTeken`): de zijwand staat voor zijn voeten, want de
looplijn ligt onder de deklijst (`BOOG.zak`), zodat het lijkt alsof het dek lager ligt dan de rand. Onder de oever zakken
de landhoofden weg: een masker laat daar alleen de rivier en de pijlers zien, met een zachte rand, plus een zachte
contactschaduw. De looplijn zijn blokjes van 50 px van de plaat langs de deklijst (`BOOG.dek`), elk een opstapje met `stap`,
dus je loopt er zonder sprong over (`opstapBij` kent de brug). `keienTeken` slaat ze over (`p.boog`), anders tekende hij er
keien van. Over de brug loop je droog (`waterenDiep`).

## De castellum: treden en de kleur van het level (`treden`, `tint`)

Met `treden: true` op een castellum spring je op elk bekken: de voorrand van elk niveau staat in `treden` van de vorm
(y, en van x tot x in de plaat), en `waterPlats` maakt er dunne platforms van, net als de rand. Met `tint: true` krijgt hij
de tint van het level: zijn plaat heet dan `fontein_castellum_tint` (`fonteinSleutel`), die `tintNiet` niet uitzondert. In
Stad 17 houdt hij zijn oker (zonder `tint`).

De treden liggen op de voorrand van elk bekken (de bovenkant van de stenen ring), niet op het water erachter: anders
stond Amir met zijn voeten in het bovenste bekken.

Het geschilderde water in de plaat beweegt (`fonteinMasker`, `S.vallen`, `S.komVan`): het spel leest een keer het blauw uit
de bronplaat als masker en legt daar ons water overheen, rimpels en glinsters op de bekkens en een vallend gordijn
(`waterValGordijn`) op de straal uit de leeuwenbek en de zes stroompjes over de bekkens. De twee lange slierten van vroeger
(`over`) tekent de castellum dan niet meer.

Met `diep` (0 tot 1) op een fontein staat hij verder naar achteren op het plein: kleiner en zijn voet iets hoger
(`FONTEIN_DIEP`, `m.voet`, `m.u`); de rand, de treden en de plons gaan mee. Geen level gebruikt het nog.

## Wat er beweegt

- `waterStap(dt)`: de klok (speltijd, stil in de pauze), de druppels (`waterDruppels`, als streepjes in hun vliegrichting),
  de regenringen, de spetters op Amir onder een val of straal, en het geruis.
- Het geruis (`waterGeluid`): een lus bruine ruis door een laagdoorlaat, harder naarmate je dichter bij een rivier, val of
  bron staat (`WATER.geluid`).

## Volgende stappen

- Het stijlblad vastleggen nu het proefstuk er staat (wat werkt, welke getallen).
- De oude poel overzetten op dit materiaal (daar is een droge kuil voor nodig in plaats van de plaat met water).
- Winter: hetzelfde materiaal als ijs.
- Sandbox-knoppen en de Maker, als het materiaal goed is bevonden.

### Verder met de rivier (opties, besproken op 09-11-2026)

**Vanaf nu bouwbaar:** de rivier met de waterval over de rand, met of zonder brug, mag in elk nieuw level (met
toestemming voor het level zelf, regel 3). De waterval over de rand blijft de standaard (rustig: trage rimpels en een trage val, `vRustig` en `valRustig`;
`val: true` voor de snelle). Wat we geprobeerd hebben en waar we mee verder kunnen:

- **Niet meer doen: de doorsnede.** Vooraan de bedding in doorsnede (de grond doorgesneden, het water in een kom)
  zag er vlak uit, een downgrade van de val. Weggehaald.
- **Optie 1, doorlopen naar de camera** (`voor: true`, zit erin als proef, in geen level): de rivier valt niet maar
  loopt door tot onder uit beeld, zoals het pad van een kruispunt (`straatKnoopVoor`); voorbij de lip groeit hij nog
  maar zacht (`breed` in `waterRivierTeken`). Zag er goed uit, ook onder de brug. Nog te doen als we hem kiezen: de
  camera iets laten zakken bij de rivier, net als `straatPadZak` bij een pad, zodat je meer van het water ziet.
- **Optie 2, begroeiing in de voorgrond die het einde verbergt.** Geprobeerd met `voorgrond.los` (droog gras en een
  struik, `s` rond 0,85, een stuk rechts van de rivier-x omdat de voorgrond sneller schuift): werkt, mits laag, anders
  dekt het Amir af. Beter met echt riet (lange stengels, pluimen): dat plaatje is er nog niet, eerst een Grok-asset
  (skill grok-environment-asset) en dan een soort `riet` in `VG_SOORT`. Past bij de val en bij de doorloop.
- **Onder een brug** loopt de rivier recht (geen bocht achter de leuning). Dat blijft zo.
- **De achterkant** (`achter` op de rivier, standaard 0,4): de bedding loopt naar achteren smaller toe, tot zoveel maal
  zijn breedte. Bij een brede rivier onder een lange brug leek de achterkant dan te kort achter de leuning; Ishmul heeft 0,9.
- **De brug** mag in elk nieuw level. In de Maker zit nog geen water; een rivier met brug in de Maker is een eigen klus.

## De spetters van Amir (`SPETTER`)

Landen in het water en door water lopen gaven vroeger de plaatjes `spetter_01..08` en `rimpel_01..08`. Nu tekent het
spel ze zelf, in de kleuren van `WATER.palet` (`SPETTER`, `splashAt`, `updateSplashes`, `drawSplashes`):

- **plons** (landen, `splashAt`): een doorzichtig zuiltje dat omhoog schiet en terugzakt, een druppel die van de top
  losschiet, twee kringen, schuim en acht druppels die terugvallen met een kringetje.
- **spat** (lopen): lage spatjes achter de voet weg, een kleine kring en wat schuim.
- **kring** (stilstaan): alleen een kring.

`SPETTER.maat` is de grootte (een eenheid is zoveel `CHAR_H`), `SPETTER.nieuw: false` zet de oude plaatjes terug.
In de sandbox, tabblad Terrein, rij **Water**: **Poel** en **Plas** zetten water voor Amir neer, **Spetter nieuw/oud**
wisselt tussen de nieuwe en de oude.
