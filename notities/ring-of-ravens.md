# Ring of Ravens

Een nieuw **rare** item (blauw, geen epic; Tom, 29-12-2026): een ring die een raaf op Amirs schouder zet. Hij krast af en toe, en in een
gevecht jaagt hij met je mee. **Stand:** een zeldzame drop van Joyembe in
**Joyembe: Test 2** (speer), en bij de vuurspuwer standaard aan in **Mwenge 14: Ring of Ravens** (`VUUR_14`) en met de sandboxknop **Raven** (`#sbraaf`, `sbRaaf`). Meer dan de jager doet de ring niet: rare krijgt geen extra bonus.

Nog te bouwen: de drop in Survival en Co-op (alles behalve de tutorial en The Back Streets).
Tot dan kan alleen de designer hem in Survival solo krijgen: het vinkje "Start with the Ring of Ravens (designer)" in de lobby, blok Shop
(`pvp.inst.coop.beginRaaf`, nagekeken door `mpStart`, `mpcBeginRaaf` doet hem om). Met elk wapen, ook na opnieuw starten en naast de Iron Ring; telt
niet voor de highscores (`DSV.ooit`). Nakijken: `node tools/ring_raaf_survival_test.js [uitmap] [--wapen speer|stok|vuur]`.

## De ring en de drop (`RING`, `joyRingStap`)

- `RING.soort.raaf` is het ding; `buit_ringen` (`ringStand`) is `{ tas, aan }`: hooguit `RING.max` (2) om. In de tas kost een ring een plek, gedragen niet. De vakken `ring0` en
  `ring1` staan in `INV_UITRUST`, onder Worn. Om: `ringOmdoen`, af: `ringAf`, oppakken: `ringKrijg` (op de grond `losTassen` met `d.ring`), laten vallen: `ringNeer`.
- Een nieuwe ring: een regel in `RING.soort`, met `aan` en `af` voor wat er bij het omdoen gebeurt.
- De drop (Tom, 29-12-2026): niet uit de Mystery Bag, maar van Joyembe zelf. Is hij dood, dan landt Rosa op hem en trekt `joyRingStap` uit een knikkerzak (`level.joyRing`,
  in Test 2 1 van de 2, ruim om te testen; de echte kans kiest Tom nog). Niets: Rosa vliegt weg (`raafGaat`). Wel: de ring ligt naast hem en Rosa wacht op zijn lijk tot je
  hem omdoet; dan vliegt ze naar je schouder (`joyRosaGeef`, `rosaKomt`) en pas daarna is het level klaar. Doe je hem af, dan vliegt ze weg.
- Het plaatje `items/buit/ring_raven.webp` komt uit Grok (`db41c4e8-8109-48d5-b92d-829a5b59e1fc`, origineel in `items/buit/bron/`), geknipt met `tools/ring_knip.py`: de veren iets
  lichter, want het vak is bijna zwart. De ringvakken zijn hoger dan de andere, met een felle blauwe rand en een gloed achter de ring (`.invuit.ring.zeld-rare`). Een aangeklikt vak heeft een gouden rand.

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
- **Hoogte** (`baan[1]`, Tom 31-12-2026: hij zat te laag, en daarna nog iets hoger): 2,45 Amir boven Amirs voeten, ook als hij met je meevliegt. Eerst 1,68: sprong je, dan zat hij naast je
  levensbalk, want hij stijgt iets later dan jij. De duik begint op `schuin`. Na de klap gaat hij eerst steil omhoog en dan pas over de vijand heen.
- **Laag plafond** (`raafDak`): hij kijkt naar de plafondlijn en de onderkant van `zwevers`, boven Amir en boven zichzelf, en blijft er `dak` onder; zijn rondjes worden
  dan lager en vlakker. Is er minder dan `krap` (1,75 Amir) ruimte, of is het een kamer met diepte (`kamerNu`) of de geheime ruimte van de haven, dan blijft hij zitten.
- Is het 1,1 s stil, dan landt hij, van achter Amir in diens kijkrichting: eerst zakken, dan onder de levensbalk door. Lukt dat 4 seconden niet, dan landt hij hoe dan ook.
- Krassen (`kra`): een knikkerzak met 7, 11 of 16 seconden, alleen als het rustig is, en een keer na elke landing.
- Beelden: `duik` (`raak`: het beeld van de klap), `klim`, `bocht` (van links naar rechts; andersom gespiegeld) en `land` (anker op zijn
  poten) uit `jager.json`; het gewone vliegen is `opzij` van de raven in Kofara. Geluid: `sounds/raaf/`, volumes in `ROSA.jaag.geluid`.
- `rosaLaad` roept `laadNodig('koe')`: anders gooit `koeVrij` de beelden van de raven tijdens het laden weg en blijft het laadscherm 40
  seconden staan.
- Bekend: draait Amir zich om terwijl de raaf neerstrijkt, dan springt de raaf in een beeld mee om. In Co-op met meer spelers is de jager nog niet gebouwd (`rosaJaagStap` stopt daar), in Survival solo jaagt hij wel.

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
