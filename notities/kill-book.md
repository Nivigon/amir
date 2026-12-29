# Kill Book: het boek met alle vijanden, en de knoppen in de menubalk

Stand 28-12-2026: **gebouwd** (stap 1, 2 en 3), kop `// ---- het Kill Book` in `index.html`, alles onder `KB` en `kb*`. Nog niet gebouwd: de guides van elites en bazen, en
de killteller (zie onderaan). De tab Guides in de shop wacht op het Apps Script (`notities/play-points.md`, stap 5).
Proef: `node tools/killbook_test.js [--deel spel|menu]`, samen `node tools/mptest.js --killbook --spelers 2`, alles `node tools/test.js killbook`.

## Besloten door Tom
- Een boek met alle vijanden en hun beschrijving, zoals een pokedex. De naam is **Kill Book**, met een eigen knop (geen tab in het questlog).
- Elke vijand die je doodt komt erin te staan. De beschrijving komt van een guide.
- Een guide koop je met Play Points, en soms valt er een als je hem nog niet hebt.
- Na de tutorial (The Snake Pit) krijg je alle beesten gratis. In The Back Streets verdien je na elk level een beschrijving.
- Guides van elites en bazen zijn een extreem zeldzame drop, voorlopig alleen in Survival of de andere single player campagnes, niet in The Back Streets of het begin. Ze zijn **alleen een drop**, niet te koop met Play Points.
- **Nog geen guides van elites en bazen zonder zijn toestemming**: geen beschrijving, geen drop en geen dropkans.
- Het opengeslagen boek krijgt eerst een tijdelijk uiterlijk, Claude Code maakt dat zelf.
- Het plaatje: `design/killbook/kill_book.webp` (zwart leer met schedel), zoals het is, ook op de knop. Bron: `design/killbook/bron/` (het linker boek van de plaat).
- Het questlog krijgt ook zijn knop: het open boekje (`design/missie/questlog.webp`), toets **L**, naast de tas.
- De toetsen moeten goed te zien zijn, misschien bij mouse-over.

## De knoppen
- Van links naar rechts: Kill Book (**K**), questlog (**L**), tas (**I**). De volgorde staat in `MB_RIJ`, los van waar de regel in `MENUBALK` gemaakt is. Hoe een regel werkt: `notities/tassen.md`.
- **Hooguit een open.** `kbWissel`, `misLogWissel` en de tas sluiten elkaar; met K, L en I ga je van het ene naar het andere scherm, Esc sluit. Dood, gewonnen, de winkel of
  het paneel van een straat sluit het boek en het questlog vanzelf (`kbWacht`).
- Alleen speelt het spel niet door terwijl het boek open is, samen wel (`kbPauze`): daar denkt de host voor iedereen.
- Het questlog staat in elk level en is zonder missie leeg ("You have no missions."); de missie zelf is `MIS`, `notities/joyembe.md`.
- De oude functies van K zitten nu op **Shift+K**: `bavSchudNu` in de sandbox en `bnKleurWissel` in Test 94.
- In het hoofdmenu staat de knop `#btnkillbook` bij de Play Points Shop.

## Het boek
- **Wie erin staat**: `KB.soorten`, 16 stuks: 6 beesten, 7 bandieten, 3 elites (Elite Guard, Reinier, N'ondo). Niet wat alleen in het Test Lab staat: de panter, de baviaan, Nyundo, Murghtaan,
  Reina, de caracal en Joyembe. Een vijand erbij: een regel in `KB.soorten`, een tak in `kbSoort`, een regel in `tools/killbook_portret.py` (maakt `design/killbook/portret/<id>.webp`)
  en daarna `gen-offline-manifest.py`.
- **Drie standen** (`kbStand`): silhouet met ???, gedood (beeld en naam), guide (beschrijving, zwakke plek, lore). Een guide van een vijand die je nog niet doodde laat de bladzijde al zien, met "Not killed yet."
- Een elite heeft `elite: true` en nooit tekst, zak of prijs. De bladzijde zegt ook niet dat er een guide zou kunnen zijn.
- **De kill** komt uit `vijandDood` (`kbKill`), een keer per vijand (`kbGeteld`). Samen telt hij voor wie de laatste klap gaf (`mkDoor`, net als de multikill); een gast hoort het met `{t: 'kb', s: id}`.
  Een val of een kei telt samen voor niemand. De sandbox en de Test van de Maker tellen niet mee.
- **Bewaard** per testernaam op het apparaat (`amir.killbook.<naam>`, `kbO`): `g` gedood, `b` guide gevonden, `z` de knikkerzakken, `n` nieuw en nog niet bekeken, `k` guides waarvan je het al weet, `l` de knop licht op.
- **Een geschilderd boek**: het uiterlijk is alleen `.kbboek`, de inhoud staat in `.kblinks` en `.kbrechts` op de plek van `KB.vlak`. Zet het beeld in `KB.beeld`, de maat in `KB.maat` en de twee vlakken in `KB.vlak`; de rest verandert niet.
- **Taal**: `kbToon` en `kbMeldStap` gaan door `tz`, met regels in `TAAL_NL`; een `[V]` in de tekst wordt een toetsje. Namen blijven Engels.
  De beschrijvingen worden een voor een met Tom doorgenomen (Engels en Nederlands, in lijn met de tips van The Back Streets), te beginnen met de bandiet. Klaar sinds 29-12-2026; de elites krijgen geen tekst. Het boek is algemeen: noem geen los level of modus (Tom, 29-12-2026). **Eenvoudig Engels** (Tom): korte zinnen en gewone woorden, dus "after he hits" en niet "after the crack". Goedgekeurd: Bandit, Whip Man (rechtop is hoog, laag blijven is laag; "borst" en "rug naar je toe" las verwarrend en is ook uit straat 2), Chaser, Shield Bandit, Crossbowman, Cage Man, Jasusi, Sand Snake, Nightfang, Moonwind Viper, Stoneglow, Scorpion, Hyena. Zet een tekst er pas in na zijn akkoord; tot dan blijft die bladzijde Engels.
- De lijst links past net zonder scrollen (zes op een rij). Komt er een rij bij, kijk dan of dat nog zo is: de test meldt het ("elke bladzijde past").

## De guides
`kbGids(id)` leidt af of je hem hebt; alleen wat je vond of kocht wordt bewaard. Daardoor krijgt wie iets al eerder haalde zijn guides vanzelf.
- **Beesten**: The Snake Pit uitgespeeld (`slangHeeft`), alle zes in een keer.
- **Bandieten**: het veld `gids` is de straat van The Back Streets (0 tot 6; straat 7 is Jasusi), op het paneel met de beloningen (`wijkToon`).
- **Drop**: een knikkerzak per vijand van `KB.zak` (40, voorstel van Claude, niet doorgerekend), die blijft bestaan tussen potjes. Alleen als je de guide nog niet hebt.
- **Kopen**: tab Guides in de Play Points Shop, `gids_<id>`, 5 punten (`KB.prijs` en `PP.prijs`, voorstel). De tab staat er pas als het Apps Script `gidsen: 1` meestuurt (`ppTabs`).
- De designer heeft alle guides (regel `ppHeeft`), zonder dat er iets oplicht.
- De voortgang van The Snake Pit en The Back Streets is per apparaat, het boek per testernaam.

## Later, NIET bouwen

**Guides van elites en bazen**: pas na toestemming van Tom.

**De killteller**:
- Per speler hoe vaak hij elke vijand doodde, zichtbaar in zijn Kill Book.
- Per speler hoe vaak elke vijand hem doodde: alleen loggen, de speler ziet het nog niet.
- De aantallen staan op testernaam in de Sheet, net als de Play Points, zodat het op elk apparaat klopt (Apps Script uitbreiden).
- De tester-log (`TLOG`, `notities/testerlog.md`) heeft al een `doodsoorzaak` per poging, en kills als totaal en per wapen (`killsMet`), maar nog niet per soort vijand.
  Tel tijdens het spelen alleen mee en stuur het mee in de regel die er toch al komt, nooit een regel per kill.
