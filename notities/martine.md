# Martine, de gifvrouw (MT)

De eerste versie van de quest van Martine (Tom, 17-12-2026), **alleen voor de designer** (`ppDesigner()`): testers zien
haar niet en laden niets van haar. Wie ze is, de frames, de ketens en de Grok-bronnen: `karakters/martine/README.md`.
Alles staat in de HTML onder de kop `// ---- Martine (codenaam), de gifvrouw` (grep `MT`, `mtStap`, `mtE`, `mtTeken`, `mtNa`,
`mtDroomAchter`, `mtGeestTeken`, `mtWarm`, `mtVrij`).

## Waar ze staat

- **Test 111: The mist in the cellar** (`TEST_111`): een kleine kelderkamer (`kelderZaal` zonder trap, een plafond over
  de hele kamer), `vredig: true` (geen vrije slangen), en het veld `martine: {x, l, r}`: haar plek, en de linker- en
  rechterwand van de kamer (de geest komt op aan de kant met de meeste ruimte).
- **De sandbox**: de rij Martine onder Beeld en geluid. `Martine: on/off` zet haar naast Amir; Entrance, Whisper, Offer,
  Circle, Lean en Dream spelen elk een keten (`mtKeten`). In de sandbox geeft een tweede E het aanbod opnieuw, de cirkel en
  de droom hebben een eigen knop.

## De flow in Test 111

1. Ze staat met haar rug naar je toe (`fase: 'wacht'`). Komt Amir binnen `MT.ziet` Amir, dan `binnenkomst`, `overgang`
   en de idle `subtiel` in een lus. Af en toe (een knikkerzak, `MT.fluister`) `fluisteren` aan het eind van een lus.
2. **E** (binnen `MT.bij` Amir; boven haar staat Press E): het aanbod, `aanbod_in`, `kopje`, `aanbod_terug` vanaf beeld
   `MT.terugNaKopje` (9), `subtiel`, met een Engelse ballon (`MT.tekst.aanbod`, `kivWolk`). Haar stem komt later.
3. **Nog een E**: de cirkel (`mtCirkel`). Ze loopt in `walk_voor` naar Amir toe, leunt (`leunen_in`, een hold van
   `MT.leunHold` op het laatste beeld met een ballon, `leunen_uit`), loopt voor hem langs, `draai_a`, achter hem terug in
   `walk_rug`, `draai_b`, en in `walk_voor` naar haar plek. Amir staat stil (`mtVast` in `amirVast`).
4. **De mist** neemt het over (`mtMist`): de wolken stijgen van de vloer tot het beeld vol is, dan zwart.
5. **De droom** (`mt.dr`): zwart met een lichtgevende vloer, grondmist en stipjes; een gloeiende plek in de vloer, en een
   **geestbandiet** kruipt omhoog (afgeknipt op de vloer). Het is een gewone bandiet (`makeBandiet`, de echte AI) met
   `geest: true`: geen schaduw, geen licht, geen bloed, geen lijk. Hij wacht tot hij boven is (`wacht`), dan vecht hij.
6. **Win je** (hij gaat neer): hij lost op in 20 stappen (`mtOplos`, een ruismasker met een lichte rand) en een gifwolk
   blijft hangen; een amulet (plaatshouder in code, `mtAmuletTeken`) stijgt op en vliegt naar Amir, met de banner Amulet
   restored. Dan naar zwart en terug in de kelder, waar ze `MT.tekst.win` zegt. **Sterf je**: geen doodscherm
   (`amirSterf` en `neerStap` slaan het over met `mtDroomNu`), na de val terug in de kelder zonder amulet
   (`MT.tekst.verlies`). In beide gevallen zijn je levens weer vol.

## Diepte en lopen

- De walks staan op de plek; de engine schuift haar. Per beeld de verschuiving van de **voet die op de grond staat**
  (`MT.stap`, bronpixels per beeld, gemeten met `tools/martine_voet.py`), zodat ze niet glijdt. Ook in de draaien en het
  leunen loopt ze zo mee.
- Voor Amir in `walk_voor` en het leunen, achter hem in `walk_rug`; in de draaien schuift de diepte mee met het beeld
  (`mtDiepteDoel`). Achter hem tekent `mtTeken` haar in de laag van de personen (voor de vijanden en Amir); voor hem
  `mtVoorTeken` na Amir. De werveling voor haar valt weg als ze achter Amir staat.

## Geen haperingen (zoals bij Kovu, `notities/tekenlagen.md`, `notities/drukte.md`)

- **Vooraf laden en uitpakken**: `mtLaad` haalt haar 414 frames met `fetch` en `createImageBitmap`, uitgesneden op de
  doos van de set (`MT.sets[...].box`) en geschaald op de maat waarop ze getekend wordt (`mtBmpMaat`, DPR tot 1,5). De
  laadpoort wacht erop (`laadJsonOpen`). Zonder `createImageBitmap`: gewone plaatjes.
- **Vooraf bakken** in `warmBouw` (`mtWarm`), achter het laadscherm: de rookwolkjes (`mtRookBak`: twee vellen met zes
  wolkjes, en twee blobs), de 20 oplosmaskers en 20 randen (`mtOplosBak`), de groen getinte geestframes van `run` en
  `slag` met hun gloed (`mtGeestBak`: de alpha-ruis onder 16 op 0, een tint, de gloed op een kwart met een keer een blur
  op het eigen doek) en de droomachtergrond (`mtDroomBak`). Bij de mist zet `mtBakGeest` hetzelfde nog eens in een eigen
  rij (`mtBakRij`, `MT.bakMs` per beeld) als vangnet; andere sets van de geest bakken hooguit een per beeld.
- **Geen `ctx.filter`** per beeld, geen nieuw doek per beeld: het oplossen gaat via `werkDoek('mtOplos')`, de
  overgangsmist via `werkDoek('mtMistOver')` op halve maat en een keer opgeschaald. `filterTraagTot` blijft op 0.
- **De droom** is een doek op halve maat met alles wat stil staat (het zwart, de verre mistbanken, de vloer, het vignet),
  een keer gebakken per schermmaat en hoogte van de vloer. Dekt de droom het hele beeld (`mtDroomDicht`), dan tekenen
  `kzaalAchter` en `kzaalMidden` niet.
- **Een plafond voor de mist**: `MT.mist.max` deeltjes per beeld, en `mtDruk.k` (0,35 tot 1) gaat omlaag zodra de
  gemiddelde beeldtijd boven `MT.mist.budget` (20 ms) komt en weer omhoog onder `MT.mist.rust`.
- **Geheugen**: zo'n 38 MB zolang ze er is (bitmaps, geestframes, rook, droom). `laadVrij` geeft alles vrij als het
  volgende level haar niet gebruikt (`mtVrij`: de bitmaps dicht, de doeken op 0); de sandboxknop off ook.

## Meten: tools/martine_meet.js

`node tools/martine_meet.js` speelt Test 111 als designer (lopen, E, E, de mist, de droom, de geest neer) en geeft per
stuk de tijd per beeld, het langste beeld, de beelden boven 50 ms, de filters die de F9-meter slow noemt, de deeltjes
(`mtDruk.k`) en het geheugen; daarna een ander level en het geheugen van Martine (moet 0 zijn). `--dood` laat Amir in de
droom sterven, `--basis` meet dezelfde kelder zonder Martine (lopen en stilstaan), `--shots map` schermafdrukken.

Gemeten op 17-12-2026, headless Chromium zonder GPU (alles in software, dus traag; vergelijk met de basis):

| stuk | gem ms | >50 ms | slow |
| --- | --- | --- | --- |
| basis: lopen, zonder Martine | 38,9 | 6 van 75 | 0 |
| basis: stilstaan, zonder Martine | 33,1 | 3 van 243 | 0 |
| binnenkomst (lopend) | 37,0 | 16 van 385 | 0 |
| aanbod | 34,2 | 6 van 402 | 0 |
| cirkel en mist | 34,2 | 7 van 691 | 0 |
| droom (overgang, opkomen) | 38,9 | 10 van 144 | 0 |
| gevecht | 36,3 | 2 van 78 | 0 |
| oplossen en amulet | 34,8 | 4 van 211 | 0 |

Voor de verbouwing kostte de droom 62 ms per beeld (de oude opbouw: vier lagen over het hele scherm met acht grote
wolken in `screen`) en de overgangsmist tot 68 ms in de lus. Op een echte GPU zijn al die getallen veel lager.

## Haar stem (MT_STEM, Tom 18-12-2026)

Stem "Martine" in ElevenLabs (Voice Design v4, variant 3.2: een oude, leeftijdloze Oost-Afrikaanse vrouw met een zwaar
Swahili-accent, vorstelijk en kalm, "een godin in een jong lichaam"), Eleven v4, Stability op Creative. Vier regels in
`sounds/martine/` (bijgesneden en op -16 LUFS):

| regel | bestand | wanneer | tekst |
| --- | --- | --- | --- |
| opener | `mt_opener.mp3` | omgedraaid na de binnenkomst (begin van `overgang`) | Close de door. De Sumu Fog does not like de light. |
| aanbod | `mt_aanbod.mp3` (+ `mt_aanbod_god.mp3`) | E, het aanbod met Nyoka (0,4 s na de start) | Give me what is broken... and I show you what it costs. |
| neuriën | `mt_neurie.mp3` | het begin van `leunen_in` (in de cirkel en de sandboxknop Lean); ze neuriet doorlopend verder | Mmm... mm-mm... mmm... mm-mmm... |
| winst | `mt_win.mp3` | terug in de kelder na de gewonnen droom | Wear it close. It will remembah you... and so will I. Mtoto. |

- **De ballon loopt gelijk met de stem**: per regel staan in `MT_STEM.regels` de delen van de tekst met hun begin en eind in
  de opname (gemeten met `silencedetect` op de bijgesneden mp3). Binnen een deel komen de letters lineair, in een stilte
  wacht de ballon. De klok is `ac.currentTime` van de stem, zonder geluid de spelklok. Nieuwe opname: de tijden opnieuw meten.
- **Afstand** (`MT_STEM.afstand`): een lowshelf van -4 dB onder 220 Hz en de droge stem op 0,85, alsof ze een paar meter
  verderop staat in plaats van tegen je oor.
- **Nyoka sist** na de opener, het aanbod en de winst (`sis: true`), 0,3 s na het eind van de opname, om en om `mt_sis1.mp3`
  en `mt_sis2.mp3` (ElevenLabs Sound Effects, Tom koos 19-12-2026 versie 1 en 2 van vier). Niet na het neuriën.
- **De kelder**: alles gaat door een korte stenen galm (`MT_STEM.galm`, een impulsrespons uit ruis, in code gemaakt), zodat ze
  niet als een studio-opname klinkt.
- **De god eronder**: elke regel heeft een octaaf lagere kopie (`mt_*_god.mp3`, `ffmpeg ... asetrate=22050,aresample=44100,atempo=2.0`)
  die altijd heel zacht meeklinkt (`MT_STEM.onder`, 0,12): je hoort hem niet bewust, je voelt dat er iets niet klopt. Bij het
  aanbod (`godMoment`) zwelt hij vanaf `god.van` (2,0 s, bij "and I show you what it costs") aan tot `god.gain`. Op dat moment schudt het beeld, doven de fakkels even
  (`fakDim` in `donkerGatenNa`) en zwelt haar groene licht op (`mtGod`, `mtGaten`).
- Amir zwijgt zolang ze praat (`mtPraatNu` in `amirZwijg`). Een nieuwe regel stopt de vorige (`mtStem`); `mtReset` en
  `mtVrij` stoppen alles.

## Plaatshouder

- Bij verlies zegt ze alleen een ballon (`MT.tekst.verlies`), nog zonder stem.
- Het amulet: een ring met een groene steen in code en een banner; de echte keuze (Toxin Heart of een immuniteit) en de
  inventaris komen later.
- Een geest per keer, alleen solo. Co-op (meerdere geesten, de party-buff) nog niet.
- Haar plek op een map, de drop van het gebroken amulet, het teken bij het huis: nog niet.
- `weglopen` wordt nog niet gebruikt.
