# De wal van het savannedorp (The Raid, Co-op Survival)

Een lange, lage verdedigingswal van leem dwars over de vloer, in vol zijaanzicht. Bandieten komen van rechts en lopen
tegen de wal en zijn poort aan; het dorp ligt links erachter. Je vecht bovenop en in de doorgang.

Wat vastligt (Tom, 1-12-2026):
- **Zijaanzicht, geen diepte en niet schuin.** De wal is een blok dwars over de hele vloer, tot aan de voorrand,
  zodat je er niet voorlangs kunt.
- **Een wal, geen hut**: 5,5 Amir breed, bijna rechte zijwanden, een platte kap van donkere aangestampte aarde om op
  te lopen, daarachter een lage rij scherpe staken met doorntakken (boma), de bovenhoeken afgebrokkeld tot op de
  leemsteen en puin aan de voet van beide einden.
- **1,6 Amir hoog** van de looplijn tot het loopvlak: niet in een sprong (een sprong is zo'n 0,8 Amir), wel via een opstap.
- **De doorgang loopt van rechts naar links door de wal.** Rechts de voorste helft van de plankenpoort in een ronde
  boog, links de halve opening; de andere helft zit om de hoek.

Nagekeken in het spel naast de hutten en Amir: `bron/proef_in_spel.jpg` (met de twee opstappen); drie standen van de
poort: `bron/proef_standen.jpg`.

## De wal: zes plaatjes op een kader

Alle **1755 x 589**: wisselen zonder iets te verschuiven.

| bestand | wat |
| --- | --- |
| `wal_heel.png` | poort dicht en heel |
| `wal_schade1.png` | eerste klap: splinters, nog geen gat |
| `wal_schade2.png` | een plank doorgeslagen, een gat |
| `wal_schade3.png` | groot gat, bovenste balk doorgezakt |
| `wal_kapot.png` | poort kapot: stompen onderaan, de donkere doorgang open |
| `wal_kaal.png` | de wal zonder opening en zonder poort |

### Schaal en lijnen

- **259 px per Amir**, dezelfde schaal als de hutten.
- **Looplijn van de vloer: y = 532.** Zet het plaatje met deze rij op de looplijn, niet met zijn onderkant.
- **Voorrand: y = 582.** De wal loopt 50 px onder de looplijn door, tot waar de vloer ophoudt; het puin komt tot de
  onderste rij (588).
- **Loopvlak bovenop: y = 117**, in de bovenrand van de donkere kap: **1,6 Amir** boven de looplijn. Het loopt van
  x 150 tot x 1600. De kap is de ronde rand van de laag aarde; er is geen apart bovenvlak van bovenaf geschilderd.
- **De staken** staan achter het loopvlak, van y 0 tot ongeveer y 110 (0,4 Amir boven het loopvlak). Ze zijn decor:
  teken de personages ervoor.
- **De wal zelf**: x 131 tot x 1619 op looplijnhoogte (5,75 Amir aan de voet, 5,5 bovenaan). Het puin steekt links uit
  tot x 0 en rechts tot x 1755, laag en op de voorrand; het is decor en houdt niemand tegen.
- **De opening links** (dorpskant): x 127 tot 223, de boog komt tot y 195: 1,3 Amir boven de looplijn. Zelfde afstand
  tot de rand als in de vorige, smalle wal.
- **De poort rechts** (bandietenkant): de nis loopt van x 1511 tot de rand van de wal (x 1619), de boog komt tot
  y 258: 1,05 Amir boven de looplijn. De planken zijn 80% van de poort uit `poort/`. De botsing van de poort hoort op
  de rechterrand van de wal.
- De gang loopt binnendoor van x 223 tot x 1511, op de looplijn.

## De opstappen: twee losse plaatjes

Elk **0,8 Amir** van de grond tot het sta-vlak, dus een sprong erop en een sprong naar de wal.

| bestand | maat | waar | sta-vlak | grondlijn |
| --- | --- | --- | --- | --- |
| `opstap_treden.png` | 321 x 218 | binnen, dorpskant (links van de wal): vier treden van leem, oplopend naar rechts, de rechte kant tegen de wal | y = 11, van x 165 tot 313 (de bovenste trede); de treden eronder op 0,2, 0,4 en 0,6 Amir | y = 217 |
| `opstap_kar.png` | 488 x 219 | buiten, bandietenkant (rechts van de wal): een kapotte houten kar op een stut, met zakken en een mand eronder | y = 12, van x 15 tot 473 (het plankenbed) | y = 218 |

- De grondlijn van een opstap is zijn onderste rij: zet die op de looplijn.
- Het sta-vlak is het bovenvlak van de bovenste trede en van het karbed; de voeten staan net in dat vlak.
- **Plaatsen:** de gang zit aan de voet van beide einden van de wal, dus een opstap pal ertegen staat voor de opening
  of de poort. Zet hem als een kei of kraam: je springt erop, maar loopt er op de looplijn gewoon langs (teken de
  personages op de vloer ervoor). Dan blijft de gang vrij.
- Spiegelen mag voor de andere kant; de treden lopen dan op naar links.

## Inbouwen (voorstel)

- Botsing: een blok van x 131 tot 1619 voor wie op de vloer loopt, een loopvlak op y 117, en de gang op de looplijn
  die open is zodra de poort kapot is (van het dorp uit mag je er altijd in tot aan de poort).
- **De voorkant vervaagt als er iemand in de gang is** (speler of vijand), zoals bij de holle stam (`holstamVoor`),
  zodat je het gevecht in de gang ziet. Personages in de gang teken je achter de wal.
- De poort heeft levens; wissel het plaatje per stand.
- `amir-king-of-africa.html` is niet aangeraakt. Daarna `python3 tools/gen-offline-manifest.py`.

## Grok en de scripts

Alles in Toms Grok, witte achtergrond. Draai de scripts vanuit deze map.

- **b058b6a3-e94a-48c4-b134-c0b7907be72c**: de brede wal met staken, afgebrokkelde hoeken en puin. Bewerking van de
  ronde wal 5fc97d6b (`bron/wal_start_5fc97d6b.jpg`, zelf gemaakt uit `hut_koepel_groot.png`). Bron:
  `bron/wal_grok_b058b6a3.jpg`.
- `bron/wal_knip.py`: knipt uit, haalt het puin los en herstelt het leem eronder, kort het midden in tot 5,5 Amir
  (de snede valt tussen twee staken), schaalt naar 1,6 Amir, rekt de voet 50 px op tot de voorrand, schildert de halve
  opening links, zet de linkerhelft van de poort uit `poort/` in een ronde nis rechts en legt het puin kleiner terug
  op de voorrand. De opening, de nis en de plek van het puin zijn dus gerekend, geen Grok.
- **2a603653-c650-44c5-ab08-8a4813fb6457**: de twee opstappen in een beeld, met de wal als stijlreferentie. Bron:
  `bron/opstap_grok_2a603653.jpg`, uitgeknipt en geschaald met `bron/opstap_knip.py`.
- Het puin ligt niet meer zoals Grok het tekende: daar lag het op de looplijn, precies voor de opening en de poort.
  Het ligt nu lager en naar buiten, op de voorrand.
- Wat eerder niet werkte: Grok de poort en de boog in de zijkant laten zetten (ze kwamen op de voorkant, als een hut
  met twee deuren), een halve poort vragen, en een edit op een edit (geribbeld leem).
