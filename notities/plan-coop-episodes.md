# Plan: The Ember Road en The Back Streets in Co-op

Overdracht voor een nieuwe chat. **Tom vroeg (26-12-2026)** om ook deze twee episodes samen speelbaar te maken, zoals The Clay City,
en om een chat die na een kort bericht meteen bouwt. Lees dit, bouw het deel dat Tom noemt, en vraag alleen iets als je echt vastloopt. Deel 1 is klaar en staat hier niet meer; deel 2 is het volgende.

De keuzes hieronder zijn voorstellen van Claude, waar Tom nog niets over zei. Bouw ermee, en noem ze in je eindbericht zodat hij ze
kan omdraaien. Wat de code nu doet is gelezen, niet met twee spelers geprobeerd: controleer het onderweg.

**Aanpak**: een episode per chat. Haal eerst de laatste `main` op. Niet twee chats tegelijk: ze raken dezelfde functies.
Een pull request openen en mergen doe je alleen als Tom dat vraagt.

| deel | stand |
| --- | --- |
| The Clay City (`c`) | live, het voorbeeld |
| 1. The Ember Road (`e`) | gebouwd (26-12-2026): `notities/multiplayer.md`, "The Ember Road samen" |
| 2. The Back Streets (`w`) | nog te bouwen |

## Eerst lezen

- `notities/multiplayer.md`, de kop "The Clay City samen": zo is het voorbeeld gebouwd.
- Ook daar: "The Ember Road samen". Voor deel 2: `notities/achterbuurten.md`.
- In de code: `kleiCoopLevel`, `mpKleiToon`, `mpStart`, `mpCoopStart`, `mpEpNieuw`, `mpEpVolgende`, `mpCoopRematchKijk`, `mpTerugStart`.

## Wat voor allebei geldt

- **De lobby**: een groep in `MP_KAARTEN.ep` met id `w0` tot `w6`. `MPC_EPS`, `mpEpReeks` en `mpEpKaartLevel` kennen de
  letters al. De tekst op de knop Co-op Episode zegt "Four episodes": pas hem aan, ook in `TAAL_NL`, en de uitleg in `#mpep`.
- **`pvp.gloed` en `pvp.wijk` staan alleen aan bij solo** (`kleiCoopStart`), en `mpZonderLobby` hangt eraan: Escape gaat dan naar de
  kaartjes in plaats van de lobby. Zet ze uit de lobby dus niet zomaar aan; kijk naar de reeks met `mpEpReeks(pvp.regels.kaart)`.
- **De host beslist** en stuurt; alles wat uit een knikkerzak of `localStorage` komt is anders per speler en moet over de lijn.
- **Geen sluipaanval met een teamgenoot** (`coopZonderSluip`). Solo verandert er niets.
- **Rejoin**: het bericht `herin` stuurt de regels en het level `i`. Alles wat je toevoegt aan de stand moet daar ook in.
- **Play Points**: `tlogCoopEind` logt `epAlles` bij iedere speler. Een tester krijgt ze ook met de designer erbij; de designer verdient niets.
- Het aantal vijanden schaalt niet met het aantal spelers, net als bij de andere episodes.

## Deel 2: The Back Streets

Hier zit meer werk, omdat `wijkS` en de panelen (`wijkToon`) voor een speler gemaakt zijn.

1. **De modus** (Easy, Normal, Nightmare) kiest de host in de lobby, zoals `mpKleiToon`, en hij gaat mee in `pvp.regels`. Nu lezen
   `wijkZwaar`, `wijkStap`, `wijkGehaald` en `wijkBegin` hem uit `localStorage` (`wijkLees().modus`): maak een functie die samen de regels
   leest en solo het apparaat. Zo bouwt iedereen hetzelfde level.
2. **De voorwaarden op `pvp.wijk`** (grep erop, ongeveer twintig plekken) moeten ook gelden voor reeks `w` uit de lobby, behalve
   `mpZonderLobby`, `kleiCoopStop` en het startpaneel. Een functie `wijkAan()` ligt voor de hand.
3. **Altijd de speer**, voor iedereen: dat is waar de lessen over gaan. Zeg het in de lobby en zet het bij de start goed voor alle spelers.
4. **De panelen.** Het startpaneel vervalt: de lobby doet dat. `dood` en `klaar` verschijnen bij iedereen; alleen de host heeft de knoppen
   (Next street, Try again, From the start of the street), de rest leest "Waiting for the host" en kan alleen weg. `mpEpVolgende` en dus
   `wijkToon('klaar')` lopen alleen bij de host: stuur een bericht. Zet `paused` niet aan met teamgenoten, want dan staat de host stil.
5. **Vallen.** Eerst de gewone revive van Co-op. Pas als iedereen ligt is het "gevallen" (`mpcEindToon`), en dan gaat het team samen verder
   bij het laatste stuk. De host stuurt dat stuk (`wijkS.cp`) mee in `cnieuw` en in `herin`, anders zijn de levels ongelijk (`wijkZwaar` haalt
   er de vijanden achter weg). Ieder houdt zijn eigen goud en tas (`wijkS.tas`). Nightmare: de hele straat opnieuw.
6. **Het trucje en de speerpunten.** `wijkKill` loopt bij de host en kijkt naar zijn eigen hoogte (`hoog`) en levens (`vijf`). Keuze: haalt
   een speler het, dan heeft het hele team het. Reken met wie de kill maakte, en stuur het door. Controleer ook zand (`wijkZand`) en gif
   (`wijkGif`) van een gast.
7. **De beloning.** Keuze: iedere speler krijgt de speerpunten, cadeaus en titels op zijn eigen apparaat (`amir.wijk`), ook de designer. Dat
   kost niemand iets; Play Points gaan nog steeds alleen naar een tester. Laat `wijkGehaald` dus bij iedereen precies een keer lopen, met de
   modus uit de regels. `wijkKado` geeft ieder zijn eigen upgrades.
8. **Straat 2**: de karavaan (`kv`), met de pauze die nu alleen bij de host weggaat (`wijkStap`). **Straat 5**: Jeradi, met voor ieder een gratis
   flesje. **Straat 3 en 7**: het wapenrek, de winkel en het begingeld (`beurs`) voor ieder.
9. **Na straat 7**: het paneel met de titel en de uitleg over Survival; de knop van de host gaat terug naar de lobby.

**Klaar als**, met een host en een gast: alle zeven straten van begin tot eind op minstens een modus; gelijke spawns op alle drie de modi;
val en verder bij het laatste stuk, en Nightmare opnieuw; een trucje door de gast; de beloning een keer op beide apparaten; Rejoin
na een checkpoint. Solo blijft werken: `node tools/wijk_test.js`, ook per straat met `--straat=1` tot `--straat=7`.

## Testen

- Voorbeeld: `kleiProef` in `tools/mptest.js` en het onderwerp `klei` in `tools/test.js`. `gloedProef` (`--gloed`) is het tweede voorbeeld. Maak zo ook `--wijk`, met `--levels a-b`
  en `--rejoin`, en een rij in `tools/test.js`.
- Per level een run van ongeveer een minuut. Hooguit twee `mptest`-runs naast elkaar: met meer raakt het geheugen vol en falen er
  tests door drukte. Een run die dan faalt draai je eerst alleen opnieuw.
- Ruim de vijanden op voor je in de test een winkel in gaat: met een vijand dichtbij blijft de deur dicht.
- Tijdens het bouwen alleen het deel dat je aanraakt, aan het eind een keer alles. Dan ook `levelcheck.py`, `docscheck.py` en
  `node tools/mptest.js --ep --spelers 2` (de andere episodes; duurt langer dan twee minuten).

## Bijwerken als een deel klaar is

`README.md`, `notities/multiplayer.md` (naast "The Clay City samen"), `notities/episodes.md` of `notities/achterbuurten.md`,
`notities/index.md`, `notities/besluiten.md`, en de stand bovenaan hier. Zijn beide delen klaar, dan mag dit plan weg.
