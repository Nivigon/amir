# Het praatteken

Kop in de HTML: `// ---- het praatteken (Tom, 19-12-2026) ----`, direct na `kivWolk`.

## Wat het is

Boven wie je kunt aanspreken staat een klein crème wolkje met een staartje naar het hoofd en een dik goud ! erin
(`praatWolkTeken`). Het deint een keer op en neer en wiebelt dan even, in een ronde van `PRAAT.periode` (2,6 s). Sta je
ernaast, dan springt het open tot het wolkje "[E] Talk" (`praatEWolk`): een donker toetsje met E en het woord Talk, in de
stijl van `kivWolk` (crème, bruine rand, Bree Serif 19 px), dat in `PRAAT.pop` (0,35 s) opspringt en net als `kivWolk`
binnen beeld blijft. `praatSinds(id, aan)` houdt per spreker bij hoe lang hij al dichtbij is, voor dat opspringen.

`praatEWolk` is een dunne laag om `knopWolk(x, y, t, delen)`: hetzelfde wolkje met elke rij woorden en toetsen, zoals
`['Roll throw!', '[V]', 'then', '[F]']` (toetsnamen uit `MENTOR_TOETS`). The Blind Strike gebruikt het boven de oefenpop.

Maten in `PRAAT`: `maat` (hoogte van het wolkje, 0,23 Amir), `boven` (het puntje van het staartje 0,06 Amir boven de
kruin), `deins` en `wiebel` (de beweging). Het wolkje is getekend met twee `Path2D`-paden in een vak van 44 bij 50
eenheden (`praatWolkPad`, `praatStreepPad`), geschaald op de lengte van Amir.

## Waar het staat

- De arenameester (`amNaTeken`): het wolkje zolang hij in `idle` op je wacht; dichtbij "[E] Talk" in plaats van de oude
  ballon "Press E to talk". Wat hij zelf zegt blijft in `kivWolk`.
- De stadswachten (`wachtWolkTeken` met `uitroep`): de wacht op de grens van de Water Court en de poortwacht van de
  arena zolang je nog niet Ready bent, en de kist op de kar van The Heist (`heistKistTeken`). Hun eigen teksten (zoals
  "Loot the chest" of "The arena is calling") blijven hun gewone wolkje.
- De poortwacht aan het eind van een stad (`wachtPoortTeken`, rol `poort`): dichtbij "[E] Talk", als hij aan de beurt
  is (`praatDoel`, hieronder).
- Bibi Shani (`shaniTeken`): dichtbij "[E] Talk" boven haar naambordje, of "[E] Trade" zolang je bij haar iets kunt
  kopen (`shaniHandel`); wat ze zegt blijft in `kivWolk`, net als het wolkje boven haar deur (`shaniDeurTeken`).
  Zolang ze met het amulet bezig is (`shani.am`) staat het er niet: E doet dan niets (23-12-2026).

- Wie een quest geeft (`qstTeken`, `notities/quests.md`): goud ! nieuw, grijs ? bezig, goud ? inleveren, drie puntjes alleen praten.

## "[E] Trade": bij wie verkoopt

`praatEWolk(x, y, t, woord)` neemt een woord (standaard Talk). Tom, 20-12-2026: elke verkoper heeft hetzelfde teken,
"[E] Trade", zodat spelers zien waar ze iets kunnen kopen:

- Duka: E bij de toonbank (`binnenEBij`, soort `winkel`) zet het wolkje boven Duka (`handelTeken`, x `dukaX`), in plaats
  van het kale E-blokje (`stadTrapE_Teken`) dat deuren en trappen houden.
- Kivuli in de winkel (soort `kivuli`, ook `handelTeken`, boven zijn naambordje: `kiv.kop` uit `kivTeken`) en bij de
  tempel van The Raid (`kivTempelTeken` met `kivTempelBij`).
- Bibi Shani (hierboven).
- Jeradi (`jerTeken`): "[E] Trade" boven zijn bordje als `praatDoel()` hem kiest (`jerKanPraten`).

Zegt de verkoper net iets, dan eerst dat wolkje. Staat Bibi Shani zo dicht dat E naar haar gaat (`shaniKanPraten`), dan
geen Trade boven Duka of Kivuli.

Iets oprapen (Tom, 20-12-2026): het Hunter's Pack op de grond krijgt "[E] Pick up" (`drawLosTassen`, `losTasBij`), alleen
als jij het kunt pakken (`tasKanVinden`); zie `notities/tassen.md`.

Martine (`mtNaTeken`, alleen de designer) heeft nog haar eigen "Press E" in `kivWolk`.

## Wie krijgt E als ze over elkaar staan

Tom, 21-12-2026: op de markt van The Raid pakte E soms de dadelverkoper in plaats van de wacht. `eDruk` ging een vaste
rij af en daarin stonden de dadelverkoper, Bibi Shani en Kivuli voor de wachten. Nu beslist `praatDoel()` (bij `eDruk`):

1. Een gesprek dat al loopt gaat voor: het menu van de wacht (`patKeus`), een open "Are you ready?" (`wcVraag`,
   `arnPoortVraag`). Iemand die langsloopt neemt E dan niet over.
2. Anders wie het dichtst bij je staat; bij gelijk de wacht.
3. Wie alleen iets zegt en niets voor je doet, de dadelverkoper (`jasE`), komt helemaal achteraan: ook na een deur, een
   trap of een speer die je kunt pakken.

De wolkjes vragen het ook aan `praatDoel`: "[E] Talk", "[E] Trade" en "Press E" staan alleen boven wie E echt krijgt. Een
nieuwe NPC met een functie zet je in de lijst van `praatDoel` en in `praatDoelE`; levend decor met alleen een praatje komt
naast `jasE`. De arenameester en Martine staan er niet in: daar staat verder niemand om aan te spreken. Test:
`node tools/mptest.js --patrouille --spelers 2`.

## Het praatkeuzemenu

Kan E bij iemand twee dingen doen, dan vraagt E eerst wat je wilt (Tom, 21-12-2026). Kop in de HTML:
`// ---- het praatkeuzemenu (PRAATKEUS) ----`, direct na het keuzemenu van het amulet (`wardKeusToets`). `praatKeusOpen(titel,
opties, bij)` toont `#praatkeus` (dezelfde doos als `#wardkeus`, knoppen `.kistvak` met een plaatje of alleen tekst); elke
optie is `{ naam, img, doe }` en `doe` kijkt zelf nog of het kan. Klik of 1, 2 kiest (`praatKies`); Escape, E of de E-knop
op de telefoon sluit (`praatKeusToets`, bovenaan `eDruk`); weglopen, doodgaan of een deur sluit het (`praatKeusStap`, in
`shaniStap`, met `bij()`). Nu op drie plekken:

- Bibi Shani met het amulet in het vak (`wardShaniModus`), altijd, ook de eerste keer: **Ask about the amulet** of **Trade**
  (verkoopt ze niets, `shaniHandel`: **Talk**); haar wolkje zegt dan "[E] Talk" (notities/amulet.md).
- Bibi Shani met een vol amulet terwijl je al een ander wakker hebt (`wardShaniE`): **Wake this one** of **Not now**, want het
  andere slaapt dan in.
- Duka met Veteran's Axe in de tas (`dukaKovuMag`, `binnenE` soort `bijl`): **Shop** of **Give Duka the Veteran's Axe**;
  boven de toonbank "Shop or Veteran's Axe" en boven Duka "[E] Trade" (notities/stad.md, Duka en Kovu).

## Waarom zo

Het teken was een letter ! uit Bree Serif in goud met een dunne rand, ver boven het hoofd. Op de lichte leemmuren van
Ishmul en de arena viel het weg, en het had dezelfde vorm als het rode ! van een vijand die je ziet (`SNEAK.wakker`).
Andere games lossen dat op met een dik teken met donkere rand (World of Warcraft, Diablo III), een praatwolkje als eigen
achtergrond (Pokemon, Stardew Valley-mods, Going Under) of een knop dichtbij (Zelda, Hollow Knight). Tom koos uit een
mock-up met drie varianten (dik getekend !, praatwolkje, gouden medaillon met puls) het praatwolkje: het eigen vlak is
leesbaar op elke ondergrond en de vorm zegt praten, geen alarm.

## Nakijken

Stad 19 (The Arena): het wolkje boven de arenameester als je verderop staat, "[E] Talk" boven zijn naambordje als je
ernaast staat. Stad 22: de poortwacht aan het eind.
