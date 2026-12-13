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
en houdt de beste. Omlaag gooien kan niet in Co-op (`worpOmlaag` zit alleen in Test 71), dus vanaf het dak raakt niemand iets. Na de
landing gooit de speerspeler een keer op een schutter of iets dat in een klap valt (half raak, want het alarm is al
gegeven, en 0,8 s bezig); zijn tweede speer houdt hij om mee te steken. De stokken landen met een grondklap. Per speler een vorm per potje, zodat een goede en een slechte ronde allebei voorkomen.

Het cijfer is half het winstpercentage (99% winst is 1, 2% winst is 10) en half hoeveel levens het team kwijtraakt,
zodat ook de makkelijke puzzels van elkaar te onderscheiden zijn. Geijkt op het konvooi dat nu in het spel staat:

| konvooi | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|
| Huidige karavaan (2 harde schilden, 4 hyena's, 2 bandieten, 2 kruisbogen, 2 zakken) | 8.6 (15%) | 6.6 (55%) | 10.0 (1%) | **8.4** |

De 30 hieronder zijn gekozen uit 420 gegenereerde konvooien: een die de speer beter ligt, een die de stokken beter ligt
en een die voor iedereen ongeveer gelijk is, waar het kon met verschillende stops. Daarna is de worp van het dak eruit
gehaald (zie hierboven) en zijn ze op hun nieuwe cijfer opnieuw over de niveaus verdeeld, drie per niveau.

**Wat het model niet weet.** Het is geen speelrobot: het zegt iets over de volgorde en de afstanden, niet over het
precieze gevoel. Twee aannames wegen zwaar en moeten in het spel nagekeken worden:
- **Het stokblok.** Het model laat een tester 60% van de blokken halen (`blokF`). Daardoor liggen konvooien met veel
  schilden en zwepen de stokken veel beter dan de speer (Steel Front: 2x stok 98% winst, 2x speer 2%). Blokt een
  tester slechter, dan krimpt dat verschil.
- **Het schild tegen de speer.** Het model laat de speer per schildstand iets meer tijd kwijt zijn dan de stokken. Is
  de speer in het echt sneller door het schild, dan zakken 2b, 4a, 5a, 5c, 6c en 8b voor 2x speer.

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
| 1a | Stray Dog | ver west (-2950) | onder gevel 1: hyena | knock | 1.0 (100%) | 1.0 (100%) | 1.3 (100%) | **1.1** |
| 1b | Lone Rider | brug (-2070) | onder gevel 1: bandiet | knock | 1.3 (100%) | 1.3 (100%) | 2.3 (100%) | **1.6** |
| 1c | Tail Watch | west (-2500) | steeg/savanne: 2x kruisboog, schild (makkelijk) | zwart | 2.0 (99%) | 2.3 (99%) | 3.3 (96%) | **2.5** |

### Niveau 2

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 2a | Pack Leader | west (-2500) | brug: 3x hyena, bandiet | - | 2.9 (98%) | 2.3 (98%) | 3.2 (95%) | **2.8** |
| 2b | Shield Line | brug (-2070) | onder gevel 0: 3x schild (makkelijk); brug: hyena | - | 3.2 (96%) | 1.4 (100%) | 5.0 (81%) | **3.2** |
| 2c | West Bank | ver west (-2950) | onder gevel 1: hyena; steeg/savanne: kruisboog, hyena, schild (moeilijk) | groen | 2.7 (97%) | 3.1 (97%) | 4.4 (86%) | **3.4** |

### Niveau 3

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 3a | Two Chasers | brug (-2070) | onder gevel 0: schild (makkelijk); brug: chaser; steeg/savanne: chaser | knock | 3.7 (93%) | 1.7 (100%) | 5.2 (76%) | **3.5** |
| 3b | Whip Point | west (-2500) | onder gevel 0: schild (moeilijk); brug: hyena, zweepman; onder gevel 1: kruisboog | zwart, knock | 4.0 (91%) | 2.8 (97%) | 5.8 (70%) | **4.2** |
| 3c | Plaza Gate | oost (-1750) | onder gevel 0: schild (moeilijk); brug: 3x hyena; onder gevel 1: chaser | - | 4.8 (81%) | 3.3 (96%) | 5.2 (79%) | **4.5** |

### Niveau 4

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 4a | Iron Escort | brug (-2070) | onder gevel 0: schild (moeilijk), elite; onder gevel 1: chaser | knock, groen | 4.6 (84%) | 2.1 (98%) | 7.2 (39%) | **4.6** |
| 4b | Shield Parade | oost (-1750) | plein: 2x schild (makkelijk); onder gevel 0: schild (makkelijk), hyena; brug: hyena | knock, groen | 4.9 (81%) | 4.2 (88%) | 5.8 (66%) | **5.0** |
| 4c | Long Whips | ver west (-2950) | brug: elite, zweepman; onder gevel 1: hyena; steeg/savanne: zweepman, kruisboog | - | 5.4 (74%) | 4.0 (93%) | 6.0 (69%) | **5.1** |

### Niveau 5

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 5a | Hammer and Anvil | brug (-2070) | onder gevel 0: 2x schild (moeilijk), elite | knock | 6.1 (63%) | 1.9 (99%) | 7.5 (36%) | **5.2** |
| 5b | Elite Scout | ver west (-2950) | onder gevel 1: elite, hyena; steeg/savanne: hyena | zwart, groen | 5.0 (85%) | 5.1 (79%) | 5.9 (66%) | **5.3** |
| 5c | Shield Sandwich | brug (-2070) | onder gevel 0: schild (makkelijk), schild (moeilijk); onder gevel 1: schild (moeilijk), 2x bandiet | zwart | 6.3 (60%) | 2.9 (97%) | 8.8 (12%) | **6.0** |

### Niveau 6

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 6a | Market Run | oost (-1750) | plein: zweepman; onder gevel 0: bandiet; brug: 3x hyena; onder gevel 1: 2x kruisboog | zwart | 6.1 (62%) | 5.3 (81%) | 7.0 (46%) | **6.2** |
| 6b | Steeg Ambush | west (-2500) | brug: schild (makkelijk), hyena; onder gevel 1: 2x hyena; steeg/savanne: kruisboog, elite | knock, groen | 5.7 (75%) | 6.2 (64%) | 7.4 (38%) | **6.4** |
| 6c | Steel Front | brug (-2070) | onder gevel 0: zweepman, 2x schild (moeilijk), elite, schild (makkelijk) | knock | 8.8 (12%) | 2.4 (98%) | 9.5 (4%) | **6.9** |

### Niveau 7

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 7a | Whip Alley | ver west (-2950) | brug: bandiet, 2x zweepman; onder gevel 1: hyena; steeg/savanne: 2x hyena, 2x kruisboog | knock | 7.1 (42%) | 6.4 (62%) | 7.5 (38%) | **7.0** |
| 7b | Archer Nest | ver west (-2950) | brug: schild (makkelijk); onder gevel 1: hyena, bandiet; steeg/savanne: 3x kruisboog, bandiet | groen, zwart | 7.3 (41%) | 7.0 (52%) | 8.1 (26%) | **7.5** |
| 7c | Bandit Ring | oost (-1750) | plein: bandiet; brug: 2x hyena, bandiet; onder gevel 1: elite | groen, zwart | 7.2 (47%) | 6.8 (56%) | 8.4 (21%) | **7.5** |

### Niveau 8

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 8a | Full House | oost (-1750) | onder gevel 0: schild (moeilijk), zweepman; brug: 3x hyena; onder gevel 1: 2x kruisboog, bandiet | - | 7.5 (35%) | 7.3 (42%) | 7.8 (27%) | **7.5** |
| 8b | The Wall | brug (-2070) | onder gevel 0: 2x schild (moeilijk), zweepman; brug: zweepman, bandiet; onder gevel 1: elite | groen | 8.6 (15%) | 4.6 (83%) | 9.6 (3%) | **7.6** |
| 8c | Swarm | oost (-1750) | onder gevel 0: 2x zweepman, chaser, hyena; brug: 2x hyena, bandiet, kruisboog; onder gevel 1: hyena, kruisboog | - | 8.2 (20%) | 8.1 (26%) | 8.9 (10%) | **8.4** |

### Niveau 9

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 9a | Iron Column | ver west (-2950) | brug: hyena, kruisboog, schild (moeilijk), 2x schild (makkelijk); steeg/savanne: 2x kruisboog, chaser | knock | 8.7 (13%) | 8.7 (15%) | 9.1 (8%) | **8.8** |
| 9b | Gauntlet | brug (-2070) | onder gevel 0: 2x schild (makkelijk), 2x zweepman; brug: bandiet, hyena; onder gevel 1: 2x bandiet, chaser, kruisboog | zwart | 9.2 (7%) | 7.4 (35%) | 10.0 (0%) | **8.9** |
| 9c | War Caravan | brug (-2070) | onder gevel 0: 2x schild (moeilijk), chaser, schild (makkelijk), bandiet; brug: elite, 3x hyena; onder gevel 1: 2x kruisboog | zwart, groen | 10.0 (1%) | 7.5 (38%) | 10.0 (0%) | **9.2** |

### Niveau 10

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 10a | Long Escort | west (-2500) | onder gevel 0: zweepman, schild (makkelijk), bandiet; brug: 3x hyena, elite; onder gevel 1: hyena, zweepman; steeg/savanne: kruisboog | - | 9.6 (3%) | 8.8 (10%) | 9.9 (2%) | **9.5** |
| 10b | No Mercy | ver west (-2950) | brug: schild (moeilijk), 2x bandiet, chaser, zweepman, schild (makkelijk); onder gevel 1: chaser, hyena, elite; steeg/savanne: bandiet | - | 10.0 (0%) | 9.8 (3%) | 10.0 (0%) | **9.9** |
| 10c | Arrow Storm | west (-2500) | onder gevel 0: elite, schild (makkelijk); brug: schild (makkelijk), zweepman; onder gevel 1: 2x hyena, kruisboog; steeg/savanne: bandiet, 3x kruisboog | - | 10.0 (2%) | 9.9 (2%) | 10.0 (1%) | **10.0** |

## Beste opening per puzzel (volgens het model)

| | speer+stok | 2x stok | 2x speer |
|---|---|---|---|
| 1a | speer gevel 0, stokken gevel 1 | ieder een dak | ieder een dak |
| 1b | speer gevel 0, stokken gevel 1 | ieder een dak | ieder een dak |
| 1c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 2a | speer gevel 1, stokken gevel 0 | ieder een dak | samen op gevel 0 |
| 2b | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 2c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 3a | samen op gevel 1 | samen op gevel 0 | samen op gevel 0 |
| 3b | speer gevel 0, stokken gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 3c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 4a | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 4b | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 4c | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 5a | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 5b | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 5c | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 6a | samen op gevel 1 | ieder een dak | samen op gevel 1 |
| 6b | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 6c | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 7a | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 7b | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 7c | speer gevel 1, stokken gevel 0 | ieder een dak | ieder een dak |
| 8a | samen op gevel 1 | ieder een dak | samen op gevel 1 |
| 8b | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 8c | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 9a | speer gevel 0, stokken gevel 1 | ieder een dak | samen op gevel 0 |
| 9b | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 9c | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 10a | speer gevel 0, stokken gevel 1 | samen op gevel 1 | ieder een dak |
| 10b | speer gevel 0, stokken gevel 1 | samen op gevel 1 | ieder een dak |
| 10c | samen op gevel 1 | ieder een dak | samen op gevel 0 |

## Wat opvalt

- **Samen op een dak wint in het model het vaakst** (69 van de 90 keer, vooral gevel 1, boven de staart met de schutters):
  samen sla je een lid twee keer zo snel neer en verdeel je de aanvallers. Splitsen wint alleen als het konvooi in twee
  delen ver uit elkaar staat (2a, 3b, 6a, 7c, 8a, 9a, 10a tot en met 10c; bij 1a en 1b maakt het niets uit). Het model kent geen uitlokken of omlopen; in het echt is splitsen
  misschien sterker dan dit. Voor de puzzel is dat juist goed: de keuze verschilt per konvooi.
- **Kruisbogen zijn voor iedereen werk.** Zonder worp van het dak moet er iemand naartoe; de speer heeft een worp na de
  landing, de stokken blokken de bouten van voren. Zodra omlaag gooien in Co-op komt, worden ze voor de speer goedkoop.
- **Schilden en zwepen liggen de stokken**, door het blok en de counter; 2x speer heeft het daar zwaar.
- **Hyena's en chasers zijn gelijk** voor iedereen; ze maken een konvooi vooral drukker.

## Volgende stap

De opdrachtgever kijkt de lijst na en stuurt bij. Daarna: de puzzels in het spel (een keuze in de lobby, of
willekeurig uit een band van niveaus met een knikkerzak, regel 16), de stop als veld in `level.karavaan`, en per puzzel
de leden als spawns met `kv`. Opnieuw meten: `python3 tools/karavaan_puzzel_sim.py --n 400` (een paar minuten).
