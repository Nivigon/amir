# De Rubywarden, de robijn en Damu (plan, nog niet gebouwd)

Afgesproken met de opdrachtgever (03 tot 05-12-2026). Niets hiervan is gebouwd. Een elite-vijand (regel 12: geen baas,
wel pas bouwen na akkoord) en een speerwapen voor Mkuki, als tegenhanger van Kovu (de stok uit de bijl van de
veteraan). Alleen voor de speer: er komt geen wapen voor de stokspeler uit.

## Damu, the Last Breath (het wapen)

Een roodzwarte speer met een punt van geslepen robijn. Een effect bij weinig leven: je leert spelen onder de 50%.
Hoe lager je staat, hoe meer schade (of hoe groter de kans op een zware treffer). Geen levens terug: dat doet Ardhi
al, en Damu moet anders voelen (Ardhi houdt je op de been, Damu laat je harder terugslaan).

| trede | wanneer | voorstel |
| --- | --- | --- |
| slaapt | meer dan 50% over | gewone speer |
| ontwaakt | 50% of minder | iets meer schade of een kleine kans op een zware treffer |
| actief | 25% of minder | meer, en een geraakte vijand bloedt |
| full on | 10% of minder, en altijd op je laatste leven | het meest |

- Percentages tellen naar je eigen maximum, zodat hij ook met extra levens (Co-op) werkt. Met hele levens haal je 10%
  pas met meer dan tien, dus je laatste leven is altijd full on.
- Een kans gaat met een knikkerzak per trede (regel 16), die over de run of het potje blijft (`zakkenRunReset`).
- De rode gloed op de speer wordt per trede sterker.
- Open: de getallen per trede, en of het schade of kans wordt.

## De Rubywarden (de elite)

Een algemeen type, zoals de bijlveteraan (Reinier), geen personage. Een vrouw uit de bandietenclan: stevig als een
worstelaar, niet gespierd en niet dik. Bandietpalet (hoofddoek of tulband, leer, lappen stof in de clankleuren); de
robijnen en het rode licht zijn het enige felle aan haar. Eigen stem; teksten in het spel zeggen "she".

### Haar wapen: twee kleine schilden

- Een aan elke onderarm, in een eigen mooie vorm (geen kopie van iets bestaands), gedeukt brons of zwart ijzer met
  leren riemen en rode ingelegde lijnen. Los te animeren.
- Ze blokt ermee, slaat ermee en kan er een gooien.
- Genoeg treffers en een schild barst. Ze herstelt het met rood licht uit een robijn, maar die robijn dooft dan: haar
  schild terug of haar robijn houden.
- Zonder schilden is ze open (regel 19: ze kijkt naar haar lege onderarm en ademt zwaar).

### De robijnen

- Ze drukt robijnen in de grond, verspreid over het veld (een tell met haar vuist omhoog).
- Een brandende robijn kapot: een flink stuk van haar leven eraf. Een gedoofde (na een poosje): maar een beetje.
- Hoe lager haar leven, hoe feller ze gloeien en hoe krachtiger zij wordt: kapot slaan levert meer op, maar ze
  verdedigt ze woester (high risk, high reward, het gevoel van Damu).
- Een robijn die lang genoeg ongestoord brandt, geeft haar leven terug, met een grens per gevecht.

### Co-op en Survival

- Aggro zoals de veteraan (`REI.aggro`).
- Een speler houdt haar bezig, de ander gaat naar de robijnen; ze gooit een schild naar wie bij een robijn staat.
- Survival: een elite per keer, nooit samen met de veteraan; welke elite uit een knikkerzak; vanaf dezelfde ronde,
  in de lobby apart aan of uit.
- Netwerk volgens de afspraak van Co-op: de host beslist, de stand (robijnen, schilden, gloed) gaat naar iedereen.

### De drop

De laatste en grootste robijn.

## Van de robijn naar Damu

1. **De robijn** in je tas.
2. **Het briefje van Duka**: hij weet wie hem kan slijpen, maar niet wanneer die langskomt.
3. **De bloedweefster**: een oude vrouw, komt soms langs (dubbele knikkerzak, 2 op 6 per ronde), op een willekeurige
   plek, en blijft een ronde. Gemist: het briefje blijft in je tas. Geen Duka, geen Kivuli: een eigen figuur, plechtig.
4. **Het ritueel**: alleen een speerspeler met briefje en robijn spreekt haar aan. Je kiest een van je speren, die zijn
   eigen kracht verliest (keuze A, een offer). Ze breekt de punt eraf, legt een kring van rood poeder, zingt en zet de
   robijn erop. Zo'n 30 s.
5. **De hinderlaag**: het bloed lokt hyena's en slangen. Een vijand in de kring stopt het gezang tot hij weg is. Solo
   met minder vijanden.
6. **Klaar**: een laatste toon, de rode rook slaat neer, de speer is Damu. De host beslist, iedereen ziet de scene.

## Ontwerp in Grok

Basisbeeld: `enemies/rubywarden/bron/basis_bandiet.png` (de bandiet idle_00, iets breder en lager, 1050 px op
1400x1400 magenta). De prompt voor het Claude-project staat in `notities/rubywarden_grok.md`. Goedgekeurde beelden
gaan als origineel in `enemies/rubywarden/bron/` met de Grok-ID in de naam (regel 18).

## Open punten

- De getallen (Damu, haar levens, de robijnen).
- Art en stem van de Rubywarden en de bloedweefster.
