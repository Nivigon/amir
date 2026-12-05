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

### Hoe ze eruitziet

Gekozen ontwerp (05-12-2026, aangepast door de opdrachtgever): een bokshouding, beige hoofddoek met vlechten, donkerblauw
mouwloos bovenstuk met een hoge kraag, een leren riem schuin over de borst (zonder robijn, 05-12-2026), beige
broek, omwikkelde laarzen. De twee schilden zijn in het ontwerp fel groen (los te keyen en te vervangen).

### Hoe ze vecht: een bokser met schilden

- **Jab**: snelle korte stoot met het voorste schild, 1 leven, kleinste tell (schouder iets op).
- **Hoek**: brede zwaai met het achterste schild, slaat je opzij; bukken of rollen.
- **Klap**: beide schilden tegen elkaar voor haar borst, een schokgolf over de grond; springen. Tell: armen wijd.
- **Dekking**: van voren blokt ze alles. Wie te vaak in haar dekking slaat, wordt gevangen en weggeduwd (counter).
- **De robijnen zitten in haar schilden**, een in elk; die gloeien, flitsen als tell en dragen de spreuk.
- **Haar borst is de zwakke plek**: een treffer erop (alleen van voren, als haar dekking open is) telt
  dubbel. Je moet dus voor haar staan, waar ze het gevaarlijkst is.

### De brul

- Tell: ze zet zich schrap, haalt diep adem, de robijnen in haar schilden flitsen. Dan moet je weg.
- Raakt de brul je: je verliest even de controle en loopt van haar weg (bestuurd, zo'n 1,2 s, geen aanval). Ze maakt
  een korte dash en slaat je in je rug: je krijgt dus ook schade.
- Twee manieren om hem te ontwijken: veilig buiten bereik lopen, of de gok, een perfect getimede rol door de brul heen
  (je staat dan meteen voor haar). Na de brul staat ze even open, en raak je haar borst.
- Co-op: de brul raakt wie voor haar staat; de dash gaat naar een van hen.

### Niet te voorspellen (knikkerzakken, regel 16, zoals bij de veteraan)

- **Welke aanval**: uit een zak, jab, jab, jab, hoek, hoek, klap. Zonder terugleggen, dus geen lange reeks van hetzelfde.
- **Hoe lang de tell**: uit een zak, kort, midden of lang (zoals `REI` 0,12, 0,28 of 0,5 s).
- **Doorpakken**: na een aanval soms meteen een tweede (een combinatie, jab jab hoek), uit een zak: 2 op 6.
- **De brul**: niet op een vaste klok. Na elke aanval trekt ze uit een zak of het nu de brul is, en de zak vult zich
  pas weer als hij geweest is, dus er komt er altijd een, maar je weet niet wanneer.
- **De schijnbrul**: soms (een zak, 1 op 4 brullen) zet ze zich schrap en haalt ze adem, maar slaat ze een jab in
  plaats van te brullen. Wie te vroeg wegrent of rolt, staat dan naast haar. Ze laat het merken (een korte grijns, een
  andere houding van haar schouders), zodat een goed oog het leert lezen.
- **Haar antwoord op een treffer**: zoals de gok van de veteraan, uit een zak snel, midden of traag. Raak je haar en sla
  je nog eens, dan raakt haar snelle antwoord je.
- **De spreuk** (vanaf 50%): uit een eigen zak, zodat je niet kunt tellen wanneer de volgende komt.

### Speer of stokken

Bhubesi gaat de confrontatie aan, Mkuki speelt met afstand. Bhubesi is iets makkelijker (dichtbij is haar spel), Mkuki
moeilijker met de grootste beloning.

- **Bhubesi (stokken), in haar gezicht**: jab en hoek blokken met C, net op tijd de counter, en de stun zet haar dekking
  open voor een reeks op haar borst. Over de klap springen en met een grondklap op haar landen. Door de brul rollen en
  meteen een reeks op haar borst.
- **Mkuki (speer), op afstand**: zijn steek reikt verder dan haar jab, dus prikken op de rand van haar bereik en
  terugstappen voor de hoek. Bij de brul weglopen, omdraaien en de speer op haar borst gooien terwijl ze open staat: een
  worp op haar borst telt het zwaarst van alles. Daarna ligt zijn speer bij haar voeten (ophalen of verder met een
  reserve van zijn rug). Stof in de ogen laat haar dekking zakken. De rol door de brul kan ook, maar zijn steek erna is
  trager dan een stokreeks.
- **Co-op**: de stokspeler houdt haar dicht bezig en lokt de brul uit, de speerspeler gooit op het open moment.

### Vanaf 50%

- Rode gloed, sterker en sneller; haar borst telt dan driedubbel.
- Af en toe een korte spreuk: een gebaar naar een andere vijand in de buurt, en die krijgt een rood bonusleven (een
  rood vakje op zijn balk) en een kleine boost. Een tegelijk. Het gebaar is een tell: raak je haar erin, dan breekt het af.

### Vanaf 25%: de stofschraap

- Ze zakt laag en schraapt een schild over de grond terwijl ze op Amir af glijdt. Hoe langer ze schraapt, hoe meer stof
  ze opwerpt (met een maximum), hetzelfde stof als dat van Amir (`STOF`).
- In de stofwolk zie je haar slecht: alleen een vaag silhouet, en de twee robijnen in haar schilden die rood door het stof heen gloeien. Dat is
  haar zwakte: wie op het rode licht let, ziet waar ze is.
- Vanuit het stof valt ze aan met een aanval uit haar zak; de robijn van het schild waarmee ze slaat flitst net ervoor (de tell, het enige wat je ziet: ook welke kant).
- Hebberigheid kost: wie in de wolk blijft staan om haar te raken, krijgt het van alle kanten. Uit het stof rollen of
  springen is veilig.
- Mkuki: van buiten de wolk de speer op het rode licht gooien. Bhubesi: in de wolk blokken op de flits.
- Co-op: de wolk hangt over een stuk van het veld, voor iedereen erin. De host beslist, de wolk gaat mee in de stand.
- Afgevallen idee: een schild gooien als de schilden rood worden, en dan meteen een snelle charge. Kan later nog.

### De robijnen in de grond (geschrapt)

Eerst plantte ze robijnen in de grond. Dat valt weg; het bonusleven geeft ze nu met de spreuk.

### Open momenten (regel 19, ze beweegt altijd)

- Na de hoek en de klap: armen wijd, schouders losschudden.
- Na de brul: hijgend, de robijnen doven even.
- Na de spreuk: voorover, zwaar ademend.

### De drop

Een robijn uit haar schild.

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
