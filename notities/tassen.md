# De tassen (bag upgrades)

Status (20-12-2026): ingebouwd. Kop in de HTML: `// de tas (de inventory, zie notities/tassen.md)` in "het gif" (`TASSEN`,
`TAS`, `invMax`) en `// ---- de drop van het Hunter's Pack` na de baaskist (`TASDROP`). Proeven: `node tools/nieuw_test.js` (nieuw in de tas), `node tools/tassen_test.js`
(sandbox: elke tas, het raster, de uitrusting, de omzetting, de winkel, Equip, E, de knikkerzakken) en
`node tools/mptest.js --tassen --spelers 2` (Co-op); het Duel zit in `--duel --duelwinkel`.

## Het nieuwe tasscherm (ontwerp 21-12-2026, nog niet gebouwd)

Tom keurde een nieuw tasscherm goed: de opengeklapte tas zelf, een bruine basistas met per tas een eigen laag erachter,
een kort uitlegbord met een zwevend kaartje voor de details, en de itemknoppen op **1, 2 en 3** in plaats van R en T
(drie vakjes, ook op de klep). De actiebalk in het spel blijft verder zoals hij is. De volledige opdracht, de bronnen en de
voorbeelden: **`design/tas_ui/README.md`**. Tot dat gebouwd is, klopt wat hieronder staat over het huidige scherm.

## Hoe het werkt

- **`TASSEN`**: de rij tassen, `[0]` is geen tas (2 plekken). `K.tas` (in `mpKoop()`, ieder het zijne) is de plek in die
  rij: 0 geen, 1 Cloth Bundle, 2 Ochre Pouch, 3 Trader's Sack, 4 Hunter's Pack. `tasNiveau()`, `tasNu()`, `invMax()`
  (de plekken van je tas). Buiten de winkelstaten geldt `tasLos`, alleen in de sandbox; in een gewoon level heb je 2.
- **De winkel** (`MPC_WINKEL` 'tas', Co-op en het Duel): naam, prijs, uitleg en plaatje (`tasBeeld`, `wkkBeeldSrc`,
  `mpcBeeld`) volgen de volgende tas (`tasVolgende`, te koop t/m `TAS.winkel`). Na de Trader's Sack: "The biggest bag for
  sale. A bigger one is found, not bought." (`mpcWinkelHeb`, `mpcWinkelNiet`). Een koop zet `K.tas` een hoger en vervangt
  zo de vorige tas; `mpcWinkelKoop` kopieert het artikel voor de koop, zodat Undo en de melding de gekochte naam houden.
  Undo kan als alles in de vorige tas past. Niet te verkopen (`MPC_VERKOOP_NOOIT`). Het Duel houdt `K.tas` over de rondes
  (`pvp.dw.koop`), Co-op over de episode (`C.ep.tas0`) en de rejoin.
- **Oude standen**: een `K.tas` van voor de tassen telde gekochte plekken (2 + n). `mpTerugNaLos` zet zo'n stand (zonder
  `tasV: 2`) om met `tasVanOud`: de kleinste tas waar alles in past (3 plekken wordt de Cloth Bundle, 5 de Ochre Pouch, 7
  of 8 de Trader's Sack).
- **Het tasscherm** (`invUIToon`): `#invvakken` is een raster, `tasKolommen`: hooguit `TAS.breed` (4) breed, bij `TAS.max`
  (10) `TAS.breedMax` (5). Onder de speren de uitrusting (`INV_UITRUST`, `#invuitrust`, `invUitrustToon`): een vak per
  ding dat je draagt, in de stijl van de speerkaarten (`.invspeer.invuit`): de tas en het amulet (`notities/amulet.md`).
  Klik toont de uitleg (`invUit`, `invUitInfo`), en de knop als de regel er een heeft (`knop`, het amulet: Take off). Daaronder de telling
  (`#invtel`). Slepen is er niet (ook niet bij de speren): een gevonden tas zet je om met Equip.
- **De menubalk** (op verzoek 21-12-2026, zoals de microbalk in WoW): rechtsonder een rij knoppen (`#menubalk`,
  `MENUBALK`, `menuBalkMaak`, `.mbvak`), in de stijl van de actiebalk, alleen op een laptop. Nu een knop: de tas, met het
  plaatje van je tas (`tasNu().img`; zonder tas de Cloth Bundle grijs en donker, `.dof`, een leeg tasvak zoals in WoW), de toets I in de hoek en bezet/totaal (`3/6`),
  rood als hij vol is (`.vol`); een klik opent of sluit het tasscherm (`.open` zolang het open is). De balk ligt boven het
  tasscherm (z-index 7) en is weg in de pauze, een ander menu, dood of gewonnen. `invTelHud` loopt elk beeld vanuit
  `loop` maar raakt de pagina alleen als er iets veranderde. **Later komen hier de kaart, achievements en meer bij:** een
  regel in `MENUBALK` (k, toets, img of svg, dof, tel, vol, open, nieuw, titel, klik). Op de telefoon blijft het tasje rechtsboven
  (`#invknop`) met dezelfde telling klein in de hoek (`#invteltje`); op een laptop is dat tasje weg.
- **Nieuw in de tas** (op verzoek 21-12-2026: een gevonden amulet viel niet op; kop `// ---- nieuw in de tas`, `NIEUW`):
  wat je vindt (de bijl, het briefje, het Hunter's Pack, het amulet; niet wat je koopt) springt op vanaf de kruin van Amir, hangt even
  los boven zijn hoofd zodat je ziet wat het is (`NIEUW.kruin`, `NIEUW.hoog`), en vliegt in een boog naar de tasknop (`nieuwGevonden`, `nieuwVliegStap`, laag `#nieuwlaag`,
  de schermplek via `goudNaarLaag` van het vliegende goud), met een tingel van drie tonen (`nieuwTing`, gesynthetiseerd)
  en een sprongetje van de knop (`.pop`). Daarna gloeit de knop zacht pulserend met een goud ! rechtsboven (`.nieuw`,
  `.nieuwi`, het teken van het praatwolkje) tot je de tas opent; het vak in de tas gloeit tot je het aanklikt
  (`nieuwGezien`). Wat uit de tas gaat (Equip, Drop) is niet meer nieuw (`nieuwOpruim` in `invUIToon`). Bewaard als buit
  (`buit_nieuw`, een object per soort, en `buit_nieuwTas`, via `buitZet`), dus in Co-op per speler in koop. In de menubalk
  is het een veld `nieuw` van de regel, dus de kaart en achievements kunnen het later ook. Op de telefoon niet (regel 17):
  daar alleen de tingel. De hooks: `wardGevonden`, `tasGevonden`, `buitBijlGeef` en het briefje in `buitGeef`. Proef:
  `node tools/nieuw_test.js [map]`.
- **Sandbox**, rij **Tas**: een knop per tas, Tas vol kalebassen, Pack gevonden (in je tas) en Pack op de grond, en de
  knoppen van het amulet (`notities/amulet.md`).

## Het Hunter's Pack: de drop (Tom koos optie A, 20-12-2026)

Alleen in Co-op met goud en een winkel (`tasDropAan`: Survival, The Raid, The Heist, de episodes met winkels), elke kans
uit een knikkerzak (`buitKans`, regel 16, `TASDROP`):

| bron | kans | hoe |
| --- | --- | --- |
| de kist op de kar van The Heist | 2 op 15 per speler (`tasKar<slot>`), de eerste raak telt | `heistKistLeeg` → `tasKarTrek`, de host stuurt `tasvond` |
| de baaskist van Reinier | 1 op 15 (`tasBaas`) | een vak in het buitvenster (`buitRol` `tas`, `buitInhoud`) |
| elke menselijke vijand | 1 op 250 voor het team (`tasMens`) | `mpcKill` → `tasMensTrek`, op de grond (`ltas`) |

- **Een per ronde voor het hele team** (Tom, 20-12-2026; een level van een episode telt als ronde): zodra de host een
  pack in de kar, de kist of op de grond legt, zet hij `pvp.coop.tasRonde` (`tasRondeOp`, `tasRondeSleutel`) en trekt hij
  die ronde niet meer (`tasRondeVrij`). De kar trekt de spelers in een willekeurige volgorde en stopt bij de eerste raak
  (ook als die het al had en goud krijgt). De kansen zijn sindsdien 20% kleiner (waren 1 op 6, 1 op 12 en 1 op 200).

- Gevonden zit het pack in je tas als buit (`buit_tas` in `koop`, `buitLijst`, telt geen plek). `INV_DING.tas` heeft de
  knop **Equip** (`tasEquip`): `K.tas` wordt 4, de oude tas is weg. **Drop** legt het op de grond (`losTasNeer`).
- **Op de grond** (`losTassen`, `drawLosTassen`, met een zachte gloed): sta je ernaast en kun je het pakken, dan staat er
  "[E] Pick up" (`praatEWolk`, net als "[E] Trade"); E (`losTasE`) pakt het. De host beslist (`losTasGeef`): een gast
  vraagt het met `ltasVraag`, de host geeft het aan wie het eerst vroeg (`ltasJij`, de ander `ltasNee`: "Your teammate
  was quicker") en meldt `ltasPak` (bij iedereen weg). Eerder pakte ieder het zelf, en drukten twee spelers tegelijk E,
  dan kregen ze het allebei. Een nieuw level ruimt het op. Hetzelfde systeem draagt ook het amulet (Serpent en Scorpion
  Ward): een ding op de grond heeft dan `d: { ward }` met zijn stand (`losTasKan`, `losTasKrijg`, zie `notities/amulet.md`).
- **Heb je het al** (gedragen of in je tas, `tasKanVinden`): op de grond "You already carry a Hunter's Pack. Leave it for
  a teammate." en het blijft liggen; in de baaskist "You already carry one" (de host laat een gast toe, die keek zelf al;
  een pack dat niemand pakt laat de kist niet open staan, `buitLeeg`); uit de kar krijg je `TASDROP.goud` (40) in plaats van het pack.
- **Heeft iedereen het al** (Tom, 20-12-2026), dan valt het niet meer: geen trek in de kar, de baaskist of bij een mens
  (`tasNodig`). Wat een gast heeft weet alleen hij: hij meldt het de host met `tasHeb` (`tasHebStap`, bij een
  verandering en elke `TASDROP.meld` seconden). Van wie de host nog niets hoorde, telt als zonder.

## Wat Tom wil (20-12-2026)

- Tot **10 plekken**, in **4 stappen** in plaats van per plek. Elke stap is een eigen tas met een naam en een plaatje.
- De eerste drie koop je in de winkel, op volgorde. De vierde (10 plekken) is **niet te koop: alleen als drop**.
- De eerste tassen bewust simpel en de vierde niet te episch, zodat er later nog grotere en mooiere kunnen komen.
- Het tasscherm (de inventory) mag bij een grote tas niet alles op een rij zetten: **maximaal 4 vakken breed**, bij de
  grootste tas (10) **5 breed**.

## De vier tassen

| | naam (in het spel) | plekken | prijs | hoe | plaatje |
| --- | --- | --- | --- | --- | --- |
| 1 | Cloth Bundle | 4 | 15 | winkel | `items/tassen/cloth_bundle.png` |
| 2 | Ochre Pouch | 6 | 50 | winkel, na de Cloth Bundle | `items/tassen/ochre_pouch.png` |
| 3 | Trader's Sack | 8 | 100 | winkel, na de Ochre Pouch | `items/tassen/traders_sack.png` |
| 4 | Hunter's Pack | 10 | geen | alleen als drop | `items/tassen/hunters_pack.png` |

Elke tas vervangt de vorige (je hebt er een, de grootste die je hebt). Tot 8 plekken kost het samen 165 goud (was 205).

Korte teksten voor in de winkel en de inventory (`TASSEN.tekst`, Tom koos reeks A, 20-12-2026: kort en gewoon):

1. "A cloth tied in a knot. Better than nothing."
2. "A sturdy pouch, dyed red."
3. "A big sack for the long road."
4. "The best bag there is. Not for sale."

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
dezelfde kleur: **rare** blauw (`rgba(80,140,210,.5)`, de naam `#4da3ff`, het amulet: `INV_DING.ward` en het amuletvak in `INV_UITRUST`) en **epic**
paars (`rgba(150,90,200,.5)`, de naam `#b866f5`, Kovu: `STOK_INFO.kovu`, in de rij met de stokken). Een ding krijgt het met `zeld: 'rare'` of
`zeld: 'epic'`; de klassen `zeld-rare` en `zeld-epic` op `.invvak` en `.invspeer`, de naam via `zeldNaam`. De rand is bewust
subtiel (Tom, 21-12-2026: twee keer subtieler; nu alleen een zachte gekleurde rand, geen gloed). Gekozen houdt het de rand en krijgt het er een gouden ring bij.

