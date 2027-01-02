# De tester-log: wat gebruikt de speler, en welke kit komt verder

De basis (kolommen, het Apps Script) staat in `claude/tester_logging.md` in het project. Hier staat wat er sinds 25-12-2026 bij kwam. Tom wil
zien welke abilities hij veel of niet gebruikt en waar, en welke kit beter is.

## Wat er geteld wordt

- **`moves`**: hoe vaak hij iets deed, raak of mis. Bij Torch meldt de code het zelf (`tlogMove`): `tik`, `klap`, `spuwKlein`, `spuwGroot`,
  `vuursprong` (de backjump), `stoot`, `stootVuur` (de stoot na de rol door vuur, telt ook als `stoot`), `rolVuur`, `slagVuur` (een
  versterkte tik of klap) en `slok`. De stokken en de speer stonden er al in (`tlogMoves`). `drink` is de kalebas met levens.
- **`raakMet`, `killsMet`**: Torch was een bak `vuur`; nu `fakkel.tik`, `fakkel.klap`, `vuur.klein`, `vuur.groot`, `vuur.sprong`, `vuur.grond` en
  `stoot` (alleen raak: een stoot doet geen schade; `stoot.val` is de val van een galerij, `FC_VAL`). `vsMet` zet de bron (`vsBron`) om een treffer heen, `vsHit` en `vsMeld` geven hem
  door. Het branden op de grond telt alleen als kill, niet per tik. In Co-op stuurt de host bij zo'n kill de bron mee (`b` in `tk`).
- **`effect`**: `kooiHeet`, zo vaak liet de kooiman zijn hete kooi los (bij de host). Van Ilúvatar torch (`ILUVATAR`): `iluvatarKomt` (een tijdelijk leven
  verscheen), `iluvatarVerdiend` (de 5 kills zonder klap gehaald), `iluvatarLeven` (het gleed in een leeg vakje en werd een echt leven), `iluvatarOp` (een treffer at
  het op voor het verdiend was), `iluvatarOpVast` (na het verdienen, toen het met volle levens stond te wachten of nog gleed), `iluvatarUit` (de ronde om) en
  `iluvatarKwijt` (doodgegaan of de fakkel verkocht). `iluvatarKomt` is dus samen `Verdiend`, `Op`, `Uit` en `Kwijt`, op een lopend leven na; `Kwijt`
  kan ook een verdiend leven zijn. `tools/logkijk.py` zet ze per kit op een regel.
- Van de burn special (`BRB_BEURT`): `finKans`, zo vaak had hij kunnen komen (bij solo en de host), en `finLang`, zo vaak was het de lange. Hoe vaak hij kwam staat in `moves` als `finisher`.
- Ook in `effect`: `kalVul` (bijgevuld bij Duka), `kalDauw` (de Dew Gourd met zijn itemvakje), `kalWater` (gevuld bij water) en `kalKivuli` (gratis vol, Duka was er niet). `kalSlokken` in het bezit: wat er nog in zat.
- **Dagger Breaker** (30-12-2026, `DOLKB`), ook in `effect`: `dolkbWorp` (elke worp terwijl hij hem heeft), `dolkbreker` (wat hij brak, met `dolkbreker.dolk`,
  `.bout`, `.gif` en `.ndo` voor N'dondo's dolk apart), `dolkbRaak` (een worp die iets brak en daarna nog iemand raakte) en `dolkbElite` (de 2 schade op een
  elite-garde). In welke ronde hij gekocht is staat in `koop` (`dolkbreker:25@r4`), of hij hem had in `bezit`. `python3 tools/logkijk.py log.csv --dolkbreker` zet de
  speer met en zonder naast elkaar, per groep rondes. Voor het tabblad Gebruik: code `dolkbreker`, Meet `e:dolkbreker`.
- `zweepNeer` in `effect` (30-12-2026): zo vaak sloeg de zweepman je geworpen speer uit de lucht. Bij solo en de host; de speer van een gast telt niet.
- **`fToets`** (alleen Torch): de laatste 40 tussentijden onder 250 ms tussen F loslaten en weer indrukken, in ms. Onder de 50 telt de druk niet (`VS.stuiter`).
  Veel getallen net boven de 50: de toets trilt na, zet `stuiter` hoger. Vooral boven de 100: hij drukt echt twee keer.
- **`kleurmis`**: alleen als er een frame zonder zijn outfit in beeld kwam (`KLEURMIS`): het aantal en de eerste zes namen. Hoort er niet te staan.
- **`kb`** (28-12-2026): per vijand uit het Kill Book hoe vaak hij hem doodde (`k`) en hoe vaak die hem doodde (`d`), sinds de vorige regel. Het Apps Script telt het op in het
  tabblad Kill Book (`notities/kill-book.md`).
- **`perRonde`** (Survival en Co-op, `tlogRonde`): dezelfde tellers per ronde, alleen wat erbij kwam. Per rij `r` (ronde), `t` (seconden), `m` (moves),
  `g` (geraakt door), `k` (eigen kills) en `e` (effecten). De winkel en de pauze horen bij de ronde ervoor.
- **De lagmeting** (29-12-2026, `LAGM`, `lagSpoor`, `lagStilKlaar`, `lagRonde`): waardoor het spel hangt of trager wordt.
  - Per ronde in `perRonde` erbij: `fps` [gemiddeld, slechtste seconde], `js` (onze rekentijd per beeld in ms), `v` (de meeste vijanden tegelijk)
    en `mb`, het geheugen in MB aan het eind van de ronde: [JS-heap, losse doeken, plaatjes]. De heap alleen in Chrome. De doeken alleen met
    `DOEK_CPU` (Chromebook-profiel of 4 GB), daarbuiten 0. De plaatjes zijn een bovengrens: alles wat geladen is, uitgepakt; de browser mag het loslaten.
  - Per vastloper in `stil.l` erbij: `br` [hoe lang het beeld volgens de browser duurde, hoeveel daarvan onze code was] met `wie` (de functie waar
    die code begon), `js` (onze tijd van het beeld ervoor), `mb` (de heap), `pl` (plaatjes die er vlak voor of tijdens binnenkwamen, met de eerste
    drie) en `dk` (nieuwe doeken en hun MB).
  - Zo lees je het: `br` bijna helemaal onze code is het spel zelf (kijk naar `dk` en `pl`); `br` lang met weinig code is de browser (opruimen,
    plaatjes uitpakken, tekenen); in Chrome geen `br` is het toestel of de grafische kant. Loopt `mb` per ronde op terwijl `js` gelijk blijft en de
    fps zakt, dan is het geheugen. Bij te weinig werkgeheugen duurt ook onze eigen code langer, dus kijk altijd naar het verloop.
  - `python3 tools/logkijk.py log.csv --lag --tester rosa --vanaf 2026-12-29` zet het onder elkaar. Test: `node tools/lagmeting_test.js`.
- **soort `gids`** (27-12-2026, een eigen regel, geen potje): `wat` is `pijl 1`, `pijl 2` (de pijl naar How to fight gezien) of `geopend` (de gids voor het eerst open). Zie `notities/vechtgids.md`.
- **`opn: 1`** (2-1-2027): in dit potje liep de opname van de designer mee (`OPN`); vergelijk daarmee de fps.
- **soort `opname`** (1-1-2027, een eigen regel, geen potje): de laatste 15 seconden van de designer, ingepakt in `extra` (`oid`, `tekst`, `geleden`, `fps`, `beelden`, `data`).
  Het tabblad Opnames leest ze daar met een formule uit. Zie `notities/designer-notities.md`.

Een regel van voor 25-12-2026 heeft deze velden niet. Alles gaat mee in de kolom `extra`: aan de Sheet en het Apps Script verandert niets.

## Uitlezen

Sheet "Amir testers log": Bestand, Downloaden, Csv. Dan:

```
python3 tools/logkijk.py log.csv --tester designer --kaart ishmul --vanaf 2026-12-25
```

1. Hoe ver elke kit komt: potjes, mediaan en beste ronde, apart per kaart, startgoud en winkel (`500/2/3/2/0/0`: 500 goud, winkel na elke 2 rondes, dan de drukte).
2. Per kit: wat hij per minuut doet, wat hij nooit gebruikt, waardoor hij geraakt wordt, waarmee hij doodt, en wat hij kocht en niet gebruikte.
3. Per ronde hetzelfde, om te zien waar een kit vastloopt.

`drukte` is start/erbij/groei/tempo uit de lobby, `vijanden` welke soorten aanstonden en hoe zwaar (sinds 25-12-2026). Zonder die twee leek Torch veel eerder dood
te gaan, terwijl hij steeds op een zwaardere stand gespeeld werd.

Let op: vergelijk alleen potjes op dezelfde kaart met hetzelfde startgoud en dezelfde **Shop after every** (`winkelNa` en `winkelEerst`,
in de log sinds 25-12-2026; bij oudere potjes staat er een vraagteken). Met minder dan zo'n vijf
potjes per kit zegt de mediaan weinig.

## Het tabblad Gebruik in de Sheet

Sinds 25-12-2026 staat het antwoord op "wat wordt gebruikt en wat niet" ook in de Sheet zelf, op het tabblad **Gebruik** (Survival en Co-op,
per move, winkelding en item). Het rekent met formules uit de log en loopt vanzelf mee; het spel en het Apps Script weten er niets van. Tom
kiest bovenaan de speler, de datum en de map, en schrijft in **Jouw reden** waarom iets zo is of wat ermee moet.

- **% gekozen**: in hoeveel levens met dat wapen hij het had. **% gebruikt**: bij een move in hoeveel levens, bij een ding in hoeveel van de
  levens dat hij het had. Een upgrade (Full Circle, Ground slam, Shoulder slam, Calabash) telt als gebruikt als hij die aanval deed.
- **Signaal**: NOOIT gekozen, NOOIT gebruikt, weinig (onder 20% gebruikt, of in de winkel van Duka onder 5% gekozen), te weinig data (onder 10 levens).
- **Niet gemeten**: wat vanzelf werkt (Bag, Extra life, Hardwood, Ardhi's Roots en Bloom, Lashproof, Heavy Iron Torch). En wat Kivuli en Shani
  aanboden staat niet in de log: weinig gekozen kan daar ook weinig aangeboden zijn.
- **Marked Prey en Open Wound**: `prooi`, `wond`, `prooiDubbel` en `wondOpen` telden tot deze wijziging alleen voor de host. Nu meldt de host ze aan de gast van wie
  de treffer was (`tlogEffectVan`, bericht `te`; proef `tools/mptest.js --wondlog --tlog --spelers 2`). In de Sheet staan ze op niet gemeten (`-`) tot
  dit live is; zet dan Meet op `e:prooi` en `e:wond`, en Telt vanaf op dat moment. Oude regels van gasten zeggen er niets over.
- **Telt vanaf** (met de hand ingevuld): vanaf wanneer de log het telt; de levens ervoor doen niet mee. Voor de moves van Torch is dat 25-12-2026, 14:18.
- Verborgen: het tabblad `Gebruik data` (haalt `extra` uit elkaar en laat dubbele regels weg) en de kolommen O tot en met R van Gebruik. Een revive
  (Feathers, Silver Pride, Impundulu) telt ook uit het veld `terug`, want gaat hij vanzelf af, dan is er geen effect gemeld. Een enkele keer was dat
  die van een teamgenoot met hetzelfde wapen.

Een nieuw winkelding of een nieuwe move: kopieer een rij binnen de tabel en vul Onderdeel, Soort, Wapen, Telt vanaf, Code (de `k` uit `MPC_WINKEL`)
en Meet in: `m:` move, `e:` effect, `r:` raakMet (met `*` erachter voor alles wat zo begint), `u:` upgrade op een move, `k` alleen kopen, `-` alleen bezit.

## Het scherm na het inloggen (START_KLAAR, 31-12-2026)

Na zijn naam ziet een tester eerst `#menuKlaar` (`startKlaarToon`): het spel haalt ongeveer 200 MB op, zorg voor wifi, met een balk die
de plaatjes telt (`laadOpen`, `laadGedaan`). Het laden begint al als de pagina opengaat; dit scherm haalt ook The First Hunt alvast binnen als
die nog open staat. Wachten hoeft niet. De knoppen fullscreen en venster vervangen het kaartje `#fsvraag` voor deze keer. Bij het
Chromebook-profiel herlaadt de pagina, daarna komt het scherm alsnog (`START_KLAAR.key` in sessionStorage).
