# Kill Book: het boek met alle vijanden

Stand 28-12-2026. **Geparkeerd: een idee voor later, nog niet bouwen (Tom).** Dit zijn de afspraken plus het plaatje. "Voorstel" komt van Claude en is nog niet besloten.

## Besloten door Tom
- Een boek met alle vijanden en hun beschrijving, zoals een pokedex. De naam is **Kill Book**, met een eigen knop (geen tab in het questlog).
- Elke vijand die je doodt komt erin te staan. De beschrijving komt van een guide.
- Een guide koop je met Play Points, en soms valt er een als je hem nog niet hebt.
- Na de tutorial (The Snake Pit) krijg je alle beesten gratis. In The Back Streets verdien je na elk level een beschrijving.
- Guides van elites en bazen zijn een extreem zeldzame drop, voorlopig alleen in Survival of de andere single player campagnes, niet in The Back Streets of het begin. Ze zijn **alleen een drop**, niet te koop met Play Points.
- Per speler houden we bij hoe vaak hij elke vijand heeft gedood. Dat staat in zijn Kill Book.
- We houden ook per speler bij hoe vaak elke vijand hem heeft gedood. Dat loggen we alleen, de speler ziet het nog niet.
- De aantallen staan op testernaam in de Sheet, net als de Play Points, zodat het boek op elk apparaat klopt (het Apps Script moet daarvoor worden uitgebreid).
- Het plaatje: `design/killbook/kill_book.webp` (zwart leer met schedel), zoals het is, ook op de knop. Bron: `design/killbook/bron/` (het linker boek van de plaat).
- De toetsen moeten goed te zien zijn, misschien bij mouse-over.

## Voorstel
- Een regel in `MENUBALK` (`notities/tassen.md`), links van het questlog en de tas, en een knop in het hoofdmenu bij de Play Points Shop.
- Toets K. In het gewone spel vrij; de sandbox (`bavSchudNu`) en Test 94 (`bnKleurWissel`) gebruiken hem nog.
- Toetsen, voor alle knoppen in de menubalk: de letter in de hoek op een donker plaatje (anders valt de L weg over de lichte bladzijde van het questlog),
  en bij mouse-over een kaartje boven de knop met de naam, de toets en een zin ("Kill Book", K, "Every enemy you have killed").
- Niet gedood: zwart silhouet met ???. Gedood: beeld en naam, met het aantal kills. Met guide: beschrijving, zwakke plek en lore.
- Guides rond 5 Play Points. Drops uit een knikkerzak per vijand (regel 16), een elite bijvoorbeeld 1 op 25.

- Tellen: de tester-log (`TLOG`, `notities/testerlog.md`) heeft al een `doodsoorzaak` per poging, en kills als totaal en per wapen (`killsMet`), maar nog niet
  per soort vijand. Tel tijdens het spelen alleen mee en stuur het mee in de regel die er toch al komt, nooit een regel per kill.

## Nog open, voor Tom
- Co-op: telt een kill alleen voor wie de laatste klap geeft?
- Wat geeft straat 7 van The Back Streets (daar is geen nieuwe bandiet)?
- The Snake Pit heeft nu alleen slangen, en de zandslang alleen in de Challenge op Hard.
