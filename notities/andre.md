# Andre: de huurling (codenaam)

Wat dit is: een oude huurling die de speler kan inhuren. Een veteraan-luitenant, een variant op de stadswacht van
Ishmul. Hij beschermt wie hem huurt door met zijn schild zijn rug te dekken. Sinds 22-12-2026 heeft hij ook vijf slagen
met zijn mace (`slag1` t/m `slag5`); of en wanneer hij als huurling slaat, beslist Tom nog. Buiten een gevecht loopt hij achter de speler aan als een maatje.
Verhaal: hij wil zijn laatste leven een doel geven; met het goud koopt hij iets voor zijn kleinkinderen en hij gaat zijn
laatste gevecht in.

Status (22-12-2026): het pakket staat in de repo (`karakters/andre/`), en in Stad 19 kun je hem zelf besturen om de
animaties te testen (zie "MVP in de arena" hieronder). De vijf mace-slagen (23-12-2026) zitten daar onder 5 tot en met 9: alleen de animatie, nog zonder schade of raakzones. Als maatje of huurling zit hij nog niet in het spel.

## Uiterlijk

- Kaal, lange witte baard met een losse baardsliert (een eigen laag, omdat hij per frame anders hangt), petrolblauwe
  cape, bronzen schouderstuk, verband om de onderarmen, beige broek, bruine laarzen.
- De voorovergebogen, oudere houding is zijn basishouding. Hoofd ongeveer 10 tot 12% groter gemaakt dan Grok hem gaf.
- Lengte in het spel: 1,56 Amir. Andre is een baas (Tom, 22-12-2026), daarom 1,3 keer zo groot als de 1,2 Amir van de proef op
  de brug (14-12-2026).
- Borststuk: een leren borstplaat over de blote borst. Grok tekende de romp wisselend (soms leer, soms blote buik),
  daarom legt de tool het leer er per frame overheen (een vlak per frame, `bv` in de data).
- Schild: het fonteinschild (traanvorm, de fontein van Ishmul), groot, ongeveer 0,74 van zijn hoogte. Vier
  schadestanden (stijl B, versplinterd), die ook op elke gedraaide schildhoek kloppen.
- Wapen: de bronzen mace met golvende flenzen (m2), om te kleuren.

## Het pakket: `karakters/andre/`

| map of bestand | wat |
| --- | --- |
| `andre.json` | maat van het plaatje (`w`, `h`), grondlijn (`ground`), ankerpunt (`ax`, midden tussen de voeten), en per animatie de frames met `ms`, en waar nodig `rootX` (de stap van een slag) en `liftY` (hoe hoog hij is) |
| `<anim>/<anim>_NN.png` | de gebakken frames: lijf, schild, mace, baardsliert en borststuk samen, schild heel, kijkrichting links. 584 x 640, de voeten op y 604, anker x 284 |
| `slag1/` t/m `slag5/` | de mace-slagen, met per animatie een eigen, breder vak (`w`, `h`, `ax`, `ground` bij de animatie zelf in `andre.json`), want de mace zwaait ver buiten 584 x 640. Zie "De mace-slagen" |
| `bron/lagen/` | alles om opnieuw te bakken: de lijfframes zonder wapens (`frames/`), de lagen (`items/`: schildhoeken `schild_f*`, schade `schild_sheet_f1-4`, mace, baardsliert, schouderstuk), de volledige stand van de tool (`andre_tool_stand.json`: per frame elke laag met hoek, plek, maskers en borststuk), de archieven van het uitdunnen (`archief/`) en een kopie van de tool (`tool/index.html`) |
| `bron/grok/` | de Grok-bronnen (clips en startbeelden) met de Grok-ID in de naam; `bron/grok/LEESMIJ.md` heeft de volledige links |

De tool zelf is het artifact "Animeer tool Andre" (https://claude.ai/artifact/XeHQ5gNgLXHyHccpDH5rsE).

**Opnieuw bakken**: `node tools/andre_bak.js` bakt alle frames met `compose()` uit de kopie van de tool (leer aan, schade 0) en
werkt `andre.json` bij; `node tools/andre_bak.js - slag1,slag3` bakt alleen die animaties;
`node tools/andre_bak.js controle` bakt er een paar na en meldt of ze gelijk zijn aan wat er staat. Het
script schrijft de png's ruimer weg dan nodig: haal ze daarna door een verliesvrije optimalisatie (Pillow, `optimize=True`; van 38
naar 31 MB). Deze dingen staan in het script en niet in de stand van de tool:

- **Even groot** (`MAAT`, 22-12-2026): Grok tekende het lijf niet in elke clip even groot. Gemeten aan het hoofd (idle is 1) was
  `ren` 1,05, `gvrij` 0,96, `hit` 0,90, `duw` 0,84 tot 0,93, `pak` liep van 0,95 terug naar 0,88, en de sprong viel op de top van
  1,06 naar 0,85. Nu zit elk frame op 1, op een paar procent na (bij `sprO`, het begin van `pak` en het eind van `duw` telt ook de
  lengte van het lijf mee). Het lijf groeit om de voeten, in de lucht om de kruin; schild en mace houden hun maat en de greep
  schuift mee. De factor staat per frame als `maat` in `andre.json` (het bakscript leest hem, het spel niet).
- **Het vak** (`VAK`): 584 x 640, net ruim genoeg dat geen cape, schild of mace de rand raakt. De slagen hebben een eigen vak
  (`VAKKEN`).
- **De kleur van `duw`** (`KLEUR`, 23-12-2026): Grok tekende die clips met een paarse cape, een roze broek en een te rode huid. Het
  bakscript rekent alleen het lijf terug naar de vechthouding (gepast op `duw_00` tegen `gvrij_00`); schild en mace blijven gelijk.
  `duw_07` had een rode gloed over het gezicht en krijgt daarom het beeld van `duw_06` (`GELIJK`).
- **`sprV`** (`SPRV`): welk lijfframe, hoeveel de romp leunt, waar de baardsliert en het leer komen, want die zaten achter het schild.

## De animaties

Alle animaties beginnen en eindigen op de vechthouding (`gvrij_00`) of sluiten via een overgang aan. Duur = som van
`ms`.

| id | naam | frames | lus | aansluiting |
| --- | --- | --- | --- | --- |
| `idle` | Idle (wapens op de rug) | 14 | ja | rust, buiten gevecht |
| `loop` | Lopen (wapens op de rug) | 18 | ja | buiten gevecht, achter de speler aan |
| `ren` | Rennen passief (wapens op de rug) | 16 | ja | buiten gevecht inhalen |
| `pak` | Wapens pakken | 22 | nee | van idle naar vechthouding; hij pakt staand, valt daarbij wat achter en haalt de speler daarna in |
| `gvrij` | Vechthouding | 15 | ja | de basis in gevecht |
| `renA` | Rennen actief (wapens in de hand) | 12 | ja | in gevecht |
| `hit` | Geraakt (klap + herstel) | 12 | nee | terug naar vechthouding |
| `duw` | Schildduw (sprong) | 28 | nee | zakt in, springt laag en ver vooruit achter zijn schild en schiet door (`ANDRE.duw`); wie geraakt wordt vliegt achteruit |
| `bangB` | Schild bonken (oorlogstrom, 2x) | 20 | nee | intimidatie |
| `brul` | Strijdkreet (berserk) | 18 | nee | intimidatie, daarna kan hij berserk gaan |
| `sprA` | Sprong afzet | 15 | nee | voor lage of korte sprongen; de laatste drie frames zijn de lucht |
| `sprH` | Sprong afzet hoog | 15 | nee | dieper door de knieën voor een hoge sprong; zelfde laatste drie frames als `sprA` |
| `sprL` | Sprong landing (schild) | 12 | nee | landing als baas: op een knie, schildarm als muur voor hem, mace-arm omhoog; eindigt met het schild plat op de grond |
| `sprV` | Sprong met de wapens op de rug | 12 | nee | buiten gevecht: 0 t/m 5 inzakken en strekken (lijven van `sprH`), 6 t/m 11 de lucht (lijven van `sprA`); landen is dezelfde reeks terug, naar `idle` |
| `sprO` | Opstaan na landing | 12 | nee | het laatste frame is precies `gvrij_00` |

De mace-slagen (kijkrichting links; 1 Andre = 410 framepixels):

| id | naam | frames | duur | `rootX` aan het eind | mace raakt op frame (voorstel) | aansluiting |
| --- | --- | --- | --- | --- | --- | --- |
| `slag1` | Rugzwaai | 33 | 2,4 s | -296 | 14 t/m 17 voor hem, 21 t/m 23 achter hem (nazwaai) | vechthouding naar vechthouding |
| `slag2` | Smidsklap (bewust van boven) | 24 | 2,1 s | -317 | 13 t/m 16 | vechthouding naar vechthouding |
| `slag3` | Backhand met doorstap | 50 | 2,8 s | -444 | 11 t/m 17 voor hem, 24 t/m 31 achter hem (nazwaai) | vechthouding naar vechthouding |
| `slag4` | Draai na de schildduw | 42 | 2,6 s | +227 | 5 t/m 8 voor hem, 13 t/m 16 achter hem (de echte klap) | begint op `duw` frame 19, eindigt **gespiegeld**: hij kijkt daarna de andere kant op |
| `slag5` | Sprong-uppercut | 49 | 3,2 s | -331 | 16 t/m 24 | vechthouding naar vechthouding; `liftY` tot 316 |

Sprong in het spel: de engine kiest zelf welke frames en hoe lang (`ANDRE.sprong`), niet de `ms` uit `andre.json`: die waren
voor het maken en veel te traag om te spelen. De luchtframes hebben `kruin` ([x, y]) en `voet` (y): waar het lijf in het
plaatje staat, zodat de engine het op de boog legt. `liftY` van de gewone sprong hoort bij de tool; de engine gebruikt het
alleen bij `slag5`.

## MVP in de arena (Stad 19, ANDRE)

Op verzoek van Tom (20-12-2026): alle animaties in het spel zien door Andre zelf te besturen. Twee plekken:

- **Test 112: Andre in the Arena** (`TEST_112`, `andre: 'vast'`): de losse arenatest. De arena van Stad 19 zonder de
  arenameester en zonder vijanden; je speelt meteen Andre, zonder knop, en rechtsboven staat vast een legenda met de
  toetsen en het tempo (`ANDRE_LEGENDA`, `andreLegendaZet`). De frames laden hier met het level, achter de laadpoort.
- **Stad 19** (`andre: true`): linksboven de knop **Play as Andre**; nog een keer (**Back to Amir**) en je
  speelt weer Amir. Zonder de knop verandert er niets. De arenameester staat er gewoon bij maar doet niet mee (E doet niets
zolang je Andre speelt), dus het is een lege arena.
De legenda rechtsboven staat er in beide zolang je Andre speelt.

Besturing (de frames kijken naar links, naar rechts spiegelt hij):

| toets | wat |
| --- | --- |
| pijl links/rechts (of A/D) | buiten gevecht `loop`, met Shift `ren`; in gevecht `renA`. Stilstaan is `idle` of `gvrij` (lussen) |
| Q | `pak` (wapens pakken), daarna `gvrij`; in gevecht nog een keer Q: `pak` achterstevoren terug naar `idle` |
| 1, 2, 3, 4 | in gevecht: `hit`, `duw` (schiet ruim 3 Amir vooruit), `bangB`, `brul`; daarna `gvrij` |
| 5, 6, 7, 8, 9 | in gevecht: `slag1` (back swing), `slag2` (overhead smash), `slag3` (backhand), `slag4` (turning strike), `slag5` (jumping uppercut); daarna `gvrij` |
| 8 tijdens de duw | tot en met frame 19 van `duw`: hij gaat op frame 19 over in `slag4`; daarna doet het niets |
| W of pijl omhoog | springen: loslaten binnen `ANDRE.tik` (170 ms) is laag, langer vasthouden hoger, tot de looprand (`ANDRE.hoog.max`). In gevecht met schild en mace, daarna `gvrij`; buiten gevecht met de wapens op de rug (`sprV`), daarna `idle`. Met een pijl erbij springt hij uit het rennen en loopt hij na de landing door |
| twee keer S of pijl omlaag | door de looprand of een richel naar beneden zakken (DOORVAL) |
| P | pauze (alleen Andre) |
| punt (.) | een frame verder als het gepauzeerd is |
| [ en ] | langzamer en sneller: 0,25x, 0,5x, 0,75x, 1x, 1,5x, 2x |
| H | een label boven zijn hoofd: animatie, frame, ms, hoe ver de duw is (`x`), bij de slagen `rootX` (en `liftY` bij `slag5`), de hoogte `y` en het tempo |

Hoe het werkt (`ANDRE`, `andreStap`, `andreTeken`, `andreToets`):

- **Maat en anker**: `ANDRE.tall` 1,56 Amir over `ANDRE.fig` (410 framepixels van zool tot kruin in `idle_00`), het anker
  is `ax` uit `andre.json` en de voeten staan op `ground`. Zijn voeten staan op `ph`, die hij zelf bijhoudt.
- **Vaart**: `ANDRE.v` is met zijn lengte meegegroeid (1,3 keer), anders glijden zijn voeten; schaduw en stof schalen met
  `ANDRE.tall`. De spronghoogtes (`ANDRE.hoog`) zijn gelijk gebleven, want die horen bij de looprand.
- **Tijd**: elk frame speelt op zijn eigen `ms` uit `andre.json`, geen vaste fps.
- **Amir blijft**, onzichtbaar (`exeAmirWeg` geeft true, dus ook geen schaduw, speer op de rug of health-balk), op de plek
  van Andre: elk beeld neemt Andre `world` over (met de klem van de arena erin) en zet zijn eigen plek terug, zodat de
  camera, de arenaklem en de vloer van Amir komen. De toetsen vangt `andreToets` af in de capture-fase, voor alle andere
  luisteraars; Escape (pauzemenu) en F9 (de meter) gaan door.
- **De duw** (`ANDRE.duw`, `andreDuwStand`, `andreOffZet`): 0,42 s inzakken, dan een lage sprong van 2,2 Amir in een kwart seconde
  (`los` tot `land`, `hoog` 0,22 op de top) en daarna schiet hij nog 0,9 Amir door terwijl hij afremt (tot `stil`). Samen 1,46 s; tot
  23-12-2026 was het 2,5 s voor 0,8 Amir. De tijden zijn de `ms` in `andre.json`, de plek loopt vloeiend mee op die klok
  (niet per frame, dat schokt). Stof: `andreDuwTik` (een wolk naar achteren bij de afzet, een plof bij het neerkomen) en
  `andreDuwSpoor` (een spoor uit beide voeten zolang hij glijdt). Aan het eind komt de verschuiving bij zijn plek (`andreOffVast`).
- **De slagen** (`ANDRE.slagen`, `andreSlagStand`, `andreOffZet`, `andreOffVast`): elke animatie met `rootX` schuift met die afstand mee
  en neemt hem aan het eind over in zijn plek, net als de duw. Op de grond springt Andre per frame precies naar `rootX`, want de
  getekende voet staat ook per frame stil (vloeiend zou hij glijden); de camera (`s.cam`) loopt er wel vloeiend tussendoor, anders
  schokt de achtergrond. `s.off` is dus waar hij staat, `s.cam` wat `world` volgt. In de lucht loopt alles vloeiend.
- **`slag4`**: `andreKlaarMet` draait `s.face` om. Uit de duw onthoudt `s.straks` de 8 en gaat `andreDraai` op `ANDRE.duw.draai` (19) over;
  de verschuiving van de duw op dat moment hoort dan al bij zijn plek.
- **`slag5`**: `s.hop` is `liftY` keer `ANDRE.lift` (1: 1,2 Amir hoog; hoger maken is dit getal). De schaduw blijft op de vloer.
  `andreKijk` (in `updateCamera`) laat de camera meekijken, zodat de mace ook boven de looprand in beeld blijft; dat rekent met `lift` mee.
- **De sprong** (`andreSpring`, `andreSprong`, `ANDRE.sprong`): inzakken (`in`, bij vasthouden ook `diep`), strekken (`uit`), dan
  komt hij los: na 0,1 tot 0,2 s laag, een kwart seconde hoog. In de lucht een simpele boog (`ANDRE.g` 14, Amir heeft 9,6; `ANDRE.hoog`: 0,6, 1,1 en `max` 2,45 Amir) en de
  boog kiest het beeld (`op`, vanaf `ANDRE.top` van de vlucht `neer`), zodat er nooit een frame blijft hangen.
  `andreSprOff` legt het beeld op de boog: vlak boven de grond met de voeten, hoger met de kruin. Landen: `licht` (laag, of
  met een pijl ingedrukt) of `zwaar` (hoog en stil: de baaslanding op het schild, een halve seconde). Tot 22-12-2026 stond hij
  1,8 s in de afzet, zweefde daarin al en deed ruim 4 s over landen en opstaan: dat voelde als haperen. Tot
  23-12-2026 was `g` 7,5: naast Amir leek hij te zweven, zeker omdat hij zoveel groter is. In de lucht stuurt hij nu even hard als `renA`.
- **Hoe hoog**: een tik is 0,6. Houd je W langer vast, dan vertrekt hij voor 2,45 Amir; laat je onderweg los, dan remt de
  boog af tot 1,1 (of net boven waar hij al is). De looprand ligt op 2,23, dus vasthouden tot boven haalt hem vanaf de vloer.
- **De plateaus** (`andreSteun`, `andreLos`, `andreVal`): Andre regelt zijn eigen hoogte in `ph`; `updateJump` slaat Amir dan
  over. De vloer komt uit `supportHeight` met `platsNear`, dus hij staat op alles waar Amir op kan staan (looprand, richels). Van
  onderen springt hij erdoorheen, van een rand valt hij. `s.steun` is de vloer onder hem (de schaduw), `s.y` de hoogte erboven.
  Meer dan `ANDRE.zwaarVal` (1 Amir) gevallen zonder pijl geeft ook de baaslanding.
- **Geluid en stof** (`ANDRE.tik_op`, `andreTik`, `andreKlink`, `andreStof`, `andreStofLand`): per animatie en frame wat er klinkt en
  hoeveel wolkjes er opstuiven, dus het loopt mee met het tempo en met frame voor frame. Alleen bestaande geluiden: losse
  voetstappen uit de renlus van Amir (`amirren.mp3`, vier stappen uit een knikkerzak, iets lager), `bavland.mp3` voor de
  landing, `houtraak.mp3` voor het schild, `bijl_zwaai.mp3` als zwiep en `murc_slip.mp3` bij de schildduw. De baaslanding
  (en de landing van `slag5`, `plof`) krijgt meer stof, een hardere plof, de klap van het schild en een kleine schok. De strijdkreet leent de brul van Reinier
  (`rei_brul.mp3`, lager en trager: `ANDRE.kreet.toon`) met `rei_dreun.mp3` eronder, op het frame waarop zijn mond opengaat.
- **Laden**: `andreLaadLevel` (in `laadLevel`) haalt `andre.json` (de laadpoort wacht erop); in Stad 19 komen de 241
  gewone frames (31 MB) pas als je de knop kiest (`andreLaad`, de knop zegt Loading tot alles binnen is), in Test 112 meteen met
  het level. De 198 frames van de slagen (30 MB) komen daarna, op de achtergrond, `ANDRE.bijladen` tegelijk
  (`andreBijLaad`); een toets werkt zodra zijn slag binnen is (`andreSlagMag`) en de legenda toont het percentage. Gemeten op 50 Mbit: Test 112
  is speelbaar na 20 s, met alles tegelijk 25 s; de slagen zijn dan 6 s later binnen. `laadVrij` laat ze los in een level zonder `andre` (`andreVrij`).
  Alleen de gebakken frames, nooit `bron/`.
- Testen: `node tools/andre_test.js [uitmap] [basis|links|rechts]` speelt alles af en maakt schermafdrukken.
- **Naden in de frames** (gemeten 20-12-2026, de art, niet de code): `sprO` eindigt precies op `gvrij_00`, en `bangB`, `brul`
  en de lussen sluiten goed aan. Zichtbare sprongen (de verschillen in grootte zijn er sinds 22-12-2026 uit, zie `MAAT`):
  het schild ligt aan het eind van `sprL` op de grond en
  is in `sprO_00` weg. `sprL_00` staat 14 framepixels naast het laatste luchtframe; `andreSprOff` trekt dat recht.

## De mace-slagen (23-12-2026)

Vijf eenhandige slagen uit de Animeer tool, op vraag van Tom ("deze slagen zoals ook in de tool in de repo zetten").

- **Scherper dan in de tool**: daar was het lijf een opgeschaalde schermafdruk. Hier zijn dezelfde 198 beelden opnieuw
  uitgesneden uit de volle clips (`bron/grok/Andre_slag*`), op dezelfde plek en maat. Welk clipbeeld waar staat:
  `bron/lagen/slagen_uitsnede.json`. De lijven zijn 720 x 660: het oude vak plus 90 rondom, want in de tool vielen vuisten en
  cape boven en opzij van het vak af. De kopie van de tool kent die marge.
- **Schild en mace** staan op de stand van de tool; `mace_weg.png` is de mace die van je af wijst (hoeken `w30` t/m `w90`).
- **`rootX` is de echte stap** (min is naar voren): bij elke slag zit de afstand in de slag zelf, het herstel wint geen terrein
  (vaste regel van Tom). `liftY` in `slag5` is hoe hoog hij van de grond is (framepixels); de voeten staan in de frames
  op `ground`, dus de engine telt de hoogte erbij en kan hem hoger of lager maken (Tom wil hem hoog, de maat is nog te kiezen).
- **`slag4` draait hem om**: laatste frame is de gespiegelde vechthouding. Na de slag dus de kijkrichting omdraaien.
- In de tool stond het schild van `slag5` frame 31 ver naast hem (versleept); hier de stand die bij de buurbeelden past.

In het spel nagekeken (23-12-2026): de maat is gelijk aan `gvrij`, niets valt buiten het vak, en de raakframes in de tabel kloppen.
De voeten staan op: `slag1` 3, 18, 30; `slag2` 4, 13, 21; `slag3` 5, 30, 47; `slag4` 6, 30, 34; `slag5` 3, los op 21, neer op 35, 46.

Nog niet mooi (de art): geen losse baardsliert in de slagen; het schild staat op het eerste en laatste beeld ongeveer 20
framepixels hoger dan in `gvrij_00`; in `slag5` frame 35 en 36 zijn de laarzen onderaan recht afgesneden (de rand van de clip).
De magische mace-worp (`worp`, `ruk`, `vang` in de tool) is nog een voorstel en staat niet in de repo.

## Wat de tool nog kan dat het gebakken pakket niet doet

- Schade aan het schild (vier standen): in de tool via de keuze "schade 1-4". Gebakken staat alleen het hele schild.
  Voor het spel later: opnieuw bakken per stand, of de schildlaag los tekenen (de data staat in `andre_tool_stand.json`).
- Zonder schild (als het breekt): de lagen staan los, dus een set zonder schild is te bakken zonder nieuwe Grok-clips.
- Omkleuren van de mace en de cape (zones in de tool).

## Nog open (Tom beslist)

- De drempels voor de schildschade (na hoeveel klappen welke stand) en hoe het in het spel komt: samen met Tom.
- De overgave: hij gooit zijn schild neer en biedt op beide knieën zijn wapen aan met twee gestrekte armen (Grok, nog te
  maken; een eerste knielpose staat in Grok: https://grok.com/imagine/post/2b527c6f-9e7c-464c-8642-ddd44feaef82).
- De schildmuur in multiplayer (schild in de grond, verder met alleen de mace) en het roepen van twee collega's: idee.
- Welke slagen hij in een echt gevecht gebruikt, met welke schade en welk bereik, en hoe hoog de sprong van `slag5` wordt (`ANDRE.lift`).

## Lessen uit het maken

- Altijd animeren vanaf de pose zonder wapens met lege vuisten (`guardvrij.png`); schild en mace zijn losse lagen. Groene
  wapens in de frames verbergen de handen (twee keer gecorrigeerd).
- Pose-to-pose werkt: eerst de piekpose als stilstaand beeld, dan clip vechthouding naar piek en piek naar vechthouding.
- De greep: de vuist ligt over de steel van de mace (een `voor`-streek op de vuist), zodat de steel in de hand verdwijnt.
- De baardsliert per frame meten op de echte punt van de baard, anders hangt hij los.
- Meer lessen: `claude/andre_aanvallen_lessen.md` en `claude/andre_uitdunnen_archief.md` in het Claude-project.
