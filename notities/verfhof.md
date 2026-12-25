# De Verfhof (Dyers' Court) van The Dye Yard

**Status (25-12-2026): de beelden zijn klaar, de code nog niet.** Dit is de overdracht voor wie het testlevel bouwt. De Verfhof
is het verlengde van The Dye Yard: een binnenplaats met verfputten onder straatniveau, een straat die er als brug overheen
loopt, en op die straat de verftoren en een tempel. De kelder eronder komt later en hoort niet bij deze opdracht.

## De opdracht van Tom

- **Een testlevel waar je vrij kunt rondlopen en bewegen.** Toestemming gegeven op 25-12-2026 (regel 3). Een eigen level in de
  reeks `STAD_` (het volgende vrije nummer), geen vijanden, geen einde. The Dye Yard zelf (`PVP_LEVEL`, `MP_COOP_LEVEL`) blijft
  zoals hij is; aankoppelen komt later, als Tom het goed vindt.
- Zoals bij elk testlevel mag je hem daarna meteen als pull request openen en mergen (regel 6).
- Zo moet het eruitzien: `design/stad/verfhof/proef/hele_plaatje.jpg`. Van dichtbij: `trap_dichtbij.jpg`, `deur_dichtbij.jpg` en
  `luik_dichtbij.jpg`. In het licht van dag, avond en nacht: `dag_avond_nacht_in_level.jpg` (daar staat de hof als een plaat in
  het level, alleen om het licht te beoordelen).

## Wat er klaarstaat

Alles in `design/stad/verfhof/`, onverkleind, egaal belicht, op 324 px per Amir (de verftoren op 286, dus op 120%).

| map of bestand | wat |
| --- | --- |
| `plaatsing.json` | **de bron voor elke plek en maat**, in Amir, met de laag erbij |
| `verftoren.png`, `tempel.png` | de gebouwen op de brug, zonder aankleding |
| `tempeldeuren/` | drie deuren op hetzelfde kader (zon, legende, oog), elk met kozijn, bewegende delen en een losse gloed |
| `aankleding/` | verfdoeken, doekstok, droogrek (vol, leeg, losse doeken), tempelzon, vuurschaal, twee voetschaduwen |
| `brug/` | bogen, de tweede hof erachter (dag en nacht), straat, balken, borstwering, schaduw onder de brug |
| `hof/` | vloer, voorrand, muren, deurblok, deur (dicht, open, los blad), luikblok, luik, de twee trapwanden |
| `putten/` | rand (gewoon, met okervlekken), vijf kleuren verf op hetzelfde kader, schaduw |
| `proef/`, `bron/` | voorbeelden, Grok-bronnen, scripts en het kelderontwerp; die gaan niet mee offline |

Uit het spel zelf, dus niet nieuw: de huizen aan de rand, de verte, de gewone straat naast de hof, de ondergrond
(`design/stad/straat_onder.png`) en de vlammen (`design/fakkel/`).

## `plaatsing.json` lezen

- Alles in Amir. `x` loopt van links naar rechts, `y` is 0 aan de achterkant van de straat en omlaag is plus. `b` en `h` zijn de
  maat waarop je tekent. Het geheel is 18,4 Amir breed.
- Teken van lage naar hoge `laag`. **Amir en iedereen die loopt komen na laag 16 en voor laag 20**; laag 20 zijn de trapwanden.
- `herhaal`: een strook van `x` tot `tot`, stukken van `b` breed, om en om (`_a`, `_b`). Met `fase` begint het patroon daar en
  wordt het op `x` afgeknipt.
- `open` en `blad` bij de hofdeur, `nacht` bij de achterhof: andere platen voor dezelfde plek.
- De tempeldeur in de lijst is de zon. Tom kiest later, dus maak de soort een veld van het level (`zon`, `legende`, `oog`).
- `looplijn`: waar de voeten staan. De straat op 0,21, de hof op 2,148, en de linker trap als punten `[x, y]`. De rechter trap is
  het spiegelbeeld (`breedte - x`).

## De trap: geen treden, een muur ervoor

Besluit van Tom: je ziet geen treden. Een schuine zijmuur staat voor Amir, zijn voeten vallen erachter weg en zo lijkt het een trap.
Dat is hetzelfde als de stenen boogbrug van de Water Court: kijk naar `BOOG`, `boogPlats` en `boogTeken` (na Amir getekend, vanuit
`waterVoorTeken`; de looplijn als smalle opstapjes met `stap`, zodat je er zonder sprong over loopt; `opstapBij` en `keienTeken`
kennen de brug).

Verschil met de boogbrug: deze trap is steiler. De looplijn ligt daarom op de helling 0,17 Amir onder de bovenkant van de muur,
anders steekt de voorste voet erover. Bovenaan sluit hij aan op de straat, onderaan op de hof. Zo ziet dat eruit:
`proef/looplijn_trap.jpg`. Ook schaduw, stof en een speer die op de trap valt horen achter de trapwand.

## Voorstel voor de opbouw (vrij om het beter te doen)

- **De hofvloer is grondhoogte 0**, zodat vloer, water en vallen gewoon werken. De straat ligt dan 1,94 Amir hoger: links en
  rechts als terras tot aan de trap, en ertussen over de hof heen als dunne vloer (zoals een galerij of de looprand van de arena).
- **Breedtes schalen mee met het scherm, hoogtes staan in `CHAR_H`.** Reken de x uit `plaatsing.json` dus om zoals `stadPlats` dat
  doet, en opnieuw als het venster van maat verandert. Beeld en looplijn moeten uit dezelfde som komen.
- **Kiezen tussen straat en trap.** Ze liggen bij de trap over elkaar. Voorstel: gewoon doorlopen blijft op straat, omlaag bij de
  bovenste paal neemt de trap, en vanuit de hof loop je vanzelf de trap op. Van de brug springen met twee keer omlaag, zoals
  bij een galerij (`DOORVAL`). Laat Tom voelen of dit prettig is.
- **Camera:** in de hof moet de hele wand onder de brug in beeld zijn, op straat de toren zo ver mogelijk. Een vloeiende overgang
  op de trap, geen sprong (`camKlem`).
- **Putten:** alleen de voorste strook van de hof is looplijn; de putten zijn decor achter Amir. Er invallen kan niet.
- **Rand:** aan beide kanten een stuk gewone straat met een huis, en daar houdt het op.
- **Dag, avond en nacht:** `stad_dag`, `stad_avond` en `stad_nacht`, liefst te wisselen in het testlevel. 's Nachts
  `achterhof_nacht.png` (zonder zonneschaduw), vlammen in de vuurschalen met licht.
- **Mooi als het past:** de doeken en het droogrek bewegen in de wind, rimpels op de verf in de putten.

Deuren en het luik doen nog niets. Achter de middelste deur, de tempel en het luik komt later iets; de kelder heeft een eigen
overdracht in het project (`claude/verfhof_kelder_overdracht.md`). Een open stand van het luik wordt daar gemaakt.

## Controleren

1. Loop en ren alles af, met speer en met stokken: straat, beide trappen op en neer, de hof heen en terug, springen, rollen,
   bukken en een worp op de trap. Nergens een schok, een zwevende voet of een voet voor de trapwand.
2. Leg op 1920x1080 een schermbeeld naast de voorbeelden in `proef/`, bij dag, avond en nacht.
3. Geen 404 in de console en `slow` op nul (F9): dit zijn grote platen, dus laad ze lui en alleen in dit level.
4. Na het aansluiten: `gen-klein.py` (een map die daar niet in staat laadt gewoon groot), `gen-offline-manifest.py`,
   `levelcheck.py` en `docscheck.py`. Zet het testlevel in `notities/index.md` en `notities/episodes.md`.

## Besluiten van Tom over het beeld

- Straat: de gewone straat loopt gewoon door over de brug, geen eigen brugvloer. Diep genoeg voor alle animaties.
- Brug: een gemetselde brug met lage kantelen en balkkoppen. De houten galerij past hier niet.
- Pilaren: rond en van leem. Een houten kop werkt niet.
- Gebouwen, bogen en muren hebben de leem van de bestaande huizen (`design/stad/gevel.png`). Grok maakt leem te glad; komt er
  een stuk bij, leg er dan de leem van het spel overheen.
- Vijf putten op een rij: vier indigo, een oker. Rustig houden.
- Nog open: welke tempeldeur, en wat hem opent.
