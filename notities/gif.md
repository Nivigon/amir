# Het gif, de speer in de winkel en de inventory

Kop in de HTML: `// ---- het gif: ...` en `// ---- inventory: ...` (direct na het winkelscherm).

## De winkel

**Jeradi (24-12-2026).** In Co-op Survival op Ishmul, The Heist, The Raid en The Dye Yard verkoopt niet Duka maar Jeradi het gif
(`jerGifHier` in `wkkZichtbaar`, `notities/gerard1.md`). Staat hij in de lobby op Off, dan Duka weer. Overal elders blijft het Duka.

Het gif en de speer koop je in de winkelkamer, ook buiten Co-op (zie "buiten Co-op" in `notities/stad.md`). De prijzen
staan daar in `GOUD`: `kalebas` 5, `speer` 15, `gif` 40; zonder goud (`goudAan`) is alles gratis, maar er moet wel plek zijn
(`mpcWinkelNiet`). Een speer gaat op de rug (`rugErbij`), en is je hand leeg, dan meteen in je hand (`rugTrekKlaar`); hij
geldt alleen voor dit level. Het gif neemt een plek in de inventory (`gifCarry`). Het oude scherm met drie knoppen en zijn
zijpaneel (`wkKoop`, `WK_INFO`) is weg; de tekening van het flesje staat nu in `GIF_SVG`.

## De inventory

`invMax()` plekken: de plekken van je tas (`TASSEN`, `K.tas`): zonder tas `TAS.start` (2), in de winkel van Co-op en het
Duel koop je op volgorde de Cloth Bundle (4), Ochre Pouch (6) en Trader's Sack (8), en het Hunter's Pack (10) en het Caravan Pack (12) zijn een drop:
zie `notities/tassen.md`. Het tasscherm is de opengeklapte tas (`tasKolommen`: per tas 4, 3, 5, 5 of 4 naast elkaar) met de
uitrusting in het paneel ernaast (`INV_UITRUST`: de tas en een leeg amuletvak). Een plek per ding: eerst de kalebassen
(`hppotionCarry`), dan het gif (`gifCarry`), dan de spullen van Kivuli (`islotLijst`); `invGebruikt()` telt ze.
Undo van een tas kan alleen als alles in de vorige tas past. `invVol()` is de enige check op ruimte: het oprapen van een kalebas, de winkel en de sandbox gebruiken
hem allemaal. I of het tasje in de HUD (`#invknop`) opent hem (`invUIOpen`), het spel staat dan stil (`paused`), en
Escape, I of Close sluit hem. Alleen tijdens de auto-run loopt het spel door (`invLoop`, zie hieronder). Klik op een vak voor de uitleg (`INV_DING`) en de knop: Drink (`drinkHppotion(true)`,
mag ook als het spel stilstaat) of Smear on spears (`gifSmeer`). Het tasje krijgt een groene rand zolang de speren
gif hebben.

**De tas tijdens de auto-run (22-12-2026).** Loopt de auto-run (`autoRen`) als je de tas opent, dan blijft `paused` uit en
rent Amir door (`invLoop`); een sprint blijft ook. De tas staat dan kleiner bovenin, zonder waas (`#invui.loop`). Pijl omhoog
springt, N, links of rechts stopt de auto-run (`invLoopToets`). `invLoopStap` (elk beeld, vanuit `autoRenStap`) kijkt wat er
gebeurt: is de auto-run gestopt (ook door een treffer), dan staat het spel stil zoals altijd bij een open tas; ga je dood of
komt er een ander scherm (pauze, winkel), dan gaat de tas dicht. Raap je onderweg iets op, dan blijft de keuze bij hetzelfde
ding (`invKeusSoort`). Test: `tools/tas_autorun_test.js`.

**Het gif in een slot (03-12-2026, op verzoek).** Het gif kan in een itemvakje (1, 2 of 3; tot 21-12-2026 R of T) met Put in
quick slot, de toets of slepen (`invSlotKnop`, `islotKoppel`): dan zit het gif naast de spullen van Kivuli (`islot` bevat `'gif'`). Die toets
smeert het op de speren (`islotToets`, `gifSmeer`), en is het gif op de speren op (`gifHits` naar 0, ook na `gifOp` van de
host), dan smeert het spel vanzelf een nieuw gif uit de tas met de melding "Fresh poison from your bag" (`gifSlotNa`). Het
slot blijft staan als de tas leeg is (het vak wordt dof met 0), zodat een gekocht of gevonden gif meteen weer klaarstaat.
`islotAantal` en `islotBeeld` (het flesje `items/winkel/gif.png`) maken het gif gelijk aan een ding van Kivuli in de balk.

Wat er in de inventory zit en hoeveel gif de speren nog hebben, gaat mee naar het volgende level, net als het goud
(`goudWin`, `goudVerder`, `goudReset`, met `gifBank` en `gifHitsBank`). Buiten een goudlevel begint elk level leeg
(`resetHppotions`).

## Het gif

`GIF`: `hits` 10, `tik` 3 s, `baas` 0,5 leven.

- **Smeren** zet `gifHits` op 10, voor al je speren samen (hand, rug, de geworpen speer).
- **Een treffer** van Amir roept in de hit-functie van de soort, net na `hits++`, `gifRaak(s, soort)` aan. Alleen
  soorten in `GIF_SOORTEN` (bandiet, kooiman, kruisboog, zweepman, schildman, hyena, Brutus) vatten het; slang,
  schorpioen, fosforslang en panter zijn immuun en kosten niets. Niet met het mes (`atkMes`), en bij de schildbandiet
  niet als de speer in het schild komt (`s.schild > 0`). Elke treffer met een gifspeer spat wat bloed en gif (`gifSpat`).
- **Pas het volgende beeld** (`gifWacht`, in `gifUpdate`) kost het een treffer: alleen als de vijand de treffer overleefde
  en nog niet vergiftigd was. Een vergiftigde vijand opnieuw raken kost dus geen gif; zijn klok loopt door, de gewone
  schade wel.
- **De tik** (`gifTik`): elke 3 s roept het de hit-functie van zijn soort aan met `gifTikNu` aan. Daardoor speelt elke
  soort zijn eigen geraakt-reactie en zijn eigen dood (en `vijandDood`, dus goud en de kill-tellers), terwijl
  `sneakKan` en `critPak` niets doen en de kooiman, zweepman, kruisboogbandiet en schildbandiet niet afketsen of
  ontwijken. `hits` wordt teruggezet: een tik is geen treffer van Amir. Lukt het niet (de schildbandiet in zijn sprong),
  dan probeert hij het 0,2 s later opnieuw.
- **Een baas of aanvoerder** (`gifBaas`: Brutus, `aanvoerder`, `boss`) verliest eenmalig `GIF.baas` leven (alleen de
  flits en de spetters), en dan is het gif op. Heeft hij niet meer dan dat over, dan is de tik zijn laatste klap.
- **Zweepman met fasen**: neemt het gif zijn laatste leven van fase 1, dan is hij gewoon dood, geen arm eraf en geen fase 2
  (net als bij een sluipaanval, `!gifTikNu` in `hitZweepman`). Komt hij toch in fase 2 (`f2`), door een speer, dan is het gif uitgewerkt.

### Te zien

- **De actiebalk** (laptop, `BALK`, `'gif'`): zolang er gif op de speren zit een vakje met het flesje uit de winkel en
  rechtsonder het aantal treffers dat er nog over is; de taart loopt leeg naarmate ze opraken, en opnieuw smeren laat het
  vak flitsen. Op de telefoon is er geen actiebalk; daar blijft de groene rand om het tasje.

- `gifSpat` en `gifFxTeken`: druppels rood en groen, bij elke treffer en elke tik (getekend na Amir, naast de crit-ster).
- `gifVijandTeken` (vanuit `vijandHpBalk`, dus bij elke vijand na zijn sprite): een groene waas en vier belletjes. Op
  verzoek 10% duidelijker (27-11-2026): `GIF.zie` (1,1) vermenigvuldigt de waas, de doorzichtigheid en de grootte van de belletjes.
- `gifBalkAf` in `vijandHpBalk`: de balk loopt langzaam leeg naar de volgende tik, het stuk dat het gif al opat ademt
  groen, en de rand is groen.
- Op de rug (`rugSpeerTeken`) is het staal van de speer zuurgroen, net als in de hand: `javTeken` krijgt `gifSterkte()`
  mee en legt de groene kopie (`mkGifBeeld`) over het plaatje. `gifDrupTeken` laat aan de punt een druppel groeien en vallen.
- **De druppel** (`GIF_DRUP`, `gifDrupTeken2`, `gifLand`, `gifSis`): om de 2,5 tot 6 s groeit er aan een vergiftigde speer
  (in de hand of op de rug, willekeurig) een druppel aan het laagste punt van het staal, meestal een weerhaak naast de
  schacht. Na 0,8 s valt hij recht naar beneden tot de voeten van Amir en spat daar: een plasje dat in het zand trekt, een
  paar spatjes, een zacht gesis (ruis door een hoog filter) en een wolkje bleekgroene damp dat opstijgt en oplost. De
  speren melden elk beeld waar hun staal zit (`gifBron`: `mkGifPunten` per plaatje, `gifPuntenOp`, voor de hand via
  `mkGifPunt` in framepixels).
- **Elke speersoort, ook een toekomstige, krijgt de groene punt** (27-11-2026, op verzoek: de Shield Piercer en Ardhi's
  Reach hadden hem niet). `mkGifBeeld` zoekt de punt nu op de vorm: de lange as van de speer (de spreiding van zijn
  pixels), het smalste eind is de punt, en dan het grootste stuk staal waarvan het midden in het laatste stuk zit
  (`GIF_PUNT.zone`, 0,82 van de lengte). Is dat er niet of te klein (`minStaal`), zoals bij de zwarte naald van de Shield
  Piercer, dan wordt het laatste stuk van de lengte groen (`GIF_PUNT.lengte`, 13%), wat lichter getint zodat het groen op
  een donkere punt te zien is. Een nieuwe speer hoeft dus niets te doen: zijn plaatje gaat vanzelf door `mkGifBeeld`.
- De geworpen speer (`javSchacht`) krijgt dezelfde groene punt via `javTeken` (met `gifSterkte()`); de druppelpunten die
  dat oplevert gaan er weer af, want de druppel komt alleen van de speren die Amir draagt. `gifPuntTeken` (een groene vorm
  over de punt) is er alleen nog voor de draaiende speer in de vlucht en als het plaatje er nog niet is.
- `gifHandTeken`: de speer in de hand zit in de sprite van Amir, dus daar weet het spel alleen bij de steek en het
  spannen waar de punt is; dan een groene gloed en een druppel.
- De speer in de hand van Mkuki (de losse speer, `MK_LOS`) is groenig zolang er gif op zit, ook rechtop bij stilstaan en
  lopen: `mkSpeerNu` geeft `g` mee (`gifSterkte`: 1 zolang er gif op zit, hij vervaagt niet) en `mkSpeerTeken` legt er de groene
  kopie overheen. `mkGifBeeld` maakt die kopie: alleen het staal (weinig kleur, niet te donker, en dan het grootste
  aaneengesloten stuk) wordt zuurgroen met zijn eigen schaduw en glans; de schacht en het rode lint blijven zoals ze zijn
  (gekozen uit vijf varianten, 22-11-2026). Alleen je eigen speer; een teamgenoot in Co-op ziet hem gewoon.

## Sandbox

Onder Speer en spullen, de rij **Gif**: **Gif in inventory**, **Gif op speren**, **Speren schoon** (ook niemand meer
vergiftigd). De winkel zelf staat onder De stad (**Winkel**). Zet de health-balk aan (Vijanden) om de balk te zien aflopen.

### Bij de anderen in Multiplayer (23-11-2026)

Afspraak: vanaf nu ziet iedereen van elke speer en elk wapen van een ander welke soort het is en of er gif op zit, net zo
als bij zichzelf. Een nieuwe speer of een nieuw wapen gaat dus ook altijd mee in de stand naar de anderen.

- De stand (`t: 's'`) neemt `pvpSperenZend()` mee: `gi` (de gif-treffers die nog op de speren zitten), `rg` (de soorten op
  de rug, voorste eerst) en `rt` (de trek van de rug naar de hand). De soort in de hand ging al mee (`sp`, `mkSpeerZend`).
- `pvpRugTeken` tekent de speren op de rug van een ander met `rugSperenTeken` (dezelfde tekencode als `rugSpeerTeken`
  voor mijn eigen rug), in zijn soorten en met zijn gif.
- De speer in zijn hand krijgt zijn gif mee in `broekBeeld` (`g`), de geworpen speer (`javSchacht`) tekent met zijn
  `gifHits` in plaats van de mijne.
- Zijn gif mag niets van het mijne veranderen: `mkGifPunt`, `gifHits` en `gifBron.lijst` worden na het tekenen teruggezet,
  zodat zijn druppels niet bij mijn voeten vallen.
- Proef: `node tools/mptest.js --sperenzien --spelers 2` (met `--shots map` een schermafdruk).
