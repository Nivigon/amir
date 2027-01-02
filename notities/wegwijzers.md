# Wegwijzers (korte onderwerpen)

De korte cellen uit "Waar wat staat" die geen eigen notitie hebben.

## het adres van het spel

`index.html`, `amir-king-of-africa.html`, `SHELL`, `uitCache`, `start_url`, `amir.omleiding`

Het spel is `index.html`, dus het adres is de map zelf (`amir.esthaan.workers.dev`, notities/cloudflare.md; de oude link `nivigon.github.io/amir/` stuurt door), zonder titel erin (sinds 24-12-2026).
`amir-king-of-africa.html` was tot dan het spel en is nu alleen een doorverwijzing naar `./`, met de query en de hash, voor
oude links, bladwijzers en een webapp die voor die datum is geïnstalleerd. Haal hem niet weg.

- `sw.js` bewaart allebei (`SHELL`); een navigatie zonder net valt terug op `./index.html` (`uitCache` in `networkFirst`: eerst `./`, dan `./index.html`). Bij het installeren haalt hij de `SHELL` langs de HTTP-cache van de browser heen (`reload`), anders kwam onder `./index.html` de oude doorverwijzing te staan.
- `manifest.webmanifest` start op `./`.
- Een service worker van voor de verhuizing kan de map nog even met de oude doorverwijzing uit zijn cache beantwoorden (die
  wees naar het oude adres). De doorverwijzing telt daarom in `sessionStorage` (`amir.omleiding`) hoe vaak hij binnen 15
  seconden langskomt en wacht vanaf de derde keer steeds 2 seconden langer, tot de nieuwe versie binnen is.

## versie: welke update er live staat

`versieTijd` (uit `document.lastModified`, bij Cloudflare uit `VERSIE_META` en `versie.json`, zie `notities/cloudflare.md`) heel klein linksboven, en `toonUpdates`: de laatste vijf samengevoegde pull requests van GitHub (`VERSIE_REPO`), met of ze erin zitten (regel 8)

`nieuweVersieKijk` vraagt kort na het openen (`NIEUWE_VERSIE.eerst`) en daarna elke minuut (`NIEUWE_VERSIE.elke`) met een HEAD zonder cache de Last-Modified van de HTML op; is die nieuwer dan `versieTijd`, dan staat bovenin het knopje `#nieuweversie` ("New version available, click to update"), een klik is een gewone herlaad. Daarachter, in `sw.js`: de navigatie haalt de HTML zonder HTTP-cache op (een F5 geeft dus de nieuwste), en `networkFirst` wacht hooguit `NET_WACHT` op het antwoord van de server, niet op het bewaren van de hele HTML in de cache (dat loopt op de achtergrond; eerst won op een trage lijn daardoor de oude versie), en `syncStart` werkt bij elke navigatie de assetcache bij met de hash per bestand uit `offline-assets.json` (`hashes`, `HASHES_KEY`, `syncAssetVersion`): alleen wat veranderd of weg is gaat eruit, en `cacheFirst` wacht daar zo nodig even op (hooguit `NET_WACHT`). Een asset van het net gaat met `no-cache` en krijgt een tweede poging (`haalMetHerkansing`). Ctrl+Shift+R gaat langs de service worker heen en haalt alles opnieuw: zeg testers dat ze F5 of het knopje gebruiken. Staat er na het samenvoegen van een pull request nog de oude datum, dan is GitHub Pages meestal nog bezig: een uitrol duurt zo'n tien minuten, en een nieuwe samenvoeging breekt de vorige uitrol af (dan komen beide pas mee met de laatste).

## globale lichtlaag

kleurwaas over het beeld, volgt de zon van het level; een level stelt hem bij met `licht` in `SCENES`

## muziek per level

`MUZIEK`, `MUZIEK_BASIS` (Dark Africa: bij de start, in het menu, de sandbox en elk level zonder veld `muziek`), `zetMuziek()`: welk deuntje onder welk level loopt. Een level met `stad` en zonder eigen `muziek` krijgt de stadmuziek Market Shadows (`MUZIEK_STAD`, de sleutel `markt`, `music/marketshadows.mp3`); in de sandbox de knop **Stad** onder Muziek, in de Maker **Market Shadows (stad)**. Het eerdere stadnummer Tense Grounding staat nog onder de sleutel `stad` (`music/tensegrounding.mp3`): in de sandbox en de Maker **Tense Grounding**. De oude stadgeluiden zonder muziek staan onder de sleutel `stadgeluid` (`music/citysounds.mp3`): in de sandbox **Stadgeluid**, in de Maker **Stadgeluiden**. De muziek van de Water Court van Ishmul staat onder de sleutel `watercourt`: geen `bg` maar een naadloze lus via de AudioContext (`WC_MUZ`, `wcMuz`, zie "De Water Court van Ishmul" in `notities/multiplayer.md`); in de sandbox **Water Court**

## beeld: de grote of de kleine spriteset

`KLEIN_FAM`, de keuze groot of klein, `zetBron`

`bronW` en `bronH`: de maat van een plaatje in pixels van de grote set. `zetBron` zet `_bron` op hoeveel keer
kleiner de geladen versie uit `klein/` is: 2 voor de helft (de standaard), of de factor uit `KLEIN_BRON` voor
een familie die verder verkleind is (nu geen). `KLEIN_BRON` hoort gelijk te lopen met de
factoren in `DOELEN` in `tools/gen-klein.py`; dat script print de lijst. Tekencode die in bronpixels rekent
(de baviaan: zijn kader, `links`, `grond` en de schaal per bronpixel) leest de maat hiermee
in plaats van met `naturalWidth`, anders komt een half frame op de halve maat. Bij een nieuwe familie in
`KLEIN_FAM`: kijk of de tekencode met `naturalWidth` of `naturalHeight` rekent, en zo ja, laad via `zetBron`
en lees via `bronW`/`bronH`.

## rotsen om op te springen

`rocks`, en het automatisch bijgroeien

## winter: episode Winter World

`WINTER_SRC`, `winterOn()`, `winterPic()`

## bodem en sneeuwdek

het veld `sneeuw`: savanne of rots, en het dek in vier standen

## Feign Death

`SCHIJN`, `schijnDoodVang` (vanuit `hurtPlayer`, `valLand` en `fosforBijt`), `schijnDoodZet` (kantelt zijn frame), `schijnHud` (`#schijn`); per level terug in `restart`

## de rotswand rechts

`cliffs`, het einde van het level

De plaat (`design/cliff.png`, `CLIFF`) is zo hoog als het scherm bij de oude standaardzoom (`cliffAt`: `H * 0.82`),
dus bij `view` 0.8, als de camera meeklimt of met de knoppen op een telefoon komt zijn bovenkant in beeld. Daarom heeft
de plaat sinds 27-11-2026 een afgewerkte top: de oude cliff.png aangevuld in Grok (bron `design/bron/cliff_top_grok.jpg`,
"Edit the reference image. Keep the existing rock cliff EXACTLY as it is ... extend the cliff upward ... give it a
FINISHED top"), met het gras en de steentjes aan de voet eraf, zodat die los als decor kunnen. Het gras aan de voet tekent de
code nu zelf: `KLIF_GRAS` (pollen droog gras die meewaaien, plek en hoogte in Amir), `klifGrasTeken`, niet in de
sneeuw, de stad, het regenwoud, bij een wand met `voor` of een vergrote wand (`s`). De wintervariant komt
uit `tools/sneeuw.py cliff` en heeft nu een sneeuwkap op de kam. Een nieuwe rotsplaat hoort uit dezelfde familie te
komen (hoekig grijsbruin gesteente met facetten): stuur een bestaande rots mee of bewerk het origineel, alleen een
Ishmul-uitsnede als referentie gaf een ander soort steen.

## licht op de runerotsen

`RUNE_LICHT`, `runeLichtMaak`, `runeGrondSchaduw`: de zon op een rots met een rune, uit dezelfde richting als de lichtkaart (`LK.zonHoek`, `zonRechts`); zie "runes op elke rots"

## runeschijf: het losse symbool

`runeSchijf(ctx, x, y, r, {aan, spiegel})`: de houten schijf met de rune, los te hergebruiken

## personages, dorpsdecor

NPC's, `VILLAGE`, de dorpsplaten

## stap voor stap leren spelen

het `tutorial`-systeem (staat klaar, geen level gebruikt het nu)

## gaten in de grond

`gaps`, de overkant, de nevel en de diepte; de laag die eronder doorloopt is `grondDoorlopen`, in de bodemsectie

## het weer: regen, onweer, zandstorm, sneeuw, sneeuwstorm en mist

`WEER`, `weerDoel`, `updateWeer`, `drawWeer`, `weerWind`, `weerGeluid`: het veld `weer` van een level (zie "het weer" hieronder)

De grondmist (`mist` en `mistdik`, `WEER.mist`, `mistTegel`, `mistTeken`): twee lagen zachte vlekken laag over de grond,
voor Amir langs (getekend in `drawWeer`, na de lichtlaag), met een eigen parallax en een trage drift. Hij volgt de echte grond
per strook (`weerOppervlakY`, stroken op dezelfde hoogte samen, anders streepjes), en boven een ravijn ligt er niets. `sterkte`
maakt hem hoger en dichter: `mist` op 1 rond de enkels, `mistdik` (1,7) tot over de knieen. Hij komt trager op en trekt
trager weg dan het andere weer (`WEER.mist.tempo`), dus een punt in `weer` laat de mist echt opkomen. In de sandbox **Mist** en
**Dikke mist** onder Weer. Waar de grond een stap maakt (terras, ravijn) loopt de mist over `WEER.mist.veer` px zacht uit. Open: de kleur is vast (warm wit), 's nachts zou hij mee moeten donkeren met het licht.

## vegetatie, water, doornbos

`props`, `water`, `thickets`

De savanne vegetatie (29-11-2026, goedgekeurd door Tom; platen en maten in `design/savanne/vegetatie/README.md`) staat in `PROPS`
met `veg` (familie: boom, dood, struik, gras) en lui geladen. **Sinds 14-12-2026 staan alle planten stil** (geen `wind` in PROPS, zie `notities/besluiten.md`): wat hieronder staat
werkt weer zodra een plant `wind` terugkrijgt. De parasol-acacia, de drie struiken en de drie warme graspollen hadden
`wind` en worden getekend door `vegwTeken` (via `plantTeken`, in alle drie de prop-tekenplekken): vier windsheets per plant, 8 kolommen,
12 fps, een gesloten lus. `vegwKeuze` kiest `kalm_` of `sterk_` (storm, `gust.weer`, waait altijd naar links via `WEER.storm.dir`) en
`_l` of `_r` naar de wind (de vlaag van nu of de laatste, `vegwDir`), omgedraaid bij `flip`. Een plant wisselt alleen van sheet als
zijn lus rond is (`vegwStap`); de gewenste sheet laadt alvast. Elke plant heeft een eigen fase en tempo uit zijn plek (geen kans),
een vlaag maakt de lus iets sneller (`VEGW.snel`), de engine buigt niets. Sheets die `VEGW.los` seconden niet getekend zijn laten we
los (geheugen: de acaciasheets zijn 8000 px breed).
Een sheet tekenen we niet als plaatje maar uit een canvas: `kleinBak` pakt hem een keer uit en verkleint hem tot de maat
in beeld (maal `VEGW.bak`, 1,1, nooit groter dan het origineel), en `warmBouw` doet dat al achter het laadscherm, op de
maat bij zoom 1. Als plaatje pakte de browser de sheets (25 tot 75 MB per stuk) telkens opnieuw uit: lag bij de bomen
en struiken, en in de proef met drie vensters (`tools/mptest.js --proef --kaart raid`) zakte The Raid naar 2 beelden per
seconde, zodat de host de weg naar de winkel niet haalde; nu 15 tot 25, en het langste beeld ging van 299 naar 81 ms.
Een kleinere plant gebruikt het grotere canvas (`ruim` Infinity), `kleinVrij` laat het canvas mee los met de sheet.
De platen van The Raid gaan door hetzelfde (`raidKlein`). `vol` in PROPS is het deel van de framebreedte dat de plant beslaat
(`propHalfW` en `levelcheck.py`). De stille bomen (acacia hoog, scheef, jong, de baobabs, de dode bomen) zijn gewone props.
De oude boom en struik (`tree`, `struik`, met `boom_sheet.png` en `struik_sheet.png`) zijn weg; alle levels gebruiken de nieuwe.
Wat nog het oude droge gras (`design/drygrass.png`, `VEG.gras`) gebruikt: de polletjes aan de voet van de rotswand, de rand van een
ravijn, bij de hut en de muur, en de voorgrond (`VG_SOORT`, met `struik.png`). Sandbox: Decor, rij Vegetatie. Proefstuk: Test 102.

## de tussenlaag

`TUSSEN`, `tussenTeken`, `tussenBak`, `tussenAuto` (29-11-2026): losse bomen, rotsen (`sav_kopje`, `sav_tafelrots`) en hutjes op zo'n
vijftig meter, getekend na het verre decor en voor de grond, zodat de grond hun voet dekt (`zak`). Twee dieptes (`TUSSEN.diepte`):
dicht (0,48, wazig 0,6, nevel 0,22, parallax 0,78) en ver (0,34, wazig 1,2, nevel 0,32, parallax 0,62). Per soort (`TUSSEN.per`) gaan
lichte stenen en leem eerst wat naar de landkleur (`donker`), en zakt een hut minder weg. Nevel in de kleur van het uitzicht
(`mistColor` half naar `sky[2]`), een keer gebakken per soort en maat. `tussen: true` kiest per vak van 1300 een groepje uit
`TUSSEN.groepen` (niets, boom, boom met struik, twee bomen, rots, hut met boom, dorpje, dode boom), vast per level. Proefstuk Test 103.

## diepte in het savannedorp

`DORP`, `dorpRaamTeken`, `dorpGrondTeken`, `tussenErbij` (3-12-2026, op verzoek: het dorp van The Raid miste de diepte van
Ishmul). De tweede rij staat in de tussenlaag: `tussenErbij` in een level zet extra stukken bovenop de vaste spreiding van
`tussen: true` (dezelfde vorm als een tussen-lijst). Achter staan alleen hutten zonder deur, gat of raam (`hut_rond_achter`,
`hut_koepel_achter`, ook in `TUSSEN.soort.hut`, dus ook in The Raid en Test 103): een opening die je niet in kunt, klopt niet.
Het erfmuurtje (`erf_muur`) is de achtermuur van The Raid met zijn kap en afgebrokkelde einden, zodat een stuk muur ergens mag
ophouden. Alle drie uit `tools/hut_achter.py`. Hou het een dorpje: hooguit een hut achter per open stuk, en niet waar je
anders de bergen of de zon ziet. Voorste hutten mogen half over elkaar: de volgorde in `props` bepaalt wie ervoor staat. De hutplaten (`hut_*` in `PROPS`) zakken
maar 0,003 van hun hoogte in de grond (`sink`): met 0,02 lag de muurvoet op de voetlijn en leek het of Amir op de hut stond; nu staat
de voet net achter de voeten, zoals de tent en de rots van The Raid.
`dorpLicht: true` geeft brandende ramen (`DORP.ramen`, per plaatje gemeten in px van de bron, nu alleen de hoge koepel), een
lichtplas onder elke fakkel en een slagschaduw schuin over de grond (`DORP.schaduw`, weg van de lage zon rechts). Proefstuk
Test 106; in de sandbox onder Savannedorp: Hut achter, Koepel achter, Erfmuur en Village light.

Drie dieptes (3-12-2026, op verzoek: de deuren geven geen toegang, dus de hutten hoeven niet allemaal op de looplijn).
- **Middenrij**: een stuk in `tussenErbij` met `d: 'mid'` (`TUSSEN.diepte.mid`: driekwart, parallax 0,9, weinig nevel), net
  achter de speellaag. Daar mag een hut met deur staan, het is een gewone hut die verder weg staat.
- **Bij een hut in de tussenlaag**: `fakkel: {dx, y, s}` een fakkel aan de muur met gloed en lichtplas, `rook: {dx, y}` rook
  uit het dak, `vuur: {dx}` een kookvuurtje, in Amir van die diepte (`tussenLichtTeken`).
- **Lichtrand** (`DORP.rand`, `dorpRandTeken`, met `dorpLicht`): een smalle warme strook langs de rand van een hut aan de kant
  van de zon, additief, per plaatje, hoogte en kant gebakken.
- **De voorgrondhut** (`voorHutten: [{x, k, s, f, zak}]`, `VOORHUT`, `voorhutTeken`): een hut vlak voor de camera als bijna
  zwart, onscherp silhouet met alleen een lichtrand, parallax 1,45 (sneller dan de grond), zoals Ori en Hollow Knight het doen.
  Staat Amir of een vijand er half achter (het midden van zijn lijf binnen de dichte rij van het silhouet op halve
  Amir-hoogte), dan vervaagt hij in zo'n 0,2 s naar 40 procent en de lichtrand eerder dan het silhouet. Gekozen door de
  opdrachtgever: de hele hut vervaagt, voor iedereen (geen uitsparing, geen verstoppertje voor vijanden).
In Test 106 en sinds 4-12-2026 ook als standaard in The Raid (`MP_RAID_LEVEL`, dezelfde lagen op dezelfde plekken); in Co-op laten ook de teamgenoten de voorgrondhut vervagen. Sandbox onder Savannedorp: **Front hut** (een voorgrondhut voor Amir uit, of weer weg);
de lichtrand gaat met Village light mee.

**De contactschaduw** (`VOETSCH`, `voetSchBak`, `voetSchTeken`, 4-12-2026, op verzoek: de rechte naad waar een hut of een stuk
van The Raid op de grond staat). Onder elke hut (`hut_*`, niet ver) en onder elke laag van The Raid die de grond raakt (wal,
rots, tent, het huis van het dorpshoofd, de kar; niet de kei, de achtergrond, een schaduwplaat of de kap) ligt een zachte,
onregelmatige schaduw: een brede vage vlek die naar links uitloopt (van de lage zon af, `dx`) en een smalle donkere kern vlak
onder de voet. Per plaat een keer gebakken uit de kolommen die de grond raken (onderste tiende van de plaat), de randen golven
met een vaste ruis per plaat. In elk level, ook zonder `dorpLicht`; met de contactschaduw aan tekent `dorpGrondTeken` het oude
trapezium (`DORP.schaduw`) niet meer, de lichtplassen wel. Sandbox onder Savannedorp: **Contact shadow** (aan of uit).
Geprobeerd en afgewezen: de voet met code laten uitvagen of in zand laten overlopen. Achter de voet zit lucht (de stukken staan
op de achterrand van de grond), en zand uit code is een egale veeg naast geschilderde platen: dat zag er slecht uit.

**De voet van een plant** (`PLANTVOET`, `plantVoetBeeld`, `plantVoetPollen`, `plantVoetRij`; level-veld `plantVoet: true`, Tom, 31-12-2026).
De platen van de savanne eindigen onderaan in een rechte snede. Met dit veld staat elke voet op dezelfde lijn (op zijn echte onderkant
gemeten), loopt de onderrand grillig en zacht uit in de grond, wordt de stam van een baobab onderaan breder, en krijgt elke plant een
contactschaduw en een boom een paar pollen. Bomen worden eerst getekend, dan struiken, dan gras. De plaat wordt een keer per soort
gebakken. Hetzelfde veld kleurt de bijna witte rand bovenaan de kleitegel weg (`sgZonderRand`). `tussenWeg: [[van, tot]]` haalt
vanzelf gekozen stukken uit de tussenlaag weg waar er een half achter een terras uit piept. Levels: The First Hunt, The Spear en The Blind
Strike. De oudere levels zonder `plantVoet` staan in `tools/plantvoet_oud.json`; krijgt er een het veld, haal hem dan uit die lijst.

**Het voetdecor** (`VOETDECOR`, `voetStroken`, `voetDecorKies`, `voetDecorTeken`, `voetStrooiTeken`, 4-12-2026, op verzoek:
de rechte naad waar een hut of een stuk van The Raid op de grond staat). Twee delen, allebei met art die er al was en allebei
achter de personages, zodat het nooit een animatie afdekt:
- **Op de hoeken**: per plaat meet het spel een keer welke kolommen de grond raken (`voetStroken`, de onderste tiende van de
  plaat). Op elke hoek van zo'n strook een trekking uit een knikkerzak met een vaste seed per stuk (`VOETDECOR.hoek`: twee
  keer `gras_a`, een keer `gras_b`, twee lege knikkers), 0,025 Amir onder de naad (`voor`). Geldt voor elke hut (`hut_*`, niet
  ver) en elke laag van The Raid die de grond raakt (wal, rots, tent, het huis van het dorpshoofd; niet de kar, de kei, de
  achtergrond, een schaduwplaat, de kap of een trede met `voet`). Een nieuwe prop krijgt het met `naad: true` in `PROPS`
  (`voetDecorProp`), voor een gebouw, een grote rots of een tent met een brede voet.
- **Los over de grond** (`VOETDECOR.strooi`, alleen in een level met `savGrond` en hutten of The Raid): per vak van 1,6 Amir
  een trekking uit een knikkerzak van twaalf knikkers per blok (vaste seed uit de levelnaam), meest leeg, verder een pol, een
  strookje gras of een steentje, op een willekeurige x in het vak en een diepte tussen de naad en net achter de voeten
  (`diep`, deel van de grondband; achteraan iets kleiner). Niet op een terras of boven een ravijn. Zo horen de pollen bij de
  naad bij wat er overal groeit, in plaats van een patroon te zijn.
De hoogte `h` is die van de hele plaat: het gras staat onderin een plaat met ruimte voor de wind. Bewust weinig: een eerdere
versie zette een rand gras (met de lage strook `gras_c`) en kiezels langs de hele voet, en dat werd een nieuwe rechte lijn,
gras voor de deuren en ruis. Niets voor de voeten: wat over de tenen valt, ziet er bij een animatie al snel vreemd uit.
Nooit over een ander stuk (4-12-2026, na een grasstrook die over de rechterkant van de spawnrots hing): elk beeld zet elke hut
en elk stuk van The Raid zijn grondstroken in wereld-x in een register (`voetBezet`, `voetBezetZet`, `voetPlaatStroken`), ook de
treden en de kar. Een hoekpol staat alleen op een buitenhoek van het hele stuk (de stroken van al zijn lagen samengevoegd,
`voetStrokenSamen`), nooit op een trede, en vervalt binnen `VOETDECOR.marge` (0,12 Amir) van een ander stuk (een buurhut, een
trede vóór de rots). Strooisel blijft `strooi.vrij` (0,35 Amir) van elk stuk af. Zo valt er geen gras over een plaat die ervoor
of erachter staat. Nameten: de camera over het hele level schuiven en bij elk getekend stukje kijken of het binnen een stuk
valt dat er niet bij hoort (gedaan voor The Raid: 0 fouten; de oude versie gaf de rots en een koepelhut binnen de wal).
Sandbox onder Savannedorp: **Foot decor** (aan of uit).

## achtergrondlagen, uitzicht per level

`SCENE0` en `SCENES`

Een andere biome (`BIOMES`, `biomeImgs`, `layerImgs`): eigen panelen voor de verre laag, de tweede rij en de middenlaag,
met dezelfde tekenweg (`drawLayer`, `vertePlaten`). Een uitzicht kiest er een met `biome`; de panelen laden pas als zo'n uitzicht
voor het eerst getekend wordt. Nu alleen `regenwoud` (uitzicht `regenwoud`, de warme ochtend, panelen uit `design/regenwoud/`,
een per laag), in de sandbox onder Tijd van de dag, **Regenwoud**. In een biome tekent `drawProps` het automatische savannedecor niet (keien, acacia's, hutjes). Proefstuk: Test 81.

## wolken in de lucht

`STAD_LUCHT`, `luchtWolken`, `luchtWolkenAan`, `luchtWolkKleur`: wolken uit Grok (magenta of groen uitgeknipt) in drie lagen
diepte (`lagen`: ver, midden, dichtbij). Ver is klein, laag tegen de horizon en deels achter de bergen (ze worden voor de
bergplaten getekend), doffer (`waas`: ze lopen op in de kleur van de horizon, `sky[2]`) en bijna stil; dichtbij is groot, hoog
en schuift het meest mee. Elke laag drijft ook als je stilstaat (`drijf`, pixels per seconde). Per uitzicht ingekleurd: de
schaduwkant naar de nevel en de lucht, de lichte kant naar de kleur van de zon (`sc.wolkTint` stelt het bij).
- Buiten de stad: de avondset `design/stad/verte/avondwolk_1..9.png` (lange strepen, oranje verlichte buik, donkere toppen,
  want de zon staat laag). Standaard aan in elk level, niet in de winter; `wolken: false` in een level zet ze uit.
- In de stad alleen met `stad.lucht.wolken` (Ishmul): de middagset `wolk_1..8.png`, gefacetteerd zoals de rotsen.

## De hangende stam (HSTAM) en het stof in het regenwoud

Een bemoste boomstam aan twee lianen (`hangstammen: [{x, h, breed}]`), proefstuk Test 82 in de reeks Test levels
rainforest (`RW_LEVELS`, met Test 81; de knop Rainforest in het Test Lab). Het plaatje komt uit
Grok (`design/regenwoud/hangstam/bron/hangstam_grok2.png`, de scherpere download van 1600x1200 die al doorzichtig is;
de eerste plaat `hangstam_grok.png` staat er nog naast); `tools/hangstam_knip.py` houdt dan de eigen alpha, haalt het witte randje weg en knipt er `stam.png` (de stam met
de knopen) en `liaan.png` (een rechtgetrokken stuk liaan dat naadloos onder elkaar past) uit. Een nieuwe plaat vraagt nieuwe maten in
`HSTAM.bron`, `haak`, `haakRij` en `liaan`. Het spel stapelt de
liaan van de knoop tot een anker `HSTAM.anker` boven de stam, dus ruim buiten beeld.

- **Hangen** (`st: 'hangt'`): een dun platform (`hstamPlats`, met `takel: true` zodat Amir eraan bindt via
  `amirPlat`). Hij slingert uit zichzelf (`swayA`, `swayF`), een landing zakt hem in (`zak`) en zwaait hem mee
  (`landDuw`), met een gesynthetiseerd kraken (`hstamKraak`). Amir schuift mee met de slinger en veert mee op en neer
  (in `hstamUpdate`; anders zakt hij erdoor als de stam terugveert).
- **Raken**: de steek (de hele schacht van Amir tot de punt, ook met de stokken) of een geworpen speer door het raakvak
  van een liaan (`hstamVakken`: van onder de knoop tot `raakBoven` erboven). Ook de lage zwaai (`swbox`) snijdt hem, een liaan per zwaai
  (`st.sweptId`), zodat een zwaai midden op de stam hem niet meteen plat laat vallen; vanaf de stam haal je de knoop,
  vanaf de grond niet bij een stam op de standaardhoogte (190). De speer vliegt door, net als bij het
  touw van de takel. `hstamKnap` speelt de houten tik en de knap (`takelSnap`) en strooit splinters. De liaan breekt op de hoogte waar hij geraakt werd (`hRaak`: de punt van de steek of het midden van de speer, geklemd tussen de knoop en `raakBoven`): het stuk erboven veert op aan de tak (`rest`), het stuk eronder blijft aan de stam en flapt slap omlaag naar buiten (`stomp`). Vanzelf geknapt breekt hij net boven de knoop. De looplijn ligt in het mos (`bron.top` 56), zodat Amirs voeten in het mos staan en niet op de toppen.
- **Half** (`st: 'half'`): de stam draait om het haakpunt van de liaan die nog vastzit tot de losse punt de grond raakt
  (bonk `ton_zwaar.mp3`, stof, een klein stuitje). Na `HSTAM.tweede` (3) seconden knapt de andere liaan vanzelf.
- **Helling**: schuin (`half`) is de stam een dun platform op de hoogte van het bovenvlak onder Amir (`hstamHelling`,
  `hstamHellingVak`); hstamUpdate zet hem elk beeld op die hoogte, ook terwijl de stam nog kantelt (stond hij erop,
  dan kantelt hij mee). Zijn voeten volgen het midden: bij zo'n 14 graden zweeft een voet een paar px, de andere zakt
  in het mos. Het lage eind ligt een stamdikte (zo'n 90) boven de grond: daar spring je op. Met `tweede: false` in de
  stam knapt de tweede liaan nooit vanzelf en blijft de helling (Test 83); `levelcheck.py` telt een stam vlak voor een
  terras als treetje (90 en `h`).
- **Valt** en **lig**: de punt blijft op de grond, de andere kant valt (`valG2`); plat is hij een laag obstakel (geen dun
  platform), met `zwareplof.mp3` en veel stof over de hele lengte. Het afgeknapte stuk liaan veert op (`rest`).
- Sandbox: Terrein, **Hangende stam** (Neerzetten zet er telkens een bij, Weg haalt ze weg).

Het stof in het regenwoud (`RW_STOF`, `regenwoudStof(wx)`): in een uitzicht met `biome: 'regenwoud'` of op een strook
`regenwoud` (grondSoort) geven `puffPic`, `wispPic`, `dustColor` en `stofWolk` donkere humus met een groene zweem in
plaats van savannezand. Een strook savanne in een regenwoud-uitzicht houdt het zand (Test 81 begint zo).

### Een klap in de mist (MIST_STOOT)

Een zware klap op de grond in de grondmist (`mistStoot(wx, kracht, breed, vx)`) duwt de mist weg: een gat dat snel
opengaat (`uit`, `open`) en in de tweede helft van `leven` weer dichtloopt, met een opgestuwde rand die dikker wordt en
opbolt (`rand`, `randOp`, `randB`) en vervaagt. `mistTeken` tekent de mist dan in smalle vakken (`vak`, `stap`), elk op
de dikte van `mistDekking(wx)`. Zonder mist doet `mistStoot` niets. Wie stoot: de hangende stam (een kant 0,6, plat 1
over de hele lengte), een landing van Amir harder dan een gewone sprong (tot 0,7), en de grondklap (0,85, het gat rolt
met de golf mee naar voren via `vx`). Bij een herstart is de mist weer heel.

## De holle stam (HOLSTAM)

Een omgevallen holle boom in het regenwoud (Test 93, sandbox Terrein, Holle stam). Gemaakt in Grok in Toms Chrome; de
lessen en alle afgekeurde versies staan in de projectnotitie `claude/holle_stam_overdracht.md`.

- **Platen** (`design/regenwoud/holstam/`): `schil.png` (de buitenkant, Grok-post 6af92838, wit weggeknipt, de witte zoom
  eraf) en `binnen.png` (de doorsnede, post 320f8104, al in het silhouet van de schil geschaald en op 55%). De Grok-bron
  staat in `bron/`. Beide 2031x576 en precies op elkaar: dezelfde knippen gelden voor allebei.
- **Lengte**: `holstamBak` knipt de plaat in drie stukken (`bron.L`, `bron.R`): linkerkop, middenstuk (`ceil(n)` hele
  stukken, elk `n / ceil(n)` zo breed: een afgeknipt stuk sloot boven niet aan op de rechterkop), rechterkop, met een overloop van `ov` bronpixels. Per stam een keer gebakken op bronmaat (`q._bak`), plus de
  dichte rand: per kolom alleen het bovenste 16% en onderste 10% van de schil.
- **Aankleden** (Tom koos dit uit Grok-art ingame, 23-11): `tools/holstam_kit_knip.py` knipt uit `bron/kit_grok_e4de8c8f.jpg`
  de kit (`kit/`: mos_0..4, hangmos_0..1, zwam_0..3, paddo_0..1, gloei_0, wortel_0, varen_0..1) en uit
  `bron/rand_grok_97898eeb.jpg` de bastrand (`rand.png`, de rechter, met hangend mos). Per stam kiest `holstamRng(q.x)`
  (een vaste reeks, geen kans: elke ronde dezelfde stam) of hij gespiegeld is, een tint, en waar de mosplukken bovenop, het
  hangmos en de zwammen op de bast komen (`holstamAankleed`, in de schil gebakken, daarna `holstamMosKleur`). Aantallen in
  `HOLSTAM.aankleed`. Aan de voet (`holstamVoetTeken`, in `holstamVoor`): wortels uit de koppen de grond in, varens en
  paddenstoeltjes. Losse paddenstoeltjes door het level: `level.zwammen: [{x, k, v, s, f}]` (`k` paddo of gloei).
- **Licht** (`holstamLicht`, gebakken): de zon staat achter de stam, dus een warme rand langs de bovenkant
  (`randLicht`), de voorkant naar onder toe donkerder (`voetDonker`) en de rafelrand bij de openingen gedimd (`kopDonker`).
  Binnen vallen schuine bundels door de openingen (`holstamBundels`, `bundels`). De schaduw op de snede is donkerder.
- **Bastrand**: sta je in de stam (q.vaag), dan loopt de gebroken onderrand van de bast voor je voeten langs
  (`holstamLipBak`, `schorsrand`: 0,48 Amir hoog, 0,78 daarvan boven de looplijn), zodat je echt in de stam staat. Tom
  wilde geen houten vloer: die las niet vanaf de zijkant.
  De bastrand loopt aan zijn twee einden zacht uit (hij was recht afgesneden, een los blok hout).
- **De gids** (29-12-2026): kruipt hij voor in The First Hunt, dan gaat de voorkant ook open (`holstamGids`, al vanaf `HOLSTAM.gids` Amir
  buiten de opening), anders zie je niets van wat hij voordoet. Hij is langer dan Amir, dus de bovenrand ligt dan ook bij de openingen
  voor zijn knot langs (`holstamGidsRand`).
- **Grootte**: `HOLSTAM.hoog` (2,25 Amir) maal `s`. Bij s 1 ligt het plafond binnen op 357 en de bovenkant op 373
  (sprite-eenheden), dus bovenop kom je alleen vanaf iets hogers (de sprong haalt ruim 200). Bij s 0,45 is het plafond
  160: alleen gebukt erdoor.
- **Ligging**: de looplijn binnen (`bron.vloer`) valt op de grond, en de plaat wordt vlak eronder (`bron.knip`, 14
  bronpixels) grillig afgeknipt, met een zachte schaduw op de snede: hij ligt op de grondlaag, niet ervoor (Tom: eerst
  lag hij te ver naar voren). Bovenop loop je op `bron.top` 118, in het mos, zodat je voeten nergens zweven.
- **Botsing**: `holstamDak` geeft een onzichtbare zwevende laag (look 'geen'). readLevel zet hem
  erbij, de sandbox zelf (met `holstam: true`, zodat Weg hem weer vindt). Vijanden blijven op de grond (vloerBij kijkt pas
  naar een zwever vanaf 140 onder de bovenkant).
- **Breedte**: in wereld-px, en die schaalt met het beeld (`nowScale`), net als een kei: zo valt de botsing precies op de
  plaat. Het dak (`holstamDak`, met `hq`) werkt `holstamUpdate` elk beeld bij. Met `anker: 'r'` is `x` de rechterkant in
  plaats van het midden, zodat een stam strak tegen iets vast ligt (de lange stam in Test 93 tegen de treden). Een kleine
  stam (plafond onder Amir) heeft het dak en het vervagen pas 0,16 Amir binnen de opening: je loopt tot in de opening en
  bukt daar.
- **Lagen**: `holstamAchter` (na `hstamTeken`) tekent de binnenkant achter de personages, en de schil als Amir bovenop
  staat; `holstamVoor` (na `tonVoorTeken`, dus na alle vijanden) tekent anders de schil: een vijand in de stam zie je niet
  tot Amir erin loopt. Loopt Amir erin (`holstamBinnen`, in de eerste 7% vanaf een opening loopt het op), dan vervaagt de
  voorkant helemaal en blijft de rand boven dicht; de onderrand begint onder de looplijn (`bron.lip` -6), zodat je voeten
  altijd te zien zijn.
  De uiteinden (`HOLSTAM.open`, 390 bronpixels vanaf elk eind: de opening met de binnenwand en de rand) tekent
  `holstamAchter` achter de personages, alleen de romp ertussen (de zijwand) tekent `holstamVoor` ervoor
  (`holstamKlem`). Anders lag de rand van de opening over wie erin liep, alsof hij van achter de stam kwam (Tom, 28-11:
  Amir in de kleine stam van The First Hunt, die pas binnen vervaagt, en de gids, die niets laat vervagen).
- **Vuurvliegjes** (`vlieg: true`): binnen 0,5 donker in plaats van 0,3, en twaalf stipjes (`holstamVliegStap`) die
  zweven en knipperen. Een steek (`holstamUpdate`, op atkFrame), de lage zwaai (`holstamZwaai`, een keer per sweepId) of
  een vijand die sterft (`vijandDood`) roept `holstamSchrik` aan: hooguit vier in de buurt flitsen op, schieten weg met
  een zigzag en sterke demping, blijven binnen de stam en vliegen dan door de dichtstbijzijnde opening naar buiten (omhoog
  of opzij). Na 4 tot 6,5 s komen ze rustig door een opening terug naar hun plek. Geen sporen: losse stipjes.

### Savannesoort en boma (`HOLSTAM_SOORT`, `HOLSTAM_BOMA`)

Met `holstamSoort: 'savanne'` op een level gebruikt de stam de platen uit `design/savanne/holstam/` (droog gebleekt hout,
Grok-edits van de regenwoudbronnen: schil f814dda3, binnen da68db84, rand 80ac0c12, bronnen in `bron/`). Omdat het edits
zijn liggen ze precies op de regenwoudplaten (98% overlap), dus alle `bron`-knippen gelden ongewijzigd. Geen mos, geen kit,
geen voet (wortels/varens), eigen licht (`holstamSoortZet` zet de waarden per level terug of om). Met `boma: true` op een
stam ligt er een wal van doorntakken bovenop (`design/savanne/holstam/boma.png`, Grok 08282799, getekend in
`holstamBomaTeken` achter de schil, met een donkere laag erachter) en wordt het dak `(1 - zak) * h` Amir hoger: ruim boven
de sprong (208), dus alleen kruipend kom je erdoor. The First Hunt gebruikt dit (`{x, s: 0.45, n: 0.5, boma: true}`). Projectnotitie: `claude/savanne_holstam_opnieuw.md`.

### Gaten in de schors (`HOLSTAM.gat`)

Een steek of lage zwaai binnen in de stam raakt de binnenwand op de speerpunt (`holstamSlag`). Elke slag spat scherven
(bleke houtsplinters, schorsbrokken, mosplukjes, uit `design/regenwoud/holstam/gat/`, Grok-post 11874e58) en kruimels; af
en toe (`kans` 0,3, hooguit 6) blijft er een klein gat. Met `hol: {dx, inhoud, goud}` op een stam zit er een verstopt hol
in de wand: een haarscheur met af en toe een warme zweem, en vier slagen erop breken hem open (`gat_0` tot `gat_4`,
Grok-post 1cc7330a, elk een stand). Bij de laatste slag schudt het beeld en vliegen er stukken in perspectief langs de
camera (`holstamLens`, zoals de tonnen bij Nyundo, maar ze raken de lens niet). Dan gloeit het hol en E steekt je arm
erin: Amir graaft even (`HOLSTAM.gat.zoek`, geschraap van `stofveeg.mp3`, een tik hout en vijf korte ruisstoten als
droog blad, `holstamZoekGeluid`), en dan valt er een kalebas uit (met `zegelontdek.mp3`), of met `inhoud: 'goud'` goud
(`holstamGatE`, `holstamVondst`). Met `inhoud: 'ruimte'` is het een lege ruimte erachter (dieper donker met ringen van de
nerf, E vindt alleen blad en botten), met `inhoud: 'uitzicht'` breek je dwars door de wand: het gat (een grillige
veelhoek, `holstamUitzichtVorm`) wordt uit de binnenkant geknipt en je ziet de gewone achtergrond op zijn plek, met de
bast eromheen (`holstamUitzichtRand`) en daglicht naar binnen; geen E. Met `inhoud: 'ingang'` zit het gat laag bij de vloer
(`ingangH`) en groter, en E kruipt erin: een fade (`holstamFade`) naar een eigen hol ver links van de klif (`holstamDen`,
`HOLSTAM.gat.hol`), net als binnen een huis een strook met eigen wanden (`holstamDenKlem`), camera (`binnenCamKlem`) en
zonder klif (`endWall`). Daar ligt de vondst (`vondst`: een kalebas, of `'kist'` een schatkist), en E bij de opening rechts
brengt je terug. Een uitzicht zit hoger
(`uitzichtH` 0,82, of eigen `h` in Amir). De laatste slag breekt met `ton_breek.mp3`. `kruis: true` (alleen een testlevel)
zet een rood kruis met de soort en de stand erbij. Sterf je, dan is alles
weer dicht (`holstamReset`). Sandbox Terrein, Holle stam, **Met hol**; Test 93 heeft een hol in de eerste en de lange stam.

## De schachtboom (SCHACHTBOOM)

Een reuzenboom in het regenwoud met tussen zijn wortels een gat naar een gang (Test 95, `level.schachtbomen: [{x, s}]`).
De art komt uit Grok (bron in `design/regenwoud/schachtboom/bron/`, knippen met `tools/schachtboom_knip.py`):
`boom.png` (alleen boven de mosrand, er staat geen stam onder de grond), `deksel.png` (wortels en mos over het gat) en
`schacht.png` (het donkere gat door de mosgrond, over het ravijn van het spel heen getekend).

- readLevel zet een gat in `gaps` (breedte `SCHACHTBOOM.gat` Amir, op het beeld van dat moment, net als de holle stam) en
  links daarvan een onzichtbare muur in `zwevers` (`look: 'geen'`, `onder: 0`, `h: 4000`). Er hoort een holte onder te liggen.
- Vallen gaat zoals elk gat boven een gang; valschade alleen als het level `valschade` heeft. Bij de landing (na een val van
  ten minste een halve Amir) een wolk humus naar twee kanten (`schachtLand`).
- Het deksel vervaagt tussen `open[1]` en `open[0]` Amir van het gat.
- Tekenen in de pas van de holle stam (`schachtTeken`, na `holstamAchter`): de schacht, de boom (de bovenste rijen van de
  plaat rekken door tot boven in beeld) en het deksel.
- Het regenwouddecor (`rw_<soort>_<1..3>` in `PROPS`, `design/regenwoud/decor/`, `tools/rw_decor_knip.py`): reuzenblad,
  bemoste kei, boomvoet, leeuwenschrijn en paddenstoelen, elk drie ontwerpen; lui en alleen met de hand.
- Open: eigen art voor de gang (nu de grijze rotswand van de holte), sandboxknop (de sandbox heeft geen gang), en de
  decorplaten opnieuw ophalen op volle kwaliteit (nu schermafdrukken op schaal 0,64).

