# De Getekende, de scherf en Damu (plan, nog niet gebouwd)

Afgesproken met de opdrachtgever (03-12-2026). Niets hiervan is gebouwd. Een elite-vijand (regel 12: geen baas, wel
pas bouwen na akkoord) en een speerwapen voor Mkuki, als tegenhanger van Kovu (de stok uit de bijl van de veteraan).
Alleen voor de speer: er komt geen wapen voor de stokspeler uit.

## Damu, the Last Breath (het wapen)

Een roodzwarte speer, gemaakt voor een krijger die al opgegeven is. Hij werkt naar het deel van je levens dat
over is, zodat hij ook met extra levens (Co-op, tot zes) iets doet (04-12-2026):

| trede | wanneer | aanval herstelt | leven terug: steek / worp | bloeden |
| --- | --- | --- | --- | --- |
| slaapt | meer dan 50% over | gewoon | geen | nee |
| ontwaakt | 50% of minder | 10% korter | 1 op 14 / 1 op 6 | nee |
| actief | 25% of minder | 18% korter | 1 op 10 / 2 op 9 | ja |
| full on | 10% of minder, en altijd op je laatste leven | 25% korter | 1 op 8 / 2 op 6 | ja |

- Je laatste leven is altijd full on: met hele levens haal je 10% anders pas met meer dan tien levens. Uitgerekend:
  met 3 levens slaapt hij op 2 en is hij full on op 1; met 5 ontwaakt hij op 2 (40%); met 8 ontwaakt hij op 4, is hij
  actief op 2 en full on op 1.
- **Worp** (riskant, zwaar): vanaf actief spant hij sneller (meteen volle kracht); bloeden: een geraakte vijand
  verliest 2 s later nog een halve treffer.
- Een zak per trede en per soort kill (regel 16), die over de run of het potje blijft (`zakkenRunReset`).
- **Rem**: een leven terug zet hem een trede lager, met 3 s nagloed bij elke stap omlaag. Kalebassen werken gewoon;
  bewust laag blijven mag. Ardhi en Damu hebben elk hun eigen zak.
- Getekend: de rode gloed op de speer wordt per trede sterker.
- **Co-op**: neer en gerevived, dan sta je op met je levens en slaapt Damu tot je weer op je laatste leven staat.
- Getallen zijn een eerste voorstel.

## De Getekende (de elite)

Een algemeen type, zoals de bijlveteraan (Reinier), geen personage: een worstelaarster uit een stam die elke overleefde
wond laat tekenen. Stevig als een worstelaar, niet gespierd en niet dik. Praktische uitrusting, littekens zichtbaar.
Eigen stem (grunts, strijdkreet, hijgen); teksten in het spel zeggen "she". Kijk na of `SFX_RUST` en `SFX_RAAK` een
zin hebben die alleen over een man gaat. 16 levens met de health-balk; de littekens gloeien roder per verloren leven.

**Open: haar wapen.** Geen speer. Laatste voorstel: een houten strijdhamer met een bloedsteen erin; de scherf van die
steen is de drop.

### Het gevecht: afstand is de puzzel

| aanval | wanneer | Mkuki | Bhubesi |
| --- | --- | --- | --- |
| Greep, heupworp (2 levens, even versuft) | dichtbij | wegrollen | wegrollen; het blok helpt niet |
| Schoudercharge, duwt ver terug | ver weg | erover springen | erover springen, grondklap achter haar is een venster |
| Slag (traag, zwaar) | midden | ontwijken | blokken, net op tijd de counter |

- Keuze uit een knikkerzak, maar gestuurd door de afstand tot Amir.
- Een treffer is een gok, zoals bij de veteraan: haar antwoord uit een zak (snel, midden, traag).
- Vanaf 10 levens vangt ze aanvallen van voren op haar armbanden: een steek, of met de stokken een reeks na twee klappen
  (ze duwt je weg). Om haar heen, gooien, of laag.
- De lage zwaai haalt haar onderuit: op een knie, het beste venster.

### De laatste fase (4 levens of minder)

- Ze werpt haar wapen twee keer: een stun, geen leven kwijt, maar zij geneest per treffer.
- Duidelijke tell (brul, de littekens flitsen); alleen een perfect getimede rol (Mkuki) of blok (Bhubesi) ontwijkt, en
  dan geneest ze niet.
- Daarna rent of rolt ze naar haar wapen. Jij kiest: rennen en haar raken (raak je haar voor ze het pakt, dan geneest die
  worp niet) of rollen en afstand houden.
- Genezen tot boven 4 levens dooft de fase (zoals de rem van Damu); hooguit 6 levens per gevecht, daarna blijven de
  littekens dof.

### Open momenten (regel 19, ze beweegt altijd)

- Na een gemiste greep: voorover struikelen, op haar knieen hijgen.
- Na de charge: doorglijden, duizelig haar hoofd schudden.
- Onderuitgehaald: op een knie, steunend, zwaar ademend.

### Co-op en Survival

- Aggro zoals de veteraan (`REI.aggro`), met het rode streepje bij een wissel.
- Gegrepen: ze houdt 1,5 s vast; een treffer van een teamgenoot bevrijdt zonder schade, ze laat los en wankelt. Een
  bandiet slaat niet op wie zij vasthoudt.
- Twee klappen in haar rug: ze draait om met een greep naar achteren.
- De charge raakt iedereen in haar baan.
- Laatste fase: worp 1 naar haar aggro-doel, worp 2 naar de volgende. Een teamgenoot die niet gestund is kan haar
  onderweg raken of haar wapen oprapen (dan geneest die worp niet en krijgt hij haar aggro).
- Survival: een elite per keer, nooit samen met de veteraan; welke elite uit een knikkerzak; vanaf dezelfde ronde als de
  veteraan, in de lobby apart aan of uit. Waarde voorstel: 160 punten, 15 goud per persoon.
- Netwerk volgens de afspraak van Co-op: de host beslist (greep, bevrijden, aggro, genezen), de stand gaat naar iedereen.

## Van de scherf naar Damu

1. **De scherf**: de drop van de Getekende, in je tas.
2. **Het briefje van Duka**: Duka weet wie hem kan maken, maar niet wanneer die langskomt.
3. **De bloedweefster**: een oude vrouw met dezelfde littekens als de Getekende. Ze komt soms langs (dubbele knikkerzak,
   2 op 6 per ronde, regel 16), op een willekeurige plek, en blijft een ronde. Gemist: het briefje blijft in je tas. Geen
   Duka, geen Kivuli: een eigen figuur, plechtig in plaats van grappig.
4. **Het ritueel**: alleen een speerspeler met briefje en scherf spreekt haar aan. Je kiest een van je speren (keuze A:
   die speer verliest zijn eigen kracht, een offer). Ze breekt de punt eraf, legt een kring van rood poeder, zingt en zet
   de scherf erop. Zo'n 30 s.
5. **De hinderlaag**: het bloed lokt hyena's en slangen (misschien een bandiet op het gezang). Een vijand in de kring
   stopt het gezang tot hij weg is. Solo met minder vijanden.
6. **Klaar**: een laatste toon, de rode rook slaat neer, de speer is Damu. De host beslist, iedereen ziet de scene.

## Open punten

- Het wapen van de Getekende (voorstel: strijdhamer met bloedsteen).
- Alle getallen.
- Art (Grok) en stem van de Getekende en de bloedweefster.
