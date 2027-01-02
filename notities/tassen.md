# De tassen (bag upgrades)

**Sinds 2-1-2027 heeft elke tas 2 plekken meer, ook zonder tas** (Tom: "zet alles maar op plus 2"): 4, 6, 8, 10, 12 en 14, de prijzen bleven gelijk.

Status (20-12-2026): ingebouwd; het nieuwe tasscherm op 21-12-2026. Kop in de HTML: `// de tas (de inventory, zie notities/tassen.md)` in "het gif" (`TASSEN`,
`TAS`, `invMax`), `// ---- het tasscherm: de opengeklapte tas` (`invUIToon`, `invTasToon`, `invQsToon`, `invTekst`, `invKaartStap`) en
`// ---- de drop van het Hunter's Pack` na de baaskist (`TASDROP`). Proeven: `node tools/nieuw_test.js` (nieuw in de tas), `node tools/tassen_test.js`
(sandbox: elke tas met zijn laag en kolommen, de itemvakjes 1, 2 en 3 koppelen, de uitrusting, de omzetting, de winkel, Equip, E, de knikkerzakken) en
`node tools/mptest.js --tassen --spelers 2` (Co-op); het Duel zit in `--duel --duelwinkel`.

**De vijfde tas, het Caravan Pack (nu 14 plekken), is op 22-12-2026 ingebouwd**: zie "Het Caravan Pack" hieronder. Het ontwerp en de
bronnen: `design/tas_ui/caravan_pack.md`.

## Het tasscherm (ontwerp en bouw 21-12-2026)

Tom keurde een nieuw tasscherm goed en het is gebouwd: de opengeklapte tas zelf, een bruine basistas met per tas een eigen
laag erachter, een kort uitlegbord met een zwevend kaartje voor de details, en de itemknoppen op **1, 2 en 3** in plaats van
R en T (drie vakjes, ook op de klep). De actiebalk blijft verder zoals hij is: alleen de cijfers en het derde vakje. De
opdracht, de bronnen en de voorbeelden: **`design/tas_ui/README.md`**. Bij de bouw koos Tom (21-12-2026): **niet stapelen**
(elk ding houdt zijn eigen plek, het labeltje `×n` alleen voor charges) en **keuze A** voor de speren en de uitrusting:
een smal houten paneel rechts naast de tas (`.invpaneel`), met de speren of stokken, de uitrusting en Spear settings.

- **De tas** (`invTasToon`, `TASSEN[..].ui`): de laag (`#invlaag`, `ui.laag`) achter de basistas (`.invbasis`), elk met zijn
  breedte (`ui.w`, px bij een beeld van 720 hoog), zijn kolommen (`ui.breed`: geen tas 4, Cloth Bundle 3, Ochre Pouch 4,
  Trader's Sack 5, Hunter's Pack 4, Caravan Pack 5, 5 en 4; `tasKolommen`, een laatste rij die niet vol is staat in het midden), en hoe de laag
  ligt (`lw` breedte, `top` en `x` in de breedte van de tas; meet ze na op de mock-up in `voorbeelden/`). Steekt een laag hoog
  uit (de Trader's Sack, `top` -0.22), dan schuift de tas omlaag (`--lmarge`), zodat de zak goed te zien is. Meer rijen dan er passen (de bijl, het briefje en het pack tellen geen plek, een amulet wel) maken de tas
  hoger (`INV_TAS`). Een tas kan een eigen open tas hebben (`ui.basis`, anders `TAS_BASIS`) en zijn laag over de tas heen in
  plaats van erachter (`ui.voor`, klasse `.voor`): nu alleen het Caravan Pack. In de auto-run schuift het scherm zoveel omlaag als
  de laag er boven uitsteekt (`--luit`), zodat hij binnen beeld blijft. Alles schaalt mee met het beeld (`invSchaal`, `--z`). De Cloth Bundle heeft een kleinere naam en
  kleinere itemvakjes (`.smal`), zodat ze elkaar niet raken.
- **De klep**: de naam (`#invtasnaam`), de teller (`#invtel`, `6 / 10`, rood als vol), het goud (`#invgoud`, de munt uit
  `design/winkel_ui/munt.png`) en de itemvakjes (`#invqs`, `invQsToon`).
- **De vakjes** (`.invvak` op `design/tas_ui/vak.png`, gekozen `vak_goud.png`): een ding met charges heeft `×n` (wat er in dat
  ding nog zit: `islotEenRest`), een ding in een itemvakje het cijfer linksboven. De naam staat in `aria-label` (geen title:
  het kaartje toont hem al). ZELD is een zachte gekleurde binnenrand (`::before`; `uncommon` groen, `rare` blauw, `epic` paars), NIEUW werkt zoals hieronder.
- **Het bord** (`#invinfo`, `.invbord` op `design/tas_ui/uitlegbord.png` als border-image): het plaatje, de naam en
  hooguit twee regels (`#invkort`, line-clamp), met "Hover or hold Shift for details". De korte tekst is `kort` van het
  ding (`INV_DING.kalebas`, `.gif`, `STOK_INFO.kovu`), anders hele zinnen uit de uitleg tot er genoeg staat (`invEersteZin`,
  `INV_KORT`). De volledige tekst van wat gekozen is staat verborgen in `#invuitleg`, `#invsfeer`, `#invbron` (`invInfoZet`);
  schrijft code daar een melding in ("Dropped: ..."), dan neemt het bord die over (`invBordZet`, een MutationObserver).
- **Het kaartje** (`#invkaart`, `invHoverZet`, `invKaartStap`): hover op een vak, een speer, de uitrusting of een itemvakje,
  of Shift bij het gekozen vak, toont naast het vak de hele uitleg en de sfeerzin (oranje) met de bron. Het bord groeit door
  de nerf in het midden te herhalen (`border-image ... round`). De tekst komt uit `invTekst` (vak, speer, stok, uitrusting).
- **De knoppen** (`.invknoppen`, `design/winkel_ui/knop.png`): de eigen knop van het ding (`#invgebruik`: Drink, Smear on
  spears, Use, Equip, Hold first, Take off), **Put in quick slot** (`#invslot`, `invSlotKnop`), Priority off, Drop, Close.
- **Koppelen** (`ISLOT_TOETS`, `islotKoppel`, `invKoppel`): kies iets en druk 1, 2 of 3 (`invToets`), sleep het naar een
  vakje op de klep (HTML5 drag, `text/plain` is de soort), of Put in quick slot (`invSlotKlik`: het eerste lege vakje; alles
  vol: `invKiezen`, de rij licht op en een klik kiest). Dezelfde toets of een klik op een gevuld vakje maakt het leeg, iets
  op een vol vakje wisselt (een ding staat in hooguit een vakje). In de winkel doet 1, 2 of 3 hetzelfde met wat je daar
  gekozen hebt (`winkelKoppel`, ook in de mantel van Kivuli). Een vakje onthoudt de soort: op is het grijs met 0.
- **Engels voor de speler**: de kalebas heet in de tas nu Gourd (Drink) en het gif Poison (Smear on spears), zoals in de winkel.

## Hoe het werkt

- **`TASSEN`**: de rij tassen, `[0]` is geen tas (4 plekken). `K.tas` (in `mpKoop()`, ieder het zijne) is de plek in die
  rij: 0 geen, 1 Cloth Bundle, 2 Ochre Pouch, 3 Trader's Sack, 4 Hunter's Pack, 5 Caravan Pack. `tasNiveau()`, `tasNu()`, `invMax()`
  (de plekken van je tas). Buiten de winkelstaten geldt `tasLos`, alleen in de sandbox; in een gewoon level heb je 4.
- **De winkel** (`MPC_WINKEL` 'tas', Co-op en het Duel): naam, prijs, uitleg en plaatje (`tasBeeld`, `wkkBeeldSrc`,
  `mpcBeeld`) volgen de volgende tas (`tasVolgende`, te koop t/m `TAS.winkel`). Na de Trader's Sack: "The biggest bag for
  sale. A bigger one is found, not bought." (`mpcWinkelHeb`, `mpcWinkelNiet`). Een koop zet `K.tas` een hoger en vervangt
  zo de vorige tas; `mpcWinkelKoop` kopieert het artikel voor de koop, zodat Undo en de melding de gekochte naam houden.
  Undo kan als alles in de vorige tas past. Niet te verkopen (`MPC_VERKOOP_NOOIT`). Het Duel houdt `K.tas` over de rondes
  (`pvp.dw.koop`), Co-op over de episode (`C.ep.tas0`) en de rejoin.
- **Oude standen**: een `K.tas` van voor de tassen telde gekochte plekken. `mpTerugNaLos` zet zo'n stand (zonder
  `tasV: 2`) om met `tasVanOud`: de kleinste tas waar alles in past (1 of 2 gekocht wordt de Cloth Bundle, 3 of 4 de Ochre Pouch, 5
  of 6 de Trader's Sack).
- Sinds 30-12-2026 staat hier overal het draagscherm in plaats van dit paneel, dat verborgen in de code blijft: `notities/equip-slots.md`.
- **De uitrusting** (in het paneel naast de tas, zie "Het tasscherm" hierboven): onder de speren (`INV_UITRUST`, `#invuitrust`,
  `invUitrustToon`) een vak per ding dat je draagt, in de stijl van de speerkaarten (`.invspeer.invuit`): de tas en het amulet
  (`notities/amulet.md`). Klik toont de uitleg (`invUit`, `invUitInfo`), en de knop als de regel er een heeft (`knop`, het amulet:
  Take off). Slepen kan alleen naar de itemvakjes: een gevonden tas zet je om met Equip.
- **De menubalk** (op verzoek 21-12-2026, zoals de microbalk in WoW): rechtsonder een rij knoppen (`#menubalk`,
  `MENUBALK`, `menuBalkMaak`, `.mbvak`), in de stijl van de actiebalk, alleen op een laptop. Nu drie knoppen: het Kill Book (K, `notities/kill-book.md`), het questlog (L, `notities/joyembe.md`) en de tas, met het
  plaatje van je tas (`tasNu().img`; zonder tas de Cloth Bundle grijs en donker, `.dof`, een leeg tasvak zoals in WoW), de toets I in de hoek en bezet/totaal (`3/6`),
  rood als hij vol is (`.vol`); een klik opent of sluit het tasscherm (`.open` zolang het open is). De balk ligt boven het
  tasscherm (z-index 7) en is weg in de pauze, een ander menu, dood of gewonnen. `invTelHud` loopt elk beeld vanuit
  `loop` maar raakt de pagina alleen als er iets veranderde. **Later komen hier de kaart, achievements en meer bij:** een
  regel in `MENUBALK` (k, toets, img of svg, dof, tel, vol, open, nieuw, titel, klik, naam, zin, en `zien`: een functie die zegt of de knop er
  nu staat, voor een knop die er niet altijd is) en zijn plek in `MB_RIJ`. Bij mouse-over staat boven de knop een kaartje (`#mbkaart`, `mbKaart`) met de naam, de toets en een korte zin; daarom heeft de knop
  geen `title`, wel een `aria-label`. Er staat hooguit een scherm van de balk open. Op de telefoon blijft het tasje rechtsboven
  (`#invknop`) met dezelfde telling klein in de hoek (`#invteltje`); op een laptop is dat tasje weg.
- **Nieuw in de tas** (op verzoek 21-12-2026: een gevonden amulet viel niet op; kop `// ---- nieuw in de tas`, `NIEUW`):
  wat je vindt (de bijl, het briefje, het Hunter's Pack, het amulet; niet wat je koopt) springt op vanaf de kruin van Amir, hangt even
  los boven zijn hoofd zodat je ziet wat het is (`NIEUW.kruin`, `NIEUW.hoog`), en vliegt in een boog naar de tasknop (`nieuwGevonden`, `nieuwVliegStap`, laag `#nieuwlaag`,
  de schermplek via `goudNaarLaag` van het vliegende goud), met een tingel van drie tonen (`nieuwTing`, gesynthetiseerd)
  en een sprongetje van de knop (`.pop`). Daarna gloeit de knop fel en breed pulserend (`tasDal`, `tasTop`, `tasLicht`: twee lagen
  waarvan alleen de dekking pulseert, het tasje licht mee op) met een goud ! rechtsboven (`.nieuw`,
  `.nieuwi`, het teken van het praatwolkje) tot je de tas opent; het vak in de tas gloeit zacht (`nieuwGloed`) tot je het aanklikt
  (`nieuwGezien`). Wat uit de tas gaat (Equip, Drop) is niet meer nieuw (`nieuwOpruim` in `invUIToon`). Bewaard als buit
  (`buit_nieuw`, een object per soort, en `buit_nieuwTas`, via `buitZet`), dus in Co-op per speler in koop. In de menubalk
  is het een veld `nieuw` van de regel, dus de kaart en achievements kunnen het later ook. Op de telefoon niet (regel 17):
  daar alleen de tingel. De hooks: `wardGevonden`, `tasGevonden`, `buitBijlGeef` en het briefje in `buitGeef`. Proef:
  `node tools/nieuw_test.js [map]`.
- **Sandbox**, rij **Tas**: een knop per tas, Tas vol kalebassen, en voor het Hunter's Pack en het Caravan Pack elk een knop gevonden (in je tas) en op de grond, en de
  knoppen van het amulet (`notities/amulet.md`).

## Het Hunter's Pack: de drop (Tom koos optie A, 20-12-2026)

Alleen in Co-op met goud en een winkel (`tasDropAan`: Survival, The Raid, The Heist, de episodes met winkels), elke kans
uit een knikkerzak (`buitKans`, regel 16, `TASDROP[4]`): (In The Ember Road ruimer: `MPC_EPS.e.drops`, zie `notities/episodes.md`.)

| bron | kans | hoe |
| --- | --- | --- |
| de kist op de kar van The Heist | 1 op 20 per speler (`tasKar<slot>`), de eerste raak telt | `heistKistLeeg` → `tasKarTrek`, de host stuurt `tasvond` |
| de baaskist van Reinier | 1 op 40 (`tasBaas`) | een vak in het buitvenster (`buitRol` `tas`, `buitInhoud`) |
| elke menselijke vijand | 1 op 666 voor het team (`tasMens`) | `mpcKill` → `tasMensTrek`, op de grond (`ltas`) |

- **In Co-op met twee of meer rolt het team erom** (Tom, 27-12-2026; `rol` in `TASDROP`, `notities/rollen.md`), uit elke bron, ook om het Caravan Pack. Hieronder
  staat wat er gebeurt zonder rol: alleen, of een tas die een speler met Drop neerlegde.
- **Een per ronde voor het hele team** (Tom, 20-12-2026; een level van een episode telt als ronde): zodra de host een
  pack in de kar, de kist of op de grond legt, zet hij `pvp.coop.tasRonde` (`tasRondeOp`, `tasRondeSleutel`) en trekt hij
  die ronde niet meer (`tasRondeVrij`). De kar trekt de spelers in een willekeurige volgorde en stopt bij de eerste raak
  (ook als die het al had en goud krijgt). De kansen zijn sindsdien 20% kleiner (waren 1 op 6, 1 op 12 en 1 op 200), en sinds 31-12-2026 nog eens een kwart kleiner, ook die van het Caravan Pack. Op 2-1-2027 zijn ze gehalveerd (Tom), ook op de kar; twee tassen in één potje mag, als geluk.

- Gevonden zit het pack in je tas als buit (`buit_tas` in `koop`, `buitLijst`, telt geen plek). `INV_DING.tas` heeft de
  knop **Equip** (`tasEquip`): `K.tas` wordt 4, de oude tas is weg. **Drop** legt het op de grond (`losTasNeer`).
- **Alles uit de tas valt bij Drop op de grond** (Tom, 22-12-2026; eerder verdween het): kalebas, gif, de spullen van Kivuli en
  Shani, Veteran's Axe en het briefje, met hetzelfde systeem als het pack: `d: { ding, n }`, `ding` de naam in `INV_DING` en `n` de
  charges die er nog in zitten (bij het briefje: welk). `losTasNeer(d)` legt het op de vloer (ook uit een sprong,
  `islotVloerOnder`) en naast wat er al ligt; `losDingPast` kijkt of het in je tas past, `losDingKrijg` geeft het, `LOS_DING` maat
  en licht. Er wordt niet om gerold. E pakt het dichtstbijzijnde. Kun je iets niet dragen, dan houdt het E niet tegen: een winkel of
  gesprek gaat voor (`losTasE(true)` vooraan in `eDruk`), en pas als niets E wil zegt het spel waarom niet.
- **Op de grond** (`losTassen`, `drawLosTassen`): het zweeft en deint (de schaduw blijft op de grond), met een gloed, een
  lichtstraal omhoog, een lichtplas en vonkjes in zijn kleur, zodat je het van ver ziet (`DROPLICHT`, `dropLicht`; de straal
  is per kleur een keer gebakken in `dropStraalBak`, geen filters). Het wolkje deint niet mee. Sta je ernaast en kun je het pakken, dan staat er
  "[E] Pick up" (`praatEWolk`, net als "[E] Trade"); E (`losTasE`) pakt het. De host beslist (`losTasGeef`): een gast
  vraagt het met `ltasVraag`, de host geeft het aan wie het eerst vroeg (`ltasJij`, de ander `ltasNee`: "Your teammate
  was quicker") en meldt `ltasPak` (bij iedereen weg). Eerder pakte ieder het zelf, en drukten twee spelers tegelijk E,
  dan kregen ze het allebei. Een nieuw level ruimt het op. Hetzelfde systeem draagt ook het amulet (Serpent en Scorpion
  Ward): een ding op de grond heeft dan `d: { ward }` met zijn stand (`losTasNiet`, `losTasKrijg`, zie `notities/amulet.md`), en
  Veteran's Axe na een rol waarbij iedereen paste (`d: { bijl }`, `notities/rollen.md`).
- **De laag** (`vondstenTeken`, Tom, 23-12-2026): alles wat je kunt oprapen (kisten, kalebassen, de munt van de koning en
  `losTassen`) wordt op een plek getekend, na al het decor waar Amir voor langs loopt (kooien, tonnen, keien, de kar, poorten)
  en voor Amir zelf. Eerder stonden ze los in de tekenlus, voor de kooien, en verdwenen ze erachter. Iets nieuws om op te
  rapen hoort in `vondstenTeken`, nieuw decor erboven; `tools/docscheck.py` geeft anders FOUT. Een uitzondering: de kalebas op
  het altaar van een tempel blijft bij de tempel, achter de dorpelingen. Decor dat ook voor Amir staat (de voorkant van
  de wal, gras voor de camera) dekt een vondst nog wel af, net als Amir.
- **Heb je het al** (gedragen of in je tas, `tasKanVinden`): op de grond "You already carry a Hunter's Pack. Leave it for
  a teammate." (draag je een grotere: "You carry a bigger bag. ...") en het blijft liggen; in de baaskist "You already carry one" (de host laat een gast toe, die keek zelf al;
  uit de baaskist begint de rol vanzelf, `notities/rollen.md`); uit de kar gaat het naar wie het nog mist
  (`TASDROP[n].goud` is alleen nog de terugval, als de host nog niet wist dat je het had).
- **Heeft iedereen het al** (Tom, 20-12-2026), dan valt het niet meer: geen trek in de kar, de baaskist of bij een mens
  (`tasNodig`). Wat een gast heeft weet alleen hij: hij meldt het de host met `tasHeb` (`tasHebStap`, bij een
  verandering en elke `TASDROP.meld` seconden). Van wie de host nog niets hoorde, telt als zonder.

## Het Caravan Pack (Tom, 22-12-2026)

Dezelfde bronnen en hetzelfde systeem als het Hunter's Pack, met een kwart van de kans (`TASDROP[5]`). Zeldzaamheid: het
Hunter's Pack `uncommon` (groen, nieuw), het Caravan Pack `rare` (blauw); `epic` en hoger blijven vrij voor latere tassen.

| bron | Hunter's Pack | Caravan Pack |
| --- | --- | --- |
| de kar van The Heist, per speler | 1 op 20 | 1 op 80 |
| de baaskist van Reinier | 1 op 40 | 1 op 160 |
| een menselijke vijand, voor het team | 1 op 666 | 1 op 2666 |
| rollen (`rol`) | ja | ja |

- **Een tas per ronde voor het team, welke dan ook**: ze delen `tasRonde`. De host trekt eerst voor het Caravan Pack
  (`TASVOND`, de zeldzaamste eerst; `tasTrek`, `tasKarTrek`), zodat de gewone de zeldzame nooit in de weg zit. Elke tas heeft zijn eigen
  zakken (`tasZak`: `tasBaas` en `tasBaas_5`).
- **Hij valt ook als je het Hunter's Pack nog niet hebt.** Wie een grotere tas heeft (gedragen of in de tas), telt als iemand die de
  kleinere al heeft: `tasHoogste()`, `tasKanVinden(n)`, `tasNodig(n)`. Een gast meldt met `tasHeb` zijn grootste tas (`a`, een getal).
- **Welke tas het is reist mee**: in de tas is het `buit_tas` of `buit_tas5` (`TASSEN[n].ding`, `tasVanDing`), op de grond `d: { tas: n }`,
  in de baaskist `loot.tas` en `v`, uit de kar `tasvond` met `n`.
- **Equip met het Hunter's Pack om** (Tom, 31-12-2026; eerder viel het altijd op de grond, ook alleen): het oude pack verdwijnt, net als een tas uit
  de winkel. Alleen in Co-op, en alleen als een teamgenoot een kleinere tas heeft, komt het op de grond (`tasEquip`, `tasOudWeg`). De host beslist
  (`tasNodig`); een gast vraagt het met `tasOud` en zijn plek. Het blijft liggen tot het hele team in het shopgebied is (`rest: 1`, `buitRestStap`). Zit er
  een kleinere gevonden tas in je tas terwijl je een grotere draagt, dan heeft die geen Equip, wel Drop.
- Op de grond is zijn licht blauw (`TASDROP[5].kleur`), dat van het Hunter's Pack goud.
- **Nog een tas erbij**: een regel in `TASSEN` (met `ding` en `zeld`), een in `TASDROP`, het nummer vooraan in `TASVOND`, en de `ding` in
  `buitLijst`.

## Wat Tom wil (20-12-2026; de aantallen zijn sinds 2-1-2027 elk 2 hoger)

- Tot **10 plekken**, in **4 stappen** in plaats van per plek. Elke stap is een eigen tas met een naam en een plaatje.
- De eerste drie koop je in de winkel, op volgorde. De vierde (10 plekken) is **niet te koop: alleen als drop**.
- De eerste tassen bewust simpel en de vierde niet te episch, zodat er later nog grotere en mooiere kunnen komen.
- Het tasscherm (de inventory) mag bij een grote tas niet alles op een rij zetten: **maximaal 4 vakken breed**, bij de
  grootste tas (10) **5 breed**.

## De vijf tassen

| | naam (in het spel) | plekken | prijs | hoe | plaatje |
| --- | --- | --- | --- | --- | --- |
| 1 | Cloth Bundle | 6 | 15 | winkel | `items/tassen/cloth_bundle.png` |
| 2 | Ochre Pouch | 8 | 50 | winkel, na de Cloth Bundle | `items/tassen/ochre_pouch.png` |
| 3 | Trader's Sack | 10 | 100 | winkel, na de Ochre Pouch | `items/tassen/traders_sack.png` |
| 4 | Hunter's Pack | 12 | geen | alleen als drop | `items/tassen/hunters_pack.png` |
| 5 | Caravan Pack | 14 | geen | alleen als drop, zeldzamer | `items/tassen/caravan_pack.png` |

Elke tas vervangt de vorige (je hebt er een, de grootste die je hebt). Tot 10 plekken kost het samen 165 goud (was 205).

Korte teksten voor in de winkel en de inventory (`TASSEN.tekst`, Tom koos reeks A, 20-12-2026: kort en gewoon):

1. "A cloth tied in a knot. Better than nothing."
2. "A sturdy pouch, dyed red."
3. "A big sack for the long road."
4. "A hunter carries what he needs, and a little more. Not for sale." (sinds 22-12-2026; eerst "The best bag there is. Not for sale.")
5. "It crossed the desert more times than its owner. Not for sale." (Tom, 22-12-2026)

## De plaatjes

Gemaakt in Grok Imagine met de drie vaste stijlvoorbeelden voor items (`notities/art-stijl.md`, Items), de rode buidel
en de draagzak eerst goedgekeurd en daarna als voorbeeld meegegeven voor de rest van de reeks.

| plaatje | Grok | op het vel |
| --- | --- | --- |
| `cloth_bundle.png` | `05f26d35-8f6a-480b-acb4-e3d778cd2dfb` | het midden (het bundeltje) |
| `ochre_pouch.png`, `traders_sack.png`, `hunters_pack.png` | `448b548a-2b06-4212-a077-c004bb95c4af` | tweede, derde en vierde (het kleine tasje links niet) |

https://grok.com/imagine/post/05f26d35-8f6a-480b-acb4-e3d778cd2dfb en
https://grok.com/imagine/post/448b548a-2b06-4212-a077-c004bb95c4af. De vellen staan in `items/tassen/bron/`;
`python3 tools/tassen_bak.py` knipt ze opnieuw (hoogte 256, wit weg, randkleur zonder witte zoom).

Stijlcheck (`python3 tools/stijlcheck.py items/tassen/*.png --reeks`): de Cloth Bundle en het Hunter's Pack passen; de
Ochre Pouch is net iets warm en kaal, de Trader's Sack net iets warm. Met het oog passen ze bij de kalebas; de vier zijn
goed uit elkaar te houden (de reeks-check is schoon).

Afgekeurd onderweg (niet gebruiken): een eerste reeks met metalen gespen en een moderne rugzak
(`750f571b-e05f-42e0-aee4-6fdc12e8dc99`), een tweede die te realistisch was met bontharen en vier keer hetzelfde bruin
(`151bd330-3c3f-486a-8613-fd4d73e32bdd`), en uit de derde de schoudertas (te vrouwelijk) en de mand (geen tas)
(`7981c4b7-e3b6-4cd2-8d83-ffdad389b07f`).

## De zeldzaamheid (ZELD, Tom, 21-12-2026)

Zoals in WoW krijgt een bijzonder ding in de tas een rand in de kleur van zijn zeldzaamheid, en zijn naam (`#invnaam`)
dezelfde kleur: **rare** blauw (`rgba(80,140,210,.5)`, de naam `#4da3ff`, het amulet: `wardDing` en het amuletvak in `INV_UITRUST`) en **epic**
paars (`rgba(150,90,200,.5)`, de naam `#b866f5`, Kovu: `STOK_INFO.kovu`, in de rij met de stokken). Een ding krijgt het met `zeld: 'rare'` of
`zeld: 'epic'`; de klassen `zeld-rare` en `zeld-epic` op `.invvak` en `.invspeer`, de naam via `zeldNaam`. De rand is bewust
subtiel (Tom, 21-12-2026: twee keer subtieler; nu alleen een zachte gekleurde rand, geen gloed). Gekozen houdt het de rand en krijgt het er een gouden ring bij.


## Dood met de tas open, en een revive bij een volle tas (31-12-2026)

- **Dood in Co-op** (`invDood`, `invDoodNiet`, `invDoodStap`): de tas mag open en het spel loopt door. Verplaatsen, omdoen en droppen mag; gebruiken geeft een melding. Kom je terug,
  dan gaat hij dicht. In een level alleen blijft hij dicht: daar staat het doodscherm. Proef: `node tools/ronde_eind_test.js --deel dood`.
- **Een revive kost geen plek**: hij staat op de actiebalk (G). Na de koop gloeit het vakje en zegt een regel het (`BALK_WIJS`, `balkWijs*`). Een ding dat wel in de tas moet kost bij een
  volle tas nooit goud. Proef: `node tools/speerles_test.js`.
