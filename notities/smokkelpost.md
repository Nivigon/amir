# Port Sikitu, de smokkelvoorpost bij Ishmul (Stad 34, `SPOST`)

Testlevel, sinds 1-1-2027. De naam koos Tom: van het Swahili "si kitu", "het is niets", wat een wachter zegt als je naar de haven vraagt (voor de
release nog door een spreker laten nakijken). Een klein haventje tussen de bergen en de natuur: te gebruiken als survivalmap en als rustige plek. Ontwerp A van Tom
(ronde 6). Zonder knop is het er stil; `Start waves` linksboven zet vijf golven in gang, `Clear` haalt alles weg, `Light` wisselt dag, avond en nacht.

## Indeling (in Amir, van links naar rechts, 27,2 breed)

| stuk | x | hoogte om op te staan |
| --- | --- | --- |
| bergwand met twee holen | 0 tot 3,7 | richel 1,62, opstapsteen 0,52 |
| uitkijktoren | 3,7 tot 5,7 | 3,22, het hek komt voor Amir langs (`spVoorTeken`) |
| pakhuis | 5,5 tot 9,3 | galerij 1,69, met kisten (2,17 en 2,65) als opstap naar de toren; kist op straat 0,6 |
| winkeltje | 9,5 tot 11,4 | luifel 1,3, dak 2,06 |
| hendel en kraan | 11,6 en 13,3 | |
| steiger met de boot erachter | 11,5 tot 24 | |
| boothuis | 20 tot 25,5 | dek 1,62, met de E-trap |

Alles loopt op straat op een hoogte (0). Amir springt ongeveer 0,79 Amir hoog, dus elke opstap is hooguit 0,76. Route naar de toren: kist, luifel,
galerij, twee kisten, toren. Van de toren kun je op de richel springen.

## Hoe het werkt

- Maten: `spX(a)` en `spNaarA(x)` rekenen tussen Amir en de wereld. `y` in de platen is vanaf de achterkant van de straat, omlaag plus; de voeten staan op `SPOST.voet`.
- De grond, het water en de huizen zitten in platen (`SPOST.platen`, `spTeken`). `sceneGrond`, `stadStoep` en de gewone verte van de stad slaan dit level over. De verte schuift trager (`verPar`), het water is dezelfde plaat twee keer over elkaar, de tweede beweegt zacht.
- De E-trap is een gewone stadstrap (`stad.trappen`) met vaste maten uit `spTrap`: links erin, achter het huis langs, rechts op het balkon eruit.
- De camera blijft binnen de plaat (`spCamKlem`) en gaat hooguit `kijk` mee omhoog, zodat je van de toren de straat nog ziet.

### De kraan

`hkKraan` en `hkPlatform` van de haven, met eigen maten (`SPOST.kraan`) en een eigen stand (`SP`). Een stoot of zwaai tegen de hendel (`spHendelSlag`):
`los` (0,35 s), `val`, `dicht` (15 s), `op` (3,2 s), `rust` (45 s), en dan is hij weer klaar. Zolang de lading laag hangt (`spDicht`) komt niemand erlangs: niet lopend, niet springend
(`spostStap` voor Amir, `spKlem` voor vijanden). Ieder blijft aan de kant waar hij stond, dus de golven stapelen zich rechts op. Speren en bouten blijven in de kisten steken.
De getallen (15 en 45 s) zijn een voorstel van Claude; Tom heeft ze nog niet beoordeeld.

### De vijanden

`SPOST.golven`: soort, plek en na hoeveel seconden. De plekken staan in `SPOST.spawn`: beide zijkanten, de holen, de deuren, de galerij, de boot en het dek van het boothuis.
Wie op een hoogte begint springt eerst op de straat (`spSprong`); alleen de schutter op het dek blijft boven. Zolang er een vijand dichtbij is doet de E-trap het niet, dus hem raak je met een worp of na het gevecht beneden.

## Platen

In `design/stad/smokkelpost/`. Vier Grok-beelden (originelen in `bron/`, zie het licentielog), de rest uit bestaande art van Ishmul en de haven. Ze zijn gebakken met
`bak_spel.py`, dat bij de projectbestanden staat (`voorhaven/smokkelpost/art/`), niet in de repo: elke laag een keer op zwart en een keer op wit, het verschil is de doorzichtigheid.

## Testen

`node tools/smokkelpost_test.js` (of een deel: `lopen`, `hoog`, `trap`, `kraan`, `golven`), en `node tools/smokkelpost_test.js foto <map>` voor schermbeelden.

## Nog niet

Geen Co-op, geen geluid van het water, geen winkel achter het winkeltje. Live als testlevel sinds 1-1-2027, na Toms ja op de kaart.
