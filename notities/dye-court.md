# The Dye Court: wat er nog bij komt (overdracht, 26-12-2026)

**Status: beelden klaar, code nog niet.** Stad 24 (de hof, de brug en de trappen) staat al in live, zie `notities/verfhof.md`. Dit is
alles wat daarna met Tom is ontworpen: de aansluiting op The Dye Yard, de nieuwe achtergrond, de luifel en de kelder.
De naam in het spel wordt **The Dye Court** (Tom, 25-12-2026). In de code en de mappen blijft het `verfhof`.

**Begin met de vragen onderaan.** Tom wil eerst bevraagd worden, daarna pas bouwen.

## Eerst kijken

| beeld | wat |
| --- | --- |
| `design/stad/verfhof/proef/dye_court/hele_plaatje.jpg` | alles op een rij; de stippellijn is de grens van The Dye Yard |
| `.../dye_court/vier_spelbeelden.jpg` | links, midden, de kooien bij een dichte en een open grens (nog zonder de luifel in de hof) |
| `.../dye_court/luifel_in_de_hof.jpg` | de luifel en de springroute |
| `.../dye_court/achtergrond_nu_en_nieuw.jpg` | de achtergrond nu en een eerdere versie van de nieuwe, op spelgrootte (de laatste staat in `vier_spelbeelden.jpg`) |
| `design/stad/verfhof/proef/kelder/` | de kelder: het hele plaatje, van dichtbij, open luik, open poort, `beweging.mp4` |

De beelden zijn montages: het echte spel met de nieuwe stukken erop geplakt. Er is niets van in de code.

## Wat er al is en wat erbij komt

| onderdeel | nu in live | erbij of anders |
| --- | --- | --- |
| hof, brug, trappen, putten | Stad 24 | blijft |
| borstwering | loopt door tot aan de huizen | alleen waar achter de straat de diepte ligt: van x 0,91 tot 7,0 |
| achter de straat boven de bogen | huizen in de verte | open lucht met de overkant van de hof (hieronder) |
| huizen links en rechts van de hof | koopman, pilaren en meer | links geen huis vlak voor de brug, rechts een dichte stadspoort als einde |
| luifel met kistje in de hof | nee | nieuw |
| deuren en luik | doen niets | luik open naar de kelder; de rest is een vraag |
| kelder | nee | nieuw, beelden in `design/stad/verfhof/kelder/` |
| The Dye Yard | eindigt bij de rechtergrens | grens die opengaat naar de hof, kooien, savanne links, andere achtergrond |

## Besluiten van Tom (25 en 26-12-2026)

- De hof zit aan The Dye Yard vast **zoals de Water Court aan Ishmul**: achter de rechtergrens, en je ziet hem pas als die opengaat.
  The Dye Yard behoudt zijn eigen opbouw. Iets aan dat level zelf veranderen mag, maar dat is een keuze van Tom.
- De stad is **middelgroot**: geen megastad als Ishmul, niet zo klein als het dorp van Ndarakwe. Ze krijgt nog een eigen naam.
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
- De kelder zie je alleen als je erin bent. Je gaat erin door het luik. De trap heeft geen zichtbare treden. Wat beweegt en wat kleur
  heeft, komt uit code (vlammen, verfstralen, druppels). Links van het traliepaneel is een donkere hoek voor een zegel: "daar gaan we iets mee
  verstoppen".

## Maten

x en y in Amir, dezelfde assen als `design/stad/verfhof/plaatsing.json`: x 0 is de linkerkant van de hof, y 0 de achterkant van de straat,
omlaag is plus. In het ontwerp ligt de rechtergrens van The Dye Yard op x -3,2 en de rechterkant van huis 0 op x -6,7.

### De hof

| stuk | plek | bestand |
| --- | --- | --- |
| luifel | x 10,00, y 0,856, 1,715 breed, 0,511 hoog; het springvlak 1,17 Amir boven de hofvloer; vier touwen van de hoeken naar de balkkoppen (y 0,50) | `aankleding/luifel_doek.webp` |
| kistje | midden x 9,13, bestaand `kistjes`, loopvlak 0,39 Amir | `design/stad/kooi/kistje.png` |
| droogpalen | x 1,15 (top y -2,40) en x 3,875 (top y -2,55, onder de brug door tot op de vloer van de achterhof) | `aankleding/droogpaal.webp` |
| waslijnen | paal, paal, verftoren (en verftoren, tempel), drie valere doeken per lijn | `aankleding/verfdoek_*.webp`, `design/stad/gordijn/` |
| stadspoort | een dichte pleinpoort rechts van de hof, zoals aan het eind van de Water Court, linkerkant ongeveer x 17,7 | bestaat |

De springroute: kistje, luifel, door de dunne brugvloer naar de straat (1,94 Amir boven de hof). Gerekend met een sprong van 0,83 Amir
(208 bij een lengte van 251). **Niet in het spel getest.** De luifel hangt tegen de muur, Amir loopt er voorlangs. Hij kan veren zoals het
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
  daardoor op 864 hoog midden voor huis 2 en op 1080 hoog op de rand. Dat is nu al zo in live.

### De achtergrond

Voorbeeld en bron in `design/stad/verfhof/bron/achtergrond/`: zes lagen als beeld (10100 px breed op 200 px per Amir, x 0 van de hof op pixel 5330,
y 0 op pixel 1279) en `achtergrond.json` met de huizen per laag (soort, verdiepingen, kleur, ramen, doeken, geverfde plint).

- Drie lagen en een tussenlaag, een **vaste indeling** in plaats van de willekeurige rij: ver (daken, moskee, palmen), midden (nevel 0,46),
  voor (nevel 0,36, met stegen ertussen, een bogenmuur met een boom erachter), en de tussenlaag (nevel 0,15) achter de kooien.
- De lagen zijn een voorbeeld van een camerastand. Bouw ze uit de losse gevels, elk met zijn eigen parallax; gebruik de beelden niet als een plaat.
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

1. Stad 24 bijwerken: borstwering, overkant, droogpalen, luifel met kistje, stadspoort. Tom springt de route.
2. De achtergrond en de savanne in Stad 24, bij dag, avond en nacht. Stad 24 loopt daarvoor links door in een kopie van de straat van
   The Dye Yard, zonder vechten (Tom, 26-12-2026). Daar keurt hij ook de kooien en de hints, voordat het live level verandert.
3. De kelder achter het luik, in Stad 24.
4. Pas na Toms akkoord: The Dye Yard koppelen met de grens en de kooien.

Bij het inbouwen: `python3 tools/gen-klein.py` en `python3 tools/gen-offline-manifest.py`, `tools/verfhof_test.js` uitbreiden.

## Vragen aan Tom

Een voor een stellen, met een voorstel erbij. Het voorstel hieronder komt van Claude en is **niet** door Tom bevestigd.

1. **Beantwoord (26-12-2026):** een veilige plek, met iedereen op een eigen plek (vraag 2).
2. **Beantwoord (26-12-2026):** Shani heeft een open winkeltje in de nis onder de verftoren (het beeld komt nog uit het
   Claude-project, tot dan tijdelijk met bestaande spullen); Duka zit achter de deur beneden in de hof; Kivuli en Jeradi zitten in de
   kelder als ze er zijn, en dan staat het luik open. Nog open: een wacht op de grens, en volk.
3. De luifel in de hof met het kistje: akkoord? En die aan de verftoren (een eerder idee) vervalt? Voorstel: ja.
4. Mogen vijanden de luifel gebruiken, als er ooit gevochten wordt? Voorstel: nee.
5. **Beantwoord (26-12-2026):** The Dye Yard wordt zoals op `hele_plaatje.jpg`, met alle hints.
6. **Beantwoord (26-12-2026):** de beesten van rechts komen uit de kooien, met hetzelfde spawntempo, en je mag op de kooien springen.
   Elk wild dier moet eruit kunnen komen (nu hyena, slang en schorpioen; `DKOOI.beest` kent alleen hyena en slang, dus de schorpioen
   komt erbij). Een lege kooi wordt binnen de ronde weer vol (in The Raid pas de volgende ronde, `raidKooienVol`). Is de hof open, dan
   blijven de deurtjes dicht. Links lopen de beesten vanuit de savanne het dorp in. Het Duel (`PVP_LEVEL`) krijgt hetzelfde beeld,
   met dichte kooien. Nog te maken: hoe het vullen eruitziet (voorstel van Claude: een nieuw beest komt uit het donker achterin).
7. De rieten kramen vast aan het huis, zodat ze op elk scherm gelijk staan? Zo ja: midden voor het huis of op de rand?
8. Welke tempeldeur (zon, legende of oog), en wat opent hem? In alle beelden staat de zon.
9. De kelder: wie mag erin en wanneer, wat opent het valhek, wat zit erachter en wat doet het zegel? Mag eerst dicht blijven.
10. De teerpot in de kelder: goed zo? Tom heeft er nog niets over gezegd.
11. Hoe heet de stad? Ideeën: Nilara, Nilamu, Tarangi, Rangwe (nila is Swahili voor indigo, rangi voor kleur). Niet gecheckt of ze al bestaan.
