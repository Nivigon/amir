# Art-stijl en art-werkwijze

De vaste afspraken voor sprites, animaties en decor. Bronnen: `amir-art-workflow.md` (25-09-2026) en
`claude/animatie_richtlijnen.md` (24-10-2026) in het claude.ai-project, en de werkafspraken van Tom.
Waar die elkaar tegenspreken, geldt de nieuwste afspraak; wat verouderd is staat onderaan.

## De stijl

- Clean 2D cartoon: dikke zwarte outlines, platte kleuren, harde cel shading. De hyena zette de stijl voor vijanden.
- Stadsart heeft geen outline (02-11-2026: met outline vond Tom het lelijk).
- **De stijlsheet** (in het claude.ai-project) is de vaste referentie, met **Ishmul als maatstaf**. Elke biome houdt iets eigens,
  maar voelt als dezelfde wereld. De savanne is armer en verweerder dan de stad.
- Personages staan in driekwartaanzicht opzij en kijken in principe niet naar de speler.
- Een 3D-gevoel in 2D mag en is gewenst: een gedraaide rug naar de camera, bewegingen de diepte in.
- Nieuwe savannelevels: alleen de kleigrond (`savGrond`) en de nieuwe vegetatie (zie stap 1 in notities/levels.md).

## Grok Imagine

- De prompts zijn Engels. De details staan in de skills `grok-imagine-prompts` (personages, op magenta),
  `grok-environment-asset` (decor, op wit; achtergrondpanelen op magenta) en `amir-skin-aankleden` (een skin per frame).
  Die skills staan in het claude.ai-project, niet in de repo.
- Een nieuw personage gaat altijd met Amir en de bandiet als stijlreferentie mee. Ontwerp eenvoudig, met wat detail, niet overdreven.
- Wapens van elk personage worden vlak groen #00FF00 getekend, zodat het wapen in code te kiezen is. Controleer de hoofdmaat.
- Speeranimaties altijd in de Mkuki-skin (zie notities/personages.md). Controleer de outfit voor elke generatie.
- Claude maakt Grok-voorstellen zelf in Toms Chrome; Tom de prompt geven is alleen de terugvaloptie.
- Goedgekeurde beelden: haal het origineel zelf op, controleer het en zet het in `bron/`; Tom hoeft niets te downloaden (regel 18).
  Zet het goedgekeurde beeld ook in `notities/licentielog.md` (regel 21).
- Grote ontwerpresultaten één beeld per bestand tonen, niet verkleind op een contactblad.
- Eerst laten zien, dan pas de repo in (Tom, 14-12-2026): voorstellen (beelden, contactbladen, gifjes) eerst in de chat,
  en pas na Toms akkoord bronnen uploaden, committen of live zetten.
- Achteruit lopen lukt Grok niet: hij laat de figuur toch vooruit lopen. Vraag een rustige loop vooruit en speel de lus
  achterstevoren af (de bange kooiman, Test 109).
- Een gebaar dat Grok niet kent (fluiten op twee vingers) eerst als stilstaand beeld maken en daarna een clip van de
  idle naar die pose: in een clip werd het "ssst", een fluitje of twee handen voor de mond.
- Angst in het lijf, niet in het gezicht: "worried brows, mouth closed" gaf een cartoonesk gezicht. "The fear shows
  ONLY in his body language, his face stays hard and serious" hield de stijl.

**Voorwerpen in de stad die niet te echt zijn (27-12-2026, de spoelvaas van Kofara).** Geef als referentie uitsneden uit het spel zelf: Amir groot, een muur van dichtbij en
een voorwerp dat al goed is (de twee kruiken in de hof van Kofara). Niet de losse kruik uit `design/stad/voetdecor.png`, die is zelf te echt en dan wordt alles zo. Zinnen die
werkten: "same brush as the weathered tower wall", "NOT a photo, NOT a 3D render, and also NOT a flat vector cartoon", "no gloss, no fine horizontal throwing rings". Alleen
"tussen de muur en de jongen in" gaf een platte sticker. Keur altijd uitgezoomd, op 1920x1080: van dichtbij vertekent het, en wat klein is (een druiper, een touw) valt weg.

## Animaties

- Amir is een timing-combat game, geen hack-and-slash: een tell, ontwijken, dan slaan.
- Eerst de duur, dan de fps (12 tot 24, nooit hoger), dan het aantal frames. Timing met vasthouden, niet met extra frames.
- Richtgetallen: idle 12 tot 16 frames, lopen 8 tot 12, slag 10 tot 20, geraakt 6 tot 10, gewone dood rond 24.
- Elke set van één figuur op hetzelfde canvas met dezelfde grondlijn.
- De doodclip is schoon; snee, speer en bloed op het lijk komen uit de engine.
- Een open moment van een vijand beweegt altijd (regel 19).
- Een draai op de plek draait met echte stappen en lijfbeweging, nooit stijf als op een draaischijf.
- Kwaliteit: elk zichtbaar foutje (schokken, een outfit die verspringt) is niet goed genoeg. Beoordeel frame voor frame,
  op een echte screenshot van het spel en op spelschaal.
- Een tool om animaties te bekijken of af te stellen is altijd een kloon van de bestaande Animeer tool.

### Een aanval bouw je in vijf stukken (regel 23, Tom, 28-12-2026)

Grok geeft de beweging, niet de timing: elk beeld duurt in de clip even lang (rond 40 ms), en dan voelt een aanval traag en zonder klap.
Zet daarom bij elke nieuwe vijand de tijden zelf, meteen bij het inbouwen. Gemeten aan N'dondo (`NAN_TEMPO`, kruishaal en steek):

| stuk | wat je ziet | tijd | richtgetal |
| --- | --- | --- | --- |
| 1 aanloop | wapen naar achteren, hij hangt op het verste punt | het langst, rond 40% | 0,45 tot 0,7 s, waarvan 0,3 tot 0,55 s stil op een beeld |
| 2 versnelling | de eerste beelden van de haal | rond 5% | 2 of 3 beelden van 24 ms |
| 3 haal | het wapen gaat door het raakvlak, hij schiet zelf naar voren | rond 10% | 5 tot 7 beelden van 16 tot 20 ms |
| 4 klap | het eindpunt staat even stil | rond 10% | 1 beeld van 120 tot 150 ms |
| 5 herstel | terug naar de vechthouding | de rest | 35 tot 60 ms per beeld; hier is hij open |

- **Aanloop:** wissel de lengte uit een knikkerzak (drie waarden), anders leert de speler een vast ritme. Een zware aanval krijgt een langere aanloop dan een lichte.
- **Naar voren:** in de haal zelf, niet in de aanloop. Richtgetal 0,5 tot 0,65 Amir per haal, bovenop de reis uit de clip (`uitval`). Laat hem dan ook van verder weg
  beginnen, en stop hem vlak voor Amir. Wie op tijd achteruit loopt, moet nog steeds ontsnappen.
- **Altijd een doorstap** (Tom, 01-01-2027): bij een slag of stoot komt het been dat rechts staat (het achterste) naar links, in een stap en zonder tussenstapje, en het bovenlichaam draait mee.
  Keur het per been, op diepte: het been dat het dichtst bij ons is, moet dat in het eindbeeld nog zijn. Kleur daarvoor in Grok de pijp van dat been felblauw en begin de video midden in de stap,
  anders wisselt Grok de benen. Na de klap hoeft hij niet terug te stappen: het andere been kan ook doorstappen tot de vechthouding. Voorbeeld: Brinta: Test 3 (`stap` in `brinta2.json`).
- **Een tweede haal in dezelfde aanval** krijgt een korte eigen aanloop (60 tot 150 ms) en daarna weer stuk 2 tot en met 5.
- **Een worp** heeft dezelfde stukken; tot hij loslaat rond 0,9 s, anders is er te weinig tijd om te reageren.
- **Geluid:** de zwiep begint op stuk 2, de klap hoort bij stuk 4. Stof bij de voet die landt.
- **Beenritme:** rennen op het tempo van Amir bij dezelfde snelheid (rond 1,2 s voor twee passen). Trager ziet er suf uit.
- **Vraag het Grok al zo:** ruimte voor de uitval in beeld, een duidelijke aanloop met het wapen ver naar achteren, en een eindhouding. Snelheid vraag je niet.
- **Maat:** meet hoe hoog zijn kruin komt in de vechthouding, niet alleen rechtop, en leg zijn hoofd naast dat van Amir en Reinier.

## Nieuwe personages

- Vanaf het eerste startbeeld felle, duidelijk verschillende vlakke kleuren per zone, zodat een script
  (`tools/<naam>_kleur.py`) ze later omkleurt. Nooit magenta in het personage.
- Canvas met marge voor extra stukken (hoofddeksel, wapen, speer in het lijk), en uitbreidbare metadata per frame.
- Een variant is een map naast de basis (zoals `hyena_wit` naast `hyena`).

## Items (stijlvoorbeelden)

Vaste stijlvoorbeelden voor elk nieuw item in Grok (Tom, 20-12-2026), tenzij Tom iets anders zegt:

- `items/potions/hppotion.png`: de kalebas. Maatstaf voor eenvoud: duidelijke donkere lijn, warme kleur, weinig detail.
- `items/kivuli/sack_o_bones.png`: stof, bot en touw. Maatstaf voor hoeveel detail er mag zijn.
- `items/buit/kovu_icoon.png`: hout, leer, metaal en tand. Maatstaf voor wapens en dure materialen.

Geef ze samen mee op een wit vel met "use exactly their art style ... but do not copy their shapes". Geef bij een reeks
(zeldzaam, episch, legendarisch) iedere ronde opnieuw deze drie mee, niet het resultaat van de vorige ronde: anders schuift
de stijl per ronde verder weg (gebeurd bij de amuletten van Shani, 19-12-2026).

Elk nieuw item gaat door `tools/stijlcheck.py` (met `--plaat`, en `--reeks` bij een reeks) voordat Tom het ziet; zie
`notities/tools.md`. Promptregels die werken (tassen, 20-12-2026, Grok 7981c4b7-e3b6-4cd2-8d83-ffdad389b07f): "a clear thick
dark outline around every shape, calm flat painted areas ... a slightly stylised hand-painted game look, NOT realistic, no fur
or hair texture, no fine leather grain", "no metal buckles, no rings, no zippers", "strictly flat front view" en per item
een eigen hoofdkleur. Zonder die zinnen kwamen de tassen realistisch, schuin en allemaal hetzelfde bruin.

Wat de items gemeen hebben (analyse van alle 39 items, 20-12-2026): geschilderd, donkere contourlijn, warme aardse kleuren,
zachte schaduw, middelmatig detail, recht van voren, geen gloed tenzij het magisch is. Bewust anders en geen voorbeeld:
de upgrade-iconen van de winkel (`leven`, `pfmerk`, `pfwond`, `pfzweep`, `tas`: plat en fel, het zijn knoppen), en
uitschieters in stijl: de Bennu-veren (roze gloed, geen lijn), `bommer.png` (cartoonbom), `leeuw_medaillon.png` en
`briefje.png` (plat, grafisch).

## Technisch

- Chroma: magenta #FF00FF voor personages, wit voor decor, groen #00FF00 alleen voor losse items en wapens.
- Kansen in animaties en effecten gaan met een knikkerzak (regel 16).
- Welk script na welke asset: `notities/assets.md`.

## Verouderd in amir-art-workflow.md (project)

- "Amir-sprites blijven in `amir runc/amir_sprites/design/amir/`": de frames staan nu in `karakters/amir/`.
- "Strikt zijaanzicht": personages zijn nu driekwart opzij.
- "Tom genereert in Grok": Claude doet dat nu zelf in Chrome.
- De canvasmaten van panter, schorpioen en Amir in dat document zijn mogelijk niet meer actueel.

`amir-art-workflow.md` in het project verwijst sinds 13-12-2026 naar deze notitie; deze notitie is de bron.
