# Karavaan-puzzels (lijst met cijfers, nog niet gebouwd)

(De konvooien voor vier spelers, 27-12-2026, staan niet hier maar in `HEIST.vier`: zie "Vier spelers en twee karren" in `notities/karavaan.md`.)

Op verzoek van de opdrachtgever (13-12-2026): The Caravan op Ishmul wordt een puzzel. Twee spelers liggen verdeeld over
de twee daken bij de brug (gevel 0 rechts, gevel 1 links), de kar stopt ergens op begaanbare straat, en per puzzel is
het konvooi anders: andere leden, aantallen en plekken. Eerst deze lijst, pas daarna bouwen. Geen goudaapje en geen
kooiman; bazen alleen na toestemming (regel 12). (Sinds 13-12-2026 mogen de kooiman en Reinier wel, in The Heist: zie het einde.)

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
| Huidige karavaan (2 harde schilden, 4 hyena's, 2 bandieten, 2 kruisbogen, 2 zakken) | 8.5 (16%) | 6.6 (53%) | 10.0 (1%) | **8.4** |

De 30 hieronder zijn gekozen uit 420 gegenereerde konvooien: een die de speer beter ligt, een die de stokken beter ligt
en een die voor iedereen ongeveer gelijk is, waar het kon met verschillende stops. Daarna is de worp van het dak eruit
gehaald (zie hierboven) en het blok ingekort tot 3 s, en zijn ze op hun nieuwe cijfer opnieuw over de niveaus verdeeld,
drie per niveau.

**Wat het model niet weet.** Het is geen speelrobot: het zegt iets over de volgorde en de afstanden, niet over het
precieze gevoel. Twee aannames wegen zwaar en moeten in het spel nagekeken worden:
- **Het stokblok.** Het model laat een tester 55% van de blokken halen (`blokF`; 60% toen het blok nog 4 s vol te
  houden was, sinds 13-12-2026 is `STOK.blokMax` 3 s). Daardoor liggen konvooien met veel schilden en zwepen de stokken
  veel beter dan de speer (Steel Front: 2x stok 98% winst, 2x speer 3%). Blokt een
  tester slechter, dan krimpt dat verschil.
- **Het schild tegen de speer.** Het model laat de speer per schildstand iets meer tijd kwijt zijn dan de stokken. Is
  de speer in het echt sneller door het schild, dan zakken 2b, 3c, 5a, 5c, 7a en 8a voor 2x speer.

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
| 1b | Lone Rider | brug (-2070) | onder gevel 1: bandiet | knock | 1.3 (100%) | 1.3 (100%) | 1.7 (99%) | **1.5** |
| 1c | Tail Watch | west (-2500) | steeg/savanne: 2x kruisboog, schild (makkelijk) | zwart | 2.2 (98%) | 2.4 (99%) | 3.3 (96%) | **2.6** |

### Niveau 2

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 2a | Pack Leader | west (-2500) | brug: 3x hyena, bandiet | - | 3.0 (98%) | 2.2 (99%) | 3.3 (95%) | **2.8** |
| 2b | Shield Line | brug (-2070) | onder gevel 0: 3x schild (makkelijk); brug: hyena | - | 3.1 (96%) | 1.4 (100%) | 5.2 (80%) | **3.2** |
| 2c | Two Chasers | brug (-2070) | onder gevel 0: schild (makkelijk); brug: chaser; steeg/savanne: chaser | knock | 3.6 (95%) | 1.8 (100%) | 5.3 (78%) | **3.6** |

### Niveau 3

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 3a | West Bank | ver west (-2950) | onder gevel 1: hyena; steeg/savanne: kruisboog, hyena, schild (moeilijk) | groen | 3.2 (95%) | 3.4 (96%) | 4.3 (87%) | **3.6** |
| 3b | Whip Point | west (-2500) | onder gevel 0: schild (moeilijk); brug: hyena, zweepman; onder gevel 1: kruisboog | zwart, knock | 4.1 (90%) | 3.0 (97%) | 5.6 (69%) | **4.2** |
| 3c | Iron Escort | brug (-2070) | onder gevel 0: schild (moeilijk), elite; onder gevel 1: chaser | knock, groen | 4.3 (87%) | 2.3 (98%) | 7.3 (38%) | **4.6** |

### Niveau 4

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 4a | Plaza Gate | oost (-1750) | onder gevel 0: schild (moeilijk); brug: 3x hyena; onder gevel 1: chaser | - | 4.8 (80%) | 3.8 (93%) | 5.5 (72%) | **4.7** |
| 4b | Shield Parade | oost (-1750) | plein: 2x schild (makkelijk); onder gevel 0: schild (makkelijk), hyena; brug: hyena | knock, groen | 5.0 (80%) | 4.1 (89%) | 5.7 (71%) | **4.9** |
| 4c | Elite Scout | ver west (-2950) | onder gevel 1: elite, hyena; steeg/savanne: hyena | zwart, groen | 5.0 (85%) | 4.7 (86%) | 6.0 (68%) | **5.2** |

### Niveau 5

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 5a | Hammer and Anvil | brug (-2070) | onder gevel 0: 2x schild (moeilijk), elite | knock | 5.9 (66%) | 2.4 (98%) | 7.6 (35%) | **5.3** |
| 5b | Long Whips | ver west (-2950) | brug: elite, zweepman; onder gevel 1: hyena; steeg/savanne: zweepman, kruisboog | - | 5.7 (70%) | 4.2 (91%) | 6.1 (67%) | **5.3** |
| 5c | Shield Sandwich | brug (-2070) | onder gevel 0: schild (makkelijk), schild (moeilijk); onder gevel 1: schild (moeilijk), 2x bandiet | zwart | 6.7 (53%) | 2.9 (97%) | 8.9 (10%) | **6.2** |

### Niveau 6

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 6a | Market Run | oost (-1750) | plein: zweepman; onder gevel 0: bandiet; brug: 3x hyena; onder gevel 1: 2x kruisboog | zwart | 6.2 (61%) | 5.4 (80%) | 7.0 (47%) | **6.2** |
| 6b | Steeg Ambush | west (-2500) | brug: schild (makkelijk), hyena; onder gevel 1: 2x hyena; steeg/savanne: kruisboog, elite | knock, groen | 6.1 (66%) | 6.2 (65%) | 7.5 (35%) | **6.6** |
| 6c | Whip Alley | ver west (-2950) | brug: bandiet, 2x zweepman; onder gevel 1: hyena; steeg/savanne: 2x hyena, 2x kruisboog | knock | 7.2 (40%) | 6.5 (60%) | 7.2 (47%) | **7.0** |

### Niveau 7

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 7a | Steel Front | brug (-2070) | onder gevel 0: zweepman, 2x schild (moeilijk), elite, schild (makkelijk) | knock | 8.7 (13%) | 2.7 (98%) | 9.6 (3%) | **7.0** |
| 7b | Bandit Ring | oost (-1750) | plein: bandiet; brug: 2x hyena, bandiet; onder gevel 1: elite | groen, zwart | 7.4 (44%) | 6.8 (56%) | 8.2 (20%) | **7.5** |
| 7c | Archer Nest | ver west (-2950) | brug: schild (makkelijk); onder gevel 1: hyena, bandiet; steeg/savanne: 3x kruisboog, bandiet | groen, zwart | 7.5 (37%) | 7.0 (51%) | 8.2 (24%) | **7.6** |

### Niveau 8

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 8a | The Wall | brug (-2070) | onder gevel 0: 2x schild (moeilijk), zweepman; brug: zweepman, bandiet; onder gevel 1: elite | groen | 8.7 (13%) | 4.7 (81%) | 9.5 (4%) | **7.6** |
| 8b | Full House | oost (-1750) | onder gevel 0: schild (moeilijk), zweepman; brug: 3x hyena; onder gevel 1: 2x kruisboog, bandiet | - | 7.3 (36%) | 7.4 (42%) | 8.3 (18%) | **7.7** |
| 8c | Swarm | oost (-1750) | onder gevel 0: 2x zweepman, chaser, hyena; brug: 2x hyena, bandiet, kruisboog; onder gevel 1: hyena, kruisboog | - | 8.5 (15%) | 7.9 (28%) | 8.9 (10%) | **8.4** |

### Niveau 9

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 9a | Iron Column | ver west (-2950) | brug: hyena, kruisboog, schild (moeilijk), 2x schild (makkelijk); steeg/savanne: 2x kruisboog, chaser | knock | 9.1 (8%) | 8.6 (15%) | 9.1 (7%) | **9.0** |
| 9b | Gauntlet | brug (-2070) | onder gevel 0: 2x schild (makkelijk), 2x zweepman; brug: bandiet, hyena; onder gevel 1: 2x bandiet, chaser, kruisboog | zwart | 9.5 (4%) | 7.7 (30%) | 10.0 (0%) | **9.1** |
| 9c | War Caravan | brug (-2070) | onder gevel 0: 2x schild (moeilijk), chaser, schild (makkelijk), bandiet; brug: elite, 3x hyena; onder gevel 1: 2x kruisboog | zwart, groen | 10.0 (0%) | 7.7 (34%) | 10.0 (0%) | **9.2** |

### Niveau 10

| | naam | stop | opbouw | zakken | speer+stok | 2x stok | 2x speer | gem |
|---|---|---|---|---|---|---|---|---|
| 10a | Long Escort | west (-2500) | onder gevel 0: zweepman, schild (makkelijk), bandiet; brug: 3x hyena, elite; onder gevel 1: hyena, zweepman; steeg/savanne: kruisboog | - | 9.5 (4%) | 8.7 (12%) | 9.9 (2%) | **9.4** |
| 10b | Arrow Storm | west (-2500) | onder gevel 0: elite, schild (makkelijk); brug: schild (makkelijk), zweepman; onder gevel 1: 2x hyena, kruisboog; steeg/savanne: bandiet, 3x kruisboog | - | 9.9 (2%) | 10.0 (1%) | 10.0 (0%) | **10.0** |
| 10c | No Mercy | ver west (-2950) | brug: schild (moeilijk), 2x bandiet, chaser, zweepman, schild (makkelijk); onder gevel 1: chaser, hyena, elite; steeg/savanne: bandiet | - | 10.0 (0%) | 10.0 (1%) | 10.0 (0%) | **10.0** |

## Beste opening per puzzel (volgens het model)

| | speer+stok | 2x stok | 2x speer |
|---|---|---|---|
| 1a | speer gevel 0, stokken gevel 1 | ieder een dak | ieder een dak |
| 1b | speer gevel 0, stokken gevel 1 | ieder een dak | samen op gevel 1 |
| 1c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 2a | speer gevel 1, stokken gevel 0 | ieder een dak | samen op gevel 0 |
| 2b | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 2c | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 3a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 3b | speer gevel 0, stokken gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 3c | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 4a | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 4b | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 4c | samen op gevel 1 | samen op gevel 1 | samen op gevel 1 |
| 5a | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 5b | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 5c | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 6a | samen op gevel 1 | ieder een dak | samen op gevel 1 |
| 6b | samen op gevel 1 | samen op gevel 1 | samen op gevel 0 |
| 6c | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 7a | samen op gevel 0 | samen op gevel 0 | samen op gevel 1 |
| 7b | speer gevel 1, stokken gevel 0 | ieder een dak | samen op gevel 0 |
| 7c | samen op gevel 0 | samen op gevel 0 | samen op gevel 0 |
| 8a | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 8b | samen op gevel 1 | ieder een dak | samen op gevel 1 |
| 8c | samen op gevel 1 | samen op gevel 0 | samen op gevel 1 |
| 9a | speer gevel 0, stokken gevel 1 | ieder een dak | samen op gevel 0 |
| 9b | samen op gevel 1 | samen op gevel 1 | ieder een dak |
| 9c | samen op gevel 1 | samen op gevel 0 | ieder een dak |
| 10a | speer gevel 0, stokken gevel 1 | samen op gevel 1 | ieder een dak |
| 10b | samen op gevel 1 | ieder een dak | samen op gevel 0 |
| 10c | speer gevel 0, stokken gevel 1 | samen op gevel 1 | ieder een dak |

## Wat opvalt

- **Samen op een dak wint in het model het vaakst** (69 van de 90 keer, vooral gevel 1, boven de staart met de schutters):
  samen sla je een lid twee keer zo snel neer en verdeel je de aanvallers. Splitsen wint alleen als het konvooi in twee
  delen ver uit elkaar staat (2a, 3b, 6a, 7b, 8b, 9a tot en met 10c; bij 1a en 1b maakt het niets uit). Het model kent geen uitlokken of omlopen; in het echt is splitsen
  misschien sterker dan dit. Voor de puzzel is dat juist goed: de keuze verschilt per konvooi.
- **Kruisbogen zijn voor iedereen werk.** Zonder worp van het dak moet er iemand naartoe; de speer heeft een worp na de
  landing, de stokken blokken de bouten van voren. Zodra omlaag gooien in Co-op komt, worden ze voor de speer goedkoop.
- **Schilden en zwepen liggen de stokken**, door het blok en de counter; 2x speer heeft het daar zwaar.
- **Hyena's en chasers zijn gelijk** voor iedereen; ze maken een konvooi vooral drukker.

## Volgende stap

De puzzels spelen in The Heist (`HEIST`, zie "The Heist" in `notities/karavaan.md`): ronde n is niveau min(n, 10), een
uit een knikkerzak (de dertig hierboven plus vier extra per niveau uit de pool, met hun cijfer als `c` in `HEIST.puzzels`, en sinds 13-12-2026 per niveau drie of vier met de kooiman, Reinier of kooitjes met schorpioenen uit `tools/heist_nieuw.py`). Verandert de lijst, zet hem dan ook in `HEIST.puzzels` (dezelfde velden). Opnieuw meten:
`python3 tools/karavaan_puzzel_sim.py --n 400` (een paar minuten). Alle konvooien van The Heist zelf, op de plekken waar het spel ze neerzet (de trekkers aan de dissel, de korte kar): `PYTHONHASHSEED=0 python3 tools/karavaan_puzzel_sim.py --heist --n 600` (`heist_puzzels`, `spel_plekken`; houd `KAR` en `TREK_ZONE` daar gelijk aan `KV.karren` en `KV.trekZone`). Zonder `PYTHONHASHSEED=0` geeft elke run net andere cijfers.

## Kooiman, Reinier en schorpioenen (13-12-2026)

Op verzoek mogen de kooiman (gewoon en duel), Reinier (vanaf niveau 6, als een van de opties van een niveau) en
schorpioenen uit kooitjes op de kar mee; het goudaapje niet. De simulatie kent ze (`VIJ`: `kooi`, `kooi_d`, `reinier`,
`scorp`; `kooitjes` in een puzzel, de schorpioenen vallen naast de kar). De kooiman is gemeten zoals Tom hem
gaat nerfen (13-12-2026): dood na een treffer, maar alleen kwetsbaar vlak nadat hij geslagen heeft, en je kunt niet
door hem heen (`muur`: wie langs hem moet, moet hem eerst hebben; over hem heen via een galerij kent het model niet);
de duel sneller en hij kaatst een worp terug. Verandert de kooiman nog flink, meet dan opnieuw. Verder uit het spel: Reinier 14 levens met dubbele
treffers in zijn open momenten (als 9 gerekend) en een kap van 2 levens; de schorpioen een treffer en een charge.

`PYTHONHASHSEED=0 python3 tools/heist_nieuw.py` maakt per soort 260 konvooien zoals de bestaande, meet ze snel (40
potjes), kiest per niveau de konvooien die het dichtst bij het midden van de band liggen, meet die met 600 potjes en
houdt wat binnen de band blijft. De band van een niveau loopt van het laagste cijfer van dat niveau tot het laagste van
het volgende (de zeventig). De uitvoer zijn regels voor `HEIST.puzzels`, met het cijfer erachter. Het duurde zo'n
twintig minuten op vier kernen.

