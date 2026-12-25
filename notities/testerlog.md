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
- Ook in `effect`: `kalVul` (bijgevuld bij Duka), `kalDauw` (de Dew Gourd met zijn itemvakje), `kalWater` (gevuld bij water) en `kalKivuli` (gratis vol, Duka was er niet). `kalSlokken` in het bezit: wat er nog in zat.
- **`fToets`** (alleen Torch): de laatste 40 tussentijden onder 250 ms tussen F loslaten en weer indrukken, in ms. Onder de 50 telt de druk niet (`VS.stuiter`).
  Veel getallen net boven de 50: de toets trilt na, zet `stuiter` hoger. Vooral boven de 100: hij drukt echt twee keer.
- **`kleurmis`**: alleen als er een frame zonder zijn outfit in beeld kwam (`KLEURMIS`): het aantal en de eerste zes namen. Hoort er niet te staan.
- **`perRonde`** (Survival en Co-op, `tlogRonde`): dezelfde tellers per ronde, alleen wat erbij kwam. Per rij `r` (ronde), `t` (seconden), `m` (moves),
  `g` (geraakt door), `k` (eigen kills) en `e` (effecten). De winkel en de pauze horen bij de ronde ervoor.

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
