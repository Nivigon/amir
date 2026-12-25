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
| Heavy torch (40 goud, tik 1, klap 2,5) | live |
| De kooiman laat zijn hete kooi even los | gebouwd, nog niet live |
| De tester-log per aanval en per ronde, `tools/logkijk.py` | gebouwd, nog niet live |
| Ilúvatar torch (hieronder) | gevraagd, in de maak |
| Grondvuur even breed op opstapjes als op vlakke grond | gevraagd, in de maak |
| Chaser blijft op Ishmul in de lucht hangen en gaat niet dood | gemeld door Tom, wordt uitgezocht; staat ook op het tabblad Notities van de testers-Sheet |
| Een druk op F geeft soms twee slagen, ook met het stuiterfilter van 50 ms | gemeld door Tom, wordt uitgezocht zonder dat hij F9 hoeft te gebruiken |
| Balans van Heavy en Ilúvatar, met of zonder tussenfakkel | gevraagd, wordt doorgerekend |

## Ilúvatar torch

**Gevraagd**

- De bestaande fakkel, maar wit. De naam is Ilúvatar, niet Ardhi (zo heette hij in het oude voorstel).
- Hij geeft een tijdelijk leven. Dat staat als paars vakje naast de levensbalk, erbuiten; de balk hoeft er niet voor te wijken.
- Wordt het een echt leven en is er een leeg vakje, dan glijdt het paarse vakje daarheen.
- Laat doorrekenen hoe Ilúvatar en de Heavy torch moeten staan. Neem een tussenversie mee, zoals Hardwood sticks bij de stokken; dat hoeft niet.

**Besproken**

- Een kill heeft een kans het tijdelijke leven te activeren. Daarna heb je een korte tijd voor een paar kills (3 tot 7, meer naarmate
  het potje langer duurt) om het echt te maken. Een hele golf overleven is te lang, zeker op Ishmul.
- Alleen voor jezelf, niet voor teamgenoten.
- Met deze regels wordt hij nu gebouwd; Tom kijkt er nog naar.

## Derde fakkel: pantser (besproken, niet gebouwd)

- Met momentum bouw je pantser op, zodat je minder schade krijgt (genoemd: tot een kwart, misschien meer). Een treffer haalt er een deel af.
- **Gevraagd (het beeld)**: geen oranje rand om hem heen, maar een echte korst op zijn lijf, een beetje als lava. Voorstel: meer pantser is meer korst, en
  bij een treffer breekt er zichtbaar een deel af.
- De zwakte hoort te zijn dat je niet klem mag komen te zitten.
- Dit kwam in plaats van de koperen fakkel die projectielen verbrandt: die zou al snel de standaardkeuze worden.

## Op de lijst: vijanden van een rand slaan (gevraagd, nog niet bouwen)

- **Mwenge**: stunt hij iemand die bij een rand staat, dan slaat hij hem eraf. Randen zijn een afgrond, een galerij, een rieten dak en alles
  wat verder een rand heeft; ook de wal bij de poort van The Raid (zo is het begrepen, Tom noemde "de top" en "de poort").
- **Een halve schade** (0,5) voor een vijand die een niveau naar beneden valt. Nooit voor de speler zelf.
- **Bhubesi (de stokken)** hetzelfde. Hij slaat een gestunde bandiet nu al van een rand, maar op de straat houdt die zijn levens
  (`notities/stokken.md`, "Van de rand geslagen"); daar komt de halve schade dus bij. Of het voor meer vijanden dan de bandiet geldt: vraag Tom.
- In een ravijn of afgrond is de vijand gewoon weg, zoals nu.

## Nog te beslissen door Tom

- De hete kooi en de log live zetten.
- De getallen van Ilúvatar, na de berekening en na het spelen.
- Of de pantserfakkel er komt.
- Het inademen voor de kleine spuw (nu 0,6 s) voelde lang; 0,4 s is genoemd, niet veranderd.
