# Plan: Torch (de vuurspuwer) verder

Het geheugen tussen chats: waar we staan, wat Tom wil en wat nog open is. Een nieuwe chat leest dit eerst en gaat dan verder.
Hoe de kit werkt staat in `notities/vuurspuwer-kit.md`, vaste besluiten in `notities/besluiten.md`. Bijgewerkt: 25-12-2026.

**Gevraagd** is wat Tom in de chat typte. **Besproken** kwam uit een gesprek en is nog niet door hem bevestigd: niet bouwen zonder
het hem te vragen. Getallen zijn voorstellen, tenzij er staat dat Tom ze koos.

## Het doel

Torch hoeft niet te spelen als de stokken of de speer, maar moet wel ongeveer gelijkwaardig voelen: Tom wil er bijna net zo ver mee
komen. Zijn stijl: vuur neerleggen, terugspringen, met de schouder verdoven in het vuur, en momentum opbouwen. Gewoon vuur spuwen
kiest hij bijna nooit, hij vindt het te zwak.

## Stand

| wat | status |
| --- | --- |
| Heavy Iron Torch (40 goud, tik 1, klap 2,5) | live |
| Heavy: de klap doet 1 in plaats van 0,5 op de twee ernaast | live |
| De kooiman laat zijn hete kooi even los | live |
| De tester-log per aanval en per ronde, `tools/logkijk.py` | live |
| Ilúvatar torch (hieronder) | live, nog niet door Tom gespeeld |
| De kalebas die leeg kan, met drie upgrades (`KAL`) | gebouwd, nog niet door Tom gespeeld |
| Grondvuur even breed op opstapjes als op vlakke grond | live |
| Chaser blijft op Ishmul in de lucht hangen en gaat niet dood | gerepareerd en live: een schouderstoot (of de duw of het mes) in zijn sprong haalde hem uit de sprongstaat, zie `notities/bandiet.md` |
| Een druk op F geeft soms twee slagen, ook met het stuiterfilter van 50 ms | gemeld door Tom, oorzaak nog niet gevonden. Een proef drukte 30 keer precies een keer op F (stil, rennend, sprintend, voor en na een rol, na een sprong), en nog eens 20 keer met vijanden erbij: nooit twee slagen. Wel als F binnen een tik nog eens omlaag gaat, met net meer dan 50 ms ertussen. De log bewaart die tussentijden nu (`fToets`, `notities/testerlog.md`): na een paar potjes van Tom weten we of `VS.stuiter` hoger moet. Los daarvan (26-12-2026): V tijdens een slag blijft nu staan en gaat voor de tweede slag (`vsRolOnthoud`, `notities/vuurspuwer-kit.md`) |
| Het vuur laait op: wie je met de schouder in het vuur duwt krijgt een tik van 0,25 extra | gebouwd, nog niet door Tom gespeeld |
| Balans van Heavy en Ilúvatar, met of zonder tussenfakkel | doorgerekend, zie "Balans" |

## Ilúvatar torch

**Gevraagd**

- De bestaande fakkel, maar wit. De naam is Ilúvatar, niet Ardhi (zo heette hij in het oude voorstel).
- Hij geeft een tijdelijk leven. Dat staat als paars vakje naast de levensbalk, erbuiten; de balk hoeft er niet voor te wijken.
- Wordt het een echt leven en is er een leeg vakje, dan glijdt het paarse vakje daarheen.
- Laat doorrekenen hoe Ilúvatar en de Heavy Iron Torch moeten staan. Neem een tussenversie mee, zoals Hardwood sticks bij de stokken; dat hoeft niet.

**Besproken**

- Een kill heeft een kans het tijdelijke leven te activeren. Daarna heb je een korte tijd voor een paar kills (3 tot 7, meer naarmate
  het potje langer duurt) om het echt te maken. Een hele golf overleven is te lang, zeker op Ishmul.
- Alleen voor jezelf, niet voor teamgenoten.
- Met deze regels wordt hij nu gebouwd; Tom kijkt er nog naar.

## Balans (berekend met een simulatie en de tester-log, 25-12-2026; advies, tenzij er staat dat Tom besliste)

- **Ilúvatar**: 7 kills in 15 s haalt niemand. Advies en de eerste waarde: 1 op 15 per kill (sinds 25-12-2026 1 op 12, Tom), 20 s, 3 kills tot en met ronde 5, 4 tot en met ronde 10,
  daarna 5. Te zwak of te sterk: draai eerst aan de kans (1 op 10, 1 op 15).
- **Heavy**: in de simulatie duidelijk minder waard dan Ilúvatar. De klap doet daarom 1 in plaats van 0,5 op de twee ernaast (akkoord van Tom, 25-12-2026). Meer schade op een vijand helpt nauwelijks.
  Een elite (5 levens) kost met Heavy nog evenveel slagen als met de gewone fakkel (4).
- **Tom na het spelen (25-12-2026)**: Heavy voelt heerlijk, je maait je tegenstanders veel sneller weg. Dat was nog met 0,5 ernaast. De simulatie
  onderschat schade dus waarschijnlijk: in de log komen Lion Claw (schade) en Ardhi's Grip (levens) ook ongeveer even ver. Zijn gevoel weegt zwaarder.
  Blijkt Heavy met 1 ernaast te sterk, zet `naast` dan op 0,75.
- **Tussenfakkel**: niet doen. Een tussenstap is bij Torch te klein om te voelen; beter twee losse keuzes van 40 goud.
- **Uit de log**: Torch wordt per minuut vaker geraakt, maar per kill even vaak als de speer (ongeveer 27 per 100 kills; de stokken 22). Zijn potjes
  stonden 2 tot 3 keer zo druk, dus dat hij minder ver komt is niet aangetoond. Een paar potjes op Normal zeggen het meest.
- Onzeker: de simulatie waardeert levens misschien te hoog en schade te laag.

## Geen derde fakkel (29-12-2026)

Mwenge houdt twee fakkels in de winkel, Heavy en Ilúvatar, met de kalebas en zijn drie upgrades ernaast op hetzelfde bordje. De proef met een derde (werknaam Forge torch) leverde de aambeeldslag op: die wordt een
upgrade van de Heavy Iron Torch, zie "De aambeeldslag" in `notities/vuurspuwer-kit.md`. Speelbaar in Mwenge 15, wacht op Toms oordeel. Daarna: de winkel (ongeveer 50 goud) en Co-op.

## Pantserfakkel (besproken, niet gebouwd; misschien een episch wapen)

- Met momentum bouw je pantser op, zodat je minder schade krijgt (genoemd: tot een kwart, misschien meer). Een treffer haalt er een deel af.
- **Gevraagd (het beeld)**: geen oranje rand om hem heen, maar een echte korst op zijn lijf, een beetje als lava. Voorstel: meer pantser is meer korst, en
  bij een treffer breekt er zichtbaar een deel af.
- De zwakte hoort te zijn dat je niet klem mag komen te zitten.
- Dit kwam in plaats van de koperen fakkel die projectielen verbrandt: die zou al snel de standaardkeuze worden.

## Vijanden van een rand slaan (gebouwd voor de stad, 25-12-2026)

Gebouwd: galerijen, daken en balkons in de stad, bandiet en schildbandiet, 0,5 schade en een kreet (`notities/combo.md`). Nog open: de wal van The Raid, rieten daken,
en de kruisboogschutter en zweepman. Wat Tom vroeg:

- **Mwenge**: stunt hij iemand die bij een rand staat, dan slaat hij hem eraf. Randen zijn een afgrond, een galerij, een rieten dak en alles
  wat verder een rand heeft; ook de wal bij de poort van The Raid (zo is het begrepen, Tom noemde "de top" en "de poort").
- **Een halve schade** (0,5) voor een vijand die een niveau naar beneden valt. Nooit voor de speler zelf.
- **Bhubesi (de stokken)** hetzelfde. Hij slaat een gestunde bandiet nu al van een rand, maar op de straat houdt die zijn levens
  (`notities/stokken.md`, "Van de rand geslagen"); daar komt de halve schade dus bij. Of het voor meer vijanden dan de bandiet geldt: vraag Tom.
- In een ravijn of afgrond is de vijand gewoon weg, zoals nu.

## Nog te beslissen door Tom

- De hete kooi en de log live zetten.
- De getallen van Ilúvatar, na de berekening en na het spelen.
- Of de pantserfakkel er komt, en dan als episch wapen (Tom opperde dat op 29-12-2026).
- Het inademen voor de kleine spuw (nu 0,6 s) voelde lang; 0,4 s is genoemd, niet veranderd.
