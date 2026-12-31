# Jeradi (codenaam Gerard 1), de discipel van de slangengod

Status (24-12-2026): **ingebouwd**, op de branch `claude/gerard1-overdracht`; Tom bekijkt eerst de schermafdrukken. Met
stem. Codenaam: Gerard 1. **In het spel heet hij Jeradi**; "Gerard" komt nergens in beeld. In de code: `JER`, `jer`, `JER_WAAR`,
`JER_STEM` (kop `Jeradi: de discipel van de slangengod die het gif verkoopt`).

## Wie hij is

Een magere oude man met grijze vlechten, een zwart gewaad, een saffraangele sjerp en een houten kistje met een slang erop.
Hij is een volgeling van Martine en de slangengod. Hij loopt door het dorp, fluistert tegen mensen en ronselt ze: "zij"
(Martine) heeft ze uitgekozen. De slangengod is onzijdig: "Them". Subtiel, een opletter kan het later samenvoegen. Hij is
meer een discipel dan een marktman. Later komen er misschien andere discipelen (zelfde zwart, geel en kistje, ander gezicht).

## Wat er klaarstaat

| wat | waar |
| --- | --- |
| frames, 9 sets | `karakters/gerard1/<set>/<set>_00.png` en verder, met `karakters/gerard1/gerard1.json` (duur per beeld, lus, pas) |
| winkelpaneel | `design/gerard1/paneel.png` (770x770, doorzichtig) |
| bronnen (Grok, ID voluit in de naam) | `karakters/gerard1/bron/`, `design/gerard1/bron/` |
| stem | `sounds/jeradi/` (20 losse mp3's, teksten in de README daar) |
| scripts | `tools/gerard1_knip.py` (frames), `tools/gerard1_paneel.py` (paneel), `tools/jeradi_stem.py` (stem) |
| zo moet het eruitzien | `karakters/gerard1/voorbeelden/`: `scene_voorkant.mp4`, `scene_rug.mp4`, `betrapt.mp4`, `winkelpaneel.png` |

De voorbeeldfilmpjes komen van een eerdere, minder scherpe knipronde: gebruik ze voor het gedrag en het tempo, niet als beeld.

Doek 300x440 voor elke set, grond op rij 428, voetmidden x 150, figuur 418 hoog, `tall` 1,3 (zo lang als de stadswacht en
Bibi Shani). Hij kijkt naar links; naar rechts is spiegelen. De slang op het kistje zit in de frames.

| set | beelden | gebruik |
| --- | --- | --- |
| `idle` | 20, lus | ademen. Beeld 0 mag iets langer staan (400 ms) |
| `loop` | 12, lus | lopen, 110 ms per beeld, 14,2 doekpixels vooruit per beeld (0,43 Amir per s; de dorpeling loopt 0,40) |
| `start` | 12 | van idle naar loop beeld 0; vooruitgang per beeld in `pas` |
| `stop` | 25 | van de loop naar idle; alleen instappen na loop beeld 7 (beeld 0 is loop beeld 8, `stopVanaf`); `pas` per beeld |
| `in` | 25 | van idle naar de fluisterhouding, sluit aan op `fluister` 36; achterstevoren is terug naar idle |
| `fluister` | 43, lus | fluisteren met de hand voor de mond |
| `blik` | 12 | vanuit `fluister` 35 of 36: hij stopt en kijkt de speler aan; houd beeld 11 vast; achterstevoren is terug |
| `draai` | 43 | begint in de **gespiegelde** idle (kijkt naar rechts) en eindigt met zijn rug naar ons; sluit aan op `rug` 5 of 6; achterstevoren is terug |
| `rug` | 11, lus | fluisteren met zijn rug naar ons; ongelijke duur per beeld, zie de json |

De sets `draai` en `rug` nooit spiegelen: dan zit het kistje onder de verkeerde arm.

## Gedrag (wens van Tom)

- Hij wandelt rustig, houdt stil bij iemand en fluistert een tijdje, dan loopt hij door.
- **Het fluisteren mag geen korte lus lijken.** Speel stukken in wisselende volgorde uit een knikkerzak (regel 16): klein
  knikken (beelden 3 tot 29), dichtbij blijven (24 tot 29 heen en terug), overeind en weer naar voren (29 tot 42, dan 0 tot 3).
  Zie `scene_voorkant.mp4`.
- **Komt een speler dichtbij, dan stopt hij, kijkt hem aan (`blik`) en wacht tot hij weg is.** Dan fluistert hij verder. Zie `betrapt.mp4`.
- **De rug-variant** kan alleen als hij naar rechts iemand voorbij is gelopen en zich naar hem omdraait. Zie `scene_rug.mp4`.
- E bij hem opent zijn winkel. Van fluisteren of lopen altijd eerst netjes terug naar rust, nooit een sprong (zoals Bibi Shani).

## Waar en wanneer (Tom, 24-12-2026)

Alleen in Co-op Survival en alleen tussen de rondes. Klappen en speren gaan door hem heen.

| map | waar | tegen wie hij fluistert |
| --- | --- | --- |
| Ishmul en The Heist | achterin de Water Court bij de tuin (`JER.wc.pad`) | de dadelverkoper (`jas`). Is Jeradi er, dan blijft die in `JER.wc.verkoper` |
| The Raid | het dorp tijdens de markt (`JER.rm.pad`), niet voor de deur van Duka (`JER.rm.deur`). Bibi Shani wandelt dan verderop (`JER.rm.shani`) | om en om de man met de zak (`drp`) en de waterdraagster (`wd`) |
| The Dye Yard | de kelder van The Dye Court (plek `'dc'`) | een eigen dadelverkoper (`jerBij`), die er alleen is als Jeradi er is |
| The Back Streets, straat 5 | op straat (`jeradi` in het level, plek `'wijk'`), ook tussen de gevechten; het eerste flesje is een cadeau (`wijkJeradi`) | niemand |
| The Caravan | niet | |

**Vervallen op 26-12-2026:** op The Dye Yard staat hij nu in de kelder van The Dye Court (plek 'dc', `notities/verfhof.md`), zonder dadelverkoper en ook samen met Kivuli. Wat hierna over plek 'dye' en `JER.dye` staat wordt niet meer gebruikt.

**The Dye Yard was tijdelijk**: die map krijgt ooit zelf een soort Water Court. Dan volstaat een eigen `pad`, en kunnen
`jerKlantZet`, `jerStraksStap` en `JER.dye` weg.

- **Hoe vaak**: `jerBesluit`, een knikkerzak van zes met vier raak (`JER.vaak`). In de lobby (blok Shop, Visitors, Jeradi): Jeradi
  comes (2 in 3 shops, 1 in 2 shops, Every shop, Off; `jerVaak`) en From shop (First, Second, Third; `jerVanaf`).
- **Samen**: mag met Duka en Bibi Shani, op Ishmul en The Raid ook met Kivuli. Op The Dye Yard wacht hij tot Kivuli weg is en
  komt dan door de deur binnen, na zijn dadelverkoper (`jer.straks`). Komt Duka niet terug, dan blijft de winkel daarvoor open
  (`jerKomtNog` in `kivDukaStap`) en is Ready de E bij de deur.
- **De markt van The Raid dicht**: hij maakt zijn gesprek af, loopt weg en vervaagt (`jerGa`, `JER.weg`), ruim binnen `RM.aftel`.
  Op de andere maps vervaagt hij meteen.

## Hoe het werkt

- **De host beslist** (`jerBaasStap`: wandelen, iemand kiezen, erheen, praten, aankijken) en stuurt `{t:'jer'}` bij elke keus en elke
  `JER.sync` s (`jerZend`, `jerNetIn`). Een client krijgt alleen wat hij wil (`jer.wil`) en waarheen; de beelden loopt hij zelf af.
- **Nooit een sprong**: `jerVolgend` geeft het volgende beeld, en van elke clip mag je alleen naar de clip die erop aansluit. Er is dus altijd een
  nette weg terug naar rust. Een nieuwe wandeling wacht daarop (`jer.wacht`).
- **Precies uitkomen**: `jerPlan` rekent start, hele looprondes en stop uit en rekt de passen een beetje (`JER.rek`).
- **Fluisteren** (`jerFluisterVolgend`): knikken, dichtbij blijven of overeind, uit de zak `JER.zak`. Een gesprek duurt `JER.praat`.
- **De ander staat stil**: `jerHoudt(k)`; `jasJerStap`, `drpVolgende` en `wdVolgende` vragen het.
- **E**: `jerE` zet `jer.mijnWil`; pas als hij bij jou in rust staat gaat het kistje open (`jerKistOpen`). Dat speelt alleen bij jou.
  Naast een deur wint wie het dichtst bij je is; de deur van The Dye Yard telt pas binnen `JER.dye.deurE`.

## Zijn winkel

- **Het gif (`gif`, "Poison"), voor de speer**: 25 goud, na ronde 12 duurder, en per speler zoveel als hij speerplekken heeft. Verkopen
  kan ook bij hem (40%, zoals bij de anderen).
- **Duka verkoopt het op zijn maps niet meer** (`jerGifHier`), ook niet als Jeradi dat bezoek wegblijft. Staat hij in de lobby op
  Off, dan wel. In de levels, de Co-op episodes en op The Caravan verkoopt Duka het gewoon. Zie `notities/gif.md`.
- Zijn scherm loopt mee met de mantel van Kivuli en de riem van Shani (`kivMantel`, `mantelVan`, `kivMantelToon`): `JER_WAAR.kist`,
  `JER_WAAR.haken` en per ding het lapje in `JER_WAAR.waar`. Meer soorten gif: daar een regel bij. Stijl: `#winkelui.jem`.
- **De vuurspuwer ziet Brighter Burning Oil** (`helolie`, 35 goud, sinds 27-12-2026), op het lapje waar een speerspeler het gif ziet: zie "De kalebas" in
  `notities/vuurspuwer-kit.md`. Staat Jeradi op Off, dan is de olie nergens te koop.
- **De Mystery Mission** (`missie`, 20 goud): soms een envelop op lapje 4, vanaf de winkel voor ronde 6, voor elk wapen. Heeft hij een beloning voor iemand klaarliggen, dan komt hij zeker en
  geeft E eerst die (`misHaal`). Zie `notities/joyembe.md`.
- **Stokspelers** zien verder een leeg kistje ("Nothing for you. Not yet."): er komt later iets voor ze.

## Zijn teksten (akkoord van Tom, 24-12-2026)

In `JER_STEM.tekst`; staan er twee, dan kiest een knikkerzak. Betrapt "...Yes?"; groet "Peace. You look tired." en "Ah. You came
closer."; kistje open "Look. Do not touch." en "Small bottles. Long sleep."; koop "Good. They like that." en "Now you carry a
little of Them."; te weinig goud "Not enough. I can wait."; al genoeg "Enough for one day."; leeg kistje "Nothing for you. Not yet.";
afscheid "Go. We will see you.".

## Zijn stem

Opgenomen op 24-12-2026, akkoord van Tom: `sounds/jeradi/`, met per bestand de tekst in de README daar. `JER_STEM.regels` zegt welke bij
welk moment horen, per moment een knikkerzak. Geen lach: die is van Kivuli.

- **Fluisteren** (`jerFluisterStem`): `fluister_1` tot en met `fluister_7` op volgorde, een lopend verhaal, en het volgende gesprek verder
  waar hij was. Zacht en alleen van dichtbij; kijkt hij op, dan breekt het af. Er staat geen tekst bij: je moet het horen.
- **`kuch` en `mmhm`**: heel soms, als hij stilstaat en er niemand bij hem is (`JER_STEM.losT`).
- **`betrapt_langzaam`** is reserve: daar zit nog een geluid voor de "Yes?". Pas gebruiken als Tom hem goedkeurt.
- **Nog niet opgenomen**: "Nothing for you. Not yet." (`leeg`). Die staat in `JER_STEM.komt`: alleen de tekst, geen 404. Is hij er, haal
  hem daar uit weg en draai `tools/gen-offline-manifest.py`.

## Testen

- Sandbox: de rij Jeradi (staan, wandelen, fluisteren, met zijn rug naar ons). `node tools/jeradi_test.js` loopt die langs.
- `node tools/jeradi_solo_test.js`: de lobby, de knikkerzak, Off en alleen spelen op The Dye Yard.
- `node tools/mptest.js --jeradi --spelers 2 [--kaart raid|heist|dye] [--naKivuli]`: Co-op met twee.
