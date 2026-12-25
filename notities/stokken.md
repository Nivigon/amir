# De stokken

Een tweede wapenset voor Amir: twee slanke stokken met een leren greep (Nguni-stokvechten), in plaats van de speer.
In Test 74 (`stokken: true`), de sandboxknop **Stokken**, en in Multiplayer als keuze per speler (zie "Het wapen" in
`notities/multiplayer.md`).

## Frames
- `karakters/amir/stokken/<set>/<set>_NN.png`, sets `rennen` (12), `staan` (1), `slag` (18), `stapslag` (28), `slag2` (27), `draaislag` (15),
  `draaiterug` (6), `blok` (13). Een gedeeld canvas 440 x 328, anker 256, grond 323, schaal 1 (Amirs spelschaal),
  alles kijkt naar links. `metadata.json` heeft de ms per frame.
- De vechtsets (slag, draaislag, draaiterug, blok) zijn groter getekend dan staan en rennen. Het spel tekent ze op
  `STOK.maat` 0,9 (`stokMaat`, `stokSetNu`): gemeten op de hoofdbreedte (0,875), de voeten (0,85) en in het spel naast
  de speersteek (0,92). Eerst stond het op 0,8, gemeten op de hoogte van het hoofd, maar dat staat in de vechtframes
  schuin en gaf een te kleine Amir. Het hitpunt (`steekDX`, `steekY`) schaalt mee; `reik` niet.
- Gebakken uit de Animeer tool Amir stokken (https://claude.ai/artifact/W4e5eqpQ5PEfBRKZPzpWog): het lijf uit Grok-clips
  met groene stokken (verwijderd), de stok als item geplaatst door de opdrachtgever, en met de tool zelf samengesteld
  (dezelfde `compose`). `plaatsing.json` is de export van de tool (per frame stok_voor en stok_achter): de bron als de
  stok later een losse laag wordt om om te kleuren of te upgraden.

## De nieuwe stok (gebrand oker)
- Donker hardhout met drie lichte ringen bij de slagkant en een grip van doek in gebrand oker (170,108,40), waarvan de
  twee slippen aan de onderkant van de grip hangen. Uit Grok (`bron/stok_grok.jpg`, de grip en de slippen in egaal geel
  #FFFF00 zodat ze om te kleuren zijn), op de lijf-frames uit de Animeer tool (`bron/lijf/`, het lijf zonder stokken).
- `tools/stok_bak.py` bakt de speelframes: dezelfde samenstelling als de Animeer tool (`plaatsing.json`: de plek, de
  draaiing en de maskers per frame), de grip van de nieuwe stok in de vuist waar de oude grip zat, 155 px lang (1,35 keer
  de oude) en 1,15 keer zo dik. Opties `--kleur`, `--lengte`, `--dikte`, `--slip`; daarna `gen-klein.py` en
  `gen-offline-manifest.py`. Het script ruimt ook de olijfgroene en paarsroze resten uit de clips op.
- Gemeten koppeling Animeer naar spel: 41 px naar links en 26 px omlaag; de vechtsets staan in de Animeer tool gespiegeld
  (naar rechts), en draaiterug is draaislag 13, 11, 9, 6, 3 en 1. Het canvas groeide mee met de langere stok:
  498 x 354, anker 285, grond 349 (`STOK.W`, `H`, `ANKER`, `GROUND`).
- De slippen zitten niet in de frames: `slip.png` hangt aan de knoop (`STOK.slip.punt`, per frame per stok x, y en of
  die stok achter Amir valt, geschreven door `stok_bak.py`). Per stok een slinger (`stokSlipStap`, `stokSlipTeken`):
  de knoop die over het scherm versnelt zwaait hem de andere kant op, de rijwind (`STOK.lucht`) blaast hem naar achter,
  een vlaag (`windAt`, `STOK.wind`) neemt hem mee. Zwaarte, lengte en demping: `STOK.zwaar`, `lang`, `demp`.

## Spel
- `STOK` (tempo, actieve frames, hitpunt en reik per slag, blok, venster, stun), `stokAanval`, `stokStap`,
  `stokBlokStap`, `stokBlokVang`, `stokBeeld`, `stokTreffer`.
- De slag loopt op `atkFrame` met `atkStok` (zoals `atkCombo`), dus `steekLive`, `steekDX`, `steekY`, `steekR` en
  `steekEind` gelden vanzelf voor elke vijand.
- De stap: onder de opzwaai van de gewone slag schuift Amir naar voren, zodat hij in de klap stapt (`STOK.stap`,
  `stokSchuif`, `stokStapK`). 90 frame-px (zo'n derde Amir) verdeeld over slag-frames 0 tot 5, langzaam op gang en de
  meeste vaart vlak voor de treffer op frame 6, met een wolkje stof bij de voorvoet op frame 5. Een gebufferde tweede
  slag stapt `vervolg` (0,6) zo ver, de counter stapt niet. Niet in de lucht en niet over de rand van een ravijn
  (`gatOp`); muren en de klif klemmen daarna zoals bij lopen. Alleen de engine: de voeten in de frames blijven staan.
  In de sandbox de knop **Stokstap** (aan of uit) om te vergelijken.
- De stapslag (doorstap): de eerste slag (niet gebufferd) is `stapslag` (28 frames, Grok-clip 3.mp4, elke tweede
  clipframe van 8 tot 62, zonder eindframe gegenereerd: met een eindframe in de oude stand wisselde Grok de benen). Het
  achterste (rechter)been stapt door en landt voor, dan de slag van boven, de klap op frame 25-27. Hij stapt niet terug
  (Tom: een versie die achterstevoren terugstapte was te traag en ongewenst); na de laatste positie staat hij in zijn
  gewone houding op de plek waar de stap hem bracht (zo'n 74 wereld-px verder). `STOK.stapslag.seq` kiest per positie
  het frame (de stap om het andere frame, voor het tempo), `STOK.ms.stapslag` per positie: de klap na zo'n 0,36 s, klaar
  na 0,53 s. Root motion: `STOK.stapslag.root` (frame-px per frame, de geplante voet vastgezet; eerst de oude voorvoet,
  na de landing de nieuwe), `stokRoot` schuift per positie met het verschil. Een gebufferde tweede slag (vanaf positie
  `buf` 19, begint op `annuleer` 21) is de gewone `slag` op de plek. De stapslag duwt een bandiet echt terug (`STOK.stapslag.knock` 250, zo'n 65 px, in plaats van de verkleinde knock van
  de reeks), en de stap houdt op met schuiven als er een vijand binnen `stop` (0,45 Amir) voor hem staat (`stokVijandVoor`),
  zodat hij niet door hem heen stapt. Gemeten met een stilstaande bandiet op 90 en 150 px: de stapslag en de tweede slag
  raken allebei (tussen 79 en 99 px na de stap). Sandboxknop **Stapslag**.
  Het canvas groeide voor de opgeheven stok: 511 x 384, anker 298, grond 379 (links 13 en boven 30 erbij; de andere
  sets zijn daarvoor opgevuld en hun slip-knopen mee verschoven). Gebakken met `tools/stok_bak.py --alleen stapslag
  --canvas 511,384,298,379`. De vlekjes op de vacht zijn op de rugframes (19-27) weggehaald (Tom). Verwerking: zie het
  projectdocument `claude/animeer_tool_stokken.md`.
- Slag 2 (16-11-2026): een tweede slag vlak na de stapslag (gebufferd vanaf positie `STOK.stapslag.buf`, begint op
  `annuleer`) is `slag2` (27 frames, eigen set): het achterste been stapt nog een keer door, de linkerstok zakt horizontaal
  achter zijn rug en zwaait vlak, op borsthoogte, zijwaarts voor hem langs (een hook); de rechterstok gaat omhoog als
  dekking. Zelfde opzet als de stapslag: `STOK.slag2.seq` (16 posities, de stap om het andere frame), `STOK.ms.slag2`,
  `root` (stokRoot schuift de wereld mee), `buf` 11, `annuleer` 14, `landt`, `stop`. De klap (posities 11-13) komt na
  zo'n 0,19 s en hij is na 0,58 s klaar, ongeveer het tempo van de oude tweede slag (0,16 s en 0,65 s). Hij stapt wel
  verder: zo'n 140 wereld-px tegen 74 bij de stapslag. Een gebufferde derde slag is weer de gewone `slag`. Schade een
  halve, net als de slag; de reeks (STOK.reeks) telt hem als de tweede treffer. Sandboxknop **Slag 2** (aan of uit).
  Herkomst: Grok-clip 4 (start = doorstap-clipframe 62, 2,4x opgeschaald) voor de doorstap, Grok-clip 5 (start = een
  tussenframe met de stok schuin voor de borst, geen eindframe) voor de zwaai; de lijf-frames staan in
  `bron/lijf/slag2_NN.png` en de stokken in `plaatsing.json` (uit de Animeer tool). In de frames zit een schuif van 110
  Animeer-px naar achteren tijdens de stap, zodat de klap met de lange stok in het canvas past; die zit ook in `root`.
  Gebakken met `tools/stok_bak.py --alleen slag2`.
  Ramen (16-11-2026, Tom: bij F rammen zag je de linkerslag niet): de derde slag mocht al op positie 14 beginnen,
  zodat de klap maar zo'n 0,12 s in beeld stond, en bij elke overgang sprong Amir terug, omdat elke set anders in
  zijn canvas staat. Nu begint een gebufferde derde slag pas op `annuleer` 15 (de klap staat zo'n 0,2 s), en houdt
  `stokAnker` de voeten op hun plek bij de overgang van de ene slag in de volgende, van slag 2 en de stapslag in de
  houding, en van slag 2 of de stapslag in het blok: de wereld schuift het verschil van `STOK.voet` (het midden
  tussen de voeten per frame, gemeten op de speelframes) mee. Van staan naar een eerste slag schuift niets. Hoe de Grok-prompts liepen: projectdocument
  `claude/animeer_tool_stokken.md`.
- Blok: C vasthouden (op een telefoon de schildknop). Vanaf blok-frame `STOK.blokOp` vangt `hurtPlayer` een klap van
  voren af (houtklap, duwtje). Dat geldt voor alles wat via `hurtPlayer` gaat, dus ook de bout van de kruisboog, de dolk
  van de bandiet en de sprongaanval van de schildbandiet (nagemeten 14-12-2026); van achteren dekt het niet. Een vang zet
  `stokBlok.gevangen`, dus daarna mag de counter.
- Een dodelijke slag op een schildbandiet is de stokexecutie: hij knielt zonder speer, Amir rent in en doet de
  draaislag, met een grote bloedspat op de lens (`EXE.stok`, zie "de stokexecutie" in `notities/schildbandiet.md`).
- De stun-counter klinkt en voelt harder: een stapel lage houtklappen met een naklap en het bloedgeluid
  (`STOK.stunKlap`), meer hitstop en schok, en een kleine bloedspetter op de lens bij het trefpunt die binnen 0,7 s
  wegtrekt (`STOK.lens`, `stokLens`, `stokLensTeken`). De lens-code van Nyundo is daarvoor algemeen gemaakt
  (`lensSpatMaak`, `lensSpatTeken`). De gewone counter (`gewoon`) houdt de oude klap.
- Twee keer slaan: na de eerste treffer met de slag wankelt een bandiet (`STOK.reeks`): geen dekking, geen aanval
  (`rust` 0,75 s) en minder ver terug (`reeks.knock` 0,7 van de gewone knockback; was 0,4, maar sinds de stap naar voren voelde dat als geen knockback), zodat de tweede slag erin gaat. Pas de tweede treffer binnen 1,1 s geeft de
  gewone dekking van 1,15 s (`BAN_INV_T`). Een druk vanaf slag-frame `STOK.buf` (6) staat klaar en de volgende slag
  begint al op frame `STOK.annuleer` (11), zonder de rest van het herstel (`stokBuf`, `stokBegin`). Gemeten met een
  robot die 8 s F ramt tegen de eerste elite: eerst 3 treffers, nu 5 en hij is dood.
- Het ritme: klap, klap, blok, counter. De slag is een halve treffer, de counter een hele (`STOK.schade`, `stokSchade`
  in `hitBandiet`; de sluipaanval blijft in een klap dood). De slag loopt op tempo 0,65 (was 0,75). Vanaf slag-frame
  `STOK.annuleer` breekt C het herstel af, zodat je na de tweede klap meteen kunt blokken. Na de reeks zet hij na
  `reeks.naRust` (0,2 s) in, het wankelen na de eerste klap is `reeks.rust` (0,5 s), en na de gewone counter wankelt hij
  `STOK.counterRust` (0,6 s), want Amir zit na de draaislag en het terugdraaien nog zo'n 0,85 s vast. Gemeten met een
  robot die het ritme speelt tegen de eerste elite (5 levens): drie rondes, Amir nooit geraakt. Van de tweede klap tot
  zijn kling op het blok zit zo'n 0,95 s, want hij moet na het terugduwtje eerst weer inlopen.
- Een bandiet die op het blok slaat glijdt niet meer door Amir heen: zijn doorschuif stopt en hij kaatst
  `STOK.blokTerug` terug (`stokBlokGestuit`, herkend aan `stokBlok.vang`, dat `stokBlokVang` ophoogt).
- De counter slaat ook in `hitBandiet` door zijn dekking (`doorDekking`), en `stokTreffer` (klap, stun) volgt alleen
  op een echte treffer.
- Counter: alleen na een gevangen klap (`stokBlok.gevangen`, gezet door `stokBlokVang` en het bericht `blokH` in Co-op, weer
  uit bij een nieuw blok): slaan terwijl je nog blokt, of binnen `STOK.venster` na de vang of na het loslaten. Een blok dat
  niets ving geeft een gewone slag (sinds 14-12-2026; daarvoor was elk blok vanaf frame 8 genoeg). De draaislag gaat
  door de dekking van de bandiet heen (`stokDoor`), daarna speelt `draaiterug`. Met `stokKeuze` kies je
  `duoKeuze.stokCounter`: `stun` (bandiet `rust` 2 s, `knock` terug, `inv` 0 en sterretjes via `stokStun`) of `gewoon`.
  Zolang `stokStun` loopt staat hij in de staande idle (wankelen, niet rennen op zijn plek), ook terwijl hij terugglijdt;
  daarna weer `run` op Amir af (`stokStunIdle`, `banIdleKlaar`: alleen als de idle-frames binnen zijn).
  Boven zijn health-balk staat dan STUNNED in geel, dat zacht naklopt en in de laatste 0,3 s vervaagt, en eronder een geel
  balkje dat in de duur van de stun leegloopt (`stunLabelTeken`, in `vijandHpBalk`).
- Een spawn met `hp` (zonder aanvoerder) geeft een bandiet zoveel levens; Test 74 gebruikt de elite-garde met 5, zoals Co-op.
- **Van de rand geslagen** (op verzoek van de opdrachtgever, 27 november 2026; sinds 20 december 2026 doet de stun-counter
  het zelf, zie hieronder): blok, stun-counter, slag. Krijgt een bandiet
  die nog gestund is (`stokStun`) een gewone slag of stapslag, en ligt er binnen `STOK_RAND.bereik` (220, eerst 110) achter zijn hielen
  een ravijn of put (`gatOp`), dan krijgt hij genoeg terugstoot om de rand te halen (`stokRandDuw`, minstens `v` maal de
  afstand, en `rust` zodat hij niet meteen terugrent). Stuit hij op de rand (`banMove`), dan schuift hij erover, wipt even en
  valt erin (`banRandVal`, met `ravijnValt` en `s.ravijnVal.b0`); hij vervaagt over `vervaag` diepte en telt als kill
  (`banDoodTel`, dezelfde tellers als `hitBandiet`). Een muur, kei of takelbrug ertussen houdt hem tegen, zonder stun of
  te ver van de rand gebeurt er niets bijzonders. Alleen de bandiet: de stun-counter stunt alleen hem. Een uitzondering op
  regel 7. Nagemeten in de sandbox met een gat in `level.gaps`: 30 en 100 px van de rand valt hij erin, zonder stun of 300 px
  ervandaan niet.
- **Ook van een galerij of dak** (op verzoek, 27 november 2026; sinds 25 december 2026 doet alleen de stun-counter zelf dit nog, de slag erna
  duwt alleen nog een ravijn in, `alleenGat` in `stokRandDuw`; de val kost 0,5, `FC_VAL.schade`): staat de gestunde bandiet in de stad op een galerij of dak en
  ligt de rand (`dropAhead`) binnen hetzelfde bereik, dan zet de slag `s.fcVal` in plaats van `randVal`, en de val van Full
  Circle doet de rest (`fcValLanding`, `fcValStart`, zie `notities/combo.md`): hij slaat eraf naar de straat, landt met stof,
  ligt `FC_VAL.rust` stil en leeft nog. Alleen als hij beneden veilig neerkomt, anders blijft hij aan de rand staan. Gemeten
  in Stad 1 op de galerij van de toren (hoogte 870): gestund valt hij naar de straat en houdt zijn levens, niet gestund blijft
  hij boven.
- **De stun zelf slaat hem eraf** (op verzoek, 20 december 2026): de stun-counter roept na het zetten van de stun meteen
  `stokRandDuw` aan (in `stokTreffer`), dus ligt er binnen `STOK_RAND.bereik` achter zijn hielen een ravijn, put of de rand
  van een galerij of dak, dan slaat de counter hem er al in of af, zonder slag erna. De terugstoot van de stun (1100) haalt
  dat bereik ook zonder de extra duw. De slag erna doet het nog steeds, voor een gestunde bandiet die toch bij een rand
  staat. Alleen de bandiet (de enige die de stun krijgt); de gewone counter (`Normal hit`) doet het niet. Nagemeten met een
  proefrit: aan een ravijn op 60 en 200 px van de rand valt hij erin, op 400 px niet; in Stad 1 op de galerij van de
  toren (870) valt hij op 60 en 180 px van de rand naar de straat en houdt zijn levens, op 400 px blijft hij boven.

## De punt zakt mee (18-11-2026)

De stapslag en de gewone slag hadden een vast trefpunt (`STOK.punt`), dat van het eerste actieve frame. In de frames erna
zakt de stok, maar de punt bleef hoog: de stapslag ging over een hyena heen (kop op 0,6 Amir) terwijl je de stok op zijn
rug zag landen, en pas slag2 (de hook op borsthoogte) raakte. Nu heeft een set een punt per positie (`STOK.puntPer`,
gelezen in `stokPunt`): de x blijft die van `STOK.punt` (het bereik naar voren is gelijk, tegen een bandiet verandert er
niets), de y is waar de stok in dat frame op die x ligt, gemeten in de frames. Stapslag 145, 191 en 201 (frames 25-27),
de slag 205 (frames 7-9); slag2 lag al goed. Gevolg: de stapslag raakt nu ook een hyena en een fosforslang (zijn trefvak
is hoger dan dat van een gewone slang); een zandslang of zwarte slang blijft voor de lage slag. Gemeten met een proef op
150, 220 en 290 px: hyena en fosfor raak op 150 en 220 (eerst nergens), bandiet ongewijzigd (raak tot 220).

## Waarom het nog niet lekker voelt (analyse)
- Staan is ontspannen, elke slag en het blok beginnen in een diepe gevechtshouding: bij elke actie springt de pose.
  Een wachthouding als stilstaan (in gevecht) zou dat gladstrijken; daar is nog geen frame voor.
- De slag duurt 0,71 s, raakt pas na 0,19 s, en daarna 0,35 s herstel plus `rust` 0,12: bijna een halve seconde dood.
  De tweede stok doet niets. (Opgelost voor een tweede slag: de buffer, zie hierboven.)
- Na een treffer stond de bandiet 1,15 s in dekking (`BAN_INV_T`), dus de tweede slag werd bijna altijd gepareerd:
  raak, clang, raak. (Opgelost met de reeks, zie hierboven.)
- In de draaislag vallen de raakframes (3 tot 6) voor de zichtbare draai (8 tot 14); de draai is uitloop, en met
  draaiterug sta je ruim een seconde vast.
- Slag-frame 6 had een paarsroze stok (een vlek uit de clip); met de nieuwe stok is die weg. Een paar paarsroze
  vlekjes bij de handen (slag 13, draaiterug) zitten nog in het lijf zelf.

## De hele stok: geen dode zone dichtbij (17-11-2026)
Elke aanval raakt met een punt plus een reik (`STOK.punt`, `STOK.reik`) tegen de doos van de vijand. Bij de stokken is die
punt per slag een vast punt op het eind van de zwaai, en bij de stapslag en slag 2 ligt hij ver vooruit (ruim 0,6 Amir).
Een bandiet is 0,64 Amir breed, dus stond zijn midden binnen ongeveer 0,3 Amir, dan ging de slag erachter langs: een dode
zone vlak voor Amir, terwijl de stok in beeld wel door hem heen ging. (De speer heeft die ook, tot 0,5 Amir, en houdt hem:
dat is de flaw van de speer, `TIP_DX`.)

Nu raakt een stokslag over de hele stok (`STOK.heel`, standaard aan): op de raakframes telt alles van Amirs midden (`pcx`)
tot voorbij de punt, alleen aan de voorkant. Een vijand met zijn midden achter Amir telt niet mee, ook al steekt zijn lijf
over Amirs midden heen. De hoogte blijft die van de punt. Het zit in twee helpers naast `steekR`: `steekVakX` (het vak in x)
en `steekOver` (raakt het vak de doos, met `steekVoor` voor de achterkant); alle raakplekken van vijanden en de bazen
gebruiken `steekOver`, de zweepman telt de hele stok als zijn schacht, en in het Duel raakt de stokslag van de andere Amir
ook over de hele stok. Doornbos, ton, takelwiel en fontein hebben hun eigen regel en zijn niet veranderd (de ton had al
`tonOnder`). H tekent het raakvak met de stokken als een pil van Amir tot de punt.

Nagemeten in de sandbox (Amir en een stilstaande bandiet vast op een afstand, een stapslag): zonder de hele stok mis op
0,05, 0,15 en 0,25 Amir en raak vanaf 0,35; met de hele stok raak op elke afstand van 0,05 tot 1; achter Amir nergens raak.
In de sandbox zet **Hele stok** (onder de stokken, naast Stokstap) het uit, om het verschil te zien.

## De ren met stokken (16-11-2026)

De oude renset (8 frames) zette de stokken per frame in een andere hoek, waardoor ze alle kanten op vlogen. Grok kon
geen guard vasthouden tijdens een ren (de armen gingen altijd pompen), dus de nieuwe renset is geknipt en geplakt:
- benen en heupen: de 12 frames van de nieuwe ren (`REN_NIEUW`, test4);
- bovenlijf: Toms guard-pose (voorste onderarm dwars voor de borst, stok schuin omhoog over de schouder; achterste arm
  achter op heuphoogte, stok schuin omlaag naar achteren), uit een Grok-still op 1728 px, op de tailleband gezet;
- leven: het bovenlijf kantelt 3 graden mee met de pas, de stokken veren 5 en 7 graden na (iets na het lijf).
Test 74 heeft `nieuweRen: true`, zodat de stokkenren gelijk oploopt met de looplus en het tempo de snelheid volgt.
Zonder nieuwe ren (de sandboxknop Stokken alleen) wordt de oude lus van 8 over de 12 frames uitgesmeerd (`stokBeeld`).
Scripts uit de sessie: /home/claude/stok/puppet2.py (tilt 3, stokken 5 en 7).
- Vuisten (16-11-2026): Grok had de vuisten om de gespiegelde diagonaal getekend. Nieuwe still van Grok vanaf een collage met de groene stokken al in de goede hoek (de handen om de stokken laten sluiten); lijf en vuisten daaruit, de vuisten als bovenste laag met gaten waar het groen zat, zodat de stok door de vuist loopt (/home/claude/stok/puppet3.py).

## Bukken en kruipen met de stokken (16-11-2026)

- Gebukt en kruipend tekent het spel met de stokken aan de sets `bukken` (12) en `sluipen` (28) uit de stokbank in plaats van
  de speerloze buk- en kruipframes (`stokLaag`, in de tekenlus gekozen waar anders `stokBeeld` niets geeft). Bukken: frame 0-7
  is het zakken (`duckT`, zoals `duckFrame`), 8-11 het vasthouden (`DUCK_HOLD_SEQ`); sluipen volgt `crawlFrame`.
- Het lijf is de bestaande speerloze set (`beweging/bukken/bukken`, `beweging/sluipen`), op schaal `JMP_S` (0,45) naar het
  Animeer-canvas gezet: midden op x 297, de grondrij (637 min `DUCK_DROP`, en 411 voor het kruipen) op y 297. Staat in
  `bron/lijf/bukken_NN.png` en `sluipen_NN.png`; de plaatsing uit de Animeer tool staat in `plaatsing.json`.
- Plaatsing (Tom): sluipen met beide stokken onderhands langs onderarm en dij naar achter, de borststok achter het lijf; als
  de hand op de grond steunt ligt de stok plat onder de hand. Bukken: de stokken hangen eerst omlaag, dan een stok bij de kin
  en de andere plat onder de geplante hand.
- Bakken: `python3 tools/stok_bak.py --alleen bukken,sluipen`, de regels `bukken` en `sluipen` in `STOK.slip.punt`.
- Vasthouden (25-11-2026): de kinstok draaide in frame 8-11 van vlak naar voren tot rechtop, dus in de ademlus
  (`DUCK_HOLD_SEQ`) zwaaide hij heen en weer, en rechtop viel de vuist achter de stok weg. Nu hebben 9-11 de plaatsing van
  frame 8 (vlak naar voren, 7 graden; de vuist beweegt in die frames hooguit een pixel), in `plaatsing.json`, in
  `bron/stokhoeken.json` (voor `stok_variant.py`) en in `STOK.slip.punt`. De winkelstokken (klauw, goud, ardhi) zijn
  voor die drie frames opnieuw gebakken, net als de vachtmaskers (`node tools/vacht_bak.js --alleen /bukken/bukken_`).

## De sprong met de stokken (01-12-2026)
- In de lucht toonde de stokspeler de speerloze sprong zonder stokken. Nu heeft hij een eigen set `springen` (7 frames,
  `karakters/amir/stokken/springen/`): de zeven sprongposes uit `beweging/jump/jump/` (staand, hurk, afzet, stijgen, top,
  vallen, landing) met de stokken erin, op Toms plaatsing uit de Animeer tool Amir stokken (export 19-11-2026, ook in
  `plaatsing.json`). `stokSprong(jf)` geeft hetzelfde frame als `jumpFrame()`, maar uit de stokbank (ook de winkelstokken en
  Kovu); is het nog niet binnen, dan de gewone sprong. `STOK.maat.springen` 1, de knopen in `STOK.slip.punt.springen`.
- Het lijf (`bron/lijf/springen_NN.png`) is het spelframe op het canvas van de Animeer tool: schaal `JMP_S` 0,45, canvasmidden
  op x 297, grondrij 637 op y 297 (dezelfde omrekening als bukken, nagemeten: IoU 1,0 op bukken_00).
- Bakken: `python3 tools/stok_bak.py --alleen springen`; de winkelstokken met `stok_variant.py ... --sets springen` (de
  gewone opdrachten uit CLAUDE.md met `--sets springen` erachter) en `stok_kovu_mix.py --sets springen`, de hoeken in
  `bron/stokhoeken.json` (rechtstreeks uit de plaatsing: hoek = rot mod 360, de knoop uit stok_bak). Vachtmaskers:
  `node tools/vacht_bak.js --alleen /springen/`. Proefrit: `node tools/stok_sprong_test.js [map] [klauw|goud|ardhi]`.

## De idle met de stokken op de schouders (25-11-2026)

- Staat de stokspeler `STOK.idle.wacht` (1) seconde stil op de grond, dan legt hij beide stokken op zijn schouders en ademt
  rustig: 18 frames in `karakters/amir/stokken/idle/`, op `STOK.idle.fps` (8), een lus van 2,25 s (`stokIdleT`, in
  `stokBeeld`). Lopen, springen, bukken, slaan of blokken zet `stokIdleT` terug en hij staat weer in `staan`. De slippen
  hangen aan de knoop onder de handen (`STOK.slip.punt.idle`).
- Ook met de winkelstokken: `stokBankMaak` laadt de idle in elke bank (de set zit niet in `STOK.sets`, die gaat ook langs
  `stokhoeken.json`), en `stokBeeld` haalt hem met `stokUitBank('idle', f)`. Klauw, goud en ardhi komen uit
  `tools/stok_idle_variant.py`: dat neemt het stokmasker (`uit/idle_NN_stok.png`) en de lijn per stok (`punt.json`,
  `lijnen`) uit `stok_idle_maak.py`, haalt de oude stok uit het lijf en legt de winkelstok eronder, met het lijf (de vuisten)
  erover. De outfits werken voor de gewone, goud en klauw (vachtmaskers in `karakters/amir_vacht/`); ardhi staat niet in de
  lijst van `vacht_bak.js`, net als bij de andere sets.
- Bron: de Grok-lus `bron/idle/grok_9771961b.mp4` (groene stokken op magenta), gemaakt met `tools/stok_idle_maak.py`:
  het groen wordt omgekleurd naar de stok (hout, oker aan het onderste kwart), niet weggeknipt, want de vuisten sluiten
  om de stok. De knipper in de clip is eruit (de ogen uit het buurframe). De winkelstokken daarna: `python3
  tools/stok_idle_variant.py <map> --rij 1 --uit stokken_klauw` (goud `--rij 3`, ardhi `--rij 0 --plaat
  design/ardhi/bron/stok_schoon.png`). Proefrit: `node tools/stok_idle_test.js [map]`.
- De overgang en de draai (25-11-2026): na de wacht zwaait hij de stokken eerst op zijn schouders (`idle_in`, 21 frames op
  `STOK.idle.inFps` 14), dan ademt hij op 5 fps, en na elke `STOK.idle.lussen` (3) lussen draait hij de stokken langs zijn
  heupen en legt ze terug (`idle_draai`, 43 frames op 12 fps). Y (met de stokken, stilstaand) doet de draai op verzoek
  (`stokFlex`, `stokFlexVan`); staat hij nog niet op de schouders, dan eerst de overgang. In de sandbox met de stokken is Y
  dus de draai, niet het oefendoel. Bron: `bron/idle/grok_overgang.mp4` en `grok_draai.mp4` (groene stokken), gemaakt met
  `tools/stok_idle_extra.py`: dat kleurt het groen om (de grip aan de kant van de vuist: een los stompje voorbij de vuist,
  of een kort stuk huid op de lijn), zet de voeten vast op die van de idle (in de clip stonden ze in de overgang 2 a 3 px
  lager en sprongen ze aan het eind omhoog) en schrijft de stoklijnen (`staven_extra.json`) en maskers voor de
  winkelstokken: `python3 tools/stok_idle_variant.py <bronmap> --set idle_in` (of `idle_draai`) met de gewone opties.

## De grondklap (16-11-2026, Test 76)

Met de stokken in de lucht omlaag plus aanval (`GK`, `gkKan`, `gkStart`, `gkLucht`, `gkLand`, `gkStokStap`, `gkInslag`,
`gkUpdate`). Alleen in een level met `grondklap: true` of met de sandboxknop **Grondklap** (`sbGrondklap`), naast de stokken.
- Frames: set `grondklap` (26 frames, Grok-clip deze.mp4: begin lucht_links, tussenframe tussen_links met de armen geladen
  achter het hoofd, eind inslag_links met het hoofd tussen de stokken), gebakken met `tools/stok_bak.py --alleen grondklap`
  uit `bron/lijf/grondklap_NN.png` en de stokken uit `plaatsing.json` (startplaatsing uit het groen van de clip; op de
  laatste frames schuift de stok 28 px door de vuist omlaag, zodat de vuist bovenop zit en de punt bij de grond komt).
  `STOK.grondklap.seq` kiest per positie het frame: 0-8 de opzwaai, 9 het tussenframe, dan 17, 19, 21, 23, 24 en 25 (het
  contactframe). Frames 10-16 (het neerkomen van de benen) zitten in de set maar spelen niet: die vallen in de val.
  `STOK.grondklap.voet` zet in de luchtframes de voeten op de echte hoogte (de clip heeft de sprong erin).
- Verloop: in de opzwaai hangt hij stil (`pvh` 0, posities 0-8, zo'n 0,3 s), daarna houdt hij het tussenframe vast en valt
  hij met `GK.val`. Bij de landing (`updateJump`, `gkLand`) springt hij naar positie 10, en op positie 15 (het contactframe)
  is de klap (`gkInslag`): hitstop, schok, stof bij allebei de stokpunten (ook om te verbergen als een punt de grond net niet
  raakt), steentjes, het geluid, en de golf. Het contactframe blijft 320 ms staan, dan de gewone houding (geen opkomen: de
  freeze en de golf dekken de wissel), en `GK.koel` afkoeling: 8 s, een grondklap per 8 s. In de actiebalk staat hij
  als vak `grondklap` (toets ↓+F, de taartpunt telt af); probeer je hem te vroeg, dan schudt het vak en sla je gewoon.
  Geraakt worden breekt hem af.
- Het geluid (gerecycled): `brutus_inslag`, `kooihitground` en `ton_zwaar` tegelijk, twee lage houtklappen en een korte
  beving (`bavBeving`).
- De golf: begint bij de punt van de voorste stok (`STOK.punt.grondklap`), rolt met `GK.golfV` vooruit tot het gekozen
  bereik (`GK.bereik`, in Amir-hoogtes: kort 1, middel 2, lang 4) of tot een trede of terras (30 hoger of lager). Hij raakt
  via het vak van de lage zwaai (`gkVak` als `swbox`, met een nieuwe `sweepId`), dus elke vijandsoort met de lage zwaai
  doet mee, een keer per klap. Op de klap van vlak achter Amir tot de stokpunt, daarna alleen de strook die het front net
  passeert (wie er later inloopt krijgt niets). Schade via `fcHalf` (`gkSchadeOp`): de gekozen schade (0,5, 1 of 1,5) in
  plaats van de hele treffer van de handler, recht onder hem (tot `GK.onderR` voorbij de stokpunt) `GK.onder` erbij.
  Daarna (`gkNaTreffer`) terug met `GK.knock` (onder hem `knockOnder`), wankelen `GK.rust` en traag `GK.traag`; slangen en
  schorpioenen wippen omhoog (`gkH`, in hun tekencode).
- Beeld: de bult in de vloer is de truc van Nyundo (`gkGrondTeken`, voor Amir getekend), stof met de deeltjes van Nyundo
  (`bruStofDeeltje`/`bruStofStap`/`bruStofTeken` op `gkFx`) en eigen steentjes (`gkStofTeken`, na de vijanden).
- De vloer van de klap (02-12-2026): de klap valt op de vloer waar Amir geland is (`ph`, hij staat op dat moment), niet
  op `vloerBij`. Dat is de vloer van een vijand: hij kent geen kei of kraamdak, en een galerij telt daar 15% korter aan
  elke kant, dus het stof, de bult en de golf kwamen op de straat eronder. `gkBoven` (de halve Amir die nodig is) meet
  nu ook tot wat zijn voeten echt dragen. De steentjes blijven op een vloer die `vloerBij` niet kent (`ken` in `gkSteen`),
  en het raakvak (`gkVak`) staat op de vloer van de klap (`gkRaak.vloer`), ook als Amir er al vanaf springt.
- Op een doek (02-12-2026): landt hij met de grondklap op de luifel bij de put, de doek van een kraam of een springdoek
  (`p.luifel`, `p.veer`), dan is er geen klap: `gkLand(plat)` breekt hem af zonder afkoeling (een klap van de zonnestraal
  telt niet mee) en de doek werpt hem zoals altijd. Eerst kwam de klap pas in de lucht na de worp, met het stof en de
  golf op de vloer eronder.
- In Co-op (16-11-2026): elke stokspeler heeft de grondklap (`mpWapenLevel` zet `grondklap`), met 5 s afkoeling
  in plaats van 8 (`GK.koelCoop`, `gkKoelDuur`; het vak in de actiebalk volgt dat). Zie "Het wapen" in `notities/multiplayer.md`.
- **De kit: de grondklap in stukken (4 december 2026).** Op verzoek van de opdrachtgever: wat er live stond (een halve
  treffer op iedereen in 2 Amir, met Ground slam: heavier een hele en 1,6 keer terug) is het plafond, verdeeld over een
  zwakkere basis en drie upgrades in de winkel van Co-op (reeks `gk`, in elke volgorde 40, 50 en 60, `MPC_KIT_PRIJS`). Het
  bereik blijft overal 2 Amir. Basis: 0,5 schade, hooguit `GK.rang.basis` (2) vijanden, de gewone terugduw. **heavier**
  (`slam`): 1 schade en tot `GK.rang.zwaar` (3). **wide quake** (`wijd`): iedereen. **shockwave** (`schok`): 1,6 keer terug
  (`gkSchokNu`; eerst gaf heavier dat ook). Het maximum zit in `zwaaiVak`: is het vak dat van de golf (`gkVakNu`) en raakte
  de golf er al `gkRaak.max` (`gkMaxNu`, `gkGeraakt` telt wie `sweptId === sweepId` heeft), dan raakt hij niemand meer; de
  golf rolt naar voren, dus het zijn de eersten die hij tegenkomt. Stof en dreun groeien mee (`GK.groei`, `gkGroeiNu`,
  `gkMaatK`, per golf `g.k`, en in het bericht `gk` als `k` voor de anderen). Buiten de winkel (de levels, Test 76, de
  stoktribe) is alles zoals het was (`kitKoop` geeft null). In het Duel alleen heavier; daar is het stof met heavier vol.
  Sandbox: **Slam rank** naast Grondklap (`sbKitGk`, `SB_SLAM_RANG`: live, base, heavier, wide quake, shockwave, all).
  Gemeten op vijf bandieten op een rij: base raakt er 2, heavier 3 voor een hele, wide quake en live alle vijf, shockwave 2
  en ver terug, all alle vijf voor een hele en ver terug.
- Keuze in Test 76 (`gkKeuze`): `duoKeuze.gkBereik` en `duoKeuze.gkSchade` in het instellingenscherm.
- Het stof (16-11-2026): drie soorten, in Test 76 te kiezen onder **Slam dust** (`duoKeuze.gkStof`, `gkStofSoort`).
  `nu` (Current) is het oude stof (`gkKlapStofNu`). `kam` (Growing crest): een kleine kroon op de klap, en
  de golf gooit stof op dat hoger wordt naarmate hij verder rolt (aan het eind zo'n twee Amir), met een hoge pluim
  (tot zo'n drie Amir) waar hij ophoudt, ook tegen een trede (`gkGolfStof`, `gkPluim`). `kroon` (Crown and ring): het stof spuit in een V omhoog (55 tot 72 graden, sneller is hoger
  en verder), een lage ring rolt over de grond weg en de diepte in, en een lage stofrol loopt met de golf mee
  (`gkKlapStof`). De getallen komen uit de mock-ups (Amir 90 px hoog), `gkWolk` zet ze om naar de wereld.
  De diepte: een stofdeeltje kan een `z` hebben (-1 ver, +1 dichtbij, `GK.diep` Amir naar voren) en eigen `zw`
  (zwaarte), `rem` en `vz`; `bruStofTeken` met `kant` tekent de wolken achter de looplijn voor Amir (`gkStofAchter`) en de
  rest na de vijanden. Zonder die velden (Nyundo) is alles zoals het was.
- Sinds 16-11-2026 is `kam` (Growing crest) de standaard, en de wolken zijn per soort groter (`GK.stofMaat`: kam 1,1,
  kroon 1,2, nu 1), gekozen in de stofproef (een artifact met een beeld uit Test 76 en schuifbalken).
- **Afspraak voor later:** bij elke upgrade van de grondklap (een talent of een sterkere versie) groeien het stof en het
  geluid mee: grotere en hogere wolken (`GK.stofMaat`, en de hoogte van de kam en de pluim in `gkGolfStof`/`gkPluim`) en
  een zwaardere dreun (`GK.vol`, langer beven, meer schok en freeze). Een idee om erbij te nemen: hetzelfde laten
  meeschalen met hoe diep Amir valt voor de klap (een hupje 80%, van een terras tot 150%, niet verder).


## De lage slag (16-11-2026)

Gebukt (omlaag) plus aanval met de stokken, in elk level met stokken en in Multiplayer (`stokLaag`, set `laag`). Een hand
blijft met de stok op de grond, de andere slaat van boven naar voren omlaag tot de punt ver voor hem de grond raakt. Een
kant op en een vijand (de punt, `STOK.punt.laag`, `reik.laag`), anders dan de lage zwaai van de speer die naar beide kanten
alles laag raakt. Hij kost een lading van de lage zwaai (`swLading`, het vak in de actiebalk), en tijdens de slag blijft hij gebukt staan
(zoals de zwaai). De lage zwaai van de speer zit er met de stokken niet in, ook niet in de stoktribe.
- Schade (17-11-2026, Tom: anders opende je elk gevecht met een gratis heel leven): op een bandiet doet alleen de punt op
  afstand de hele schade (`STOK.schade.laag`, 1); staat hij dichter dan `STOK.laag.ver` (170 wereld-px, midden tot midden)
  dan een halve (`STOK.laag.dicht`) (`laagSchade` in `stokSchade`). Hardwood sticks telt niet mee. Slangen, fosforslangen,
  schorpioenen en hyena's zijn in een klap dood, ook met een health-balk (`laagDood`, in `enemyTakeHit`, `hitHyena` en
  `fosforRaak`). Gemeten: bandiet op 230 px 3 naar 2, op 110 px 3 naar 2,5, hyena met 3 levens dood.
- De stoktribe: omlaag is daar ook mediteren (STRAAL). Slaan breekt de meditatie (ook de trance) af en is dan de lage slag;
  vroeger hield de trance Amir vast (`amirVast`) en deed F niets. Dat geldt ook in een straal.
- Frames: 23, uit Grok-clip 2.mp4 (begin de bukpose, eind de klap, zie `claude/lage_slag_stokken.md` in het project):
  clipframes 0, 10-24 per 2, 34 (de tell), 54-87 per 3 en 89 (de klap). Lijf in `bron/lijf/laag_NN.png` (niet gespiegeld,
  hij kijkt naar links zoals bukken), de stokken in `plaatsing.json` (startplaatsing uit het groen; in de laatste frames
  vlakker gedraaid rond de vuist zodat de spelstok van 155 px de grond raakt en er niet door gaat). Gebakken met
  `tools/stok_bak.py --alleen laag`, maat 1 (gelijk aan het bukken).
- Tempo `STOK.ms.laag`: de arm omhoog (0,2 s), de tell (0,11 s), de slag (0,24 s), de klap op positie 20-22 (zo'n 0,55 s na
  de druk), dan 0,26 s vast. Actief `STOK.actief.laag` 15-22 (26-11-2026, Tom: hij raakt wat de stok in beeld raakt): de
  punt per frame in `STOK.puntPer.laag`, gemeten in de frames, zodat de neergaande zwaai ook een vijand hoger op raakt,
  bijvoorbeeld op een galerij vanaf een rieten dak. Daarvoor raakte alleen de klap op de grond (20-22).
- Proefrit: `tools/laag_test.js [map]` (een slang voor hem, bukken, slaan, schermafdrukken).
- Wegzakken (16-11-2026): in de clip zakt de hele Amir midden in de slag tot 28 px (frame 9-12) en vallen zijn voeten
  onder de rand van het Animeer-canvas, daarna komt hij 5 px hoger uit dan hij begon. In het spel zakte hij zo door de
  vloer. `tools/stok_bak.py` zet dat recht (`VAST`): de stok op de grond volgde het zakken in de plaatsing, dus per frame
  schuift alles zoveel omhoog dat die stok op de hoogte van frame 0 blijft, en onder de snijrand komen de voeten van
  frame 22 (daar zijn ze heel). De bronframes en `plaatsing.json` blijven zoals ze zijn.

## De zonnestraal (16-11-2026, Test 77)

Mediteren in een bundel zonlicht en dan even ontketend: de Sun Lion. Alleen met de stokken. `STRAAL` (de naam `ZON` is de
zonneschijf in de lucht), `straalUpdate`, `straalTeken`, `straalAmirTeken`, `straalBij`.
- Een level zet stralen met `zonnestralen: [{x, h}]` (`h` voor een straal op een galerij of dak, zonder op de grond); in de
  sandbox zet **Zonnestraal** er een anderhalve Amir voor Amir neer, **Zonnestralen weg** haalt ze weg.
- Mediteren: met zijn midden in de straal (`STRAAL.breed`), op de grond, stil (geen links of rechts), omlaag vasthouden,
  `STRAAL.medi` (3 s). Een treffer, een aanval, bewegen of loslaten zet het op nul. Stofjes trekken naar hem toe
  (`straalMotes`) en een ring boven zijn hoofd loopt vol. Het beeld is voorlopig het gewone bukken.
- Ontketend (`straalBurst`, `STRAAL.burst` 6 s, geluid `zegelontdek`): geen blok (in `stokBlokStap`, dus ook geen counter),
  `STRAAL.schade` 2 op elke stokslag (`stokSchade`) en de grondklap (`gkSchadeOp`), lopen maal `STRAAL.loop` 1,35, opsprong
  maal `STRAAL.sprong` 1,48 (in `takeOff` en de afzet in `updateJump`; de hoogte wordt 444, de galerij ligt op 401, gemeten),
  en `STRAAL.klappen` (2) grondklappen los van de afkoeling (`straalKlappen`, `gkZon`: zo'n klap zet `gkKoelT` niet), op het
  lange bereik. Gouden gloed om zijn rand (de truc van de woede, `straalGloed`), en SUN LION met de ring die leegloopt.
- Uitgeput (`straalMoe`, `STRAAL.moe` 3 s, geluid `brutus_adem`): geen grondklap (`gkKan`), lopen maal `moeLoop`, opsprong
  maal `moeSprong`, de rol maal `moeRol`, een slag `moeSlag` keer zo traag en het blok `moeBlok` keer zo traag. TIRED met een
  grijze ring. Daarna kan het in elke straal opnieuw; een gebruikte straal is zwakker zolang het loopt.
- De trance (16-11-2026, `straalTrance`): na `STRAAL.instap` (0,35 s) omlaag sluit Amir zich af van de wereld en roept hij Tau
  op, de leeuwengod (TAU boven de ring). Vanaf dan zit hij vast (`straalTrance` in `amirVast`, hij blijft geknield in `canDuck`,
  geen blok) tot hij losbarst; loslaten, bewegen of een treffer breken het niet meer af. Een treffer kost
  `STRAAL.trance.schade` (0,5) keer en duwt hem niet weg (in `hurtPlayer`, `straalTranceSchadeK`). De wereld om hem heen wordt
  donker (`STRAAL.trance.dim`, `straalDimNa`, na de lichtlaag; in `straalAmirTeken` tekende de wereld er weer overheen). Het idee
  van de opdrachtgever: een afweging, schade incasseren of eerst een plek zoeken waar niemand je ziet (Test 77 heeft `sneak`, en
  stilzitten is stil). Bij het losbarsten een gouden ring (`straalLosbarst`, `straalGolf`).
- Tau zelf (16-11-2026, `TAU`, `straalTauNa`, `tauBrul`): een leeuwenkop in grijswit tribal lijnwerk boven Amir, recht van
  voren. In de trance komt hij langzaam op (het rustige frame, tot `TAU.op`, en hij ademt) en groeit hij van `TAU.klein` naar
  volle grootte, eerst traag en steeds sneller (`TAU.versnel`, de macht van de groei), bij het losbarsten brult hij
  (`TAU.fps`), houdt de brul `TAU.vast` s vast, groeit iets (`TAU.groei`) en vervaagt omhoog (`TAU.weg`). Getekend na de
  verduistering (`straalDimNa`), zodat hij in het donker licht geeft, met een zachte gloed. De frames (`karakters/amir/tau/`)
  komen uit de Grok-clip `bron/tau_brul.mp4` via `tools/tau_leeuw.py`; een andere kleur is `KLEUR` in dat script.
  Bij de brul klinkt `sounds/tau_brul.mp3` (ElevenLabs, `straalGeluid.brul`, `STRAAL.vol.brul`), naast het geluid van het
  losbarsten. Het werkt net zo bij mediteren zonder straal (omlaag, de stoktribe): dezelfde trance en hetzelfde losbarsten.
- Twee kandidaat-talents, voorlopig alleen sandboxknoppen (`STRAAL.talent`, `sbzonterug`, `sbzonbarst`), nog niet in een boom:
  **Trance: schade terug** (`STRAAL.terug`, de helft van de trance-schade komt terug bij het losbarsten, tot het maximum) en
  **Trance: uitbarsting** (`STRAAL.uitbarst`: alles binnen 3,2 Amir op zijn hoogte vliegt weg en is even traag, zoals na de
  grondklap; slangen en schorpioenen wippen. Geen schade.)
- De grondklap heeft nu altijd `GK.koel` 8 s afkoeling (was 1 s), ook in Test 76.
- Test 77 (stad bij dag): een straal om te proberen, een lange galerij op 401 zonder kraam, trap of lift (alleen ontketend
  kom je erop, met een bandiet en een kalebas boven), een pleintje met drie bandieten en een straal in het midden, en een
  elite met vijf levens met een bandiet erachter.
- De dubbele schade geldt voor de bandieten (`hitBandiet`) en voor alles wat de grondklap raakt; een stokslag op een andere
  soort telt nog gewoon.

## Test levels sticks

Alle stoklevels staan in een eigen reeks, `STOK_LEVELS` (Test 74, 76, 77, 91 en 92), met een knop onder Levels (`btnStok`,
`menuStok`, `cardsStok`). Net als de Test levels zonder tribekeuze en met alle abilities (`testReeks`). Elk heeft
`onstKeuze`: aan het begin en na R kies je **Lives** of **Invulnerable** (`duoKeuze.onst`, in `onsterfelijk()`); dat kwam
in de plaats van de vaste `onsterfelijk: true` van Test 74 en 76.

## De stoktribe: Bhubesi met de stokken in de episodes (16-11-2026)

Een eigen kaart op het keuzescherm, `bhubesi_stok` in `TRIBE_CONFIG.tribes` (`stokken: true`, `blokKoel`, `zon`), naast Bhubesi
met de speer en zijn oude boom. Gekozen door de opdrachtgever: een tribe met de speer en de oude talents, een met de stokken
en nieuwe talents.
- `tribeStok()`: een run met een tribe met `stokken`, niet in de sandbox, Multiplayer (`pvp`), de Test van de Maker
  (`mkTestActief`) of de Test levels (`testReeks`). `stokTribeLevel(level)` zet bovenin `restart` `stokken`, `geenSpeer`,
  `rugMax: 0` en `grondklap` op het level (zoals `mpWapenLevel`), en laadt de stokken en de grondklap voor `laadPoort`;
  `stokLaadLevel` doet het ook al bij `setLevel` als de tribe dan al vastligt.
- Speren pakken doet hij niet: `rekBij`, `skeletBij` en `losBij` geven niets met de stoktribe.
- Talents gelden alleen in zo'n run (`stokTalent`, `stokTalentWaarde`): in de Test levels sticks doen ze niets, ook al
  geven die alle talents.
- Het blok: na het loslaten pas na `stokBlokKoel()` weer (`blokKoel` 4 s, min `koelMin` van Quick Guard en Ready Guard),
  `stokBlok.koel`, `stokBlok.vast`; een druk tijdens de afkoeling schudt het vak `schild` in de actiebalk, dat de taartpunt
  en de seconden toont. Elders (Test 74, Co-op, sandbox) is de afkoeling `STOK.blokKoel` (2 s, was 0).
- Het blok houdt het hooguit `STOK.blokMax` (3 s, tot 13-12-2026 4 s) vol, overal (2-12-2026, op verzoek): dan zakken de stokken vanzelf, begint
  de afkoeling en opent de counter niet. C opnieuw drukken mag pas na loslaten (`stokBlok.duur`, `stokBlok.op`); terwijl
  het blok staat loopt de taart van het vak `schild` leeg.
- De grondklap: `GK.schade.licht` (0,5) vast, ook als `duoKeuze.gkSchade` anders staat; Heavy Slam `schade` 0,5 erbij en
  `knock` 1,25, Crushing Slam `knock` 1,2 (samen 1,5) en `traagK` 0,9 (`gkRaak.traagK`, `s.gkTraagK`, `s.traagK`: het
  tempo van de bandiet zolang hij traag is maal dit; alleen de bandiet kent `traag`).
- Mediteren zonder straal (16-11-2026, op verzoek geen losse ability meer, geen G en geen leeuwknop): omlaag vasthouden
  is het begin. Zodra hij stil op de grond bukt zet `straalUpdate` `straalVrijZ`, een straal op de plek van Amir die niet
  in `straalLijst` staat; de meter loopt en Tau komt op. Deze vrije trance zet hem niet vast (`straalVast` in `amirVast`):
  loslaten, bewegen of slaan breekt hem af en kost niets, zodat gewoon bukken, kruipen en de lage zwaai blijven werken.
  Een treffer breekt hem niet (half schade, zoals in de trance). `straalVrijKeer` (gezet in `straalReset`, `stokZonKeer`: `zon.keer`
  plus Second Sun en Sun King) gaat eraf bij het losbarsten. De duur is `straalBurstDuur()` (`zon.burst` 5 plus Long Roar 2).
  Vak `zon` in de actiebalk met de teller en de meter (toets ↓); op de telefoon geen leeuwknop, het bukken is de knop. Een straal in het
  level (`zonnestralen`) werkt daarnaast gewoon, met omlaag en zonder dat het een keer kost.
- Ontketend geen dubbele schade voor de stoktribe (`straalSchadeK`); Sun King geeft een halve erbij op een stokslag
  (`stokSchade`, dus op de bandiet; een slag op een andere soort is al een hele) en `stokDoor()` laat dan elke slag door
  een parade.
- Houten plaatjes zijn er nog niet: het teken in `TB_TEKEN` (twee stokken, een golf, de zon).

## De klauwstokken (19-11-2026)

Een tweede stokset: de witte botstok met de rode grip en de leeuwenklauw aan de punt (rij 1 van
`karakters/amir/stokken/bron/stokken_vet_grok.jpg`, de plaat met vier stokken van Tom: ijzer, bot, bloedoker, goudkoning).
Te koop in de winkel van Co-op als **Lion Claw sticks** (zie `notities/multiplayer.md`).
- `karakters/amir/stokken_klauw/`: dezelfde sets, frames en canvas als `stokken/`, plus een `slip.png` in het rood van de grip.
  Ook in `klein/` (de frames zijn lager dan de drempel van `gen-klein.py`, dus een gewone kopie).
- Gebakken met `tools/stok_variant.py --rij 1 --uit stokken_klauw --grip 125,30,35`, niet met `stok_bak.py`: het haalt de
  gewone stok uit de gebakken speelframes en zet de nieuwe in dezelfde vuist en hoek. Zo zit hij ook in de ren (die niet uit
  `plaatsing.json` komt). De plek per frame staat in `bron/stokhoeken.json` (gevonden door de gewone stok langs de knoop uit
  `STOK.slip.punt` op elke hoek te leggen; de ren op vorm, met een vrije maat en 8 px langer uiteinde). Een andere stok van de
  plaat is een andere `--rij` en `--uit`, plus een `xxxDir` in `STOK` zoals `klauwDir`.
- Krijgt de gewone stokset nieuwe frames of een nieuwe set, dan moet `stokhoeken.json` mee voor `stok_variant.py` de nieuwe
  frames kan wisselen (`stok_bak.py` schrijft de regels van wat hij bakt zelf,
  rechtstreeks uit de plaatsing; alleen de ren is ooit op vorm gezocht en blijft staan).
- In het spel: `STOK.skins` (naam is de sleutel in `pvp.coop.koop`, met `dir` en eventueel een eigen `slip`-maat).
  `stokUitBank(set, f)` geeft het frame van de stok die je hebt als het binnen is, anders het gewone; ook in de stokexecutie.
  De slippen via `stokSlipNu` (beeld en maat).
- Tweede skin: `stokken_goud/` (rij 3, de zwarte stok met het gouden leeuwenkopje), gebakken met
  `tools/stok_variant.py --rij 3 --uit stokken_goud --slip 24,30,12`. De kwast van gouden manen die op de plaat onder de grip
  hangt gaat niet mee in de stok: het script knipt hem eruit en maakt er de `slip.png` van, zodat hij aan de knoop slingert
  (maat in `STOK.skins.goud.slip`).
- Bekende restjes: in slag 6 (de veeg) staat de oude stok nog als vage veeg, en in de laatste frames van de draaislag is de
  stok achter de rug op een paar plekken onderbroken. De kop van de klauw steekt in een paar hoge frames (stapslag) net boven
  het canvas uit en wordt daar afgesneden.


## De outfits van de stoktribe: broek en leeuwenvacht (23-11-2026, Test 92)

Op verzoek: voor de stoktribe niet alleen een andere broek maar ook een leeuwentint op de vacht, zodat spelers in Co-op
beter uit elkaar te houden zijn. Eerst per broekkleur een tint; die vond de opdrachtgever niet stoer genoeg (te fel, niet
zoals de outfits van Mkuki). Daarna heeft hij zelf zes outfits samengesteld in de Bhubesi outfit-maker (een artifact met
het echte stokframe en dezelfde kleurberekening) en ze een naam gegeven (`VACHT.outfits`):

| outfit | broek | vacht |
| --- | --- | --- |
| Homefinder | paars (het tenue zoals het is) | tawny (zoals hij is) |
| Ice Warder | indigo | wit |
| Dawnbreaker | zwart | blond |
| Firedancer | ossenbloed | goud |
| Moss Cleaver | olijf | as |
| Show Stopper | bloedrood | zilver |
| Cinder King | antraciet | vuurrood |

Cinder King kwam er op 04-12-2026 bij (ontwerp D; heette eerst even Firemane, vandaar de id `firemane`);
de maskers hangen niet van de outfit af, dus er hoefde niets opnieuw gebakken te worden.

De namen in Title Case, zoals ze in het spel staan. Ice Warder is indigo, ook al lijkt dat op het kleed van de bandiet: de
keuze van de opdrachtgever.

Hoe: een outfit is voor `broekLap` een "broekkleur" (`vachtKl`: de broek als `h`, `s`, `v` zoals bij `BROEK`, en `vacht`
met `dh`, `s`, `v`; Homefinder heeft geen broek en geen vacht, dus geen lapje). `broekLap` maakt in hetzelfde lapje ook de
vacht. `vachtMasker` zoekt per frame de vacht (licht, beige tot goud, niet fel: zo blijven de leren handvatten van de
stokken buiten), houdt alleen grote stukken, maakt de gaten dicht (de vlekjes, de contour erbinnen) en neemt de rand in de
schaduw mee. De kleur: tint plus `dh`, verzadiging maal `s`, helderheid maal `v`; hoe donkerder de pixel, hoe minder hij
meekleurt (`VACHT.donker`). Het lapje heeft een eigen id (`<outfit>_vacht`), los van de gewone broek in de cache.

Het paars (23-11-2026): met een donkere broek bleef er paars over, het achterbeen achter een stok (een los stuk, kleiner
dan `BROEK.eiland` van het grootste, dus weggegooid als "vuist") en een paarse lijn langs de rand (`BROEK.rand` liet de
buitenste 2 px origineel). Met een outfit (`kl.vacht`) geldt daarom `VACHT.eiland` (0,04) en kleurt de rand mee, behalve
het magenta van de key-rand (tint 300 en hoger). Nagemeten met een script over 281 frames (alle stokanimaties, springen,
rollen, trap, bukken, sluipen, idle) en alle outfits: nergens meer dan 3% paars over, op de oude sluipframes met de speer
na (die gebruikt de stokspeler niet).

Nu alleen in **Test 92: Lion pelts** (`vacht: true` naast `broekKeuze`): bij elke start en na R kies je een van de zes
outfits, het voorbeeld is het staande stokframe. Sinds 23-11-2026 ook in Co-op, Co-op solo en City Survival (de lobby,
`MP_VACHT`), met de maskers vooraf gebakken in `karakters/amir_vacht/` (`tools/vacht_bak.js`, `VACHT_BAK`): zie "De outfits
van de stoktribe in Co-op en Survival" in `notities/multiplayer.md`. Een wijziging aan `vachtMasker`, `BROEK` of `VACHT`
vraagt dus opnieuw bakken.

**Een stok die er in het spel bij komt (11-12-2026).** Een gekochte stok (Lion Claw, Gold King, Ardhi's Grip) of Kovu
heeft eigen frames, en die waren niet vooraf in de outfit gekleurd: tot het masker van elk frame binnen was, liep Amir in
het oude tenue rond (gemeten: 94 beelden zonder outfit na een aankoop). Nu zet `stokSkinLaad` de nieuwe bank meteen in de
rij die het spel na het laden afmaakt (`stokSkinWarm`, `NA_WARM`; sinds 25-12-2026 wisselt hij pas als alles klaar is, `WAPK` in notities/wapens.md), en tot een frame gekleurd is toont `stokUitBank` het
gewone stokframe, dat al op kleur is (`stokLapWacht`); voor een teamgenoot doet `stokAnderBeeld` hetzelfde.

## Kovu, War Veteran's Scar (01-12-2026)

In Co-op rolt het team om Veteran's Axe, alleen de stokken (`notities/rollen.md`). De drop van Reinier (het ontwerp, de drop en de breek-animatie staan in het project: `claude/reinier_drop_bijl.md`). Je
draagt een Kovu naast je andere stok: wat die stok doet blijft (`stokHoutNu` geeft zijn nummer, `KOVU.naast`), Kovu komt
erbovenop. Het paar (twee Kovu's, de War Veteran-skin) is nog niet gebouwd.
- Omsingeld: `KOVU.vanaf` (3) levende vijanden binnen `KOVU.bereik` (2,5) Amir aan elke kant, op zijn hoogte (`kovuTel`).
  Dan ontwaakt hij (`kovuWakker`, `KOVU.na` s naloop tegen geflakker): de stem van de veteraan (sinds 02-12-2026: `sounds/kovu/wakker1` tot `3`, grom, lach of "Amka" op de doffe klap, dubbele knikkerzak, `kovuOntwaakSpeel`, zie `sounds/kovu/README.md`; was alleen `sounds/bijl_grond.mp3`) (geen freeze,
  lastig in Co-op), een groene ring aan zijn voeten en de groene gloed (in het gloedblok van de woede, `kovuGloed`) die
  met `KOVU.af` per seconde wegebt.
- Vijanden in die cirkel `KOVU.traag` (15%) trager: hun hele update krijgt een kleinere dt (`kovuTraagK`), dus lopen,
  uithalen en slaan. Sinds 01-12-2026 alle vijanden: bandiet, schildbandiet, slangen, fosforslang, schorpioen, hyena, kooiman,
  kruisboogbandiet, zweepman en Reinier (v1 en v2); niet de bazen. Hun
  projectielen ook, als de schutter zelf in de cirkel staat: het gif (`venom`), de bout (`krbPijlen`) en de dolk (`banDolken`)
  onthouden van wie ze zijn (`van`) en vliegen met `kovuTraagK(van)`. Een schutter buiten de cirkel schiet gewoon.
- De vertraagde vijanden krijgen een groene rand om hun silhouet (02-12-2026), zodat je ziet wie er in de cirkel staat:
  `kovuVijandGloed` (vanuit `kovuStap`) zet per vijand `s.kovuG`, op met `KOVU.op`, weg met drie keer `KOVU.af`. De rand is die
  van de Pathfinder-prooi (`prooiRandBak` met `groen`, de `ctx.drawImage`-wrapper met `prooiGloedS`), dus gebakken en niet elk
  beeld opnieuw; een prooi houdt zijn rode rand. In de tekenlussen van slang, schorpioen, fosforslang, hyena, bandiet,
  schildbandiet, kooiman, kruisboogbandiet, zweepman en Reinier.
- Twee Kovu's in Co-op (06-12-2026, op verzoek): ieder stuurt in zijn stand `s` mee of zijn Kovu wakker is (`kw`) en op welke
  vloer hij staat (`kv`); `kovuAnderenStap` (in `kovuStap`) verzamelt de wakkere Kovu's van de teamgenoten in `kovuAnderen`, en
  `kovuTraagK` kijkt naar de eigen Kovu en daarna naar die lijst. Zo vertraagt de Kovu van een gast ook op de host (die de
  vijanden beweegt), en ziet iedereen dezelfde randen. Het stapelt niet: binnen een of twee wakkere Kovu's is een vijand een keer
  `KOVU.traag` trager. Wat per speler blijft: zijn eigen ontwaken, zijn eigen taaiheid (`kovuTaaiK`) en zijn eigen knikkerzak voor
  de speciale treffer. Proef: `node tools/mptest.js --kovuraak --spelers 2 --stokken host,gast` (de laatste vier regels).
- De vlammenaura (02-12-2026, in plaats van de losse vlammetjes, die de opdrachtgever druppels vond): onder de groene rand
  brandt een aura van groen vuur om het hele lijf, met tongen die naar beneden lopen. In de drawImage-wrapper (`prooiGloedS`)
  komt onder elk plaatje van de vijand de aura (`kovuAuraBak`), dan de rand, dan het plaatje, en met `voor` nog een deel van de
  aura erover; afgeknipt aan de onderkant van het plaatje (zijn voeten). De brandstof is het vervaagde silhouet (een keer per
  plaatje berekend en bewaard, `kovuBrandstof`), per kolom naar beneden uitgesmeerd, en per cel vuur = brandstof min stromende
  ruis (`kovuRuisVeld`), ingekleurd met `KOVU_KLEUR`. Op een grove maat (`KOVU_AURA_CEL`, 44 cellen per Amir, was 64) en zonder het doek
  terug te lezen. Hooguit vier plaatjes per vijand per beeld.
  Zuinig (02-12-2026, de opdrachtgever had lag als Kovu ontwaakte): een doek bakt hooguit 20 keer per seconde opnieuw (eerder bij
  een nieuw plaatje), per beeld hooguit 3 bakbeurten over alle vijanden samen (`KOVU_AURA_BAK`), de voorraden gooien bij vol alleen
  het oudste weg, en `voor` staat op 0 (geen tweede laag vuur over het lijf). Gemeten in Test 104 met zes bandieten.
  Nog zuiniger (03-12-2026, lag in The Raid met 8 tot 10 vijanden bij het ontwaken; alle getallen in `KOVU_SNEL`): de lag
  was een opstartpiek, want bij het ontwaken moest voor elke vijand tegelijk een rand (`prooiRandBak`) en brandstof gebakken
  worden, en het inzoomen van de camera bij een gevecht liet alles opnieuw bakken. Nu loopt het groen als een golf vanaf Amir
  naar buiten (`golf`, `s.kovuW`); de rand wordt op een vaste maat per Amir gebakken, los van de zoom (`prooiRandMaat`,
  `randA`), en het vuur ook (`kovuAuraMaat`); per beeld een nieuwe rand (`randMax`), behalve voor wie nog geen rand heeft of
  al een beeld wacht (`randHard`, `s.randHonger`), de rest houdt een beeld zijn vorige (`s.randVorig`), en de rand wordt kleiner gebakken (zachte gloed, opgeschaald); met Kovu in de hand
  bakt het spel alvast voor vijanden in de buurt, ook als hij slaapt (`kovuVoorbak`, `kovuGloedS` in de tekenlussen); de
  brandstof gebruikt een kladdoek (`kovuKlad`), weggegooide randen geven hun doek door, en bij meer dan `drukN` gloeiende
  vijanden ververst het vuur `drukFps` keer per seconde. Gemeten met een gemengde Raid-golf van tien (bandiet, schildbandiet,
  kooiman, hyena), headless: de eerste seconde na het ontwaken van gemiddeld 233 ms per beeld (uitschieter 385) naar 30 tot 60
  (uitschieter 45 tot 125), de seconden daarna van 124 naar 30 tot 60. De
  getallen in `KOVU_AURA` (`rand`, `sterkte`, `lengte`, `breed`, `zacht`, `tongen`, `snelheid`, `wiebel`, `voor`), gekozen
  door de opdrachtgever in het artifact "Kovu flame aura tuning". In de sandbox stelt **Kovu: tuning** (onder Speer en
  spullen) ze live af, met een voorbeeld op elke vijand, drie bandieten, Copy values en Reset (`kovuAuraPaneel`).
  Sinds 04-12-2026 rekent de grafische kaart de aura en de rand overal waar Kovu komt (`glKovuTeken`, op verzoek), behalve
  als WebGL in software draait (`GLL.soft`): dan blijft de oude weg. Zie `notities/webgl.md`. De golf is 0,15 s (was 0,3), zodat
  het groen bijna gelijk loopt met de vertraging, die meteen ingaat voor iedereen binnen `KOVU.bereik`.
- Het tekentje (04-12-2026, op verzoek): wie onder Kovu trager is, krijgt linksonder zijn health-balk een klein rond tekentje
  met drie groene klauwstrepen, dat met zijn gloed (`s.kovuG`) komt en gaat (`kovuIcoTeken`, in `vijandHpBalk`).
  In de pauze (Instellingen, **Kovu aura: tune**, alleen voor de designer zoals alle afstelpanelen, in Test 104 en in de sandbox
  met Kovu) staan de drie bepalende: Fire strength (`sterkte`), Flame length (`lengte`) en Green rim (`rand`); de browser
  onthoudt ze (`KOVU_AURA_SLEUTEL`), Default zet de waarden uit de code terug (`kovuAuraKnopToon`, `kovuAuraPauzeToon`).
- Alleen wie hem kan raken (06-12-2026, op verzoek): tellen voor het ontwaken, trager worden en gloeien doet alleen een
  vijand die levend binnen `KOVU.bereik` staat en op zijn niveau: de vloer onder Amir (`kovuVloer`, een keer per beeld in
  `kovuStap`, dus een sprong zet niets aan of uit) tegen de vloer van de vijand, tot 0,8 Amir verschil. Een vijand op een dak
  of galerij boven of onder hem doet niet mee. De kruisboogbandiet wel, want die schiet ook van een ander niveau. Een
  functie voor alles: `kovuRaakt` (in `kovuTel` en `kovuTraagK`).
- Het plafond bij drukte (06-12-2026, lag in een stresstest met twintig vijanden): gloeien er meer dan `KOVU_SNEL.vuurMax`
  (6), dan krijgen alleen de dichtstbijzijnden het vuur, tot `randMaxN` (10) de groene rand, en de rest alleen het tekentje bij
  de health-balk (`s.kovuStand` 2, 1 of 0, in `kovuVijandGloed`; wie al vuur had telt iets dichterbij, `vastHoud`, tegen
  heen en weer springen). Trager zijn ze allemaal. Wie gloeit maar geen rand krijgt, wordt ook niet voorgebakken. Gemeten met
  `node tools/kovu_webgl_meet.js --aantal 20` (en `--geenplafond` om te vergelijken), headless, ms per beeld na het ontwaken:
  Canvas 2D van 69 (p95 119) naar 57 (p95 76), WebGL in software van 132 naar 101; zonder gloed 41 tot 45.
  Met drie spelers of meer in Co-op (`KOVU_SNEL.vuurSpelers`, ik plus `pvpAnderen()`) is er helemaal geen vuur, alleen de
  rand (tot `randMaxN`) en het tekentje (06-12-2026, op verzoek).
- Hij krijgt `KOVU.taai` (80%) van de schade (`hurtPlayer`).
- 1 op 4 treffers (knikkerzak `kovuZak`, `KOVU.zak`) is een speciale treffer: `KOVU.extra` (1,5) keer de stokschade, een
  groene flits op de vijand (`kovuTeken`, `kovuFlitsen`) en `sounds/kovu/raak.mp3`. Sinds 01-12-2026 op elke vijand: de bandiet
  via `stokSchade`, de rest via `kovuStokK` (de factor, alleen met de stokken) en `kovuStokExtra` (wat er bij een treffer van een
  heel leven bij komt) in hitKooiman, hitKruisboog, hitZweepman (fase 1 met de vloer van 1, fase 2 in `zwmF2Hit`), hitReinier,
  hitReinier2, hitHyena, `enemyTakeHit` (slangen, schorpioenen) en `fosforRaak`; bij de schildbandiet slaat hij een stand extra
  van het schild. Wie een leven heeft, is toch al in een klap dood: daar zie je alleen de flits. Let op in Co-op: de treffer van
  een gast trekt de gast zelf (`kovuTreffer` in `mpcHitDoor`, zijn eigen zak en zijn eigen `kovuWakker`) en meldt het als `kv` in
  `mh`; de host rekent daarmee (`kovuGast`, een keer te gebruiken), niet met zijn eigen Kovu. Zo werkt Kovu ook bij een gast.
- **Beter te zien (02-12-2026)**: de speciale treffer duurt `KOVU.flitsDuur` 0,6 s (was 0,35): een grotere groene klap met spaken,
  een groene schokgolf aan de voeten van de vijand die wijd uitloopt, `KOVU.vonken` (9) groene splinters die wegspatten en
  vallen, en het getal "×1.5" (`KOVU.extra`) dat boven zijn levensbalk opstijgt (`kovuFlits`, `kovuTeken`). In Co-op ziet het
  hele team hem: de host stuurt `kovuf` (`kovuZendFlits`, met `p` van wie sloeg, die hem al zag), de teamgenoten tekenen
  de flits op die vijand en horen de klap zachter (`KOVU.anderVol`). Het geluid is sinds 02-12-2026 eigen: `sounds/kovu/raak.mp3`, de bijlklap
  met de glinstering en de groene sis van Kovu erover (zie `sounds/kovu/README.md`); was de bijlklap van Reinier. Proef: `node tools/mptest.js --kovuraak --spelers 2 --stokken host,gast`.
- Het beeld: een gemengd paar, Kovu in de voorste vuist (`stok_variant.py --alleen voor` houdt over een hele set
  dezelfde vuist aan) en de andere stok in de andere (`tools/stok_kovu_mix.py`). De kop
  is op verzoek gespiegeld (blad en slagtand aan de andere kant dan op de Grok-plaat). Er is nog geen idle op de
  schouders met Kovu: met Kovu blijft hij in `staan`.
- **Nieuw ontwerp (01-12-2026): de tandenknots, variant kort2.** De oude Kovu (gebroken bijl met benen haak) was in de
  hand niet indrukwekkend genoeg. Nu de gebroken versie van de nieuwe bijl van Reinier: een dikke knotskop met witte
  slagtanden, een stomp van het blad, felgroen koord en wimpel, roodbruin hout. Tom wilde de schacht niet veel dunner dan
  de witte Lion Claw en de reikwijdte net iets langer: schacht 15 px met omlijning (net als de andere stokken), reikwijdte
  ~164 px vanaf de vuist (Lion Claw 151, oude Kovu 160). De plaat (`design/kovu/bron/kovu_kort2_plaat.png`) maakt
  `tools/kovu_plaat.py` uit de lange Grok-tekening (`kovu_lang_grok.png`): wit eruit, spiegelen, 185 px kaal hout eruit,
  schacht 1,22x dikker, wimpel 0,7x. De frames maakt `tools/kovu_frames.py` (de functies van `stok_variant.py`, maar
  gelijkmatig geschaald, 0,2876, in plaats van een vaste kern van 12 px), groot en klein. Per set een maat die in het
  canvas past: volle maat in rennen, bukken, sluipen, slag, stapslag, grondklap, laag en blok; slag2 0,99, staan 0,9
  (de kop net boven de grond), draaiterug 0,91, draaislag 0,86, springen 0,74 (anders onder zijn voeten afgesneden). Dat
  verspringen tussen sets is het grootste gebrek. Het witte bindsel zit in de vuist en piept als randjes uit. Oude plaat:
  `design/kovu/bron/oud/`. Al eerder in de stokframes (niet van Kovu): in `stokken_klauw/grondklap_17` is de andere
  stok een zwarte Hardwood, en slag_06, stapslag_21/27 en slag2 20/21 hebben paarse of roze vlekjes.
- Test 104 (reeks Sticks): kies de stok naast Kovu, zes levens (`levens`), een bandietgolf om en om links en rechts.
  Sandboxknop Kovu (naast de gewone stok). Proefrit: `node tools/kovu_test.js [map]`.
- De stokken in de inventory en het venster (01-12-2026, sectie "de stokken in de inventory, en het venster van Kovu"): met
  de stokken staat bovenin de inventory een rij met de stokken in je handen (`invSperenLijst` geeft `stokInfoLijst`), met Kovu
  twee vakken (Front hand: Kovu, Other hand: de stok ernaast), anders een. Aanwijzen of klikken toont naam, sfeerzin en wat hij
  doet (`STOK_INFO`, `stokInfoToon`; de teksten van de winkelstokken uit `MPC_WINKEL`). Komt Kovu voor het eerst in je hand
  (`kovuStap`), dan opent `kovuUitleg`: de naam, het plaatje (`items/buit/kovu.png`), de sfeerzin, What it does en How it works
  (`kovuWerkt`, uit de getallen van `KOVU`); een keer per sessie, alleen pauzeert het spel. Sandboxknop Kovu: explain.


## De buitenrand van de stokframes (01-12-2026)
- De stokframes komen uit verschillende Grok-clips. De slag, het blok, de draaislag, de draaiterug, de sprong en staan
  hebben een donkere omlijning van een paar px (zwartbruin, rond 30,20,20); de ren, de idles (`idle`, `idle_in`,
  `idle_draai`), de lage zwaai, `slag2`, de grondklap, sluipen en de stapslag hadden die nauwelijks (gemeten: de
  gemiddelde luma van de buitenste pixelrij 41 tot 62, tegen 30 tot 34 bij de slag). In het spel werd Amir in de ren
  zachter en vlakker dan in de slag.
- `tools/stok_rand.py` legt onder die sets een zachte donkere rand (30,20,20): een vervaagd silhouet (`ZACHT` 1,6, `VOL` 3,2,
  rond 3 px, dekking tot `DEKKING` 1,0, op verzoek iets steviger), waarvan de sterkte vloeiend de helderheid van de rand in de buurt volgt
  (`DREMPEL` 28 tot 55). De dichte pixels blijven zoals ze waren, de zachte franje wordt alleen donkerder. In alle
  stokmappen (ook de winkelstokken, Kovu en `klein/`). `--proef map` maakt een voor/na-blad zonder te schrijven.
- De eerste versie (een getrapte ring van 3 px die per pixel aan of uit ging naast een lichte randpixel) maakte de
  rand korrelig: hij knipperde langs elke rand waar lichte en donkere pixels afwisselden. Daarom nu alles vervaagd.
- Draai hem een keer op vers gebakken frames: een tweede keer legt er nog een laagje onder.
- Na een nieuwe of opnieuw gebakken stokset: `stok_rand.py` (de set in `STANDAARD` als zijn rand zacht is), dan
  `node tools/vacht_bak.js` en `gen-offline-manifest.py`. Draait `stok_variant.py` of `kovu_frames.py` opnieuw, dan ook.
