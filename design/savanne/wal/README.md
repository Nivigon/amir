# De wal van het savannedorp (The Raid, Co-op Survival)

Een dikke, ronde wal van leem dwars over de vloer, in vol zijaanzicht. Bandieten komen van rechts en lopen tegen de
wal en zijn poort aan; het dorp ligt links erachter. Je vecht bovenop en in de doorgang. Hij vervangt de vlakke
leemmuur (die las als een gevel waar je voorlangs liep).

De keuzes van Tom (1-12-2026):
- **Zijaanzicht, geen diepte en niet schuin.** De wal is een blok dwars over de hele vloer: wat je ziet is wat je tegenhoudt.
- **Rond, zoals de koepelhut**, met een eigen toplaag van donkere aangestampte aarde: daar loop je op.
- **Tot de voorrand van de vloer**, zodat je er niet voorlangs kunt.
- **De doorgang loopt van rechts naar links door de wal.** Van de poort (rechts) en de opening (links) zie je de
  voorste helft, in een ronde boog op de rand; de andere helft zit om de ronding.
- Smal genoeg dat een gevecht in de gang kort is.

Nagekeken in het spel naast de hutten en Amir: `bron/proef_in_spel.jpg`; de standen: `bron/proef_standen.jpg`.

## Bestanden

Alle op **hetzelfde kader, 855 x 594**: wisselen zonder iets te verschuiven.

| bestand | wat |
| --- | --- |
| `wal_heel.png` | poort dicht en heel |
| `wal_schade1.png` | eerste klap: splinters, nog geen gat |
| `wal_schade2.png` | een plank doorgeslagen, een gat |
| `wal_schade3.png` | groot gat, bovenste balk doorgezakt |
| `wal_kapot.png` | poort kapot: stompen onderaan, een plank aan zijn touw, de donkere doorgang open |
| `wal_kaal.png` | de wal zonder opening en zonder poort (dichte wal, of om iets anders in te zetten) |

## Schaal en lijnen

- **259 px per Amir**, dezelfde schaal als de hutten. De wal is **3,3 Amir breed**.
- **Looplijn van de vloer: y = 533.** Daar staan de voeten van wie voor de wal of in de gang loopt.
- **Onderkant: y = 583 (plus een zoom van 10 px).** De wal loopt 50 px onder de looplijn door, tot de voorrand van de
  vloer. Zet het plaatje dus met y 533 op de looplijn, niet met zijn onderkant.
- **Bovenop lopen: y ongeveer 40**, in de bovenrand van de donkere kap: 1,9 Amir boven de looplijn. Te hoog om op
  te springen (Amir haalt zo'n 0,83 Amir), dus er is een weg omhoog nodig. Het loopvlak is de ronde rand van de kap,
  er is geen apart bovenvlak van bovenaf geschilderd.
- **Het loopvlak bovenop** loopt van ongeveer x 115 tot x 740 (de platte kant van de kap).
- **De opening links**: x 20 tot 115, boog tot y 170, 1,4 Amir hoog boven de looplijn.
- **De poort rechts**: de nis loopt van x 730 tot de omtrek (ongeveer x 830), de planken beginnen op x 738; de boog
  komt tot y 180. De botsing van de poort hoort op de rechterrand van de wal.
- De gang loopt binnendoor van x 115 tot x 730, op de looplijn, 1,4 Amir hoog.

## Inbouwen (voorstel)

- Botsing: een blok van x 26 tot 830 voor wie op de vloer loopt, een loopvlak bovenop, en de gang op de looplijn die
  open is zodra de poort kapot is (spelers van het dorp uit mogen er altijd in tot aan de poort).
- **De voorkant vervaagt als er iemand in de gang is** (speler of vijand), zoals bij de holle stam (`holstamVoor`),
  zodat je het gevecht in de gang ziet. Staat er niemand in, dan is de wal dicht. Personages in de gang teken je
  achter de wal.
- De poort heeft levens; wissel het plaatje per stand. Bij kapot is de doorgang open.
- Rechts en links houdt de wal op in de lucht: zet er in het level iets tegen het achtereind (een rots, een hut),
  of laat hem achter de vloer doorlopen met decor.
- `amir-king-of-africa.html` is niet aangeraakt. Daarna `python3 tools/gen-offline-manifest.py`.

## Grok en het script

- **5fc97d6b-4b7e-49ab-9db3-522dd9e96736** (Toms Grok, witte achtergrond): de wal. Gemaakt uit de koepelhut zelf
  (`hut_koepel_groot.png`, onderste deel breed gemaakt: `bron/wal_start_koepelhut.jpg`), eerst deur en gat weg en de
  top plat (97bb3d4a), daarna de kap van aarde erop. Bron: `bron/wal_grok_5fc97d6b.jpg`.
- `bron/wal_knip.py` (draaien vanuit deze map): knipt uit, schaalt naar 2,1 Amir, kort het midden in tot 3,3 Amir,
  rekt de voet 50 px op tot de voorrand, schildert de halve opening links en zet de linkerhelft van de poort uit
  `poort/` in een ronde nis rechts. De opening en de nis zijn dus geen Grok maar gerekend.
- Wat niet werkte: Grok de poort en de boog in de zijkant laten zetten (ze kwamen steeds op de voorkant, als een hut
  met twee deuren), en Grok om een halve poort vragen. Een edit op een edit maakte het leem geribbeld.
