# De spullen van Bibi Shani (kalebassen en tegengif)

Status (20-12-2026): ingebouwd en gekoppeld. In Co-op verkoopt Shani ze met haar riem en haar stem (zie "Haar winkelscherm
en het koppelen"); ze gaan in de tas en werken met Use in de tas of met itemvakje 1, 2 of 3 (tot 21-12-2026 R of T). Shani zelf (frames, plekken,
stem, haar plekken in Co-op) staat op de branch `claude/inspiring-euler-qcfnky`: zie `notities/shani.md` daar. Ontwerp en quest: `claude/kruidenvrouw_ontwerp.md`
in het project.

## Wat Tom wil (19-12-2026)

- Twee betere kalebassen dan de gewone (`items/potions/hppotion.png`): een **betere** en een **veel betere**.
  **Alleen te gebruiken tussen de rondes in**, niet tijdens een gevecht.
- Een apart **tegengif** in een kalebas die de code **omkleurt naar het gif** waar hij tegen is. Neem je hem in, dan krijg
  je een buff: **x rondes immuun** voor die soort (de quest zegt 5 rondes, `claude/kruidenvrouw_ontwerp.md`).
- Plaatjes als icoon, maar ook bruikbaar in het spel (in de wereld, in de tas, in een itemslot).
- Tom vond alle zes de ontwerpen "top"; de derde kalebas en de extra tegengif-vormen zijn reserve of voor later.

## De bestanden

Alles is te maken met `python3 tools/shani_items.py` (knipt de Grok-vellen uit `items/shani/bron/`, haalt het wit weg,
zet alles op hoogte 300 zoals `hppotion.png`, maakt de maskers en de voorbeelden).

| bestand | wat | Grok |
| --- | --- | --- |
| `kalebas_beter.png` | ivoorwit sinds 31-12-2026 (`tools/kalebas_beter.py` uit `items/shani/bron/kalebas_beter_bruin.png`), daarvoor donker gepoetst bruin; extra rood-witte kralen | `4ea3b44d-fc28-4c15-97e7-03c0044ae07b` (links) |
| `kalebas_veel_beter.png` | diep rood, messing ringen en noppen, kauri en rood kwastje | idem (midden) |
| `kalebas_legendarisch.png` | bijna zwart, amber gloeiende lijnen, messing dop, kraag van kauri's | idem (rechts) |
| `tegengif_kantine.png` | ronde veldfles met een verfband en gesmolten was om de hals | `38c48d76-937a-4fab-b9b8-bef77161f912` (links) |
| `tegengif_dubbel.png` | dubbele kalebas met een gekerfde slang, onderste bol in doek | idem (midden) |
| `tegengif_dubbel_schorpioen.png` | dezelfde dubbele kalebas, met een gekerfde schorpioen in plaats van de slang: deze gebruik je voor het schorpioen-tegengif (Tom, 19-12-2026: een slang op het schorpioengif is raar) | `c07ccfb6-c1ea-4961-881d-544f340fe394` (edit van het vel, alleen de middelste) |
| `tegengif_flacon.png` | slanke flacon met een band en een slangentand aan het koord | idem (rechts) |
| `tegengif_*_masker.png` | wit = het grijze vlak dat de code omkleurt | |
| `voorbeelden/tegengif_<vorm>_<gif>.png` | voorgekleurd: `schorpioen`, `zwarte_slang`, `blauwe_slang`, `fosfor`; `tegengif_dubbel_schorpioen.png` is de schorpioenvorm (er is geen dubbele met slang in schorpioenkleur) | |
| `ward_zwart.png`, `ward_knock.png` | alleen voor het keuzevak van de Serpent Ward: de dubbele kalebas in de kleur van het licht van het amulet (`WARDKLEUR`, `python3 tools/shani_items.py --ward`) | |

Grok-pagina's: https://grok.com/imagine/post/4ea3b44d-fc28-4c15-97e7-03c0044ae07b en
https://grok.com/imagine/post/38c48d76-937a-4fab-b9b8-bef77161f912 en de schorpioen-edit
https://grok.com/imagine/post/c07ccfb6-c1ea-4961-881d-544f340fe394 (gemaakt met `hppotion.png` op wit als referentie).

Let op de stijl: de drie kalebassen zijn iets realistischer geschilderd dan `hppotion.png` (minder dikke lijnen). Op
spelgrootte (de HUD toont 28 px hoog, in de wereld 0,40 x Amir) valt dat weinig op; vindt Tom het toch te veel, dan een
edit in Grok met `hppotion.png` als tweede beeld.

## Wat er gebouwd is (blok "de spullen van Bibi Shani", zoek op `SHANI_WAAR`)

Afspraken van Tom na het grillen (19-12-2026):

| ding | sleutel | prijs | wat |
| --- | --- | --- | --- |
| Better Gourd (`kalebas_beter.png`) | `kalBeter` | 12 | 2 levens terug |
| Grand Gourd (`kalebas_veel_beter.png`) | `kalVol` | 25 t/m ronde 3, 35 t/m ronde 6, daarna 4 per ronde erbij; soms 20% korting | 4 levens terug (tot `shaniVol()`, met Fourth Life of Extra life hoger) |
| Scorpion Antidote | `tgSchorpioen` | 8 | 3 rondes: een schorpioen raakt je niet meer |
| Nightfang Antidote | `tgZwart` | 8 | 3 rondes: het spuug van de Nightfang doet geen schade en duwt niet |
| Moonwind Antidote | `tgKnock` | 8 | 3 rondes: het spuug van de Moonwind Viper duwt niet |
| Stoneglow Antidote | `tgFosfor` | 8 | 3 rondes: de beet van de Stoneglow doet geen schade en versteent je niet |

- **In de tas.** Ze zijn ISLOT-dingen (`ISLOT.dingen` en `ISLOT.info` krijgen ze bij het laden): kopen of de sandbox
  stopt ze in `islotTas`, I zet ze in itemvakje 1, 2 of 3, die toets gebruikt ze (`islotToets` geeft ze aan `shaniGebruik`). In de
  tas (I) heeft een ding van Shani ook een knop **Use** (Tom, 20-12-2026: gebruiken zonder actiebalk), met Put in quick slot
  ernaast: `INV_DING['isl_' + k].knop = 'Use'`, de klik op `#invgebruik` gaat langs `shaniNietWaarom` (anders schudt de
  knop en staat de reden in de uitleg) en dan naar `shaniGebruik`. Ze
  zijn alleen voor jezelf: geen bericht naar het team, geen effect in de wereld. Niet in de kist van een elite (BUIT).
- **De kalebassen alleen tussen de rondes** (`shaniTussenRonde`): in Co-op Survival en The Heist de fase (`SHANI_WAAR.rust`:
  wacht, naar de winkel, winkel, klaar; een gast kent de vijanden niet, wel de fase); in een Co-op episode, solo en de
  sandbox: geen levende vijand binnen een half scherm plus twee Amir en geen arena. Mag het niet, dan schudt het slot
  en zegt een hint "Only between rounds" of "Your lives are full" (`shaniNietWaarom`); de kalebas blijft in de tas.
- **Het tegengif** zet `shaniImm[soort] = SHANI_WAAR.rondes` (3). Immuun (`shaniImmuun`, ook met een wakker amulet in het
  vak, `wardImmuun`, zonder rondes: `notities/amulet.md`): in `updateVenom` voor het spuug
  (`zwart` en `knock`), vooraan in `fosforBijt` (de Stoneglow), en in de charge van de schorpioen. De aanval ketst af:
  geen schade, geen terugstoot, en een zacht randje in de gifkleur om Amir (`shaniAfkets`, `shaniTekenVoor`, 0,5 s).
- **Rondes tellen** (`shaniRondeOm`): in Co-op als de fase van `golf` weggaat (een ronde voorbij) of van `ep` naar `klaar`
  (een level van de episode); buiten Co-op bij `winLevel` (een level telt als ronde). Op 0: een hint "... wore off".
  Het tegengif gaat mee naar het volgende level (`goudVerder` zet `shaniImmBank`); opnieuw beginnen zet het terug op
  wat het aan het begin van het level was (`goudReset`), een nieuwe run maakt het leeg (`goudBegin`, `mpCoopStart`).
- **De buffrij** (Tom: een vaste, kleine plek voor buffs en debuffs): `#buffrij` staat net boven de actiebalk, een vakje
  van 34 px per buff met het plaatje, een rand en gloed in zijn kleur en een cijfer. `buffZet(id, { naam, img, n, kleur, de })` (of `svg` in plaats van `img`, en met `uitleg` een zin bij de muis)
  en `buffWeg(id)`; `de: true` is een debuff (rode rand als er geen kleur is). Alleen als de actiebalk er staat. Het
  tegengif zet er per soort een vakje met het aantal rondes (`shaniHud`), Momentum van Torch een vakje met de seconden (`vsVaartHud`), het amulet een vakje met zijn teller (`wardHud`,
  "7/12": een cijfer van meer dan twee tekens krijgt een kleiner lettertje). Gebruik deze rij voor elke nieuwe buff of debuff.
- **Het tegengif-plaatje**: de dubbele kalebas, voorgekleurd (`voorbeelden/tegengif_dubbel_<gif>.png`); voor de schorpioen
  de vorm met de gekerfde schorpioen. De andere vormen (kantine, flacon) en het sterke tegengif van 5 rondes komen
  eventueel later.
- **Haar voorraad** (Tom, 19-12-2026, `shaniWaar`, `shaniBezoek`, `shaniNiet`, `shaniWegUit`): ze biedt er per bezoek altijd
  maar **twee** aan (`SHANI_WAAR.aanbod`), getrokken uit een knikkerzak met alle zes (`kivZak('shaniWaar', ...)`), zodat je in drie
  bezoeken alles een keer ziet. Ze heeft er maar **een van elk**: wat iemand koopt is weg, in Co-op voor het hele team
  (bericht `shaniweg`, de host stuurt de voorraad met `shanivoorraad`; geen Undo). Ieder koopt er hooguit **een per ronde**
  (`shaniWaar.koop`, "Shani sells you one thing a round."). **Komt Duka niet na Kivuli** (Ishmul, The Dye Yard en latere levels
  met winkels; `kivBesluit` geeft `duka: false`), dan heeft ze ook een gewone kalebas (de Gourd): `shaniBezoek(true)`.
  Ook die is er maar een keer (wie hem het eerst koopt heeft hem), maar hij telt niet mee voor de ene koop per ronde.
- **De Better Gourd en het tegengif groeien mee** (Tom, 22-12-2026): 12 en 8 goud tot en met ronde 6, daarna elke ronde 1
  erbij (`trappen` en `perRonde` bij `kalBeter`; `SHANI_WAAR.tgTrappen`, `tgPerRonde`), via dezelfde `shaniPrijs`. Zonder korting.
- **De Grand Gourd: vast 4 levens, prijs met de rondes, een beetje geluk** (Tom, 20-12-2026). Eerst maakte hij je
  helemaal vol voor 25 goud; vol groeit mee met Extra life (tot 7 levens), dus vroeg kopen en laat drinken gaf 5 of 6
  levens. Nu `heal: 4`. De prijs in Co-op (`shaniPrijs`, via `mpcWinkelPrijs` voor alles met `shani`, leest `C.ronde`, dat
  een gast via `cs` krijgt): `trappen: [[3, 25], [6, 35]]` (t/m ronde 3 25, t/m ronde 6 35), daarna `perRonde: 4`
  (ronde 9 47, ronde 12 59, ronde 18 83). Zo is hij bij de eerste winkel te betalen (rond 25 goud verdiend) en blijft hij
  laat een flinke uitgave. Bewaren loont niet meer dan 4 levens. **Geluk**: hangt hij aan haar riem, dan trekt de host
  uit de knikkerzak `geluk: [0.8, 1, 1, 1]` (`kivZak('shaniGeluk')`) een factor voor dat bezoek, `shaniWaar.kort`, mee in
  `shanivoorraad`; dus een op de vier keer 20% korting, nooit duurder. Hij is niet zeldzamer dan de rest (in drie
  bezoeken zie je alles een keer): hem lang niet zien voelde suf. `zeldzaam: n` (`shaniZakLijst`, alleen in elke n-de
  vulling van haar zak) bestaat nog maar staat uit. Terugverkopen bij Duka gaat naar `prijs` (25, `mpcBetaald`).
- **Sandbox**: de rij Shani items stopt ze in je tas; Round over telt een ronde af. Proef: `node tools/shani_winkel_test.js [map]` (ook de prijs en de zeldzaamheid van de Grand Gourd).
- **Co-op solo** (Single Player, Survival): ze verkoopt net als in Co-op, op Ishmul, The Dye Yard en The Raid (niet in The Caravan, The Heist of de Co-op episode, `shaniKaart`). Proef: `node tools/shani_solo_test.js [dye|raid|ishmul]`.

## Haar winkelscherm en het koppelen (blok "Bibi Shani verkoopt", 20-12-2026)

Haar scherm is haar riem: `design/shani/riem.png` (607x607, `SHANI_WAAR.riem`, van Tom, zie "Haar winkelscherm: de riem"
in `notities/shani.md`), haar jurk met riem, schouderband, mandje en zes leren labeltjes. De spullen hangen aan de
labeltjes (`SHANI_WAAR.haken`, in % van de plaat, uit `tools/shani_riem_mockup.js`). Het mandje (de questplek) doet nog
niets. (Eerst was er een omgekleurde mantel van Kivuli, `kleed.png`; die is vervangen door de riem en weggehaald.)

- **De riem werkt als de mantel van Kivuli, met een andere eigenaar.** `mantelVan()` geeft `kiv` of `shaniWaar`; de mantelfuncties
  (`kivMantelKant`, `kivMantelKeus`, `kivSel`, `kivMantelToets`, `kivMantelToon`) lezen daaruit de haken (`slots`, uit
  `kivSlots(voorraad)`), de keus (`sel`) en de kant (`kant`, bij haar `shaniMantelKant`: tegenover haar). `kivMantelToon` zet
  de plaat (mantel of riem) en de haken (`KM.pos` of `SHANI_WAAR.haken`). De klasse `shm` op `#winkelui` maakt het paneel
  smaller en de plaat vierkant (430 px, zoals de mockup) en verbergt Done (dat is van Kivuli); R doet bij haar niets.
- **"[E] Trade"** (Tom, 20-12-2026): zolang je bij haar iets kunt kopen (`shaniHandel`: ze heeft nog iets en jij kocht
  deze ronde nog niets bij haar, of ze heeft de losse kalebas), zegt haar wolkje "[E] Trade" in plaats van "[E] Talk"
  (`praatEWolk` met een woord) en is de eerste E meteen het aanbod. Daarna weer "Talk" en eerst een praatje.
- **Openen:** het aanbod (`shaniGesprek` met aanbod) roept `shaniRiemOpen`: alleen in Co-op (`shaniVerkoopt`) en als
  ze nog iets heeft. `wkkKan` laat de riem overal open, ook buiten de winkelkamer (zoals Kivuli bij de tempel); het spel
  loopt door. Dicht: Close, Escape, E, of als ze weggaat of jij verder dan `SHANI_STEM.weg` keer `SHANI.bij` wegloopt
  (`shaniVerkoopStap`); dan zegt ze gedag (`shaniRiemDicht`).
- **Haar voorraad per bezoek:** de host roept `shaniBezoek(zonderDuka)` als hij haar een nieuwe plek geeft (`shaniHostStap`,
  per winkelbezoek en ronde); `zonderDuka` is `C.winkelKiv && !C.winkelKiv.duka`.
- **Haar stem** (`SHANI_STEM`, `shaniStem(moment, wolk)`, `sounds/shani/`, ElevenLabs, zie de README daar): groet bij de
  eerste E, aanbod als de riem opengaat, koop na een aankoop, geengoud bij te weinig goud, een lachje als je een tweede
  ding wilt, een zucht als iets al weg is of ze niets meer heeft, afscheid als de riem dichtgaat. In de buurt neuriet ze
  af en toe (lopend altijd neuriën, in rust een knikkerzak met neuriën, lachje en zucht; `SHANI_STEM.sfeer`). Elk moment
  met meer regels gaat met een knikkerzak. Wat ze uitspreekt staat ook in haar wolkje, in gewone spelling (het accent
  zit in de stem): "Come back with heavier pockets", "Go well. Watch the grass", "You will thank me later". Alleen wie bij
  haar staat hoort het (lokaal, geen bericht), zoals bij Kivuli.
- **Proef:** `node tools/mptest.js --shani --spelers 2` kijkt na de E's ook de riem na: dezelfde voorraad bij host en
  gast, de riem open met haar plaat en haken, een koop van de gast ook bij de host weg, een tweede koop geweigerd, dicht.

## Omkleuren in de code

Twee manieren; de eerste is het eenvoudigst.

1. **Voorgekleurd**: laad `items/shani/voorbeelden/tegengif_<vorm>_<gif>.png`. Klaar.
2. **Met het masker** (voor een nieuwe kleur, bijvoorbeeld de zeldzame slang): een keer bij het laden bakken op een
   canvas.

```js
// kleur = gifkleur x (helderheid / gemiddelde helderheid van het grijze vlak), alleen waar het masker wit is
function tegengifBak(img, masker, rgb) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height);
  const m = document.createElement('canvas').getContext('2d');
  m.canvas.width = c.width; m.canvas.height = c.height; m.drawImage(masker, 0, 0);
  const md = m.getImageData(0, 0, c.width, c.height).data;
  let som = 0, n = 0;
  for (let i = 0; i < md.length; i += 4) if (md[i] > 128) { som += (d.data[i] + d.data[i+1] + d.data[i+2]) / 3; n++; }
  const gem = som / Math.max(1, n);
  for (let i = 0; i < md.length; i += 4) {
    const w = md[i] / 255; if (!w) continue;
    const l = (d.data[i] + d.data[i+1] + d.data[i+2]) / 3 / gem;
    for (let k = 0; k < 3; k++) d.data[i+k] = d.data[i+k] * (1 - w) + Math.min(255, rgb[k] * l) * w;
  }
  x.putImageData(d, 0, 0); return c;
}
```

**Kleuren: niet te fel, passend bij de slang** (Tom, 19-12-2026). Het tegengif moet niet schreeuwen, maar
gedempt zijn en meteen doen denken aan het beest dat je ermee bestrijdt. De kleuren in `tools/shani_items.py` zijn
daarom afgeleid van de sprites zelf (de meest voorkomende kleur van het lijf, iets gedempt):

| gif | kleur (RGB) | afgeleid van |
| --- | --- | --- |
| schorpioen | `[170,140,98]` stoffig zandbruin | `enemies/schorpioen1/` |
| zwarte slang (Nightfang) | `[96,86,78]` roetgrijs | `enemies/slang2_roet/` |
| blauwe slang (Moonwind Viper) | `[104,172,156]` gedempt turkoois | `enemies/slang1_knock/` |
| fosfor (Stoneglow) | `[112,150,52]` mosgroen | `enemies/slang_kop/fosfor/` |

Beoordeel ze in het spel, op spelgrootte en in de HUD, naast de slang zelf; niet los op wit. Vallen ze weg of zijn ze
toch te fel, pas dan alleen deze tabel en `GIFKLEUR` aan en draai het script opnieuw. Een tweede kleur uit de slang
(de paarse vlekken van de Moonwind Viper, het geelgroene gloeien van de Stoneglow) kan later als accent (kralen,
koordje) als Tom dat wil. De zeldzame slang krijgt een eigen kleur zodra die slang een ontwerp heeft.

## Nog open (voor Tom)

- Verkoopt Shani ook als Kivuli er is, of alleen in zijn plaats? En verkoopt Duka iets van haar?
- Het sterke tegengif van 5 rondes en de andere vormen: later. (De quest is er: het amulet, `notities/amulet.md`.)
