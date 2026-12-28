# Kill Book: het boek met alle vijanden, en de knoppen in de menubalk

Stand 28-12-2026. **Mag gebouwd worden (Tom), behalve de killteller en de guides van elites en bazen.** "Voorstel" komt van Claude: zo bouwen, en aan Tom melden.

## Besloten door Tom
- Een boek met alle vijanden en hun beschrijving, zoals een pokedex. De naam is **Kill Book**, met een eigen knop (geen tab in het questlog).
- Elke vijand die je doodt komt erin te staan. De beschrijving komt van een guide.
- Een guide koop je met Play Points, en soms valt er een als je hem nog niet hebt.
- Na de tutorial (The Snake Pit) krijg je alle beesten gratis. In The Back Streets verdien je na elk level een beschrijving.
- Guides van elites en bazen zijn een extreem zeldzame drop, voorlopig alleen in Survival of de andere single player campagnes, niet in The Back Streets of het begin. Ze zijn **alleen een drop**, niet te koop met Play Points.
- **Nog geen guides van elites en bazen zonder zijn toestemming**: geen beschrijving, geen drop en geen dropkans.
- Het opengeslagen boek krijgt eerst een tijdelijk uiterlijk, Claude Code maakt dat zelf.
- Het plaatje: `design/killbook/kill_book.webp` (zwart leer met schedel), zoals het is, ook op de knop. Bron: `design/killbook/bron/` (het linker boek van de plaat).
- Het questlog krijgt ook zijn knop: het open boekje (`design/missie/questlog.webp`), toets **L**, naast de tas.
- De toetsen moeten goed te zien zijn, misschien bij mouse-over.

## Stap 1: de knoppen
- Twee regels erbij in `MENUBALK` (`notities/tassen.md`). Van links naar rechts: Kill Book, questlog, tas. Voorbeeld: `design/killbook/voorbeelden/`.
- **K** (voorstel) opent en sluit het Kill Book, **L** het questlog, Esc sluit ze ook. Ze openen niet terwijl je typt, en er staat er hooguit een open (ook de tas).
- K is nu nog bezet in de sandbox (`bavSchudNu`) en Test 94 (`bnKleurWissel`), en L zet voor de ontwerper de lichtlaag aan en uit (`LICHT`). Geef die een andere toets, bijvoorbeeld met Shift.
- **De toets zichtbaar** (voorstel, voor alle knoppen in de menubalk): de letter in de hoek op een donker plaatje (anders valt de L weg over de lichte bladzijde),
  en bij mouse-over een kaartje boven de knop met naam, toets en een korte zin: "Kill Book", K, "Every enemy you have killed"; "Quest log", L, "Your current mission". Geen dubbele tooltip van de browser (`title`), wel een `aria-label`.
- Het questlog is nu nog leeg: "No mission yet." De missies zelf komen later, met `notities/mystery-mission/overdracht.md` op branch `claude/mystery-mission-assets`.
- Een brede knop Kill Book in het hoofdmenu bij de Play Points Shop, met Nederlandse tekst in `TAAL_NL`.

## Stap 2: het boek
- Alle vijanden, elites en bazen uit `notities/vijanden.md` die een speler kan tegenkomen. Niet wat alleen in het Test Lab staat.
- Nog niet gedood: zwart silhouet met ???. Gedood: beeld en naam. Met guide: beschrijving, zwakke plek en een stukje lore (`notities/lore.md`).
- Een elite of baas die je doodt komt er alleen met beeld en naam in, zonder beschrijving en zonder te melden dat er een guide voor bestaat (voorstel).
- Na de eerste kill van een soort een kleine melding: "New entry: ...", en de knop licht op (`nieuw`). Na een guide hetzelfde.
- In Co-op komt een vijand in het boek van wie de laatste klap gaf (voorstel). Gasten: zie `tlogKillGast`.
- De Engelse teksten eerst als lijst aan Tom laten zien, daarna pas mergen.
- Bewaren per testernaam op het apparaat. Alleen "gedood: ja of nee" en "guide: ja of nee", geen aantallen.
- Tijdelijk uiterlijk: een opengeslagen boek uit wat er al is (de kleuren van het boekje, papier, zwart leer, Bree Serif uit `design/fonts/`), links de lijst, rechts de vijand.
  Geen nieuwe Grok-plaat. Bouw het zo dat er later een geschilderd boek achter kan zonder de inhoud te veranderen.

## Stap 3: guides
- The Snake Pit uitgespeeld: alle beesten in een keer, ook de zandslang, de hyena en de schorpioen. Wie de les al gehaald heeft krijgt ze ook.
- The Back Streets: na elke straat de guide van de nieuwe bandiet, op het paneel met de beloningen (`wijkKado`, `wijkToon`). Straat 7 heeft geen nieuwe bandiet: Jasusi (voorstel).
  Wie een straat al gehaald heeft krijgt zijn guide ook.
- Drops, alleen van gewone vijanden: een knikkerzak per vijand (regel 16) die blijft bestaan tussen potjes, en alleen als je de guide nog niet hebt. Voorstel: 1 op 40, niet doorgerekend.
- Kopen in de Play Points Shop: een tab Guides (`PP_TABS`), 5 punten (voorstel), zonder elites en bazen. Dit vraagt een aanpassing van het Apps Script: geef Tom de tekst en de stappen, en zet de tab pas aan als het script klaar is.

## Later, NIET bouwen

**Guides van elites en bazen**: pas na toestemming van Tom.

**De killteller**:
- Per speler hoe vaak hij elke vijand doodde, zichtbaar in zijn Kill Book.
- Per speler hoe vaak elke vijand hem doodde: alleen loggen, de speler ziet het nog niet.
- De aantallen staan op testernaam in de Sheet, net als de Play Points, zodat het op elk apparaat klopt (Apps Script uitbreiden).
- De tester-log (`TLOG`, `notities/testerlog.md`) heeft al een `doodsoorzaak` per poging, en kills als totaal en per wapen (`killsMet`), maar nog niet per soort vijand.
  Tel tijdens het spelen alleen mee en stuur het mee in de regel die er toch al komt, nooit een regel per kill.
