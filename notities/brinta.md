# Brinta (werknaam), de oude dierenhandelaar

Een elite van de bandieten met een robijn (geen baas, regel 12). Ze heeft een brandijzer in een hand (ronde kop met een M en een robijn) en gooit een
zak met haar slang. In het spel sinds 30-12-2026 in **Brinta: Test 1** (Elite tests, `BRINTA_1`), op verzoek van Tom. "Brinta" is een werknaam.
N'dondo leest je, Reinier zet druk, zij verdeelt je aandacht: zijzelf of haar slang.

## Hoe het in de code zit

`BRI` (getallen en schuiven), `makeBrinta`, `makeBriSlang`, `updateBri`, `briBaasStap`, `briSlangStap`, `briRaak`, `briTeken`. Allebei staan ze in
`reinieren` met `s.br` (`'baas'` of `'slang'`), net als Reina en N'dondo. Zo raken alle wapens ze vanzelf (het tekenblok van Reinier). Alle afstanden in Amir.

- **Rennen**: tot 2,7 Amir, en dichterbij (2) als ze weer mag slaan.
- **De uitval** (`briUitval`): 0,6 tot 0,9 s inzakken en opladen (het merk gloeit op), dan in 0,2 s een kleine Amir naar voren; 1 leven. Bukken,
  springen, rollen en een stap terug helpen. De weg en de tijden per beeld staan in `enemies/brinta/brinta.json` (`anims.uitval`: beeld, ms, weg).
- **De zak** (`briGooi`): binnen 1,5 tot 5,5 Amir. Hij landt 1,1 Amir voor je en de slang komt eruit. Raak je haar tijdens het uithalen (dubbel),
  dan valt de zak voor haar eigen voeten.
- **De slang is haar huisdier** (Tom, 30-12-2026): 4 levens, kruipt naar je toe, spant (0,75 s) en springt 1,75 Amir. Een beet kost 1 leven en je loopt
  1,5 s trager (`briLoopK`). Mist hij, dan ligt hij 1,3 s plat en telt een klap dubbel. Op nul gaat hij niet dood: hij kruipt terug in de zak.
- **De zak oprapen**: met de slang er weer in rent ze naar de zak en raapt hem op (1,2 s). Dan is ze open: dubbel, en een klap breekt het af. Sta je
  bij de zak, dan moet ze eerst langs je. Pas 15 s nadat de slang op nul stond gooit ze hem weer.
- **Nooit samen** (`briBeurt`): tussen haar uitval en zijn sprong zit minstens 0,8 s.
- Haar levens: 12 (N'dondo 14), omdat haar slang ook 4 levens heeft. De getallen zijn een eerste gok van Claude, Tom nam het voorstel over.
- Het paneel **Brinta: tune** rechtsonder heeft een schuif per getal, en aan of uit voor de uitval en de zak, om een deel apart te proberen.

## Wat nog voorlopig is

- **Haar beelden** komen uit de originele Grok-clips in `enemies/brinta/bron/` (Tom, 01-01-2027: "ik wil wel scherpte hebben in beelden"), met het brandijzer in code erop. Eerst waren het schermopnames, en die waren zacht.
  De loop (`l_`) is helemaal uit het origineel gesneden, in een keer op maat. Bij de andere beelden bleven plek, maat, kleur en brandijzer gelijk en zijn de fijne lijnen uit de clip overgezet: `bouw/scherp/reg.py` zoekt bij elk beeld
  het clipbeeld, `scherp.py` zet de lijnen over, `meet.py` meet de scherpte (projectmap `brinta/dierenhandelaar/`). Snijd je iets opnieuw, neem dan het origineel en maak het niet nog eens scherper.
- **Gooien, bukken (in Test 1), geraakt en dood** lenen beelden van de uitval, met wat kantelen in code. De zak is het plaatje van de Sack o' Fangs.
- **Haar rand en kleuren** zijn sinds 01-01-2027 op maat gezet: in de Grok-clips verdwijnt de dunne zwarte rand van het ontwerp bijna helemaal, en haar kleren waren te roze. `scherpst/lijn2.py` (projectmap
  `brinta/dierenhandelaar/`, met `RB=0 RI=.45 BINNEN=.6`) zet op elk beeld een dunne rand binnen het silhouet, maakt de plooien iets donkerder en trekt de kleuren naar het ontwerp; het gloeiende ijzer blijft gelijk.
  Elk beeld kreeg 3 punten marge (`x`, `y`, `w` en `h` in de json zijn mee). Draai hem nooit twee keer over dezelfde beelden. De rand meet je met `scherpst/randmeet_alle.py`, niet op het oog: Amir zit rond 1,1, Brinta op 1,25.
- **De slang** is de zandslang, omgekleurd naar haar eigen ontwerp (de stekeladder, geparkeerd): `python3 tools/slang_kleur.py brinta`.
- **Haar stem** is die van Reina, lager afgespeeld.
- Ze staat niet in de sandbox, de Maker, het Kill Book, Co-op of Survival. In Co-op is ze niet nagerekend.

## Test 2 (`BRINTA_2`, `level.brintaTwee`)

Hetzelfde veld met de rest van haar gevecht. Test 1 verandert er niet door: alles hangt aan `briTwee()`, haar gedrag staat in `briBrein2` en de beelden
komen uit `brinta2.json` (`briLaad2`, `briB`, `briIm`), die Test 1 niet laadt. Een animatie vervangen: nieuwe beelden en `anims` in dat bestand
(`bouw/ani6.py`, `ani7.py`, `export2.py` in de projectmap); de code kent alleen `w_105` (de zak gaat los), `n_24` (begin van de lus) en `raak`.

- **De worp**: 1,1 s losrukken en uithalen (dubbel, de zak valt dan bij haar), dan vliegt de zak stevig (8,5 Amir per seconde) en met een lichte boog op borsthoogte op je af,
  tot 7 Amir ver (Tom, 31-12-2026: harder, minder boog, verder; 13 en helemaal vlak was te hard; het is een schadeworp). Raak: 1 leven, hij valt voor je voeten. Bukken en springen helpen;
  mist hij, dan landt hij 1,6 Amir achter je en komt de slang daar vandaan.
- **Twee zakken, op is op** (Tom, 31-12-2026, `s.zakken`, `briWilZak`, `briSlangen`): de eerste zak gooit ze vroeg, de tweede zodra ze op de helft van haar levens zit. Leeft de eerste slang dan nog, dan zijn er twee
  tegelijk. Sta je te dichtbij, dan stapt ze hooguit 1,2 s weg en gooit dan toch. Elke slang heeft 3 levens (schuif `slang2`) en gaat dood (`st` is `'sterf'`): de doodsbeelden van de knockslang in haar kleuren
  (`tools/slang_kleur.py brinta`), 3 s liggen, dan vervagen. Zij heeft hier 14 levens (`hp2`). Oprapen bestaat alleen nog in Test 1; de beelden ervan (`p_*`) zijn uit de map.
  Zij en haar slangen slaan nooit samen (`briBeurt`, 0,8 s ertussen), ook niet tijdens een worp. Kruipen de slangen op dezelfde plek, dan maakt de achterste ruimte.
- **Het duel** (`briDuel`): zakken op en beide slangen dood. Dan is een op de twee aanvallen een storm (gewoon een op de drie) en twee op de vijf uitvallen een schijnaanval (gewoon een op de vier).
- **Vastbranden** (idee van Tom, `briBrand`): raakt de uitval je op de grond, dan zit je 1,2 s vast. Een kwart leven meteen en drie keer een kwart erna,
  samen een leven. Elke druk op de aanvalstoets scheelt 0,12 s. Ze drukt rustig door (`n_24`, `briBrandLeun`), het ijzer ligt vol op zijn
  borst, er komt stoom af en het scherm trilt licht (`BRI.beef`); Amir houdt het eerste beeld van zijn flinch. De slang komt intussen dichterbij, maar bijt pas als je los bent. In de lucht geraakt is een gewone klap.
- **Het smijten** (idee van Tom, 31-12-2026, `BRI_SMIJT`, `briSmijtStap`, `briBrand.fase` is dan `'smijt'`): na het branden draait ze door en gooit ze hem voor de camera langs naar de andere kant, 3,6 Amir ver. Geen extra
  schade (schuif `smijtS`). Hij ligt 0,3 s en komt in 0,42 s overeind, onkwetsbaar tot 0,9 s erna. Wie minstens drie keer op de aanvalstoets drukt (`BRI.losDruk`) komt los en wordt niet gesmeten. Haar beelden zijn `s_*x`
  (`bouw/smijt_beelden.py`, `bouw/export3.py`: de worp gespiegeld). Amir heeft er geen eigen beelden voor: zijn gewone beeld draait om zijn borst (`briAmirZet`), liggen en opstaan is de val van NEER achterstevoren (`briLigK`). Zo werkt het met elk
  wapen en elke outfit. Een muur of gat stopt hem.
- **De storm**: een op de drie aanvallen (met de stokken breekt hij je blok, zie onder). Ze neemt eerst afstand (dat is het teken), zakt in en rent met 4,9 Amir per seconde door. 2 levens. Mist ze, dan
  hijgt ze 1,75 s: elke klap dubbel en ze blijft staan. Ze loopt haar eigen slang omver (2 s plat).
- **Het neerdrukken** (idee van Tom, 31-12-2026, `BRI_DRUK`, `briDrukBegin`, `briDrukStap`, `briBrand.fase` is `'druk'`): raakt de storm je op de grond, dan duwt het ijzer je achteruit en val je op je rug. Zij stapt door
  (reeks `druk`, beelden `k_*`), heft het ijzer en drukt het met twee handen op je borst. De treffer kost de helft van `stormS`, de andere helft brandt in vier tikken weg (schuif `druk`, 1 s): samen 2 levens. Rammen op de
  aanvalstoets helpt ook hier. Daarna 0,22 s liggen, 0,42 s opstaan, onkwetsbaar tot 0,9 s erna. In de lucht geraakt is een gewone klap. Ga je dood onder het ijzer, dan blijf je liggen. Hoe ver ze doorstapt hangt af van waar
  je ligt (`s.drukWeg`), zodat het ijzer altijd op je borst uitkomt. Beelden: `bouw/export4.py`, met het ijzer helemaal van opzij (in code getekend) en de kleur gelijk getrokken met het laatste stormbeeld.
- **De stormloop breekt je blok** (Tom, 31-12-2026, `stokBlokBreek` in `briPuntRaak`): blok je hem van voren met de stokken, dan krijg je geen schade, maar je wordt teruggeduwd en je blok
  is 6 s weg (`STOK.blokBreuk`, gewoon 2). Het vak in de actiebalk staat zo lang groter, met een rode rand en een groot getal (`.abvak.breuk`). Ze is daarna niet open. De gewone stoot en de zak kun je blijven blokken.
- **De stoot naar je landplek** (`jaag`): na een misser van de slang reikt haar uitval tot 1,7 keer zo ver.
- **De schijnaanval**: een op de vier uitvallen (knikkerzak) veert ze terug en zakt ze meteen opnieuw in.
- Vanaf de helft van haar levens zijn de waarschuwingen 15% en de pauzes 25% korter.
- Geluid: `sounds/brinta_brand.mp3` en `brinta_zak.mp3`. Alle getallen zijn een eerste gok van Claude; het paneel heeft er schuiven voor.

## Test 3 (`BRINTA_3`, `level.brintaTempo`)

De kit van Test 2, met haar aanvallen in vijf stukken (regel 23, Tom, 31-12-2026). Naast de stoot (zie onder) verschillen alleen de tijden: `BRI_TEMPO` geeft per reeks de ms van de beelden die anders zijn, `briAn` kiest de reeksen van het level.
Wijzig je een tijd in `brinta.json` of `brinta2.json`, kijk dan of `BRI_TEMPO` dat beeld overschrijft.

| | Test 2 | Test 3 |
| --- | --- | --- |
| stoot: stil hangen (`u_78`, knikkerzak) | 0,17 s | 0,32 tot 0,54 s |
| stoot: raak na | 0,65 tot 0,93 s | 1,15 tot 1,37 s |
| stoot: van de eerste pas tot de klap | 0,2 s | 0,58 s |
| eindstoot storm, per beeld | 33 ms | 18 ms, na 2 beelden van 24 |
| stoot: na de klap | 1,03 s, met een stap terug | 1,2 s, met een stap naar voren |
| storm: waarschuwing | 0,70 s | 0,90 s |
| neerdrukken: ijzer hangt, dan omlaag | 0,13 s, 28 ms per beeld | 0,22 s, 18 ms per beeld |
| zak los na | 1,15 s | 0,93 s |

- **De stoot met doorstap** (Tom, 01-01-2027): na het hangen stapt haar achterste been door naar voren, ze draait haar rug naar ons toe en steekt met een gestrekte arm. Daarna stapt haar andere been door, zonder klap,
  tot ze weer in haar vechthouding staat; ze stapt nooit terug en komt in totaal 1,74 Amir vooruit. Tom wilde hem rustiger dan het richtgetal van regel 23. De reeksen staan onder `stap` in `brinta2.json` (`anims.uitval`,
  `brand` en `los`, en `raak`) en gaan in `briAn` voor; `briStootReeks` en `briStootRaak` kiezen de stoot van het level. De beelden (`d_`, `p_`, `g_`, `h_`) laadt alleen Test 3.
- Tijdens het branden blijft ze in die uitgestrekte houding: haar onderarm zakt (`g_60a`, `g_60b`, knipwerk) zodat het merk op zijn borst zit, en ze helt naar voren met beide voeten op de grond (`briLeunZet`).
  Ruk je je los, dan volgt dezelfde overgang. Opnieuw uitsnijden: `bouw/stap.py`, `stap_uit.py` en dan `export5.py` in de projectmap.
- **Het lopen** (Tom, 01-01-2027: "lopen ziet er clunky uit soms"): de ren zelf was goed, het aansturen niet. Ze draaide elk beeld heen en weer als ze afstand had genomen maar nog niet mocht stormen (in `briBrein2` hersteld,
  ook voor Test 2), rende stukjes van 0,05 tot 0,15 s, en ging zonder overgang van stilstaan naar sprinten. Nu in Test 3: een pas om te starten (`aanzet`) en een om te stoppen (`rem`, `briRem`), ze komt op gang, en ze begint pas
  te lopen als je 0,6 Amir buiten haar wachtafstand staat. Staat ze stil en sta je net te ver, dan reikt haar stoot tot 0,3 Amir verder in plaats van een paar beelden te rennen. De beelden komen uit de doorstap, geen nieuw Grok-werk.
- **De dreigende loop** (`sluip`, Tom, 01-01-2027: "hadden we al dreigend lopen? als in langzamer lopen"): dichtbij komt ze langzaam en laag op je af, 0,7 Amir per seconde. De eerste versie stampte (Tom: "bijna stamp voeten meh"): nu blijven haar voeten laag, deint haar hoofd half zoveel en is haar stap bijna stil. Sprinten doet ze pas vanaf 4,2 Amir
  (`BRI.sluip`), en daar houdt ze bij 3,3 mee op (`briNader`). De beelden `l_` volgen de weg (`briSluipPas`), dus haar voeten glijden niet. Stoppen kan alleen op een beeld dat klopt (`briSluipStop`, `BRI_SLUIP`): een been in de lucht
  zet ze eerst neer, en staat ze als in haar vechthouding, dan kan ze meteen toeslaan. Bouwen: `bouw/export6.py` bij de projectbestanden.
- De schijnaanval zit nu na het stil hangen: anders verraadt dat hangen altijd de echte stoot.
- Tijdens het hangen zakt ze nog iets naar achteren en trilt ze licht (`briSpan`).
- De schuif `sneller` (0 tot 25%, alleen hier) versnelt alles van haar, ook de slangen en de zak in de lucht.

## Voor het Kill Book

Ze staat nog niet in `KB.soorten`: wat alleen in het Test Lab staat hoort daar niet in. Komt ze in het echte spel, dan hoort dit er van Tom in elk geval bij (31-12-2026). Voorstel voor de tekst, eenvoudig Engels:

- Hoe ze vecht: "She throws her pet snake at you in a bag. She has two. The bag hurts too. Her hot iron sticks to you and burns. Her charge breaks your block, and your sticks need time before you can block again."
- Zwakke plek: "Roll past her charge. She is out of breath after a miss, and every hit counts double. Hit her when she reaches for a bag."

## Wat daarna komt

1. Eigen animaties voor geraakt en dood, haar eigen slang en haar eigen stem.
2. De robijn groter in het brandijzer (Tom, 31-12-2026: "nog nauwelijks zichtbaar", hoeft niet nu).
3. Ideeen van Tom voor later: grotere of gekleurde zakken met een symbool.

Test: `node tools/brinta_test.js [map voor de afdrukken] [--deel=uitval,slang,zak,vecht,beeld]`.
Voor Test 3: `--drie` (dezelfde delen, plus `lopen` en `tempo`, dat de vijf stukken in het spel nameet). Voor Test 2: `node tools/brinta_test.js [map] --twee [--deel=brand,smijt,druk,gooi,slangen,storm,blok,vecht,beeld]`.
