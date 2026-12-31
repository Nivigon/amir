# De koereiger (de witte vogel)

Een sfeerdier voor Ishmul (ook The Caravan en The Heist) en The Raid: hij zit op een tak, een dakrand of de fontein, of
loopt pikkend over de grond, en schiet weg als hij schrikt. Alleen sfeer: niemand botst ermee, je kunt hem niet raken, hij
doet geen schade en in Co-op ziet ieder zijn eigen vogel, zoals `VLM` (notities/stad.md).

In de code: `KOE` (alle maten, tijden en plekken), `koeStap` (de regels), `koeTeken` (in `loop`, achter de personages),
`koeBoomTeken` (de tak, in de props-lus) en `koeOverTeken` (in `scene`, tussen de lucht en de grond). Een level zet hem aan met
`koereiger: 'ishmul'`, `'raid'`, `'kofara'`, `'kofaraKlein'` of `'haven'`, een sleutel van `KOE.plek`.

## De plekken (`KOE.plek`)

**Zijn pootjes staan altijd op iets vlaks, in het hele spel** (Tom, 31-12-2026; geldt ook voor de raven): niet op een punt, niet op een schuine tak en niet
over een rand heen. Op een laag waar de speler op loopt (dak, luifel, kooi)
staan ze er echt op, niet op de achterrand. Bekijk een nieuwe plek van dichtbij in het spel, op het beeld zelf. Alle plekken zijn die dag nagelopen.

Door Tom goedgekeurd op schermbeelden (26-12-2026); op 31-12-2026 schoven er een paar naar een vlak stuk, en op 28-12-2026 maakte hij bij de bandieten en in de boom met het skelet plaats voor de raven (notities/raaf.md). Een zitplek hangt aan zijn stuk (`aan`, `x`) met `dx` en `h` in Amir,
want decor schaalt met het scherm en de wereld-x niet; verschuift het stuk, dan schuift de vogel mee. Een loopstuk is `loop: [van, tot]`.

| map | zitten | lopen |
| --- | --- | --- |
| Ishmul | linker laag van de acacia, dakrand van het linkerhuis, rieten kraam, dakrand van het huis aan de rivier, rand van de fontein | het zand links, het plein bij de start |
| Water Court | de boom bij de ingang, de stenen brug, de tuinmuur | voor de tuin |
| The Raid | platte rots, koepelhut, tempeldak, baobab | bij de baobab |
| groot Kofara (Stad 26 en de Co-op-map The Broken Tower, `'kofara'`) | brede kale boom, rieten dak van de kraam, dakrand bij de verfhof | bij het puin naast de toren |
| klein Kofara (Co-op en het Duel, `'kofaraKlein'`: de plekken van groot die binnen de map vallen) | rieten dak van de kraam, dakrand bij de verfhof | nergens |

Groot Kofara schaalt mee met het scherm, dus daar staan de plekken als `huis` en `uit` (Amir vanaf de linkermuur van dat huis) en rekent `koeKofara` de x
uit. `kaal: true` is een boom zonder blad: hij veert, maar er vallen geen blaadjes en er ritselt niets. Een level zonder rondes krijgt na `KOE.terug`
(15 s) nieuwe vogels als ze allemaal weg zijn.

**De haven van Ishmul** (Stad 27, `'haven'`) is de uitzondering: Tom vroeg daar "een paar witte vogels" (31-12-2026). Vijf van zes plekken tegelijk (`KOE_HAVEN`): het kajuitdak (twee), een meerpaal, een balk van de molen,
de kade en de steiger, in de maten van de haven (`a`, `y`, `van`, `tot`; `koeHaven` rekent ze om). Zitten er minder dan drie, dan komen er na `KOE.terug` weer bij.

**Hoeveel.** Nooit twee in beeld (eis van Tom). Per ronde hooguit twee op de map, minstens 2700 wereld-px uit elkaar, en in de Water
Court hooguit een. Een op de vier rondes geen (de lege knikker), en nooit twee keer achter elkaar op dezelfde plek (`koePlan`).

## Bestanden

- `design/koereiger/<set>.webp` en `koereiger.json`, geknipt met `tools/koereiger_knip.py` uit de vier Grok-clips in
  `design/koereiger/bron/`. Kijkt naar links; naar rechts is spiegelen.
- Per set in de json: `w`, `h` het kader, `kol` kolommen, `n` beelden, `px`, `py` het anker (de voeten), `tel` hoeveel
  tellen elk beeld staat, `fps` tellen per seconde (zonder eigen `fps`: 12).
- `staand` (124) is de hoogte van kruin tot tenen in het vel. **In het spel is dat 77 px op 1920 x 1080**, een derde van Amir.

| set | wat | let op |
| --- | --- | --- |
| `idle` | ademt, kijkt, knippert (6 s) | begint en eindigt in de rusthouding |
| `poetsen` | snavel in de vleugelveren (6 s) | idem, kan ook op de grond, zonder overgang |
| `eten` | bukken, pikken, twee stapjes, pikken, overeind | anker = de voeten van het eerste beeld, de stapjes zitten in de beelden; aan het eind telt `stap` (vel-px, naar links) bij zijn plek op. Doorgaan met eten: na beeld `lus[1]` naar `lus[0]`, met `stap` erbij (gemeten: naadloos) |
| `schrik` | nek omhoog, stokstijf, afzet (0,5 s) | 50 tellen per seconde |
| `vlucht` | de vleugelslag, een lus | anker = de punt van de snavel; `los` = waar die punt is ten opzichte van de voeten bij het loskomen |

`design/koereiger/blad.png`: een blaadje in drie tinten, 24 x 14 per stuk.

Samen ongeveer 19 MB uitgepakt op volle maat, op halve maat (`klein/`) een kwart daarvan.

## Gedrag

Door Tom goedgekeurd in een montage (26-12-2026). Maten in px op 1920 x 1080.

- **Schrik en afzet**: de tellen in de json. Schrikt hij tijdens het eten, speel dan eerst beeld 49, 51 en 53 van `eten`,
  elk 1/50 s, en dan `schrik`.
  **Let op de voeten:** de beelden 49 tot 53 staan een hele `stap` verder in hun kader. Was hij nog niet aan het lopen (voor
  beeld 17), teken ze dan met `stap` eraf; na beeld 37 niet; onderweg naar verhouding. `schrik` begint waar zijn voeten dan
  staan. Anders verspringt hij 36 px.
- **Vlucht**: 350 px/s opzij en 500 omhoog, erbij 350 en 550 px/s per seconde, vijf slagen per seconde. Uit de boom is hij
  na 0,8 s uit beeld, van de grond na 1,2 s. Sneller vond Tom te snel, trager te keurig.
- **De tak veert mee**, alleen bij een vogel in een boom: hij zakt bij de afzet 8 px in, zwiept 4 px terug en is na ongeveer
  1 s stil (veer 2,9 Hz, demping 0,14). De vogel zakt mee zolang hij staat. De tenen half achter de bladeren.
- **Zes blaadjes** bij de afzet uit een boom, eerst omhoog door de vleugelslag, dan dwarrelen, 3 s.
- **Op de grond** een zachte schaduw onder de voeten, die bij het opvliegen verdwijnt. Geen blaadjes.

**Waarvan hij schrikt** (`koeGevaar`, `KOE.schrik`; tabel akkoord van Tom, 26-12-2026):

| wat | op de grond | boom, dak, muur |
| --- | --- | --- |
| Amir loopt | blijft | blijft |
| Amir sprint | weg vanaf 3 Amir | blijft als hij eronderdoor rent |
| Amir slaat, gooit of landt binnen 3,5 Amir | weg | weg |
| Amir komt op zijn hoogte, binnen 2 Amir | | weg |
| een vijand binnen 5 Amir | weg | weg |

- Dorpelingen, de wacht en het kind laten hem met rust. Van andere spelers telt alleen sprinten en op zijn hoogte komen.
- Hij vliegt van het gevaar weg. Is hij buiten beeld, dan is hij gewoon weg, zonder geluid.
- Hij komt pas terug als de ronde om is en alles dood is, en nooit terwijl je kijkt. 's Nachts is hij er niet (`koeNacht`).
- Zittend: drie keer kijken op een keer poetsen. Op de grond: zes keer eten op een keer stilstaan en een keer poetsen.
  Beide uit een zak. Aan het eind van zijn stuk grond draait hij om.

**De overvlieger** (`KOE.over`, goedgekeurd op filmpjes): af en toe vliegt er een stil langs op middenafstand, elke 40 tot 80
seconden, links of rechts, achter de huizen. Niet tijdens een gevecht en niet 's nachts. Mag naast een zittende vogel.
Gaat de camera omhoog of omlaag (de trap van de Verfhof), dan schuift hij mee als de verste rij van de stad (`KOE.over.cam`), zodat hij
op zijn eigen hoogte blijft.

In de sandbox onder Beeld, **Egret**: off, tree, roof, ground of ravens. **Startle** laat hem schrikken, **Take-off** wisselt het lichte en
het zware opvliegen, **Fly over** laat er een overvliegen.

## Lagvrij

De planten staan stil sinds hun windsheets in The Raid 412 MB vasthielden (notities/besluiten.md, 14-12-2026). Dus:

- **Geen nieuwe beelden voor de boom.** Alleen tijdens het veren (1,3 s) gaat het stille plaatje in 48 smalle verticale stroken:
  de bovenkant zakt (klokvorm rond de vogel), de onderkant van de kruin en de stam blijven staan.
- De vijanden worden tien keer per seconde nagelopen, en alleen voor een vogel die zit. Buiten beeld wordt niets getekend.
- Vellen laden met het level, een keer (`koeLaadLevel`), en gaan weg met het level (`koeVrij`). Hooguit twaalf blaadjes tegelijk.
- Chromebook-profiel (`CB_AAN`): de kleine vellen, geen veren, geen blaadjes. De overvlieger blijft: een klein plaatje.

**Gemeten** (26-12-2026, `tools/koereiger_test.js meet`, 1920 x 1080 zonder videokaart, dus alleen het verschil telt; mediaan per beeld).
"Alles" is het zwaarste geval: een vogel die steeds uit een boom opvliegt, met veren, blaadjes en een overvlieger.

| | zonder vogel | zittend | alles | geheugen |
| --- | --- | --- | --- | --- |
| Ishmul | 79 tot 80 ms | 81 tot 83 ms | 80 tot 86 ms | 22,5 MB |
| The Raid | 52 ms | 54 ms | 55 ms | 22,5 MB |
| Chromebook-profiel | binnen de ruis | | | 5,7 MB |

Los gemeten kost de vogel 0,1 tot 0,4 ms per beeld, de overvlieger 0,1 ms en de boom in stroken 0,8 ms meer dan de boom gewoon
(op het Chromebook-profiel de vogel en de overvlieger elk minder dan 0,1 ms). Op een echte Chromebook is het nog niet gemeten.

## Geluid

ElevenLabs Sound Effects, door Tom gekozen (van elke ronde versie 1), bijgeknipt in `sounds/koereiger/`, originelen in
`sounds/koereiger/bron/`. Claude heeft ze niet kunnen horen, alleen gemeten: Tom beoordeelt ze in het spel (`KOE.geluid`).

| bestand | wanneer |
| --- | --- |
| `roep.mp3` (0,3 s) | op het eerste beeld van `schrik`, als de snavel opengaat |
| `opvliegen_licht.mp3` of `opvliegen_zwaar.mp3` | bij de afzet (beeld 5 van `schrik`). In het spel klinkt de lichte (`koeVlieg`): snellere slagen, dat past bij een kleine vogel. De zware zit alleen onder de sandboxknop |
| `takritsel.mp3` (0,6 s) | bij de afzet uit een boom, zacht eronder; niet op de grond of een dak |

Zachter naarmate Amir verder weg is, van de kant waar de vogel zit, hooguit twee roepen tegelijk. Idle en poetsen zijn stil.

## Bronnen

| wat | Grok-ID |
| --- | --- |
| ontwerp | 7f3dc4a0-446d-4de1-86c8-9e458a7b9836 |
| idle | fb3b5594-83e6-4ebe-9be3-b984d9e6712f |
| poetsen | f0508478-a6ee-4d96-b5b2-22e00f78725a |
| opschrikken en wegvliegen | bf5fad8b-9c21-4171-86da-62cdfe4c94c7 |
| eten op de grond | 8153001a-4ad6-435e-bb24-47bcf21bb862 |
