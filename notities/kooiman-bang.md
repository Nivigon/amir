# De kooi breekt: de kooiman zonder kooi (KOOI_BANG)

Sinds 14-12-2026, Test 109. Code: de kop "de kooi breekt" bij de kooiman in `index.html`
(`KOOI_BANG`, `kooiKapotZet`, `kooiBreek`, `kooiBangStap`, `kooiFluitRoep`, `kooiSetNaam`, `kooiWrakTeken`, `brekerNu`).
Sinds 19-12-2026 (tweede ronde) is hij zonder kooi net zo kort en gedrongen als met kooi: alle sets zijn gemaakt vanaf
zijn eigen slepen-frame. Hij loopt in zijn vechthouding achteruit en naar voren, en fluit op zijn vingers.

## De standaard (sinds 20-12-2026)

Tom: de kooiman van Test 109 is de standaard-kooiman, ook in The Clay City en Co-op (Survival, The Raid, The Heist, de
Co-op Episode). De stamp en de vogel verdwijnen voorlopig, "maar houden we in de gaten".

- **Overal kapot.** `kooiKapotSp(sp)`: elke kooiman-spawn is kapot, tenzij `kapot: false` (dan de oude kooiman met
  `duel` en `vogel`: Test 37 en de Maker-varianten Smash en Vogel). Co-op (`mpcMaak`) en The Heist roepen zelf
  `kooiKapotZet`. In The Clay City en de Co-op Episode is `duel: false` weggehaald.
- **Wakker pas als hij je ziet.** In een level wacht hij (stil, met de kooi voor zich, in zijn eigen kijkrichting) tot hij
  je ziet (`s.wakker`); anders liep hij van ver door het hele level op je af. Hij krijgt `zichtZet` zoals de andere
  mensen: met het zicht (`zichtWaak`) telt zijn rust, zijn rug (`rug`) en de sluipaanval (Test 61: `hitKooiman` breekt
  dan niet de kooi maar doodt hem); zonder zicht is het half in beeld of binnen `KOOI_SEE`. In Co-op (`mpSoort`)
  meteen. Eenmaal wakker blijft hij wakker. Staat hij in `drag` (na de karavaan of het stof), dan gaat hij terug naar `duw`.
- **Door hem heen rollen kan niet** (`kooiRolTegen`, `KOOI_ROL`). Rol je naar hem toe tegen zijn kooi of lijf terwijl
  hij duwt of aanzet (de kooi als vak ook in de zwaai: `kooiKooiVak(..., true)`), dan stopt je rol (`rolEind`), vervalt
  de onkwetsbaarheid van de rol (niet die van een eerdere treffer), klinkt het ijzer en zet hij de snelle slag in
  (`s.snel`, `s.rolRaak`). De klap reikt dan `KOOI_ROL.extra` verder, raakt je en zet je terug met `KOOI_DUEL.schok`.
  Alleen daar het terugzetten (Tom: geen duwtje bij een gemiste klap). In zijn herstel en als je van hem wegrolt
  gebeurt er niets: daar mag je langs hem. De slag zelf zet `kooiRolSlag` in.
  Liep je tijdens zijn zwaai in zijn lijf, dan kostte dat een leven maar duwde hij je amper weg; daarna was je 1,3 s onkwetsbaar en liep je zo door hem
  heen. Sinds 29-12-2026 geven zijn lijf en de zwaai door de lucht dezelfde volle schok als de klap (`KOOI_DUEL.schok`).
- **Een zoner, hij drukt je niet de hoek in** (`KOOI_RAND`, `kooiHoekExtra`, `kooiAmirRuimte`, 20-12-2026). Normaal
  ontwijk je zijn klap met een stap terug: hij slaat op `KOOI_DUEL.slagBereik` (440), zijn klap reikt tot
  `KOOI_SMASH.far` (400) plus jouw lijf, dus op 440 raakt hij je nog. Met je rug tegen de rand kon dat niet, en
  doorrollen ook niet: hij raakte je elke slag. Tom: hij is een zoner, hij beperkt je ruimte maar hoeft je niet de hoek
  in te drukken. Heb je achter je minder ruimte dan de stap terug (plus `speling`, in Amir-hoogtes), dan komt hij niet
  verder dan waar je hem nog kunt ontwijken (de randen: `endWall` en `cliffAt().wall`). Daar houdt hij de lijn en wacht;
  kom jij naar hem toe, dan slaat hij, en heb je de ruimte voor de stap terug. Een poort, arena of kei telt niet als rand.
  (Een eerdere versie liet hem tegen de rand van verder slaan, zodat hij altijd miste: dan was de rand een veilige plek
  zonder timing.) Proef in Test 109 tegen de rechterrand: stilstaan, hij wacht op 345 en slaat niet; uitlokken, een
  stap terug en in zijn herstel steken breekt de kooi.
- **Net verschenen** (`MPC.spawnRustElite`, `mpcRustVan`, `s.vers`, `kooiVersStap`, Tom 2-1-2027). In Survival en Co-op begint een verse vijand even
  geen aanval (`mpRustAan`): 0,5 s (`MPC.spawnRust`), de kooiman 1,2 s, Reinier en N'dondo 1,5 s, Joyembe met zijn wachten en de elite-garde 1 s.
  De kooiman verschijnt gebukt bij zijn kooi op de grond en raapt haar in die tijd op: de beelden van zijn herstel (`recovery`), met eerst even
  stilstand op het eerste beeld. Zolang loop, sprint en rol je zo door hem heen, zonder schade (`kooiRolTegen` doet dan niets). De kooi dekt hem
  dan al wel (`kooiOpen` kijkt naar `s.vers`): een treffer telt als deuk, anders was hij haar bij de eerste klap kwijt. Zet hij direct daarna zijn
  eerste slag in, dan doet zijn lijf tot de klap geen pijn; de klap raakt gewoon. Daarna gelden de gewone regels (rollen geeft de snelle slag).
  Reinier wacht dichtbij in zijn vechthouding, N'dondo staat stil en ontwijkt nog niet. Proef: `node tools/verschijnen_test.js`.
- **Hooguit een met kooi tegelijk** (`KOOI_EEN`: `kooiMetKooi`, `kooiMetKooiLeeft`, `kooiBeurtVrij`, `s.beurt`,
  `mpcRijVolgende`, Tom 20-12-2026). Met drie tegelijk en bandieten eromheen was het niet te doen. Een tweede kooiman mag
  er zijn, maar pas als de eerste zijn kooi kwijt is (of dood is). Een spawn in een level wacht in de spawnlus tot dan;
  Survival neemt eerst de volgende uit de rij die geen kooiman is, en staan er alleen nog kooimannen, dan wacht de rij.
  Sinds 21-12-2026 trekt Survival hooguit 1 kooiman per ronde (2 vanaf ronde 8) en zet hij ze verspreid in de rij, zodat
  dat wachten zelden nodig is (`MPC_TREK.kooi`, `notities/survival-trekking.md`).
  Als vangnet (The Heist, de karavaan) wordt een kooiman met kooi niet wakker zolang een ander met kooi aan de beurt is.
  Niet in de sandbox.
- **Het stof (de blind sweep)** (`kooiValBlind`, `KOOI_BLIND`, `kooiWrakLos`, Tom 20-12-2026). Gooit Mkuki hem stof in de
  ogen terwijl hij duwt, dan laat hij zijn kooi vallen (heel, het wrak zoals bij een gewone treffer) en dwaalt hij blind
  heen en weer in zijn vechthouding (`vloop` op half tempo, met de sterretjes). Zijn kooi is kwijt: na het blind zijn
  loopt hij achteruit en fluit, zoals na een treffer. Zonder kooi is hij ook te verblinden (dan dwaalt hij weer).
- **Co-op.** Een gast die tegen hem rolt stopt zelf en stuurt `kooiRol` naar de host (`mpcKooiRolVanGast` zet de slag
  in; de gast speelt hem niet vooruit, anders sprong de slag terug als de stand van de host binnenkwam). `kooiBreek` gaat
  door `mpcHitDoor` (de schildbreker van een gast op de kooi breekt hem bij de host), en een treffer van een gast neemt
  zijn eigen schildbreker mee (`bk` in het bericht, `brekerGast` bij de host). Het wrak komt over de lijn als het veld
  `kooiWrak`; de gast laat het zelf vallen (`kooiWrakGast`, met de klank). `kooiWrakStap` loopt een keer per beeld in de
  hoofdlus (bij de host liep hij per groep vijanden mee, bij de gast nooit). Proef: `node tools/mptest.js --kooiman
  --spelers 2 --soorten kooiman`.
- **De schildbreker overal** (`brekerNu`): de Shield Piercer, of de Gold King sticks (`stokHoutNu() === 3`; op de kooi
  telt elke slag, niet alleen de draaislag of de knikkerzak zoals op het schild). Alleen in een level met `brekerKeuze`
  beslist het keuzescherm. In de sandbox elk wapen.

- **Twee of meer achter elkaar** (`kooiAfvang`, 20-12-2026). De kooi van de achterste steekt over het lijf van de
  voorste heen (de scheiding, `KOOI_SCHEID`, is korter dan de kooi lang is). Afketsen op een kooi of op een gedekt lijf
  wacht daarom tot alle kooimannen langs zijn geweest: een echte treffer (op een open lijf, of een schildbreker op de
  kooi) gaat voor, en anders ketst de steek of speer af op de dichtstbijzijnde. Voorheen pakte wie eerst in de lijst
  stond de steek, en als dat de achterste was, was de voorste niet te raken, ook niet in zijn herstel of zonder kooi.
  Een kooiman zonder kooi en een met kooi lopen langs elkaar heen (`kooiScheidPaar`, de scheiding slaat dat paar over).
  De eerste liep na het breken achteruit naar de rand, duwde de tweede seconden lang mee terug, en als ze over elkaar
  schoven zette de duw de tweede ineens vlak voor Amir. Nu komt de tweede in zijn eigen tempo door: zo'n 0,4 s na het
  breken zet hij zijn slag in, dus na je treffer op de eerste meteen teruglopen.
  Proef: `node tools/kooi_twee_test.js` (twee achter elkaar, de achterste steeds eerst in de lijst, zonder schildbreker;
  daarna het uitlokken: steken in het herstel van de eerste en teruglopen, de tweede raakt je niet en springt niet).

- **De speer breekt hem in etappes** (`KOOI_DEUK`, `kooiDeuk`, `kooiDeukTel`, Tom 23-12-2026). Solo in Survival was er in
  een groep geen tijd om op zijn herstel te wachten. Drie speertreffers op de gedekte kooiman (steek, lage zwaai of worp,
  op de kooi of op het gedekte lijf) breken de kooi, gedeukt zoals bij een schildbreker. De tel (`s.deuk`) blijft staan;
  een aanval telt een keer. Elke treffer klinkt zwaarder en schudt de kooi harder (`kooiSchud`, alleen beeld). De stokken
  en het mes tellen niet. Een geworpen speer ketst nog steeds af. In Co-op telt de host voor het hele team samen: een gast
  stuurt `kooiDeuk` (`mpcKooiDeukVanGast`), niet via `mpcHitDoor`, anders gaf een Ardhi-speer er een leven voor.
  Sinds 29-12-2026 zie je elke treffer ook goed: de kooi licht wit op (`kooiFlits`), schudt harder, de vonken spatten aan Amirs kant (ze kwamen aan de
  achterkant) en bij het duwen blijft hij na elke treffer schever staan (`kooiScheef`, `KOOI_DEUK.scheef`).
  **De kooibalk** (`kooiBalk`, `kooiBalkVol`, `kooiBalkAan`, Tom 29-12-2026): onder zijn health-balk staan drie ijzeren vakjes, een per treffer die de kooi
  nog houdt. Alleen met `hpBalk`, en niet zolang hij de kooi kwijt is of losliet. Een gast ziet hetzelfde (`s.deuk` gaat met de stand mee).
  **De klank** (`kooiKlank`, `KOOI_KLANK`, Web Audio, geen bestand): een zware metalen klank over de `banClang` heen. Een treffer die telt klinkt vol
  en elke keer lager, een die niet telt (stokken, mes) dof en kort.
  Proef: `node tools/kooi_deuk_test.js`, met een gast `tools/mptest.js --kooiman`.
- **De fakkel van de vuurspuwer** (`vsRaak`, `vsKooiStop`, Tom 24-12-2026): in zijn open moment breekt hij de kooi zoals elk wapen, gedekt gaat de schade door
  de kooi heen en breekt de zware klap zijn slag af. Zie "De kooiman" bij Mwenge 9 in `notities/vuurspuwer.md`.
- **De hete kooi** (`KOOI_HEET`, `kooiHeetStap`, `kooiLaatLos`, `kooiLosStap`, `kooiLosTeken`, `kooiGloed`, Tom 25-12-2026). Een uitweg voor Torch,
  geen kill. Staat hij `na` (0,8 s, echte tijd) in verkoolde grond (`vsKoolStap` zet `_vuurIn` en `_vuurVan`), dan gloeit zijn kooi op
  (`s.heet`, 0 tot 1; buiten het vuur dooft hij in `koel`) en laat hij hem los, ook in de aanloop van zijn slag. De kooi blijft staan
  (`s.kooiLos`: `x`, `base`, `face`), hij doet een stap terug (`stap`) en na `los` (2,7 s, was 2,2 tot 29-12-2026) loopt hij terug, pakt hem op en duwt weer; samen zo'n 3,5 s.
  Zolang rol je erlangs. Een treffer kost hem dan zijn kooi, niet zijn leven (`kooiRaakbaar`, `hitKooiman`), en brandt hij dood, dan valt de
  losse kooi om. Een keer per vuur (`_heetVuur`): in een nieuw vuur weer. In zijn slag gloeit de kooi niet zichtbaar: die zit in dat beeld gebakken.
  Alleen met de kit van Mwenge 13 (`kooiHeetAan`: Survival, Co-op, Mwenge 13), niet in de oudere Mwenge-levels; in de sandbox de knop **Hete kooi**
  onder Kooiman. De host rekent, een gast krijgt `heet` en `kooiLos` met de stand mee (`kooiWrakGast` geeft daar de klank). Te makkelijk of te
  moeilijk: eerst `los`, dan `na`. Proef: `node tools/vuurkooi_test.js --deel heet`, met een gast `tools/mptest.js --vuur host,gast --deel kit`.
- **In de drukte wacht hij op afstand** (`KOOI_DRUKTE`, `kooiDrukte`, `s.druk`, Tom 23-12-2026). Staan er drie of meer andere
  vijanden binnen 3 Amir om je heen, dan blijft hij 1,6 Amir verder weg dan zijn slagbereik (op 1280 breed zo'n 520 px,
  in beeld). Staat hij dichterbij, dan schuift hij rustig achteruit (`kooiDuwTerug`, de duw-lus achterstevoren). Pas als
  er nog hooguit een over is, komt hij weer. Loop je zelf zijn slagbereik in, dan slaat hij gewoon. Overal, behalve op
  weg naar de poort van The Raid (`naarPoort`): daar geldt de nadering van het duel niet. In Co-op telt hij rond de speler
  op wie hij het gemunt heeft. Proef: `tools/kooi_deuk_test.js`.
- **Zijn open moment is 1,42 s** (23-12-2026): de hold aan het eind van de smash (13 ticks, 0,54 s, al raakbaar via
  `kooiOpen`) plus het herstel (0,88 s). `kooiAnim` sloeg die hold over, doordat een set al klaar was zodra het laatste
  frame begon. De konvooien van The Heist zijn nog met het korte moment en zonder `KOOI_DEUK` gemeten.

## Het verloop

1. Een kooiman met `kapot: true` in de spawn is het duel zonder de stamp en de vogel: hij duwt zijn kooi voor zich uit
   (`duw`), komt op je af en slaat (de nadering van het duel). Springen of erdoor lopen kan niet, dan raakt de slag je.
2. Raak je hem in zijn herstel na de slag, dan kost dat hem zijn **kooi**, niet zijn leven (`kooiBreek`). Met een
   **schildbreker** breekt een treffer op de kooi hem ook als hij gedekt is (stoot, lage zwaai of worp).
   De kooi zelf is een raakvak (`kooiKooiVak`, de maten in `KOOI_BANG.vak`, Tom 20-12-2026): bij het duwen de kooi
   voor hem, in de slag vanaf de klap de kooi op de grond voor hem. Zonder schildbreker ketst een stoot of lage zwaai
   erop af (met de speer breekt de derde hem, `KOOI_DEUK`) (`kooiAfweerTik`: de clang en een vonk) en valt een speer voor de kooi neer (`kooiKaatsSpeer` met een
   afstand); voorheen ging je slag erdoorheen zonder geluid. Met de schildbreker breekt de kooi, met het zwaardere
   kraakgeluid. Met de rode vakjes aan (`showBoxes`) staat de kooi als gestippeld grijs vak.
3. Hoe de kooi valt hangt af van de klap (Tom, 19-12-2026): een gewone treffer laat hem **heel** vallen
   (`kooi/kooi.png`), een schildbreker slaat hem in elkaar (`kooi/kooi_kapot.png`). Zo blijft de schildbreker en de
   stokken iets waard. In beide gevallen valt hij waar de kooi stond, een laag naar achteren (in de decorlaag, achter de
   personages): hij wipt even op, kantelt van Amir af om zijn onderhoek tot hij plat op zijn zij ligt (sinds 20-12-2026,
   de bodem naar Amir zoals in zijn slag), blijft liggen en vervaagt (`KOOI_BANG.wrak`,
   `k.heel` op het wrak kiest het plaatje). Beide platen zijn groter dan de kooi die hij in zijn slag heft (de losse
   kooi 300 hoog, de kooi in `smash` zo'n 220 lang): het wrak tekent ze op `KOOI_BANG.wrak.maat` (0,8), zodat de kooi
   niet groeit als hij valt (20-12-2026). De duw-laag (`KOOI_DUW_KOOI`) staat nog op 1,0: die sluit aan op zijn handen.
4. Hij loopt in zijn vechthouding achteruit (`vterug`) tot hij op `KOOI_BANG.afstand` van Amir staat (in beeld, aan
   de rand), of met zijn rug tegen een rand staat. Daar fluit hij een keer: de vingers naar zijn mond (`vfluit`), diep
   inademen en hard blazen (`fluit`; op `fluitFrame`, het blaasmoment uit `sprites.json`, klinkt het fluitje, roept hij
   een van zijn zinnen (`KOOI_ROEPLIJN`) en komt er een bandiet uit de rand van het beeld achter hem, `kooiFluitRoep`; in Co-op
   binnen de map, en hij telt mee in de ronde, `mpHulp`, maar geeft geen goud of punten; proef `node tools/mptest.js --kooihulp --spelers 2`),
   en terug naar de vechthouding (`vecht`). Daarna wacht hij daarin (`bidle`). Sinds 20-12-2026 loopt het fluiten iets
   sneller (`KOOI_BANG.fps`: `vfluit` en `vecht` 48, `fluit` 37).
5. Vanuit de vechthouding fluit hij elke `roepElke` seconden opnieuw (`vfluit`, `fluit`, `vecht`), hooguit `maxBan` van
   zijn bandieten tegelijk in leven. Kom je dichter dan `terug` maal de afstand, dan schuifelt hij in de vechthouding
   achteruit (`vterug`). Staat hij verder dan `bij` maal de afstand (Amir liep weg), dan loopt hij in de vechthouding
   naar voren (`vloop`) tot hij weer op zijn plek staat: zo fluit hij nooit buiten beeld bandieten erbij.
6. Zonder kooi is hij altijd te raken en in een klap dood (met de health-balk zet `kooiBreek` zijn leven op 1 van 1).
   De dood speelt `dood_bang`: de dood vanaf de knieen, zonder kooi. In de staat heet hij gewoon `dood` (`kooiSetNaam`
   kiest de set), zodat de rest van het spel hem als dood ziet.

## De schildbreker (`brekerKeuze`)

Een level met `brekerKeuze: true` laat op het keuzescherm kiezen: met of zonder schildbreker (`duoKeuze.breker`).
Met de speer is dat de Shield Piercer (`spAantal` geeft er een), met de stokken de Gold King sticks (`testGoudStok`).
`brekerNu(j)` beslist per treffer (de geworpen speer `j`). Zonder `brekerKeuze` breekt de Shield Piercer of een Gold King
stok de kooi altijd. In de sandbox is elk wapen een schildbreker.

## Geluid

Bij het breken de klap op het ijzer (`banClang`); slaat een schildbreker de kooi in elkaar, dan ook het verbuigende
ijzer en splinterende hout (`sounds/kooikraak.mp3`, `kooiBreekSnd`, ElevenLabs Sound Effects, 19-12-2026, door Tom
gekozen); als de kooi neerkomt de grondklap van de kooi (`kooiGrondGeluid`, kooiklap); als hij fluit
zijn eigen zinnen om de beurt, met dezelfde tekst boven zijn hoofd (`KOOI_ROEPLIJN`: "Dinner time!", "You, weak boy!",
"Down you go, Amir!"); bij het fluiten zijn vingerfluit (`sounds/kooifluit.mp3`, ElevenLabs Sound Effects, op het blaasframe van `fluit`); zijn doodskreet bij `dood_bang` al op frame 1 (de pijnscheut zit daar vooraan). Geraakt (ook bij het
breken van de kooi, en bij elke kooiman die een treffer overleeft) een boze grunt met zijn eigen stem
(`kooiGeraakt`, `sounds/kooigeraakt.mp3`, Tom, 1-1-2027). In Test 109 roept hij weer zijn binnenkomer als hij op je af komt (`kooiKapotZet`
zet `geroepen` niet meer vooraf aan).

## Sandbox

Onder Kooiman de knop **Kooi breekt (standaard)** (`data-spawn="kooiman_kapot"`): de standaard-kooiman, elk wapen breekt
zijn kooi. **Neerzetten** met Vogel en Duel geeft nog de oude kooiman.

## De art

- `bidle`, `vloop`, `vterug`, `vfluit`, `fluit`, `vecht`, `dood_bang` in `enemies/kooiman/`, met de ticks, het canvas
  (680 x 500, grondlijn 482, anker 440), de root motion van `vloop` en het blaasframe van `fluit` in `sprites.json`.
  Gemaakt met `tools/kooiman_bang.py` uit vier goedgekeurde Grok-clips in `enemies/kooiman/bron/gebogen/` (19-12-2026,
  tweede ronde; de ID's voluit in de bestandsnamen en in de kop van het script): wachten en lopen in de vechthouding,
  de overgang van de fluitpose naar de vechthouding (achterstevoren = `vfluit`) en de fluitbeweging. De startbeelden
  komen uit zijn slepen-frame met de kooi eruit (`kooiman_basis_slepen_zonder_kooi.png`), met zijn bouw in elke prompt.
  In de prompts staat nergens "whistle": dat woord gaf Grok een metalen fluitje; het geluid doet het fluiten.
- De eerste gebogen ronde (achteruit met de handen omhoog, de eerste fluit) is vervallen: Grok had hem langere benen en
  een kleiner hoofd gegeven. Sindsdien de vaste keuring: een nieuwe set naast de sets met kooi op spelmaat, en het hoofd
  gemeten met `tools/kooiman_maat.py` (SIFT op het hoofd tegen slepen en slaan; 1,00 is gelijk). Het script stelt de maat
  zelf bij tot wachten en het eind van de overgang op 1,00 staan; lopen begint op het frame dat het meest op de
  vechthouding lijkt, zodat wachten en lopen op elkaar aansluiten. De root motion is gemeten aan de staande voet.
- De duw-set (`duw`) staat sinds 20-12-2026 ook in het bandietpalet (Tom: "trek de kleuren goed allemaal"): de
  aangeleverde frames (teal hoofddoek, blauw gewaad, groene broek) staan in `bron/duw/`, `tools/kooiman_kleur.py duw`
  kleurt ze om. Breekt de kooi tijdens het duwen, dan wisselt de kleur niet meer.
- Het wrak: `tools/kooi_kapot.py` uit Grok-post `9cc21f92-4d35-4420-a35a-576f39b9d4e2`.
- Met kooi zijn herstel en duwen zelf zo'n 12 procent kleiner van hoofd dan slepen en slaan (`kooiman_maat.py`), maar
  hun voeten en lijf zijn even groot: dat is een verschil in verhouding uit Grok, niet in maat. Niet bijschalen.
- De geometrie van de sets zonder kooi staat ook vast in `KOOI_SETGEO` in de html: een `sprites.json` uit een
  oude cache kende die sets niet, dan tekende het spel ze in het grote kooi-canvas (726 x 648) en was hij ruim een kwart
  te groot.
- Ze laden alleen in een level met een `kapot`-kooiman (`kooiBangLaad`), niet bij elke kooiman.

## Nog open

- De overgang van duwen naar weglopen is een harde wissel met een flits.
- Ideeen voor later (Tom, 13-12): hij smeekt op de grond als je dichtbij komt, laat je hem leven dan staat hij weer op.

## Wapens in Test 109

Met de stokken en de schildbreker aan heb je de Gold King sticks (`testGoudStok`: `stokSkinNu` geeft `goud`,
`stokHoutNu` 3), dus ook hun schildbreuk op een schildbandiet. Met de speer is het de Shield Piercer (`spAantal`).

## Goud van zijn bandieten (31-12-2026)

Per kooiman geven alleen de eerste twee bandieten die hij roept goud (`KOOI_BANG.goudBan`): je kon hem laten leven en eindeloos verdienen. Hun kill telt verder gewoon.
Proef: `node tools/ronde_eind_test.js --deel kooiman`.
