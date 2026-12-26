# De koereiger (de witte vogel)

Een sfeerdier voor Ishmul en de savanne: hij zit op een tak of een dakrand, of loopt pikkend over de grond, en schiet
weg als hij schrikt. **Stand 26-12-2026: de bestanden staan klaar, het spel gebruikt ze nog niet.** Alleen sfeer: niemand
botst ermee, hij doet geen schade en in Co-op ziet ieder zijn eigen vogel (zoals `VLM`, notities/stad.md).

## Eerst samen met Tom: de plekken

Tom wil de plekken zelf bepalen, voor er iets op een vaste plek gebouwd wordt. Zo:

1. Maak per map schermbeelden van het hele level zoals het in het spel is (1920 x 1080, overdag, vergelijk het zicht van
   Co-op), naast elkaar van links naar rechts, met een liniaal van de wereld-x en een nummer per mogelijke plek.
2. Tom wijst aan waar hij **zit** (boom, dakrand, kraam, muur) en waar hij **loopt** (een stuk vloer, van x tot x, en op
   welke laag: achter of voor de personages).
3. Laat elke gekozen plek zien met de vogel erop, close-up en het hele beeld. Pas na zijn ja bouwen en live zetten.

Voorstellen om mee te beginnen (van Claude, nog niet gekozen): in Ishmul de linker acacia (`acacia_jong` op x -4300; in de
montage die Tom goed vond stonden de voeten op de linker laag van de kruin, met lucht erachter), de dakranden, de rieten
kraam, de fontein van de Water Court en het zand links van die acacia; in The Raid de acacia's, de baobab en een hutdak.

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

Voorstel van Claude, Tom heeft er nog niets over gezegd (leg het hem voor bij de plekken):

- In een boom of op een dak schrikt hij pas van een gevecht dichtbij of als Amir op zijn hoogte komt, anders is hij steeds
  weg voor je hem ziet. Op de grond schrikt hij als Amir of een vijand in de buurt komt (dat van de vijand wil Tom zelf).
- Hij vliegt van het gevaar weg.
- Een of twee per map, elke ronde een andere plek uit een knikkerzak, met een lege knikker. Op de grond vooral eten, een op
  de vier keer poetsen of stilstaan (ook een zak). 's Nachts slaapt hij (`VLM.nacht`), dan vliegen de vleermuizen.

## Lagvrij

De planten staan stil sinds hun windsheets in The Raid 412 MB vasthielden (notities/besluiten.md, 14-12-2026). Dus:

- **Geen nieuwe beelden voor de boom.** Teken het stille plaatje tijdens het veren in ongeveer 48 smalle verticale stroken:
  de bovenkant zakt (klokvorm rond de vogel, breedte 100 px), de onderkant van de kruin en de stam blijven staan. Inhaken in
  `plantTeken`. Uitgeveerd: gewoon weer het ene plaatje. Dit is geen wind: planten laten waaien doet de engine niet.
- Een proef in Co-op Ishmul: 71,8 ms per beeld zonder, 71,9 met 48 stroken en zes blaadjes; de tekenopdrachten zelf 0,1 ms
  (gemeten zonder videokaart, dus alleen het verschil telt; de vogel zat er nog niet bij).
- Vellen laden met het level, een keer, en loslaten als het level weg is. Hooguit twaalf blaadjes tegelijk.
- Chromebook-profiel (`CB`): kleine vellen, geen veren, geen blaadjes.
- Meet het nog eens met F9 en met de vogel erbij, in Ishmul en The Raid, voor het live gaat.

## Geluid

ElevenLabs Sound Effects, door Tom gekozen (van elke ronde versie 1), bijgeknipt in `sounds/koereiger/`, originelen in
`sounds/koereiger/bron/`. Claude heeft ze niet kunnen horen, alleen gemeten: laat Tom ze in het spel beoordelen.

| bestand | wanneer |
| --- | --- |
| `roep.mp3` (0,3 s) | op het eerste beeld van `schrik`, als de snavel opengaat |
| `opvliegen_licht.mp3` of `opvliegen_zwaar.mp3` | bij de afzet (beeld 5 van `schrik`). Tom kiest in het spel; de lichte heeft snellere slagen |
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
