# Overdracht: het gevecht van Joyembe naar Survival en Co-op

Opdracht voor Claude Code. Tom keurde het gevecht van **Joyembe: Test 2** op 30-12-2026 goed: "ik denk dat hij live kan zoals hij nu is". Claude Code bouwt het in Survival en
Co-op en overlegt met Tom over de dropkans. Er is nog niets van gebouwd. Hoe het gevecht nu werkt staat in `notities/joyembe.md`, de ring in `notities/ring-of-ravens.md`; lees die
twee eerst, en van `notities/multiplayer.md` alleen wat je aanraakt. De code hieronder is nagekeken op main van 30-12-2026 (a5da9119d). Zoek op de namen, niet op regelnummers.

## Stap 1: praat met Tom over de dropkans

Doe dit voor je de drop bouwt. De rest van het werk hangt er niet van af, dus daar kun je intussen aan beginnen. Wat hij moet weten:

- **Joyembe komt hooguit een keer per potje**, vanaf ronde 6, en alleen als iemand de envelop koopt (20 goud; per winkelbezoek en per speler 3 van 6 knikkers, met de stokken 4 van 6).
  Er is dus hooguit een trekking per potje.
- **De ring zit in `mpKoop()`** en is na het potje weg. Je hebt hem dus alleen in de rondes na Joyembe.
- **Een knikkerzak per potje helpt hier niet**: met een trekking per potje begint hij elke keer vol, en dan is het gewoon een losse kans. Regel 16 krijgt pas betekenis als de zak
  tussen potjes bewaard blijft. `mpcZak` leeft in `pvp.coop`, en `buitZakken` begint bij een nieuw spel ook leeg.
- Ter vergelijking: Veteran's Axe en Brother's Blade zijn 2 van 10 (`BUIT.bijl`, `BUIT.speer`). In Test 2 is de ring 1 van 2, alleen om te testen.

| kans | hoe het voelt |
| --- | --- |
| 1 op 3 | je ziet hem geregeld; past bij hoe weinig Joyembe komt en hoe kort je de ring hebt |
| 1 op 5 | even zeldzaam als de bijl; gemiddeld vijf gewonnen gevechten per ring (het eerdere voorstel, Tom heeft er niet op geantwoord) |
| 1 op 10 | bijna niemand ziet hem, terwijl Rosa het leukste deel van de beloning is |

Advies: 1 op 4 of 1 op 5, met een zak die tussen potjes bewaard blijft. Dan valt hij gegarandeerd een keer per zak.

Vraag hem in hetzelfde gesprek, met steeds een voorstel erbij:

1. **Voor wie is de ring in Co-op?** Voorstel: een ring op de grond waar het team om rolt, zoals bij een amulet (`LROL`). Anders: alleen voor de koper van de envelop.
2. **Valt hij ook als de missie mislukt**, dus als een ander de laatste klap gaf? Voorstel: ja, want hij is van Joyembe en niet van Jeradi.
3. **Wiens zak telt** als hij bewaard blijft? Voorstel: die van de koper.

Zijn antwoorden gaan in `notities/besluiten.md`.

## Wat vaststaat (Tom)

- Het gevecht blijft zoals in Test 2: de wachten bewaken Joyembe, Rosa duikt. Niet opnieuw ontwerpen en geen getallen veranderen. Geen woede als de wachten dood zijn.
- Rosa heeft drie levens. Op haar laatste, rode leven is ze veilig: hoog zitten, opwippen voor een speer, wegschieten als je dichtbij komt. Is Joyembe dood, dan is ze niet meer te raken.
- Alles van Amir raakt haar, behalve de lage zwaai. Vijanden raken haar nooit.
- Geen drop: ze vliegt weg. Wel een drop: ring oppakken, omdoen, en ze vliegt naar je schouder.
- In het spel heet ze **Waridi**; Tom en de code zeggen **Rosa**. De ring is **rare** (blauw).
- De ring valt niet in de tutorial en niet in The Back Streets. Bouw hem nu in Survival en Co-op; de Co-op Episode en het Duel hebben geen Joyembe.
- Joyembe: Test 1, Joyembe: Test 2 en de sandbox blijven werken zoals nu.

## Wat er te bouwen is

### 1. De bewaking

- `mpcMaak` (tak `sp.k === 'joyembe'`) roept `joyKom(nx, misHp(pvp.coop.ronde))` aan, zonder `muur` en `jaagt`. Geef ze daar mee.
- **Let op de levens**: `joyKom` telt met `muur` en `jaagt` zelf `JOY.rosaJaag.hp` (1) op. Dat wordt 7 in ronde 6 en hooguit 10, tegen 6 en 9 nu. In ronde 6 is dat gelijk aan
  Test 2, dus dat klopt; meld het Tom.
- `lwMuurStap` en `joyMuurStap` rekenen met `playerX()`. Bij de host draait elke vijand met de stand van zijn eigen doel (`mpcDoel`, `mpcUpdateGroepen`, `mpcWisselIn`), dus Joyembe
  en zijn wachten kunnen een **ander** doel hebben. Dan staan de wachten aan verschillende kanten "voor" hem. Laat ze het doel van hun heer volgen zolang ze bewaken.
- `lwMuurStap` zoekt de andere wacht in `schildmannen`. Tijdens `mpcUpdateGroepen` staat daar alleen de groep van dit doel in, dus de ander kan ontbreken. Hetzelfde doel lost ook dit op.
  Hou er rekening mee bij `joyBewaakt` en `joyDruk` (die lopen via `bandieten`, dan is de lijst van de wachten wel heel).
- Full Circle in Co-op loopt al via `fcModus`; kijk na of hij op een bewakende wacht werkt.

### 2. Rosa jaagt, met meer spelers

**De valkuil:** `s.jaagt` gaat als gewoon veld wel over de lijn, maar `s.rosa` niet (`mpcVeld`). `joyGastStap` rekent bij de gast een eigen raaf uit. Zet je alleen `jaagt` aan, dan heeft
elke speler zijn **eigen** Rosa, met eigen levens, die op hemzelf duikt. Dat is niet de bedoeling. Alleen (Survival) speel je dat niet, dus daar lijkt alles goed.

- **De host is de baas**: hij rekent `joyRosaJaagStap`, kiest op wie ze duikt en houdt haar levens bij. De gast krijgt een klein pakje (fase, tijd in de fase, plek, kant, levens, doel,
  tak) en tekent daarmee. Kies zelf de vorm; stuur nooit Infinity (`mpcWaarde`) en stuur `x` en `h` niet als schermpixels: `R.x` is wereld, maar `R.h` is met `nowScale()` gerekend en elk
  venster heeft een andere schaal. Reken in Amir (`joyA()`). De plek van een duik ligt vast zodra hij begint, dus die kan de gast zelf vloeiend uitrekenen.
- **Op wie duikt ze?** Nu op `playerX()`, dus op het doel van Joyembe. Dat mag; laat het doel vastliggen van `aanloop` tot en met `klap`, anders springt ze halverwege naar een ander.
- **Schade aan een gast**: dat wordt nagekeken in de tekenlus van de bandieten (`joyRosaJaagVak` tegen `pbox`, `hurtPlayer`), dus bij elke speler voor zijn eigen Amir. Bij de gast werkt dat zodra
  fase en plek kloppen. `R.trof` moet per speler een keer per duik gelden.
- **Een klap van een gast**: `joyRosaGeraakt` haalt nu ter plekke een leven weg. Bij een gast moet dat een bericht aan de host worden (zoals `mpcTrefferVanGast`). De host telt (`R.inv` voorkomt
  dubbel) en iedereen ziet de flits, de ster en de veren. Vergeet deze wegen niet: steek, slag en duw (`joyRosaSteek`), een worp (`javRaakt`) en vuur (`joyRosaVeeg`).
- **Haar laatste leven**: `joyRosaDreigt` kijkt alleen naar `jav` en `playerX()` van deze computer, en `joyRosaBoom` alleen naar het beeld van deze speler. In Co-op moet ze voor de
  speren en de nabijheid van alle spelers wijken.
- `joyRosaGeraakt` zet `hitstop`. In Co-op staat het spel niet stil (`COOP_HAP`); kijk na dat het blijft zoals bij andere klappen.
- **Laden**: `misLaadLevel` en het opwarmen (`warmDing(raafJaag.im)`) kijken naar `level.joyMuur`. In Survival en Co-op laadt `misNieuwVan` alleen `joyLaad()`. Laad daar ook `raafJaagLaad()` en
  `rosaLaad()`, bij iedereen, dus ruim voor de ronde.

### 3. Waar ze gaat zitten

- `JOY.rosaPlek` kent alleen `dood_breed`, `dood_stomp` en `dood_hoog`, gemeten bij `s: 1, f: 0`. `joyRosaBoom` rekent de maat (`s`) en de spiegeling (`f`) van een prop **niet** mee.
- Ga elke map van `MPC_KAARTEN` langs. Zonder plek vliegt ze het beeld uit (`weg`) en blijft ze daar. Dat werkt, maar Tom wil haar zien zitten: "blijft ze op dak". Geef elke map dus een paar vaste
  plekken: dakranden, palen, de muur van The Raid. De plekken van de witte vogels en de raven (`KOE.plek`, met `aan: 'prop'`) zijn een goed begin, maar hun getallen kloppen niet zomaar voor Rosa.
- Kijk elke plek vier keer ingezoomd na: de poten staan op de rand. Tom let daar scherp op.

### 4. De drop

- `joyRingStap` en `joyRingKlaar` hangen aan `level.joyRing` en lopen alleen vanuit `joyTestStap`. Maak er een versie voor Survival en Co-op bij, met dezelfde beelden en geluiden.
- **De host trekt** en legt neer, een keer. Anders trekt elke computer zelf. `losTasLeg` zet het ding al bij iedereen neer en `losTasE` laat de host al beslissen wie het krijgt.
- Rollen om de ring kan nog niet: `lrolStart`, `lrolSoort`, `lrolHeb` en `lrolHeeft` kennen `ring` niet (`losTasGeef` zou er nu de bijl van maken). Een gast moet ook melden dat hij de ring al heeft.
- De trekking kijkt nu naar `ringHeb('raaf')` van deze speler. In Co-op: niet neerleggen als iedereen hem al heeft.
- **Rosa bij iedereen gelijk**: valt er niets, dan vliegt ze bij iedereen weg (`raafGaat`). Valt hij wel, dan wacht ze op het lijk tot iemand hem omdoet; daarna is ze ook bij de
  anderen weg van het lijk (`joyRosaGeef` pakt nu alleen de plaatselijke `s.rosa`).
- **Het lijk** blijft `JOY.lijkWeg` (14 s) liggen (`mpcLijkStap`). Ligt de ring er dan nog, dan zit Rosa op niets. Laat het lijk liggen zolang de ring er ligt, of laat haar wegvliegen; `rosaKomt()`
  zonder plek laat haar later vanzelf van opzij komen. De ronde hoeft nergens op te wachten.
- Kijk na wat er gebeurt als de winkel opengaat terwijl de ring nog ligt. Hij mag niet verdwijnen.

### 5. Rosa op je schouder in Survival en Co-op

- **`rosaJaagStap` stopt meteen als `pvp` bestaat**, en dat is ook zo in Survival alleen. Zonder werk hier zit ze wel op je schouder, maar jaagt ze nooit. Dit is dus een los stuk bouw.
- Haar klap gaat via `rosaRaak` naar `vsTref`. Laat die in Co-op langs de host lopen, met de speler die de ring draagt als degene die raakt (goud, kill, `mkP`).
- **Pas op bij `rosaRaak` op een elite**: die trekt `o.hp` rechtstreeks af. Dat mag bij een gast niet.
- Teamgenoten moeten haar zien: op de schouder (`pvpTeken`, `pvpTekenEen`) en in de lucht. `rosaNu`, `rosaJ` en `rosaSpeerNu` zijn een enkel object voor de eigen Amir. Stuur mee wie de ring draagt.
- Alle drie de wapens: speer (`ROSA.speer`), stokken (`ROSA.stok`) en vuurspuwer (`vaBeeld`, `schouder.json`).
- **Na een refresh**: de ring zit in `koop` en komt dus terug (`mpTerugBewaar`); kijk na dat `rosaLaad` dan ook loopt. `stokLaadLevel` laadt haar alleen als `ringOm('raaf')` al waar is bij het laden.

## Volgorde

1. Survival alleen: bewaking, jagende Rosa, zitplekken, drop, Rosa op je schouder die jaagt.
2. Co-op: Rosa van de host, klappen van gasten, de drop voor het team, de schouder van een teamgenoot.

Zet het pas live als ook Co-op klopt, want beide gebruiken dezelfde spawn. Wil Tom eerder Survival, zet het dan achter `pvp.solo`. Een pull request alleen als Tom daarom vraagt (regel 6).

## Nakijken

```
export NODE_PATH=$(npm root -g)
node tools/joyembe_test.js --klein --deel muur        (ook jaag, ring, fc, keuze: Test 2 blijft gelijk)
node tools/joyembe_test.js --klein --deel survival    (ook ronde en beloning)
node tools/mptest.js --missie --cb --leeg --spelers 2 (en met --weg: de helper stapt uit)
python3 tools/levelcheck.py                           (3 FOUTen van een level van Reina stonden er al)
python3 tools/docscheck.py --tegen origin/main
```

Hooguit twee browsertests tegelijk: met drie valt `ring` soms uit. De `fc`-test valt soms uit door toeval, ook op main. Voeg toe:

- Survival: de wachten bewaken, Rosa duikt, raakt en verliest levens, de ring valt (zak vastzetten), omdoen, ze jaagt in de ronde erna.
- Co-op met twee: host en gast zien dezelfde fase en dezelfde levens van Rosa; de gast haalt er een leven af; ze duikt op de gast en die verliest een half leven; een ring, een eigenaar; de ander
  ziet Rosa op zijn schouder; de gast doet een refresh met de ring om.
- Elke map een keer met Rosa op haar laatste leven, met een schermafbeelding.

## Materiaal

Alle beelden en geluiden staan al in de repo. Er hoeft niets nieuw uit Grok of ElevenLabs te komen.

| wat | waar |
| --- | --- |
| Joyembe | `enemies/bandiet_joyembe/` |
| Mwamba, Mwiba en het leren schild | `enemies/schildbandiet/` (`wacht1/`, `wacht2/`, `leer/`, `wachten.json`) |
| Rosa | `design/raaf/rosa/`, de maten in `design/raaf/` (`jager.json`, `schouder.json`, `schouder_speer.json`) |
| geluid van Rosa | `sounds/raaf/` |
| de ring | `items/buit/ring_raven.webp` |
| Grok-originelen | `enemies/schildbandiet/bron/wachten/`, `design/raaf/bron/`, `items/buit/bron/` |
| kijkpagina van de twee wachten | https://claude.ai/artifact/4ksjUNHwY3YoeYS6vmuUgx |
| zo hoort het te spelen | Joyembe: Test 2 (`JOYEMBE_2`) |

## Als het klaar is

Werk `notities/joyembe.md`, `notities/ring-of-ravens.md`, `notities/index.md`, `notities/besluiten.md` en `README.md` bij, en verwijder deze overdracht met zijn rij in de index.
