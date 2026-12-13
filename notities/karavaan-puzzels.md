# Karavaan-puzzels (lijst met cijfers, nog niet gebouwd)

Op verzoek van de opdrachtgever (13-12-2026): The Caravan op Ishmul wordt een puzzel. Twee spelers liggen verdeeld over
de twee daken bij de brug (gevel 0 rechts, gevel 1 links), de kar stopt ergens op begaanbare straat, en per puzzel is
het konvooi anders: andere leden, aantallen en plekken. Eerst deze lijst, pas daarna bouwen. Geen goudaapje en geen
kooiman; bazen alleen na toestemming (regel 12).

## Hoe de cijfers gemaakt zijn

`tools/karavaan_puzzel_sim.py` speelt elk konvooi in een vereenvoudigde gevechtssimulatie op de straat van Ishmul, met
de getallen uit het spel (levens, snelheden, bereik, tempo, de dekking van de bandiet, het schild in vier standen, de
kruisboog die wijkt, de revive na 20 s) en geschatte waarden voor wat een gemiddelde tester raakt en incasseert. Per
wapencombinatie (speer+stok, 2x stok, 2x speer) probeert hij vier openingen (ieder een eigen dak, of samen op een dak)
en houdt de beste. De speer gooit eerst zijn twee speren van het dak (op een schutter of wat in een klap valt), de
stokken landen met een grondklap. Per speler een vorm per potje, zodat een goede en een slechte ronde allebei voorkomen.

Het cijfer is half het winstpercentage (99% winst is 1, 2% winst is 10) en half hoeveel levens het team kwijtraakt,
zodat ook de makkelijke puzzels van elkaar te onderscheiden zijn. Geijkt op het konvooi dat nu in het spel staat:

| konvooi | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|
| Huidige karavaan (2 harde schilden, 4 hyena's, 2 bandieten, 2 kruisbogen, 2 zakken) | 7.1 (24%) | 5.7 (55%) | 9.1 (4%) | **7.3** |

De 30 hieronder zijn gekozen uit 420 gegenereerde konvooien, drie per niveau: een die de speer beter ligt, een die de
stokken beter ligt en een die voor iedereen ongeveer gelijk is, waar het kon met verschillende stops.

**Wat het model niet weet.** Het is geen speelrobot: het zegt iets over de volgorde en de afstanden, niet over het
precieze gevoel. Twee aannames wegen zwaar en moeten in het spel nagekeken worden:
- **Het stokblok.** Het model laat een tester 60% van de blokken halen (`blokF`). Daardoor liggen konvooien met veel
  schilden en zwepen de stokken veel beter dan de speer (Steel Front: 2x stok 98% winst, 2x speer 2%). Blokt een
  tester slechter, dan krimpt dat verschil.
- **Het schild tegen de speer.** Het model laat de speer per schildstand iets meer tijd kwijt zijn dan de stokken. Is
  de speer in het echt sneller door het schild, dan zakken 2b, 4b, 5b, 6b, 7b en 8b voor 2x speer.

## Stops

De kar is 1322 breed en kan overal op straathoogte staan; deze vier zijn gebruikt (het midden van de kar):
- **brug** (-2070): zoals nu, de kar op de brug, gevel 0 boven de kop, gevel 1 boven de staart.
- **oost** (-1750): de kop staat op de opstapjes van het plein, de staart op de brug.
- **west** (-2500): de kop op de brug, de staart in de steeg tussen gevel 1 en 2.
- **ver west** (-2950): de kar onder gevel 1, de staart op de savannekant; gevel 0 is ver weg.

De opbouw zegt waar elk lid staat als de kar stilstaat: plein, onder gevel 0, brug, onder gevel 1, of steeg/savanne.
Een cijfer per combinatie, met het winstpercentage erachter.

### Niveau 1

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 1a | Tail Watch | west (-2500) | steeg/savanne: 2x kruisboog, schild (makkelijk) | zwart | 1.6 (100%) | 2.2 (99%) | 1.6 (99%) | **1.8** |
| 1b | Lone Rider | brug (-2070) | onder gevel 1: bandiet | knock | 1.3 (100%) | 1.3 (100%) | 2.1 (99%) | **1.6** |
| 1c | Stray Dog | ver west (-2950) | onder gevel 1: hyena | knock | 1.0 (100%) | 1.0 (100%) | 1.0 (100%) | **1.0** |

### Niveau 2

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 2a | West Bank | ver west (-2950) | onder gevel 1: hyena; steeg/savanne: kruisboog, hyena, schild (moeilijk) | groen | 2.3 (98%) | 3.3 (96%) | 2.2 (98%) | **2.6** |
| 2b | Shield Line | brug (-2070) | onder gevel 0: 3x schild (makkelijk); brug: hyena | - | 2.1 (99%) | 1.4 (100%) | 4.7 (84%) | **2.7** |
| 2c | Pack Leader | west (-2500) | brug: 3x hyena, bandiet | - | 2.3 (99%) | 1.9 (100%) | 1.9 (99%) | **2.0** |

### Niveau 3

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 3a | Plaza Gate | oost (-1750) | onder gevel 0: schild (moeilijk); brug: 3x hyena; onder gevel 1: chaser | - | 3.6 (91%) | 3.7 (94%) | 3.5 (94%) | **3.6** |
| 3b | Two Chasers | brug (-2070) | onder gevel 0: schild (makkelijk); brug: chaser; steeg/savanne: chaser | knock | 3.5 (95%) | 1.7 (100%) | 5.4 (75%) | **3.5** |
| 3c | Whip Point | west (-2500) | onder gevel 0: schild (moeilijk); brug: hyena, zweepman; onder gevel 1: kruisboog | zwart, knock | 3.5 (94%) | 2.8 (97%) | 4.5 (88%) | **3.6** |

### Niveau 4

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 4a | Elite Scout | ver west (-2950) | onder gevel 1: elite, hyena; steeg/savanne: hyena | zwart, groen | 4.0 (93%) | 4.6 (87%) | 3.9 (92%) | **4.1** |
| 4b | Iron Escort | brug (-2070) | onder gevel 0: schild (moeilijk), elite; onder gevel 1: chaser | knock, groen | 4.2 (89%) | 2.0 (98%) | 7.3 (37%) | **4.5** |
| 4c | Shield Parade | oost (-1750) | plein: 2x schild (makkelijk); onder gevel 0: schild (makkelijk), hyena; brug: hyena | knock, groen | 3.5 (94%) | 4.2 (88%) | 4.8 (83%) | **4.2** |

### Niveau 5

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 5a | Market Run | oost (-1750) | plein: zweepman; onder gevel 0: bandiet; brug: 3x hyena; onder gevel 1: 2x kruisboog | zwart | 5.5 (72%) | 4.9 (82%) | 4.6 (85%) | **5.0** |
| 5b | Hammer and Anvil | brug (-2070) | onder gevel 0: 2x schild (moeilijk), elite | knock | 6.0 (64%) | 2.0 (100%) | 7.7 (32%) | **5.2** |
| 5c | Long Whips | ver west (-2950) | brug: elite, zweepman; onder gevel 1: hyena; steeg/savanne: zweepman, kruisboog | - | 5.1 (83%) | 4.3 (91%) | 5.4 (76%) | **4.9** |

### Niveau 6

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 6a | Full House | oost (-1750) | onder gevel 0: schild (moeilijk), zweepman; brug: 3x hyena; onder gevel 1: 2x kruisboog, bandiet | - | 6.0 (63%) | 7.4 (42%) | 5.7 (69%) | **6.4** |
| 6b | Shield Sandwich | brug (-2070) | onder gevel 0: schild (makkelijk), schild (moeilijk); onder gevel 1: schild (moeilijk), 2x bandiet | zwart | 6.7 (52%) | 2.9 (96%) | 9.0 (9%) | **6.2** |
| 6c | Steeg Ambush | west (-2500) | brug: schild (makkelijk), hyena; onder gevel 1: 2x hyena; steeg/savanne: kruisboog, elite | knock, groen | 5.3 (77%) | 6.1 (64%) | 6.0 (66%) | **5.8** |

### Niveau 7

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 7a | Bandit Ring | oost (-1750) | plein: bandiet; brug: 2x hyena, bandiet; onder gevel 1: elite | groen, zwart | 6.7 (59%) | 6.8 (55%) | 7.3 (38%) | **7.0** |
| 7b | Steel Front | brug (-2070) | onder gevel 0: zweepman, 2x schild (moeilijk), elite, schild (makkelijk) | knock | 8.8 (11%) | 2.6 (98%) | 9.9 (2%) | **7.1** |
| 7c | Whip Alley | ver west (-2950) | brug: bandiet, 2x zweepman; onder gevel 1: hyena; steeg/savanne: 2x hyena, 2x kruisboog | knock | 6.4 (57%) | 6.5 (60%) | 6.4 (56%) | **6.4** |

### Niveau 8

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 8a | Archer Nest | ver west (-2950) | brug: schild (makkelijk); onder gevel 1: hyena, bandiet; steeg/savanne: 3x kruisboog, bandiet | groen, zwart | 7.4 (39%) | 6.9 (53%) | 7.8 (29%) | **7.4** |
| 8b | The Wall | brug (-2070) | onder gevel 0: 2x schild (moeilijk), zweepman; brug: zweepman, bandiet; onder gevel 1: elite | groen | 8.5 (14%) | 4.5 (84%) | 9.5 (4%) | **7.5** |
| 8c | Swarm | oost (-1750) | onder gevel 0: 2x zweepman, chaser, hyena; brug: 2x hyena, bandiet, kruisboog; onder gevel 1: hyena, kruisboog | - | 7.6 (30%) | 8.0 (25%) | 7.8 (28%) | **7.8** |

### Niveau 9

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 9a | Iron Column | ver west (-2950) | brug: hyena, kruisboog, schild (moeilijk), 2x schild (makkelijk); steeg/savanne: 2x kruisboog, chaser | knock | 8.6 (15%) | 8.7 (14%) | 8.3 (18%) | **8.5** |
| 9b | Gauntlet | brug (-2070) | onder gevel 0: 2x schild (makkelijk), 2x zweepman; brug: bandiet, hyena; onder gevel 1: 2x bandiet, chaser, kruisboog | zwart | 8.8 (10%) | 7.6 (32%) | 10.0 (1%) | **8.8** |
| 9c | Long Escort | west (-2500) | onder gevel 0: zweepman, schild (makkelijk), bandiet; brug: 3x hyena, elite; onder gevel 1: hyena, zweepman; steeg/savanne: kruisboog | - | 9.1 (7%) | 8.7 (13%) | 9.0 (9%) | **8.9** |

### Niveau 10

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 10a | Arrow Storm | west (-2500) | onder gevel 0: elite, schild (makkelijk); brug: schild (makkelijk), zweepman; onder gevel 1: 2x hyena, kruisboog; steeg/savanne: bandiet, 3x kruisboog | - | 9.6 (3%) | 9.9 (2%) | 9.3 (6%) | **9.6** |
| 10b | War Caravan | brug (-2070) | onder gevel 0: 2x schild (moeilijk), chaser, schild (makkelijk), bandiet; brug: elite, 3x hyena; onder gevel 1: 2x kruisboog | zwart, groen | 10.0 (1%) | 7.6 (36%) | 10.0 (0%) | **9.2** |
| 10c | No Mercy | ver west (-2950) | brug: schild (moeilijk), 2x bandiet, chaser, zweepman, schild (makkelijk); onder gevel 1: chaser, hyena, elite; steeg/savanne: bandiet | - | 10.0 (0%) | 10.0 (2%) | 10.0 (0%) | **10.0** |

## Beste opening per puzzel (volgens het model)

| | speer+stok | 2x stok | 2x speer |
|---|---|---|---|
| 1a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 1b | speer gevel 0, stokken gevel 1 | ieder een dak | samen op gevel 0 |
| 1c | speer gevel 0, stokken gevel 1 | ieder een dak | ieder een dak |
| 2a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 2b | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 2c | speer gevel 1, stokken gevel 0 | samen op gevel 0 | ieder een dak |
| 3a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 3b | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 3c | speer gevel 0, stokken gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 4a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 4b | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 4c | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 5a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 5b | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 5c | speer gevel 1, stokken gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 6a | samen op gevel 1 | ieder een dak | samen op gevel 1 |
| 6b | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 6c | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 7a | speer gevel 1, stokken gevel 0 | ieder een dak | samen op gevel 0 |
| 7b | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 7c | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 8a | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 8b | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 8c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 9a | speer gevel 0, stokken gevel 1 | ieder een dak | samen op gevel 1 |
| 9b | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 9c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 10a | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 10b | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 10c | speer gevel 0, stokken gevel 1 | samen op gevel 1 | ieder een dak |

## Wat opvalt

- **Samen op een dak wint in het model het vaakst** (74 van de 90 keer, vooral gevel 1, boven de staart met de schutters):
  samen sla je een lid twee keer zo snel neer en verdeel je de aanvallers. Splitsen wint alleen als het konvooi in twee
  delen ver uit elkaar staat (2c, 5a, 5c, 6a, 7a). Het model kent geen uitlokken of omlopen; in het echt is splitsen
  misschien sterker dan dit. Voor de puzzel is dat juist goed: de keuze verschilt per konvooi.
- **De speer haalt de schutters van het dak.** Kruisbogen zijn voor de speer goedkoop (twee worpen voor het alarm),
  voor de stokken moet er iemand naartoe rennen.
- **Schilden en zwepen liggen de stokken**, door het blok en de counter; 2x speer heeft het daar zwaar.
- **Hyena's en chasers zijn gelijk** voor iedereen; ze maken een konvooi vooral drukker.

## Volgende stap

De opdrachtgever kijkt de lijst na en stuurt bij. Daarna: de puzzels in het spel (een keuze in de lobby, of
willekeurig uit een band van niveaus met een knikkerzak, regel 16), de stop als veld in `level.karavaan`, en per puzzel
de leden als spawns met `kv`. Opnieuw meten: `python3 tools/karavaan_puzzel_sim.py --n 400` (een paar minuten).
