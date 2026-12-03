# Krijgsheer (War Veteran skin, stok-Amir), nachtrun 30-11-2026

Opdracht Tom (03:39): sluipen, rennen, stapslag, slag 2 en de rol aankleden in design B Krijgsheer, met groene
stokken (de Kovu's plaatst hij zelf), omkleurbaar, niet makkelijk genoegen nemen. Alle 5 sets af, twijfels markeren.
Branch `claude/krijgsheer`, geen PR, niets live.

## Ontwerp
- B Krijgsheer, Grok-post `d17d7821-24bd-435c-91a2-5cc89cf132fd` (volle resolutie, groene stokken).
  Natuurlijke kleuren zonder stokken: `bron/ref_natuur.png`.
- Hulpkleuren-referentie: Grok-post `4994c273-0ff7-41a2-ba3b-62bd28070e0e`, `bron/ref_hulp.png`.
  Zones: broek blauw #2050FF, schort geel #FFE000, ijzer (schouderstuk, armkappen, riem) cyaan #00E0E0,
  leer (borstriem, banden) rood #E01010, vacht oranje #FF7A00, ivoor (hoorns, tandenketting) groen #00B050,
  oorlogsverf wit. Huid, gezicht, handen en voeten blijven zoals ze zijn.

## Werkwijze (tools/krijgsheer/)
- `paar.py bouw`: het frame groot rechts (1650x1100 magenta), de kostuumreferentie klein linksboven.
  `paar.py terug`: grootste figuur rechts keyen, schaal 0,94-1,09 en schuif +-14 px zoeken op IoU met het origineel.
- `plak.py`, `verwerk.sh`: een zoom van het rechterdeel (x 575-1728) op volle hoogte, terug op het eigen canvas.
- `vgl.py`: vergelijkplaat origineel / nieuw / omtrek. `raster.py`: 2x2-raster (proef, niet gebruikt, zie lessen).
- Prompt (Grok localStorage `kh_base`, `kh_pose_sl`): zie `prompts.md`.

## Lessen
- Een 2x2-raster met de staande ontwerpreferentie gaf bij sluipen een rechtop staande figuur: de referentiepose
  wint. Per frame los, met als referentie een al aangekleed SLUIPframe (`bron/ref_sluip.png`, sluipen_10), gaf de
  goede diepe hurk. Les: de referentie linksboven in dezelfde houding als de set.
- "DEEP low crouch: knees deeply bent, thighs almost horizontal" erbij hield de hurk laag.
- Grok laadt vanaf ~04:00 traag (20-40 s per pagina, soms bevroren tab). Na het versturen niet in hetzelfde script
  wachten op de post-url (time-out van 45 s): versturen, dan apart wachten en de tab-url lezen.

## Stand
- Sluipen: 00-21 af (IoU 0,67-0,84), 22-27 nog te doen. Posts: `bron/grok_posts.txt`.
- Nog te doen: sluipen 22-27, rennen (12), stapslag (28), slag 2 (27), rol (28), zonekaarten, Animeer tool.

## Stapslag (30-11, middag)
- Af: 28 frames, `hulp/stapslag/`, `kleur/stapslag/`, `zones/stapslag/`, `rapport/stapslag_krijgsheer.gif`. IoU 0,68-0,82.
- Referentie linksboven: de hulpkleuren-referentie (staand), NIET een aangekleed stapslagframe. Met ss00 als
  referentie (dezelfde gevechtshouding) nam Grok de benen van de referentie over (stap 03 en 04 werden een vaste
  stand, IoU 0,61). Les: lijkt de referentie te veel op het frame, dan kopieert Grok de referentie.
- Pose-teksten per fase (localStorage op grok.com, ook in `tools/krijgsheer/prompts.md`): `kh_pose_ss` (00-03, stand),
  `kh_pose_ssa` (04-08, voeten bij elkaar), `kh_pose_ssb` (09-16, stap), `kh_pose_ssc` (17-21, arm omhoog),
  `kh_pose_ssd` (22-27, rug naar de kijker). In ssa/ssb staat de dekking van de armen uitgeschreven (anders liet
  Grok de achterste arm zakken) en "BOTH green horns".
- Grok werd rond 12:00 traag: de pagina laadt in 20-60 s en de file-input komt pas daarna; `find` tot hij er is.

## Sluipen reparatie (30-11, middag)
Opdracht Tom: 12 sluipframes opnieuw (de andere 16 bleven staan), gele spikkels van de schort weg, GIF met nette
groene stokken op de plek uit `karakters/amir/stokken/plaatsing.json`.
- Opnieuw: 00 (verf), 07/08/09 (stap), 11/12/13/25/26/27 (hand naar de grond), 16/19 (blik naar links). IoU 0,70-0,87.
  Referentie linksboven: `bron/ref_sluip.png`. Posts in `bron/grok_posts.txt` (sr..). Vergelijking origineel / oud /
  nieuw: `rapport/sluipen_reparatie.png`.
- Pose-teksten (localStorage op grok.com, `kh_base` met [POSE] ingevuld; bij de handgroep ook de vuistzin vervangen):
  - 00 `kh_pose_sr0`: diepe sluiphurk met lange stap, achterste been gestrekt op de tenen, plus de witte verf uitgeschreven.
  - 07-09 `kh_pose_srstap`: "compact, LOW crouch ... his FRONT foot is flat on the ground below his chest; his BACK leg is
    bent with the knee low and its foot is BEHIND him, LIFTED off the ground in the middle of a step, only the toes
    pointing down ... feet close together, NOT a wide stance ... NOT taller than drawn".
  - 11-13, 25, 26 `kh_pose_srhand` (27: `kh_pose_srhand27`, met lunge): "his OTHER arm hangs long and nearly straight
    DOWN in front of his body between his knees, and that hand reaches down toward the ground"; de vuistzin uit kh_base
    vervangen door `kh_hand_srhand`: "His lower hand is OPEN, fingers spread, reaching down toward the ground ..., NOT a
    fist, NOT held at his chest or belly" plus de verf uitgeschreven.
  - 16, 19 `kh_pose_srblik2`: "head in PROFILE facing LEFT ... pupils sit in the far LEFT corners of his eyes, he does NOT
    look at the viewer" plus "two feet CLOSE TOGETHER under his body".
- Afgekeurd en opnieuw: 07 (eerste tekst "knee lifted HIGH" gaf een staande figuur, IoU 0,63), 26 (verfstreep over de
  ogen half weg), 16 (voeten te breed).
- 16 en 19 stonden na de IoU-zoektocht met de voeten op de onderrand en het hoofd 5-9 px hoger dan de buren:
  teruggezet met `tools/krijgsheer/paar_sluip.py` (vaste schaal 1,03, op de hoogte van het origineel).
- Omkleuren: `tools/krijgsheer/kleur_sluip.py` (kopie van kleur.py) met een tweede ronde die de randpixels naast een zone
  meeneemt (ruimere tint, geen minimum helderheid, niet voor ivoor). Gele spikkels in de hele set: 3310 naar 43 pixels.
  Ook de blauwe en cyaan randjes zijn weg. Alle 28 `kleur/` en `zones/` opnieuw.
- Groene stokken: `tools/krijgsheer/stok_sluip.py` zet de vorm van de echte stok (zoals `tools/stok_bak.py`) fel groen op
  de plaatsing uit plaatsing.json, met de maskers (achter/weg/voor) van de Animeer tool. GIF: `gif_sluip.py`,
  `rapport/sluipen_krijgsheer.gif` (2x, 70 ms).
- Grok: `eval(localStorage...)` mag niet meer (CSP), het verstuurscript staat nu inline in de javascript-aanroep.
  Navigeren met `location.href` midden in een batch breekt de rechten van de batch: naar assets altijd met navigate.
- Daarna ook 05 en 10 opnieuw (Tom, 13:16): die misten ook de gezichtsverf. Oorzaak: ze kwamen uit de proefronde met
  `ref_sluip.png` als referentie, en dat aangeklede frame 10 heeft zelf geen verf, dus Grok nam het gezicht zonder verf
  over. Nu met een nieuw frame mét verf als referentie (05: het nieuwe frame 12, 10: het nieuwe frame 08) en de verf
  per streep uitgeschreven (`kh_pose_sr0`, `kh_pose_sr10`). Beide in een keer goed (IoU 0,73 en 0,71). Alle 28 frames
  hebben nu verf; GIF en vergelijking opnieuw.
- Animeer tool Krijgsheer (kloon van de Animeer tool Amir stokken): https://claude.ai/artifact/RxVVS2yr8dopECwAFLRt8o
  Sluipset en (30-11, 15:00) de stapslag (Krijgsheer-kleuren, de plaatsing uit plaatsing.json, groene stokken). Eigen opslag
  (`animeer-krijgsheer-v2`), dus los van de stokken-tool. Andere sets erbij: hetzelfde `D`-blok met een anim en init per set.
- Stapslag in de Animeer tool Krijgsheer (30-11, 15:00): `kleur/stapslag/` als `f/stapslag_NN.png`, init uit
  `stokken/plaatsing.json` (frames.stapslag), 83 ms per frame. Bouwen: de `const D=`-regel van index.html aanvullen
  (anim + init per set) en met publish_files de pagina en de frames meesturen.
- Rugband weg (Tom, 15:05): `tools/krijgsheer/rugband.py` (band over de vacht wordt vacht, met een stuk vacht ernaast) en `rugband2.py` (losse band op een blote arm wordt huid), op 21-27.
- Vergelijking in de Animeer tool Krijgsheer (30-11, 15:20): rechts naast het speelveld hetzelfde frame in de oude outfit, uit het spel (`o/<set>_NN.png`, de gespiegelde sets terug gespiegeld). Een nieuwe set: ook zijn speelframes als `o/` meesturen.
- LES benen (Tom, 16:10): Amir kijkt naar rechts en zijn RECHTERbeen is het been dichtst bij de kijker. Grok draait de
  heupen naar de camera en zet dan zijn LINKERbeen voor, met de schort in het midden. Controleer per frame niet "welk
  been staat rechts in beeld" maar "welk been is het": staat in het origineel het rechterbeen voor, dan moet dat in de
  Krijgsheer ook. Twee pose-teksten hielpen niet. Wat werkt: `tools/krijgsheer/benen.py`, de benen van het originele
  frame (broek omgekleurd naar hulpblauw) onder het bovenlijf van de Krijgsheer, eventueel met zijn schort erover.
- Schort (Tom, 19:39): moet natuurlijk meebewegen met de stap, geen geplakte lap. Proef op frame 14: originele benen
  (`benen.py` zonder schort) en dan Grok alleen de schort laten tekenen (`kh_schort2` in localStorage, verstuurd met
  `kh_fire2`). Grok-post 4a9871e9-8c71-4dec-847f-3f24eb64683b, nog niet opgehaald (Chrome liep vast bij de screenshot).
- Benenpijplijn (30-11, 22:00): zie `tools/krijgsheer/beenpijp.sh` en het overdrachtsdocument in het project.
  Grok-teksten (localStorage op grok.com):
  - kh_benen: This picture shows only the lower body of a cartoon character, seen exactly from the side, frozen mid-stride facing right: loose blue trousers and bare feet. This is a single still image. Redraw it CLEAN and SHARP in a crisp 2D cartoon style with thick black outlines and flat cel shading, as if inked by hand. Keep EXACTLY the same pose: the same two legs in the same places, the same leg in front (the leg on the right of the picture is in front and nearest to the viewer, its thigh drawn in front of the other), the same knee bends, the same feet and toes in the same positions, the same size and position in the picture. Do NOT add anything: no upper body, no apron, no belt, no objects. The fold lines in the trousers stay and the separation between the two legs stays clearly visible. Background stays solid flat magenta #FF00FF.
  - kh_schort2: Edit ONLY the LARGE figure on the right. Add ONE thing: the yellow cloth from the small reference, as a natural hanging loincloth flap. He is seen from the SIDE, stepping forward to the right. The cloth hangs from the front of his cyan belt and moves naturally with the step: it falls down in front of his hips, drapes over and against the top of his FRONT thigh (the leg on the right of the picture), bends with that thigh, and its loose bottom edge swings a little back toward the back leg, ending around the knee, with soft folds. It is NOT a flat rectangle facing the viewer and NOT centred between his legs. Change NOTHING else: keep his blue trousers, both legs, which leg is in front, both feet, his upper body, arms, head, the pauldron with BOTH green horns and his pose exactly as they are. Same flat cel-shaded cartoon style with thick black outlines. Background stays solid flat magenta #FF00FF.
  - kh_fire2 = kh_fire met `localStorage[window.__tekst]` als tekst. Grok moet op Afbeelding staan (niet Video).

## Stapslag benen, ronde 2 (30-11, 22:00 tot 23:00)
- Frames 00 tot en met 21 hebben nu de originele benen (scherp nagetekend, het juiste been voor) en een schort die
  meebeweegt. Afgekeurd en opnieuw: 02, 06, 10, 17, 18, 20 (benen te smal of ingezoomd, IoU onder 0,8), schortpas 03 en 07 (plat
  in het midden). Grok-schorten met hoorn: `hoorn_plak.py` (nog nooit nodig gehad, maar staat in de pijplijn).
- Grok springt soms op Video (andere sessie): het verstuurscript zet nu zelf Afbeelding aan en stopt anders.
- Rugframes 21-27: de voorschort hoort van achteren alleen tussen de benen zichtbaar te zijn, niet over het zitvlak.
  Tekst `kh_schort_rug2` in localStorage. 21 is zo gedaan.
- FOUT (Tom, 23:01): in de rugframes zit het schouderstuk aan de verkeerde kant. Het staat links in beeld, maar met de rug
  naar de kijker is links in beeld zijn andere schouder. Geldt voor het bovenlijf van 21-27 (uit de eerdere Grok-ronde).
- Handigheidje schouderstuk (Tom, 23:18): het hoort op zijn RECHTERschouder. Met de borst naar de kijker is dat links in
  beeld, met de rug naar de kijker rechts in beeld (de arm vooraan). `tools/krijgsheer/schouder_check.py <set>` meet het
  schouderstuk tegen het midden van de riem, met per set de lijst rugframes (stapslag 21-27). Draait aan het eind van
  `beenpijp.sh klaar`; draai hem ook na elke andere Grok-ronde. Nu: 00-20 OK, 21-27 FOUT (moeten nog opnieuw).
- Schouderstuk rugframes (23:30-00:00). LES: Grok kan een onderdeel niet "verplaatsen" (twee pogingen gaven een rond
  schijfje met de hoorns tegen zijn kin) en ook niet "gladtrekken" (dan tekent hij de vorm opnieuw, weer het schijfje).
  Wat werkt: `tools/krijgsheer/schouder_wissel.py` knipt het schouderstuk met zijn twee hoorns (geen halskettingtanden,
  alleen stukken > 60 px), spiegelt en draait het en zet het op de rechterschouder; de oude schouder wordt kale huid met een
  gladde, ronde omtrek (RONDING=11), rood leer eronder wordt huid. Plaats per frame in `schouder_plaats.txt` (op het
  schoudergewricht waar de arm het lijf verlaat, de hoorns van het gezicht af). De originelen staan in `bron/schouder_fout/`.
- Schort in rugframes: Grok hangt hem altijd over het zitvlak. `schort_plak.py --achter` (vanzelf voor de RUG-frames) legt
  hem achter het lijf, zodat alleen het stuk tussen de benen te zien is; resten oude schort onder de riem worden broek.
- Stapslag benen 22-27 af (00:30). Rugframes: Grok maakt de brede lage uitval steeds een smalle wandelpas; `kh_benen_breed`
  (kh_benen + "VERY WIDE, LOW fighting lunge ... do not narrow the stance") werkt, maar Grok geeft dan 16:9: `beenpas.sh`
  (pas_bbox.py zet de figuur op de bbox van de invoer). Alle 28 frames OK in schouder_check. GIF: rapport/stapslag_krijgsheer(_2x).gif.
- Rugframes 21-27, vacht en arm (Tom, 00:04): na de schouderwissel miste een stuk bovenarm en liep de vacht niet over de
  linkerschouder door zoals in het origineel. Grok-tekst `kh_vacht_rug` op het hele frame, en dan `vacht_plak.py` (via
  `vachtpas.sh NN tegel`): alleen het gebied van de oude schouder (+14 px) uit de Grok-pas overnemen. Herbouwen met de bewaarde
  tegels: `rugherbouw.sh NN benentegel schorttegel [pas]`. 26 had twee pogingen nodig (eerste zonder vacht op de schouder).
  LES: vergelijk na elke ingreep het silhouet met het origineel (de rode omtrek), niet alleen het nieuwe onderdeel.
- 19 en 20 (Tom, 00:17): ook daar zat het schouderstuk verkeerd. Halverwege de draai: rug al naar de kijker, maar de
  opgeheven rechterarm nog LINKS in beeld, dus het stuk hoort daar. In schouder_check `DRAAI` (19, 20; controle als borst)
  naast `RUG` (21-27); `ACHTER` (beide) geeft de schort achter het lijf. Bovenlijf opnieuw aangekleed vanaf het origineel met
  `kh_aankleed_rug2/3/4` (rug4: arm recht omhoog, brede vacht). 20 na paar.py nog 14 px verschoven op het silhouet (omtrek.py).
  LES: de rugkant begint al bij 19, niet bij 21; per frame vaststellen of de kijker de borst of de rug ziet.
- Schouderstuk als losse laag (Tom, 00:27: "kan ik hem zelf plaatsen?"). Stapslag 19-27 zijn nu kaal (bron/kaal, zonder stuk; de
  versie met stuk in bron/met_stuk); het stuk staat los in `los/schouderstuk.png` (Krijgsheer-kleuren, `_hulp`/`_zones` erbij)
  en is in de Animeer tool een laag "Schouderstuk" (aan in 19-27, beginplaats uit los/schouder_init.json). Tom plaatst het;
  daarna zijn plaatsing (Kopieer alle instellingen) inbakken. 19 en 20: bovenarm onder het stuk teruggezet met `arm_terug.py`
  (19, uit het origineel) en `arm_brug.py` (20, losse onderarm aan de schouder).
- Bovenlijf zwierf af (Tom, 00:37: "die hoek klopt niet"). Gemeten tegen de omtrek van het origineel: 18, 20, 21, 24 en 25
  hadden het bovenlijf in een andere houding (20: opgeheven arm achter het hoofd in plaats van ervoor; 21: een extra hangende
  arm; 24/25: achterste arm te ver uit). De benen klopten wel. LES: Grok laat bij het aankleden de draaiing van het
  bovenlijf los, en onze checks keken alleen naar benen en schouderstuk. Nu `tools/krijgsheer/boven.py`:
  `meet` (omtrek boven de riem tegen het origineel, FOUT onder 0,75; draai na elke Grok-ronde), en `prep`/`terug`: het blote
  origineel boven de riem (vacht al hulporanje, oude vacht over de riem wordt riem) op de Krijgsheer vanaf de riem, Grok
  tekent het schoon en zet alleen armkappen en verf erop (`kh_boven_rug`; 21 `kh_boven_21`: geen verf op de arm voor het
  gezicht; 18 `kh_boven_18`: met schouderstuk, ketting en borstriem). Grok tot en met de riem overnemen. Bovenlijf-IoU nu
  0,90-0,95. Oude versies in `bron/voor_boven/`. Grok gaf de hoorns van 18 geelgroen (tint 80-90): naar zonegroen gezet.
- Schouderstuk in hoeken (Tom, 01:01): Grok-modelsheet (post e7ceba5f-a838-4a9e-8f52-dc2c4bf78360, tekst kh_pauldron_sheet, invoer het stuk uit ref_hulp) gaf voor, schuin, zijkant en achter. Voor had drie hoorns, dus voor blijft het oude stuk. In los/: schouderstuk_schuin/zij/achter (126 hoog, Krijgsheer-kleuren, _hulp erbij). In de Animeer tool kies je de hoek bij de laag Schouderstuk (toets H).
- Schouderstuk los vanaf frame 15 (Tom, 01:06): 15-18 kaal gemaakt (schouder_wissel.py KAAL=1 VORM=vul RONDING=11; met stuk in bron/met_stuk), de laag in de tool op dezelfde plek met `schouder_fit.py` (past los/schouderstuk.png op het ingebakken stuk, plaat en hoorns apart; FLIP=0), uitkomst in los/fit/. In de tool-db (frames/stapslag-17, -18 bestonden al) bijgewerkt. schouder_check slaat de LOS-frames (15-27) over.
- Schouderstuk 'voor' = het stuk uit frame 10 (twee hoorns, zelfde bolle plaat als 0-14; 14 toont maar een hoorn), teal randje weggepoetst. Het oude stuk heet nu los/schouderstuk_oud.png en is de stand 'oud' in de tool; 19 en 22-27 staan daarop zodat Toms plaatsing gelijk blijft. 15-17: flip uit, rot 0, w x1,22 (zelfde grootte als 14). Renderen buiten de browser: /tmp/render2.py-aanpak (Playwright op een lokale kopie van de tool, db-plaatsing erin geladen, #stage per frame).
- Verspringing in de stapslag (Tom, 03:15): de benen en schort van 20-27 waren per frame door Grok getekend en flikkerden, terwijl het origineel daar stilstaat (onderlijf frame-op-frame IoU kh 0,80-0,85 tegen origineel 0,93-0,98). LES: meet ook de beweging tussen frames tegen het origineel, niet alleen elk frame los. Nu `benen_vast.py BRON van tot` (dezelfde benen voor alle frames, verschoven zoals het origineel) en `benen_kies.py` (kiest de bron per frame zo dat de sprongen het origineel volgen): 20-27 hebben de benen van 21. Oud in bron/voor_benenvast/.
