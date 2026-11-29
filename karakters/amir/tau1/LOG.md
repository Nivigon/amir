# Tau niveau 1 (jonge leeuw), nachtrun 22-11-2026

Plan: `claude/tau1_productieplan.md` (project). Gereedschap: `tools/tau1/` (tau.py, stokweg.py, plus raster.py,
uitlijn.py en speer_meet.py overgenomen uit `tools/mkuki/` van branch `claude/mkuki`). Werkmap tijdens de run:
`/home/claude/werk/` (niet in de repo).

## Welke frames het spel tekent (nagekeken in de HTML)
- Staan: `stokken/staan/staan_00.png` (stokBeeld, STOK.sets.staan = 1), stokken erin gebakken.
- Rennen: `stokken/rennen/rennen_00..11.png` (12), stokken erin gebakken. De ren is samengesteld (geen lijf-bron in de
  repo), dus de stokken haal ik eruit met het masker van `tools/stok_variant.py` (stokhoeken.json).
- Springen: `beweging/jump/jump/amirjump0staand..6landing.png` (7). In de sprong tekent het spel GEEN stokken (useJump
  gaat voor stokBeeld), dus deze frames zijn zonder stokken.
- Rollen: `beweging/rol/zonder/rol_1..28.png`. Ook zonder stokken (useRol gaat voor).

## Uitvoer
- `stokken/staan/staan_00.png`, `stokken/rennen/rennen_NN.png`: spelbeeld (Tau-kleuren) met de originele stokken er
  weer in, zelfde canvas als het spel (511x384). Daarnaast `_zones.png`, en in `lijf/` het lijf zonder stokken
  (Tau-kleuren, `_zones`, `_hulp`), zodat de stokken later opnieuw gebakken of vervangen kunnen worden.
- `beweging/jump/jump/*.png` en `beweging/rol/zonder/rol_N.png`: spelbeeld, `_zones`, `_hulp`.
- Zonekaart: vacht/kap (0,255,0), broek (0,0,255), krassen (255,255,0), tanden (255,255,255), ogen (255,128,0),
  de rest zwart. Omkleuren: doelkleur x V/Vref per zone (`tau.py kleur`, paletten TAU, WIT, ZWART).

## Hulpkleuren
Kap + vacht groen #00C040, broek blauw #2050FF, krassen geel #FFE000. Tanden blijven wit, ogen amber.
Referentie in hulpkleuren: Grok-bewerking van post 3e331009 -> `0ba1c513-842d-4d45-b651-2ab0ca4ede36`
(`bron/ref_hulp.png`, met de stokken; op 0,42 opgehaald). Origineel: `bron/ref_tau1.png`.
Tau-kleuren: vacht (218,180,139) en broek (88,67,105) gemeten in het origineel; krassen (226,196,150).

## Anker: staan (klaar)
- Lijf: het echte stokloze lijf uit `stokken/bron/lijf/staan_00.png` (Animeer-canvas, +1,+82 naar het spelcanvas).
- Grok: frame groot, referentie in hulpkleuren klein linksboven, prompt `tau_anker` (zie prompts.md).
  Post `fc5af9c9-712c-485f-8261-2d08a8f5a970`, IoU 0,93. Kap met tanden, amber ogen, twee krassen op het rechterbeen in
  beeld (het been met de voet naar ons toe, het dichtst bij de camera). Krassen iets langer en steiler dan in de
  referentie, maar netjes twee en op de goede plek: goedgekeurd.

## Andere aanpak (02:30): alleen de kap uit Grok, de rest blijft het origineel
- Eerst de ren hetzelfde als het anker geprobeerd (hele figuur aankleden). Afgekeurd: Grok kan de guard met stokken
  niet vasthouden tijdens een ren (vuist omhoog in plaats van voor de borst, post `783b36b5`; met de stokken in de invoer
  haalde hij de stokken zelf weg en ging pompen, post `c7665909`, krassen op het verkeerde been). IoU 0,52-0,70.
- Wat wel werkt: Tau 1 verandert alleen het hoofd (de kap) en voegt krassen toe; vacht en paarse broek blijven zoals ze
  zijn. Dus per frame alleen kop en schouders (crop 200x200 van het echte frame, stokken erin) naar Grok met prompt
  `tau_kop` ("Change ONLY his head: he now wears a hood ..."). Grok houdt dan alles op zijn plek (IoU op het crop
  0,90-0,95). Uit dat beeld knip ik alleen de kap (convex omhulsel van groen + tanden + ogen, nooit Grok-broek) en zet
  die op het originele frame (`tau.py kop_plak`). Daarna de originele stokken er weer overheen.
- De krassen teken ik zelf (`tau.py krassen`, maten in `KRAS`): twee korte schuine halen, spits aan beide kanten, op de
  dij van het been dichtst bij de camera. De dij per frame (heup naar knie) staat in `tools/tau1/dij.json`, afgelezen op
  een raster en daarna automatisch naar het diepste stuk broek in de buurt geschoven. Grok zette ze telkens op het
  voorste been; zo staan ze gegarandeerd op hetzelfde fysieke been (zijn linkerbeen, dat naar de camera wijst).
- Welk been dichtst bij de camera is in de ren: de 12 frames zijn een hele cyclus (frame k en k+6 zelfde houding, benen
  gewisseld). Het verre been heeft de roodbruine voet (frame 1, 3). Daaruit: 11, 0, 1 achterste been; 2, 3 het
  opgetrokken been; 4 de knie naar voren; 5, 6, 7 het voorste been; 8, 9 het standbeen; 10 het afzetbeen. Let op: in
  het origineel is de schaduw van de benen in de tweede helft niet consistent (Grok-ren), dus in 6-11 is het
  gekraste been soms het donkerdere. Zie TWIJFEL.md.
- Staan opnieuw op dezelfde manier (kap uit het anker `fc5af9c9`, krassen getekend), zodat staan en rennen dezelfde
  krassen hebben. De vacht van staan komt wel uit Grok (zonder de oogvlekjes), omdat de kap daar uit de vacht groeit.

### Rennen (klaar, 12)
Kap-posts per frame in `bron/grok_posts.json` (kop_ren0..11). IoU kop 0,90-0,95.
- rennen_03: het origineel heeft een gat in de broek (bovenaan de linkerdij in beeld, met een harde trap in de
  omtrek; Tom zag het). Gerepareerd met Grok (post `fbf44475-96a7-4918-8d10-db489ea9bb94`, alleen dat stuk erin
  geplakt), bron in `bron/rennen_03_hersteld.png`. Het origineel in het spel heeft dit gat nog.
- Uitvoer: `stokken/rennen/rennen_NN.png` (spelbeeld met stokken), `_zones.png`, `recolour/*_wit.png` en `*_zwart.png`.
- Rapport: `rapport/rennen_plaat.png`, `rapport/rennen.gif` (origineel links, Tau 1 rechts).

### 02:55 krassen opnieuw (Tom: "flauwe streepjes", ze moeten zoals op de tekening)
- Nieuwe krassen naar de referentie (post 3e331009): twee lange sikkelvormige halen, licht gebogen, evenwijdig, spits
  aan beide einden, schuin (55 graden) over de dij, goudbeige (208,162,108) met een donkere rand van gescheurde stof.
  Lengte de helft van de dij (20 tot 29 px), dik 3,8 px, 7 px uit elkaar.
- Tom bevestigt: zelfde fysieke been (dus in de ren wisselen ze van voor naar achter in beeld).
- Fout gevonden en hersteld: het spelbeeld van rennen_03 werd over de gerepareerde bron geschreven; nu schrijft alles
  naar `tau1/`, de bron opnieuw uit de Grok-reparatie gemaakt.

### 03:00 krassen als losse laag (Tom: "moeten we die per frame los plaatsen? dan kun je door")
- Ja. De frames zelf zijn nu ZONDER krassen. Per frame `krassen/<frame>_kras.png` (de laag op hetzelfde canvas) en
  `krassen/<frame>_voorbeeld.png` (frame met krassen, alleen om te kijken). Plek, hoek, lengte, afstand, dikte en boog
  per frame in `tau1/krassen_plaatsing.json`: dat is een startwaarde, Tom zet ze later per frame goed.

### Springen (klaar, 7)
Kap per frame op kop en schouders (prompt `tau_kop2`, met "viewing direction exactly as drawn"). IoU kop 0,94-0,97.
Posts in `bron/grok_posts.json` (kop_jump0..6). De krassen zijn 2x zo groot (de sprongframes zijn op 2x getekend).
De vacht houdt hier de oogvlekjes op de borst (origineel), alleen de kap is nieuw.

### Rollen (klaar, 28)
Zelfde aanpak, prompt `tau_rol` (met "caught mid-movement in a forward roll ... even upside down"), frames NIET
gedraaid aangeboden (de kap kwam ook ondersteboven goed). IoU kop 0,91-0,97. Posts in `bron/grok_posts.json`.
Geen krassen in de rol (zie TWIJFEL.md).

## Stand 03:45: alles uit de eerste ronde af
- Staan 1, rennen 12, springen 7, rollen 28. Zonekaarten, recolours (wit, zwart met goud) per frame in `recolour/`.
- Rapport: `rapport/*_plaat.png`, `*.gif`, `idle_tau_wit_zwart.png`, `TWIJFEL.md`.
- Nog niet in het spel gezet (geen pull request, niets live).

## Alle stoksets in de kap (nacht 22 op 23 nov)

Vanaf de bukken-set gaat het sneller: zes kop-crops op een vel van 3x2 (`tools/tau1/kopraster.py`), een generatie
doet zes frames tegelijk. De kap blijft in een animatie zo ook beter gelijk, want Grok tekent de zes in een keer.
IoU per kop 0,90 tot 0,95. De prompt (`tau_kopr`) kreeg twee aanvullingen na fouten: het gezicht blijft zichtbaar
(twee keer werden alle gezichten zwart) en de punt van de kap is glad (een vel kreeg een leeuwenneusje).

- bukken (12): klaar, `rapport/bukken_plaat.png`, `bukken.gif`. Geen krassen (dij.json heeft deze set niet).
- sluipen (28): klaar, `rapport/sluipen_plaat.png`, `sluipen.gif`. Geen krassen.
- slag (18): klaar. Waar een stok voor het hoofd langs gaat, valt de kap er achter (de stokken zijn het origineel).
- blok (13): klaar.
- draaislag (15) en draaiterug (6): klaar. De rugaanzichten (draaislag 10 tot 14, draaiterug 0 en 1) kregen eerst
  een gezicht met gloeiende ogen aan de achterkant; overgedaan met een eigen rug-prompt (`tau_rug`): alleen de
  achterkant van de kap, geen ogen. Draaiterug 2 (halverwege de draai) houdt het profiel met de tanden.
- stapslag (28): klaar. Een Grok-vel kwam twee keer terug als alleen de upload (geen generatie); de prompt in het bewerkingsveld van de post geven werkte wel.
- slag2 (27): klaar.
- laag (23): klaar.
- grondklap (26): klaar. Grondklap 17 haalde IoU 0,80 (de stok voor het hoofd beweegt in Grok), de kap zelf zit goed.

Alle stoksets zijn nu in de kap: 196 frames in 33 Grok-generaties.

## De schaduw onder de kap terug (23 nov)

Tom: bij bijna alle stoksets viel het gezicht tegen, je zag ineens zijn hele gezicht in plaats van de zwarte schaduw uit
het ontwerp. Nu een vaste schaduw in code (`schaduw` in `tau.py`, maten in `SCHADUW`): het gezicht binnen de kap van
de rand van de kap tot net onder het oog bijna zwart, met een zachte rand; het oog gloeit amber met een klein halo; mond
en kin houden hun licht. Geen oog te vinden (profiel): een vaste diepte van 11 px onder de rand. Alle tien stoksets
opnieuw gemaakt, platen en gifs bijgewerkt. Rugaanzichten blijven zonder.

## De kop uit het ontwerp als vaste laag (29 nov)
Nieuwe aanpak voor ogen en schaduw: niet meer Grok per frame, maar de hele kop (kap, tanden, schaduw, oog, wenkbrauw,
gezicht) rechtstreeks uit het ontwerp 2dc8edd1 (`bron/ontwerp_kop_hr.png`, 1,25 x natuurlijke maat). Ijkpunten oog,
neus, mond en kin in het ontwerp en in sluipen_00 geven een gelijkvormigheid (schaal 0,241, 8 graden); per frame komt
daar de draaiing en verschuiving van het kale hoofd bij (IoU 0,95 tot 0,98). Pas na het plaatsen verkleind (4x
supersampling). Script `tools/tau1/ontwerpkop.py`. Proef: `rapport/sluipen_ontwerpkop.gif` en `_kop.gif`.
Les: op spelmaat is het oog van het ontwerp zelf ook maar 5 a 6 px; vergelijk altijd met het ontwerp op spelmaat.
Tom: de profielkop leest 2D, je ziet maar een oog (sluipen staat in driekwart). Een Grok-bewerking op het ontwerp
(post d2fe7961-2ce1-4fc2-8152-78bacaf2c860, prompt `tau_34`): zelfde beeld, alleen het gezicht driekwart met twee amber
ogen. Bron `bron/ontwerp34_kop_hr.png`, ijkpunten oog, ver oog, neus, mond, kin (`BRON=driekwart`). Proef:
`rapport/sluipen_driekwart.gif` en `_kop.gif`. De schaduw over de ogen is lichter dan in het ontwerp.
Tom: driekwart "veel beter". Erbij: knipperen en een diepere schaduw (`tools/tau1/kopbewerk.py`, op de bronkop in hoge
resolutie). Knipperen volgt het origineel: wit in het nabije oog geteld op de plek van het oog per frame (dicht 10-14,
half 15). Diepere schaduw (`DIEP=0.85`): het gezicht boven een lijn net onder de ogen naar de ontwerpschaduw (24,14,12),
ogen (amber, wit) en kapvoering blijven. Proef: `rapport/sluipen_diep.gif` en `_kop.gif` (driekwart en dieper naast elkaar).
In het spel bekeken (Test 90, lokaal: de dieper-frames in tau1_spel/stokken/sluipen, niet gecommit): `sluipen_ingame.mp4`.
Tom: "lijkt wel aardig". Vacht moet langer, zoals in het ontwerp (ruige vacht over de rug tot over de schouderbladen en
langs de rug omlaag). Tanden: in het ontwerp ivoor, in nacht 2 witter. Klauwkrassen op de broek komen nog.
Langere vacht (cape, `tools/tau1/cape.py`): de ruige vachtstaart uit Grok d2fe7961 (`bron/cape_hr_bron.png`) als vaste
laag onder het lijf, opgehangen aan de bovenrug (volgt de kop-transformatie), basishoek 38 graden die naar de punt toe
28 graden naar de zwaartekracht buigt, plus een veer-demper op de versnelling van het ophangpunt (uitwijking tot ~5 graden)
die met 3 frames vertraging naar de punt doorloopt. Proef: `rapport/sluipen_cape.gif` en `sluipen_cape_ingame.mp4`.

## Koers 29-11 05:30: hele sluip-animatie opnieuw in Grok (star quality)
Geplakte vacht afgewezen ("gewoon een cape erop geplakt"). Nieuwe koers: Grok maakt de animatie in het volledige ontwerp.
Startbeeld 1: dd900cf1-7edd-4e9f-b00a-ee6b2e381ac6 (sluipen_00 + ontwerp, prompt `tau_sluip_start`): pose en vacht goed,
gezicht te licht (ronde ogen met wit). Tom: "de schaduw moet zijn zoals in het ontwerp". Bewerking 7cdfb1fa-ac6b-49a3-8d8a-
f52231db4e1e (prompt `tau_sluip_ogen`, met een close-up van de ontwerpkop als tweede beeld): gezicht zoals het ontwerp, maar
het hele beeld donkerder; kleuren teruggezet met een kleurfit (3x4, kleinste kwadraten) op alles buiten het gezicht t.o.v.
dd900cf1. Resultaat `bron/sluipen_start_v3.png`.
Video: Grok 66afdede-0288-41d4-8dc0-a3d8c14c22d2 (6 s, 1472x608, 24 fps met elk beeld dubbel; prompt `tau_sluip_video`)
vanaf sluipen_start_v3. Lus: videoframes 29 t/m 47, om de twee (10 unieke beelden), 49 = 29. Frames uit de video gehaald
in een canvas op grok.com (video op cellen getekend, `computer zoom` save_to_disk, 1,25x), gekeyd, een transformatie
(schaal 0,558) op frame 0 tegen sluipen_00 (IoU 0,80), 28 spelnamen gevuld met de 10 beelden (`tools/tau1/video_bak.py`).
Frames: `stokken/sluipen_video/`. Proef: `rapport/sluipen_nieuw.gif`, `rapport/sluipen_nieuw_ingame.mp4`.
Tom 07:11 vroeg mijn oordeel; ik: vacht te breed (deken i.p.v. de smalle strook uit het ontwerp), beweging slapper dan het
origineel, roze rand. Tom: "Probeer maar."
Ronde 2: startbeeld 46073b92-f694-4774-9c65-fa4adab07797 (v3 + ontwerp, `tau_sluip_cape2`): kraag plus een smalle strook
vacht over het midden van de rug. Video 5ee25020-6df7-43c3-aec9-9d8b2c041a72 (`tau_sluip_video2`, lange lage uitvalspassen):
24 echte beelden per seconde. Lus 50 t/m 70 (21 beelden, verschil 0,03). Bakken met `tools/tau1/video_bak2.py`: randkleur
uit de dichtstbijzijnde binnenpixel (geen roze rand meer), alleen de grootste vlek, schaal 0,651, IoU 0,88 op frame 0.
Frames `stokken/sluipen_video2/`. Proef `rapport/sluipen_v2.gif`, `rapport/sluipen_v2_ingame.mp4`.
Tom 11:09: bovenlijf staat stil, de hand gaat niet naar de grond (zoals in het origineel frame 11-12 en 25-26). Oorzaak:
mijn prompt hield beide handen vast "exactly as now". Ronde 3: sluipen_12 aangekleed (b4d36994-0ed0-48e8-8c2c-2a46c5866f61,
`tau_sluip_k12`), beide sleutelbeelden op een gedeeld canvas (`tools/tau1/sleutel.py`, `bron/sleutel_00.png`, `_12.png`).
Video 26cd781c-8b93-4a56-a435-ee326fd58f11 met twee uploads (begin en eind, `tau_sluip_a`): het eindbeeld (hurk, hand met
stok op de grond) klopt en staat vanaf videoframe ~60 stil, maar het BEGIN volgt sleutel_00 niet (andere uitvalspas, stokken
anders). Les: met twee uploads in /imagine behandelt Grok ze niet betrouwbaar als begin- en eindframe.
`rapport/sluipen_video3_contact.png`.
Ronde 4 (Tom: "maak"): twee video's met elk een enkel startbeeld.
- A 714b0117-219f-4171-b43f-56bde014ba06 (start sleutel_00, `tau_sluip_A`): goed. Begint exact op sleutel_00, stap, zakt
  in een lage brede hurk, hand met stok op de grond (videoframe ~64), houdt dat vast. Bovenlijf beweegt mee.
- B 42af02d8-c623-43e4-8b85-a96c51e95d5b (start = laatste beeld van A, `tau_sluip_B`): mislukt. Hij heft de stok hoog
  achter zich (slaghouding) en valt naar voren uit, loopt links uit beeld. Les: "lifts the stick" en "lunge forward" leest
  Grok als een aanval; voor het opstaan rustiger woorden ("picks the stick up and stands up a little, slowly").
`rapport/videoAB_contact.png`.
Ronde 5 (gratis, geen Grok): video A heen en terug (ping-pong). Videoframes 0,4,...,72 heen en 68..4 terug (36 beelden),
verdeeld over de 28 spelnamen. Schaal 0,831, IoU 0,88 op frame 0. `tools/tau1/video_bakA.py`, frames
`stokken/sluipen_video3/`, proef `rapport/sluipen_v3.gif` en `rapport/sluipen_v3_ingame.mp4`.
Tom 11:55: ronde 5 "lijkt alsof hij aan het schaatsen is". Oorzaak: in het spel schuift Amir met vaste snelheid; het
origineel laat de staande voet ~20 px per spelbeeld naar rechts schuiven (12 fps, gemeten op stokken/bron/lijf), een video
"op de plek" niet. Ronde 6: video d0355a92-051a-4f05-b925-17b4e9c0988f (`tau_sluip_reis`, startbeeld sleutel_00 rechts in
beeld, hij reist echt naar links): hij reist, hand naar de grond rond videoframe 84-100, staat op rond 108-124.
Frames uit de video halen in de Chrome-tab is traag (elke seek ~3,3 s, renderer loopt vast bij lange reeksen). Beter: Tom
downloadt de mp4 uit Grok en zet hem in de chat, dan alles met ffmpeg. `rapport/video_reis_contact.png`.
12:15: mp4 van d0355a92 binnen (145 beelden, 24 fps, 1472x608), alles gekeyd in /home/claude/werk/vid3. Meting: hij reist
~565 videopx in 6 s = ~21 wereldpx/s; het spel schuift bij sluipen 165 wereldpx/s (330 x CRAWL_SPEED). De video is dus
~8x te traag: met vaste voeten wordt de hele video ~9 spelbeelden. Het origineel zet passen van ~1,5x zijn eigen hoogte
(planted voet 20 px x 14 beelden = 280 spelpx, figuur 185 px). Les: een loopvideo moet passen hebben die bij de
spelsnelheid passen; noem de paslengte ten opzichte van zijn lichaam in de prompt.
12:30: ronde 7, video ae4418f9-f10e-408d-b3d8-f5c7f27a3772 (`tau_sluip_lang`, start `bron/sluipen_start_lange_pas.png`,
figuur 342 px rechts). Mislukt: hij gaat in spagaat (benen absurd lang). Oorzaak: ik vroeg per pas "anderhalf keer zijn
hoogte". Herrekend op het origineel (`stokken/bron/lijf`): een cyclus is 14 beelden met twee passen van 7 beelden, een pas
is ~140 spelpx = ~0,75x zijn hoogte, een voet staat ~6-7 beelden en schuift dan ~140 px. Les: nooit een paslengte groter dan
zijn hoogte vragen, Grok rekt de benen. Liever: "steady continuous pace, no pauses, each step a little shorter than his own
height". `rapport/video_splits.jpg`.
12:35: ronde 8, video 5ce6cbaa-83e9-46e1-ab4d-a10cd00d23d4 (`tau_sluip_vier`, zelfde start): vier gelijke passen in een
vast tempo, benen normaal, reist van rechts naar links. Eerste blik goed (`rapport/video_vier.jpg`). Wacht op de mp4.
17:05: Tom: in 5ce6cbaa zit een extra arm. Klopt (`rapport/video_vier_derdearm.png`): beide vuisten houden een stok en een
derde, lege hand reikt naar de grond, bij bijna elke pas. Oorzaak: de prompt gaf de "near hand with its stick" de taak
om de grond te raken en zette de andere vuist vast; Grok gaf de grondtaak aan een nieuwe arm. Les (staat al in de skill bij
"tweede wapen"): een hand met een voorwerp krijgt geen losse taak; zeg dat de vuist mét stok zakt tot het uiteinde van de
stok de grond tikt, en tel de armen ("he has exactly two arms, each fist always holds one stick").
17:30: ronde 9 (`tau_sluip_twee`, "exactly TWO arms ... each fist always holds a stick", de onderste vuist met stok tikt
de grond). Grok gaf twee versies ter keuze: A 2d3bc2ad-8906-4a70-a574-8620ed2e3b54 (links), B
870e18d1-1148-496c-8604-c61b5e5d3d07 (rechts). Allebei reizen in een vast tempo; op deze maat geen derde arm te zien.
B lijkt het dichtst bij het startbeeld. `rapport/video_twee_AB.jpg`. Wacht op de mp4's.
19:45: zelf frames uit B halen in de tab: een eigen <video> met de asset-url laadt prima (assets.grok.com/users/<id>/
generated/<video-id>/generated_video.mp4), seeks zijn nu snel (~0,1 s), maar na het tekenen op het canvas loopt elke
screenshot/zoom vast (CDP timeout 30 s); herladen maakt de tab weer los. De mp4 downloaden door Tom blijft de betrouwbare weg.
20:25: versie B (870e18d1) van Tom als mp4. Twee armen, vast tempo. Cyclus videobeeld 0..62 (IoU 0,83), reis 420 px.
`tools/tau1/video_bakB.py`: schaal 0,577 (IoU 0,88 op sluipen_00), 14 spelbeelden per cyclus, twee keer = 28; elk beeld
17,3 px verder naar rechts (gemeten: de staande voet schuift ~20-22 px per beeld, zoals het origineel). Voeten op de grond
gezet (onderkant op y 383). Frames `stokken/sluipen_video4/`, proef `rapport/sluipen_v4_ingame.mp4` (Test 90 lokaal,
tussen de twee keien, opname.js zet world op -1020).
20:40: Tom: "ik wil gewoon zijn animatie hebben, maar dan met deze skin". Dus geen nieuwe beweging uit een video: de 28
originele sluipframes precies zo, alleen aangekleed in het ontwerp (kap met tanden, schaduw, amberogen, vacht). Plan:
per frame image-to-image in Grok (zoals Mkuki), daarna keyen en op het origineel leggen. Eerst een proef met frame 0 en 11.

## 29-11 22:15: originele sluipanimatie aankleden, proef frame 0 en 11
Werkwijze: origineel frame opgeschaald op magenta (1650x1100, figuur 820 px) plus een ontwerpvel (hele figuur ref_tau1 plus
de kop ontwerp34_kop_hr) als tweede beeld, image-to-image in Grok via `file_upload` direct op het verborgen file-input
(geen canvas-overlay meer nodig). Prompt in localStorage `tau_sluip_prompt` (frame 11: `tau_sluip_prompt_hand`, met de
hand plat op de stok op de grond en "exactly two arms"). Ophalen: asset-url in eigen tab, img op ware grootte, vier tegels
van 400 CSS-px met zoom op scale 1 (scale <1 verkleint ook het opgeslagen bestand; muis eerst wegzetten, anders staat de
cursor in de tegel). Verwerken: `tools/tau1/sluip_aankleed.py` (key, IoU-fit op het onderlijf, eerst Lanczos verkleinen,
anders een gekartelde stippelrand).
- Frame 0: Grok ff5314c6-71c3-4330-9fba-f990e4d6b48c, IoU onderlijf 0,87. Diepe schaduw, amberogen, tanden, vacht.
- Frame 11: Grok 1881ca6a-3169-4a55-a7fc-9f7d6d900049, IoU onderlijf 0,92. Hand op de stok, twee armen; schaduw iets
  lichter dan frame 0 (ogen en wang meer in het licht).
- Frames: `sluipen_skin/sluipen_00.png` en `_11.png`; proef `rapport/sluipen_skin_proef.png` en `.gif`.
- Grok-tegoed: 2 beeldgeneraties. Wacht op akkoord van Tom voor de overige 26.

## 29-11 22:40: proef ronde 2 (voorstel Tom akkoord: anker, diepere schaduw, onderlijf uit het origineel; vacht blijft)
- Frame 11 opnieuw: Grok 44779bca-5411-415f-83e1-d5f25cc31a9a, drie beelden (origineel, ontwerpvel, `bron/sluipen_skin/anker_00.png`
  = aangeklede frame 0 als anker), prompt localStorage `tau_sluip_prompt_anker_hand` (kap, tanden, vacht en schaduw EXACT
  uit het derde beeld; alles boven de neuspunt bijna zwart, alleen de amberogen lichten op). Schaduw nu even diep als frame 0.
  IoU onderlijf 0,887.
- `tools/tau1/sluip_onder.py`: alles onder de broeksband pixel voor pixel uit het originele frame, daarboven Grok, de
  beige Grok-vacht ligt er altijd bovenop. Toegepast op 0 en 11.
- Grok-tegoed vandaag: 3 beeldgeneraties. Wacht op akkoord voor de overige 26.

## 29-11 22:50: vachtkleur terug naar het origineel
Tom: de vacht wordt in sommige frames donkerder; de originele vachtkleur van Amir is goed (een tintje donkerder mag), en
de vacht is op sommige plekken te veel. `tools/tau1/sluip_kleur.py`: kap en vacht (beige pixels) in Lab op gemiddelde en
spreiding van de vacht in de 28 originele sluipframes (`sluip_vachtkleur.json`), 3 L-punten donkerder. Elk frame krijgt
zo exact dezelfde vachtkleur. Volgorde nu: aankleed -> onder -> kleur. Hoeveelheid vacht: nog open, vraag aan Tom.

## 29-11 23:00: lange vacht (Tom: "het moet een langere vacht zijn", de vacht leek soms net zo lang als de oude)
- Nieuw anker frame 0: Grok 22825d15-747f-49d9-be08-8f3ec9d2e792 (IoU 0,834), prompt localStorage `tau_sluip_prompt_lang`:
  kap en schaduw exact uit het oude anker, vacht een SMALLE LANGE strook over de rug tot net boven de broeksband, niet
  bol over de schouder, schouder en bovenarm bloot. Anker nu `bron/sluipen_skin/anker_00L.png`.
- Frame 11: Grok 296ec9ca-4a90-4592-ba36-197d1c21527a (IoU 0,887), prompt `tau_sluip_prompt_lang_hand`, kap, schaduw en
  vacht exact uit het derde beeld (het nieuwe anker).
- Keten: sluip_aankleed -> sluip_onder -> sluip_kleur (3 donkerder). Grok-tegoed vandaag: 5 beeldgeneraties.

## 29-11 23:10: vacht voorop kort, achterop lang (Tom: "je hebt de voorkant langer gemaakt, ging me om de achterkant")
- Frame 0: Grok 9a1068a4-98fd-4ab5-802b-ef7da07f1d2e, prompt localStorage `tau_sluip_prompt_rug`: voorop alleen een korte
  kraag rond nek en schouder (zoals de oude vacht), achterop een cape die ACHTER de rug uitsteekt tot de taille.
  Kaptop zat boven de tegels: `sluip_stitch.py` neemt nu optioneel twee stroken van 75 px erboven mee.
- `sluip_aankleed.py`: vacht en kap tellen niet meer mee bij de IoU-fit (de lange achtervacht trok de pas scheef).
- Wacht op Tom voor frame 11 met dit anker. Grok-tegoed vandaag: 6 beeldgeneraties.

## 29-11 23:15: frame 11 met het achtervacht-anker
- Tom: achterkant goed. Wil eventueel het ontwerp ook zo aanpassen, en hoopt dat de lange achtervacht in sommige
  animaties meezwaait en meedraait.
- Anker nu `bron/sluipen_skin/anker_00R.png` (Grok 9a1068a4). Frame 11: Grok 0ddd0d07-a115-4f54-b448-33853a78d686,
  prompt `tau_sluip_prompt_rug_hand`. IoU onderlijf 0,777 (vacht uitgesloten van de fit).
- Grok-tegoed vandaag: 7 beeldgeneraties.

## 29-11 23:40: productie met de mantel (Tom 23:11: "ja doe maar"; het is een mantel, geen strook; achterkant mag vloeiend meebewegen)
- Nieuw anker frame 0: Grok 29cd6736 (mantel over de hele rug, geen blote huid tussen kap en vacht).
- Anker als heel figuur meegeven liet Grok de pose van het anker kopieren (frame 1 IoU 0,55). Oplossing:
  `bron/sluipen_skin/anker_kostuum.png` = alleen kap, gezicht en mantel uitgeknipt; prompt "POSE ONLY from the FIRST image,
  THIRD image shows ONLY the costume pieces". Werkt (IoU 0,77-0,85).
- `tools/tau1/sluip_pijp.py nr post t1..t6`: stitch -> aankleed -> onder -> kleur; tegels BIJ NAAM (op tijd sorteren gaf
  door elkaar gelegde tegels). Posts in `bron/sluipen_skin/posts_mantel.json`.
- Frames 0-11 af. Frame 10 lage IoU (0,58, Grok maakte hem wat langer) maar na het terugzetten van het onderlijf goed.

## 30-11 00:05: alle 28 sluipframes met de mantel af
- Frames 12-27 met dezelfde werkwijze (kostuumanker, `sluip_pijp.py`). Posts per frame in `bron/sluipen_skin/posts_mantel.json`.
  IoU onderlijf 0,69-0,88; het onderlijf komt toch uit het origineel.
- Controle: `rapport/plaat_mantel.png` (28 frames), `rapport/koppen.png` (koppen naast elkaar, flikkercheck),
  `rapport/sluipen_mantel_3paneel.gif/.mp4` (origineel | ontwerp | nieuw). Kap, tanden, schaduw en mantelkleur consistent;
  de mantel zwaait per frame iets mee.
- Frame 7: ogen gloeiden fel oranje; een eerste dimpoging pakte ook de kap mee (hersteld), nu alleen de ogen iets gedimd,
  nog wat feller dan de buren. Kandidaat om opnieuw te maken als Tom het ziet.
- Grok-tegoed vanavond: 37 beeldgeneraties in totaal (proeven 9, productie 28).
- Niet gemerged, niet in het spel gezet.

## 30-11 00:20: knipper erin (Tom: "kunnen we de knipper er nog in gooien, maakt hem levendiger, met het origineel")
- Het origineel knippert: half bij 9 en 15, dicht 10-14 (gemeten op het oogwit). `tools/tau1/sluip_knipper.py` zoekt de
  amberogen in de kapschaduw en doet ze op dezelfde frames dicht: gloed uit (schaduwkleur) plus een dun donker-amber
  ooglid; half = bovenste helft dicht. Geen Grok nodig.
- `rapport/knipper_3paneel.mp4`, `rapport/knipper_kop.mp4` (kop van dichtbij).

## 30-11 00:25: scherpte, gezicht, nieuwe koers
- Scherpte-test frame 0 (`rapport/scherpte_vgl.png`): lijnen dikker op Grok-resolutie + licht verscherpen, randscherpte
  37 (origineel 28, nu 29). Tom: "ja wel iets". Nog niet toegepast.
- Tom mist Amirs gezicht zoals in het ontwerp (schaduw alleen over voorhoofd) en wil leeuwachtiger ogen. Gezicht uit de
  schaduw optillen werkt niet (`rapport/gezicht_test.png`, modderig).
- Nieuwe koers: eerst een paar stilstaande actieshots vanuit het oorspronkelijke inspiratiebeeld + de lange mantel, om het
  uiterlijk onder de kap vast te leggen. Daarna kopvel en frames. Zie project-doc claude/tau1_overdracht.md.

## 30-11 00:45: actieshots, proef 1 (stokslag)
- Ogen (Tom): "leeuwen ogen, duidelijk iets veranderd maar ruimte laten voor de laatste vorm die we ooit gaan maken".
  Gekozen: goudgeel, amandel, buitenhoeken iets omhoog, iets minder oogwit, gewone ronde pupil. Zware zwarte rand,
  traanlijn en smalle kattenpupil bewaard voor een latere vorm.
- Bronnen opgehaald uit Grok: `bron/actieshots/ontwerp_d2fe_vol.png` (d2fe7961, 970x800) en `ontwerp_d2fe_kop.png`
  (kop op ware grootte, 500x500).
- Uploads: `ref1_ontwerp.png` (ontwerp op 1650x1100), `ref2_kop.png` (kop-close-up), `ref3_stijl.png` (Amir + bandiet).
  Prompt: `bron/actieshots/prompt_slag.txt`.
- Resultaat Grok 71e2d1d2: `bron/actieshots/proef_slag_71e2d1d2.png` (+ `_kop.png`), vergelijking
  `rapport/actieshots/proef_slag_vgl.png`. Gezicht goed leesbaar, ogen goud en amandel, mantel breed en waaiert uit.
  Let op: kapschaduw lichter dan in het ontwerp, gezicht iets frontaler, mantel erg groot (cape-achtig), lijnen nog wat dun.
- Grok-tegoed: 1 beeldgeneratie. Wacht op Toms akkoord voor de rest.

## 30-11 00:47: gepauzeerd
- Tom: "ik sluit dit voorlopig af. ik kom hier niet verder. Ik wilde gewoon een stoere upgrade van zijn skin, maar het
  blijft maar te lastig." Geen verdere generaties. Alles staat op claude/tau1, niets gemerged. Test 90 (live) blijft zoals hij is.
