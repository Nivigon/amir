# De vuurspuwer

Een derde manier om Amir te spelen: een fakkel en een mond vol drank. **Een ruwe proef in de sandbox** (22-12-2026), om te
voelen of hij lekker speelt voordat er echte frames komen. Werknaam Mwenge, nog geen tribe, geen talents en niet in Multiplayer.

Aanzetten: Sandbox, tabblad Speer en spullen, de knop **Vuurspuwer** naast die van de stokken (`sbVuur`). De stokken gaan vanzelf mee aan
en uit, want de fakkel is de voorste stok met een getekende vlam op de punt. Code: de kop "de vuurspuwer", alles onder `VS`
en `vs...`. Proefrit: `node tools/vuurspuwer_test.js [map]`.

## Laatste stand van het ontwerp (gesprek van 22-12-2026, 's avonds)

Tom heeft de kit doorgesproken. **Hiervan is nog niets gebouwd**; de rest van deze notitie beschrijft de proef zoals hij nu
in de sandbox zit. Waar het botst, is dit de nieuwere richting.

**De rol van de kit:** tussen de speer (werpen) en de stokken in. Hij moet vooral vet voelen, met een eigen ritme zoals de twee
snelle slagen en de grondklap van de stokken, en de worp en Full Circle van de speer.

**De kern (idee van Tom):**

1. **Wegspringen en verkolen.** Hij springt naar achteren en spuwt op de grond, naar wie achter hem aan rent. De aarde
   verkoolt: wie erdoorheen loopt is trager en krijgt schade.
2. **Terugrollen door je eigen vuur** (of over de verkoolde grond). Dat laadt hem op. Van de losse ideeën koos Tom dit als
   het lekkerste.
3. **Een versterkte klap.** De eerstvolgende aanval na die rol is een keer extra sterk, mogelijk een zwaai van 360 graden om
   hem heen. Dat mag naast Full Circle bestaan: die verdien je met een blind strike of een lastig moment, deze door de rol.

**De knoppen:** F tikken is de fakkelslag, F kort vasthouden een gewone vuurspuw, F langer vasthouden een grotere walm.

**Drinken:** de drank vult altijd langzaam vanzelf bij, sneller als je even niets doet, en je kunt ook actief drinken om snel
bij te vullen.

### Verschil met de proef

| onderdeel | nu in de sandbox | nieuwe richting |
| --- | --- | --- |
| de backjump (in de lucht F) | een vuurmuur waar vijanden niet over komen | verkoolde grond die vertraagt en pijn doet |
| na de rol door vuur | 2 s sneller, en F is een volle Blast | een versterkte klap, mogelijk rondom |
| de fakkelslag | de slag van de stokken (een halve) | zie "Nog open" |
| vanzelf bijvullen | pas na 3 s zonder vuur en zonder vijand dichtbij | altijd langzaam, sneller als je niets doet |

### Naam en verhaal

- **Werknaam: Mwenge** (Swahili: brandende fakkel), van Tom voorlopig akkoord. Net als Mkuki (speer) genoemd naar het wapen, en
  hij roept de vraag op wie de fakkel heeft aangestoken. Het woord zit ook in Mwenge wa Uhuru, de vrijheidsfakkel van Tanzania,
  een nationaal symbool: geen grappen mee maken.
- **Afgevallen: Mwali.** Dat is een jong meisje (vlam is mwale) en de naam van een god in Zimbabwe die mensen nog vereren.
- **Het pratende vuur** (idee van Tom): een vuur zonder identiteit, dat tegen je praat maar niet zegt wie of wat het is.
  Zie "Het pantheon" in `notities/lore.md`.

### Ideeën buiten het vechten, en specialisaties (Tom, nog niet uitgewerkt)

- **Zwaaien met de fakkel:** een dier wacht dan soms even of kijkt even terug. Kan per dier anders zijn (voorstel van
  Claude: een hyena deinst terug, een leeuw wacht even en komt dan toch).
- **Licht:** de fakkel verlicht een donkere plek, zoals een bandietenhol.
- **Specialisaties als talent**, op enig moment voor elke stijl. Bij de vuurspuwer bijvoorbeeld intimidatie (het zwaaien hierboven);
  bij de speer meer rondom vechten (Full Circle) of juist meer werpen. Voor de speer staat een verwant idee in
  `notities/kit-ideeen.md` ("Een richting kiezen in de tribe-boom").

### Nog open (Tom kiest)

- **De fakkelslag:** het vuur is het echte wapen, de fakkel is de zwakkere. Tom twijfelt tussen snel met de kracht van een
  stok, en traag maar zwaar, als een mace. Voorstel van Claude: traag, met een terugslag die de vijand op middenafstand
  (of terug in het vuur) zet.
- **De fontein als grote klapper** (voorstel van Claude, Tom: "geen slecht idee"): een grote slok, kalebas omhoog, even
  kwetsbaar, dan een vlammenzuil recht omhoog die als een ring om hem heen neerkomt, naar beide kanten, op middenafstand.
  Vlak bij hem blijft het veilig. Nog geen knop of kosten.
- **Voorstellen van Claude waar Tom nog niet op antwoordde:** de rol door vuur vult ook wat drank bij, en de versterkte zwaai
  laat een ring van vuur op de grond achter.
- **Het spoor** (sprint en F: contact, drank of embers) is in dit gesprek niet gekozen en blijft zoals het is.

### Voor later, en afgevallen

- **Later, als legendarisch wapen of upgrade:** blauw, sterker vuur, voor wie de basis al beheerst.
- **Later, als upgrade:** een brandende vijand die in paniek rondrent en anderen aansteekt. Niet in de basis: Tom vindt het te
  gewoon, veel games doen het al.
- **Afgevallen:** de hittemeter (slaan op ritme vult een meter).

### Zo zou een gevecht lopen (voorbeeld, geen vaste volgorde)

Vier bandieten komen aan. Een paar korte spuwen. Ze zijn bijna bij hem: wegspringen en de grond verkolen. Ze lopen erin en
worden traag. Terugrollen door het vuur, een versterkte klap. Een slok nemen, en met de grote walm afmaken.

### Animaties die hieruit volgen

Tom wil nu animaties laten maken. Het vuur zelf tekent de engine, dus de frames hebben alleen de fakkel, de kalebas en het lijf nodig.

- **Vast genoeg om te maken:** staan en rennen met fakkel en kalebas, de vuurspuw (kort, en een langere houding voor de
  walm), wegspringen en omlaag spuwen, drinken uit de kalebas.
- **Eerst kiezen:** de fakkelslag (snel of zwaar), de versterkte klap (gewoon of 360 graden) en de fontein.

## Het idee
- De speer is afstand en precisie, de stokken zijn blijven staan en blokken, de vuurspuwer is **bewegen terwijl het vuur het
  werk doet**. Middenafstand is van hem; ver weg heeft hij niets.
- Alles met vuur zit op een knop (F of spatie): wat eruit komt hangt af van wat je doet.

## Besturing

| toets | actie | kost |
| --- | --- | --- |
| F tikken | de fakkelslag: de slag van de stokken (een halve), zonder slag 2 omdat die met de andere hand slaat | niets |
| F vasthouden en loslaten | de Blast: een stap erin, een kegel vuur, en een stukje terug | 1 slok, vol geladen (0,8 s) 2 |
| Shift rennen en F (vasthouden mag) | een spoor, drie versies om te vergelijken (knop **Spoor**, `sbVuurSpoor`): **contact** (standaard), plassen die vertragen en vlam vatten als een vijand erin stapt, **drank**, die je zelf aansteekt, of **embers**, die na 0,8 s vanzelf ploffen | 1 slok per 3 |
| in de lucht F | de backjump: het vuur blaast hem naar achteren, en laat een vuurmuur achter | 2 slokken |
| V door vuur | zelf in vlam: 2 s sneller, vlammen achter hem, en F is meteen een volle Blast (knop **Rol door vuur**) | niets |
| bukken en F | de lage slag van de stokken | niets |
| C vasthouden | drinken, kan lopend; een treffer onderbreekt het | vult 3 slokken in 0,8 s |

Laden kan alleen langzaam lopend (`laadLoop`). Rollen breekt het terugschuiven van de Blast af, niet het spuwen zelf.
Met te weinig drank komt er een rookpluimpje. Na 3 s zonder vuur en zonder vijand binnen 5 Amir drinkt hij vanzelf bij.

## Hoe het werkt
- **De maten** staan bovenin `VS`, in Amir en seconden. De Blast haalt 2,5 Amir en vol geladen 3,5: altijd korter dan de worp
  van de speer. Binnen 0,8 Amir doet hij de helft, voorbij 60% van het bereik een kwart meer.
- **Raken**: `vsKegel` kijkt welke vijanden het front van het vuur bereikt, `vsRaak` roept de gewone hit-functie van de soort
  aan (`islotRaak`) met `vsSchade` als schade (gelezen in `fcHalf`). Vuur gaat door de dekking van een bandiet en langs kooi
  en zweep. Alleen het schild van de schildbandiet houdt het tegen (als een pijl, zodat er geen executie start).
- **Branden** (`vsBrandt`): 3 tikken van een kwart, stapelt niet, en springt een keer over op wie de brandende vijand raakt.
  Een tik gaat rechtstreeks van zijn levens af, anders zette de hit-functie hem elke tik stil.
- **De vuurmuur** gebruikt het tegenhouden van de mierenmuur (`islotMuurWeer`, gedeeld met Jar o' Fire Ants): vijanden komen er
  niet over, wie erin staat brandt. Projectielen vliegen eroverheen.
- **Het spoor van drank** (`VS.plas`, `vsPlas...`): wie in een plas staat krijgt 45% van zijn tempo (via `mobTraagK`, dus lopen en
  slaan). Een plas ligt 9 s en brandt pas als iets hem aansteekt: de fakkelslag (gratis), een Blast of backjump, een
  brandende vijand of de vuurmuur. Het vuur loopt dan als een lont van plas naar plas; een spoor geeft een vijand een keer
  de klap en zet hem in brand. Wie later in het vuur stapt brandt ook. Amir zelf brandt er niet aan.
- **De contactdrank** is dezelfde plas met `contact`: 0,35 s na het gieten staat hij op scherp (rood, met vonkjes), en 0,28 s nadat
  een vijand erin stapt vat hij vlam, zodat hij er al in vastzit. Weglopen voor een achtervolger is dus de aanval. Zelf aansteken
  mag ook nog.
- **Zelf in vlam** (`VS.gloed`, `vsGloed...`): raakt hij in de rol een brandende plas, de vuurmuur of een brandende vijand, dan staat
  hij na de rol nog 2 s in vlam. F in die tijd is de volle Blast zonder laden en zonder drank, ook uit de sprint; F tijdens de rol
  breekt het laatste stuk van de rol af. Raakt die Blast iemand, dan is de rol meteen weer klaar, zodat hij door de brandende
  vijand kan rollen en opnieuw vlam vat. Over onaangestoken drank lopen steekt die aan. Het kost hem geen leven.
- **Embers** die door een Blast of backjump geraakt worden ploffen meteen en groter (`ember.groot`).
- **Het beeld**: deeltjes in vier lagen (donkere rand, rood, oranje, kern), zodat ze samen een cartoonvorm worden. `VS.punt` is
  de punt van de voorste stok per frame, uit `karakters/amir/stokken/bron/stokhoeken.json`. Stil staat hij in een blokframe
  (`vsPose`); `vsPoseSchuif` houdt zijn voeten onder zijn lijf.
- **Het geluid** is ruis door een filter (`vsKlank`), nog geen opname.

## Nog niet
- Bazen branden niet; Reinier krijgt van elke spuw een gewone treffer, de andere bazen alleen de fakkelslag.
- Een muur of huis tussen jou en de vijand houdt de spuw nog niet tegen.
- Eigen frames (een fakkel in plaats van twee stokken, bolle wangen, het drinken) en geluiden: pas als de kit goed voelt.
- Ideeën voor later: **Douse** (gebukt F vasthouden: nat spugen zonder vuur, daarna met de fakkel aansteken), **Fire Eater**
  (vuur ophappen, dan een Dragon Breath), upgrades op de kalebas (olie, peper, een vierde slok) en op de fakkel.
