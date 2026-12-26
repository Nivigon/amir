# Plan: The Ember Road en The Back Streets in Co-op

Overdracht voor een nieuwe chat. **Tom vroeg (26-12-2026)** om ook deze twee episodes samen speelbaar te maken, zoals The Clay City,
en om een chat die na een kort bericht meteen bouwt. Lees dit, bouw het deel dat Tom noemt, en vraag alleen iets als je echt vastloopt.

De keuzes hieronder zijn voorstellen van Claude, waar Tom nog niets over zei. Bouw ermee, en noem ze in je eindbericht zodat hij ze
kan omdraaien. Wat de code nu doet is gelezen, niet met twee spelers geprobeerd: controleer het onderweg.

**Aanpak**: een episode per chat, eerst deel 1. Haal eerst de laatste `main` op. Niet twee chats tegelijk: ze raken dezelfde functies.
Een pull request openen en mergen doe je alleen als Tom dat vraagt.

| deel | stand |
| --- | --- |
| The Clay City (`c`) | live, het voorbeeld |
| 1. The Ember Road (`e`) | nog te bouwen |
| 2. The Back Streets (`w`) | nog te bouwen |

## Eerst lezen

- `notities/multiplayer.md`, de kop "The Clay City samen": zo is het voorbeeld gebouwd.
- Deel 1: `notities/episodes.md`, "Episode The Ember Road" en "Het marktplein". Deel 2: `notities/achterbuurten.md`.
- In de code: `kleiCoopLevel`, `mpKleiToon`, `mpStart`, `mpCoopStart`, `mpEpNieuw`, `mpEpVolgende`, `mpCoopRematchKijk`, `mpTerugStart`.

## Wat voor allebei geldt

- **De lobby**: een groep in `MP_KAARTEN.ep` met id `e0` tot `e9` of `w0` tot `w6`. `MPC_EPS`, `mpEpReeks` en `mpEpKaartLevel` kennen de
  letters al. De tekst op de knop Co-op Episode zegt "Three episodes": pas hem aan, ook in `TAAL_NL`, en de uitleg in `#mpep`.
- **`pvp.gloed` en `pvp.wijk` staan alleen aan bij solo** (`kleiCoopStart`), en `mpZonderLobby` hangt eraan: Escape gaat dan naar de
  kaartjes in plaats van de lobby. Zet ze uit de lobby dus niet zomaar aan; kijk naar de reeks met `mpEpReeks(pvp.regels.kaart)`.
- **De host beslist** en stuurt; alles wat uit een knikkerzak of `localStorage` komt is anders per speler en moet over de lijn.
- **Geen sluipaanval met een teamgenoot** (`sneak` uit, en de tip erover weg), zoals `kleiCoopLevel`. Solo verandert er niets.
- **Rejoin**: het bericht `herin` stuurt de regels en het level `i`. Alles wat je toevoegt aan de stand moet daar ook in.
- **Play Points**: `tlogCoopEind` logt `epAlles` bij iedere speler. Een tester krijgt ze ook met de designer erbij; de designer verdient niets.
- Het aantal vijanden schaalt niet met het aantal spelers, net als bij de andere episodes.

## Deel 1: The Ember Road

Speer, stokken en vuurspuwer kiest ieder in de lobby, zoals bij de andere episodes (`mpVuurMag`). Geen moeilijkheid.

1. **Naar het marktplein.** `mpEpVolgende` start het plein alleen bij de host, zonder bericht. Stuur `epnaar` met `markt: 1` en geef dat bij
   de ontvangst door aan `mpCoopStart(m.i, markt)`. Zet `markt` ook in `herin`, en laat `mpTerugStart` het doorgeven.
2. **De poort** (`marktPoortE`) roept nu direct `mpEpVolgende` aan, ook bij een gast. Keuze: **iedereen moet klaar zijn**. E bij de poort
   zet jou op Ready en nog een keer E haalt het weer weg; de host gaat verder als alle spelers klaar zijn. Gebruik het bestaande
   `C.wkKlaar` met het bericht `wkklaar`. Let op: de ontvanger roept `mpcWinkelKlaar` aan, en die hoort bij de winkel van Survival, dus
   maak daar een tak voor het plein. Toon wie er nog mist. Gaat een speler weg, dan telt hij niet meer mee.
3. **Kivuli** (`marktBegin`) trekt zijn waar met `kivBesluit(true)` op elk scherm apart. De host moet trekken en het sturen, zoals
   `mpEpKivStart` met `kivep` doet, en wie later geladen is krijgt het nog een keer (zie waar `pvp.coop.kivEp` opnieuw wordt gestuurd). Wat
   iemand koopt is weg voor het hele team (`kivweg`); hij heeft al minstens zoveel dingen als er spelers zijn.
4. **Jeradi en Bibi Shani** hebben al berichten (`jer`, `shani`, `shaniweg`, `shanivoorraad`), maar niet voor deze plekken beproefd. De waar van
   Jeradi op het plein (`MARKT.jer.waar`, een per bezoek) is per speler: laat dat zo.
5. **De slangen** (`marktSlangen`) worden de soort van je eigen Serpent Ward, en dat is per scherm anders. Keuze: de host verdeelt de
   slangen om en om over de Wards van het team die nog niet vol zijn. `C.lrolHeb` weet van een gast alleen of hij een Ward heeft, dus de soort
   moet mee in `tasHeb` of een eigen bericht. Is een Ward nog niet bekend bij de start van het level, dan tellen de bekende.
6. **Tassen en amuletten** (`mpEpDrops`): hooguit een tas en een amulet per level voor het team, bij de host, met `tasNodig`. Laat dat zo
   en controleer dat een gast kan oprapen wat er valt.
7. **De tas gaat mee**: `C.ep.tas0` (`isl`, `slot`, `imm`) is per speler. Controleer bij de gast: van level naar plein, van plein naar level,
   en na game over (dan begint het level opnieuw, niet het plein).
8. **Level 7** is een sluiplevel. Samen is de sluipaanval uit, dus het wordt een gevecht in een volle straat. Speelt dat slecht, meld het Tom.

**Klaar als**, met een host en een gast: alle tien de levels laden en alle spawns komen; elk plein laadt bij allebei; de poort wacht op
iedereen; beiden kunnen bij alle vier de handelaren kopen en houden het in het volgende level; Kivuli heeft op beide schermen hetzelfde;
Rejoin werkt in een level en op het plein; na level 10 komt Episode complete, `epAlles` een keer, en de lobby. Doe ook een run met een
vuurspuwer. Solo blijft werken: `node tools/test.js gloed`.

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

- Voorbeeld: `kleiProef` in `tools/mptest.js` en het onderwerp `klei` in `tools/test.js`. Maak zo ook `--gloed` en `--wijk`, met `--levels a-b`
  en `--rejoin`, en een rij in `tools/test.js`.
- Per level een run van ongeveer een minuut. Hooguit twee `mptest`-runs naast elkaar: met meer raakt het geheugen vol en falen er
  tests door drukte. Een run die dan faalt draai je eerst alleen opnieuw.
- Ruim de vijanden op voor je in de test een winkel in gaat: met een vijand dichtbij blijft de deur dicht.
- Tijdens het bouwen alleen het deel dat je aanraakt, aan het eind een keer alles. Dan ook `levelcheck.py`, `docscheck.py` en
  `node tools/mptest.js --ep --spelers 2` (de andere episodes; duurt langer dan twee minuten).

## Bijwerken als een deel klaar is

`README.md`, `notities/multiplayer.md` (naast "The Clay City samen"), `notities/episodes.md` of `notities/achterbuurten.md`,
`notities/index.md`, `notities/besluiten.md`, en de stand bovenaan hier. Zijn beide delen klaar, dan mag dit plan weg.
