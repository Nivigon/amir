# De kloof (Stad 35, `KLOOF`)

Testlevel: het natuurgebied tussen Port Sikitu (links) en The Outskirts (rechts). In het spel heet het voorlopig The Gorge. Er zijn geen vijanden; je kunt er
doorheen lopen om de indeling te beoordelen. De poort, de toren en de tempel zijn ouder dan de stad zelf: dezelfde leem, balkkoppen en zigzag, met diepe stenen
lijsten, een zon en speervechters in de muur gehouwen.

## Indeling (in Amir, van links naar rechts, 43 breed)

| stuk | x | hoogte |
| --- | --- | --- |
| land aan de kant van Port Sikitu | 0 tot 8,3 | 3,55 (boven) |
| hangbrug, het dak van de toren (poort op 12,7), hangbrug | 8,3 tot 22 | boven, de brug zakt tot 0,25 mee |
| de bodem: bron, torendeur (12,66), tempel (17,45) | 8,75 tot 21,55 | 0 |
| balkon in de rotswand (deur op 21,86) | 21,12 tot 22,6 | 1,52 |
| winkel (deur op 23,86), bergrug met het bandietenkamp (31 tot 37) | 23 tot 39 | boven |
| de eerste huizen van Ishmul | 39 tot 43 | boven |

## Hoe het werkt

- Hoogte 0 is de bodem; het pad boven ligt op `KLOOF.diep`. Amir is op een plek (`KL.plek`: boven, beneden, balkon) en wisselt alleen met E bij een deur (`klDeuren`, `klE`), met de overgang van de E-trap. Springen of doorzakken naar een andere laag kan niet.
- De poort blijft voorlopig dicht, de tempel is een teaser (Tom, 1-1-2027). `KL.open` en `klPoortOm` bestaan; de testknop Open gate staat alleen aan met `kloof: {x, knop: true}`. Dicht geeft E "The stone door is sealed". `kloof: {x, open: true}` begint met een open poort; later kan een quest `KL.open` zetten.
- Het balkon is klein (Tom: een hele gevel was te groot in verhouding): alleen de gesneden deur met een strook leem en een smal dek, uit de Grok-gevel geknipt (in `wereld_3` en `wereld_4`); de leuning ervoor is die van de stad (`tint_wit/balkon_zij`) en staat los in `hekje`, want Amir loopt erachter.
- Het bandietenkamp: ver weg een dichte blauwe tent, rechts een kleine blauwe en links een rode (`design/savanne/tent/`, de rode is omgekleurd), een kale boom (`vegetatie/dood_hoog`), rechts half achter die boom een gat in de rots met de rotsrichel als stoep (`savanne/rotsen/richel_eind`) en vooraan een spies met een schedel (`botten/skull_buffel`). Alles staat vast in `wereld_5`.
- De looplaag boven is ruim 0,5 Amir diep, even diep als in The Outskirts (de tegel `savanne/grond/grond.png` op 0,93 in plaats van 0,62), zodat de twee gebieden op elkaar aansluiten.
- Resten van het oudere volk, allemaal uit de tempelplaat geknipt: links langs het pad een stenen wachter (x 3,55) als voorbode van de tempel, en in de aarde onder het pad een afgebroken muur (x 2,75). De verzonken poort onder de kar is weg (Tom, 2-1-2027). Alleen decor. De aarde zelf is de onderlaag van de savanne (`savanne/grond/onder.png` met de `strooi_*` erin), omgekleurd naar okerleem.
- Wat leeft (`klLeven`, `klStof`, alles op de klok `stadNu`, uit met Simple graphics): nevel bij de waterval, het vaantje bij het gat (`vlag.webp`, in stroken) en stof over het pad.
- Beneden (Tom, 2-1-2027: meer schaduw, en het beeld vanaf het balkon paste niet): de schaduw en de vage tempel in de verte zitten in de platen. `klMist` (`KLOOF.mist`) doet alleen trage slierten en een zacht licht. Er lopen geen figuren (Tom, 2-1-2027).
- De rook van het kamp (`KLOOF.rook`) beweegt helemaal in het spel, donker tegen de lichte rotsen, ook met Simple graphics; in de plaat zit geen rook meer.
- De omgevallen stam is een eigen plaat (`tak`) in `klVoorTeken`, dus voor Amir langs. De onderkant ligt iets lager dan de looplijn en hij mag Amirs voeten en benen bedekken: Amir loopt erachterlangs (Tom, 2-1-2027).
- Alle platen liggen op een raster van hele schermpixels (`klMaat`: `px`, `py`). Rond nooit een plaat los af: dan trilt de steen voor de poort naast de toren. Hangt er iets aan een muur in een plaat, schuif het dan mee met `klSchuif`.
- De luifel aan de zijmuur van de winkel is de strakke luifel van The Outskirts (`STAD_35.stad.luifels`, met `klX` in plaats van een gevel; `klStap` zet `wandX`). Amir komt erop via de balen; hij veert op het ritme.
- Vogels: `KOE.plek.kloof` (kl en y in de maten van de plaat): drie raven op en bij de gestrande huifkar, en een witte vogel bij de wachter of bij de bron. Ze vliegen op als Amir dichtbij komt.
- Het geluid van de waterval: `klGeluid`, dezelfde opname als de waterkelder, zachter met de afstand en boven op het pad.
- De stapel balen naast de winkel is een opstap (`KLOOF.balen`).
- **De winkel** (`kloof_winkel`, `STAD_35.binnen`) is een kamer met diepte (`notities/kamers.md`). Voorlopig staat Duka er (Tom, 1-1-2027); later een eigen handelaar. Je loopt voor de toonbank langs (`winkel.vrij`), er is geen geheime achterkamer. De weegschaal en de deur met de ladder staan op een eigen plaat (`winkel_kloof.webp`, `KAMER.eigenPlaten`), gemaakt van de vuurpaal van de haven en de deur met het blauwe doek. Je begint met minstens 60 goud (`beursStart`) om iets te kunnen kopen.
- Zolang Amir in de winkel is, is `KL.plek` `'winkel'` en tekent of klemt De kloof niets (`klBuiten`).
- **Het balkon is op slot** (`KLOOF.balkonSlot`, Tom 2-1-2027) tot er beneden een echt beeld is: in de winkel staat een dichte deur (`deur_slot`) en E zegt dat hij op slot is. Gaat hij weer open: zet `balkonSlot` uit, `deur_trap` terug in de kamer, en bak `wereld_4` zonder dichte deur.
- Zonder slot bereik je het balkon met de ladder in de winkel (E); van het balkon brengt E je terug in de winkel. Je ziet de tempel en kunt er niet af (`KLOOF.balkon`).
- De brug is een dunne vloer waarvan de hoogte meegaat met de plek van Amir (`klZak`); `stap` op die vloer laat hem de helling op lopen.
- De camera zakt niet naar de bodem als je boven loopt (Tom); beneden staat hij iets hoger (`KLOOF.zak`), zodat de rand van de plaat net buiten beeld valt.
- Platen: `klTeken` (de verte schuift trager, `verPar`) en `klVoorTeken` (touwen en leuning voor Amir langs). De waterval is dezelfde plaat, zakkend over elkaar.

## Platen

In `design/stad/kloof/`, samengesteld uit bestaande art van het spel plus drie Grok-beelden (de tempel, de poort met de toren, en de losse boomstam; originelen in `bron/`, zie het licentielog). Gebakken met `mk25.py`, `bak25.py` en daarna `deur25.py`
(de dichte deuren) bij de projectbestanden (`voorhaven/tussenstuk/ronde_testlog_0201/bouw/`), niet in de repo.

## Testen

`node tools/kloof_test.js` (of een deel: `lopen`, `poort`, `balkon`, `leven`, `winkel`), en `node tools/kloof_test.js foto <map>` voor schermbeelden.

## Nog niet

De tempel in, de bandietenpas, een eigen handelaar en andere personages (Tom, 1-1-2027: later), gesprekken en het boek, vijanden, Co-op, de overgang naar de buurlevels.

## Hoe zwaar

Gemeten op 1-1-2027 zonder videokaart, dus alleen de verhouding telt: buiten ongeveer even zwaar als Port Sikitu (Stad 37) en iets zwaarder dan de Water Court, in de winkel lichter dan bij Duka in Ishmul (129 tegen 175 ms
rekentijd per beeld daar). De mist eerst op een klein doek tekenen leverde niets op.
