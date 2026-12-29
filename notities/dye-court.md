# The Dye Court: het normbeeld en wat er nog bij komt (26-12-2026)

**Status: stap 1 tot en met 4 zijn gebouwd; stap 4 (The Dye Yard koppelen) gaat pas live na Toms akkoord op de beelden** (de hof met luifel, deuren, volk en achtergrond; links de straat van The Dye Yard tot in de savanne), zie `notities/verfhof.md`. Dit is
alles wat daarna met Tom is ontworpen: de aansluiting op The Dye Yard, de nieuwe achtergrond, de luifel en de kelder.
**Namen in het spel (Tom, 26-12-2026):** de map heet **Kofara, the Dye City**, de hof met de handelaren **The Dye Yard**. In deze notities heten ze nog zoals eerst: The Dye Yard is de straat (nu Kofara) en The Dye Court de hof (nu The Dye Yard). In de code en de mappen blijft het `verfhof`.

## De norm: zo moet het eruitzien

**Tom, 26-12-2026: zoals het op het beeld staat, zo wil hij het zien.** Het beeld is dus geen sfeerplaatje maar het doel.
Alles in `design/stad/verfhof/proef/dye_court/`:

| bestand | wat |
| --- | --- |
| `norm_hele_plaatje.jpg` | **de norm**, het hele level op een rij (200 px per Amir) |
| `norm_1` tot `norm_9` (`.jpg`) | hetzelfde beeld in stukken op spelgrootte, 1920 x 1080, van de savanne links tot de kelder |
| `norm_plaatsing.json` | elke plek van wat erbij komt, in Amir, met bij The Dye Yard het huis waar het bij hoort |
| `luifel_in_de_hof.jpg` | de luifel en de springroute |
| `hele_plaatje.jpg` | hetzelfde met de grens als stippellijn |
| `../kelder/` | de kelder van dichtbij, met `beweging.mp4` |

Zo werk je ermee:

- **Neem opbouw, plek, maat, kleur en volgorde van de lagen over.** Verzin geen eigen indeling, ook niet als iets makkelijker kan.
- **Vergelijk na elke stap.** Maak in het spel een beeld van dezelfde plek, zet het naast het normbeeld en noem zelf de verschillen voor Tom erom vraagt.
  Voor het hele plaatje: een extra breed venster met `view: 0.5` (`bron/scripts/dye_court/pano8.js` doet dat).
- **Kan iets niet zoals op het beeld, of speelt het slecht? Overleg eerst met Tom**, met een beeld van je alternatief.
- Mag anders zijn: Amir staat er alleen voor de maat, de zon en de wolken, en door de parallax verschuiven de achterste lagen als de camera beweegt.
  Bij stilstand in het midden van een plek moet het kloppen. Van de achtergrond moet de indeling herkenbaar gelijk zijn.
- De montage is niet in het spel gemaakt. Botsingen, sprongen, avond en nacht zijn dus niet getest.

**Bevraag Tom daarna pas** (de vragen onderaan), en bouw dan.

## Wat er al is en wat erbij komt

| onderdeel | nu in live | erbij of anders |
| --- | --- | --- |
| hof, brug, trappen, putten | Stad 24 | blijft |
| borstwering | loopt door tot aan de huizen | alleen waar achter de straat de diepte ligt: van x 0,91 tot 7,0 |
| achter de straat boven de bogen | huizen in de verte | open lucht met de overkant van de hof (hieronder) |
| huizen links en rechts van de hof | koopman, pilaren en meer | links geen huis vlak voor de brug, rechts een dichte stadspoort als einde |
| luifel met kistje in de hof | nee | nieuw |
| deuren en luik | doen niets | de middelste deur naar Duka, het luik (soms open) naar de kelder; de tempel is nog een vraag |
| opening onder in de verftoren | een donkere nis met droogrek | dichtgemaakt met leem, met een deur naar Bibi Shani; het droogrek in de nis vervalt |
| kelder | nee | nieuw, beelden in `design/stad/verfhof/kelder/` |
| The Dye Yard | eindigt bij de rechtergrens | grens die opengaat naar de hof, kooien, savanne links, andere achtergrond |

## Besluiten van Tom (25 en 26-12-2026)

- De hof zit aan The Dye Yard vast **zoals de Water Court aan Ishmul**: achter de rechtergrens, en je ziet hem pas als die opengaat.
  The Dye Yard behoudt zijn eigen opbouw. Iets aan dat level zelf veranderen mag, maar dat is een keuze van Tom.
- De stad is **middelgroot**: geen megastad als Ishmul, niet zo klein als het dorp van Ndarakwe. Ze heet Kofara.
- **Het paleis moet weg** uit de achtergrond, dat is van Ishmul. De achtergrond rustiger en diverser: niet een vlak bruin met steeds
  hetzelfde huis, wel luikjes, luifels en andere kozijnen die er al zijn.
- **Links is natuur**: de rand van de stad waar je binnenkomt, zoals bij Ishmul, en daar komen de beesten vandaan. Geen stadshuizen daar.
  De vloer loopt zacht over in de kleigrond van de savanne zoals die nu live is.
- **Rechts een grote en een kleine kooi, deels over elkaar**, beide met hun opening in The Dye Yard. Een deel zie je pas als de hof opengaat.
- **Geen gebouw boven de diepte** achter de bogen. Boven een dichte muur mag het wel (verftoren, tempel).
- De parapetten (borstwering) werken alleen waar de straat echt als brug leest.
- Een **extra laag van twee huizen** tussen de speelrij en de achtergrond, bijvoorbeeld de achterkant van een huis achter de kooien.
- In het eerste deel iets dat verraadt dat dit een ververijstad is.
- De rieten kramen blijven op hun plek in The Dye Yard.
- Een luifel (geen luifelkraam) die je kunt bespringen. Voorkeur: **frontaal in de hof, met een kratje ervoor**, zodat je vanuit het
  midden weer omhoog kunt.
- **Wie waar zit (26-12-2026):** Duka achter de middelste deur beneden in de hof. Kivuli en Jeradi eventueel in de kelder, als het luik open staat.
  Bibi Shani in de verftoren, **achter een deur in de opening onderin** (Tom koos de deur boven een open winkel). Daarachter komt haar kamer
  (`SHANI.huis.kamer`, zoals op Ishmul).
- De kelder zie je alleen als je erin bent. Je gaat erin door het luik. De trap heeft geen zichtbare treden. Wat beweegt en wat kleur
  heeft, komt uit code (vlammen, verfstralen, druppels). Links van het traliepaneel is een donkere hoek voor een zegel: "daar gaan we iets mee
  verstoppen".

## Maten

x en y in Amir, dezelfde assen als `design/stad/verfhof/plaatsing.json`: x 0 is de linkerkant van de hof, y 0 de achterkant van de straat,
omlaag is plus. **De volledige lijst staat in `norm_plaatsing.json`**; hieronder de uitleg. In het ontwerp ligt de rechtergrens van The Dye Yard op x -3,2 en de rechterkant van huis 0 op x -6,7.

### De hof

| stuk | plek | bestand |
| --- | --- | --- |
| luifel | x 10,00, y 0,856, 1,715 breed, 0,511 hoog; het springvlak 1,17 Amir boven de hofvloer; vier touwen van de hoeken naar de balkkoppen (y 0,50) | `aankleding/luifel_doek.webp` |
| kistje | midden x 9,13, bestaand `kistjes`, loopvlak 0,39 Amir | `design/stad/kooi/kistje.png` |
| droogpalen | x 1,15 (top y -2,40) en x 3,875 (top y -2,55, onder de brug door tot op de vloer van de achterhof); op straat eindigen ze achter de borstwering | `aankleding/droogpaal.webp` |
| waslijnen | paal, paal, verftoren (en verftoren, tempel), drie valere doeken per lijn | `aankleding/verfdoek_*.webp`, `design/stad/gordijn/` |
| deur van Bibi Shani | muurstuk x 7,757, y -1,354, 1,253 x 1,417, achter het houten kozijn en de schoren van de toren; de deur midden erin (x 8,383), 1,22 hoog, bruin als de andere deuren; drie kruidenbosjes, een zak en manden | `aankleding/toren_muurstuk.webp`; de rest bestaat (`design/deur/`, `design/shani/werkplek/spel/`, `design/stad/binnen/`). Beeld: `proef/dye_court/deur_van_shani.jpg` |
| stadspoort | een dichte pleinpoort rechts van de hof, zoals aan het eind van de Water Court, linkerkant ongeveer x 17,7 | bestaat |

De springroute: kistje, luifel, door de dunne brugvloer naar de straat (1,94 Amir boven de hof). Gerekend met een sprong van 0,83 Amir
(208 bij een lengte van 251). Getest, ook op een traag toestel (`tools/verfhof_test.js luifel`). De luifel hangt tegen de muur, Amir loopt er voorlangs. Hij kan veren zoals het
doek van de kraam (`STAD.kraam.doek`), en inzakken onder zijn voeten zoals de strakke luifel.

### De overkant van de hof

Achter de straat, van x 0,9 tot de verftoren (x 6,9), van voor naar achter: de borstwering, een strook van de achterwand van de hof (y -0,37 tot
achter de borstwering), een lichte rand grond, en daarop kleinere huizen met een boom, met hun voet op ongeveer y -0,48.
Voorbeeld: `bron/achtergrond/4_overkant_hof.webp`.

### The Dye Yard

- **Links:** `grondSoort` savanne tot vlak naast huis 2, met `savGrond` en een lange overloop (in de montage `GRONDSOORT.breed.savanne` 760, dat
  veld bestaat nog niet), de rotsreuzen als `achterBeeld`, en acacia, struik en gras. De stad in de verte houdt achter huis 2 op (`achterTot`).
- **Kooien** (`dierkooien`): eerst `laag` (hyena, deur links) met zijn midden 1,0 Amir links van de grens, daarna `hoog` (half doek, `f: 1`, deur
  links, hyena) met zijn midden 0,15 Amir links van de grens. Zo ligt de grote ervoor en hangt het doek voorbij de grens.
- **Hints van de ververij**, allemaal decor: een vaandel op een paal 0,6 Amir links van huis 2, een kuip oker (0,65 breed) voor huis 2, een kuip
  indigo (0,59 breed) en een droogrek in de steeg links van huis 0, wat verfvlekken op de straat, een waslijn hoog in elke steeg.
  `aankleding/kuip_oker.webp`, `kuip_indigo.webp`, `droogrek.webp`, `verfdoek_2.webp`. De doeken hangen deels voor de trappen.
- **De kramen:** huizen groeien mee met de schermhoogte (`stadGevelMaat`), kramen, voetdecor en wapenrek hebben een vaste x. De linker kraam staat
  daardoor op 864 hoog midden voor huis 2 en op 1080 hoog op de rand. Dat is nu al zo in live. In de nieuwe versie staat hij op elk scherm half links
  van de galerij (besluit van Tom, 26-12-2026, gaat voor het normbeeld); de kuip oker staat daarom rechts van de deur.

### De achtergrond

Voorbeeld en bron in `design/stad/verfhof/bron/achtergrond/`: zes lagen als beeld (10100 px breed op 200 px per Amir, x 0 van de hof op pixel 5330,
y 0 op pixel 1279) en `achtergrond.json` met de huizen per laag (soort, verdiepingen, kleur, ramen, doeken, geverfde plint).

- Drie lagen en een tussenlaag, een **vaste indeling** in plaats van de willekeurige rij: ver (daken, moskee, palmen), midden (nevel 0,46),
  voor (nevel 0,36, met stegen ertussen, een bogenmuur met een boom erachter), en de tussenlaag (nevel 0,15) achter de kooien.
- De lagen tonen de indeling zoals Tom hem wil, vanuit een camerastand. Neem die indeling over, maar bouw hem uit de losse gevels met per laag zijn eigen
  parallax; gebruik de beelden niet als een plaat.
- Let op: de achterrijen zoomen nu niet mee met `view`. De maten in `achtergrond.json` kloppen voor `view` 0,8.
- Niet bekeken bij avond en nacht. Dat moet nog, want The Dye Yard heeft die versies ook.

### De kelder

- Stukken in `design/stad/verfhof/kelder/` (webp; de png's in `bron/platen/kelder/`), 324 px per Amir. `kelder/plaatsing.json` geeft elke plek, laag,
  looplijn, fakkel, verfstraal en de lichtbundel. **Uitleg per stuk: `design/stad/verfhof/bron/kelder_LEESMIJ.md`.**
- `hof/kelderluik_open.webp` heeft hetzelfde kader als `kelderluik_dicht.webp`.
- Bestaat al: de traliedeur (`design/stad/kelder/binnen/deur/`), de fakkels, de kelderzaal (`notities/kelder.md`), kamers met diepte (`notities/kamers.md`).
- De kelder is x 1,05 tot 14,24, de looplijn op y 5,905, en hangt recht onder de hof. De koepels zitten onder de vijf putten.
- Ook niet bekeken bij nacht: dan is de lichtbundel uit of blauw.

## Voorstel voor de volgorde

Elke stap is los te testen, en het live level komt als laatste.

1. **Klaar (26-12-2026).** Stad 24 bijwerken: borstwering, overkant, droogpalen, luifel met kistje, stadspoort. Tom springt de route.
2. De achtergrond en de savanne in Stad 24, bij dag, avond en nacht. Stad 24 loopt daarvoor links door in een kopie van de straat van
   The Dye Yard, zonder vechten (Tom, 26-12-2026). Daar keurt hij ook de kooien en de hints, voordat het live level verandert.
3. **Klaar (26-12-2026).** De kelder achter het luik, in Stad 24 (`VKELDER`, zie `notities/verfhof.md`).
4. Pas na Toms akkoord: The Dye Yard koppelen met de grens en de kooien.

Bij het inbouwen: `python3 tools/gen-klein.py` en `python3 tools/gen-offline-manifest.py`, `tools/verfhof_test.js` uitbreiden.

## Ideeën van Tom (26-12-2026)

- **Eigen muziek (nog te maken).** The Dye Court krijgt een eigen muziekje, met net zo'n eigen moment als de scène met het amulet bij Bibi Shani. Nu speelt er de
  muziek van de Water Court (`wcMuz`); die is dus tijdelijk en moet vervangen worden.
- **Eigen stemmen voor de wachters (nog te maken).** De zinnen van nu noemen Ishmul of de Water Court, daarom zijn er hier een paar alleen tekst (`wcStem`).
- **Een eigen wachter.** Gebouwd is de kleur: Tom koos nummer 6 uit acht (`proef/dye_court/wacht_kleuren.jpg` en `wacht_kleuren_2.jpg`),
  indigo met meekraprood. `tools/wacht_kofara.py` maakt hem uit de beelden van Ishmul in `karakters/stadswacht_kofara/`; het spel kiest op
  `level.verfhof` (`wachtStadVan`). Nieuwe beelden van de wacht van Ishmul: dat script opnieuw draaien. Een eigen personage kan later nog.
- **De naam van de stad** is gekozen: Kofara, naar Kofar Mata, de oude verfputten in Kano.

## Vragen aan Tom

Een voor een stellen, met een voorstel erbij. **Hoe het eruitziet is geen vraag meer:** dat staat op het normbeeld (de luifel in de hof, de kooien, de
kuipen, het vaandel, de waslijnen, de zon op de tempeldeur, de teerpot). De luifel aan de verftoren uit een eerder idee vervalt. Dit gaat over hoe het werkt.

1. **Beantwoord (26-12-2026):** een veilige plek met handelaren, zonder vijanden.
2. Wie staat er nog meer: een wacht op de grens, volk? En hoe vaak staat het luik open voor Kivuli of Jeradi (knikkerzak)? Jeradi staat nu tijdelijk in de
   winkelkamer, tot deze hof er is; Shani wisselt nu per bezoek van plek.
3. Vervallen: er wordt niet gevochten, dus vijanden gebruiken de luifel niet.
4. **Beantwoord (26-12-2026):** de beesten van rechts komen uit de kooien, met hetzelfde spawntempo, en je mag op de kooien springen.
   Elk wild dier moet eruit kunnen komen (nu hyena, slang en schorpioen; `DKOOI.beest` kent alleen hyena en slang, dus de schorpioen
   komt erbij). Een lege kooi wordt binnen de ronde weer vol (in The Raid pas de volgende ronde, `raidKooienVol`). Is de hof open, dan
   blijven de deurtjes dicht. Links lopen de beesten het dorp in (sinds 29-12-2026 uit het rotshol). Het Duel (`PVP_LEVEL`) krijgt hetzelfde beeld,
   met dichte kooien. Nog te maken: hoe het vullen eruitziet (voorstel van Claude: een nieuw beest komt uit het donker achterin).
5. De rieten kramen: het normbeeld toont ze zoals op een scherm van 1080 hoog. Mogen ze vast aan het huis, zodat elk scherm dat laat zien? Voorstel: ja.
6. Wat opent de tempeldeur, en wat zit erachter? Mag eerst dicht blijven.
7. De kelder: wat opent het valhek, wat zit erachter en wat doet het zegel? Mag eerst dicht blijven.
8. Hoe heet de stad? Ideeën: Nilara, Nilamu, Tarangi, Rangwe (nila is Swahili voor indigo, rangi voor kleur). Niet gecheckt of ze al bestaan.
