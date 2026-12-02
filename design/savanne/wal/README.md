# De wal van het savannedorp (The Raid, Co-op Survival)

Een korte, ronde wal van leem dwars over de vloer, in vol zijaanzicht, met een poortdoorgang erdoor. Bandieten komen
van rechts en lopen tegen de wal en zijn poort aan; het dorp ligt links erachter. Je vecht bovenop, op de stelling
ernaast en in de doorgang.

Wat vastligt (Tom, 2-12-2026). Dit is weer **de eerste ronde wal** (Grok 5fc97d6b); de lange wal met afgebrokkelde
hoeken en puin is vervallen.
- **Heel en rond, niet vervallen.** Het leem en de kleur van de koepelhut, met de kleine ingesloten plekjes leemsteen
  zoals op de hut, afgeronde uiteinden en een kap van donkere aangestampte aarde. **Geen afgebrokkelde hoeken, geen
  kapotte randen, geen blootliggend metselwerk aan de bovenhoeken of de uiteinden, geen puin.**
- **Een wal, geen hut**: iets rechtere zijwanden en een plattere kap dan de eerste versie; de uiteinden blijven rond.
- **2,4 Amir breed en 1,6 Amir hoog** tot het loopvlak. De gang erdoor is 1,56 Amir: een korte poortdoorgang.
- **Zijaanzicht**, dwars over de hele vloer tot aan de voorrand, zodat je er niet voorlangs kunt.
- **Alleen de poort raakt beschadigd**; de muur is in alle standen dezelfde.

Nagekeken in het spel naast de hutten en Amir: `bron/proef_in_spel.jpg` (wal, stelling en kar); de vijf standen van de
poort naast elkaar: `bron/proef_standen.jpg`.

## De wal: zes plaatjes op een kader

Alle **859 x 681**, 259 px per Amir: wisselen zonder iets te verschuiven.

| bestand | wat je in een gevecht ziet |
| --- | --- |
| `wal_heel.png` | poort dicht en heel |
| `wal_schade1.png` | een gat midden in de planken |
| `wal_schade2.png` | twee planken weg, de dwarsbalken hangen er nog |
| `wal_schade3.png` | alleen de onderste dwarsbalk, een hele plank en twee stompen |
| `wal_kapot.png` | lage stompen, de doorgang open |
| `wal_kaal.png` | de wal zonder doorgang, zonder poort en zonder balk (wel met de staken) |

### Lijnen

- **Looplijn van de vloer: y = 621.** Zet het plaatje met deze rij op de looplijn, niet met zijn onderkant.
- **Voorrand: y = 671.** De wal loopt 50 px onder de looplijn door, tot waar de vloer ophoudt.
- **Loopvlak bovenop: y = 206**, in de bovenrand van de donkere kap: **1,6 Amir** boven de looplijn. Het loopt van
  x 175 tot x 683 (bijna 2 Amir). Er is geen apart bovenvlak van bovenaf geschilderd; de voeten staan in de rand van
  de kap.
- **De staken**: vijf dikke, scherpe staken met een doornige dwarstak, van y 33 tot de kap, 0,65 Amir boven het
  loopvlak. Ze staan achter de kap (de kap is eroverheen getekend) en bedekken het loopvlak niet. Decor: teken de
  personages ervoor.
- **De wal zelf**: x 115 tot x 745 op 200 px boven de looplijn (2,43 Amir).
- **De doorgang links** (dorpskant): x 111 tot 207, de boog komt tot y 284: 1,3 Amir boven de looplijn. Geen plat
  zwart vlak: langs de binnenkant van de boog een band leem die de dikte van de muur laat zien, en licht dat van links
  (het dorp) naar binnen valt, onderin het sterkst.
- **De poort rechts** (bandietenkant): de boog loopt van x 611 tot de rand van de wal (x 745) en komt tot y 321:
  1,16 Amir boven de looplijn. De planken beginnen op x 629. Om de boog een hele, nette rand leemsteen van 24 px. De
  botsing van de poort hoort op de rechterrand van de wal.
- **De balk boven de poort**: x 577 tot 801, y 281 tot 327. Hij steekt 56 px rechts uit de muur; decor.
- **De gang** loopt binnendoor van x 207 tot x 611 (1,56 Amir), op de looplijn.

## De stelling: `stelling.png`

Een ruwe houten stelling voor de dorpskant: een dek van dikke planken op palen met touw, links een ladder, open
eronder. Zelfde verweerde hout als de poort.

- Maat **780 x 433** (3,0 Amir lang).
- **Looplijn van de planken: y = 17** (in het bovenvlak van het dek), **1,6 Amir** boven de grond, gelijk met het
  loopvlak van de wal.
- **Grondlijn: y = 432**, de onderste rij (de voet van de palen).
- De onderkant van het dek ligt op y 68: daaronder is 1,4 Amir vrij, dus je loopt er rechtop onderdoor. De palen
  staan op x 24 tot 142 (met de ladder), x 429 tot 456 en x 693 tot 737; ze zijn decor, geen botsing.
- **Aansluiten:** zet de rechterrand van de stelling tegen de linkerwand van de wal (x 115 van de wal, in de proef
  14 px overlap), grondlijn op de looplijn. Het dek sluit dan aan op de kap. De rechterpaal staat naast de doorgang;
  wie uit de gang komt loopt er op de looplijn langs.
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

- Botsing: een blok van x 115 tot 745 voor wie op de vloer loopt, een loopvlak op y 206 dat links doorloopt over de
  stelling, en de gang op de looplijn die open is zodra de poort kapot is (van het dorp uit mag je er altijd in tot
  aan de poort).
- **De voorkant vervaagt als er iemand in de gang is** (speler of vijand), zoals bij de holle stam (`holstamVoor`),
  zodat je het gevecht in de gang ziet. Personages in de gang teken je achter de wal.
- De poort heeft levens; wissel het plaatje per stand.
- `amir-king-of-africa.html` is niet aangeraakt. Daarna `python3 tools/gen-offline-manifest.py`.

## Grok en de scripts

Alles in Toms Grok, witte achtergrond. Draai de scripts vanuit deze map.

- **5fc97d6b-4b7e-49ab-9db3-522dd9e96736**: de ronde wal, gemaakt uit de koepelhut zelf (`hut_koepel_groot.png`,
  `bron/wal_start_koepelhut.jpg`). Bron: `bron/wal_grok_5fc97d6b.jpg`. Dit is de muur.
- **b058b6a3-e94a-48c4-b134-c0b7907be72c**: de vervallen lange wal. Daarvan worden alleen de staken en een stukje
  leemsteen (voor de rand om de poort) gebruikt: `bron/staken_grok_b058b6a3.jpg`. De muur zelf, de afgebrokkelde
  hoeken en het puin daarvan zijn niet meer in gebruik.
- **2a5ffea9-0278-43c0-a60c-f36fbbdfd1e8**: de stelling. Bron: `bron/stelling_grok_2a5ffea9.jpg`.
- **2a603653-c650-44c5-ab08-8a4813fb6457**: de twee opstappen. Bron: `bron/opstap_grok_2a603653.jpg`, script
  `bron/opstap_knip.py`.
- `bron/wal_knip.py` maakt de zes plaatjes van de wal en de stelling. In volgorde: de ronde wal uitknippen, de kap
  0,6 keer zo dik maken (platter), het midden inkorten tot 2,5 Amir, de schuinte van de zijwanden halveren (rechter,
  de ronding blijft), schalen naar 1,6 Amir, de voet 50 px oprekken tot de voorrand, vijf dikke staken achter de kap,
  de doorgang links met zijn dagkant en licht, de poort rechts met zijn rand leemsteen, de balk (hout uit het dek van
  de stelling) en de schadestanden.
- **Gerekend, geen Grok:** de platte kap en rechtere wanden, de doorgang, de boog en de rand van de poort, de balk, en
  alle schadestanden. De schadestanden zijn maskers over de hele poort uit `poort/poort_heel.png`, met een gezaagde
  rand als splinters. De oude standen in `poort/` worden niet meer gebruikt.
- Wat niet werkte bij Grok: de poort en de boog in de zijkant laten zetten (ze kwamen op de voorkant), een halve
  poort vragen, en een edit op een edit (geribbeld leem).
