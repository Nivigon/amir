# Port Sikitu, de smokkelvoorpost bij Ishmul (Stad 34 en 37, `SPOST`)

Testlevel, sinds 1-1-2027. De naam koos Tom: van het Swahili "si kitu", "het is niets", wat een wachter zegt als je naar de haven vraagt (voor de
release nog door een spreker laten nakijken). Een klein haventje tussen de bergen en de natuur: te gebruiken als survivalmap en als rustige plek. Ontwerp A van Tom
(ronde 6). Zonder knop is het er stil; `Start waves` linksboven zet vijf golven in gang, `Clear` haalt alles weg, `Light` wisselt dag, avond en nacht.

Er zijn twee versies. Stad 34 is de eerste (`SPOST_1`, platen in `design/stad/smokkelpost/`), Stad 37 de tweede (`SPOST_2`, `smokkel.versie: 2`, platen in
`design/stad/smokkelpost2/`); `spLaadLevel` kiest. Wat hieronder staat gaat over versie 2, en de test speelt ook die.

## Indeling (in Amir, van links naar rechts, 28,5 breed)

| stuk | x | hoogte om op te staan |
| --- | --- | --- |
| bergwand met twee holen | 0 tot 4,2 | richel 1,62, twee opstapstenen (1,07 en 0,54) |
| uitkijktoren en dak van het pakhuis | 4,2 tot 9,7 | samen een vloer op 3,5 (`SPOST.dak`); hek en kantelen komen voor Amir langs (`spVoorTeken`, `dak_voor`) |
| galerij van het pakhuis | 6 tot 9,8 | 1,69, met kisten (2,25 en 2,8) als opstap naar het dak; geen hekje voor de deur; kist op straat 0,6 |
| winkeltje | 10 tot 12,7 | luifel 1,3 (veert, `stadVeer`), dak 2, achter de kantelen (`winkel_voor`) |
| hendel en kraan | 12,95 en 14,6 | |
| steiger met de boot erachter | 12,85 tot 25,95 | kist 0,56 (18,3) en balen 0,5 (20,7) |
| boothuis | 21,3 tot 26,8 | dek 1,62, met de E-trap; twee rijen zuilen achter elkaar |

Alles loopt op straat op een hoogte (0). Amir springt ongeveer 0,79 Amir hoog, dus elke opstap is hooguit 0,76. Route naar het dak: kist, luifel,
galerij, twee kisten, dak, en lopend door naar de toren. Van de toren kun je op de richel springen. Wat eruitziet als een kist of een stapel pakketten is ook een opstap (Tom, 1-1-2027).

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

De lading is ook in de lucht dicht (`spLadingBots`): wie ertegen springt staat meteen stil en geeft het platform een tik. Staat Amir bij de hendel, dan telt elke slag, ook die van de fakkel.
De kisten op de galerij zijn opzij dicht (`blok` in `SPOST.vloeren`, `spBlok`); op straat loop je er gewoon onderdoor. Het hekje links op de toren (`SPOST.hek`) houdt tegen; je springt eroverheen.

### De vijanden

Boven is het niet veilig (`SPOST.klim`, `spJacht`): staat Amir in een golf langer dan 3 s op het dak, de galerij, het winkeltje of het dek, dan loopt een bandiet de deur of de trap in en
komt boven bij hem uit; na 8 s een tweede. Is Amir weer weg, dan komt hij na 2,5 s naar beneden. De chaser klimt zelf. De getallen zijn een voorstel van Claude.

`SPOST.golven`: soort, plek en na hoeveel seconden. De plekken staan in `SPOST.spawn`: beide zijkanten, de holen, de deuren, de galerij, de boot en het dek van het boothuis.
Wie op een hoogte begint springt eerst op de straat (`spSprong`); alleen de schutter op het dek blijft boven. Zolang er een vijand dichtbij is doet de E-trap het niet, dus hem raak je met een worp of na het gevecht beneden.

## Platen

In `design/stad/smokkelpost2/`. Vier Grok-beelden (originelen in `bron/`, zie het licentielog), de rest uit bestaande art van Ishmul en de haven. Ze zijn gebakken met
`stukken3.py` (bredere winkel, huis op de bogen, hogere toren en steen, geknipt uit bestaande platen) `muur4.py` (het leem van `tint_wit/gevel*.webp` op alle muren: barstjes, lekstrepen, bakstenen aan de voet) en `beeld5.py` (met `stukken5.py`: het bovenhuis zonder deur en de losse luifel), die bij de projectbestanden staan (`voorhaven/smokkelpost/art/`), niet in de repo: elke laag een keer op zwart en een keer op wit, het verschil is de doorzichtigheid.

De oevers aan weerszijden van het water zijn het eindstuk van een savanneterras (`SG_KOP`, `kop_C`), omgekleurd naar de aarde van Ishmul.

## Testen

`node tools/smokkelpost_test.js` (of een deel: `lopen`, `hoog`, `trap`, `kraan`, `golven`), en `node tools/smokkelpost_test.js foto <map>` voor schermbeelden.

## Nog niet

Geen Co-op, geen geluid van het water, geen winkel achter het winkeltje. Live als testlevel sinds 1-1-2027, na Toms ja op de kaart.
