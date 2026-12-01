# De wal van het savannedorp (The Raid, Co-op Survival)

Een korte, lage verdedigingswal van leem dwars over de vloer, in vol zijaanzicht, met een poortdoorgang erdoor.
Bandieten komen van rechts en lopen tegen de wal en zijn poort aan; het dorp ligt links erachter. Je vecht bovenop,
op de stelling ernaast en in de doorgang.

Wat vastligt (Tom, 1-12-2026):
- **Zijaanzicht, geen diepte en niet schuin.** De wal is een blok dwars over de hele vloer, tot aan de voorrand,
  zodat je er niet voorlangs kunt.
- **Een wal, geen hut**: bijna rechte zijwanden, een platte kap van donkere aangestampte aarde om op te lopen, een rij
  dikke scherpe staken met doorntakken erachter, afgebrokkelde bovenhoeken met blote leemsteen en puin aan de voet.
- **2,5 Amir breed en 1,6 Amir hoog** tot het loopvlak. De gang erdoor is zo'n 1,65 Amir: een korte poortdoorgang.
  (Eerder 5,5 Amir breed: de gang werd een lange koker.)
- **De poort rechts moet je in een oogopslag vinden**: een dikke houten balk erboven, een rand leemsteen om de boog,
  en schadestanden met grote vormen.
- **Links een houten stelling** op de hoogte van het loopvlak, 3 Amir lang, open eronder.

Nagekeken in het spel naast de hutten en Amir: `bron/proef_in_spel.jpg` (wal, stelling en kar); de vijf standen van de
poort naast elkaar: `bron/proef_standen.jpg`.

## De wal: zes plaatjes op een kader

Alle **929 x 688**: wisselen zonder iets te verschuiven.

| bestand | wat je in een gevecht ziet |
| --- | --- |
| `wal_heel.png` | poort dicht en heel |
| `wal_schade1.png` | een gat midden in de planken |
| `wal_schade2.png` | twee planken weg, de dwarsbalken hangen er nog |
| `wal_schade3.png` | alleen de onderste dwarsbalk, een hele plank en twee stompen |
| `wal_kapot.png` | lage stompen, de doorgang open |
| `wal_kaal.png` | de wal zonder doorgang, zonder poort en zonder balk (met staken en puin) |

### Schaal en lijnen

- **259 px per Amir**, dezelfde schaal als de hutten.
- **Looplijn van de vloer: y = 632.** Zet het plaatje met deze rij op de looplijn, niet met zijn onderkant.
- **Voorrand: y = 682.** De wal loopt 50 px onder de looplijn door, tot waar de vloer ophoudt; het puin komt tot de
  onderste rij (687).
- **Loopvlak bovenop: y = 218**, in de bovenrand van de donkere kap: **1,6 Amir** boven de looplijn. Het loopt van
  x 166 tot x 766 (2,3 Amir). Er is geen apart bovenvlak van bovenaf geschilderd; de voeten staan in de rand van de kap.
- **De staken**: vijf dikke staken met een doornrand, van y 33 tot de kap, 0,7 Amir boven het loopvlak. Ze staan achter
  het loopvlak en zijn decor: teken de personages ervoor.
- **De wal zelf**: x 139 tot x 794 op looplijnhoogte (2,53 Amir). Het puin steekt links uit tot ongeveer x 20 en
  rechts tot x 915, laag en op de voorrand; het is decor en houdt niemand tegen.
- **De doorgang links** (dorpskant): x 135 tot 231, de boog komt tot y 295: 1,3 Amir boven de looplijn. Binnenin een
  band leem langs de boog die de dikte van de muur laat zien, een paar leemstenen op de rand, en licht dat van links
  (het dorp) naar binnen valt.
- **De poort rechts** (bandietenkant): de boog loopt van x 660 tot de rand van de wal (x 794) en komt tot y 332:
  1,16 Amir boven de looplijn. De planken beginnen op x 678. Om de boog een rand leemsteen van 24 px. De botsing van de
  poort hoort op de rechterrand van de wal.
- **De balk boven de poort**: x 626 tot 850, y 292 tot 338. Hij steekt 56 px rechts uit de muur; decor.
- **De gang** loopt binnendoor van x 231 tot x 660 (1,65 Amir), op de looplijn.

## De stelling: `stelling.png`

Een ruwe houten stelling voor de dorpskant: een dek van dikke planken op palen met touw, links een ladder, open
eronder. Zelfde verweerde hout als de poort.

- Maat **778 x 432** (3,0 Amir lang).
- **Looplijn van de planken: y = 17** (in het bovenvlak van het dek), **1,6 Amir** boven de grond, gelijk met het
  loopvlak van de wal.
- **Grondlijn: y = 431**, de onderste rij (de voet van de palen).
- De onderkant van het dek ligt op y 80: daaronder is 1,35 Amir vrij, dus je loopt er rechtop onderdoor. De palen
  staan op x 40 tot 140 (met de ladder), x 425 tot 455 en x 690 tot 740; ze zijn decor, geen botsing.
- **Aansluiten:** zet de rechterrand van de stelling tegen de linkerwand van de wal: de rechterrand van het plaatje op
  x 139 tot 149 van de wal (in de proef 10 px overlap), grondlijn op de looplijn. Het dek sluit dan aan op de kap. De
  rechterpaal staat naast de doorgang; wie uit de gang komt loopt er op de looplijn langs.
- De ladder links is decor of een klimplek, naar keuze bij het inbouwen.

## De opstappen: twee losse plaatjes

Elk **0,8 Amir** van de grond tot het sta-vlak, dus een sprong erop en een sprong naar de wal of de stelling.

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

- Botsing: een blok van x 139 tot 794 voor wie op de vloer loopt, een loopvlak op y 218 dat links doorloopt over de
  stelling, en de gang op de looplijn die open is zodra de poort kapot is (van het dorp uit mag je er altijd in tot
  aan de poort).
- **De voorkant vervaagt als er iemand in de gang is** (speler of vijand), zoals bij de holle stam (`holstamVoor`),
  zodat je het gevecht in de gang ziet. Personages in de gang teken je achter de wal.
- De poort heeft levens; wissel het plaatje per stand.
- `amir-king-of-africa.html` is niet aangeraakt. Daarna `python3 tools/gen-offline-manifest.py`.

## Grok en de scripts

Alles in Toms Grok, witte achtergrond. Draai de scripts vanuit deze map.

- **b058b6a3-e94a-48c4-b134-c0b7907be72c**: de lange wal met staken, afgebrokkelde hoeken en puin (bewerking van de
  ronde wal 5fc97d6b, `bron/wal_start_5fc97d6b.jpg`). Bron: `bron/wal_grok_b058b6a3.jpg`.
- **2a5ffea9-0278-43c0-a60c-f36fbbdfd1e8**: de stelling, met de kar als stijlreferentie. Bron:
  `bron/stelling_grok_2a5ffea9.jpg`.
- **2a603653-c650-44c5-ab08-8a4813fb6457**: de twee opstappen. Bron: `bron/opstap_grok_2a603653.jpg`, script
  `bron/opstap_knip.py`.
- `bron/wal_knip.py` maakt de zes plaatjes van de wal en de stelling. Wat het doet, in volgorde: uitknippen, het puin
  los en het leem eronder herstellen, drie stukken van de lange wal aan elkaar (linkereind, een midden met leemsteen
  laag op de muur, rechtereind) tot 2,5 Amir, schalen naar 1,6 Amir, de voet 50 px oprekken tot de voorrand, een extra
  plek leemsteen laag, de staken anderhalf keer zo groot terugzetten (dus minder en dikker), de doorgang links, de
  poort rechts met zijn rand leemsteen, de balk (hout uit het dek van de stelling) en de schadestanden, en het puin
  kleiner terug op de voorrand.
- **Gerekend, geen Grok:** de doorgang, de boog en de rand van de poort, de balk, en alle schadestanden. De
  schadestanden zijn maskers over de hele poort uit `poort/poort_heel.png` (gat, twee planken, alleen balk en planken,
  stompen), met een gezaagde rand als splinters. De oude standen in `poort/` worden niet meer gebruikt.
- Wat niet werkte bij Grok: de poort en de boog in de zijkant laten zetten (ze kwamen op de voorkant), een halve
  poort vragen, en een edit op een edit (geribbeld leem).
