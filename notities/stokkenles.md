# De les met de stokken: The Patient Lion (`STOK_LES`)

Op verzoek van Tom (02-01-2027): een tutorial voor de stokken, met een eigen gids van de Bhubesi. Voorlopig een testlevel, bovenaan
in Test levels sticks (`STOK_LEVELS`), nog niet in het menu Tutorial. De lijn van de les: een Mkuki houdt ze weg, een Bhubesi laat ze
komen. De motor is die van de andere lessen (`mentor`, `LEER`, zie `notities/tutorial.md`); hieronder alleen wat anders is.

## De stappen

| station | wat je leert | eis |
| --- | --- | --- |
| 0, 1 | meelopen naar de oefenpop (-2000) | |
| 2 | twee slagen vlak na elkaar | `popReeks`, 2 keer |
| 3 | blokken (C) tegen een clanbroeder met een houten zwaard | `sles`, soort `blok`, 2 keer |
| 4 | de counter: een klap vangen, dan F | `sles`, soort `counter`, 2 keer |
| 5 | het ritme: twee slagen, blok, counter | `sles`, soort `ritme`, 2 keer |
| 6 | de lage slag op twee slangen | `golven` |
| 7 | de grondklap: minstens twee van de drie poppen in een klap (`SLES.minKlap`) | `popKlap`, 2 keer |
| 8 | echt vechten: eerst een bandiet, dan twee (`mannen: [1, 2]`) | `mannen` |
| 9 | door de fakkels | |

Blok, lage slag en grondklap gaan pas open als hun kaart geweest is (`leerMag`). Twee slagen en de counter hebben een kaart zonder vak.
Met de stokken heeft het vak `zwaai` een eigen kaart (`LEER_STOK`, "Low strike"). Je kunt niet doodgaan: `stokLes: true` slaat het
keuzescherm met levens over (`onstKeuzeAan`), anders telt `onsterfelijk` in een testreeks niet.

## De clanbroeder (`SLES`)

`slesStap` laat hem van rechts komen: een bandiet met `spar` en `sles`, dus hij haalt traag uit en gaat niet dood. `slesTref` beslist wat een
slag doet (te vroeg slaan ketst af, en de gids zegt waarom), `slesBlok` telt een gevangen klap, `slesSlagUit` is een klap die raak was, en
`slesKnoppen` tekent de toetsen boven zijn hoofd. Bij het ritme begint de reeks na een treffer op Amir opnieuw. Tijdens het oefenen is
het blok na `SLES.koel` s weer klaar (buiten de les 2 s), anders sta je na een te vroeg blok bij zijn volgende klap met lege handen.
Hij bloedt niet.

## De gids (voorlopig)

Zijn uiterlijk en stem liggen nog niet vast: Tom kiest, en beelden en opnames alleen na zijn ja. Tot die tijd is het de stokken-Amir,
omgekleurd met `MENTOR.stok` (okeren broek, donkerder vel, donkerder huid). De velden in `mentor`: `stok: true` (geen Mkuki-ranger en eigen
kleuren), `stil: true` (geen stem, ook niet bij een regel die de ranger ook zegt, zoals "Watch me."), `naam` (boven zijn praatwolk) en
`naarZeg` (het keuzevak als je te ver weg bent).

Hij doet elke beweging echt voor. Het spoor komt uit `node tools/mentor_opname.js --level 4` (`SEGS_4`, naar
`design/tutorial/mentor_spoor_4.json`): `slag`, `blok`, `vang`, `laag`, `klap` en `terug` zijn de opdrachten met de stokken. `klaar` in een stuk
is het beeld waarna hij al mag praten, terwijl hij de stokken nog op zijn schouders legt. Er hoort geen `gids_bouw.py` bij. Krijgt hij een eigen
figuur, dan moet die dezelfde bewegingen hebben: ren, staan, stokken op de schouders, twee slagen, blok, counter, lage slag, sprong, grondklap.

## Testen

```
node tools/stokles_test.js                       uitspelen
node tools/stokles_test.js --vanaf 3 --tot 5     een deel; 1-2, 3-5, 6-7 en vanaf 8 kunnen naast elkaar
node tools/stokles_test.js --fout                in elke oefening eerst de fout waar de gids iets over zegt
node tools/stokles_test.js --shots map           beelden van het voordoen en elke oefening
```
