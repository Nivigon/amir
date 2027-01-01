# Ring of Ravens

Een nieuw **rare** item (blauw, geen epic; Tom, 29-12-2026): een ring die een raaf op Amirs schouder zet. Hij krast af en toe, en in een
gevecht jaagt hij met je mee. **Stand:** een zeldzame drop van Joyembe in
**Joyembe: Test 2** (speer), en bij de vuurspuwer standaard aan in **Mwenge 14: Ring of Ravens** (`VUUR_14`) en met de sandboxknop **Raven** (`#sbraaf`, `sbRaaf`). Meer dan de jager doet de ring niet: rare krijgt geen extra bonus.

Nog te bouwen: de drop in Survival en Co-op (alles behalve de tutorial en The Back Streets).

## De ring en de drop (`RING`, `joyRingStap`)

- `RING.soort.raaf` is het ding; `buit_ringen` (`ringStand`) is `{ tas, aan }`: hooguit `RING.max` (2) om. In de tas kost een ring een plek, gedragen niet. De vakken `ring0` en
  `ring1` staan in `INV_UITRUST`, onder Worn. Om: `ringOmdoen`, af: `ringAf`, oppakken: `ringKrijg` (op de grond `losTassen` met `d.ring`), laten vallen: `ringNeer`.
- Een nieuwe ring: een regel in `RING.soort`, met `aan` en `af` voor wat er bij het omdoen gebeurt.
- De drop (Tom, 29-12-2026): niet uit de Mystery Bag, maar van Joyembe zelf. Is hij dood, dan landt Rosa op hem en trekt `joyRingStap` uit een knikkerzak (`level.joyRing`,
  in Test 2 1 van de 2, ruim om te testen; de echte kans kiest Tom nog). Niets: Rosa vliegt weg (`raafGaat`). Wel: de ring ligt naast hem en Rosa wacht op zijn lijk tot je
  hem omdoet; dan vliegt ze naar je schouder (`joyRosaGeef`, `rosaKomt`) en pas daarna is het level klaar. Doe je hem af, dan vliegt ze weg.
- Het plaatje `items/buit/ring_raven.webp` komt uit Grok (`db41c4e8-8109-48d5-b92d-829a5b59e1fc`, origineel in `items/buit/bron/`), geknipt met `tools/ring_knip.py`: de veren iets
  lichter, want het vak is bijna zwart. De ringvakken zijn hoger dan de andere, met een felle blauwe rand en een gloed achter de ring (`.invuit.ring.zeld-rare`). Een aangeklikt vak heeft een gouden rand.

## Rosa kiest jou: de ring gaat om (`RKIES`, `rosaKiest`)

Voorstel van 30-12-2026, wacht op het oordeel van Tom; nu alleen in Joyembe: Test 2. De eerste versie (schaduwvleugels achter Amir) vond hij heel matig: suf, niet episch.
Zijn idee: het weer slaat om, donder, tekst in beeld, en een flits die een kale boom laat zien die er niet staat. Zit Rosa op het lijk en doe je de ring om, dan gaat de tas dicht en speelt `rkies`:

- `kijk` en `weg`: het trekt langzaam dicht (`RKIES.donker`) met gerommel in de verte (`RKIES.rommel`, de donderslag vertraagd), wolken zakken voor de zon, regen en wind (`rkWeer` legt de bui over het weer van het level), Rosa krast en verdwijnt omhoog in het donker.
- Eerste klap (`RKIES.flits[0]`): achter Amir staat een reuzenboom vol raven (`dood_breed` als silhouet, takken in `RKIES.zit`). De flits dooft rustig uit, alleen hun rode ogen blijven
  (`rkOog`). Tekst: "A raven flutters into sight."
- Tweede klap (`flits[1]`): de zwerm barst los (`rkZwerm`, een paar vlak langs de camera) en Rosa vliegt met een rood spoor om Amir heen (`RKIES.pad`, `rosaJ.fase` is `boog`).
- `land`: de gewone landing, de camera kruipt dichterbij, het licht breekt achter hem door de wolken, veren. Tekst: "It is bound to you." Daarna trekt de bui weg.
- Twee flitsen en geen geknipper (Tom noemde dat bij het amulet discolicht). `rosaKiesAchter` tekent voor Amir, `rosaKiesVoor` erna, `rosaKiesTekst` over de regen heen; `rkKlaar` bakt boom en wolken een keer.
- Zonder lijk, en in Co-op en Survival, komt ze gewoon aanvliegen (`rosaKomt`). In Survival bind je hem alleen tussen de rondes, op een speciale plek of bij iemand (Tom, 30-12-2026); zie hieronder.

### De lange scene op het dak (`RKIES_DAK`, `rosaKiest('dak')`)

Voorstel van 31-12-2026, wacht op Tom; het spel roept hem nog nergens aan. Ruim dertig seconden, op het hoogste dak van Ishmul: inzoomen, rust, langzaam donker tot bijna zwart (`rkNacht`), dan
pas regen, dan gefluister en de rode ogen een voor een, en pas daarna de eerste klap. Alle tijden staan in `RKIES_DAK`, de rest erft van `RKIES`; de scene leest ze uit `K.R`.

- Op een dak wordt het huis een donker silhouet voor de boom (`rkHuis`); `rkRand` geeft de kartels voor Amir (`stadKanteelVoor`) dezelfde kleur, anders bleven die licht.
- `body.rkfilm` verbergt alles wat over het beeld staat; Enter slaat over (`rkToets`), de knop staat in de onderste balk.
- Geluid: `sounds/raaf/fluister.mp3` is het gefluister van Jeradi (`sounds/jeradi/fluister_*`), achterstevoren, in lagen en met echo; `sounds/raaf/amka.mp3` is Kovu die "Amka" (word wakker) zegt
  (`sounds/kovu/stem3.mp3`), langzamer en met echo. Allebei met ffmpeg uit wat er al was, niets nieuws uit ElevenLabs.
- Voorstel voor de plek: eerst langs Bibi Shani, tussen de rondes. In Ishmul doe je hem om op het hoogste dak, eventueel word je erop geholpen. Op de savannemappen (The Dye Court) ga je door
  een deur bij Bibi naar een heel klein stukje level met een kale boom. Dat stukje is er nog niet, zie hieronder.

### De binnenplaats met de boom (`RAAFBOOM`, `RAAFBOOM_LEVEL`, The Raven Tree)

Gekozen door Tom: een plein in het savannedorp, avond, de boom groot in het midden. Alle huizen staan met de rug naar je toe, zonder deur; alleen het huis van Bibi Shani heeft een deur, en dat is
het huistype waar ze op de kaart woont (`hut_koepel_groot`, The Raid). De boom is voorlopig `dood_breed` op 2,0. Maten in wereld-x, met `view: 0.41` en de boom op -1400:

- achter de muur: `hut_rond_achter` -1870 (1,12), `graanschuur_breed` -1610 (0,98), `hut_koepel_achter` -1010 (1,08); de muur: `erf_muur` -1400, -3100 en 300 (1,2)
- huizen: `hut_koepel_hoog_achter` -640 (1,2), `hut_koepel_groot` -250 (1,05, de deur), `hut_koepel_achter` -2210 (1,15), `hut_rond_achter` -2560 (1,35)
- `put_steen` -1985, keien om de voet, `buffel`, `schild_gespleten`, twee `kof_kruik`; in de boom alleen twee stille raven (`RAAFBOOM.raven`), geen hangers (Tom)
- licht: `dorpLicht`, `fakkels` op -490, -1030 en -1800; grond: `grondSoort` plein
- een zwarte voorlaag als kader (`raafboomBak`, een keer gebakken): een hutdak linksonder, gras en struik langs de onderkant, kale takken rechtsboven; nooit voor de boom
- `hut_koepel_hoog_achter` is de toren zonder deur (`tools/hut_achter.py`), met een bos takken (`kof_takken`) ervoor

Het spel: onder de boom (`raafboom.bij`) staat "E: equip ring" boven zijn hoofd (`raafboomMag`), en E doet de ring om (`raafboomE`) en start `rosaKiest('boom')`. De scene is `RKIES_BOOM`, de lange
versie met de echte boom als silhouet (`boom: 6.6` is precies `dood_breed` op 2,0; verander je de een, dan ook de ander). Eerst gaan de ramen van de toren een voor een dicht (`luiken`), dan waaien de
fakkels uit (`fakkels`, `raafboomVuur`), dan pas wordt het donker; na de landing brandt alles weer en zijn de twee raven weg. De camera staat stil op de boom (`raafboom.vast`) en gaat bij de landing naar Amir (`camUpdate`).
`raafboom.geef: true` legt de ring in je tas: alleen voor het testlevel. Nog te doen: de deur bij Bibi hierheen, en de ring alleen hier (of op het dak in Ishmul) laten binden.

### Bij de boom van The Broken Tower (`RKIES_TOREN`, voorstel, 1-1-2027)

Dezelfde scene bij de grote boom naast de toren (`dood_hoog` op 1,53, gespiegeld, met het skelet aan de tak). De code staat klaar, maar de map gebruikt hem nog niet: daarvoor krijgt `MP_TOREN_LEVEL`
een `raafboom: {x, soort: 'toren', bij: 150}`, met `x` uit de prop (die hangt aan huis 3). Zonder `vast` volgt de camera Amir gewoon, en is er geen zwarte voorlaag. In de bliksem wordt het skelet mee
zwart en zwaait het door (`hangt`). De gewone raven van Kofara zitten er tot de eerste klap en zijn na de tweede weg. De takken voor de raven (`zit`) zijn gemeten op het gespiegelde plaatje.

## Amir met de speer (`ROSA.speer`, `rosaSpeerVang`)

`design/raaf/schouder_speer.json` (`python3 tools/raaf_schouder_speer.py`, uit de zonekaarten van Mkuki) zegt per beeld waar zijn schouder is, vlak achter de schuine band: staan, rennen,
sluipen, bukken, springen en de flinch. In een aanval, een rol of een worp is er geen plek en vliegt ze los boven hem. De plek is gerekend vanaf zijn voeten (`b`), want elk
beeld heeft een ander canvas. Zijn er nieuwe beelden van Amir met de speer, draai het script dan opnieuw.

In een paar renbeelden zit de band achter zijn arm, en in de flex (`idle/flex`) onder een doek. Tot 30-12-2026 had ze daar geen plek en sprong ze omhoog, bij het rennen elke pas.
Het script (`vul`) rekent die plek nu uit zijn hoofd. Nakijken, per wapen elke beweging: `node tools/joyembe_test.js --deel zit [--wapen speer|stok|vuur]`.

Met de **stokken** (`ROSA.stok`, sinds Test 121) is haar plek een vaste afstand vanaf het amulet op zijn borst (`amulet.json`): staan, idle, rennen, sluipen, springen, bukken en de flinch.

## De naam: Waridi en Rosa

In teksten voor de speler heet de raaf **Waridi** (Swahili voor roos). Tom en de code noemen hem **Rosa**: `ROSA`, `rosa*`, en bij Joyembe `s.rosa`, `JOY.rosa`,
`joyRosa*`. Het is een en dezelfde vogel: eerst van Joyembe, later op jouw schouder. `RAAF` en `raaf*` zijn de gewone raven van Kofara en de gedeelde tekencode.
De jachtbeelden (`raafJaag`, `raafVliegTeken`) gebruikt Joyembes raaf ook (`notities/joyembe.md`).

## Hoe ze eruitziet (`rosaImgs`, `tools/rosa_kleur.py`)

Anders dan de gewone raven (Tom, 29-12-2026, versie B): rode veerpunten, een rood oog dat heel licht gloeit en een rode snavelpunt, overal waar ze meedoet, ook bij Joyembe. Haar vellen staan in `design/raaf/rosa/`,
in dezelfde vorm als die van `design/raaf/`; die blijven zwart, want ze zijn ook van de raven van Kofara. `python3 tools/rosa_kleur.py [set]` kleurt ze. Per beeld staan het
oog, de snavelpunt, de poten en de schouder in `tools/rosa_punten.json`, met de hand gemeten; een beeld zonder `oog` heeft zijn oog dicht of uit beeld. De gloed is `GLOED`.
Nieuwe beelden van de raaf: eerst de knipper, dan de punten, dan dit script.

## In de code (`ROSA`)

- Aan: de ring gedragen, of `ringen: ['raaf']` in een level (`rosaAan`, `ringRaaf`), geladen in `stokLaadLevel` (`rosaLaad`).
- `design/raaf/schouder.webp` (in het spel `rosa/schouder.webp`) is het vel (twee beeldpunten per spelpunt), `design/raaf/schouder.json` zegt waar elk plaatje staat (`vak`:
  x, y, breed, hoog, en het punt tussen zijn poten) en per set en beeld van `VA` waar hij zit (`sets`): `[x, y, kijkhoek, draaiing,
  vleugelbeeld, laag, hoofd]`. x en y op het doek van `VA`. Vleugelbeeld 0: dicht, een min: gespiegeld. Laag 0: voor Amir, 1: achter hem,
  2: achter zijn fakkel. `hoofd`: een ovaal van Amir die voor de raaf blijft. Staat hij in een beeld verkeerd, pas dan dat getal aan.
- `rosaVleugel`: in de lucht slaat hij met zijn vleugels, na de landing gaan ze dicht. In de draai van `slag2`, in `stoot`, `rol` en
  `neer` staan de vleugels vast in de json.
- `rosaStap`: een veer laat zijn lijf achter zijn poten aan komen; de poten blijven staan. Breekt de rol af, dan vliegt hij terug.
- `rosaTeken(w, h, laag)`: laag 0 komt na `persLicht`, anders loopt de lichtrand van Amirs hoofd over de raaf.
- Met de raaf staan de balkjes `ROSA.balk` Amir hoger, zodat zijn vleugels vrij zijn.

## De jager (`ROSA.jaag`, `rosaJ`, `rosaJaagStap`)

- `rosaJ.fase`: `zit` (op de schouder), `op` (schrikt op), `cirkel` (rondje boven Amir), `aanloop` (kraait en vliegt schuin boven zijn prooi),
  `duik`, `klap` (de klauwen raken), `klim`, en `land`. Hij vliegt op zodra een vijand in
  beeld Amir ziet, hoe ver die ook staat (`rosaProoien`, `rosaGemerkt`), en duikt binnen `bereik`. Wie nog niets merkte telt niet, zodat hij geen
  sluipaanval bederft. Let op: hyena's, slangen en schorpioenen zetten `zWacht` nooit uit; daar telt `zZag`.
- Een duik per 6 seconden (`koel`), de eerste al na 1. Hij doet 0,35, een derde van een gewone klap van de fakkel (1), en breekt de aanval af
  (`rosaRaak`, via `vsTref`). Een Reinier (elite) of baas verliest wel leven, maar slaat door; de laatste klap is daar altijd van Amir. Een schild houdt de klap tegen.
- Is het 1,1 s stil, dan landt hij, van achter Amir in diens kijkrichting. Lukt dat 4 seconden niet, dan landt hij hoe dan ook.
- Krassen (`kra`): een knikkerzak met 7, 11 of 16 seconden, alleen als het rustig is, en een keer na elke landing.
- Beelden: `duik` (`raak`: het beeld van de klap), `klim`, `bocht` (van links naar rechts; andersom gespiegeld) en `land` (anker op zijn
  poten) uit `jager.json`; het gewone vliegen is `opzij` van de raven in Kofara. Geluid: `sounds/raaf/`, volumes in `ROSA.jaag.geluid`.
- `rosaLaad` roept `laadNodig('koe')`: anders gooit `koeVrij` de beelden van de raven tijdens het laden weg en blijft het laadscherm 40
  seconden staan.
- Bekend: draait Amir zich om terwijl de raaf neerstrijkt, dan springt de raaf in een beeld mee om. In Co-op is de jager nog niet gebouwd.

## Keuzes

- In de rol kan hij niet blijven zitten: hij vliegt op, fladdert boven Amir mee en landt weer.
- Gaat Amir dood, dan blijft de raaf op hem zitten. Wegvliegen kan ook.
- Mwenge 14 is een kopie van `KLEI_1` (een straat, vijf bandieten, twee hyena's, een makkelijke schildbandiet), met de basiskit van Mwenge 13.
- Bekend: halverwege de draai is hij heel even weg achter Amirs hoofd, en op het lijk van Amir blijft hij stil zitten.

## Bronnen en nakijken

Draai via de rug 5a757ba1-3305-4dc8-b29c-bf7ff2c6e952, draai via voren f690b7ec-cb6d-4074-9c48-a03404446f8d, fladderen
2941d308-5d32-4889-b851-c7d2a7f430ea, in `design/raaf/bron/`. De plekken zijn eerst in de Animeer tool Amir vuurspuwer gezet
(https://claude.ai/artifact/KK7c8ZAgN7xXazsfGMxXjk) en daarna op de spelbeelden overgezet; de bouwscripts staan in de projectbestanden
(`ring-of-ravens/bouw/`). De jacht: duik bf23e8b8-5613-4240-85bf-2a16348edc63, opstijgen e7910164-0793-4266-bbb7-f2ae64b3b0d4,
omdraaien in de lucht 4d44d7d3-cfdf-40be-a79b-bfb8fa9e565e, begonnen vanaf de klauwpose 85909e92-9d69-41de-96b0-d1dfe88caaec. Kijk een nieuwe plek altijd vier keer vergroot na: de poten horen op de schouderband te staan.

`node tools/raafschouder_test.js [map]`, en per beweging `node tools/vuuramir/kijk.js <map> [actie ...] --level=14`.
