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
| balkon in de rotswand (deur op 22,07) | 20,78 tot 23,44 | 1,5 |
| winkel (deur op 23,86), bergrug met het bandietenkamp (31 tot 37) | 23 tot 39 | boven |
| de eerste huizen van Ishmul | 39 tot 43 | boven |

## Hoe het werkt

- Hoogte 0 is de bodem; het pad boven ligt op `KLOOF.diep`. Amir is op een plek (`KL.plek`: boven, beneden, balkon) en wisselt alleen met E bij een deur (`klDeuren`, `klE`), met de overgang van de E-trap. Springen of doorzakken naar een andere laag kan niet.
- De poort: `KL.open`, met de knop Open gate linksboven (`klPoortOm`). Dicht geeft E "The gate is locked". `kloof: {x, open: true}` begint met een open poort; later kan een quest `KL.open` zetten.
- Het balkon is een gevel met deur van Grok in de stijl van Ishmul (in `wereld_3` en `wereld_4`); de leuning ervoor is die van de stad (`tint_wit/balkon_voor`) en staat los in `hekje`, want Amir loopt erachter.
- Het bandietenkamp: een grote dichte blauwe tent, rechts een kleine blauwe en links, half achter de rots, een rode. Allemaal uit `design/savanne/tent/`, de rode is omgekleurd.
- Het balkon bereik je door de winkel (E bij de deur, alsof je door de kelder gaat). Je ziet de tempel en kunt er niet af (`KLOOF.balkon`).
- De brug is een dunne vloer waarvan de hoogte meegaat met de plek van Amir (`klZak`); `stap` op die vloer laat hem de helling op lopen.
- De camera zakt niet naar de bodem als je boven loopt (Tom); beneden staat hij iets hoger (`KLOOF.zak`), zodat de rand van de plaat net buiten beeld valt.
- Platen: `klTeken` (de verte schuift trager, `verPar`) en `klVoorTeken` (touwen en leuning voor Amir langs). De waterval is dezelfde plaat, zakkend over elkaar.

## Platen

In `design/stad/kloof/`, samengesteld uit bestaande art van het spel plus drie Grok-beelden (de tempel, de poort met de toren, en de losse boomstam; originelen in `bron/`, zie het licentielog). Gebakken met `bak_kloof.py` bij de projectbestanden
(`voorhaven/tussenstuk/bouw/`), niet in de repo.

## Testen

`node tools/kloof_test.js` (of een deel: `lopen`, `poort`, `balkon`), en `node tools/kloof_test.js foto <map>` voor schermbeelden.

## Nog niet

De tempel in, de bandietenpas, gesprekken en het boek in de winkel, vijanden, Co-op, geluid van het water, de overgang naar de buurlevels.
