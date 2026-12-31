# Bibi Shani, de kruidenvrouw

Status (20-12-2026): ingebouwd als MVP, met drie variaties (schenken, plank, boos naar het kind); de amuletclips staan klaar (onderaan) (zie "Zo is ze ingebouwd" onderaan): ze staat, loopt en praat in Co-op Ishmul (en de
varianten met de Water Court), op The Dye Yard thuis in de verftoren van The Dye Court, en op The Raid op de markt in het dorp (haar hut of een
wandeling, sinds 20-12-2026). Ze verkoopt nog niets. Hieronder eerst de
frames, dan de wens van Tom, dan hoe het in de code zit. Ontwerp, quest en verkoop: de overdrachten in het
claude.ai-project (`claude/kruidenvrouw_ontwerp.md`, `claude/shani_overdracht.md`).

Wie ze is: een reizende kruidenvrouw en kalebasverkoopster, warm en een tikje ondoorgrondelijk ("geen dokter, ze heeft
haar middeltjes"). Bruine jurk, saffraangele tulband, kralen, schouderband met zakjes en een mandje, een flessenkalebas
in de hand. Contrast: Martine is het gevaarlijke gif, Kivuli is schimmig, Shani is warm.

## De frames

Alles gemaakt met `tools/shani_knip.py` uit Toms mp4's in `karakters/shani/bron/` (de Grok-ID voluit in de naam).
Basis (rusthouding, driekwart naar links): Grok `2f8591b7-e6b8-493b-91f9-a5b5b9b9e9fb`; elke clip begint daar.

| map | Grok | frames (12 fps) | gebruik |
| --- | --- | --- | --- |
| `idle` | `f1763208-516a-44e2-abec-fb201e963be4` | 47, lus | de rustige basis-idle: ademen, licht wiegen, even opzij kijken |
| `praat` | `9d8cb96c-b12c-4308-9d4a-99595299ec58` | 42 | gewoon praten (hand in de zij, knikken); heen en terug afspelen, dan is er geen naad |
| `aanbieden` | `6ecbe578-c0d3-4963-9b35-2055af1d4aa7` | 112, lus | praten en de kalebas op heuphoogte naar links aanbieden (twee keer per lus); kalebas in de nabewerking op rustmaat gehouden |
| `loop` | `5a89475f-940b-41cc-a325-99abbe014c04` | 16, lus | lopen naar links (op de plek): rustige, trotse pas |
| `schenk` | heen `944041c2-0381-4df0-be63-8b7cae5fce68`, terug `58bf3d45-4ce1-4a96-b5da-3a07fe228b6e` | 116, een keer | variatie: een bakje (donkerbruin) van haar riem, schenken uit de kalebas, terug |
| `boos` | heen `5327d11c-171c-4cc9-9441-00dc97459d38`, terug `068de921-1fd8-45e7-a6b1-d89d87e4118d` | 110, een keer | variatie: kalebas aan de riem, vuisten in de zij, boos kijken, dan laat ze het gaan |
| `schap` | heen `8635ecca-bbfc-48c1-b3bc-9620195ecd5c`, terug `08e60da4-ce19-4307-840f-98b3f2897d6f` | 204, een keer | variatie: met echte passen naar achteren, een potje (donkerbruin) van een hoge plank, in haar mandje, terug; doek 299x441, grond 422 |

- Doek 299x420 voor alle clips, grondlijn op rij 401, kruin rond rij 2 tot 17, voeten tussen x 89 en 248 (midden ~168).
  In de originele kleuren uit Grok (zoals Duka), 256 kleuren.
- Maat: van tulband tot voet even lang als de stadswacht, 1,3 x `CHAR_H` (`WACHT.tall`). Proef in Co-op Ishmul bij de
  castellum-fontein: past naast de wachten en de dadelverkoper.
- Ze kijkt naar links. Naar rechts (bijvoorbeeld tegen de poortwacht praten): spiegelen.
- Laag en licht: zoals de stadswacht (`wachtTeken`: schaduwellips `zonEllips`, randlicht `persLicht`).
- Loop: lus van 16 beelden (1,33 s per twee passen, 1,5 pas per seconde). Tom vond die net te vlot: afspelen op 0,8x
  (104 ms per beeld); trager gaat zichtbaar haperen (Grok heeft 12 echte beelden per seconde). Vooruitgang gemeten aan
  de voet die op de grond staat: 14,9 doekpixels per beeld, dus 238 per lus van 16 (op spelmaat omrekenen met de schaal
  van het doek). Stoppen op een beeld met de voeten bij elkaar, dan de idle. Grondlijn van de loop: rij 394 tot 402
  (de voeten komen los), gebruik 401 zoals de andere clips.
- Drukkere idle-varianten voor later (nog niet gedownload): `a73379b8-cec8-471e-868d-caa635641e84` (wiegend, wachtend
  op klanten) en `341fb754-7b40-4e52-9367-dd2e19a28478` (klopt tevreden op haar zakjes).

## Waar ze staat (wens van Tom, 19-12-2026)

Altijd via een knikkerzak (regel 16), per ronde of bezoek een plek:

- **Ishmul** (Co-op Ishmul en de Ishmul-varianten in Survival):
  - soms zit ze in het eerste gebouw; met E kun je naar binnen (een simpele binnenkant, nieuw te maken). Tom later die
    dag: dat is het eerste gebouw als je de Water Court binnenkomt (het meest links), en ze is niet in het actieve deel;
  - soms loopt ze door het dorp (in de Water Court: over het hof), met de loop, en staat af en toe stil in de idle;
  - soms staat ze te praten met de meest rechtse wachter (de poortwacht van de Water Court), gespiegeld naar hem toe,
    met de praatclip;
  - is Kivuli er niet, dan kan ze ook bij Duka in de winkel staan.
- **The Raid**: op de markt in het dorp (sinds 20-12-2026, zie "De markt van The Raid" in `notities/multiplayer.md`): elk
  bezoek, afwisselend in haar hut (de hoge koepelhut, E naar binnen) en wandelend door het dorp.
- **The Dye Yard**: elk bezoek thuis, in de verftoren van The Dye Court (sinds 26-12-2026, `notities/verfhof.md`).

Gedrag: als je haar aanspreekt (E) gaat ze van wat ze doet terug naar de rusthouding (nooit een sprong; lopen stopt
eerst op een beeld met de voeten bij elkaar), draait zich naar de speler (spiegelen) en praat (`praat`); bij een
aanbod `aanbieden`. Ze blijft naar je gedraaid zolang ze tegen je praat (Tom, 20-12-2026: in haar winkeltje stond ze
soms de verkeerde kant op): ook als je om haar heen loopt, zolang haar riem open is, en tot haar stem tegen jou (groet,
aanbod, koop, geen goud, afscheid) klaar is; pas daarna draait ze terug naar de kant van haar plek. Zie "Naar jou
gedraaid" hieronder. Wat ze verkoopt en de quest: zie de overdrachten in het project (nog niet in de MVP, tenzij Tom
het zegt).

## Zo is ze ingebouwd (MVP, 19-12-2026)

Code: het blok `SHANI` naast de stadswacht (`// ---- Bibi Shani, de kruidenvrouw`), met `shani` (haar stand), `shaniStap`
(elk beeld), `shaniTeken` (de laag van de stadswacht, met `zonEllips` en `persLicht` zoals `wachtTeken`, haar naam in het
bordje van de spelers en het wolkje `kivWolk`). Tom koos op 19-12-2026 (de vier vragen vooraf):

- **Hoe vaak:** op Ishmul is ze er bij elk bezoek aan de Water Court, de plek uit een knikkerzak; in het deel waar
  gevochten wordt nooit (Tom, later op 19-12-2026: "niet in het actieve deel"); op The Dye Yard is ze elk bezoek thuis (The Dye Court), op The Raid een op de drie
  winkelbezoeken, nooit samen met Kivuli.
- **Binnenkant:** een kruidenkamer met bestaand decor (planken vol spullen met een seed, een raam, een paal; `WINKEL.planken`).
- **Aanbod:** de eerste E praat (een groet met haar stem, of een zin van deze plek), de E daarna (binnen `SHANI.gesprekNa`
  s) is het aanbod met de aanbiedclip: in Co-op slaat ze haar riem open (`shaniRiemOpen`, zie "Haar winkelscherm en het koppelen" in
  `notities/shani-items.md`); heeft ze niets meer, of buiten Co-op, een plaagzin ("Not today, dear...") en een zucht. De zinnen: `SHANI_ZEG`. Dichtbij staat het praatteken "[E] Talk" (of "[E] Trade" als ze iets voor je heeft, `shaniHandel`)
  (`praatEWolk`, zie `notities/praatteken.md`).
- **Lopen:** heen en weer over het hof van de Water Court (`SHANI.dorp.pad`: van 600, bij haar deur, tot 1850), aan elk eind
  even staan, en uit een knikkerzak (1 op 3) halverwege even stil. Staat er iemand bij haar (ook een teamgenoot), dan blijft
  ze staan en kijkt ze hem aan.

Waar ze is beslist de host (`shaniHostStap`), uit knikkerzakken (`SHANI.zak`, via `kivZak`):

| moment (`shani.ctx`) | zak | plekken |
| --- | --- | --- |
| op straat (de rondes en de pauzes) | geen | nergens: niet in het actieve deel |
| de Water Court open (`wcNu`), per bezoek | `wc` | `huis`, `dorp` (over het hof), `poort` (links van de poortwacht, gespiegeld naar hem toe) of `duka`; is Kivuli er, dan de volgende knikker in plaats van `duka` (lukt dat niet, dan `poort`) |
| The Dye Court (The Dye Yard) | `dye` | elk bezoek `huis` |
| de markt van The Raid open (`rmNu`), per bezoek | `rm` | `huis` (de hoge koepelhut) of `dorp`; daarna wisselt ze om de `RM.shaniWissel` s (`shaniRmWissel`) |
| heeft iemand een vol, slapend amulet (`mpcWardVolTeam`), in de Water Court of op die markt | geen | altijd `huis`, zie "Het donker" in notities/amulet.md |

De host stuurt `{t:'shani', p, x, d, w}` bij een nieuwe plek en elke 2 s (`SHANI.dorp.sync`), ook voor wie later binnenkomt;
een gast loopt zelf en schuift bij naar de x van de host (`shaniNetIn`). Praten is per speler: ze draait zich op jouw
scherm naar jou en praat; de anderen zien haar staan (iemand is bij haar).

- **Een andere plek** (`shaniNaar`): van het hof naar huis loopt ze eerst naar haar deur, dan vervaagt ze
  (`SHANI.inUit`); naar het dorp komt ze haar deur uit. Andere wissels vervagen op hun plek.
- **Haar huis** is gevel 3 van Ishmul, het losse huis vooraan in de Water Court (het eerste gebouw als je binnenkomt,
  het meest links; `SHANI.huis.gevel`). De kamer (`binnen` met `shani: true`,
  een kamer met diepte op `MPC_KAMERS.shani`, zie notities/kamers.md)
  gaat alleen open als zij thuis is en er geen vijand leeft (`shaniHuisOpen`, `shaniVijand`, `binnenEBij`; de vermomde spion
  van The Raid telt niet, want die loopt ook tijdens de markt door het dorp); dan staat er een wolkje
  boven de deur (`shaniDeurTeken`). Komt er een vijand of gaat ze weg terwijl je binnen bent, dan sta je weer buiten
  voor haar deur (`shaniBinnenUit`). Naast dit huis zit de kelder van voren (`KVOOR`, op de zijkant): die blijft los van haar deur.
- **Bij de poortwacht** (`shaniPoortStap`): afwisselend praten en stil, en soms doet hij er een variatie bij
  (`wachtPraat`). Staat Bibi Shani dichter bij je dan de wacht, dan is E en de hint voor haar.
- **Naar jou gedraaid** (`shaniTegenJou`, `shaniJouKant`, `shaniStemJou`): in een gesprek kijkt ze elk beeld opnieuw
  naar waar jij nu staat. Daarna blijft ze naar jou gedraaid zolang haar riem open is (`shaniWaar.mijnUI`) of haar stem
  tegen jou nog klinkt (`shani.tegenJouT`: de lengte van het geluid plus 0,4 s, of `SHANI.tegenJou` als die nog onbekend is)
  en je binnen de afstand van de riem staat (`SHANI.bij * SHANI_STEM.weg`). Dat geldt thuis, bij Duka, in de sandbox, op het
  hof en bij de poortwacht (daar praat ze dan niet met de wacht). Sta je binnen `SHANI.draaiMarge` vlak voor of achter
  haar, dan draait ze niet om. Haar neuriën, zuchten en "Watch out!" bij de variaties gaan via `shaniStem` en draaien
  haar niet. In Co-op is het per speler: een teamgenoot die bij haar koopt, ziet zij op jouw scherm niet aan.
- **Clips** (`SHANI.anims`): van de ene naar de andere altijd via een rustbeeld (`rust`: idle 0, praat 0, aanbieden 0, 48,
  106; `shaniNaRust`, de kortste kant op, aanbieden alleen vooruit), daar draait ze ook (`wilFlip`, spiegelen). Uit de
  loop pas op een beeld met de voeten bij elkaar (`stop`: 4, 8, 11), dan een crossfade van 0,22 s naar de rust
  (zijaanzicht naar driekwart). De loopsnelheid is de gemeten pas: 14,9 doekpixels per beeld op haar maat (`shaniV`).
- **Sandbox:** onder Decor, de rij **Bibi Shani** (Shani, Shani: walk, Shani: talk, Shani: offer, Shani: at guard, Weg;
  `sbShani`, plek `sb`).
- **Testen:** `node tools/shani_test.js [map]` (sandbox: lopen, stoppen op de voeten, stilstaan bij Amir, praten, aanbod,
  naar Amir gedraaid blijven als hij om haar heen loopt en bij haar afscheid,
  bij de wacht, elke wissel vanuit rust) en `node tools/mptest.js --shani --spelers 2 [--shots map]` (Co-op Ishmul: niet op
  straat, dan in de Water Court de plek gelijk bij host en gast, het hof, E, haar huis, de poortwacht, Duka; met `--kaart dye` of `--kaart raid` de winkel).

Haar stem (`sounds/shani/`, `SHANI_STEM`, `shaniStem`) en haar winkel staan in `notities/shani-items.md`. Nog niet: de quest, de drukkere idle-varianten.

## De variaties: schenken, plank, boos (Tom, 20-12-2026)

Drie korte acties tussen de idle door, zodat ze niet alleen in driekwart staat. Elk is een Grok-clip heen (vanaf de basis
naar een piekbeeld) en een terug (naar de basis), aan elkaar geknipt met `tools/shani_knip.py` (VAR): de 960-clips zijn
op de oude 928-clips gelegd op de beste overlap van het silhouet, de naad in het piekbeeld is een harde knip (overvloeien
gaf een dubbel hoofd), begin en eind vloeien over in de rusthouding. Piekbeelden: schenken `4eea42ea-0953-4a9d-9f16-f416889fc7b3`,
boos `e570a8b4-99b7-451c-b621-fd5dc0db9afa`, plank `8850e7b6-5ae4-4369-ae77-9c8b586195ce`. Bakje en potje waren
groen (#00FF00) uit Grok; `tools/shani_knip.py` (`groen_bruin`) kleurt ze donkerbruin (Tom, 20-12-2026: "gewoon even een kleur").

- **Code:** `SHANI.anims` schenk, boos, schap met `een: true` (een keer afspelen, rust op het eerste en laatste beeld),
  `geluid` (per beeld een geluid) en voor schap een eigen doek (`h`, `ground`). `shaniAnimStap` speelt ze een keer af en
  gaat dan met een korte crossfade naar de idle; moet ze ervan af (E, een andere plek), dan maakt ze hem vlot af
  (2,5x, zonder geluid). Midden in een variatie draait ze niet om. Lui geladen (`shaniVarLaad`): de beelden komen pas als
  ze op een plek staat waar de variatie kan.
- **Wanneer** (`SHANI.var`, `shaniVarStap`): in rust elke 9 tot 16 s een knikker uit de zak van haar plek: thuis plank,
  schenken, plank of niets; bij Duka schenken of niets (twee keer); op het hof (aan het eind van haar pad of halverwege
  stil) schenken of niets (twee keer); bij de poortwacht nooit. Nooit tijdens een gesprek of met haar riem open.
- **Boos naar het kind** (`shaniBoosKind`): rent het kind (KIND) op het hof binnen 3,2 Amir langs haar, dan uit de zak
  (twee op drie) boos, naar het kind gedraaid, met "Watch out!" (`sounds/shani/boos_watchout.mp3`, van Tom, ook in haar
  wolkje), daarna 20 s niet. Loopt ze, dan stopt ze eerst op een beeld met de voeten bij elkaar.
- **Haar plank thuis** (`SHANI.var.plank`): een losse wandplank vlak achter waar ze in haar kamer staat; daar pakt ze het
  potje vanaf. Elders (Duka, het hof) doet ze de plankvariatie niet.
- **Geluid** (`shaniVarGeluid`, alleen als je in de buurt bent en in dezelfde ruimte): schenken klokt (ruis door een
  bandpass die zakt terwijl het bakje volloopt, `SHANI_GELUID.giet`) en eindigt met haar zucht; de plank: neuriën en twee
  tikjes (het potje pakken en in het mandje); boos: "Watch out!" en daarna haar zucht.
- **Sandbox:** onder Bibi Shani de knoppen Shani: pour, Shani: shelf, Shani: angry; met Child en Shani: walk wordt ze
  vanzelf boos als het kind langs rent.
- **Testen:** `node tools/shani_var_test.js [map]` (de drie variaties in de sandbox met hun geluiden, boos bij het kind,
  en in Co-op Ishmul haar kamer; in een kamer met diepte hangt geen plank, dus daar doet ze de plankvariatie niet, `SHANI.var.zak.kamer`). Werkt ook in een gedeeltelijke checkout: wat ontbreekt haalt hij van GitHub.

## Haar winkelscherm: de riem (Tom, 20-12-2026)

Zoals Kivuli zijn mantel heeft, verkoopt Shani van haar eigen lijf: de UI is een uitsnede van haar jurk met de leren
riem, de schouderband, het mandje op de heup en zes leren labeltjes aan kralenkoordjes (twee rijen van drie) waar de
spullen aan hangen. Ze heeft geen doek op de grond. Tom: "voorlopig top" (mockup 8). Ingebouwd op 20-12-2026: zie "Haar winkelscherm en het koppelen" in `notities/shani-items.md`.

- Plaat: `design/shani/riem.png` (607 x 607, transparant), gemaakt met `python3 tools/shani_riem.py` uit
  `design/shani/bron/` (Grok `89eaf704-6147-459c-93fb-9eca6d5723a7`; nu een schermafdruk van de Grok-pagina, het
  origineel downloadt Tom zelf naar `bron/`, geef het dan mee aan het script).
- Weg ernaartoe: eerst platte cartoonplaten met dikke lijnen (te licht en vrolijk, geen vaste vakken, geen zigzag: paste
  niet bij Kivuli en Duka), daarna met de mantel van Kivuli als stijlvoorbeeld (`efec7e79-555b-4520-a317-c7eef8da1820`,
  leek te veel op Kivuli: zwart met zijn biezen), dan bruin met kralen (`57a52246-d8b3-491b-b410-f73f28f914c5`, maar
  met een witte waas als rand die na het uitknippen een vale lichtbruine ring gaf), en tot slot dezelfde plaat met een
  scherpe jurkomtrek op magenta (`89eaf704-...`). Les: een plaat voor een UI altijd met een scherpe omtrek op magenta
  laten maken en zelf vervagen waar nodig; een door Grok getekende witte waas is er niet schoon uit te halen.
- Kleur: het bruin is per kanaal met een gamma naar haar jurk in het spel gebracht (rok ~102,60,33), net iets
  donkerder dan haar jurk zodat de spullen opvallen. Saffraangeel alleen als klein accent (kralen, rand van het mandje).
- Opbouw als de mantel van Kivuli (dezelfde `km-`klassen): plaat, labeltjes op 38,7 / 49,1 / 59,6 % breed en 50,5 /
  73,5 % hoog, prijs als pil eronder, uitlegplaquette met het grote plaatje, knoppen Buy, Close, Done. De plaat staat
  aan de kant tegenover Shani. Niet alle haakjes zijn gevuld; de items uit `items/shani/` (branch `claude/shani-items`).
- Het mandje is de questplek: een uitroepteken als je de zeldzame vondst bij je hebt (zie de quest in de overdracht).
- Mockup in het spel: `node tools/shani_riem_mockup.js uit.png` (zet eerst `items/shani/` van `claude/shani-items`
  neer). Naam "Red Gourd", de uitleg en de prijzen in de mockup zijn voorbeelden, nog niet besloten.
- Bekend: Grok tekende de jurk mouwloos (haar jurk heeft mouwen); door de vervaging bovenin valt dat weinig op.

## Het amulet: praten, bestuderen, ritueel (Tom, 20-12-2026; ingebouwd als reeks in de sandbox)

Drie clips voor een amulet dat ze met de speler bespreekt en (in het ritueel) wegstuurt. Frames gemaakt met
`python3 tools/shani_amulet_knip.py`, op hetzelfde doek als haar andere clips (299x420, grond 401, 12 fps). Alles draait
om de houding **amulet**: met beide handen een amulet voor de borst, de kalebas aan haar riem (Grok
`c9b70fdd-1b1c-4c55-b4ad-6dff233c2996`). Elke amuletclip begint of eindigt daar, dus ze sluiten op elkaar aan.

| map | Grok | frames | gebruik |
| --- | --- | --- | --- |
| `amulet_praten` | `88d7ba6c-ae87-442b-99cd-1dbbe66a9e96` | 73, lus | in de houding amulet: praat zacht met het amulet, knikjes; begint en eindigt in de houding, ook heen en terug te spelen |
| `amulet_bestuderen` | heen `58639905-c97d-4d20-bb94-dfab2aec9cc8`, terug `fa2e06f6-691c-4421-8b46-894858483f3e` | 99, een keer | van de houding amulet: in een hand omhoog, bestuderend (piekbeeld `ceb8307b-3958-45ef-ab8c-a7fcddd1fdf2`), tevreden knikje, terug naar de houding |
| `amulet_ritueel` | `944e56ef-7b31-48c8-b6e8-7fea6cc6a02f` | 73, een keer | van de houding amulet: ogen dicht, amulet naar de lippen, hoofd iets achterover, handen open naar voren (het loslaten), kalebas weer in de hand, eindigt in haar rusthouding (`idle_00`) |

- **Het amulet is groen** (#00FF00) in de frames: het spel tekent het echte item eroverheen. Waar het per beeld zit staat in
  `karakters/shani/amulet.json` ([x, y, breedte] in doekpixels, `null` als het niet te zien is; gespiegeld: x wordt 299 - x).
  Eerst het groen wegwerken (bijvoorbeeld de groene pixels transparant maken bij het laden, of het item er precies overheen).
- **Het loslaten** in het ritueel: tot beeld 35 houdt ze het amulet, op beeld 36 schiet het groen in de clip omhoog (een
  sprong van Grok): toon het groen daar niet meer en laat vanaf beeld 35 (positie in `amulet.json`) het item wegvliegen,
  met de gloed in de kleur van de slang of schorpioen (in code, de clip heeft geen gloed). Vanaf beeld 38 zijn haar handen
  open en leeg.
- **Wat er nog ontbreekt:** een clip van haar rusthouding naar de houding amulet (twee pogingen in Grok bleven leeg). Tot
  die er is: een crossfade van `SHANI_AM.xf` (0,35 s) tussen de rust en de houding amulet (in `shaniWissel`).

### De reeks in het spel (`SHANI_AM`, blok "Het amulet van Shani")

Waar en wanneer (Tom, 20-12-2026): alleen voor de quest van de Serpent Ward en de Scorpion Ward (`notities/amulet.md`):
E bij haar met het amulet in het vak start de reeks. De sandbox speelt hem ook los (knoppen onder Bibi Shani: Amulet: first
(snake), first (scorpion), study, Nightfang, Moonwind, Stoneglow, Scorpion), of `shaniAmulet(soort, modus, o)` met soort
`zwart`, `knock`, `fosfor` of `schorpioen` en modus `eerst` (de eerste keer), `slaapt` (nog niet vol) of `vol` (het
ritueel); `o` is van de quest (`mijn`, `kies`: het keuzemenu van de slang, `van`: een teamgenoot geeft het). In Co-op gaat
de reeks van de quest over de lijn (`sham`): iedereen die haar in beeld heeft ziet hem, met het amulet van en naar de Amir
van wie het gaf (`shaniAmHand`).

1. **laad**: ze gaat naar rust en draait naar Amir; de clips, `amulet.json` en het item laden lui (`shaniAmLaad`).
   Is ze met een variatie bezig, dan maakt ze die eerst vlot af; de 3 s wachttijd op de beelden loopt pas daarna.
2. **geef**: het amulet vliegt van Amirs hand naar haar handen (`SHANI_AM.vlucht.geef`), zij in een crossfade naar `amPraat`.
3. **praat1**: "Ah... let me see that." (`amulet_bekijk`).
4. **studeer**: `amStudeer`, op beeld 33 (vlak voor het piekbeeld 35) de hmmm (`amulet_hmm`, ook in haar wolkje); de clip
   gaat vanzelf terug naar `amPraat` (`daarna`).
5. **praat2** (ze praat haar zin uit, `shaniPraatNu`): vol "Yes. It has drunk enough. Now hush, child." (`amulet_vol`);
   nog niet vol "It sleeps..." of "Not yet..." (`amulet_slaapt`, `amulet_nietvol`, knikkerzak); de eerste keer de lange
   tekst (`amulet_eerst_slang` of `_schorpioen`) en bij de slang daarna "Then it is bound to the ..." (`amulet_gebonden_zwart`,
   `_knock`, `_fosfor`). De keuze van de slang maakt in de sandbox de knop, in de quest het keuzemenu (`wardKeusOpen`,
`#wardkeus`); ze praat door in `amPraat` tot er gekozen is, Escape of weglopen breekt af (`shaniAmAf`, het vliegt terug).
6. Niet vol: **terug**, het amulet vliegt naar Amir en zij in een crossfade naar rust. Vol: **ritueel** (`amRitueel`): de
   spreuk (`amulet_spreuk_slang` of `_schorpioen`, Swahili, zie hieronder) met een lage brom die aanzwelt (`shaniAmBrom`),
   de gloed in de kleur van de soort (`SHANI_AM.soort[..].kleur`, lichter dan de gifkleur) groeit van beeld 4 tot 34 met
   een paar stofjes erin, in een kamer die donker is zoals bij Kivuli (zie "Het donker" in `notities/amulet.md`); op beeld 35
   (`SHANI_AM.los`) een tingel en het amulet vliegt in een boog met een licht spoor naar Amir, een zachte gloed die daar wegsterft, "You receive the Serpent Ward" en "There. It is awake now..."
   (`amulet_wakker`). Het ritueel eindigt in haar rusthouding.

- **Het groen eruit:** `shaniAmKey` maakt per beeld een keer een kopie zonder het groen (vol groen doorzichtig, een groene
  rand ontgroend); `shaniBeeld` geeft voor een amuletclip die kopie. Het item (`items/shani/amulet_slang.png`,
  `amulet_schorpioen.png`, geknipt uit Toms vel `items/shani/bron/amuletten_vel.jpg` met `tools/shani_amulet_item.py`)
  komt op de plek uit `amulet.json`, de hanger `SHANI_AM.maat` (1,5) keer zo breed als het groen, gespiegeld met haar mee.
  Het koord van het item steekt boven haar handen uit.
- **Haar stem** voor het amulet: dertien regels uit ElevenLabs (`sounds/shani/amulet_*.mp3`, teksten in
  `sounds/shani/README.md`). Een nieuwe regel waarvan de mp3 er nog niet is: zet de naam in `SHANI_STEM.komt` (niet laden,
  geen 404, alleen de tekst in haar wolkje) en haal hem eruit zodra het bestand er staat.
- Testen: `node tools/shani_amulet_test.js [map]` (de reeks met en zonder ritueel, geen groen, geen sprong, geen fouten) en
  `node tools/mptest.js --shani --spelers 2` (de gast geeft haar op het hof van de Water Court zijn amulet: het keuzemenu,
  het ritueel, en de host ziet alles mee); de quest zelf: `node tools/amulet_test.js`.
